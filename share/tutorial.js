// Trạng thái hướng dẫn tân thủ, lưu chung trong record tài khoản trên MockAPI
import { putAccount } from './accountApi.js';

export const TUTORIAL_DEFAULTS = {
    has_completed_tutorial: false,
    has_claimed_beginner_reward: false,
    tutorial_step: 0,
    first_login_at: null,
};

// Gọi khi đăng nhập: bù field còn thiếu, ghi ngày đăng nhập đầu tiên (chỉ 1 lần)
export async function initTutorial(user) {
    const next = { ...TUTORIAL_DEFAULTS, ...user, user_id: user.id };
    next.first_login_at ||= new Date().toISOString();

    const changed = Object.keys(next).some((key) => next[key] !== user[key]);
    if (!changed) return user;

    try {
        const res = await putAccount(user.id, next);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } catch (error) {
        // Lỗi lưu thì vẫn cho đăng nhập, lần sau lưu lại
        console.error('Không lưu được trạng thái tân thủ:', error);
        return user;
    }
}
