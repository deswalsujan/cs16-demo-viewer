const COL = { t: '#e8574d', ct: '#5ea3e8', kill: '#ff9a3c', sand: '#cbb47e', wb: '#ff4fd8', loose: '#c9a3e8', fg: '#e7e3d9', muted: '#8d959c', line: '#2a3137' };
const SPEEDS = [0.25, 0.5, 1, 2, 4, 8];

// ---------------- state ----------------
let D = null;            // parsed demo
// The shots the sound, the gun's animation, the gun flash, the shells and the sniper scope follow: the demo's fire events plus, in a
// demo that lost them, the AWP and Scout shots its body animation shows (D.shotsFx, buildBodyShots, 0.27.5). The wallbang finder
// reads the fire events alone (D.shots).
const fxShots = () => (D && (D.shotsFx || D.shots)) || [];
let OV = null;           // overview {img, zoom, ox, oy, rotated, w, h}
let T = 0;               // current demo time
let playing = false, speed = 1;
let view = { s: 1, x: 0, y: 0 };
let selected = null;     // selected player entity
let scope = 'match';
let tab = 'rounds';
let wbFilter = 'all', pickedBurst = null; // Wallbangs list filter and the clicked damage row (wip/wallbang-hits)
const opts = { names: true, nades: true, lines: true, xray: false, teamColours: false };
// Vanilla (0.26.16): on, and the settings it turned off, to bring back when it's switched off (setVanilla, src/ui/loop.js)
const VAN = { on: false, saved: null };
// kill moments that just happened, for the hit markers (timed in real seconds so they stay visible at any speed)
const flashes = [];
let prevT = null;
const FLASH_MS = 750;
const files = { overviews: {}, demos: [], maps: {}, wads: {}, mdl: {}, snd: {}, sentences: null, materials: null, lang: null, hud: { txt: null, spr: {} }, fx: {} }; // from folder pick
let M = null;            // derived match data
// Theatre mode state (see the Theatre mode section)
const TH = { on: false, before: false, hint: false, note: null, timers: {}, idle: null, drag: false, x: -1, y: -1 };

// ---------------- storage (per-browser convenience) ----------------
const idb = {
  db: null,
  async open() {
    if (this.db) return this.db;
    return this.db = await new Promise((res, rej) => {
      const r = indexedDB.open('wallbang-viewer', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('overviews');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async get(k) { try { const db = await this.open(); return await new Promise((res) => { const q = db.transaction('overviews').objectStore('overviews').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch { return null; } },
  async put(k, v) { try { const db = await this.open(); db.transaction('overviews', 'readwrite').objectStore('overviews').put(v, k); } catch { } },
  async del(k) { try { const db = await this.open(); db.transaction('overviews', 'readwrite').objectStore('overviews').delete(k); } catch { } },
};
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } },
};

// ---------------- helpers ----------------
const fmt = (s) => { s = Math.max(0, s); const m = Math.floor(s / 60), x = Math.floor(s % 60); return m + ':' + String(x).padStart(2, '0'); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// the page's text font stack (Tahoma, 0.26.9), for text drawn on the radar, the timeline and the 3D view; read from the
// page styles once (reading styles every frame is slow)
let TEXT_FONT = null;
const textFont = () => TEXT_FONT || (TEXT_FONT = getComputedStyle(document.body).getPropertyValue('--f-body'));
const cleanName = (s) => (s || '?').replace(/[\x00-\x1f]/g, '');
function setMsg(t, err) { $('msg').textContent = t || ''; $('msg').classList.toggle('err', !!err); if (err && t && !$('load').hidden) $('msg').scrollIntoView({ block: 'nearest' }); }
function sideCol(side) { return side === 1 ? COL.t : side === 2 ? COL.ct : COL.muted; }
function weaponShort(m) { if (!m) return ''; const x = /p_(\w+)\.mdl/.exec(m); return x ? x[1] : ''; }
// Keys typed into a text box (the demo search, a team name) stay there. With a slider, checkbox or list focused (the
// volume, View settings), the viewer's keys work as anywhere else and the control doesn't take them (Sujan, 2 Nov 2026:
// ↑ and ↓ did nothing after using one; the volume slider moved instead)
const typingIn = (el) => !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(range|checkbox|radio|button|submit|reset|color|file)$/i.test(el.type)));
const formControl = (el) => !!el && (el.tagName === 'INPUT' || el.tagName === 'SELECT');
// A key held with Cmd or Ctrl, or with Alt on Windows and Linux, is the browser's or the system's shortcut, never the
// viewer's (Sujan, 2 Dec 2026, the quality-of-life review's item 4: Cmd+1 to 9 followed a player before the browser switched
// tab, Cmd+F went full screen, Cmd+Z went back a round). AltGr, which Windows reports as Ctrl+Alt, and Option on a Mac type
// characters such as [ and ] on many keyboards, so a key typed with them still counts.
const browserKey = (e) => {
  if (e.getModifierState && e.getModifierState('AltGraph')) return false;
  return e.metaKey || e.ctrlKey || (e.altKey && hlOS() !== 'mac');
};
// A file picked from the folder that can't be read any more: it was deleted, moved, renamed or
// changed on disk after the folder was chosen. The browser only lets the page read the files as they
// were at that moment, so the fix is to choose the folder again.
const STALE = new Set();
function isStale(e) { return !!e && (e.name === 'NotFoundError' || e.name === 'NotReadableError'); }
function noteStale(e, name) { if (isStale(e)) STALE.add(name); return isStale(e); }
// read a picked file, or null when it has gone stale (noted for the load summary)
async function readPicked(blob, name) {
  try { return new Uint8Array(await blob.arrayBuffer()); } catch (e) { if (noteStale(e, name)) return null; throw e; }
}
