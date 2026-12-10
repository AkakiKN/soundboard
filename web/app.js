// Soundboard page: loads the board from /api/state, plays sounds, saves changes.
'use strict';
const $ = (id) => document.getElementById(id);

// ---------- icons (inline SVG, no external files) ----------
const ICONS = {
  wave: '<path d="M3 12h2M7 8v8M11 4v16M15 7v10M19 10v4M21 12h0" stroke-width="2.2"/>',
  search: '<circle cx="11" cy="11" r="7" stroke-width="2"/><path d="M21 21l-4.3-4.3" stroke-width="2"/>',
  gear: '<circle cx="12" cy="12" r="3" stroke-width="2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" stroke-width="1.8"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke-width="2.2"/>',
  pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" stroke-width="2"/><path d="M13.5 6.5l4 4" stroke-width="2"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke-width="2"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2" stroke-width="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" stroke-width="2"/>',
  x: '<path d="M18 6L6 18M6 6l12 12" stroke-width="2.2"/>',
  play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  speaker: '<path d="M11 5L6 9H3v6h3l5 4z" stroke-width="2"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke-width="2"/>',
  mute: '<path d="M11 5L6 9H3v6h3l5 4z" stroke-width="2"/><path d="M22 9l-6 6M16 9l6 6" stroke-width="2"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5" stroke-width="2"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" stroke-width="2"/>',
  info: '<circle cx="12" cy="12" r="9" stroke-width="2"/><path d="M12 11v5M12 8h.01" stroke-width="2.2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" stroke-width="2"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke-width="2"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2" stroke-width="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" stroke-width="2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke-width="2"/>',
  window: '<rect x="3" y="4" width="18" height="16" rx="2" stroke-width="2"/><path d="M3 9h18" stroke-width="2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" stroke-width="2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" stroke-width="2"/>',
  record: '<circle cx="12" cy="12" r="9" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  broadcast: '<circle cx="12" cy="12" r="2" stroke-width="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5" stroke-width="2"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5" stroke-width="2"/><path d="M4 19h16" stroke-width="2"/>',
  micoff: '<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.7-1.3M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 11.5 5.4M12 18v3" stroke-width="2"/>',
  danger: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" stroke-width="2"/><path d="M12 9v4M12 17h.01" stroke-width="2.2"/>',
  note: '<path d="M9 18V5l12-2v13" stroke-width="2"/><circle cx="6" cy="18" r="3" stroke-width="2"/><circle cx="18" cy="16" r="3" stroke-width="2"/>',
  pause: '<path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5l10 7-10 7zM17 5h2.5v14H17z" fill="currentColor" stroke="none"/>',
  prev: '<path d="M19 5L9 12l10 7zM4.5 5H7v14H4.5z" fill="currentColor" stroke="none"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" stroke-width="2"/>',
  repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" stroke-width="2"/>',
  loop: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" stroke-width="2"/>',
};
function svg(name) {
  return `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function fillIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((e) => {
    if (e.dataset.drawn === e.dataset.icon) return;
    e.querySelectorAll(':scope > svg.i').forEach((s) => s.remove());
    e.insertAdjacentHTML('afterbegin', svg(e.dataset.icon)); // icon names are our own constants
    e.dataset.drawn = e.dataset.icon;
  });
}
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k === 'dataset') Object.assign(e.dataset, v);
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return e;
}

// ---------- constants ----------
const COLORS = ['#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#a3a3a3'];
const EMOJIS = ['😂', '🤣', '😱', '😎', '🤡', '💀', '👻', '🔥', '💥', '🎉', '👏', '🥁', '🎺', '🎸', '🎹', '🔔', '📢', '🚨', '⚡', '💣', '🐐', '🐸', '🐶', '🐱', '🦆', '🚀', '❤️', '👍', '👎', '❓', '❗', '✅', '❌', '⭐', '🎮', '🏆'];
const SINK_OK = typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- state ----------
let board = null; // { settings, pages, sounds }
let ui = JSON.parse(sessionStorage.getItem('sb-ui') || '{}'); // survives live reloads
ui = { view: ui.view === 'music' ? 'music' : 'sounds', page: ui.page || null, editing: !!ui.editing, search: ui.search || '', drawer: ui.drawer || null };
let muted = false;
const rememberUi = () => sessionStorage.setItem('sb-ui', JSON.stringify(ui));

const CLIENT = uid(); // this tab, so the server can tell other tabs about our changes
async function api(path, body) {
  const opt = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Client': CLIENT }, body: JSON.stringify(body) };
  const r = await fetch('/api/' + path, opt);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Error ${r.status}`);
  return data;
}

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try { await api('state', board); }
    catch (e) { toast('Could not save: ' + e.message, 'bad'); }
  }, 300);
  syncGlobalHotkeys();
}

// ---------- desktop app (Soundboard.exe) ----------
const DESKTOP = !!(window.desktop && window.desktop.isDesktop);
if (DESKTOP) document.documentElement.classList.add('desktop');
// "Ctrl+Shift+A" -> Electron accelerator; null if the key has no global name
const ACCEL_KEYS = { Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\',Backquote: '`', 'Num+': 'numadd', 'Num-': 'numsub', 'Num*': 'nummult', 'Num/': 'numdiv', 'Num.': 'numdec', NumEnter: 'Enter' };
function toAccel(combo) {
  const parts = combo.split('+');
  let key = parts.pop();
  if (key === '' && combo.endsWith('+')) key = 'Num+'; // "Num+" splits oddly
  if (ACCEL_KEYS[key]) key = ACCEL_KEYS[key];
  else if (/^Num\d$/.test(key)) key = 'num' + key.slice(3);
  else if (!/^([A-Z0-9]|F\d{1,2}|Space|Enter|Tab|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Up|Down|Left|Right)$/.test(key)) return null;
  return [...parts.map((p) => (p === 'Ctrl' ? 'CommandOrControl' : p)), key].join('+');
}
// plain letters/numbers stay inside the app so they never block typing in other programs
const globalOk = (combo) => /(^|\+)(Ctrl|Alt)\+/.test(combo) || /^(Shift\+)?(F\d{1,2}|Num.*)$/.test(combo);
let lastHotkeys = '';
function syncGlobalHotkeys() {
  if (!DESKTOP || !board) return;
  const list = [];
  for (const s of board.sounds) if (s.hotkey && globalOk(s.hotkey)) { const a = toAccel(s.hotkey); if (a) list.push({ id: 'sound:' + s.id, accel: a }); }
  for (const [k, combo] of Object.entries(S().musicKeys || {})) if (combo && globalOk(combo)) { const a = toAccel(combo); if (a) list.push({ id: 'music:' + k, accel: a }); }
  for (const p of S().presets || []) if (p.key && globalOk(p.key)) { const a = toAccel(p.key); if (a) list.push({ id: 'preset:' + p.id, accel: a }); }
  const key = JSON.stringify(list);
  if (key === lastHotkeys) return;
  lastHotkeys = key;
  window.desktop.setHotkeys(list).then((r) => { if (r && r.failed && r.failed.length) toast('Another program already uses: ' + r.failed.join(', '), 'bad', 6000); });
}
let inBrowser = false; // desktop app: the page is also open in a real browser, which then does the audio
function runHotkey(id) {
  const [kind, ref] = String(id).split(':');
  if (kind === 'sound') { const s = soundById(ref); if (s) trigger(s); }
  else if (kind === 'music' && MUSIC_ACTIONS[ref]) MUSIC_ACTIONS[ref]();
  else if (kind === 'preset') { const p = (S().presets || []).find((x) => x.id === ref); if (p) applyPreset(p); }
}
if (DESKTOP) window.desktop.onHotkey((id) => { if (inBrowser) api('hotkey', { id }).catch(() => {}); else runHotkey(id); });

const S = () => board.settings;
const currentPage = () => board.pages.find((p) => p.id === ui.page) || board.pages[0];
const soundById = (id) => board.sounds.find((s) => s.id === id);
const soundUrl = (s) => '/sounds/' + encodeURIComponent(s.file);

// ---------- rendering ----------
function render() {
  board.music = board.music || [];
  document.body.classList.toggle('no-dancer', S().dancer === false);
  document.body.classList.toggle('fx-light', S().fx === 'light');
  const musicView = ui.view === 'music';
  document.body.classList.toggle('music', musicView);
  $('soundsView').hidden = musicView;
  $('musicView').hidden = !musicView;
  $('viewSwitch').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.view === ui.view));
  if (musicView) renderMusic();
  renderMini();
  document.body.classList.toggle('editing', ui.editing && !musicView);
  $('editToggle').setAttribute('aria-pressed', String(ui.editing));
  document.body.classList.remove('size-s', 'size-m', 'size-l');
  document.body.classList.add('size-' + (S().tileSize || 'm'));
  renderPages();
  renderGrid();
  renderDock();
  rememberUi();
}

function renderPages() {
  const nav = $('pages');
  nav.textContent = '';
  const cur = currentPage();
  for (const p of board.pages) {
    const n = board.sounds.filter((s) => s.pageId === p.id).length;
    const b = el('button', {
      type: 'button', class: p.id === cur.id && !ui.search ? 'active' : '',
      onclick: () => { ui.page = p.id; ui.search = ''; $('search').value = ''; render(); },
      ondblclick: () => { if (ui.editing) renamePage(p); },
    }, p.name, el('span', { class: 'n' }, n));
    // drop a dragged tile on a page tab to move it there
    b.addEventListener('dragover', (e) => { if (dragId) { e.preventDefault(); b.classList.add('drop-over'); } });
    b.addEventListener('dragleave', () => b.classList.remove('drop-over'));
    b.addEventListener('drop', (e) => {
      b.classList.remove('drop-over');
      if (!dragId) return;
      e.preventDefault();
      const s = soundById(dragId);
      if (s && s.pageId !== p.id) { s.pageId = p.id; save(); render(); toast(`Moved "${s.name}" to ${p.name}`); }
    });
    nav.append(b);
  }
  nav.append(el('button', { type: 'button', class: 'add-page', title: 'Add a page', 'data-icon': 'plus', onclick: addPage }, 'Page'));
  fillIcons(nav);
}

function visibleSounds() {
  const q = ui.search.trim().toLowerCase();
  if (q) return board.sounds.filter((s) => s.name.toLowerCase().includes(q) || (s.hotkey || '').toLowerCase() === q);
  const p = currentPage();
  return board.sounds.filter((s) => s.pageId === p.id);
}

function renderGrid() {
  const grid = $('grid');
  const list = visibleSounds();
  const p = currentPage();
  $('pageTitle').textContent = ui.search ? `Search: "${ui.search}"` : p.name;
  $('pageCount').textContent = list.length === 1 ? '1 sound' : `${list.length} sounds`;
  $('deletePage').disabled = board.pages.length < 2;

  grid.textContent = '';
  for (const s of list) grid.append(tileFor(s));
  if (list.length && !ui.search) {
    grid.append(el('button', { type: 'button', class: 'add-tile', 'data-icon': 'plus', onclick: () => $('filePicker').click() }, 'Add sounds'));
  }
  const empty = !list.length;
  $('empty').hidden = !empty;
  if (empty) {
    $('emptyTitle').textContent = ui.search ? 'No sounds found' : 'Drop sound files here';
    $('emptyText').textContent = ui.search ? 'Try another name, or clear the search.' : 'MP3, WAV, OGG, M4A, FLAC and more. Or click "Add sounds".';
  }
  fillIcons(grid);
  updatePlayingClasses();
}

function tileFor(s) {
  const page = board.pages.find((p) => p.id === s.pageId);
  const t = el('button', {
    type: 'button', class: 'tile' + (ui.drawer === s.id ? ' editing-this' : '') + (s.missing ? ' missing' : ''),
    dataset: { id: s.id }, style: `--c:${s.color || COLORS[0]}`, draggable: ui.editing ? 'true' : null,
    title: ui.editing ? 'Click to edit, drag to move' : (s.hotkey ? `${s.name}  (${s.hotkey})` : s.name),
  },
  el('span', { class: 't-emoji' }, s.emoji || ''),
  s.hotkey ? el('span', { class: 't-key' }, s.hotkey) : null,
  s.loop ? el('span', { class: 't-badges', 'data-icon': 'loop', title: 'Loops' }) : null,
  el('span', { class: 't-name' }, s.name),
  ui.search && page ? el('span', { class: 't-page' }, page.name) : null,
  el('span', { class: 't-count', hidden: true }),
  el('span', { class: 't-bar' }));
  t.addEventListener('click', () => (ui.editing ? openDrawer(s.id) : trigger(s)));
  t.addEventListener('contextmenu', (e) => { e.preventDefault(); openDrawer(s.id); });
  if (ui.editing) addReorder(t, s);
  return t;
}

function renderDock() {
  const st = S();
  const hear = st.hearSelf !== false;
  const v = Math.round(st.masterVolume * 100);
  $('master').value = v;
  $('masterVal').textContent = hear ? v + '%' : 'Off';
  $('hearChk').checked = hear;
  $('mixHear').classList.toggle('dim', !hear);
  const ready = discordState() === 'ready';
  const loud = !!st.loudUnlock;
  $('loudChk').checked = loud;
  $('mixSend').classList.toggle('loud', loud);
  $('sendVol').max = loud ? 1000 : 200;
  $('sendVol').value = gainToSend(st.discordVolume ?? 1);
  $('sendVal').textContent = fmtGain(st.discordVolume ?? 1);
  $('mixSend').classList.toggle('dim', !ready);
  const mloud = !!st.micLoud;
  $('micLoudChk').checked = mloud;
  $('mixVoice').classList.toggle('loud', mloud);
  $('voiceVol').max = mloud ? 1000 : 300;
  $('voiceVol').value = mloud ? gainToSend(st.micVolume ?? 1, true) : Math.round(clamp(st.micVolume ?? 1, 0, 3) * 100);
  $('voiceVal').textContent = micMuted ? 'Muted' : fmtGain(st.micVolume ?? 1, mloud);
  $('mixVoice').classList.toggle('dim', !ready || !st.micToDiscord || micMuted);
  fillIcons(document.querySelector('.mixer'));
  $('modeSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.mode === S().mode));
}

// ---------- playback ----------
// playing: soundId -> array of { main, monitor }
const playing = new Map();

// "Sounds to Discord" slider: normal 0-200 %, unlocked (danger mode) 0-1000 steps up to 10000x
const LOUD_MAX = 10000;
function sendToGain(pos, loud = S().loudUnlock) {
  if (!loud) return pos / 100;
  return pos <= 200 ? pos / 100 : 2 * Math.pow(LOUD_MAX / 2, (pos - 200) / 800);
}
function gainToSend(g, loud = S().loudUnlock, cap = 2) {
  if (!loud) return Math.round(clamp(g, 0, cap) * 100);
  return g <= 2 ? Math.round(g * 100) : Math.round(200 + 800 * Math.log(g / 2) / Math.log(LOUD_MAX / 2));
}
function fmtGain(g, loud = S().loudUnlock) {
  if (!loud || g <= 2) return Math.round(g * 100) + '%';
  return '×' + (g < 10 ? g.toFixed(1) : Math.round(g).toLocaleString());
}
// what you hear: off when "I hear the sounds" is unticked
function effectiveVolume(s) { return S().hearSelf === false ? 0 : clamp((s.volume ?? 1) * S().masterVolume, 0, 1); }

function trigger(s) {
  const mode = S().mode;
  const active = playing.get(s.id);
  if (active && active.length) {
    if (mode === 'toggle') return stopSound(s.id);
    if (mode === 'restart') stopSound(s.id);
  }
  play(s);
}

// trimmed part of a sound: { start, end } in seconds (end null = to the end)
function trimOf(s) {
  const start = Math.max(0, Number(s.start) || 0);
  const end = Number(s.end) > start ? Number(s.end) : null;
  return { start, end, trimmed: start > 0 || end !== null };
}
function makeAudio(s, sinkId, vol) {
  const tr = trimOf(s);
  // "#t=start,end" makes the browser start and stop at exactly those points
  const a = new Audio(soundUrl(s) + (tr.trimmed ? `#t=${tr.start}${tr.end !== null ? ',' + tr.end : ''}` : ''));
  a.preload = 'auto';
  a.loop = !!s.loop && !tr.trimmed;
  a.volume = vol;
  if (sinkId && SINK_OK) a.setSinkId(sinkId).catch(() => toast('That output device is not available. Pick another in Settings.', 'bad'));
  return a;
}

