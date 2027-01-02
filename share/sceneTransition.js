// Lightweight in-game scene transition. Independent of the welcome/game loader.
const SceneTransition = (() => {
    const FADE_IN = 120;
    const FADE_OUT = 170;
    const WAIT_LIMIT = 4500;
    const images = new Map();
    let active = null;
    let veil = null;
    let idleJob = 0;

    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const frame = () => new Promise(resolve => {
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        requestAnimationFrame(finish);
        setTimeout(finish, 50); // also resolves in background tabs
    });

    // Cache both in-flight and decoded images; reuse the same URL as the scene.
    function load(url, priority = 'high') {
        const key = new URL(url, document.baseURI).href;
        if (images.has(key)) {
            const entry = images.get(key);
            if (priority === 'high' && entry.status === 'pending') entry.img.fetchPriority = 'high';
            return entry.promise;
        }
        const img = new Image();
        img.fetchPriority = priority;
        img.decoding = 'async';
        const entry = { img, status: 'pending', promise: null };
        entry.promise = new Promise(resolve => {
            // A failed image must not permanently block scene changes.
            let expiry;
            const finish = ok => {
                if (entry.status !== 'pending') return;
                clearTimeout(expiry);
                entry.status = ok ? 'ready' : 'failed';
                if (!ok) images.delete(key);
                resolve(ok);
            };
            img.onload = async () => {
                try { if (typeof img.decode === 'function') await img.decode(); } catch {}
                finish(true);
            };
            img.onerror = () => finish(false);
            expiry = setTimeout(() => finish(false), 12000);
        });
        images.set(key, entry);
        img.src = key;
        return entry.promise;
    }

    const prepare = (urls, priority = 'high') => Promise.allSettled(
        [...new Set(urls.filter(Boolean))].map(url => load(url, priority))
    );

    // Only warm a nearby/selected scene, never load the whole city at startup.
    function warm(urls) {
        const connection = navigator.connection;
        if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return;
        if (active || document.hidden) return;
        prepare(urls, 'low').catch(() => {});
    }
    function warmIdle(getUrls) {
        const task = ++idleJob;
        const work = () => { if (task === idleJob) warm(getUrls()); };
        if (typeof requestIdleCallback === 'function') requestIdleCallback(work, { timeout: 1500 });
        else setTimeout(work, 700);
    }

    function mount() {
        if (veil) return veil;
        veil = document.createElement('div');
        veil.className = 'scene-transition';
        veil.id = 'scene-transition';
        veil.setAttribute('aria-hidden', 'true');
        veil.innerHTML = '<div class="scene-transition__waiting"><span class="scene-transition__spinner" aria-hidden="true"></span><span role="status">Đang chuyển khu vực...</span></div>';
        // Sibling of #stage: unaffected by the scene crop/scale or HUD observer.
        document.getElementById('web').appendChild(veil);
        return veil;
    }
    async function perform(urls, commit) {
        const el = mount();
        const gameStage = document.getElementById('stage');
        const wasInert = gameStage.inert;
        let timer, deadline;
        gameStage.inert = true;
        gameStage.setAttribute('aria-busy', 'true');
        el.setAttribute('aria-hidden', 'false');
        el.classList.add('is-active');
        try {
            // Start network and fade in together; reveal the spinner only for slow transfers.
            const loading = prepare(urls);
            timer = setTimeout(() => el.classList.add('is-waiting'), 220);
            await frame();
            el.classList.add('is-visible');
            await Promise.all([
                delay(FADE_IN),
                Promise.race([loading, new Promise(resolve => { deadline = setTimeout(resolve, WAIT_LIMIT); })])
            ]);
            const result = await commit();
            // Let the new DOM and CSS background paint under the veil.
            await frame();
            await frame();
            return result !== false;
        } finally {
            clearTimeout(timer);
            clearTimeout(deadline);
            el.classList.remove('is-waiting', 'is-visible');
            await delay(FADE_OUT);
            el.classList.remove('is-active');
            el.setAttribute('aria-hidden', 'true');
            gameStage.removeAttribute('aria-busy');
            gameStage.inert = wasInert;
        }
    }
    function run(urls, commit) {
        if (active) return active;
        active = perform(urls, commit).catch(error => {
            console.error('Không thể chuyển khu vực:', error);
            return false;
        }).finally(() => { active = null; });
        return active;
    }
    return { run, warm, warmIdle, loadImage: load, busy: () => Boolean(active), whenIdle: () => active || Promise.resolve() };
})();
