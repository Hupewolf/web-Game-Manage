// Đồng hồ game chạy theo giờ thực. Mọi thứ tính theo thời gian (đói, khát, tiền trọ...)
// sau này nên tính từ mốc thời gian đã lưu, để người chơi offline vẫn trôi đúng.
export const now = () => new Date();

export function isNight(date = now()) {
    const h = date.getHours();
    return h < 6 || h >= 18;
}

// Số phút đã trôi qua từ một mốc ISO đã lưu
export function minutesSince(iso) {
    return Math.max(0, Math.floor((now() - new Date(iso)) / 60000));
}