function play(s) {
  const st = S();
  const r = routes();
  const inst = { main: null, monitor: null, sound: s };
  if (r.bus) {
    // Discord: the sound goes through the cable mixer (Discord volume + limiter); you hear a second copy
    inst.main = makeAudio(s, null, 1);
    inst.node = r.bus.ctx.createMediaElementSource(inst.main);
    inst.g = r.bus.ctx.createGain();
    inst.g.gain.value = s.volume ?? 1;
    inst.node.connect(inst.g);
    inst.g.connect(r.bus.in);
    if (r.bus.ctx.state === 'suspended') r.bus.ctx.resume();
  } else inst.main = makeAudio(s, r.main, effectiveVolume(s));
  if (r.monitor !== null) inst.monitor = makeAudio(s, r.monitor, effectiveVolume(s) * r.monVol);
  const list = playing.get(s.id) || [];
  list.push(inst);
  playing.set(s.id, list);

  // untrimmed loops use the browser's own looping; trimmed ones restart from the trim start
  const tr = trimOf(s);
  const endOrLoop = () => {
    if (inst.done) return;
    if (s.loop && tr.trimmed) {
      for (const a of [inst.main, inst.monitor]) if (a) { a.currentTime = tr.start; a.play().catch(() => {}); }
    } else finish(s.id, inst);
  };
  inst.main.addEventListener('ended', endOrLoop);
  // with a trim end, the browser pauses by itself at that point
  if (tr.end !== null) {
    inst.main.addEventListener('pause', () => { if (inst.main.currentTime >= tr.end - 0.08) endOrLoop(); });
    inst.main.addEventListener('timeupdate', () => { if (inst.main.currentTime >= tr.end) endOrLoop(); });
  }
  inst.main.addEventListener('error', () => {
    if (inst.done) return;
    finish(s.id, inst);
    s.missing = true;
    renderGrid();
    toast(`Could not play "${s.name}". The file may be missing or broken.`, 'bad');
  });
  const p = inst.main.play();
  if (p) p.catch((e) => { if (e.name !== 'AbortError') { finish(s.id, inst); toast('Could not play: ' + e.message, 'bad'); } });
  if (inst.monitor) inst.monitor.play().catch(() => {});

  const tile = document.querySelector(`.tile[data-id="${s.id}"]`);
  if (tile) { tile.classList.remove('flash'); void tile.offsetWidth; tile.classList.add('flash'); }
  if (s.missing) { delete s.missing; }
  updatePlayingClasses();
  startProgressLoop();
}

function finish(id, inst) {
  inst.done = true;
  if (inst.g) inst.g.disconnect();
  for (const a of [inst.main, inst.monitor]) if (a) { a.pause(); a.removeAttribute('src'); a.load(); }
  const list = (playing.get(id) || []).filter((x) => x !== inst);
  if (list.length) playing.set(id, list); else playing.delete(id);
  updatePlayingClasses();
}
function stopSound(id) { for (const inst of [...(playing.get(id) || [])]) finish(id, inst); }
function stopAll() {
  if (mus.main && !mus.main.paused) musicToggle();
  const n = playing.size;
  for (const id of [...playing.keys()]) stopSound(id);
  if (n) toast('Stopped all sounds');
}
function applyVolumes() {
  if (typeof musicVolumes === 'function') musicVolumes();
  for (const list of playing.values()) for (const inst of list) {
    const v = effectiveVolume(inst.sound);
    if (inst.g) inst.g.gain.value = inst.sound.volume ?? 1; else inst.main.volume = v;
    if (inst.monitor) inst.monitor.volume = v * routes().monVol;
  }
  for (const l of lives) {
    if (l.g) l.g.gain.value = l.vol; else l.main.volume = liveVolume(l);
    if (l.monitor) l.monitor.volume = liveVolume(l) * routes().monVol;
  }
}

function updatePlayingClasses() {
  document.querySelectorAll('.tile').forEach((t) => {
    const list = playing.get(t.dataset.id);
    t.classList.toggle('playing', !!list);
    const c = t.querySelector('.t-count');
    if (c) { c.hidden = !list || list.length < 2; c.textContent = list ? '×' + list.length : ''; }
    if (!list) t.style.setProperty('--p', 0);
  });
  const names = [...playing.keys()].map((id) => soundById(id)?.name).filter(Boolean);
  $('eq').classList.toggle('paused', !names.length);
  const now = $('nowText');
  now.textContent = '';
  if (!names.length) { now.className = 'muted'; now.textContent = 'Nothing playing'; return; }
  now.className = '';
  now.append('Playing ', el('b', {}, names.slice(0, 3).join(', ')));
  if (names.length > 3) now.append(` and ${names.length - 3} more`);
}

