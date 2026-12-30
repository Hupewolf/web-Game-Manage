// Khung hội thoại dùng chung cho mọi step
import { getCurrentUser } from '../../share/roles.js';
import { SPEAKERS, DIALOGUES } from './dialogues.js';

// Vẽ hội thoại vào container, chạy xong câu cuối thì resolve
export function playDialogue(container, id) {
    const lines = DIALOGUES[id];
    container.innerHTML = `
        <img class="dlg__portrait" alt="" hidden>
        <div class="dlg__avatar" hidden></div>
        <div class="dlg__box">
            <span class="dlg__name"></span>
            <p class="dlg__text"></p>
            <button type="button" class="dlg__next"></button>
        </div>
    `;
    const portrait = container.querySelector('.dlg__portrait');
    const avatar = container.querySelector('.dlg__avatar');
    const name = container.querySelector('.dlg__name');
    const text = container.querySelector('.dlg__text');
    const next = container.querySelector('.dlg__next');
    let index = 0;
    let timer = null;

    const finishLine = () => {
        clearInterval(timer);
        timer = null;
        text.textContent = lines[index].text;
        next.textContent = lines[index].action || 'Tiếp ▼';
    };

    const showLine = () => {
        const line = lines[index];
        const speaker = SPEAKERS[line.speaker];
        const isPlayer = line.speaker === 'player';
        const user = getCurrentUser();
        name.textContent = speaker.name || user?.name || 'Bạn';
        name.classList.toggle('is-player', isPlayer);
        portrait.hidden = isPlayer;
        avatar.hidden = !isPlayer;
        if (isPlayer) {
            // Chưa có ảnh thì hiện chữ cái đầu của tên
            avatar.style.backgroundImage = user?.card_avatar ? `url('${user.card_avatar}')` : '';
            avatar.textContent = user?.card_avatar ? '' : (user?.name?.trim()[0] || '?').toUpperCase();
        } else {
            portrait.src = speaker.portrait;
            portrait.alt = speaker.name;
        }

        let i = 0;
        text.textContent = '';
        next.textContent = 'Tiếp ▼';
        timer = setInterval(() => {
            text.textContent = line.text.slice(0, ++i);
            if (i >= line.text.length) finishLine();
        }, 24);
    };

    return new Promise((resolve) => {
        // Đang gõ chữ: bấm để hiện hết câu. Gõ xong: sang câu tiếp
        container.querySelector('.dlg__box').addEventListener('click', () => {
            if (timer) return finishLine();
            if (index === lines.length - 1) return resolve();
            index++;
            showLine();
        });
        showLine();
    });
}
