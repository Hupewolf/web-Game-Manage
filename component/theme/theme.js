// Đổi nền ngày/đêm và cập nhật giờ trên header
import { now, isNight } from '../../share/gameClock.js';

function tick() {
    const date = now();
    document.body.classList.toggle('is-night', isNight(date));
    const time = document.getElementById('hud-time');
    const day = document.getElementById('hud-date');
    if (time) time.textContent = date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    if (day) day.textContent = date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' });
}

tick();
setInterval(tick, 1000);
document.addEventListener('visibilitychange', tick);
