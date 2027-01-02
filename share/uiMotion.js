// Motion is deliberately separate from game state, modal routing and resizeGame.
const GameMotion = (() => {
    const phoneModes = new Set(['phone', 'resident-inbox', 'resident-welcome', 'phone-app', 'enterprise-message']);
    const shellGroups = [
        'phone-shell', 'room-shell', 'mem-shell', 'life-shell', 'calendar-shell',
        'quest-shell', 'market-shell', 'pc-shell', 'intro-shell', 'ac-talk-shell',
        'notice-shell', 'catalog-board', 'enterprise-shell', 'temple-shell', 'learning-shell', 'task-shell', 'kitchen-shell'
    ];
    const fullSceneShells = new Set(['pc-shell', 'intro-shell', 'ac-talk-shell']);
    let pendingExit = null;
    const shell = modal => shellGroups.find(name => modal.classList.contains(name)) || 'standard';

    function cancelExit() {
        if (!pendingExit) return;
        const { modal, overlay, listener, timer, wasInert } = pendingExit;
        pendingExit = null;
        clearTimeout(timer);
        modal.removeEventListener('transitionend', listener);
        modal.inert = wasInert;
        modal.classList.remove('ui-phone-out');
        overlay.classList.remove('ui-phone-out');
    }

    function beforeShow(modal, overlay) {
        const previous = {
            open: overlay.classList.contains('open'),
            shell: shell(modal),
            closing: Boolean(pendingExit)
        };
        cancelExit();
        return previous;
    }

    function afterShow(modal, overlay, previous, stage) {
        const next = shell(modal);
        const entering = !previous.open || previous.shell !== next || previous.closing;
        if (!entering) return; // phone apps or panel content change in place
        modal.classList.remove('ui-panel-enter', 'ui-phone-from', 'ui-phone-out');
        overlay.classList.remove('ui-phone-from', 'ui-phone-out');
        if (next === 'phone-shell') {
            modal.classList.add('ui-phone-from');
            overlay.classList.add('ui-phone-from');
            // Commit the offscreen start before transitioning to the normal position.
            void modal.offsetHeight;
            modal.classList.remove('ui-phone-from');
            overlay.classList.remove('ui-phone-from');
            return;
        }
        const roomPanel = ['room-shell', 'mem-shell', 'life-shell', 'learning-shell', 'kitchen-shell'].includes(next);
        if (roomPanel || (stage.classList.contains('room-scene') && !fullSceneShells.has(next))) {
            void modal.offsetHeight;
            modal.classList.add('ui-panel-enter');
        }
    }

    // Returns true if an exit is running. The caller changes the actual modal
    // state only after the transition, preserving the tutorial's close event.
    function exitPhone(modal, overlay, onFinish) {
        if (pendingExit) return true;
        if (!overlay.classList.contains('open') || shell(modal) !== 'phone-shell') return false;
        const state = { modal, overlay, wasInert: modal.inert, listener: null, timer: null };
        const finish = event => {
            if (event && (event.target !== modal || event.propertyName !== 'translate')) return;
            if (pendingExit !== state) return;
            cancelExit();
            onFinish();
        };
        state.listener = finish;
        pendingExit = state;
        modal.inert = true;
        modal.addEventListener('transitionend', finish);
        modal.classList.add('ui-phone-out');
        overlay.classList.add('ui-phone-out');
        // Covers background tabs and browsers that omit transitionend.
        state.timer = setTimeout(finish, 330);
        return true;
    }

    function clear(modal, overlay) {
        cancelExit();
        modal.classList.remove('ui-panel-enter', 'ui-phone-from', 'ui-phone-out');
        overlay.classList.remove('ui-phone-from', 'ui-phone-out');
    }

    return {
        beforeShow, afterShow, exitPhone, cancelExit, clear,
        isPhoneMode: mode => phoneModes.has(mode),
        closing: () => Boolean(pendingExit)
    };
})();
