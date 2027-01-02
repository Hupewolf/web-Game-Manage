// Lấy người chơi đang đăng nhập và thay tên mẫu trong giao diện
(() => {
    let user; try { user = JSON.parse(localStorage.getItem('currentUser') || 'null'); } catch { user = null; }
    if (localStorage.getItem('isLoggedIn') !== 'true' || !user?.id) {
        location.replace('../login/login.html');
        throw new Error('Cần đăng nhập');
    }
    if (document.body.dataset.page === 'city' && !user.has_completed_tutorial && Number(user.tutorial_step)<3) {
        location.replace('../room/room.html');
    }
    const name = user?.name || 'Người chơi';
    const initials = name.trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    window.PLAYER = {
        id: user?.id || 'guest',
        today: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    };

    // Chỉ đổi text node nên tên có ký tự lạ cũng không chạy thành HTML
    const swap = (node) => {
        if(node.parentElement?.closest('[data-friend-name]'))return;
        const old = node.nodeValue;
        let text = old.replaceAll('Minh An', () => name).replaceAll('MINH AN', () => name.toUpperCase()).replaceAll('#014', () => `#${window.PLAYER.id}`).replaceAll('•••• 0014', () => `•••• ${String(window.PLAYER.id).padStart(4,'0').slice(-4)}`);
        if (text.trim() === 'MA') text = initials;
        if (text !== old) node.nodeValue = text;
    };
    const walk = (el) => {
        if (el.nodeType === Node.TEXT_NODE) return swap(el);
        const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (it.nextNode()) swap(it.currentNode);
    };
    new MutationObserver((list) => {
        for (const m of list) {
            m.addedNodes.forEach(walk);
        }
    }).observe(document.documentElement, { childList: true, subtree: true });
})();
