# Soundboard

A soundboard for Windows. Right now it runs as a web page in your browser, so you can change how it looks and see the result right away. Later it becomes a real Windows app (.exe).

## Start it

Double-click **`start.bat`**. A black window opens (that is the soundboard running) and your browser opens **http://127.0.0.1:3100**.

- Close the black window to stop the soundboard.
- Double-clicking `start.bat` again while it is running just opens the page again.
- You need Node.js (already installed on this PC). No extra packages are needed.
- `bin\yt-dlp.exe` handles video-site links (it updates itself in the background each start); `binfmpeg.exe` cuts out the Start/End part.
- Several soundboard tabs can be open at once; a change in one shows up in the others.

## Using it

| What | How |
|---|---|
| Add sounds | Drag sound files from Explorer onto the page, or click **Add sounds**. MP3, WAV, OGG, M4A, FLAC, OPUS, WEBM, AAC. |
| Sound from a link | **From link**: paste a link to an .mp3/.wav file, a sound-button page, or a YouTube / SoundCloud / TikTok / Twitch / X video. It becomes a new button. A sound can be up to 30 minutes: for longer videos fill in **Start at** / **End at** (like `1:23`) to take just that part. |
| Record a browser tab | **Record tab**: pick a tab, turn on **Also share tab audio**, play it, then **Stop and save**. Up to 3 minutes, saved as a WAV button. Choose "Entire screen" + "Also share system audio" to record any sound on the PC. |
| Live tab | **Live tab** (bottom bar): whatever a tab plays goes straight out through the soundboard's output device (for example into Discord through the virtual cable), with its own volume slider. The tab itself goes quiet while shared; you hear it on the soundboard's devices instead. Click the x on the card (or stop sharing in the browser) to end it. Stop all does not stop live tabs. |
| Trim | In the edit panel: Start and End in seconds, or press **Preview** and click **Start here** / **End here** at the right moment. Click the bar to listen from that point. |
| Music | Switch to **Music** at the top. Drop songs on it, click **Add music**, or **From link** (YouTube etc.). Click a song to play it. Drag the bar to move around in the song, **-10 / +10** to skip, previous/next, shuffle, repeat (all songs / one song) and its own volume. Keys: **Space** play/pause, **← →** 5 seconds (in the Music view). Shortcuts that work anywhere on the page (default **Ctrl+Space** play/pause, **Ctrl+→ / Ctrl+←** next/previous) can be changed in **Settings → Music keys**. Drag songs to reorder. On the Sounds view a small player in the bottom bar keeps showing the song. Music goes to Discord just like the sounds. |
| Play | Click a button, or press its keyboard shortcut. |
| Stop everything | **Stop all** at the bottom, or press **Esc**. |
| Change a sound | Switch to **Edit** (top right, or press **E**) and click the button. Or right-click any button. |
| In the edit panel | Name, emoji, color, volume, keyboard shortcut, page, loop, preview, duplicate, delete (with Undo). |
| Reorder | In Edit mode, drag a button to a new place, or onto a page tab to move it to that page. |
| Pages | **+ Page** in the top bar. In Edit mode: **Rename page** / **Delete page** (its sounds move to the next page). |
| Search | Type in the search box (or press **/**). It searches all pages. |
| Master volume | Slider at the bottom right; the speaker icon mutes. |
| Clicking a sound that is already playing | **Overlap** plays another copy on top, **Restart** starts it again, **Toggle** stops it. |
| Discord | The **Discord** chip in the bottom bar shows if sounds go to Discord; the mic button next to it mutes your mic in Discord. Details below. |
| Button size | **Settings**: Small, Medium, Large. |

### Where things are saved

- Your sound files are copied into `data\sounds\` (Settings, **Open sounds folder**).
- Names, colors, shortcuts, pages and settings are saved in `data\soundboard.json` automatically.
- To back up your board, copy the `data` folder.

### Sounds and your voice in Discord

This is on by default and uses the free virtual cable **VB-CABLE** (already installed on this PC).

1. The first time, click **Set up Discord** in the bottom bar and allow the browser to use your audio devices.
2. In Discord, once: **User Settings → Voice & Video → Input Device: CABLE Output (VB-Audio Virtual Cable)**. Set **Noise Suppression** to **None**, or Discord may filter the sounds out.
3. Keep the soundboard page open during the call (a background tab is fine; click the page once after opening it so the mic starts).

What happens: sounds play into the cable *and* on your normal speakers/headphones, and your microphone goes through the soundboard into the cable too. Friends hear your voice and the sounds; you hear the sounds.
In Settings you can pick the microphone, its volume, how loud you hear the sounds, or turn Discord mode or the mic off.
To choose output devices yourself instead, turn Discord mode off and use **Advanced** in Settings.

## Changing the look (live)

The page is in the `web` folder:

- `web\style.css` - colors, sizes, layout. Saving it restyles the open page instantly (no reload).
- `web\index.html` - the page structure. Saving reloads the page.
- `web\app.js` - what the buttons do. Saving reloads the page.

Your current page, Edit mode and search are kept across reloads. The colors are at the top of `style.css` (`--accent` is the violet).
If `server.js` changes, the server restarts by itself.

## What the .exe step will add

The next step packages this as a Windows desktop app (most likely with Electron, which bundles this same page into its own window):

- **Global shortcuts**: play sounds with a key while you are in a game or another window. A browser page only gets keys while it is focused.
- **No page to keep open**: sounds and mic go to Discord in the background.
- Its own window, tray icon, start with Windows, no black console window.
- Reliable output device choice without the browser asking for permission.
- Record and Live from any app (not only browser tabs), without the browser's share picker.

## Safety

The server only listens on `127.0.0.1` (this PC), port 3100, and checks the Host and Origin headers, so other websites you visit cannot read or change your soundboard.


## Desktop app (Soundboard.exe)

`dist\Soundboard.exe` is the soundboard in its own window. Double-click it, no browser needed. Copy it anywhere (Desktop, USB stick).
- Your board is saved in `%APPDATA%\Soundboard\data` (a `data` folder next to the .exe is used instead if it exists).
- Keys with **Ctrl or Alt**, **F-keys** and **numpad keys** work everywhere, even in games: sound keys, music keys and volume-preset keys.
- Mic and audio devices work without permission prompts. **Record** records the sound of the whole PC.
- To rebuild after changes: double-click `build-exe.bat`.

## Volume presets and mic danger mode
- **Settings → Volume presets**: "Save current volumes as preset", give it a name and a key, then the key switches voice / sounds-to-Discord / hear volumes at once.
- The ⚠ button on **My voice in Discord** unlocks your mic up to ×10000 (only your friends hear it).

## Setting up from GitHub

The big tool files are not in the repository. Download them into the `bin` folder:
- `bin/yt-dlp.exe` from https://github.com/yt-dlp/yt-dlp/releases/latest (needed for "From link")
- `bin/ffmpeg.exe` (optional; the desktop app downloads it by itself the first time you use Start/End)

Then double-click `start.bat` (browser version) or `build-exe.bat` (builds the installer and Soundboard.exe into `dist`).
Ready-made downloads are on the Releases page.