let rafOn = false;
function startProgressLoop() {
  if (rafOn) return;
  rafOn = true;
  const step = () => {
    if (!playing.size) { rafOn = false; return; }
    for (const [id, list] of playing) {
      const inst = list[list.length - 1];
      const a = inst.main;
      const t = document.querySelector(`.tile[data-id="${id}"]`);
      const tr = trimOf(inst.sound);
      const end = tr.end ?? a.duration;
      if (t && isFinite(end) && end > tr.start) t.style.setProperty('--p', clamp((a.currentTime - tr.start) / (end - tr.start), 0, 1));
      if (ui.drawer === id) drawTrim(a.currentTime);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- adding sounds ----------
const AUDIO_EXT = /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|webm|mp4)$/i;
async function addFiles(files) {
  if (ui.view === 'music') return addMusicFiles(files);
  files = [...files];
  const good = files.filter((f) => AUDIO_EXT.test(f.name));
  const bad = files.length - good.length;
  if (bad) toast(`${bad} file${bad > 1 ? 's were' : ' was'} skipped (not a sound file)`, 'bad');
  if (!good.length) return [];
  const page = currentPage();
  const t = toast(`Adding ${good.length} sound${good.length > 1 ? 's' : ''}...`, '', 60000);
  const added = [];
  for (const f of good) {
    try {
      const r = await fetch('/api/upload?name=' + encodeURIComponent(f.name), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Upload failed');
      const snd = {
        id: uid(), name: f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim().slice(0, 40) || 'Sound',
        file: data.file, color: COLORS[(board.sounds.length * 5) % COLORS.length], emoji: '', volume: 1, hotkey: '', pageId: page.id, loop: false,
      };
      board.sounds.push(snd);
      added.push(snd);
    } catch (e) {
      toast(`"${f.name}": ${e.message}`, 'bad');
    }
  }
  t.remove();
  if (added.length) {
    ui.search = ''; $('search').value = ''; ui.page = page.id;
    save(); render();
    toast(`Added ${added.length} sound${added.length > 1 ? 's' : ''} to ${page.name}`, 'good');
  }
  return added;
}

$('addBtn').addEventListener('click', () => $('filePicker').click());
$('filePicker').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });

// drag files from Explorer anywhere onto the page
let dragDepth = 0;
const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
window.addEventListener('dragenter', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  dragDepth++;
  $('dropTarget').textContent = ui.view === 'music' ? 'to your Music' : `to the page "${currentPage().name}"`;
  $('dropzone').hidden = false;
});
window.addEventListener('dragover', (e) => { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
window.addEventListener('dragleave', (e) => { if (hasFiles(e) && --dragDepth <= 0) { dragDepth = 0; $('dropzone').hidden = true; } });
window.addEventListener('drop', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  dragDepth = 0;
  $('dropzone').hidden = true;
  addFiles(e.dataTransfer.files);
});

// ---------- reordering (edit mode) ----------
let dragId = null;
function addReorder(t, s) {
  t.addEventListener('dragstart', (e) => {
    dragId = s.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', s.name);
    requestAnimationFrame(() => t.classList.add('dragging'));
  });
  t.addEventListener('dragend', () => {
    dragId = null;
    document.querySelectorAll('.tile').forEach((x) => x.classList.remove('dragging', 'drop-before', 'drop-after'));
  });
  t.addEventListener('dragover', (e) => {
    if (!dragId || dragId === s.id) return;
    e.preventDefault();
    const r = t.getBoundingClientRect();
    const after = e.clientX > r.left + r.width / 2;
    t.classList.toggle('drop-after', after);
    t.classList.toggle('drop-before', !after);
  });
  t.addEventListener('dragleave', () => t.classList.remove('drop-before', 'drop-after'));
  t.addEventListener('drop', (e) => {
    if (!dragId || dragId === s.id) return;
    e.preventDefault();
    const after = t.classList.contains('drop-after');
    const moving = soundById(dragId);
    board.sounds = board.sounds.filter((x) => x !== moving);
    const at = board.sounds.indexOf(s) + (after ? 1 : 0);
    board.sounds.splice(at, 0, moving);
    moving.pageId = s.pageId;
    dragId = null;
    save(); render();
  });
}

// ---------- pages ----------
function inlineName(anchorBtn, initial, onDone) {
  const input = el('input', { class: 'page-input', value: initial, maxlength: 30, style: 'width:140px;padding:5px 10px' });
  anchorBtn.replaceWith(input);
  input.focus(); input.select();
  let done = false;
  const finishName = (ok) => {
    if (done) return; done = true;
    const v = input.value.trim();
    onDone(ok && v ? v.slice(0, 30) : null);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') finishName(true); if (e.key === 'Escape') { e.stopPropagation(); finishName(false); } });
  input.addEventListener('blur', () => finishName(true));
}
function addPage() {
  const btn = $('pages').querySelector('.add-page');
  inlineName(btn, `Page ${board.pages.length + 1}`, (name) => {
    if (name) { const p = { id: uid(), name }; board.pages.push(p); ui.page = p.id; ui.search = ''; $('search').value = ''; save(); }
    render();
  });
}
function renamePage(p) {
  const btn = [...$('pages').children].find((b) => b.firstChild?.textContent === p.name && !b.classList.contains('add-page'));
  if (!btn) return;
  inlineName(btn, p.name, (name) => { if (name) { p.name = name; save(); } render(); });
}
$('renamePage').addEventListener('click', () => renamePage(currentPage()));
$('deletePage').addEventListener('click', () => {
  if (board.pages.length < 2) return;
  const p = currentPage();
  const sounds = board.sounds.filter((s) => s.pageId === p.id);
  const idx = board.pages.indexOf(p);
  const target = board.pages[idx === 0 ? 1 : idx - 1];
  if (sounds.length && !confirm(`Delete the page "${p.name}"?\n\nIts ${sounds.length} sound(s) will move to "${target.name}".`)) return;
  sounds.forEach((s) => { s.pageId = target.id; });
  board.pages.splice(idx, 1);
  ui.page = target.id;
  save(); render();
  toast(`Deleted page "${p.name}"`);
});

// ---------- edit drawer ----------
function openDrawer(id) {
  const s = soundById(id);
  if (!s) return;
  ui.drawer = id;
  rememberUi();
  document.querySelectorAll('.tile').forEach((t) => t.classList.toggle('editing-this', t.dataset.id === id));
  $('fName').value = s.name;
  $('fEmoji').value = s.emoji || '';
  $('fVol').value = Math.round((s.volume ?? 1) * 100);
  $('fVolVal').textContent = $('fVol').value + '%';
  $('fLoop').checked = !!s.loop;
  $('fPage').textContent = '';
  board.pages.forEach((p) => $('fPage').append(el('option', { value: p.id, selected: p.id === s.pageId }, p.name)));
  $('fFile').textContent = 'File: ' + s.file;
  loadTrim(s);
  setHotkeyLabel(s);
  renderSwatches(s);
  updatePreview(s);
  $('drawer').classList.add('open');
  $('drawer').setAttribute('aria-hidden', 'false');
}
function closeDrawer() {
  stopListening();
  ui.drawer = null;
  rememberUi();
  $('drawer').classList.remove('open');
  $('drawer').setAttribute('aria-hidden', 'true');
  document.querySelectorAll('.tile.editing-this').forEach((t) => t.classList.remove('editing-this'));
}
const editing = () => soundById(ui.drawer);
function changed(s, rerenderPages) {
  save();
  updatePreview(s);
  const old = document.querySelector(`.tile[data-id="${s.id}"]`);
  if (rerenderPages) render();
  else if (old) { const n = tileFor(s); n.style.animation = 'none'; old.replaceWith(n); fillIcons(n); updatePlayingClasses(); }
}
function updatePreview(s) {
  $('previewTile').style.setProperty('--c', s.color || COLORS[0]);
  $('pvEmoji').textContent = s.emoji || '';
  $('pvName').textContent = s.name;
}
function renderSwatches(s) {
  const box = $('swatches');
  box.textContent = '';
  for (const c of COLORS) {
    box.append(el('button', {
      type: 'button', class: c === s.color ? 'on' : '', style: `--c:${c}`, title: c, 'aria-label': 'Color ' + c,
      onclick: () => { s.color = c; renderSwatches(s); changed(s); },
    }));
  }
  const custom = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#8b5cf6', 'aria-label': 'Pick any color' });
  custom.addEventListener('input', () => { s.color = custom.value; changed(s); });
  custom.addEventListener('change', () => renderSwatches(s));
  box.append(el('label', { title: 'Pick any color' }, custom));
}
EMOJIS.forEach((em) => $('emojiGrid').append(el('button', {
  type: 'button', onclick: () => { const s = editing(); if (!s) return; s.emoji = em; $('fEmoji').value = em; changed(s); },
}, em)));
$('fName').addEventListener('input', (e) => { const s = editing(); if (!s) return; s.name = e.target.value.slice(0, 40) || 'Sound'; changed(s); });
$('fEmoji').addEventListener('input', (e) => { const s = editing(); if (!s) return; s.emoji = [...e.target.value.trim()].slice(0, 4).join(''); changed(s); });
$('fEmojiClear').addEventListener('click', () => { const s = editing(); if (!s) return; s.emoji = ''; $('fEmoji').value = ''; changed(s); });
$('fVol').addEventListener('input', (e) => {
  const s = editing(); if (!s) return;
  s.volume = Number(e.target.value) / 100;
  $('fVolVal').textContent = e.target.value + '%';
  applyVolumes(); save();
});
$('fLoop').addEventListener('change', (e) => { const s = editing(); if (!s) return; s.loop = e.target.checked; changed(s); });
$('fPage').addEventListener('change', (e) => { const s = editing(); if (!s) return; s.pageId = e.target.value; changed(s, true); });
$('pvPlay').addEventListener('click', () => { const s = editing(); if (s) { stopSound(s.id); play(s); } });
$('drawerClose').addEventListener('click', closeDrawer);
$('fDone').addEventListener('click', closeDrawer);
$('fDuplicate').addEventListener('click', () => {
  const s = editing(); if (!s) return;
  const copy = { ...s, id: uid(), name: (s.name + ' copy').slice(0, 40), hotkey: '' };
  delete copy.missing;
  board.sounds.splice(board.sounds.indexOf(s) + 1, 0, copy);
  save(); render(); openDrawer(copy.id);
  toast('Duplicated');
});
$('fDelete').addEventListener('click', () => {
  const s = editing(); if (!s) return;
  const idx = board.sounds.indexOf(s);
  stopSound(s.id);
  board.sounds.splice(idx, 1);
  closeDrawer(); save(); render();
  // the file is only removed after the undo window, and only if no other button uses it
  let undone = false;
  const t = toast(`Deleted "${s.name}"`, '', 7000, { label: 'Undo', fn: () => {
    undone = true; board.sounds.splice(Math.min(idx, board.sounds.length), 0, s); save(); render(); t.remove();
  } });
  setTimeout(() => {
    if (!undone && !board.sounds.some((x) => x.file === s.file)) api('delete-sound-file', { file: s.file }).catch(() => {});
  }, 7500);
});

// hotkeys: stored like "Ctrl+Shift+A", "F5", "Num1"
function comboFromEvent(e) {
  const c = e.code || '';
  if (/^(Shift|Control|Alt|Meta|OS)/.test(c) || !c) return null;
  let k = c;
  if (/^Key[A-Z]$/.test(c)) k = c.slice(3);
  else if (/^Digit\d$/.test(c)) k = c.slice(5);
  else if (/^Numpad/.test(c)) k = 'Num' + c.slice(6).replace('Add', '+').replace('Subtract', '-').replace('Multiply', '*').replace('Divide', '/').replace('Decimal', '.');
  else if (c.startsWith('Arrow')) k = c.slice(5);
  const parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  parts.push(k);
  return parts.join('+');
}
let listening = false;
function setHotkeyLabel(s) {
  $('fHotkey').textContent = s.hotkey || 'Click, then press a key';
  $('fHotkeyMsg').className = 'small muted';
  $('fHotkeyMsg').textContent = DESKTOP
    ? 'With Ctrl or Alt, an F-key or a numpad key it works everywhere, even in games. Plain keys only work inside the soundboard.'
    : 'Works while this page is focused. The desktop app makes shortcuts work everywhere.';
}
function stopListening() { listening = false; $('fHotkey').classList.remove('listening'); }
$('fHotkey').addEventListener('click', () => {
  listening = true;
  $('fHotkey').classList.add('listening');
  $('fHotkey').textContent = 'Press a key... (Esc to cancel)';
});
$('fHotkey').addEventListener('blur', () => { if (listening) { stopListening(); const s = editing(); if (s) setHotkeyLabel(s); } });
$('fHotkeyClear').addEventListener('click', () => { const s = editing(); if (!s) return; s.hotkey = ''; stopListening(); setHotkeyLabel(s); changed(s); });
function captureHotkey(e) {
  const s = editing();
  e.preventDefault(); e.stopPropagation();
  if (e.code === 'Escape') { stopListening(); if (s) setHotkeyLabel(s); return; }
  const combo = comboFromEvent(e);
  if (!combo || !s) return;
  stopListening();
  const other = board.sounds.find((x) => x !== s && x.hotkey === combo);
  s.hotkey = combo;
  setHotkeyLabel(s);
  if (other) { other.hotkey = ''; $('fHotkeyMsg').className = 'small bad'; $('fHotkeyMsg').textContent = `"${combo}" was used by "${other.name}"; it moved to this sound.`; render(); }
  changed(s);
}


// ---------- trim (edit drawer) ----------
let trimDuration = null; // seconds, for the sound open in the drawer
function loadTrim(s) {
  $('fStart').value = s.start ? s.start : '';
  $('fEnd').value = s.end ? s.end : '';
  trimDuration = null;
  $('fDur').textContent = '';
  drawTrim(null);
  const probe = new Audio();
  probe.preload = 'metadata';
  probe.addEventListener('loadedmetadata', () => {
    if (ui.drawer !== s.id) return;
    trimDuration = isFinite(probe.duration) ? probe.duration : null;
    $('fDur').textContent = trimDuration ? 'length ' + fmtTime(trimDuration) : '';
    drawTrim(null);
  });
  probe.src = soundUrl(s);
}
function fmtTime(sec) {
  const m = Math.floor(sec / 60), r = sec - m * 60;
  return `${m}:${r < 10 ? '0' : ''}${r.toFixed(1)}`;
}
function drawTrim(pos) {
  const s = editing(); if (!s) return;
  const bar = $('trimBar');
  bar.classList.toggle('unknown', !trimDuration);
  if (!trimDuration) { $('trimSel').style.cssText = ''; bar.classList.remove('on'); return; }
  const tr = trimOf(s);
  const end = tr.end ?? trimDuration;
  $('trimSel').style.left = (tr.start / trimDuration) * 100 + '%';
  $('trimSel').style.right = (1 - Math.min(end, trimDuration) / trimDuration) * 100 + '%';
  bar.classList.toggle('on', pos != null);
  if (pos != null) $('trimPos').style.left = (pos / trimDuration) * 100 + '%';
}
function setTrim(start, end) {
  const s = editing(); if (!s) return;
  start = Math.max(0, Math.round((Number(start) || 0) * 10) / 10);
  end = Number(end) > 0 ? Math.round(Number(end) * 10) / 10 : null;
  if (trimDuration && end !== null && end >= trimDuration - 0.05) end = null;
  if (end !== null && end <= start) { toast('The end must be after the start.', 'bad'); loadTrimFields(s); return; }
  if (start) s.start = start; else delete s.start;
  if (end !== null) s.end = end; else delete s.end;
  loadTrimFields(s);
  drawTrim(null);
  save();
}
function loadTrimFields(s) { $('fStart').value = s.start || ''; $('fEnd').value = s.end || ''; }
$('fStart').addEventListener('change', () => setTrim($('fStart').value, $('fEnd').value));
$('fEnd').addEventListener('change', () => setTrim($('fStart').value, $('fEnd').value));
$('fTrimReset').addEventListener('click', () => setTrim(0, null));
const previewPos = () => { const s = editing(); const l = s && playing.get(s.id); return l ? l[l.length - 1].main.currentTime : null; };
$('fSetStart').addEventListener('click', () => {
  const p = previewPos(); const s = editing(); if (!s) return;
  if (p == null) return toast('Click Preview first, then press this at the right moment.');
  setTrim(p, s.end);
});
$('fSetEnd').addEventListener('click', () => {
  const p = previewPos(); const s = editing(); if (!s) return;
  if (p == null) return toast('Click Preview first, then press this at the right moment.');
  setTrim(s.start, p);
});
// click the bar: preview from that point (ignores the trim start)
$('trimBar').addEventListener('click', (e) => {
  const s = editing(); if (!s || !trimDuration) return;
  const r = $('trimBar').getBoundingClientRect();
  const at = clamp((e.clientX - r.left) / r.width, 0, 1) * trimDuration;
  stopSound(s.id);
  play(s);
  const inst = playing.get(s.id)?.[0];
  if (inst) for (const a of [inst.main, inst.monitor]) if (a) a.currentTime = at;
});

// ---------- add from link ----------
function openLink() {
  $('linkModal').hidden = false;
  $('linkMsg').textContent = ''; $('linkMsg').className = 'small muted';
  $('linkUrl').value = ''; $('linkStart').value = ''; $('linkEnd').value = '';
  setTimeout(() => $('linkUrl').focus(), 30);
}
const closeLink = () => { if (!$('linkGo').disabled) $('linkModal').hidden = true; };
$('linkBtn').addEventListener('click', openLink);
$('linkClose').addEventListener('click', () => { $('linkModal').hidden = true; });
$('linkModal').addEventListener('mousedown', (e) => { if (e.target === $('linkModal')) closeLink(); });
$('linkForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = $('linkUrl').value.trim();
  if (!url) return;
  // "1:02:03", "1:23" or "45" -> seconds
  const secs = (v) => {
    v = v.trim().replace(',', '.');
    if (!v) return null;
    if (!/^\d+(:\d{1,2}){0,2}(\.\d+)?$/.test(v)) return NaN;
    return v.split(':').reduce((acc, part) => acc * 60 + Number(part), 0);
  };
  const start = secs($('linkStart').value), end = secs($('linkEnd').value);
  if (Number.isNaN(start) || Number.isNaN(end)) {
    $('linkMsg').className = 'small bad';
    $('linkMsg').textContent = 'Write times like 45, 1:23 or 1:02:03.';
    return;
  }
  const page = currentPage();
  $('linkGo').disabled = true;
  $('linkMsg').className = 'small muted';
  $('linkMsg').innerHTML = '<span class="spin"></span>';
  $('linkMsg').append('Getting the sound... (videos can take up to a minute)');
  try {
    const r = await api('from-link', { url, start, end });
    if (ui.view === 'music') {
      board.music.push({ id: uid(), name: r.name || 'Song', file: r.file });
      save(); render();
      $('linkModal').hidden = true;
      toast(`Added "${r.name}" to Music`, 'good');
      return;
    }
    const s = {
      id: uid(), name: r.name || 'Sound', file: r.file, color: COLORS[(board.sounds.length * 5) % COLORS.length],
      emoji: '', volume: 1, hotkey: '', pageId: page.id, loop: false,
    };
    board.sounds.push(s);
    ui.search = ''; $('search').value = ''; ui.page = page.id;
    save(); render();
    $('linkModal').hidden = true;
    openDrawer(s.id);
    toast(`Added "${s.name}". Trim it here if you only want part of it.`, 'good', 5000);
  } catch (err) {
    $('linkMsg').className = 'small bad';
    $('linkMsg').textContent = err.message;
  } finally {
    $('linkGo').disabled = false;
  }
});

// ---------- tab audio (record + live) ----------
const CAN_CAPTURE = !!navigator.mediaDevices?.getDisplayMedia;
// Ask the browser for a tab (or the screen) with its sound. Returns the stream, or null.
// Desktop app: capture the "Open site" window (one window = one tab)
let siteNext = null; // what to do once a site is opened: 'live' | 'rec'
async function siteAudio(muteTab, then) {
  const src = await window.desktop.siteSource();
  if (!src) { siteNext = then; $('siteModal').hidden = false; return null; }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: src.id } }, video: false });
  } catch {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: src.id } }, video: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: src.id } } }); }
    catch (e) { toast('Could not get the sound of the site: ' + e.message, 'bad'); return null; }
  }
  stream.siteTitle = (src.title || 'Site').slice(0, 40);
  if (muteTab) window.desktop.siteMute(true);
  return stream;
}
async function openSiteUrl(url) {
  $('siteModal').hidden = true;
  await window.desktop.openSite(url);
  const next = siteNext; siteNext = null;
  if (next) setTimeout(() => (next === 'live' ? addLive() : $('recStart').click()), 2500);
}
if (DESKTOP) {
  $('siteModal').addEventListener('click', (e) => { const b = e.target.closest('[data-site]'); if (b) openSiteUrl(b.dataset.site); });
  $('siteGo').addEventListener('click', () => { const u = $('siteUrl').value.trim(); if (u) openSiteUrl(u); });
  $('siteUrl').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('siteGo').click(); });
  $('siteClose').addEventListener('click', () => { $('siteModal').hidden = true; siteNext = null; });
  window.desktop.onSiteClosed(() => { for (const l of [...lives]) if (l.site) removeLive(l); });
}
async function pickTabAudio(muteTab) {
  if (DESKTOP) return siteAudio(muteTab, muteTab ? 'live' : 'rec');
  if (!CAN_CAPTURE) { toast('This browser cannot share tab sound. Use Chrome or Edge.', 'bad'); return null; }
  let stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: !!muteTab, restrictOwnAudio: true },
      // Live tab: offer only tabs (a whole screen would also capture the soundboard and echo)
      systemAudio: muteTab ? 'exclude' : 'include', monitorTypeSurfaces: muteTab ? 'exclude' : 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'include', preferCurrentTab: false,
    });
  } catch (e) {
    if (e.name !== 'NotAllowedError') toast('Could not share: ' + e.message, 'bad');
    return null;
  }
  if (!stream.getAudioTracks().length) {
    stream.getTracks().forEach((t) => t.stop());
    toast('No sound was shared. Pick a tab and turn on "Also share tab audio".', 'bad', 6000);
    return null;
  }
  return stream;
}
function sourceName(stream, fallback) {
  const v = stream.getVideoTracks()[0];
  const label = (v && v.label) || '';
  // browsers often give technical ids instead of a tab title; only keep readable names
  if (!label || /^(web-contents-media-stream|window:|screen:)/i.test(label) || (!/\s/.test(label) && label.length > 18)) return fallback;
  return label.slice(0, 40);
}
// level meter (0..1) for a stream; returns { level(), close() }
function meterFor(stream) {
  const ctx = new AudioContext();
  const src = ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks()));
  const an = ctx.createAnalyser();
  an.fftSize = 512;
  src.connect(an);
  const buf = new Float32Array(an.fftSize);
  return {
    ctx, src,
    level() { an.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); return Math.min(1, m * 1.4); },
    close() { ctx.close().catch(() => {}); },
  };
}

