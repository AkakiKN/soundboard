// Soundboard: small local web server.
// - Serves the page in web/ and the sound files in data/sounds/.
// - Saves your board (names, colors, hotkeys...) to data/soundboard.json.
// - Add from link: see links.js.
// - Live reload: when a file in web/ changes, open pages refresh by themselves.
// Listens on 127.0.0.1 only and checks Host/Origin so other websites
// open in your browser cannot read or change your board.
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = Number(process.env.SOUNDBOARD_PORT) || 3100;
const ROOT = __dirname;
const WEB = path.join(ROOT, 'web');
// The desktop app passes its own data and tools folders (the app's files are read-only)
const DATA = process.env.SOUNDBOARD_DATA || path.join(ROOT, 'data');
const BIN = process.env.SOUNDBOARD_BIN || path.join(ROOT, 'bin');
const DESKTOP = process.env.SOUNDBOARD_DESKTOP === '1';
const SOUNDS = path.join(DATA, 'sounds');
const STATE_FILE = path.join(DATA, 'soundboard.json');
const MAX_UPLOAD = 100 * 1024 * 1024; // 100 MB per sound

fs.mkdirSync(SOUNDS, { recursive: true });
let addFromLink = null; // set up below, once the file-name helpers exist

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
};
const AUDIO = {
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.oga': 'audio/ogg', '.opus': 'audio/ogg',
  '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac', '.webm': 'audio/webm', '.mp4': 'audio/mp4',
};
const SECURITY_HEADERS = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; media-src 'self' blob:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'",
};

const hosts = [`127.0.0.1:${PORT}`, `localhost:${PORT}`];
const origins = hosts.map((h) => 'http://' + h);

// ---------- saved board ----------
const DEFAULT_STATE = {
  version: 1,
  settings: {
    masterVolume: 0.8,
    mode: 'overlap', // overlap | restart | toggle
    outputDeviceId: '',
    monitorDeviceId: '',
    monitorVolume: 0.6,
    tileSize: 'm', // s | m | l
    stopKey: 'Escape',
    discord: true, // play into the VB-CABLE virtual cable (+ hear it yourself), mic mixed in
    micToDiscord: true,
    micDeviceId: '',
    micVolume: 1,
    musicKeys: { toggle: 'Ctrl+Space', next: 'Ctrl+Right', prev: 'Ctrl+Left' },
  },
  pages: [{ id: 'main', name: 'Main' }],
  sounds: [],
  music: [],
};

function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return { ...DEFAULT_STATE, ...s, settings: { ...DEFAULT_STATE.settings, ...(s.settings || {}) } };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}
function saveState(s) {
  const tmp = STATE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(s, null, 2));
  fs.renameSync(tmp, STATE_FILE);
}
function validState(s) {
  return s && typeof s === 'object' && s.settings && typeof s.settings === 'object'
    && Array.isArray(s.pages) && s.pages.length > 0 && Array.isArray(s.sounds);
}

function safeSoundName(name) {
  const base = path.basename(String(name || ''));
  return /^[\w .()\-\[\]&',!]+\.[a-z0-9]{2,5}$/i.test(base) && AUDIO[path.extname(base).toLowerCase()] ? base : null;
}
function uniqueSoundName(original) {
  const ext = path.extname(original).toLowerCase();
  let stem = path.basename(original, path.extname(original)).replace(/[^\w .()\-]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 60) || 'sound';
  let name = stem + ext;
  for (let i = 2; fs.existsSync(path.join(SOUNDS, name)); i++) name = `${stem} (${i})${ext}`;
  return name;
}

addFromLink = require('./links')({ soundsDir: SOUNDS, binDir: BIN, toolsDir: path.join(DATA, '..', 'tools'), uniqueSoundName, safeSoundName });

// ---------- live reload ----------
const liveClients = new Set();
const appClients = new Set(); // the desktop app's own window
function sendClients() { broadcast('clients', { browsers: liveClients.size - appClients.size }); }
function broadcast(event, data) {
  for (const res of liveClients) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}
let reloadTimer = null;
let changed = new Set();
if (!DESKTOP) fs.watch(WEB, (type, file) => {
  // only files the page actually uses (editors and tools also write temp files here)
  if (!file || !/^[\w-]+\.(html|js|css|svg|png|ico|mp4|webp)$/.test(String(file))) return;
  changed.add(String(file));
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    const files = [...changed];
    changed = new Set();
    const cssOnly = files.every((f) => f.endsWith('.css'));
    console.log(`  changed: ${files.join(', ')} -> ${cssOnly ? 'restyling' : 'reloading'} open pages`);
    broadcast(cssOnly ? 'css' : 'reload', { files });
  }, 120);
});
setInterval(() => { for (const res of liveClients) res.write(': ping\n\n'); }, 25000);

