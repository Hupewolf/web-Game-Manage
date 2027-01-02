function resizeGame() {
    const game = document.querySelector("#web");

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const designWidth = 1920;
    const designHeight = 1080;

    let baseWidth = designWidth;
    let baseHeight = designHeight;

    const normalHeight = viewportWidth * 9 / 16;

    // Browser làm viewport thấp hơn tỷ lệ 16:9
    if (viewportHeight < normalHeight) {

        const missing = normalHeight - viewportHeight;

        baseWidth = designWidth + missing * 2;
        // Giảm chiều cao base
        baseHeight = designHeight - missing;

        // Không cho baseHeight quá nhỏ
        baseHeight = Math.max(baseHeight, 1000);
    }

    const scaleX = viewportWidth / baseWidth;
    const scaleY = viewportHeight / baseHeight;

    const scale = Math.min(scaleX, scaleY);

    const x = (viewportWidth - baseWidth * scale) / 2;
    const y = (viewportHeight - baseHeight * scale) / 2;

    game.style.width = `${baseWidth}px`;
    game.style.height = `${baseHeight}px`;

    const stage = document.getElementById("stage");
    const stageScale = baseWidth / designWidth;
    const cut = (designHeight - baseHeight / stageScale) / 2;

    stage.style.transform = `scale(${stageScale})`;
    stage.style.setProperty("--cut", `${cut}px`);
    // Tỉ lệ thu nhỏ cho các bảng lớn để không bị cắt
    stage.style.setProperty("--fit", baseHeight / designHeight / stageScale);
    // BCN OS dùng đúng chiều cao phần stage còn nhìn thấy; chỉ scale
    // một lần bởi #web và stage, không thu nhỏ riêng cả desktop.
    stage.style.setProperty("--visible-height", `${baseHeight / stageScale}px`);
    game.style.transform =
        `translate(${x}px, ${y}px) scale(${scale})`;

    pinHud();
}

function pinHud() {
    const stage = document.getElementById("stage");
    const cut = parseFloat(stage.style.getPropertyValue("--cut")) || 0;

    stage.querySelectorAll("#layout > *, #toast, .music-dock").forEach((el) => {
        // Bỏ qua lớp phủ toàn màn hình và địa điểm gắn với nền
        if (el.offsetHeight > 900 || el.matches(".city-pin,.fish-rod,.beach-zone,.k-object-hotspot,#fish-water,#fish-fx,.fish-bubbles")) return;

        let y = 0;
        if (el.offsetTop < 160) y = cut;
        else if (1080 - el.offsetTop - el.offsetHeight < 160) y = -cut;

        el.style.translate = y ? `0 ${y}px` : "";
    });
}

const hudObserver = new MutationObserver(pinHud);
hudObserver.observe(document.getElementById("layout"), { childList: true });
hudObserver.observe(document.getElementById("stage"), { childList: true });