// ----- record a clip -----
const REC_MAX = 180; // seconds
let rec = null; // { stream, chunks, recorder, meter, started, timer, cancelled }
function openRec() {
  $('recModal').hidden = false;
  $('recIntro').hidden = false;
  $('recLive').hidden = true;
}
function closeRec() {
  if (rec) { rec.cancelled = true; stopRec(); }
  $('recModal').hidden = true;
}
$('recBtn').addEventListener('click', openRec);
$('recClose').addEventListener('click', closeRec);
$('recCancel').addEventListener('click', closeRec);
$('recModal').addEventListener('mousedown', (e) => { if (e.target === $('recModal') && !rec) closeRec(); });
$('recStart').addEventListener('click', async () => {
  const stream = await pickTabAudio(false);
  if (!stream) return;
  const audio = new MediaStream(stream.getAudioTracks());
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
  const recorder = new MediaRecorder(audio, type ? { mimeType: type } : {});
  rec = { stream, chunks: [], recorder, meter: meterFor(stream), started: Date.now(), name: stream.siteTitle || sourceName(stream, '') };
  recorder.ondataavailable = (e) => { if (e.data.size) rec?.chunks.push(e.data); };
  recorder.onstop = () => saveRecording();
  stream.getTracks().forEach((t) => t.addEventListener('ended', () => { if (rec && rec.recorder.state === 'recording') stopRec(); }));
  recorder.start(250);
  $('recIntro').hidden = true;
  $('recLive').hidden = false;
  $('recFrom').textContent = rec.name ? 'from ' + rec.name : '';
  const tick = () => {
    if (!rec) return;
    const sec = (Date.now() - rec.started) / 1000;
    $('recTime').textContent = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
    $('recLevel').style.width = rec.meter.level() * 100 + '%';
    if (sec >= REC_MAX) { toast('Stopped at 3 minutes.'); stopRec(); return; }
    rec.timer = requestAnimationFrame(tick);
  };
  tick();
});
$('recStop').addEventListener('click', () => stopRec());
function stopRec() {
  if (!rec) return;
  cancelAnimationFrame(rec.timer);
  if (rec.recorder.state !== 'inactive') rec.recorder.stop(); else saveRecording();
  rec.stream.getTracks().forEach((t) => t.stop());
  rec.meter.close();
}
// turn the recording into a WAV file (exact length, easy to trim) and add it as a sound
async function saveRecording() {
  const r = rec;
  rec = null;
  if (!r || r.cancelled) return;
  $('recModal').hidden = true;
  if (!r.chunks.length) return toast('Nothing was recorded.', 'bad');
  const t = toast('Saving the recording...', '', 60000);
  try {
    const blob = new Blob(r.chunks, { type: r.recorder.mimeType || 'audio/webm' });
    const ctx = new AudioContext();
    const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
    ctx.close().catch(() => {});
    const n = board.sounds.filter((s) => /^Recording \d+$/.test(s.name)).length + 1;
    const file = new File([encodeWav(decoded)], `Recording ${n}.wav`, { type: 'audio/wav' });
    t.remove();
    const added = await addFiles([file]);
    if (added && added[0]) {
      if (r.name) { added[0].name = r.name.slice(0, 40); save(); render(); }
      openDrawer(added[0].id);
      toast('Recorded. Trim the start and end here.', 'good', 5000);
    }
  } catch (e) {
    t.remove();
    toast('Could not save the recording: ' + e.message, 'bad');
  }
}
function encodeWav(buf) {
  const ch = Math.min(2, buf.numberOfChannels), rate = buf.sampleRate, len = buf.length;
  const out = new DataView(new ArrayBuffer(44 + len * ch * 2));
  const w = (o, str) => { for (let i = 0; i < str.length; i++) out.setUint8(o + i, str.charCodeAt(i)); };
  w(0, 'RIFF'); out.setUint32(4, 36 + len * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true); out.setUint32(24, rate, true);
  out.setUint32(28, rate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, len * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { const v = clamp(data[c][i], -1, 1); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
  return out.buffer;
}

// ----- live pass-through: a tab's sound goes straight to the output device -----
const lives = []; // { id, name, stream, main, monitor, vol, meter, el }
async function addLive() {
  const stream = await pickTabAudio(true); // mute the tab itself; we play it on the chosen device
  if (!stream) return;
  const surface = DESKTOP ? 'browser' : stream.getVideoTracks()[0]?.getSettings().displaySurface;
  if (surface && surface !== 'browser') {
    stream.getTracks().forEach((t) => t.stop());
    toast('Live tab only works with a browser tab. A whole screen or window also catches the soundboard itself, so everything plays twice. Pick a tab.', 'bad', 9000);
    return;
  }
  const aset = stream.getAudioTracks()[0].getSettings();
  if (!DESKTOP && aset.suppressLocalAudioPlayback === false) {
    toast('Your browser keeps playing the tab too, so you may hear it twice. Update Chrome/Edge, or turn the tab\'s own volume down.', 'bad', 9000);
  }
  const st = S();
  const audioOnly = new MediaStream(stream.getAudioTracks());
  const mk = (sink, v) => {
    const a = new Audio();
    a.srcObject = audioOnly;
    a.volume = v;
    if (sink && SINK_OK) a.setSinkId(sink).catch(() => {});
    a.play().catch(() => {});
    return a;
  };
  const live = { id: uid(), name: stream.siteTitle || sourceName(stream, `Tab sound ${lives.length + 1}`), stream, vol: 1, site: DESKTOP };
  const r = routes();
  if (r.bus) {
    live.src = r.bus.ctx.createMediaStreamSource(audioOnly);
    live.g = r.bus.ctx.createGain();
    live.g.gain.value = live.vol;
    live.src.connect(live.g);
    live.g.connect(r.bus.in);
    if (r.bus.ctx.state === 'suspended') r.bus.ctx.resume();
  } else live.main = mk(r.main, liveVolume(live));
  // the tab is muted while shared, so also play it where you listen (if that's a different device)
  if (r.monitor !== null) live.monitor = mk(r.monitor, liveVolume(live) * r.monVol);
  live.meter = meterFor(stream);
  stream.getTracks().forEach((t) => t.addEventListener('ended', () => removeLive(live)));
  lives.push(live);
  renderLives();
  toast(`Live: "${live.name}" now plays through the soundboard`, 'good');
}
function liveVolume(l) { return S().hearSelf === false ? 0 : clamp(l.vol * S().masterVolume, 0, 1); }
function removeLive(l) {
  const i = lives.indexOf(l);
  if (i < 0) return;
  lives.splice(i, 1);
  if (l.g) { l.src.disconnect(); l.g.disconnect(); }
  for (const a of [l.main, l.monitor]) if (a) { a.pause(); a.srcObject = null; }
  l.stream.getTracks().forEach((t) => t.stop());
  l.meter.close();
  if (l.site && !lives.some((x) => x.site)) window.desktop.siteMute(false);
  renderLives();
}
function renderLives() {
  const box = $('lives');
  box.textContent = '';
  box.hidden = !lives.length;
  $('liveBtn').classList.toggle('on', lives.length > 0);
  for (const l of lives) {
    const vol = el('input', { type: 'range', min: 0, max: 100, value: Math.round(l.vol * 100), 'aria-label': 'Volume of ' + l.name });
    vol.addEventListener('input', () => { l.vol = Number(vol.value) / 100; applyVolumes(); });
    const lvl = el('i');
    l.lvl = lvl;
    box.append(el('div', { class: 'live' },
      el('span', { class: 'dot' }),
      el('div', { class: 'meta' },
        el('div', { class: 'name', title: l.name }, 'Live: ' + l.name),
        el('div', { class: 'row' }, vol),
        el('div', { class: 'lvl' }, lvl)),
      el('button', { type: 'button', class: 'icon-btn', 'data-icon': 'x', title: 'Stop sharing this tab', onclick: () => removeLive(l) })));
  }
  fillIcons(box);
  if (lives.length) liveMeterLoop();
}
let liveLoopOn = false;
function liveMeterLoop() {
  if (liveLoopOn) return;
  liveLoopOn = true;
  const step = () => {
    if (!lives.length) { liveLoopOn = false; return; }
    for (const l of lives) if (l.lvl) l.lvl.style.width = l.meter.level() * 100 + '%';
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
$('liveBtn').addEventListener('click', addLive);

// ---------- audio devices + Discord ----------
// Discord mode: sounds play into the VB-CABLE virtual cable ("CABLE Input") and on your normal device,
// and your microphone is sent into the cable too. In Discord, the input device is "CABLE Output".
const devs = { out: [], in: [], named: false, defaultOut: '' };
async function loadDevices() {
  try {
    const all = await navigator.mediaDevices.enumerateDevices();
    const real = (d) => d.deviceId !== 'default' && d.deviceId !== 'communications';
    devs.out = all.filter((d) => d.kind === 'audiooutput' && real(d));
    devs.in = all.filter((d) => d.kind === 'audioinput' && real(d) && !/CABLE/i.test(d.label));
    devs.named = all.some((d) => d.label);
    devs.defaultOut = (all.find((d) => d.kind === 'audiooutput' && d.deviceId === 'default') || {}).label || '';
  } catch { /* ignore */ }
  await syncBus();
  refreshDiscord();
  syncMic();
}
const cable = () => devs.out.find((d) => /^CABLE Input\b/i.test(d.label)) || devs.out.find((d) => /VB-Audio/i.test(d.label) && /input|in\b/i.test(d.label));
function discordState() {
  if (!SINK_OK) return 'unsupported';
  if (!S().discord) return 'off';
  if (!devs.named) return 'permission';
  if (!cable()) return 'nocable';
  return 'ready';
}
// where sounds go: main device id ('' = Windows default), optional second device, its volume
function routes() {
  const st = S();
  if (st.discord) {
    const c = discordState() === 'ready' && cable();
    // master volume = what you hear; "Sound volume in Discord" = what friends hear
    if (c) return { main: c.deviceId, monitor: st.hearSelf === false ? null : '', monVol: 1, bus: bus && bus.sink === c.deviceId && bus.ok ? bus : null };
    return { main: '', monitor: null, monVol: 1 }; // not set up yet: just play on your speakers
  }
  const m = st.monitorDeviceId;
  const monitor = SINK_OK && m && m !== st.outputDeviceId ? (m === 'default' ? '' : m) : null;
  return { main: st.outputDeviceId, monitor, monVol: st.monitorVolume };
}
async function askDevicePermission() {
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    st.getTracks().forEach((t) => t.stop());
  } catch {
    toast('The browser did not allow it. Click the lock icon next to the address, allow the microphone, and try again.', 'bad', 8000);
  }
  await loadDevices();
}

// ----- the cable mixer: sounds and live tabs -> Discord volume -> limiter -> CABLE Input -----
let bus = null; // { ctx, in, comp, sink, ok }
async function syncBus() {
  const c = discordState() === 'ready' && cable();
  if (!c) { if (bus) { bus.ctx.close().catch(() => {}); bus = null; } return; }
  if (bus && bus.sink === c.deviceId) { applyBusVolume(); return; }
  if (bus) bus.ctx.close().catch(() => {});
  const ctx = new AudioContext({ latencyHint: 'balanced' });
  const input = ctx.createGain();
  const comp = ctx.createDynamicsCompressor(); // keeps boosted sounds from crackling
  comp.threshold.value = -3; comp.knee.value = 3; comp.ratio.value = 20; comp.attack.value = 0.002; comp.release.value = 0.15;
  input.connect(comp);
  comp.connect(ctx.destination);
  const b = { ctx, in: input, comp, sink: c.deviceId, ok: false, loud: false };
  bus = b;
  applyBusVolume();
  try { if (!ctx.setSinkId) throw new Error('old browser'); await ctx.setSinkId(c.deviceId); b.ok = true; }
  catch { b.ok = false; } // falls back to playing straight into the cable at up to 100%
}
function applyBusVolume() {
  if (!bus) return;
  const loud = !!S().loudUnlock;
  bus.in.gain.value = loud ? S().discordVolume ?? 1 : Math.min(S().discordVolume ?? 1, 2);
  if (bus.loud !== loud) {
    // danger mode skips the limiter so it really distorts
    bus.in.disconnect();
    bus.in.connect(loud ? bus.ctx.destination : bus.comp);
    bus.loud = loud;
  }
}

// ----- microphone into the cable -----
let mic = null; // { key, stream, ctx, gain, an, buf }
let micMuted = false;
let micErr = '';
let micTry = 0;
function stopMic() {
  micTry++;
  if (!mic) return;
  mic.stream.getTracks().forEach((t) => t.stop());
  mic.ctx.close().catch(() => {});
  if (mic.el) { mic.el.pause(); mic.el.srcObject = null; }
  mic = null;
  refreshDiscord();
}
async function syncMic() {
  if (inBrowser) return stopMic(); // the browser page sends the mic instead
  const st = S();
  const c = cable();
  if (!(st.micToDiscord && discordState() === 'ready')) return stopMic();
  const key = (st.micDeviceId || '') + '|' + c.deviceId + '|' + !!st.micClean;
  if (mic && mic.key === key) { mic.gain.gain.value = micMuted ? 0 : st.micVolume ?? 1; return; }
  stopMic();
  const me = micTry;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      // browser voice processing chops the voice (echo cancellation cuts it while sounds play),
      // so it is off unless "Clean up my mic" is on; Discord can do its own processing
      audio: {
        deviceId: st.micDeviceId ? { exact: st.micDeviceId } : undefined,
        echoCancellation: false, noiseSuppression: !!st.micClean, autoGainControl: false,
        channelCount: 1, latency: 0.02,
      },
    });
  } catch (e) {
    micErr = e.name === 'NotAllowedError' ? 'The browser blocked the microphone.' : 'Could not open the microphone (' + e.message + ').';
    refreshDiscord();
    return;
  }
  if (me !== micTry) { stream.getTracks().forEach((t) => t.stop()); return; }
  micErr = '';
  const ctx = new AudioContext({ latencyHint: 'balanced' });
  const src = ctx.createMediaStreamSource(stream);
  const gain = ctx.createGain();
  gain.gain.value = micMuted ? 0 : st.micVolume ?? 1;
  const an = ctx.createAnalyser();
  an.fftSize = 512;
  src.connect(gain);
  gain.connect(an);
  const m = { key, stream, ctx, gain, an, buf: new Float32Array(512) };
  if (ctx.setSinkId) {
    gain.connect(ctx.destination);
    try { await ctx.setSinkId(c.deviceId); } catch { micErr = 'Could not send the mic to the cable.'; }
  } else {
    const dest = ctx.createMediaStreamDestination();
    gain.connect(dest);
    m.el = new Audio();
    m.el.srcObject = dest.stream;
    m.el.setSinkId(c.deviceId).then(() => m.el.play()).catch(() => { micErr = 'Could not send the mic to the cable.'; });
  }
  mic = m;
  refreshDiscord();
  micLevelLoop();
}
const micLevel = () => {
  if (!mic || mic.ctx.state !== 'running') return 0;
  mic.an.getFloatTimeDomainData(mic.buf);
  let p = 0;
  for (const v of mic.buf) p = Math.max(p, Math.abs(v));
  return Math.min(1, p * 1.6);
};
let micLoopOn = false;
function micLevelLoop() {
  if (micLoopOn) return;
  micLoopOn = true;
  const step = () => {
    if (!mic) { micLoopOn = false; $('sMicLevel').style.width = '0'; $('dChip').style.setProperty('--lvl', 0); return; }
    const l = micLevel();
    $('sMicLevel').style.width = l * 100 + '%';
    $('dChip').style.setProperty('--lvl', l);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// browsers only start audio after you click or press a key on the page
const wake = () => {
  if (bus && bus.ctx.state === 'suspended') bus.ctx.resume();
  if (mic && mic.ctx.state === 'suspended') mic.ctx.resume().then(refreshDiscord);
};
document.addEventListener('pointerdown', wake, true);
document.addEventListener('keydown', wake, true);

// ----- Discord chip (bottom bar) + Settings -----
function refreshDiscord() {
  const st = S();
  const state = discordState();
  const chip = $('dChip');
  const text = $('dChipText');
  chip.className = 'discord-chip ' + state;
  const micOn = st.micToDiscord && state === 'ready';
  $('dMicBtn').hidden = !micOn;
  $('dMicBtn').dataset.icon = micMuted ? 'micoff' : 'mic';
  $('dMicBtn').classList.toggle('off', micMuted);
  $('dMicBtn').title = micMuted ? 'Your mic is muted in Discord. Click to unmute.' : 'Click to mute your mic in Discord';
  fillIcons(chip);
  text.textContent = {
    unsupported: 'Discord: use Chrome or Edge', off: 'Discord off', permission: 'Set up Discord',
    nocable: 'Discord: no virtual cable', ready: micOn && mic && mic.ctx.state === 'suspended' ? 'Discord on · click page to start mic' : 'Discord on',
  }[state];
  if (state === 'ready' && micOn && micErr) text.textContent = 'Discord on · mic problem';
  renderDock();

  // settings panel
  $('sDiscord').checked = !!st.discord;
  $('sDiscord').disabled = !SINK_OK;
  $('sDiscordOpts').hidden = !st.discord;
  $('sMic').checked = !!st.micToDiscord;
  $('sMicOpts').hidden = !st.micToDiscord;
  $('sMicClean').checked = !!st.micClean;
  $('sMicVol').value = Math.round((st.micVolume ?? 1) * 100);
  $('sMicVolVal').textContent = $('sMicVol').value + '%';
  const box = $('sCable');
  box.textContent = '';
  const line = (cls, msg, btn) => {
    box.className = 'status ' + cls;
    box.append(el('span', { class: 'status-dot' }), el('span', {}, msg));
    if (btn) box.append(btn);
  };
  if (state === 'unsupported') line('bad', 'This browser cannot choose where sound goes. Open the soundboard in Chrome or Edge.');
  else if (state === 'off') line('muted', 'Off: sounds only play on this PC.');
  else if (state === 'permission') line('warn', 'The browser needs your OK once to see your audio devices.', el('button', { type: 'button', class: 'btn small primary', onclick: askDevicePermission }, 'Allow'));
  else if (state === 'nocable') line('bad', 'No virtual cable found. Install VB-CABLE (free, from vb-audio.com), restart the PC, then reopen this page.');
  else if (micErr && st.micToDiscord) line('warn', micErr, el('button', { type: 'button', class: 'btn small', onclick: () => { micErr = ''; stopMic(); syncMic(); } }, 'Try again'));
  else if (/CABLE/i.test(devs.defaultOut)) line('warn', 'Windows plays everything into the cable (it is your default output). Set your speakers or headphones as the default in Windows sound settings.');
  else line('good', `Ready: found ${cable().label.replace(/\s*\(VB-Audio Virtual Cable\)/i, '')}.` + (st.micToDiscord ? ' Your mic and the sounds go to Discord.' : ' Sounds go to Discord.'));

  // mic list
  const ms = $('sMicDev');
  const keep = st.micDeviceId || '';
  ms.textContent = '';
  ms.append(el('option', { value: '' }, 'Windows default microphone'));
  devs.in.forEach((d, i) => ms.append(el('option', { value: d.deviceId }, d.label || `Microphone ${i + 1}`)));
  ms.value = [...ms.options].some((o) => o.value === keep) ? keep : '';
}

function fillAdvanced() {
  const out = $('sOutput'), mon = $('sMonitor');
  if (!SINK_OK) { $('sAdvanced').hidden = true; return; }
  const opts = (sel, v, extra) => {
    sel.textContent = '';
    extra.forEach(([val, label]) => sel.append(el('option', { value: val }, label)));
    devs.out.forEach((d, i) => sel.append(el('option', { value: d.deviceId }, d.label || `Output device ${i + 1}`)));
    if (v && ![...sel.options].some((o) => o.value === v)) sel.append(el('option', { value: v }, 'Saved device (not connected)'));
    sel.value = v || '';
  };
  opts(out, S().outputDeviceId, [['', 'Windows default']]);
  opts(mon, S().monitorDeviceId, [['', 'Nothing (off)'], ['default', 'Windows default']]);
  $('sMonVol').value = Math.round(S().monitorVolume * 100);
  $('sMonVolVal').textContent = $('sMonVol').value + '%';
  $('sMonVol').disabled = !S().monitorDeviceId;
}
async function openSettings() {
  $('settings').hidden = false;
  renderMusicKeys();
  renderPresets();
  $('sDancer').checked = S().dancer !== false;
  openSettingsFx();
  $('sSize').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.size === S().tileSize));
  await loadDevices();
  fillAdvanced();
}
const closeSettings = () => { $('settings').hidden = true; mkListening = null; };
$('settingsBtn').addEventListener('click', openSettings);
$('settingsClose').addEventListener('click', closeSettings);
$('settings').addEventListener('mousedown', (e) => { if (e.target === $('settings')) closeSettings(); });
$('sDiscord').addEventListener('change', async (e) => {
  S().discord = e.target.checked; save();
  if (S().discord && !devs.named) await askDevicePermission();
  await syncBus(); refreshDiscord(); syncMic();
});
$('sMic').addEventListener('change', (e) => { S().micToDiscord = e.target.checked; save(); refreshDiscord(); syncMic(); });
$('sMicDev').addEventListener('change', (e) => { S().micDeviceId = e.target.value; save(); syncMic(); });
$('sMicClean').addEventListener('change', (e) => { S().micClean = e.target.checked; save(); syncMic(); });
$('sMicVol').addEventListener('input', (e) => { S().micVolume = Number(e.target.value) / 100; $('sMicVolVal').textContent = e.target.value + '%'; if (mic && !micMuted) mic.gain.gain.value = S().micVolume; renderDock(); save(); });
$('sOutput').addEventListener('change', (e) => { S().outputDeviceId = e.target.value; save(); });
$('sMonitor').addEventListener('change', (e) => { S().monitorDeviceId = e.target.value; $('sMonVol').disabled = !e.target.value; save(); });
$('sMonVol').addEventListener('input', (e) => { S().monitorVolume = Number(e.target.value) / 100; $('sMonVolVal').textContent = e.target.value + '%'; applyVolumes(); save(); });
$('dChipBtn').addEventListener('click', () => {
  if (discordState() === 'permission') askDevicePermission();
  else openSettings();
});
$('dMicBtn').addEventListener('click', () => {
  micMuted = !micMuted;
  if (mic) mic.gain.gain.value = micMuted ? 0 : S().micVolume ?? 1;
  refreshDiscord();
  toast(micMuted ? 'Mic muted in Discord (sounds still play)' : 'Mic on', micMuted ? '' : 'good');
});
navigator.mediaDevices?.addEventListener?.('devicechange', () => { loadDevices().then(() => { if (!$('settings').hidden) fillAdvanced(); }); });
$('sSize').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S().tileSize = b.dataset.size; save(); render();
  $('sSize').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
});
$('sFolder').addEventListener('click', () => api('open-folder', {}).catch((e) => toast(e.message, 'bad')));

