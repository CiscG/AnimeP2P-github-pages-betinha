const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('AnimeP2PDesktop', {
    listSources: () => ipcRenderer.invoke('desktop-capture:list-sources'),
    platform: process.platform
});
