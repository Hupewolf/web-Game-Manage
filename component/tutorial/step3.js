// Hướng dẫn tân thủ - step 3: nhận thẻ → giới thiệu điện thoại → mở xem rồi đóng
import { playDialogue } from '../dialogue/dialogue.js';
import { openLock, pointAt, saveStep } from './guide.js';
import { showStepFour } from './step4.js';

export async function showStepThree() {
    const { dialog, unlock } = openLock();
    await playDialogue(dialog, 'cardReady');

    const phone = document.getElementById('dashboard-trigger-btn');
    if (!phone) return unlock();

    pointAt(dialog, phone, () => {
        unlock();
        const onChange = (event) => {
            if (event.detail.open) return;
            document.removeEventListener('dashboard:change', onChange);
            saveStep(3);
            showStepFour();
        };
        document.addEventListener('dashboard:change', onChange);
        phone.click();
    });
}