// ---------- dock ----------
$('stopAll').addEventListener('click', stopAll);
$('master').addEventListener('input', (e) => {
  S().masterVolume = Number(e.target.value) / 100;
  if (S().hearSelf === false) S().hearSelf = true; // moving the slider turns hearing back on
  renderDock(); applyVolumes(); save();
});
$('hearChk').addEventListener('change', (e) => { S().hearSelf = e.target.checked; renderDock(); applyVolumes(); save(); });
$('sendVol').addEventListener('input', (e) => { S().discordVolume = sendToGain(Number(e.target.value)); renderDock(); applyBusVolume(); save(); });
$('loudChk').addEventListener('change', (e) => {
  S().loudUnlock = e.target.checked;
  if (!S().loudUnlock) S().discordVolume = Math.min(S().discordVolume ?? 1, 2);
  applyBusVolume(); renderDock(); save();
  toast(S().loudUnlock ? 'DANGER MODE: up to ×10000 and no limiter. Your friends\' ears are in your hands.' : 'Back to safe volume (max 200%).', S().loudUnlock ? 'bad' : 'good', 4500);
});
$('micLoudChk').addEventListener('change', (e) => {
  S().micLoud = e.target.checked;
  if (!S().micLoud) S().micVolume = Math.min(S().micVolume ?? 1, 3);
  if (mic && !micMuted) mic.gain.gain.value = S().micVolume;
  renderDock(); save();
  toast(S().micLoud ? 'DANGER MODE: your mic goes up to ×10000. Good luck to your friends.' : 'Mic back to safe volume (max 300%).', S().micLoud ? 'bad' : 'good', 4500);
});
$('voiceVol').addEventListener('input', (e) => {
  S().micVolume = S().micLoud ? sendToGain(Number(e.target.value), true) : Number(e.target.value) / 100;
  if (mic && !micMuted) mic.gain.gain.value = S().micVolume;
  renderDock(); refreshDiscord(); save();
});
$('modeSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  S().mode = b.dataset.mode; save(); renderDock();
});
$('editToggle').addEventListener('click', toggleEdit);
function toggleEdit() {
  ui.editing = !ui.editing;
  if (!ui.editing) closeDrawer();
  render();
}
$('search').addEventListener('input', (e) => { ui.search = e.target.value; renderPages(); renderGrid(); rememberUi(); });

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (listening) return captureHotkey(e);
  if (mkListening) return captureMusicKey(e);
  const typing = e.target.closest?.('input, select, textarea') && e.target.type !== 'range' && e.target.type !== 'checkbox';
  if (e.key === 'Escape') {
    if (typing) { e.target.blur(); if (e.target === $('search') && ui.search) { ui.search = ''; e.target.value = ''; render(); } return; }
    if (!$('settings').hidden) return closeSettings();
    if (!$('linkModal').hidden) return closeLink();
    if (!$('recModal').hidden) return closeRec();
    if (ui.drawer) return closeDrawer();
    return stopAll();
  }
  if (typing || e.repeat) return;
  const combo = comboFromEvent(e);
  const mk = combo && Object.entries(S().musicKeys || {}).find(([, k]) => k === combo);
  if (mk) { e.preventDefault(); return MUSIC_ACTIONS[mk[0]](); }
  const pk = combo && (S().presets || []).find((p) => p.key === combo);
  if (pk) { e.preventDefault(); return applyPreset(pk); }
  const s = combo && board.sounds.find((x) => x.hotkey === combo);
  if (s) { e.preventDefault(); return trigger(s); }
  if (ui.view === 'music' && !e.ctrlKey && !e.altKey) {
    if (e.code === 'Space') { e.preventDefault(); return musicToggle(); }
    if (e.code === 'ArrowRight') { e.preventDefault(); return musicSkip(5); }
    if (e.code === 'ArrowLeft') { e.preventDefault(); return musicSkip(-5); }
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === '/') { e.preventDefault(); $('search').focus(); }
  else if (e.key === 'e' || e.key === 'E') toggleEdit();
});

