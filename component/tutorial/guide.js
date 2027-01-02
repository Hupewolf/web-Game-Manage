// Hàm dùng chung cho các step
import { getCurrentUser } from '../../share/roles.js';
import { mutateAccount } from '../shopPanel/shopService.js';

// Màn khoá: chỉ thao tác được những gì nằm trong dialog
export function openLock() {
    const dialog = document.createElement('dialog');
    dialog.className = 'tut';
    document.body.appendChild(dialog);
    let done = false;
    dialog.addEventListener('cancel', (e) => e.preventDefault());
    dialog.addEventListener('close', () => { if (!done) dialog.showModal(); });
    dialog.showModal();
    const unlock = () => {
        done = true;
        dialog.close();
        dialog.remove();
    };
    return { dialog, unlock };
}

// Đè nút giả lên phần tử thật, chỉ bấm được mỗi chỗ đó
export function pointAt(dialog, target, onClick) {
    dialog.innerHTML = `
        <button type="button" class="tut3__spot" aria-label="Bấm vào đây"></button>
        <i class="fa-solid fa-arrow-up tut3__arrow" aria-hidden="true"></i>
    `;
    const spot = dialog.querySelector('.tut3__spot');
    const place = () => {
        const current = target.id ? document.getElementById(target.id) || target : target;
        const r = current.getBoundingClientRect();
        Object.assign(spot.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
        Object.assign(dialog.querySelector('.tut3__arrow').style, { left: `${r.left + r.width / 2}px`, top: `${r.bottom + 12}px` });
    };
    place();
    window.addEventListener('resize', place);
    dialog.addEventListener('close', () => window.removeEventListener('resize', place), { once: true });
    spot.addEventListener('click', (e) => {
        e.stopPropagation();
        onClick();
    }, { once: true });
}

export async function saveStep(step) {
    localStorage.setItem('currentUser', JSON.stringify({ ...getCurrentUser(), tutorial_step: step }));
    try {
        await mutateAccount((u) => { u.tutorial_step = step; });
    } catch (err) {
        console.warn(`Không lưu được step ${step}:`, err);
    }
}
