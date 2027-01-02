/* The window is a local, fixed-camera scene, not a new URL or modal.
   The room remains mounted under it; leaving reverses the camera movement. */
const WindowScene = (() => {
    const base = '../room/assets/window/';
    const images = {
        study: base + 'study.webp',
        exercise: base + 'exercise.webp',
        flowers: base + 'flowers.webp',
        wave: base + 'wave.webp',
        night: base + 'night.webp',
        'rain-day': base + 'rain-day.webp',
        'rain-night': base + 'rain-night.webp'
    };
    const captions = {
        study: 'Cô gái đang chăm chú học bài.',
        exercise: 'Cô gái đang tập thể dục trên ban công.',
        flowers: 'Cô gái đang ngắm những chậu hoa.',
        wave: 'Chào bạn! Hôm nay trời đẹp nhỉ?',
        night: 'Phố đã lên đèn. Cửa phòng bên kia đã đóng.',
        'rain-day': 'Mưa nhẹ ngoài phố. Cô gái ngồi học bài trong phòng.',
        'rain-night': 'Mưa rơi trên phố đã lên đèn. Cửa phòng bên kia đã đóng.'
    };
    const ZOOM_MS = 560;
    const WAIT_LIMIT = 4500;
    let root = null, stack = null, controls = null;
    let phase = 'idle', kind = '', requested = '', observedNight = false, observedWet = false, dayActivity = '';
    let serial = 0, exitTimer, priorInert = false, dayDeck = [], lastDay = '';
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const inRoom = () => sceneName() === 'room';
    const active = () => phase !== 'idle';

    // Shuffle the three daytime activities. Each appears once per shuffled set;
    // a hidden wave is never a randomly selected activity.
    function nextDay(random = Math.random) {
        if (!dayDeck.length) {
            dayDeck = ['study', 'exercise', 'flowers'];
            for (let i = dayDeck.length - 1; i > 0; i--) {
                const j = Math.floor(random() * (i + 1));
                [dayDeck[i], dayDeck[j]] = [dayDeck[j], dayDeck[i]];
            }
            if (dayDeck[dayDeck.length - 1] === lastDay) {
                const end = dayDeck.length - 1;
                [dayDeck[0], dayDeck[end]] = [dayDeck[end], dayDeck[0]];
            }
        }
        lastDay = dayDeck.pop();
        return lastDay;
    }

    function selectKind() {
        if (observedWet) return observedNight ? 'rain-night' : 'rain-day';
        if (observedNight) return 'night';
        return dayActivity || (dayActivity = nextDay());
    }
    function syncControls() {
        if (!root) return;
        const ready = phase === 'view';
        const label = ready ? captions[kind] : '';
        controls.innerHTML =
            '<div class="window-view__top"><button class="window-view__back" data-action="window-close" type="button" aria-label="Quay về phòng">' +
            '<span aria-hidden="true">‹</span> Về phòng</button><div class="window-view__time">' + ambientWeatherButton() + ambientTimeButton() + testDayButton() + '</div></div>' +
            (ready && kind === 'flowers' && !night && !observedWet ?
                '<button type="button" class="window-view__greet" data-action="window-greet" aria-label="Bắt chuyện với cô gái bên kia" title="Bắt chuyện"><span class="window-view__mark" aria-hidden="true">!</span><span class="window-view__greet-label">Bắt chuyện</span></button>' : '') +
            (ready && kind === 'wave' ? '<div class="window-view__speech" role="status">Chào bạn!</div>' : '') +
            (label ? '<div class="window-view__caption" role="status"><strong>Khu phố Mộc</strong><span>' + label + '</span></div>' : '');
    }

    function mount() {
        root = document.createElement('section');
        root.id = 'room-window-view';
        root.className = 'window-view';
        root.setAttribute('role', 'region');
        root.setAttribute('aria-label', 'Khung cảnh ngoài cửa sổ');
        const rain = Array.from({length: 28}, (_, i) => '<i style="--x:' + ((i*37+13)%100) + '%;--speed:' + (0.72+(i%6)*.11).toFixed(2) + 's;--offset:-' + ((i*.173)%1.3).toFixed(3) + 's;--length:' + (16+(i%5)*8) + 'px"></i>').join('');
        root.innerHTML = '<div class="window-view__art-stack"></div><div class="window-view__rain" aria-hidden="true">'+rain+'</div><div class="window-view__waiting" role="status"><span></span>Đang ngắm phố...</div><div class="window-view__controls"></div>';
        stage.appendChild(root);
        stack = root.querySelector('.window-view__art-stack');
        controls = root.querySelector('.window-view__controls');
    }

    function showArt(next) {
        const previous = stack.lastElementChild;
        const art = document.createElement('div');
        art.className = 'window-view__art';
        art.style.backgroundImage = 'url("' + images[next] + '")';
        art.setAttribute('role', 'img');
        art.setAttribute('aria-label', captions[next]);
        stack.appendChild(art);
        if (previous) {
            // Keep the old image under the new one until its fade has finished.
            setTimeout(() => previous.remove(), 420);
        }
        // Do not keep full-size old compositions in the DOM.
        while (stack.children.length > 2) stack.firstElementChild.remove();
        root.classList.add('is-ready');
        root.dataset.scene = next;
        root.classList.toggle('rain-motion-off', !ambientMotion());
    }

    async function loadArt(next, initial = false) {
        const token = ++serial;
        requested = next;
        phase = initial ? 'entering' : 'changing';
        root.classList.remove('is-waiting');
        syncControls();
        let deadline, slow;
        try {
            slow = setTimeout(() => {
                if (token === serial && root) root.classList.add('is-waiting');
            }, initial ? 650 : 220);
            const loaded = Promise.race([
                SceneTransition.loadImage(images[next]),
                new Promise(resolve => { deadline = setTimeout(() => resolve(false), WAIT_LIMIT); })
            ]);
            // The image loads while the camera moves, but is shown only after the zoom.
            const [ok] = await Promise.all([loaded, delay(initial ? ZOOM_MS : 0)]);
            if (token !== serial || !root || !inRoom()) return false;
            if (!ok) {
                notify('Chưa tải được cảnh ngoài cửa sổ. Bạn thử lại sau nhé.');
                if (!kind || next !== 'wave') close();
                else { phase = 'view'; requested = kind; syncControls(); }
                return false;
            }
            showArt(next);
            kind = next;
            phase = 'view';
            syncControls();
            // The hidden encounter is ready quickly if the player chooses to say hello.
            if (next === 'flowers') SceneTransition.warm([images.wave]);
            if (initial) controls.querySelector('[data-action="window-close"]')?.focus({preventScroll: true});
            return true;
        } finally {
            clearTimeout(deadline);
            clearTimeout(slow);
            if (token === serial && root) root.classList.remove('is-waiting');
        }
    }

    function open() {
        if (active() || !inRoom() || SceneTransition.busy()) return Promise.resolve(false);
        observedNight = night;
        observedWet = ambientWeatherIsWet();
        dayActivity = '';
        priorInert = layout.inert;
        layout.inert = true;
        mount();
        stage.classList.add('room-window-zoom');
        return loadArt(selectKind(), true);
    }

    function greet() {
        // Only this interaction can reveal the wave, and never during the night.
        if (phase !== 'view' || kind !== 'flowers' || night || observedWet) return Promise.resolve(false);
        return loadArt('wave');
    }

    function reset() {
        if (!active()) return;
        ++serial;
        clearTimeout(exitTimer);
        if (root) root.remove();
        root = stack = controls = null;
        stage.classList.remove('room-window-zoom');
        layout.inert = priorInert;
        kind = requested = dayActivity = '';
        phase = 'idle';
    }

    function close() {
        if (!active() || phase === 'closing') return;
        ++serial;
        phase = 'closing';
        root.classList.remove('is-waiting');
        root.classList.add('is-closing');
        root.inert = true;
        stage.classList.remove('room-window-zoom');
        exitTimer = setTimeout(() => {
            reset();
            if (inRoom()) {
                render();
                layout.querySelector('[data-action="room-inspect"][data-id="window"]')?.focus({preventScroll: true});
            }
        }, ZOOM_MS);
    }

    // render() may be called by the real-time clock, wallet changes, tutorial,
    // or manual time mode while this scene is open. Keep the current daytime
    // activity unless day/night actually changes.
    function sync() {
        if (!active() || phase === 'closing') return;
        if (!inRoom()) { reset(); return; }
        stage.classList.add('room-window-zoom');
        layout.inert = true;
        if (!syncConditions()) syncControls();
    }
    function syncConditions() {
        if (!active() || phase === 'closing' || !inRoom()) return false;
        const wet = ambientWeatherIsWet();
        if (observedNight === night && observedWet === wet) return false;
        if (observedNight !== night) dayActivity = '';
        observedNight = night;
        observedWet = wet;
        loadArt(selectKind(), !kind);
        return true;
    }
    function weatherChanged(wet) {
        if (active() && observedWet !== wet) syncConditions();
    }

    function handle(act) {
        if (act === 'window-close') { close(); return true; }
        if (act === 'window-greet') { greet(); return true; }
        // The three-mode selector remains available, but no other room action
        // should leak through the full-screen view during its animation.
        return active() && !['toggle-time','weather-toggle'].includes(act);
    }

    return {
        active, open, close, reset, sync, greet, handle, weatherChanged,
        state: () => ({phase, kind, requested}),
        nextDay
    };
})();
