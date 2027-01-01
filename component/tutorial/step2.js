// Hướng dẫn tân thủ - step 2: gõ cửa → chị chủ trọ → làm thẻ ID
import { getCurrentUser } from '../../share/roles.js';
import { mutateAccount } from '../shopPanel/shopService.js';
import { playDialogue } from '../dialogue/dialogue.js';
import { showStepThree } from './step3.js';

const COLORS = ['#2f80ed', '#e8566f', '#27ae60', '#f2994a', '#8e5bd9', '#FF0000', '#111111'];
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export function showStepTwo() {
    // showModal khoá phía sau, lúc đầu nền trong suốt (không màn đen)
    const dialog = document.createElement('dialog');
    dialog.className = 'tut tut--clear';
    dialog.innerHTML = `
        <div class="tut2__door">
            <span class="tut2__knock">cốc</span>
            <span class="tut2__knock">cốc</span>
            <span class="tut2__knock">cốc</span>
            <button type="button" class="tut2__btn" aria-label="Mở cửa"><i class="fa-solid fa-door-open"></i></button>
        </div>
    `;
    document.body.appendChild(dialog);

    let done = false;
    dialog.addEventListener('cancel', (e) => e.preventDefault());
    dialog.addEventListener('close', () => { if (!done) dialog.showModal(); });
    dialog.showModal();

    dialog.querySelector('.tut2__btn').addEventListener('click', () => {
        dialog.classList.remove('tut--clear');
        playDialogue(dialog, 'landlordWelcome').then(() => makeCard(dialog, () => {
            done = true;
            dialog.close();
            dialog.remove();
            showStepThree();
        }));
    }, { once: true });
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Không đọc được ảnh này.')); };
        img.src = url;
    });
}

// Cắt giữa ảnh cho vừa khung vuông
function drawCover(ctx, img, x, y, size) {
    const side = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, x, y, size, size);
}

// Vẽ lại thẻ từ dữ liệu đã lưu, nên sửa drawCard là mọi thẻ cũ đổi theo
export async function renderSavedCard(account) {
    const avatar = new Image();
    avatar.src = account.card_avatar;
    await avatar.decode();
    await document.fonts.ready;
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 480;
    drawCard(canvas, account, account.card_color || COLORS[0], avatar);
    return canvas.toDataURL('image/jpeg', 0.9);
}

