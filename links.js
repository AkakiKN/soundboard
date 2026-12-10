// "Add from link": turns a web link into a sound file in data/sounds/.
// 1. A direct link to an audio file (…/sound.mp3) is downloaded as is.
// 2. A web page that contains an audio file (sound-button sites) -> that file.
// 3. Video and music sites (YouTube, SoundCloud, TikTok, ...) -> yt-dlp in bin/.
'use strict';

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const MAX_BYTES = 50 * 1024 * 1024;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36';
const TYPE_EXT = {
  'audio/mpeg': '.mp3', 'audio/mp3': '.mp3', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/wave': '.wav',
  'audio/ogg': '.ogg', 'audio/opus': '.opus', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/aac': '.aac',
  'audio/flac': '.flac', 'audio/x-flac': '.flac', 'audio/webm': '.webm',
};
const AUDIO_EXT = /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|webm)$/i;
const VIDEO_SITES = /(^|\.)(youtube\.com|youtu\.be|soundcloud\.com|tiktok\.com|twitch\.tv|vimeo\.com|x\.com|twitter\.com|instagram\.com|reddit\.com|facebook\.com|bandcamp\.com|dailymotion\.com|streamable\.com|kick\.com)$/i;

module.exports = function makeLinks({ soundsDir, binDir, toolsDir, uniqueSoundName, safeSoundName }) {
  const YTDLP = path.join(binDir, process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp');

  // keep yt-dlp current in the background (sites change often and old versions break)
  if (fs.existsSync(YTDLP)) execFile(YTDLP, ['-U'], { windowsHide: true, timeout: 120000 }, () => {});

  // button names (file names are made safe separately)
  const cleanName = (s) => String(s || '').replace(/[\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);

  async function get(url) {
    return fetch(url, { redirect: 'follow', headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(30000) });
  }

  async function saveResponse(res, nameHint) {
    const type = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const urlPath = decodeURIComponent(new URL(res.url).pathname);
    const ext = TYPE_EXT[type] || (urlPath.match(AUDIO_EXT) || [])[0]?.toLowerCase();
    if (!ext) throw new Error('That link is not a sound file.');
    if (Number(res.headers.get('content-length') || 0) > MAX_BYTES) throw new Error('That sound is bigger than 50 MB.');
    const chunks = [];
    let size = 0;
    for await (const c of res.body) {
      size += c.length;
      if (size > MAX_BYTES) throw new Error('That sound is bigger than 50 MB.');
      chunks.push(c);
    }
    const base = cleanName(nameHint) || path.basename(urlPath, path.extname(urlPath)) || 'sound';
    const file = uniqueSoundName(base + ext);
    fs.writeFileSync(path.join(soundsDir, file), Buffer.concat(chunks.map((c) => Buffer.from(c))));
    return { file, name: cleanName(base.replace(/[_-]+/g, ' ')) || 'Sound' };
  }

  // ffmpeg is only needed for Start/End clips; the desktop app downloads it the first time (keeps the app small)
  let FFMPEG = path.join(binDir, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
  const FFMPEG_URL = 'https://github.com/eugeneware/ffmpeg-static/releases/download/b6.0/ffmpeg-win32-x64.gz';
  async function ensureFfmpeg() {
    if (fs.existsSync(FFMPEG)) return;
    const local = path.join(toolsDir || binDir, 'ffmpeg.exe');
    if (fs.existsSync(local)) { FFMPEG = local; return; }
    if (process.platform !== 'win32') throw new Error('ffmpeg is missing, so Start/End cannot be used.');
    console.log('Downloading ffmpeg for Start/End (one time, about 29 MB)...');
    const r = await fetch(FFMPEG_URL);
    if (!r.ok) throw new Error('Could not download ffmpeg (needed once for Start/End). Check your internet and try again.');
    const exe = require('zlib').gunzipSync(Buffer.from(await r.arrayBuffer()));
    fs.mkdirSync(path.dirname(local), { recursive: true });
    fs.writeFileSync(local + '.part', exe);
    fs.renameSync(local + '.part', local);
    FFMPEG = local;
  }
  const MAX_SEC = 1800;
  const hms = (sec) => {
    sec = Math.round(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), r = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(r).padStart(2, '0');
  };
  const run = (args, timeout) => new Promise((resolve) => {
    // Node (already installed) is the JavaScript helper yt-dlp needs for YouTube
    execFile(YTDLP, ['--js-runtimes', 'node:' + process.execPath, ...args], { windowsHide: true, timeout, maxBuffer: 1 << 22 },
      (err, stdout, stderr) => resolve({ err, out: String(stdout), msg: String(stderr).trim().split('\n').pop() || (err && err.message) || '' }));
  });
  const explain = (msg) => {
    if (/larger than max-filesize/i.test(msg)) return 'That sound is bigger than 50 MB. Use Start and End to take a shorter part.';
    if (/Unsupported URL/i.test(msg)) return 'No sound was found on that page.';
    if (/Sign in to confirm your age|age-restricted/i.test(msg)) return 'That video is age-restricted, so it cannot be downloaded without a login.';
    if (/Private video|members-only|Join this channel/i.test(msg)) return 'That video is private or for members only.';
    if (/live event|is live|premiere/i.test(msg)) return 'That is a live stream or premiere. Try again after it has ended.';
    if (/not available in your country|blocked it in your country/i.test(msg)) return 'That video is blocked in your country.';
    return 'Could not get the sound from that link. ' + msg.replace(/^ERROR:\s*(\[[^\]]+\]\s*\S+:\s*)?/, '').slice(0, 160);
  };

  // section: { start, end } in seconds, or null for the whole thing
  async function ytdlp(url, section) {
      await ensureFfmpeg();
    // 1. look first: title and length
    const probe = await run(['--no-playlist', '--no-warnings', '--simulate', '--print', '%(duration)s\t%(title)s', '--', url], 90000);
    const line = probe.out.trim().split(/\r?\n/).pop() || '';
    if (probe.err || !line.includes('\t')) throw new Error(explain(probe.msg));
    const [durRaw, ...t] = line.split('\t');
    const title = t.join('\t');
    const duration = Number(durRaw) || null;
    if (section) {
      if (duration && section.start >= duration) throw new Error(`The start is after the end of the video (it is ${hms(duration)} long).`);
      const end = section.end ?? duration ?? section.start + MAX_SEC;
      if (end - section.start > MAX_SEC) throw new Error('The part you chose is longer than 30 minutes. Pick a shorter part.');
      if (!fs.existsSync(FFMPEG)) throw new Error('ffmpeg.exe is missing from the soundboard\'s bin folder, so Start/End cannot be used.');
      section = { start: section.start, end };
    } else if (duration && duration > MAX_SEC) {
      throw new Error(`That video is ${hms(duration)} long. Sounds can be up to 30 minutes: fill in Start and End to take just the part you want.`);
    }
    // 2. download (only the chosen part, if any)
    const tag = section ? `-${Math.round(section.start)}s` : '';
    const args = [
      '--no-playlist', '--no-progress', '--no-warnings', '--restrict-filenames', '--no-part',
      '-f', 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio[ext=mp3]/bestaudio',
      '--max-filesize', '50M',
      '-P', soundsDir, '-o', `%(title).40s-%(id)s${tag}.%(ext)s`,
      '--print', 'after_move:filepath', '--no-simulate',
    ];
    if (section) args.push('--download-sections', `*${section.start}-${section.end}`, '--ffmpeg-location', FFMPEG, '--force-overwrites');
    const dl = await run([...args, '--', url], 600000);
    const full = dl.out.trim().split(/\r?\n/).filter(Boolean).pop();
    if (dl.err || !full || !fs.existsSync(full)) throw new Error(explain(dl.msg));
    if (!AUDIO_EXT.test(full)) { fs.rm(full, () => {}); throw new Error('That site only gave a video file, not a sound.'); }
    let file = path.basename(full);
    if (!safeSoundName(file)) { const tidy = uniqueSoundName(file); fs.renameSync(full, path.join(soundsDir, tidy)); file = tidy; }
    const name = cleanName(title || file.replace(/\.[^.]+$/, '')) || 'Sound';
    return { file, name: section ? cleanName(`${name.slice(0, 30)} ${hms(section.start)}`) : name };
  }

  return async function addFromLink(raw, section = null) {
    let url;
    try { url = new URL(String(raw || '').trim()); } catch { throw new Error('That is not a web link. Paste something that starts with https://'); }
    if (!/^https?:$/.test(url.protocol)) throw new Error('Only http:// and https:// links work.');

    if (VIDEO_SITES.test(url.hostname)) return ytdlp(url.href, section);

    let res;
    try { res = await get(url.href); } catch (e) { throw new Error('Could not open that link (' + (e.cause?.code || e.message) + ').'); }
    if (!res.ok) throw new Error(`The site answered "${res.status} ${res.statusText}".`);
    const type = String(res.headers.get('content-type') || '').toLowerCase();

    if (type.startsWith('audio/') || (AUDIO_EXT.test(url.pathname) && !type.startsWith('text/'))) return saveResponse(res);

    if (type.startsWith('text/html')) {
      const html = (await res.text()).slice(0, 3_000_000);
      const title = (html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i) || html.match(/<title[^>]*>([^<]+)/i) || [])[1];
      const found = html.match(/["'(=]\s*((?:https?:)?\/{0,2}[^"'()\s<>]+?\.(?:mp3|ogg|wav|m4a|opus))(?:\?[^"'()\s<>]*)?\s*["')]/i);
      if (found) {
        const audioUrl = new URL(found[1], res.url).href;
        const r2 = await get(audioUrl).catch(() => null);
        if (r2 && r2.ok) {
          const name = String(title || '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"')
            .replace(/\s*[-|–]\s*(Instant Sound Button|Myinstants|Sound Button).*$/i, '');
          return saveResponse(r2, name);
        }
      }
    }
    // last try: yt-dlp knows many other sites
    return ytdlp(url.href, section);
  };
};