// ---------- toasts ----------
function toast(text, kind = '', ms = 3200, action) {
  const t = el('div', { class: 'toast ' + kind }, text);
  if (action) t.append(el('button', { type: 'button', onclick: action.fn }, action.label));
  $('toasts').append(t);
  const box = $('toasts');
  while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 220); }, ms);
  return t;
}

// ---------- live reload (while you edit the files in web/) ----------
function connectLive() {
  const es = new EventSource('/api/live' + (DESKTOP ? '?app=1' : ''));
  es.addEventListener('clients', (e) => {
    if (!DESKTOP) return;
    let n = 0; try { n = JSON.parse(e.data).browsers; } catch { /* ignore */ }
    const was = inBrowser; inBrowser = n > 0;
    if (was === inBrowser) return;
    $('browserBanner').hidden = !inBrowser;
    if (inBrowser) { stopAll(); stopMic(); toast('The soundboard is open in your browser: the app now only sends your shortcuts there.', 'good', 6000); }
    else syncMic();
  });
  es.addEventListener('hotkey', (e) => { if (!DESKTOP) { try { runHotkey(JSON.parse(e.data).id); } catch { /* ignore */ } } });
  es.addEventListener('css', () => {
    const link = $('css');
    const fresh = link.cloneNode();
    fresh.href = 'style.css?t=' + Date.now();
    fresh.addEventListener('load', () => link.remove());
    link.after(fresh);
    fresh.id = 'css'; link.id = '';
  });
  es.addEventListener('reload', () => location.reload());
  // another tab changed the board: load it here too
  es.addEventListener('board', async (e) => {
    let from = '';
    try { from = JSON.parse(e.data).from; } catch { /* ignore */ }
    if (from === CLIENT || saveTimer) return;
    try {
      const fresh = await api('state');
      for (const s of fresh.sounds) { const old = soundById(s.id); if (old && old.missing) s.missing = true; }
      board = fresh;
      for (const list of playing.values()) for (const inst of list) inst.sound = soundById(inst.sound.id) || inst.sound;
      if (!board.pages.some((p) => p.id === ui.page)) ui.page = board.pages[0].id;
      const drawerId = ui.drawer;
      render();
      if (drawerId && soundById(drawerId)) openDrawer(drawerId); else if (drawerId) closeDrawer();
      if (!$('settings').hidden) openSettings(); else { refreshDiscord(); syncMic(); }
      syncGlobalHotkeys();
    } catch { /* ignore */ }
  });
}

