// Hướng dẫn tân thủ - step 1: đọc bản tin và nhận thưởng
import { fetchAccount } from '../../share/accountApi.js';
import { getCurrentUser } from '../../share/roles.js';
import { mutateAccount, coinOf, ShopError } from '../shopPanel/shopService.js';

import { showStepTwo } from './step2.js';
import { showStepThree } from './step3.js';

const REWARD = 200;

// Sửa luật chơi ở đây
const GUIDE = `
    <h2 id="tut-title">Chào mừng đến BCN City</h2>
    <h4>Châm ngôn cày cuốc để vượt nghèo.</h4>
    <div class="tut__divider" aria-hidden="true"><span>*</span></div>
    <h3>Giới thiệu sơ lượt</h3>
    <p>Từ rất lâu, thế giới này được hình thành bởi những người luôn tò mò về những điều chưa biết. Họ không ngừng khám phá, học hỏi và sử dụng tri thức để tạo ra những điều mới mẻ.

        thời gian, những người có chung khát vọng đã tập hợp lại, xây dựng nên các cộng đồng và cùng nhau phát triển thành phố.
        <br>
        Một trong những nơi đó là thành phố BCN.
        <br>
        Cố gắng sinh tồn giúp bạn trưởng thành hơn.
    </p>
    <h3>Luật chơi cơ bản</h3>
    <ul>
        <li><b>Coin:</b> là tiền trong game, dùng để mua đồ ở cửa hàng.</li>
        <li><b>Sinh tồn:</b> để ý coin với sức lực của nhân vật.</li>
        <li><b>Nhiệm vụ:</b> hoàn thành để nhận thêm phần thưởng.</li>
    </ul>
    <h3>Một vài lời nhắn đến người mới</h3>
    <p>
        Không phải ai bắt đầu cũng có sẵn kiến thức hay kỹ năng.
        <br>
        Bạn có thể chưa biết lập trình, chưa từng làm dự án hoặc chưa biết mình phù hợp với lĩnh vực nào.
        <br>
        Điều đó hoàn toàn bình thường.
        <br>
        BCN City không yêu cầu bạn phải trở thành một người giỏi ngay từ đầu. Nhưng hãy chủ động học hỏi, nghiêm túc với những gì mình làm và không ngừng tiến bộ.
        <br>
        Hành trình của bạn được tạo nên từ chính những gì bạn lựa chọn thực hiện.
        <br>
        Chúc bạn có một hành trình đáng nhớ tại BCN City!
    </p>
    <div class="tut__gift">Gia đình cấp vốn: tặng bạn ${REWARD} coin để bắt đầu cuộc hành trình!</div>
`;

// Ghi cờ vào bản local để không hiện lại
function saveLocal() {
    const user = getCurrentUser();
    localStorage.setItem('currentUser', JSON.stringify({ ...user, has_claimed_beginner_reward: true, tutorial_step: 1 }));
    document.dispatchEvent(new Event('tutorial:account-change'));
}

// Đợi màn loading đóng hẳn
function waitForLoader() {
    return new Promise((resolve) => {
        const check = () => {
            if (document.getElementById('gl-gate') || document.querySelector('.gl-overlay')) setTimeout(check, 200);
            else resolve();
        };
        if (document.readyState === 'complete') check();
        else window.addEventListener('load', check, { once: true });
    });
}

function showStepOne() {
    // showModal: mọi thứ phía sau tự bị khoá, cả chuột lẫn bàn phím
    const dialog = document.createElement('dialog');
    dialog.className = 'tut';
    dialog.innerHTML = `
        <div class="tut__hint">
            <i class="fa-solid fa-arrow-right tut__arrow" aria-hidden="true"></i>
            <button type="button" class="tut__news" aria-label="Đọc bản tin">
                <i class="fa-solid fa-newspaper"></i>
            </button>
        </div>
        <section class="tut__panel" aria-labelledby="tut-title" hidden>
            <div class="tut__content">${GUIDE}</div>
            <p class="tut__error" role="alert"></p>
            <div class="outer-tut__claim"><button type="button" class="tut__claim">Nhận ${REWARD} coin</button></div>
        </section>
    `;
    document.body.appendChild(dialog);

    const hint = dialog.querySelector('.tut__hint');
    const panel = dialog.querySelector('.tut__panel');
    const claim = dialog.querySelector('.tut__claim');
    const error = dialog.querySelector('.tut__error');
    let done = false;

    const finish = () => {
        done = true;
        saveLocal();
        dialog.close();
        dialog.remove();
        if ((getCurrentUser().tutorial_step || 1) === 1) showStepTwo();
    };

    // Không cho đóng bằng Esc khi chưa nhận thưởng
    dialog.addEventListener('cancel', (e) => e.preventDefault());
    dialog.addEventListener('close', () => { if (!done) dialog.showModal(); });

    dialog.querySelector('.tut__news').addEventListener('click', () => {
        hint.hidden = true;
        panel.hidden = false;
    });

    claim.addEventListener('click', async () => {
        claim.disabled = true;
        error.textContent = '';
        try {
            await mutateAccount((u) => {
                if (u.has_claimed_beginner_reward) throw new ShopError('claimed');
                const coin = coinOf(u) + REWARD;
                if (u.values?.coin === undefined && u.coin !== undefined) u.coin = coin;
                else u.values = { ...(u.values || {}), coin };
                u.has_claimed_beginner_reward = true;
                u.tutorial_step = 1;
            });
            finish();
        } catch (err) {
            if (err.message === 'claimed') return finish();
            error.textContent = err.message;
            claim.disabled = false;
        }
    });

    dialog.showModal();
}

async function start() {
    const local = getCurrentUser();
    if (localStorage.getItem('isLoggedIn') !== 'true' || !local?.id) return;
    

    const frame = document.getElementById('web');
    if (frame) frame.inert = true;
    // Lấy trạng thái mới nhất (có thể đã làm ở máy khác)
    let state = local;
    try {
        state = await fetchAccount(local.id);
    } catch (err) {
        if (err.status === 404) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('currentUser');
            location.replace('../login/login.html');
            return;
        }
        console.warn('Chưa kiểm tra được trạng thái tân thủ:', err);
    }

    if (frame) frame.inert = false;
    if (state.has_claimed_beginner_reward) {
        const step = state.tutorial_step || 1;
        localStorage.setItem('currentUser', JSON.stringify({ ...local, ...state, has_claimed_beginner_reward: true, tutorial_step: step }));
        document.dispatchEvent(new Event('tutorial:account-change'));
        if (step >= 3 || state.has_completed_tutorial) {
            document.dispatchEvent(new Event('tutorial:complete'));
            return;
        }
    }

    await waitForLoader();
    if (!state.has_claimed_beginner_reward) showStepOne();
    else if (state.tutorial_step === 2) showStepThree();
    else showStepTwo();
}

start();
