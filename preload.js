// ============================================================
//  Preload bridge for the standalone desktop build.
//  Exposes ONE tiny, safe function to the game page so the
//  in-game "Quit Game" button can fully close the app.
//  Nothing else about the game is touched or exposed.
// ============================================================

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopApp', {
    isDesktop: true,
    quit: () => ipcRenderer.send('app-quit')
});
