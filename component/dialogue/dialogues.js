// Toàn bộ lời thoại. Thêm đoạn mới = thêm 1 key trong DIALOGUES
export const SPEAKERS = {
    landlord: {
        name: 'Chị chủ trọ',
        portrait: new URL('../../img/character/chu-tro.webp', import.meta.url).href,
    },
    // Người chơi: tên lấy từ tài khoản, chưa có ảnh
    player: { name: null, portrait: null },
};

// action: chữ trên nút ở câu đó (mặc định "Tiếp ▼")
export const DIALOGUES = {
    landlordWelcome: [
        { speaker: 'landlord', text: 'Cốc cốc! Em là người mới chuyển tới đúng hong dọ?' },
        { speaker: 'landlord', text: 'Chị là chủ trọ ở đây. Phòng này từ giờ là của em nhé.' },
        { speaker: 'landlord', text: 'Sống ở BCN City thì ai cũng cần giấy tờ tùy thân đó.' },
        { speaker: 'landlord', text: 'Mình làm thẻ ID thành phố trước đã nha!', action: 'Làm thẻ' },
    ],
    cardReady: [
        { speaker: 'landlord', text: 'Xong rồi nè, thẻ ID thành phố của em đã làm xong.' },
        { speaker: 'player', text: 'Em cảm ơn chị đã làm thẻ giúp em ạ!' },
        { speaker: 'landlord', text: 'Có gì đâu. Giờ nó đã nằm trong điện thoại của em rồi đó.' },
        { speaker: 'player', text: 'Quào xịn quớ!' },
        { speaker: 'landlord', text: 'Trong đó có thẻ thành viên và hồ sơ cá nhân của em.' },
        { speaker: 'landlord', text: 'Coin của em thì xem ở Ví Coin, còn nhiều ứng dụng khác nữa.' },
        { speaker: 'landlord', text: 'Cho em biết 1 bí mật là em có thể chuyển Coin, mua food ở discord á nha.' },
        { speaker: 'landlord', text: '/trasfer là chuyển coin nè; /balance để xem số dư; /food status để xem trạng thái food nè; vào cafe để mua food nữa nha.' },
        { speaker: 'landlord', text: 'Em mở lên xem thử đi, xem xong thì đóng lại.', action: 'Xem điện thoại' },
    ],
    notification: [
        { speaker: 'landlord', text: 'Đây là chuông thông báo. Tin mới trong thành phố sẽ nằm ở đây.' },
        { speaker: 'landlord', text: 'Em mở ra xem thử đi, xem xong thì bấm ra ngoài để đóng.', action: 'Xem thông báo' },
    ],
    coin: [
        { speaker: 'landlord', text: 'Còn đây là số coin của em.' },
        { speaker: 'landlord', text: 'Coin dùng để mua đồ, nhớ chi tiêu cho khéo nha.' },
    ],
    schedule: [
        { speaker: 'landlord', text: 'Nút này là lịch trình, em xem lịch hoạt động ở đây.' },
    ],
    mission: [
        { speaker: 'landlord', text: 'Ngay dưới lịch trình là nhiệm vụ hôm nay.' },
        { speaker: 'landlord', text: 'Làm xong nhiệm vụ thì em được thưởng thêm. Chúc em vui ở BCN City!', action: 'Xong' },
    ],
};