// ---------- HTTP ----------
function sendFile(req, res, file, type, extra = {}) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', ...SECURITY_HEADERS, ...extra };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      let start = range[1] ? Number(range[1]) : st.size - Number(range[2]);
      let end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
      start = Math.max(0, start); end = Math.min(end, st.size - 1);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const json = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
    res.end(JSON.stringify(obj));
  };
  if (!hosts.includes(req.headers.host)) { res.writeHead(403); return res.end('Forbidden'); }
  const url = new URL(req.url, 'http://local');
  const origin = req.headers.origin;
  const fetchSite = req.headers['sec-fetch-site'];
  const sameSite = !(origin && !origins.includes(origin)) && !(fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none');

  if (url.pathname.startsWith('/api/')) {
    // every API call must come from the soundboard page itself
    if (!sameSite || (fetchSite && fetchSite !== 'same-origin')) return json(403, { error: 'Forbidden' });

    if (req.method === 'GET' && url.pathname === '/api/state') return json(200, loadState());

    if (req.method === 'GET' && url.pathname === '/api/live') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', ...SECURITY_HEADERS });
      res.write('retry: 1000\n\n');
      liveClients.add(res);
      if (url.searchParams.get('app') === '1') appClients.add(res);
      req.on('close', () => { liveClients.delete(res); appClients.delete(res); sendClients(); });
      sendClients();
      return;
    }

    if (req.method !== 'POST') return json(404, { error: 'Not found' });

    if (!origin) return json(403, { error: 'Forbidden' });

    // upload: raw file bytes, original name in ?name=
    if (url.pathname === '/api/upload') {
      const original = String(url.searchParams.get('name') || '');
      const ext = path.extname(original).toLowerCase();
      if (!AUDIO[ext]) return json(415, { error: `"${ext || original}" is not a supported sound type (mp3, wav, ogg, m4a, flac, webm, opus, aac).` });
      if (Number(req.headers['content-length'] || 0) > MAX_UPLOAD) return json(413, { error: 'File is bigger than 100 MB.' });
      const name = uniqueSoundName(original);
      const dest = path.join(SOUNDS, name);
      const out = fs.createWriteStream(dest);
      let size = 0;
      let failed = false;
      req.on('data', (c) => {
        size += c.length;
        if (size > MAX_UPLOAD && !failed) { failed = true; req.unpipe(out); out.destroy(); fs.rm(dest, () => {}); json(413, { error: 'File is bigger than 100 MB.' }); }
      });
      req.pipe(out);
      out.on('finish', () => { if (!failed) json(200, { file: name, size }); });
      out.on('error', (e) => { if (!failed) { failed = true; json(500, { error: e.message }); } });
      return;
    }

    if (!String(req.headers['content-type'] || '').startsWith('application/json')) return json(415, { error: 'Send JSON' });
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 5_000_000) return json(413, { error: 'Too big' });
    }
    let data;
    try { data = JSON.parse(body || '{}'); } catch { return json(400, { error: 'Bad JSON' }); }

    // desktop app -> browser page: a global shortcut was pressed
    if (url.pathname === '/api/hotkey') {
      for (const r of liveClients) if (!appClients.has(r)) r.write(`event: hotkey
data: ${JSON.stringify({ id: String(data.id || '').slice(0, 100) })}

`);
      return json(200, { ok: true });
    }

    try {
      if (url.pathname === '/api/state') {
        if (!validState(data)) return json(400, { error: 'That does not look like a soundboard.' });
        saveState(data);
        // tell other open soundboard tabs to load the new board, so they do not save an old copy over it
        broadcast('board', { from: String(req.headers['x-client'] || '').slice(0, 20) });
        return json(200, { ok: true });
      }
      if (url.pathname === '/api/from-link') {
        // optional part of a video: start/end in seconds
        const num = (v) => (v === '' || v == null || !isFinite(Number(v)) ? null : Math.max(0, Number(v)));
        const start = num(data.start), end = num(data.end);
        if (start !== null && end !== null && end <= start) return json(400, { error: 'The end must be after the start.' });
        const section = start !== null || end !== null ? { start: start || 0, end } : null;
        try { return json(200, await addFromLink(data.url, section)); }
        catch (e) { return json(400, { error: e.message }); }
      }
      if (url.pathname === '/api/delete-sound-file') {
        const name = safeSoundName(data.file);
        if (!name) return json(400, { error: 'Bad file name' });
        fs.rm(path.join(SOUNDS, name), { force: true }, () => {});
        return json(200, { ok: true });
      }
      if (url.pathname === '/api/open-folder') {
        if (process.platform === 'win32') exec(`explorer "${SOUNDS}"`);
        return json(200, { ok: true });
      }
    } catch (e) {
      return json(500, { error: e.message });
    }
    return json(404, { error: 'Not found' });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }

  if (url.pathname.startsWith('/sounds/')) {
    const name = safeSoundName(decodeURIComponent(url.pathname.slice(8)));
    if (!name) { res.writeHead(404); return res.end('Not found'); }
    return sendFile(req, res, path.join(SOUNDS, name), AUDIO[path.extname(name).toLowerCase()], { 'Cache-Control': 'no-cache' });
  }

  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if (!/^[\w-]+\.(html|js|css|svg|png|ico|mp4|webp)$/.test(file)) { res.writeHead(404); return res.end('Not found'); }
  sendFile(req, res, path.join(WEB, file), TYPES[path.extname(file)], { 'Cache-Control': 'no-cache' });
});

const URL_ = `http://127.0.0.1:${PORT}/`;
function openBrowser() {
  if (process.platform === 'win32') exec(`start "" "${URL_}"`);
}

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && DESKTOP) {
    if (process.send) process.send({ type: 'error', code: 'EADDRINUSE' });
    console.error(`Port ${PORT} is in use.`);
  } else if (e.code === 'EADDRINUSE') {
    console.log(`The soundboard is already running (port ${PORT} is in use). Opening it in your browser...`);
    openBrowser();
    setTimeout(() => process.exit(0), 500);
  } else console.error('Server error: ' + e.message);
});

server.listen(PORT, '127.0.0.1', () => {
  if (process.send) process.send({ type: 'ready', port: PORT });
  console.log('');
  console.log('  Soundboard is running at ' + URL_);
  console.log('  Edit files in the "web" folder and the page updates by itself.');
  console.log('  Close this window to stop the soundboard.');
  console.log('');
  // Open the browser only if no soundboard tab reconnects within a few seconds
  // (so a server restart does not open a new tab every time).
  if (process.env.SOUNDBOARD_NO_OPEN !== '1' && !DESKTOP) {
    setTimeout(() => { if (liveClients.size === 0) openBrowser(); }, 2500);
  }
});
