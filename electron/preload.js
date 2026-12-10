// Gives the soundboard page a small, safe bridge to the desktop app.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  // list: [{ id: 'sound:abc' | 'music:toggle', accel: 'Ctrl+Shift+A' }]
  setHotkeys: (list) => ipcRenderer.invoke('set-hotkeys', list),
  openInBrowser: () => ipcRenderer.invoke('open-browser'),
  openSite: (url) => ipcRenderer.invoke('open-site', url),
  siteSource: () => ipcRenderer.invoke('site-source'),
  siteMute: (on) => ipcRenderer.invoke('site-mute', on),
  onSiteClosed: (fn) => ipcRenderer.on('site-closed', () => fn()),
  onHotkey: (fn) => ipcRenderer.on('hotkey', (_e, id) => fn(id)),
});
