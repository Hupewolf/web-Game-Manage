import { Loader } from "../../component/loader/loader.js";

const screen = document.getElementById("welcome");
const playBtn = document.getElementById("play-btn");

// Tải xong ảnh rồi mới chạy hiệu ứng (ảnh lỗi vẫn chạy tiếp)
function loadImage(src) {
    const img = new Image();
    img.src = src;
    return img.decode().catch(() => {});
}

async function start() {
    await Promise.all([
        loadImage("../../img/welcomeScreen/bg.webp"),
        loadImage("../../img/welcomeScreen/logo-cut.webp"),
    ]);
    screen.classList.add("is-ready");
    playBtn.disabled = false;
}
//{ replace: true, ms: 900, text: "Đang vào game..." }
playBtn.addEventListener("click", () => {
    Loader.go("../room/room.html", { ms: 2000, text: "Đang vào game..." });
});

if (localStorage.getItem("isLoggedIn") === "true") {
    start();
} else {
    location.replace("../login/login.html");
}
