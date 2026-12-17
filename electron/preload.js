const { contextBridge, ipcRenderer } = require('electron');
const peerjs = require('peerjs');

contextBridge.exposeInMainWorld('AnimeP2PDesktop', {
    listSources: () => ipcRenderer.invoke('desktop-capture:list-sources'),
    platform: process.platform,
    Peer: peerjs.Peer
});