// ---------- music player ----------
// One song at a time, routed like the sounds (Discord cable + what you hear).
const mus = { id: null, main: null, mon: null, g: null, shuffle: false, repeat: 'off', dur: 0, seeking: false };
const track = (id) => board.music.find((t) => t.id === id);
const fmt = (sec) => { sec = Math.max(0, Math.floor(sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), r = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(r).padStart(2, '0'); };
const musicVol = () => S().musicVolume ?? 0.6;
function musicVolumes() {
  if (!mus.main) return;
  const hear = S().hearSelf === false ? 0 : clamp(musicVol() * S().masterVolume, 0, 1);
  if (mus.g) mus.g.gain.value = musicVol(); else mus.main.volume = hear;
  if (mus.mon) mus.mon.volume = hear;
}
function musicStop() {
  for (const a of [mus.main, mus.mon]) if (a) { a.pause(); a.removeAttribute('src'); a.load(); }
  if (mus.g) mus.g.disconnect();
  mus.main = mus.mon = mus.g = null;
}
function musicPlay(id, at = 0) {
  const t = track(id);
  if (!t) return;
  musicStop();
  mus.id = id;
  const r = routes();
  const url = '/sounds/' + encodeURIComponent(t.file);
  const make = (sink) => { const a = new Audio(url); a.preload = 'auto'; if (sink && SINK_OK) a.setSinkId(sink).catch(() => {}); return a; };
  if (r.bus) {
    mus.main = make(null);
    const node = r.bus.ctx.createMediaElementSource(mus.main);
    mus.g = r.bus.ctx.createGain();
    node.connect(mus.g); mus.g.connect(r.bus.in);
    if (r.bus.ctx.state === 'suspended') r.bus.ctx.resume();
  } else mus.main = make(r.main);
  if (r.monitor !== null) mus.mon = make(r.monitor);
  const main = mus.main;
  main.addEventListener('loadedmetadata', () => { if (mus.main === main) { mus.dur = main.duration; if (at) musicSeek(at); musicUi(); } });
  main.addEventListener('ended', () => { if (mus.main === main) musicNext(true); });
  main.addEventListener('error', () => { if (mus.main === main) { toast(`Could not play "${t.name}".`, 'bad'); musicStop(); musicUi(); } });
  main.addEventListener('timeupdate', () => { if (mus.main === main) musicUi(); });
  main.addEventListener('play', musicUi); main.addEventListener('pause', musicUi);
  musicVolumes();
  main.play().catch(() => {});
  if (mus.mon) mus.mon.play().catch(() => {});
  renderMusic(); renderMini();
}
function musicToggle() {
  if (!mus.main) {
    const first = mus.id && track(mus.id) ? mus.id : board.music[0]?.id;
    if (first) musicPlay(first);
    return;
  }
  if (mus.main.paused) {
    if (mus.mon) mus.mon.currentTime = mus.main.currentTime;
    mus.main.play().catch(() => {}); if (mus.mon) mus.mon.play().catch(() => {});
  } else { mus.main.pause(); if (mus.mon) mus.mon.pause(); }
  renderMini();
}
function musicSeek(sec) {
  if (!mus.main) return;
  const t = clamp(sec, 0, mus.dur || mus.main.duration || 0);
  mus.main.currentTime = t;
  if (mus.mon) mus.mon.currentTime = t;
  musicUi();
}
const musicSkip = (d) => mus.main && musicSeek(mus.main.currentTime + d);
function musicNext(auto) {
  const list = board.music;
  if (!list.length) return;
  if (auto && mus.repeat === 'one') return musicPlay(mus.id);
  let i = list.findIndex((t) => t.id === mus.id);
  if (mus.shuffle && list.length > 1) { let j; do j = Math.floor(Math.random() * list.length); while (j === i); i = j; }
  else i++;
  if (i >= list.length) {
    if (auto && mus.repeat !== 'all') { musicStop(); musicUi(); renderMini(); return; }
    i = 0;
  }
  musicPlay(list[i].id);
}
function musicPrev() {
  if (mus.main && mus.main.currentTime > 3) return musicSeek(0);
  const list = board.music;
  const i = list.findIndex((t) => t.id === mus.id);
  if (list.length) musicPlay(list[(i - 1 + list.length) % list.length].id);
}
function musicUi() {
  const playingNow = !!mus.main && !mus.main.paused;
  const t = track(mus.id);
  $('mTitle').textContent = t ? t.name : 'Nothing yet';
  $('mPlay').dataset.icon = playingNow ? 'pause' : 'play';
  $('mDisc').classList.toggle('spin', playingNow);
  const cur = mus.main ? mus.main.currentTime : 0;
  const dur = mus.dur || (mus.main && mus.main.duration) || 0;
  $('mCur').textContent = fmt(cur);
  $('mDur').textContent = fmt(dur);
  if (!mus.seeking) $('mSeek').value = dur ? Math.round((cur / dur) * 1000) : 0;
  $('mSeek').style.setProperty('--p', dur ? cur / dur : 0);
  $('mShuffle').classList.toggle('on', mus.shuffle);
  $('mRepeat').classList.toggle('on', mus.repeat !== 'off');
  $('mRepeatOne').textContent = mus.repeat === 'one' ? '1' : '';
  $('mRepeat').title = { off: 'Repeat: off', all: 'Repeat: all songs', one: 'Repeat: this song' }[mus.repeat];
  $('mVol').value = Math.round(musicVol() * 100);
  $('mVolVal').textContent = $('mVol').value + '%';
  fillIcons($('player'));
  renderMini();
}
function renderMusic() {
  const list = board.music;
  $('mCount').textContent = list.length === 1 ? '1 song' : `${list.length} songs`;
  $('mEmpty').hidden = list.length > 0;
  const ol = $('tracks');
  ol.textContent = '';
  list.forEach((t, i) => {
    const d = el('span', { class: 'd' }, t.dur ? fmt(t.dur) : '');
    const li = el('li', { class: 'track' + (t.id === mus.id ? ' cur' : ''), draggable: 'true', title: 'Click to play, drag to reorder' },
      el('span', { class: 'n' }, t.id === mus.id && mus.main && !mus.main.paused ? '♪' : i + 1),
      el('span', { class: 'nm' }, t.name), d,
      el('button', { type: 'button', class: 'icon-btn', 'data-icon': 'pencil', title: 'Rename', onclick: (e) => { e.stopPropagation(); const n = prompt('Song name:', t.name); if (n && n.trim()) { t.name = n.trim().slice(0, 80); save(); renderMusic(); musicUi(); } } }),
      el('button', { type: 'button', class: 'icon-btn', 'data-icon': 'trash', title: 'Remove', onclick: (e) => { e.stopPropagation(); removeTrack(t); } }));
    li.addEventListener('click', () => musicPlay(t.id));
    li.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/x-track', t.id); li.classList.add('dragging'); });
    li.addEventListener('dragend', () => li.classList.remove('dragging'));
    li.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('text/x-track')) { e.preventDefault(); li.classList.add('over'); } });
    li.addEventListener('dragleave', () => li.classList.remove('over'));
    li.addEventListener('drop', (e) => {
      const id = e.dataTransfer.getData('text/x-track');
      if (!id) return;
      e.preventDefault();
      const moving = track(id);
      board.music = board.music.filter((x) => x !== moving);
      board.music.splice(board.music.indexOf(t), 0, moving);
      save(); renderMusic();
    });
    if (!t.dur) { const p = new Audio(); p.preload = 'metadata'; p.onloadedmetadata = () => { if (isFinite(p.duration)) { t.dur = p.duration; d.textContent = fmt(p.duration); } }; p.src = '/sounds/' + encodeURIComponent(t.file); }
    ol.append(li);
  });
  fillIcons(ol);
  musicUi();
}
function removeTrack(t) {
  if (mus.id === t.id) { musicStop(); mus.id = null; }
  board.music = board.music.filter((x) => x !== t);
  save(); renderMusic();
  let undone = false;
  const toastEl = toast(`Removed "${t.name}"`, '', 7000, { label: 'Undo', fn: () => { undone = true; board.music.push(t); save(); renderMusic(); toastEl.remove(); } });
  setTimeout(() => {
    if (!undone && !board.music.some((x) => x.file === t.file) && !board.sounds.some((x) => x.file === t.file)) api('delete-sound-file', { file: t.file }).catch(() => {});
  }, 7500);
}
function renderMini() {
  const t = track(mus.id);
  const show = !!t && !!mus.main && ui.view !== 'music';
  $('mini').hidden = !show;
  if (!show) return;
  $('miniName').textContent = '♪ ' + t.name;
  $('miniPlay').dataset.icon = mus.main.paused ? 'play' : 'pause';
  fillIcons($('mini'));
}
async function addMusicFiles(files) {
  const good = [...files].filter((f) => AUDIO_EXT.test(f.name));
  if (good.length < files.length) toast('Some files were skipped (not audio)', 'bad');
  if (!good.length) return [];
  const tt = toast(`Adding ${good.length} song${good.length > 1 ? 's' : ''}...`, '', 120000);
  const added = [];
  for (const f of good) {
    try {
      const r = await fetch('/api/upload?name=' + encodeURIComponent(f.name), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Upload failed');
      const t = { id: uid(), name: f.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim().slice(0, 80) || 'Song', file: data.file };
      board.music.push(t);
      added.push(t);
    } catch (e) { toast(`"${f.name}": ${e.message}`, 'bad'); }
  }
  tt.remove();
  if (added.length) { save(); renderMusic(); toast(`Added ${added.length} song${added.length > 1 ? 's' : ''}`, 'good'); }
  return added;
}
$('viewSwitch').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  ui.view = b.dataset.view;
  if (ui.view === 'music') closeDrawer();
  render();
});
$('mAddBtn').addEventListener('click', () => $('filePicker').click());
$('mLinkBtn').addEventListener('click', openLink);
$('mPlay').addEventListener('click', musicToggle);
$('miniPlay').addEventListener('click', musicToggle);
$('miniName').addEventListener('click', () => { ui.view = 'music'; render(); });
$('mNext').addEventListener('click', () => musicNext(false));
$('mPrev').addEventListener('click', musicPrev);
$('mBack').addEventListener('click', () => musicSkip(-10));
$('mFwd').addEventListener('click', () => musicSkip(10));
$('mShuffle').addEventListener('click', () => { mus.shuffle = !mus.shuffle; musicUi(); });
$('mRepeat').addEventListener('click', () => { mus.repeat = { off: 'all', all: 'one', one: 'off' }[mus.repeat]; musicUi(); });
$('mSeek').addEventListener('input', (e) => {
  mus.seeking = true;
  const dur = mus.dur || 0;
  $('mCur').textContent = fmt((Number(e.target.value) / 1000) * dur);
});
$('mSeek').addEventListener('change', (e) => {
  mus.seeking = false;
  if (!mus.main) { if (board.music[0]) musicPlay(mus.id && track(mus.id) ? mus.id : board.music[0].id); return; }
  musicSeek((Number(e.target.value) / 1000) * (mus.dur || 0));
});
$('mVol').addEventListener('input', (e) => { S().musicVolume = Number(e.target.value) / 100; $('mVolVal').textContent = e.target.value + '%'; musicVolumes(); save(); });

