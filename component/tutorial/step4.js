// Hướng dẫn tân thủ - step 4: thông báo → coin → lịch trình → nhiệm vụ hôm nay
import { playDialogue } from '../dialogue/dialogue.js';
import { NotificationPanel } from '../notification/notification.js';
import { openLock, pointAt, saveStep } from './guide.js';

export async function showStepFour() {
    const { dialog, unlock } = openLock();

    const bell = document.querySelector('.notification-btn');
    if (bell) {
        await highlight(dialog, bell, 'notification');
        await new Promise((resolve) => pointAt(dialog, bell, resolve));
        unlock();
        await viewNotification(bell);
    } else {
        unlock();
    }

    // Các mục còn lại chỉ giới thiệu, không cần bấm
    const next = openLock();
    await highlight(next.dialog, document.querySelector('[data-currency="coin"]'), 'coin');
    await highlight(next.dialog, document.getElementById('schedule-icon'), 'schedule');
    const box = document.getElementById('mission-box');
    const mission = box?.classList.contains('collapsed') ? document.getElementById('mission-icon') : box;
    await highlight(next.dialog, mission, 'mission');
    next.unlock();
    saveStep(4);
}

// Làm sáng phần tử đang được nhắc tới trong lúc chị chủ trọ nói
async function highlight(dialog, target, dialogueId) {
    const finished = playDialogue(dialog, dialogueId);
    if (target) {
        const r = target.getBoundingClientRect();
        dialog.classList.add('tut--clear');
        // Né khung thoại và nhân vật khỏi chỗ đang chỉ
        dialog.classList.toggle('tut--top', r.top + r.height / 2 > window.innerHeight * 0.55);
        dialog.classList.toggle('tut--right', r.left + r.width / 2 < window.innerWidth / 2);
        const ring = document.createElement('div');
        ring.className = 'tut4__ring';
        Object.assign(ring.style, { left: `${r.left - 6}px`, top: `${r.top - 6}px`, width: `${r.width + 12}px`, height: `${r.height + 12}px` });
        dialog.appendChild(ring);
    } else {
        dialog.classList.remove('tut--clear');
    }
    await finished;
}

// Mở bảng thông báo, đợi người chơi đóng lại
function viewNotification(bell) {
    // Bấm ra ngoài chỉ đóng bảng, không kích hoạt nút khác
    const guard = (e) => {
        if (e.target.closest('.notification-panel')) return;
        e.stopPropagation();
        e.preventDefault();
        NotificationPanel.hide();
    };
    bell.click();
    window.addEventListener('click', guard, true);

    return new Promise((resolve) => {
        let opened = false;
        const timer = setInterval(() => {
            const visible = document.querySelector('.notification-panel--visible');
            if (visible) opened = true;
            else if (opened) {
                clearInterval(timer);
                window.removeEventListener('click', guard, true);
                resolve();
            }
        }, 200);
    });
}
