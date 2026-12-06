// ============================================================
//  appPrompt(message, defaultValue) -> Promise<string|null>
//  ------------------------------------------------------------
//  A small in-game replacement for window.prompt(). The desktop
//  build (Electron) does NOT support window.prompt(), which is
//  what the save-naming / rename screens used, so creating a save
//  silently failed there. This modal restores that ability and
//  works both in the app and in a normal browser.
// ============================================================
(function () {
    'use strict';

    var overlay, msgEl, inputEl, resolver;

    function build() {
        overlay = document.createElement('div');
        overlay.id = 'appPromptOverlay';
        overlay.style.cssText =
            'display:none;position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.6);' +
            'align-items:center;justify-content:center;font-family:\'Courier New\',monospace;';

        var box = document.createElement('div');
        box.style.cssText =
            'min-width:320px;max-width:90vw;background:rgba(5,8,20,0.98);border:2px solid #00ccff;' +
            'border-radius:10px;padding:22px 24px;box-shadow:0 0 40px rgba(0,200,255,0.3);text-align:center;';

        msgEl = document.createElement('div');
        msgEl.style.cssText = 'color:#00ccff;font-size:15px;margin-bottom:14px;letter-spacing:1px;';

        inputEl = document.createElement('input');
        inputEl.type = 'text';
        inputEl.maxLength = 24;
        inputEl.style.cssText =
            'width:100%;box-sizing:border-box;background:#0a0a12;border:1px solid #00ccff;color:#fff;' +
            'font-family:inherit;font-size:15px;padding:8px 10px;border-radius:5px;margin-bottom:16px;';

        var row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;justify-content:center;';

        var ok = document.createElement('button');
        ok.textContent = 'OK';
        ok.style.cssText =
            'padding:8px 26px;background:rgba(0,120,80,0.6);color:#66ff99;border:1px solid #00ff88;' +
            'border-radius:5px;font-family:inherit;font-size:14px;cursor:pointer;letter-spacing:2px;';
        ok.onclick = function () { finish(inputEl.value); };

        var cancel = document.createElement('button');
        cancel.textContent = 'CANCEL';
        cancel.style.cssText =
            'padding:8px 26px;background:rgba(80,80,100,0.6);color:#aabbff;border:1px solid #7788aa;' +
            'border-radius:5px;font-family:inherit;font-size:14px;cursor:pointer;letter-spacing:2px;';
        cancel.onclick = function () { finish(null); };

        // Stop typing from leaking into the game's own key handlers.
        ['keydown', 'keyup', 'keypress'].forEach(function (evName) {
            inputEl.addEventListener(evName, function (e) {
                e.stopPropagation();
                if (evName === 'keydown') {
                    if (e.key === 'Enter') { e.preventDefault(); finish(inputEl.value); }
                    else if (e.key === 'Escape') { e.preventDefault(); finish(null); }
                }
            });
        });

        row.appendChild(ok);
        row.appendChild(cancel);
        box.appendChild(msgEl);
        box.appendChild(inputEl);
        box.appendChild(row);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }

    function finish(val) {
        overlay.style.display = 'none';
        var r = resolver;
        resolver = null;
        if (r) r(val == null ? null : String(val));
    }

    window.appPrompt = function (message, defaultValue) {
        if (!overlay) build();
        // If a previous prompt is somehow still open, resolve it as cancelled.
        if (resolver) finish(null);
        msgEl.textContent = message || '';
        inputEl.value = (defaultValue == null ? '' : String(defaultValue));
        overlay.style.display = 'flex';
        setTimeout(function () { try { inputEl.focus(); inputEl.select(); } catch (e) {} }, 0);
        return new Promise(function (res) { resolver = res; });
    };
})();