// ---------- music keys (Settings) ----------
const MUSIC_ACTIONS = {
  toggle: () => { musicToggle(); const t = track(mus.id); if (t && ui.view !== 'music') toast((mus.main && !mus.main.paused ? '▶ ' : '❚❚ ') + t.name); },
  next: () => musicNext(false),
  prev: () => musicPrev(),
  fwd: () => musicSkip(10),
  back: () => musicSkip(-10),
};
let mkListening = null; // which action is being recorded
function renderMusicKeys() {
  const keys = S().musicKeys || {};
  document.querySelectorAll('[data-mkey]').forEach((b) => {
    const k = b.dataset.mkey;
    b.classList.toggle('listening', mkListening === k);
    b.textContent = mkListening === k ? 'Press a key...' : keys[k] || 'Click to set';
  });
}
function captureMusicKey(e) {
  e.preventDefault(); e.stopPropagation();
  const action = mkListening;
  if (e.code === 'Escape') { mkListening = null; renderMusicKeys(); renderPresets(); return; }
  const combo = comboFromEvent(e);
  if (!combo) return;
  mkListening = null;
  if (action.startsWith('preset:')) {
    const p = presets().find((x) => 'preset:' + x.id === action);
    for (const x of presets()) if (x.key === combo) x.key = '';
    const keys0 = { ...(S().musicKeys || {}) };
    for (const k of Object.keys(keys0)) if (keys0[k] === combo) delete keys0[k];
    S().musicKeys = keys0;
    const snd0 = board.sounds.find((x) => x.hotkey === combo);
    if (snd0) { snd0.hotkey = ''; renderGrid(); }
    if (p) p.key = combo;
    save(); renderPresets(); renderMusicKeys();
    return;
  }
  for (const x of presets()) if (x.key === combo) x.key = '';
  const keys = (S().musicKeys = { ...(S().musicKeys || {}) });
  for (const k of Object.keys(keys)) if (keys[k] === combo) delete keys[k]; // one key, one job
  keys[action] = combo;
  const snd = board.sounds.find((x) => x.hotkey === combo);
  const msg = $('mKeyMsg');
  if (snd) { snd.hotkey = ''; msg.className = 'small bad'; msg.textContent = `"${combo}" was the key of the sound "${snd.name}"; it now controls the music instead.`; renderGrid(); }
  else { msg.className = 'small muted'; msg.textContent = `Saved: ${combo}`; }
  save(); renderMusicKeys();
}
$('mKeys').addEventListener('click', (e) => {
  const set = e.target.closest('[data-mkey]');
  const clr = e.target.closest('[data-mclear]');
  if (set) { mkListening = set.dataset.mkey; renderMusicKeys(); }
  if (clr) { const keys = { ...(S().musicKeys || {}) }; delete keys[clr.dataset.mclear]; S().musicKeys = keys; mkListening = null; save(); renderMusicKeys(); }
});

// ---------- volume presets ----------
const presets = () => (S().presets = S().presets || []);
function applyPreset(p) {
  const st = S();
  if (p.discord > 2) st.loudUnlock = true;
  if (p.mic > 3) st.micLoud = true;
  st.discordVolume = p.discord; st.micVolume = p.mic; st.masterVolume = p.hear; st.hearSelf = p.hearOn;
  if (mic && !micMuted) mic.gain.gain.value = st.micVolume;
  applyBusVolume(); applyVolumes(); renderDock(); save();
  toast('Preset: ' + p.name, 'good');
}
function presetSummary(p) { return `声 ${fmtGain(p.mic, p.mic > 3)} · 送 ${fmtGain(p.discord, p.discord > 2)} · 聴 ${p.hearOn ? Math.round(p.hear * 100) + '%' : 'off'}`; }
function renderPresets() {
  const box = $('presetList'); box.textContent = '';
  for (const p of presets()) {
    const name = el('input', { class: 'pname', value: p.name, 'aria-label': 'Preset name' });
    name.addEventListener('change', () => { p.name = name.value.trim().slice(0, 40) || 'Preset'; save(); });
    box.append(el('div', { class: 'preset-row' }, name,
      el('span', { class: 'pv' }, presetSummary(p)),
      el('button', { type: 'button', class: 'btn hotkey' + (mkListening === 'preset:' + p.id ? ' listening' : ''), onclick: () => { mkListening = 'preset:' + p.id; renderPresets(); } }, mkListening === 'preset:' + p.id ? 'Press a key...' : p.key || 'Set key'),
      el('button', { type: 'button', class: 'btn small', onclick: () => applyPreset(p) }, 'Use'),
      el('button', { type: 'button', class: 'icon-btn', 'data-icon': 'trash', title: 'Delete preset', onclick: () => { S().presets = presets().filter((x) => x !== p); save(); renderPresets(); } })));
  }
  if (!presets().length) box.append(el('p', { class: 'small muted' }, 'No presets yet.'));
  fillIcons(box);
}
$('presetAdd').addEventListener('click', () => {
  const st = S();
  presets().push({ id: uid(), name: 'Preset ' + (presets().length + 1), discord: st.discordVolume ?? 1, mic: st.micVolume ?? 1, hear: st.masterVolume, hearOn: st.hearSelf !== false, key: '' });
  save(); renderPresets();
});

$('sDancer').addEventListener('change', (e) => { S().dancer = e.target.checked; save(); render(); });
$('dancer').addEventListener('click', () => { S().dancer = false; save(); render(); toast('Dancer hidden. Turn her back on in Settings → Look.'); });

// ---------- sakura petals ----------
(function petals() {
  const box = el('div', { class: 'petals', 'aria-hidden': 'true' });
  const r = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 12; i++) {
    const p = el('i', { class: 'petal' + (Math.random() < 0.6 ? ' notch' : '') });
    p.style.cssText = `--x:${r(-5, 100)}vw;--s:${r(13, 24)}px;--d:${r(11, 22)}s;--delay:${r(-22, 0)}s;`
      + `--sw:${r(1.6, 3.2)}s;--sp:${r(4, 9)}s;--drift:${r(-120, 220)}px;--o:${r(0.55, 0.95)}`;
    box.append(p);
  }
  document.body.prepend(box);
})();

// ---------- lightness: pause all effects while you are in another window ----------
function setIdle() { document.body.classList.toggle('idle', document.hidden || !document.hasFocus()); }
addEventListener('blur', setIdle); addEventListener('focus', setIdle); document.addEventListener('visibilitychange', setIdle);
$('sFx').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S().fx = b.dataset.fx; save(); render(); openSettingsFx(); });
function openSettingsFx() { $('sFx').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.fx === (S().fx || 'full'))); }

// ---------- start ----------
(async function start() {
  fillIcons();
  try { board = await api('state'); }
  catch (e) {
    document.body.innerHTML = '';
    document.body.append(el('div', { class: 'empty', style: 'margin:60px auto;max-width:520px' }, el('h2', {}, 'Cannot reach the soundboard'), el('p', { class: 'muted' }, 'Start it again with start.bat. ' + e.message)));
    return;
  }
  if (!board.pages.some((p) => p.id === ui.page)) ui.page = board.pages[0].id;
  $('search').value = ui.search;
  render();
  refreshDiscord();
  loadDevices();
  syncGlobalHotkeys();
  if (DESKTOP) { $('openBrowser').hidden = false; $('openBrowser').addEventListener('click', () => window.desktop.openInBrowser()); $('sSoon').hidden = true; $('liveBtn').title = 'Send what the "Open site" window plays (YouTube Music, SoundCloud...) into Discord'; $('recBtn').title = 'Record what the "Open site" window plays'; }
  if (ui.drawer && ui.editing && soundById(ui.drawer)) openDrawer(ui.drawer); else ui.drawer = null;
  connectLive();
})();
