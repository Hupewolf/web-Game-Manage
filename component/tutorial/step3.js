// Hướng dẫn tân thủ - step 3: nhận thẻ → giới thiệu điện thoại → mở xem rồi đóng
import { getCurrentUser } from '../../share/roles.js';
import { mutateAccount } from '../shopPanel/shopService.js';
import { playDialogue } from '../dialogue/dialogue.js';

export async function showStepThree() {
    const dialog = document.createElement('dialog');
    dialog.className = 'tut';
    document.body.appendChild(dialog);

    let done = false;
    dialog.addEventListener('cancel', (e) => e.preventDefault());
    dialog.addEventListener('close', () => { if (!done) dialog.showModal(); });
    dialog.showModal();

    await playDialogue(dialog, 'cardReady');
    pointToPhone(dialog, () => {
        done = true;
        dialog.close();
        dialog.remove();
    });
}

function pointToPhone(dialog, unlock) {
    const phone = document.getElementById('dashboard-trigger-btn');
    if (!phone) return unlock();

    // Nút giả đè đúng lên icon điện thoại: chỉ bấm được mỗi chỗ này
    dialog.innerHTML = `
        <button type="button" class="tut3__spot" aria-label="Mở điện thoại"></button>
        <i class="fa-solid fa-arrow-up tut3__arrow" aria-hidden="true"></i>
    `;
    const spot = dialog.querySelector('.tut3__spot');
    const arrow = dialog.querySelector('.tut3__arrow');
    const place = () => {
        const r = phone.getBoundingClientRect();
        Object.assign(spot.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        Object.assign(arrow.style, { left: `${r.left + r.width / 2}px`, top: `${r.bottom + 12}px` });
    };
    place();
    window.addEventListener('resize', place);

    spot.addEventListener('click', (e) => {
        e.stopPropagation(); // tránh bảng hiểu là click ra ngoài rồi tự đóng
        window.removeEventListener('resize', place);
        unlock();

        const onChange = async (event) => {
            if (event.detail.open) return;
            document.removeEventListener('dashboard:change', onChange);
            localStorage.setItem('currentUser', JSON.stringify({ ...getCurrentUser(), tutorial_step: 3 }));
            try {
                await mutateAccount((u) => { u.tutorial_step = 3; });
            } catch (err) {
                console.warn('Không lưu được step 3:', err);
            }
            // TODO: gọi step 4 ở đây
        };
        document.addEventListener('dashboard:change', onChange);
        phone.click();
    }, { once: true });
}
