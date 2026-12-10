// Desktop app: runs the soundboard server inside the app and shows the page in its own window.
// Adds what a browser cannot do: global shortcuts (work while you are in a game),
// no permission prompts for the microphone / audio devices, and audio that starts without a click.
'use strict';

const { app, BrowserWindow, globalShortcut, ipcMain, session, desktopCapturer, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

// the browser version uses 3100, so both can run at once; a dev copy (npm run app) uses 3102
const PORT = app.isPackaged ? 3101 : 3102;
if (!app.isPackaged) app.setPath('userData', app.getPath('userData') + '-dev');
const URL_ = `http://127.0.0.1:${PORT}/`;

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

// Data: a "data" folder next to the .exe wins (portable use); otherwise %APPDATA%\Soundboard\data
function dataDir() {
  const exeDir = process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath);
  const local = path.join(exeDir, 'data');
  if (app.isPackaged && fs.existsSync(path.join(local, 'soundboard.json'))) return local;
  return path.join(app.getPath('userData'), 'data');
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win = null;

function startServer() {
  process.env.SOUNDBOARD_DESKTOP = '1';
  process.env.SOUNDBOARD_PORT = String(PORT);
  process.env.SOUNDBOARD_DATA = dataDir();
  process.env.SOUNDBOARD_BIN = app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, '..', 'bin');
  require('../server.js');
}

async function waitForServer() {
  for (let i = 0; i < 100; i++) {
    try { const r = await fetch(URL_ + 'api/state', { headers: { 'Sec-Fetch-Site': 'same-origin' } }); if (r.ok) return true; } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  return false;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1320, height: 860, minWidth: 760, minHeight: 560,
    backgroundColor: '#0b0d1f',
    title: 'Soundboard',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false, // keep sounds, music and the mic running while minimized
    },
  });
  Menu.setApplicationMenu(null);
  win.loadURL(URL_);
  // links to other sites open in the normal browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(URL_)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.on('closed', () => { win = null; });
}

function setupPermissions() {
  const ours = (url) => typeof url === 'string' && url.startsWith(URL_);
  session.defaultSession.setUserAgent(CHROME_UA());
  const allowed = new Set(['media', 'display-capture', 'speaker-selection', 'audioCapture', 'mediaKeySystem']);
  const mine = (wc, url) => (win && wc === win.webContents) || ours(url);
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, details) => { const ok = allowed.has(perm) && mine(wc, details.requestingUrl || wc.getURL()); if (!ok) console.log('denied', perm, details.requestingUrl); cb(ok || (perm === 'fullscreen' || perm === 'clipboard-sanitized-write')); });
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => allowed.has(perm) && mine(wc, (origin || '') + '/'));
  session.defaultSession.setDevicePermissionHandler(() => true);
  // "Record tab": in the app it records the sound of the whole PC
  session.defaultSession.setDisplayMediaRequestHandler((req, cb) => {
    desktopCapturer.getSources({ types: ['screen'] }).then((s) => cb({ video: s[0], audio: 'loopback' })).catch(() => cb({}));
  });
}

// ---------- global shortcuts ----------
// The page sends a list of { id, accel }; pressing one sends the id back to the page.
let registered = [];
ipcMain.handle('set-hotkeys', (e, list) => {
  for (const a of registered) globalShortcut.unregister(a);
  registered = [];
  const failed = [];
  for (const { id, accel } of Array.isArray(list) ? list : []) {
    if (typeof accel !== 'string' || typeof id !== 'string') continue;
    try {
      const ok = globalShortcut.register(accel, () => { if (win) win.webContents.send('hotkey', id); });
      if (ok) registered.push(accel); else failed.push(accel);
    } catch { failed.push(accel); }
  }
  return { ok: registered.length, failed };
});

// ---------- site window ("Open site": YouTube, SoundCloud...) ----------
// Its sound can be captured on its own, like one browser tab.
let siteWin = null;
const CHROME_UA = () => session.defaultSession.getUserAgent().replace(/\s(Electron|soundboard)\/\S+/gi, '');
function openSite(url) {
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  if (siteWin && !siteWin.isDestroyed()) { siteWin.loadURL(url); siteWin.show(); siteWin.focus(); return; }
  // same (saved) session as the app: tab capture only works inside one session; logins stay between starts
  const ses = session.defaultSession;
  siteWin = new BrowserWindow({
    width: 1100, height: 760, title: 'Soundboard - site', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    backgroundColor: '#111', webPreferences: { session: ses, contextIsolation: true, sandbox: true, backgroundThrottling: false },
  });
  siteWin.webContents.setWindowOpenHandler(({ url: u }) => { if (/^https?:/.test(u)) siteWin.loadURL(u); return { action: 'deny' }; });
  siteWin.on('closed', () => { siteWin = null; if (win) win.webContents.send('site-closed'); });
  siteWin.loadURL(url);
}
ipcMain.handle('open-browser', () => shell.openExternal(URL_));
ipcMain.handle('open-site', (e, url) => { if (typeof url === 'string' && url.length < 2000) openSite(url); return true; });
ipcMain.handle('site-source', () => {
  if (!siteWin || siteWin.isDestroyed() || !win) return null;
  return { id: siteWin.webContents.getMediaSourceId(win.webContents), title: siteWin.webContents.getTitle() };
});
ipcMain.handle('site-mute', (e, on) => { if (siteWin && !siteWin.isDestroyed()) siteWin.webContents.setAudioMuted(!!on); return true; });

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.quit());

// ad blocker (Ghostery lists) for the "Open site" window; lists are cached in the app's data folder
async function setupAdblock() {
  try {
    const { ElectronBlocker } = require('@ghostery/adblocker-electron');
    const cache = path.join(app.getPath('userData'), 'adblock.bin');
    const blocker = await ElectronBlocker.fromPrebuiltAdsAndTracking(fetch, {
      path: cache, read: fs.promises.readFile, write: fs.promises.writeFile,
    });
    blocker.enableBlockingInSession(session.defaultSession);
  } catch (e) { console.error('Ad blocker not available: ' + e.message); }
}

app.whenReady().then(async () => {
  setupPermissions();
  setupAdblock();
  startServer();
  await waitForServer();
  createWindow();
});
