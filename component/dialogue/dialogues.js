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
        { speaker: 'landlord', text: 'Có gì đâu. Giờ chị chỉ em cái điện thoại nha.' },
        { speaker: 'landlord', text: 'Trong đó có thẻ thành viên và hồ sơ cá nhân của em.' },
        { speaker: 'landlord', text: 'Coin của em thì xem ở Ví Coin, còn nhiều ứng dụng khác nữa.' },
        { speaker: 'landlord', text: 'Em mở lên xem thử đi, xem xong thì đóng lại.', action: 'Xem điện thoại' },
    ],
};
