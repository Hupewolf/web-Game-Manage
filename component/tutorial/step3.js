// Step 3: giới thiệu điện thoại; đóng điện thoại là kết thúc hướng dẫn.
import { playDialogue } from '../dialogue/dialogue.js';
import { openLock, pointAt } from './guide.js';
import { getCurrentUser } from '../../share/roles.js';
import { mutateAccount } from '../shopPanel/shopService.js';

export async function showStepThree() {
    const { dialog, unlock } = openLock();
    await playDialogue(dialog, 'cardReady');
    const phone = document.getElementById('dashboard-trigger-btn');
    if (!phone) { unlock(); return; }

    pointAt(dialog, phone, () => {
        unlock();
        const onChange = async (event) => {
            if (event.detail.open) return;
            document.removeEventListener('dashboard:change', onChange);
            const lock = openLock();
            lock.dialog.innerHTML = '<section class="tut__panel"><h2>Hoàn thành hướng dẫn</h2><p class="tut__error" role="alert">Đang lưu tiến trình...</p><button type="button" class="tut__claim" hidden>Thử lại</button></section>';
            const retry = lock.dialog.querySelector('button');
            const save = async () => {
                retry.hidden = true;
                try {
                    await mutateAccount(u => {
                        u.tutorial_step = Math.max(3, Number(u.tutorial_step) || 0);
                        u.has_completed_tutorial = true;
                    });
                    localStorage.setItem('currentUser', JSON.stringify({
                        ...getCurrentUser(), tutorial_step: 3, has_completed_tutorial: true
                    }));
                    lock.unlock();
                    document.dispatchEvent(new Event('tutorial:complete'));
                } catch (error) {
                    lock.dialog.querySelector('.tut__error').textContent = error.message;
                    retry.hidden = false;
                }
            };
            retry.addEventListener('click', save);
            await save();
        };
        document.addEventListener('dashboard:change', onChange);
        (document.getElementById("dashboard-trigger-btn") || phone).click();
    });
}