function drawCard(canvas, user, color, avatar) {
    const ctx = canvas.getContext('2d');
    const font = (size, weight = 700) => `${weight} ${size}px 'Be Vietnam Pro', sans-serif`;
    const roundRect = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    };

    // Nền gradient theo màu đã chọn, đổ về xanh đêm
    const bg = ctx.createLinearGradient(0, 0, 720, 480);
    bg.addColorStop(0, color);
    bg.addColorStop(1, '#14163a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 720, 480);

    // Họa tiết vòng tròn mờ
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#fff';
    [[640, 60, 150], [680, 420, 110], [60, 450, 90]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.restore();

    // Tiêu đề thẻ
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = font(32, 800);
    ctx.fillStyle = '#fff';
    ctx.fillText('BCN CITY · THẺ CƯ DÂN', 80, 64);

    // Đường kẻ vàng dưới tiêu đề
    const line = ctx.createLinearGradient(36, 0, 684, 0);
    line.addColorStop(0, '#ffd166');
    line.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = line;
    ctx.fillRect(36, 84, 648, 4);

    // Ảnh đại diện tròn, viền vàng
    const ax = 150;
    const ay = 225;
    const ar = 92;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.clip();
    if (avatar) {
        drawCover(ctx, avatar, ax - ar, ay - ar, ar * 2);
    } else {
        ctx.fillStyle = 'rgba(255, 255, 255, .22)';
        ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
        ctx.fillStyle = '#fff';
        ctx.font = font(84, 900);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', ax, ay + 4);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(ax, ay, ar + 3, 0, Math.PI * 2);
    ctx.stroke();

    // Nội dung thẻ: họ tên / MSSV / ID
    [['ID', user.id], ['HỌ VÀ TÊN', user.name], ['MSSV', user.mssv]].forEach(([label, value], i) => {
        const y = 148 + i * 78;
        ctx.fillStyle = '#ffd166';
        ctx.font = font(18, 800);
        ctx.fillText(label, 292, y);
        ctx.fillStyle = '#fff';
        ctx.font = font(i === 0 ? 36 : 30, 800);
        ctx.fillText(String(value || '—'), 292, y + 38, 392);
    });

    // Huy hiệu TÂN THỦ dưới ảnh
    const pill = ctx.createLinearGradient(56, 348, 244, 396);
    pill.addColorStop(0, '#ffe9a8');
    pill.addColorStop(1, '#ffb703');
    ctx.fillStyle = pill;
    roundRect(56, 348, 188, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#5b3a00';
    ctx.font = font(22, 900);
    ctx.textAlign = 'center';
    ctx.fillText('TÂN THỦ', 150, 380);
    ctx.textAlign = 'left';

    // Chip vàng + sao trang trí
    const chip = ctx.createLinearGradient(292, 352, 372, 404);
    chip.addColorStop(0, '#ffe9a8');
    chip.addColorStop(1, '#ffb703');
    ctx.fillStyle = chip;
    roundRect(292, 352, 80, 52, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 72, 0, .55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(292, 378);
    ctx.lineTo(372, 378);
    ctx.moveTo(332, 352);
    ctx.lineTo(332, 404);
    ctx.stroke();

    // Dải màu cuối thẻ
    const strip = ctx.createLinearGradient(0, 0, 720, 0);
    strip.addColorStop(0, '#ffd166');
    strip.addColorStop(1, color);
    ctx.fillStyle = strip;
    ctx.fillRect(0, 456, 720, 24);
}

function makeCard(dialog, onDone) {
    const user = getCurrentUser();
    let color = COLORS[0];
    let avatar = null;

    dialog.innerHTML = `
        <section class="tut2__maker" aria-label="Làm thẻ ID">
            <div class="tut2__card">
                <canvas width="720" height="480"></canvas>
                <div class="tut2__shine"></div>
                <div class="tut2__colors">
                    ${COLORS.map((c, i) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="Màu ${i + 1}" aria-pressed="${i === 0}"></button>`).join('')}
                </div>
            </div>
            <label class="tut2__file"><i class="fa-solid fa-camera"></i> Chọn ảnh đại diện
                <input type="file" accept="${IMAGE_TYPES.join(',')}">
            </label>
            <p class="tut__error" role="alert"></p>
            <button type="button" class="tut__claim">Nhận thẻ ngay</button>
        </section>
    `;
    const canvas = dialog.querySelector('canvas');
    const error = dialog.querySelector('.tut__error');
    const confirm = dialog.querySelector('.tut__claim');
    const draw = () => drawCard(canvas, user, color, avatar);
    draw();
    document.fonts.ready.then(draw);

    // Thẻ nghiêng 3D + vệt sáng chạy theo chuột/ngón tay
    const cardEl = dialog.querySelector('.tut2__card');
    cardEl.addEventListener('pointermove', (e) => {
        const r = cardEl.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        cardEl.style.setProperty('--ry', ((x - .5) * 14) + 'deg');
        cardEl.style.setProperty('--rx', ((.5 - y) * 12) + 'deg');
        cardEl.style.setProperty('--mx', (x * 100) + '%');
        cardEl.style.setProperty('--my', (y * 100) + '%');
    });
    cardEl.addEventListener('pointerleave', () => {
        cardEl.style.removeProperty('--rx');
        cardEl.style.removeProperty('--ry');
    });

    dialog.querySelector('.tut2__colors').addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        color = btn.dataset.color;
        for (const b of btn.parentElement.children) b.setAttribute('aria-pressed', String(b === btn));
        draw();
    });

    dialog.querySelector('input').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        error.textContent = '';
        try {
            if (!IMAGE_TYPES.includes(file.type)) throw new Error('Chỉ nhận file ảnh (PNG, JPG, WEBP, GIF).');
            avatar = await loadImage(file);
            draw();
        } catch (err) {
            e.target.value = '';
            error.textContent = err.message;
        }
    });

    confirm.addEventListener('click', async () => {
        if (!avatar) return void (error.textContent = 'Bạn chọn ảnh đại diện trước nhé.');
        confirm.disabled = true;
        error.textContent = '';

        const small = document.createElement('canvas');
        small.width = small.height = 400;
        drawCover(small.getContext('2d'), avatar, 0, 0, 400);
        const data = {
            card_image: canvas.toDataURL('image/jpeg', 0.8),
            card_avatar: small.toDataURL('image/jpeg', 0.8),
            card_color: color,
            tutorial_step: 2,
        };

        try {
            await mutateAccount((u) => Object.assign(u, data));
            localStorage.setItem('currentUser', JSON.stringify({ ...getCurrentUser(), ...data }));
        } catch (err) {
            error.textContent = err.message;
            confirm.disabled = false;
            return;
        }
        burstConfetti(dialog, confirm);
        await flyToPhone(dialog, canvas, data.card_image);
        onDone();
    });
}

// Pháo giấy tung ra từ nút nhận thẻ (chạy song song lúc thẻ bay, không chặn flow)
function burstConfetti(dialog, fromEl) {
    const r = fromEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (let i = 0; i < 42; i++) {
        const p = document.createElement('div');
        const size = 6 + Math.random() * 7;
        p.style.cssText = 'position:fixed;z-index:10;pointer-events:none;border-radius:2px;'
            + `width:${size}px;height:${size * .6}px;`
            + `left:${cx}px;top:${cy}px;`
            + `background:${COLORS[i % COLORS.length]}`;
        dialog.appendChild(p);
        const ang = Math.random() * Math.PI * 2;
        const dist = 90 + Math.random() * 190;
        p.animate(
            [
                { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
                {
                    transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist + 130}px) `
                        + `rotate(${Math.random() * 540 - 270}deg)`,
                    opacity: 0,
                },
            ],
            { duration: 850 + Math.random() * 450, easing: 'cubic-bezier(.17,.67,.35,1)' },
        ).onfinish = () => p.remove();
    }
}

// Thẻ thu nhỏ rồi bay vào nút điện thoại trên header
async function flyToPhone(dialog, canvas, src) {
    const from = canvas.getBoundingClientRect();
    const target = document.getElementById('dashboard-trigger-btn');
    if (!target) return;
    const to = target.getBoundingClientRect();

    const card = document.createElement('img');
    card.src = src;
    card.alt = '';
    card.className = 'tut2__fly';
    Object.assign(card.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px` });
    dialog.querySelector('.tut2__maker').style.visibility = 'hidden';
    dialog.classList.add('tut--clear');
    dialog.appendChild(card);

    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    await card.animate(
        [
            { transform: 'none', opacity: 1 },
            { transform: 'scale(0.4)', opacity: 1, offset: 0.35 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.04)`, opacity: 0.3 },
        ],
        { duration: 1100, easing: 'ease-in', fill: 'forwards' },
    ).finished;
    target.animate([{ scale: 1 }, { scale: 1.4 }, { scale: 1 }], { duration: 450 });
}