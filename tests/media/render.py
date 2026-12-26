"""Renders the launch video's frames, one segment at a time (docs/launch-video-storyboard.md).

Usage: python3 render.py SEGMENT OUTDIR [--snaps]
  SEGMENT: main (shots 1a to 3), wallbang (shots 4 and 5), end (shots 6a and 6b), top (the README's first GIF, not
           in the video: round 21 from above, the camera still), or trial: shots 1a to 2 played without saving a
           frame, then the first 3 s of shot 3 (the Eyes click) saved, to check the clock, the cursor, the ripple
           and the zooms before the full render
  OUTDIR:  gets f00000.jpg, f00001.jpg, ... (2880x1620) and log.json, which compose.py reads: each frame's demo time,
           the zooms, captions, key badges, frozen frames and crossfades, in the segment's frame numbers, the check of
           every click, and the demo the segment plays (compose.py cuts where the demo changes)
  --snaps: the segment played through with no frame saved but the few it marks for review (snap_NAME.png: the
           start screen's path, the cut, shot 4's marker, shot 5's kill and the middle of its push-in, the top GIF's
           view), which compose.py snaps turns into stills with their zooms and captions; seconds where the full
           segment takes minutes
  --redo-from=MARK: OUTDIR's frames before the mark (shot3, shot5, shot6b) kept from the last render, only the
           frames from there saved again, with a new log.json; the render stops if the frames before the mark don't
           come out at the same demo times as the last render's, since its frames would then not fit
Settings: HALF_LIFE_DIR, DEMO_DIRS, CHROME as for tests/harness.py (stage.py).

Player's eyes (Sujan, 21 Dec 2026): never more than 1.3x zoom while the view is in Player's eyes, so the crosshair
stays near its size (log.json marks those frames, `eyes`, and compose.py stops if a zoom passes 1.3x on one); the zoom
on a camera button goes back to the whole frame at the click. After a click in the 3D view the cursor fades out
within about 0.5 s, and fades back in when it moves again; a click followed at once by the next one in a row
(the toggles at the bottom of the view) leaves it.

No frozen frames (Sujan, 22 Dec 2026): shot 4 plays the kill at the viewer's own Speed 0.25x, the speed button in the
picture; shot 5 slows into the kill by the clock, holds its one moment 1.5 s while the camera pushes in (1.0x to
1.15x, eased), and eases out again. The browser says it runs on Windows (overlay.js), for the start screen's path.

Demos (Sujan, 21 Dec 2026): shots 1 to 3 and 6 play Na`Vi vs FX, Dust2, SEC 2011 final (stage.DEMO); shots 4 and 5
are a clean cut to SK vs eSTRO, Nuke, WCG 2008 (stage.WB_DEMO), RobbaN on ari, R7 1:26. KILL=bail puts them on the
fallback, allen on bail, R23 1:10 of the same match; its shot 5 angle is the ranking's still, not yet framed by Sujan.

Nothing is recorded live: the page's clock moves 1/30 s per frame (overlay.js), so the frames don't depend on how
fast the software 3D draws. The cursor and its click ripple are drawn by overlay.js in the test copy only; each click
is also a real mouse click at the same spot, so the page reacts as it would to a person. Where a click moves the
button it lands on (the spectator bars push the camera buttons down), the cursor and the ripple move with it, and
the render stops if a click's ripple ends off its button (Sujan, 21 Dec 2026).
"""
import json, math, os, sys, time
import stage
from playwright.sync_api import sync_playwright

FPS = 30
v = stage.v
ZEUS = "(() => { for (const e in D.slots) if (/Zeus/.test(nameAt(+e, T))) return +e; })()"
# shots 4 and 5: the live round, the killer, the victim, and shot 5's camera as the stills of the ranking placed it:
# (anchor, back along the line, to the side, up, the point it looks at), from the killer's eye E, the victim V or the
# middle of the line M, a value of 1 or less a part of the line's length (Sujan picked ari from its still, 21 Dec 2026)
KILLS = {'ari': (7, 'RobbaN', ': ari$', ('M', 0, -0.55, 160, 'M')),
         'bail': (23, 'allen', ': bail$', ('E', 350, -220, 220, 'M'))}
KILL = os.environ.get('KILL', 'ari')
RN, KILLER, VICTIM, SHOT5_CAM = KILLS[KILL]
K = (f"D.kills.find((k) => {{ const r = M.rounds.find((x) => x.n === k.round); return r && r.live && r.ln === {RN} && k.wb"
     f" && !k.wb.loose && /{KILLER}/.test(nameAt(k.killer, k.t)) && /{VICTIM}/.test(nameAt(k.victim, k.t)); }})")
EYES, FREE, BEHIND = '#cam3 [data-c="eyes"]', '#cam3 [data-c="free"]', '#cam3 [data-c="chase"]'
EYES_ZOOM = 1.3  # the most zoom while the view is in Player's eyes (Sujan, 21 Dec 2026)
SLOW_ZOOM = 1.2  # shot 4 at 0.25x: the speed button and the middle of the view in one picture
SLOW_IN, PUSH_SEC, PUSH, SLOW_OUT = 27, 1.5, 1.15, 24  # shot 5: frames easing into the kill, the hold and its push-in, frames easing out
smooth = lambda a: a * a * (3 - 2 * a)


def crosshair_medium(pg):
    """the Crosshair row of View settings on Medium, set without showing the click: with nothing saved the viewer
    draws Large (Sujan, 22 Dec 2026: Medium, from before shot 3 on)"""
    v(pg, "$('xh3').value = 'medium'; $('xh3').dispatchEvent(new Event('change')); 0")
    if v(pg, "$('xh3').value") != 'medium':
        raise SystemExit('render: the crosshair is not on Medium')
IN_EYES = "(typeof R3 !== 'undefined' && !!R3 && !!D && viewMode !== '2d' && cam3.mode === 'eyes')"


def shot5_cam_js():
    """JS for shot 5's camera, [x, y, z, yaw, pitch]"""
    anc, back, side, up, look = SHOT5_CAM
    return f"""(() => {{ const k = {K}, E = k.wb.eye, V = [k.vpos[0], k.vpos[1], k.vpos[2] + 10];
      const d = [V[0] - E[0], V[1] - E[1], V[2] - E[2]], L3 = Math.hypot(...d), L = Math.hypot(d[0], d[1]);
      const P = {{ E, V, M: [E[0] + d[0] / 2, E[1] + d[1] / 2, E[2] + d[2] / 2] }}, u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
      const sc = (x) => Math.abs(x) <= 1 ? x * L3 : x, A = P['{anc}'], b = sc({back}), s = sc({side}), h = sc({up});
      const p = [A[0] - u[0] * b + n[0] * s, A[1] - u[1] * b + n[1] * s, A[2] + h], T0 = P['{look}'];
      const q = [T0[0] - p[0], T0[1] - p[1], T0[2] - p[2]];
      return [...p, Math.atan2(q[1], q[0]) * 180 / Math.PI, -Math.atan2(q[2], Math.hypot(q[0], q[1])) * 180 / Math.PI]; }})()"""


# where the middle of the kill's line is on the page, from the 3D camera as it is now
LINE_MID = f"""(() => {{ const k = {K}, E = k.wb.eye, r = $('gl').getBoundingClientRect();
  const m = g3((E[0] + k.vpos[0]) / 2, (E[1] + k.vpos[1]) / 2, (E[2] + k.vpos[2] + 10) / 2).project(R3.camera);
  return [r.left + (m.x + 1) / 2 * r.width, r.top + (1 - m.y) / 2 * r.height]; }})()"""
# the victim drawn through the wall (See through walls) and the kill's line, both in the 3D view's frame
BOTH_DRAWN = f"""(() => {{ const k = {K}, rig = R3.rigs['p' + k.victim], ki = roundAt(k.t).kills.indexOf(k);
  const line = R3.ov.m.get('kl:' + ki + 's');
  return [!!(rig && rig.ghost && rig.ghost.visible && rig.g.visible), !!(line && line.visible)]; }})()"""


class Done(Exception):
    """the trial's frames are all taken"""


class Rec:
    """the frames of one segment, and the log compose.py needs"""

    def __init__(self, pg, out, keep=True):
        self.pg, self.out, self.n, self.keep, self.limit, self.trial = pg, out, 0, keep, None, False
        self.cx, self.cy = 1100.0, 700.0
        self.follows, self.checks = [], []
        self.log = {'fps': FPS, 'scale': 2, 'frames': [], 'keys': [], 'zooms': [], 'captions': [], 'freezes': [], 'fades': [],
                    'snaps': [], 'demo': stage.DEMO, 'eyes': [], 'marks': {}}
        self.snaps_only = False
        self.redo_from, self.old_frames = None, None  # --redo-from: the mark, and the last render's frame times
        self.cursor_hidden = False
        os.makedirs(out, exist_ok=True)

    # frames

    def frame(self, ms=1000 / FPS):
        if self.keep and self.limit is not None and self.n >= self.limit:
            raise Done()
        v(self.pg, f'__vclock.step({ms})')
        self._follow()
        if not self.keep:
            return
        if not self.snaps_only and not (self.redo_from and self.redo_from not in self.log['marks']):
            self.pg.screenshot(path=os.path.join(self.out, f'f{self.n:05d}.jpg'), type='jpeg', quality=92)
        self.log['frames'].append(round(v(self.pg, 'D ? T : -1'), 4))
        self.log['eyes'].append(1 if v(self.pg, IN_EYES) else 0)
        if self.n % FPS == 0 and not stage.no_private_paths(self.pg):
            raise SystemExit(f'render: a path with the user name is on screen at frame {self.n}')
        self.n += 1

    def hold(self, sec, ms=1000 / FPS):
        for _ in range(max(1, round(sec * FPS))):
            self.frame(ms)

    def hold_until(self, js, max_sec=60, ms=1000 / FPS):
        n = 0
        while not v(self.pg, js):
            self.frame(ms)
            n += 1
            if n > max_sec * FPS:
                raise SystemExit(f'render: waited {max_sec} s for {js}')

    # where things are

    def bbox(self, sel):
        loc = self.pg.locator(sel)
        if loc.count() == 0 or not loc.first.is_visible():
            return None
        return loc.first.bounding_box()

    def box(self, sel):
        b = self.bbox(sel)
        if not b:
            raise SystemExit(f'render: {sel} is not on screen')
        return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2

    def on(self, b):
        return b['x'] - 1 <= self.cx <= b['x'] + b['width'] + 1 and b['y'] - 1 <= self.cy <= b['y'] + b['height'] + 1

    # the cursor

    def cursor_out(self):
        """the cursor fades out, gone about 0.5 s after the click (overlay.js), while the frames go on"""
        v(self.pg, '__cursor.fadeTo(0, 350, 150); 0')
        self.cursor_hidden = True

    def move(self, x, y, sec=None, during=None):
        """the cursor glides to (x, y) in page pixels, eased in and out; the real mouse follows it; faded out, it fades
        back in as it starts"""
        self.settle_all()
        if self.cursor_hidden:
            v(self.pg, '__cursor.fadeTo(1, 150); 0')
            self.cursor_hidden = False
        x0, y0 = self.cx, self.cy
        d = math.hypot(x - x0, y - y0)
        sec = sec if sec is not None else min(1.0, 0.35 + d / 1600)
        n = max(1, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            # a slight arc, as a hand moves
            ox, oy = -(y - y0) * 0.06 * math.sin(math.pi * a), (x - x0) * 0.06 * math.sin(math.pi * a)
            self.cx, self.cy = x0 + (x - x0) * e + ox, y0 + (y - y0) * e + oy
            self.pg.mouse.move(self.cx, self.cy)
            v(self.pg, f'__cursor.move({self.cx:.2f}, {self.cy:.2f}); 0')
            if during:
                during(a)
            self.frame()

    def to(self, sel, sec=None, dx=0, dy=0):
        x, y = self.box(sel)
        self.move(x + dx, y + dy, sec)
        return x + dx, y + dy

    def click(self, sel, chooser=None, real=True, out=None):
        """a click where the cursor is, on sel: the ripple, and a real click (real=False: the ripple only, for an item
        of the select list overlay.js draws); chooser: files for a file chooser it opens. For the ripple's 0.4 s the
        cursor and the ripple move with sel if the click moves it, and the render stops if they end off it. out: the
        cursor fades out after it; by default when the click is in the 3D view (False: the next click follows at once)"""
        b = self.bbox(sel) if sel else None
        if out is None:
            g = self.bbox('#gl')
            out = bool(g and g['x'] <= self.cx <= g['x'] + g['width'] and g['y'] <= self.cy <= g['y'] + g['height'])
        if out:
            self.cursor_out()
        if sel and (not b or not self.on(b)):
            raise SystemExit(f'render: the cursor at {self.cx:.0f},{self.cy:.0f} is not on {sel} ({b})')
        # what is on top under the cursor, not only its box (Sujan, 22 Dec 2026: a click meant for the 3D view landed on
        # the View settings menu over it and ticked Hide all overlays)
        if sel and real and not self.pg.locator(sel).first.evaluate(
                '(el, p) => { const h = document.elementFromPoint(p[0], p[1]); return !!h && (el === h || el.contains(h)); }',
                [self.cx, self.cy]):
            top = v(self.pg, f"(() => {{ const h = document.elementFromPoint({self.cx}, {self.cy}); return h ? h.tagName + '#' + h.id + '.' + h.className : null; }})()")
            raise SystemExit(f'render: at {self.cx:.0f},{self.cy:.0f} the click would land on {top}, not on {sel}')
        v(self.pg, '__cursor.click(); 0')
        entry = {'frame': self.n if self.keep else None, 'sel': sel or 'the drawn select list', 'x': round(self.cx, 1), 'y': round(self.cy, 1), 'moved': [0, 0], 'after': None}
        self.checks.append(entry)
        if not real:
            entry['after'] = 'no real click'
            return
        if chooser:
            with self.pg.expect_file_chooser() as fc:
                self.pg.mouse.click(self.cx, self.cy)
            fc.value.set_files(chooser)
        else:
            self.pg.mouse.click(self.cx, self.cy)
        self.follows.append({'sel': sel, 'x': b['x'] + b['width'] / 2, 'y': b['y'] + b['height'] / 2, 'left': round(0.4 * FPS), 'entry': entry})

    def _follow(self):
        for f in list(self.follows):
            b = self.bbox(f['sel'])
            if b is None:
                f['entry']['after'] = 'gone (the click closed or left it)'
                self.follows.remove(f)
                continue
            x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
            dx, dy = x - f['x'], y - f['y']
            if abs(dx) >= 1 or abs(dy) >= 1:
                self.cx += dx; self.cy += dy
                v(self.pg, f'__cursor.shift({dx:.2f}, {dy:.2f}); 0')
                self.pg.mouse.move(self.cx, self.cy)
                f['x'], f['y'] = x, y
                f['entry']['moved'] = [round(f['entry']['moved'][0] + dx), round(f['entry']['moved'][1] + dy)]
            f['left'] -= 1
            if f['left'] <= 0:
                self._settle(f)

    def _settle(self, f):
        if f in self.follows:
            self.follows.remove(f)
        e = f['entry']
        b = self.bbox(f['sel'])
        if b is None:
            e['after'] = 'gone (the click closed or left it)'
        elif self.on(b):
            e['after'] = 'on it' + (f' (moved {e["moved"][0]},{e["moved"][1]})' if e['moved'] != [0, 0] else '')
        else:
            raise SystemExit(f'render: the click on {f["sel"]} ended off it: {e}, now {b}')

    def settle_all(self):
        for f in list(self.follows):
            self._settle(f)

    def drag_toward(self, who_js, at_t=None, sec=0.9):
        """a real drag on the 3D view from the cursor that turns the free camera to a player's chest where he is at demo
        time at_t (default: when the drag ends), as a person looks around"""
        when = at_t if at_t is not None else f'T + (playing ? {sec} * speed : 0)'
        dx, dy = v(self.pg, f"""(() => {{ const e = {who_js}, s = playerState(e, {when});
          const d = [s.x - cam3.pos[0], s.y - cam3.pos[1], s.z + 16 - cam3.pos[2]];
          const yaw = Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch = -Math.atan2(d[2], Math.hypot(d[0], d[1])) * 180 / Math.PI;
          const dyaw = ((yaw - cam3.yaw + 540) % 360) - 180;
          return [-dyaw / 0.25, (pitch - cam3.pitch) / 0.25]; }})()""")
        self.settle_all()
        x0, y0 = self.cx, self.cy
        self.pg.mouse.move(x0, y0)
        self.pg.mouse.down()
        n = max(2, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            self.cx, self.cy = x0 + dx * e, y0 + dy * e
            self.pg.mouse.move(self.cx, self.cy)
            v(self.pg, f'__cursor.move({self.cx:.2f}, {self.cy:.2f}); 0')
            self.frame()
        self.pg.mouse.up()

    def wheel(self, steps, gap=0.3):
        for _ in range(steps):
            self.pg.mouse.wheel(0, -120)
            self.hold(gap)

    def glide(self, target_js, sec, during=None):
        """the free camera moves to [x, y, z, yaw, pitch] in sec, eased (shot 5, as a drag and the wheel would by hand)"""
        s = v(self.pg, '[...cam3.pos, cam3.yaw, cam3.pitch]')
        t = v(self.pg, target_js)
        dyaw = ((t[3] - s[3] + 540) % 360) - 180
        n = max(1, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            p = [s[j] + (t[j] - s[j]) * e for j in range(3)]
            v(self.pg, f'cam3.pos = {json.dumps(p)}; cam3.yaw = {s[3] + dyaw * e}; cam3.pitch = {s[4] + (t[4] - s[4]) * e}; 0')
            if during:
                during(a)
            self.frame()

    # what compose.py adds

    def key(self, k, label=None, hold=None):
        """a key press, with its badge; hold: seconds it stays down"""
        if self.keep:
            self.log['keys'].append({'frame': self.n, 'label': label or k, 'frames': round((hold or 0.7) * FPS)})
        if hold:
            self.pg.keyboard.down(k)
            self.hold(hold)
            self.pg.keyboard.up(k)
        else:
            self.pg.keyboard.press(k)

    def type(self, text, cps=8):
        for ch in text:
            self.pg.keyboard.type(ch)
            self.hold(1 / cps)

    def zoom(self, z, x=None, y=None, sec=0.6):
        """from this frame the crop eases (over sec) to zoom z centred on (x, y) in page pixels (default: the cursor)"""
        if z > EYES_ZOOM and v(self.pg, IN_EYES):
            raise SystemExit(f'render: a {z}x zoom in Player\'s eyes, over {EYES_ZOOM}x')
        if self.keep:
            self.log['zooms'].append({'frame': self.n, 'z': z, 'x': (x if x is not None else self.cx) * 2, 'y': (y if y is not None else self.cy) * 2, 'frames': round(sec * FPS)})

    def caption(self, text, sec, over='#gl'):
        """a caption from this frame, centred on an element (default the 3D view) and just above its bottom: over the
        3D scene, clear of the game's bottom line, the view's buttons and the timeline; over=None: the page's middle"""
        if not self.keep:
            return
        x, bottom = 720.0, 690.0
        if over and self.bbox(over):
            b = self.bbox(over)
            x, bottom = b['x'] + b['width'] / 2, b['y'] + b['height'] - 98
        self.log['captions'].append({'frame': self.n, 'text': text, 'frames': round(sec * FPS), 'cx': round(x * 4 / 3), 'bottom': round(bottom * 4 / 3)})

    def mark(self, name):
        """where a part of the segment starts: --redo-from=NAME saves frames again from here"""
        self.log['marks'][name] = self.n
        if self.redo_from == name and self.keep:
            old = self.old_frames or []
            if old[:self.n] != self.log['frames'] or len(old) < self.n:
                raise SystemExit(f'render: the frames before {name} differ from the last render ({self.n} now, '
                                 f'{len(old)} then); render the whole segment')

    def snap(self, name):
        """the last frame, kept for review as snap_NAME.png (all a --snaps run saves); compose.py snaps adds its zoom
        and captions"""
        if self.keep:
            self.pg.screenshot(path=os.path.join(self.out, f'snap_{name}.png'), type='png')
            self.log['snaps'].append({'name': name, 'frame': self.n - 1})

    def freeze(self, sec):
        """the last frame is shown for sec more (compose.py repeats it)"""
        if self.keep:
            self.log['freezes'].append({'frame': self.n - 1, 'frames': round(sec * FPS)})

    def fade(self, sec=0.3):
        """the frames from here blend in from the last one over sec (compose.py), for a change the page makes at once"""
        if self.keep:
            self.log['fades'].append({'frame': self.n, 'frames': round(sec * FPS)})

    def save(self):
        self.log['click_checks'] = self.checks
        json.dump(self.log, open(os.path.join(self.out, 'log.json'), 'w'), indent=1)


def setup_3d(pg, kill_lines=None):
    """Quality high; the 3D canvas at 4/3 of a page pixel, so a 1-pixel line (kill lines) is one pixel of the
    1920x1080 video, while the page around it is drawn at 2x for sharp text in the zooms; Kill lines on or off"""
    v(pg, '$("q3").value = "high"; applyQuality(true); if (R3) { R3.renderer.setPixelRatio(4/3); resize3(); } 0')
    if kill_lines is not None:
        v(pg, f'if (!!opts.lines !== {str(kill_lines).lower()}) $("tgLines").click(); 0')


def open_demo(pg, HL, demo):
    """the folder picked and the demo open in 3D, as a segment that starts mid-video needs it, nothing recorded"""
    pg.set_input_files('#fFolder', HL)
    pg.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
    v(pg, f'loadDemoFile(files.demos.find((f) => f.name === {json.dumps(demo)}))')
    pg.wait_for_function('__v("!!(D && M)")', timeout=240000)
    v(pg, '__vclock.start(); closeSummary(); setView("3d"); 0')
    for _ in range(300):
        v(pg, '__vclock.step(33.3)')
        if v(pg, '!!(R3 && MAP && view3.map === MAP.name)'):
            break
        time.sleep(0.05)
    setup_3d(pg, kill_lines=False)


def freeze_end_js(n):
    """JS: the demo time round n (live numbering) leaves freeze time"""
    return f"(() => {{ const r = M.rounds.find((r) => r.live && r.ln === {n}); let t = r.start; while (t < r.end && /freeze/.test(clockText(t))) t += 0.1; return t; }})()"


def freeze_end(pg, n):
    return v(pg, freeze_end_js(n))


# Main: shots 1a to 3 (0:00 to 0:37)

def shot1a(rec, pg, HL):
    rec.cx, rec.cy = 1480.0, 880.0  # off the page, bottom right
    v(pg, f'__cursor.move({rec.cx}, {rec.cy}); 0')
    # the Windows path only, as on most players' computers (Sujan, 22 Dec 2026; overlay.js, item 4)
    if v(pg, "[hlOS(), $('hlWin').hidden, $('hlNote').hidden]") != ['win', False, True]:
        raise SystemExit('render: the start screen does not show the Windows path alone')
    rec.caption('Pick your Half-Life folder. Nothing is uploaded.', 4.0, over=None)
    rec.hold(1.0)
    sx, sy = rec.box('#stepFolder')
    rec.zoom(1.6, sx, sy, 0.6)
    rec.hold(0.3)
    rec.to('#btnFolder', 1.4)
    rec.hold(0.25)
    rec.snap('path')
    rec.click('#btnFolder', chooser=HL)
    rec.hold_until('files.demos.length > 0', 20)
    rec.fade(0.3)  # the browser's own folder dialog isn't in a headless browser
    rec.hold(0.3)


def shot1b(rec, pg):
    rec.caption('Search your demos', 6.0, over=None)
    sx, sy = rec.box('#stepDemo')
    rec.zoom(1.5, sx, sy, 0.6)
    rec.to('#demoQ', 0.7)
    rec.click('#demoQ')
    rec.hold(0.3)
    rec.type('navi fx dust2')
    rec.hold(0.5)
    row = '#demoList button:has-text("1110091531")'
    if v(pg, "$('demoList').querySelectorAll('button').length") != 1:
        raise SystemExit('render: the search left more than one demo')
    rec.to(row, 0.7)
    rec.hold(0.2)
    rec.click(row)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold_until('!!(D && M)', 60)
    v(pg, 'if (opts.lines) $("tgLines").click(); 0')  # Kill lines off until shot 5 (Sujan, 21 Dec 2026)
    rec.hold(0.8)


def shot2(rec, pg):
    rec.caption('A 2011 pro match. In 3D, in your browser.', 9.0)
    hx, hy = rec.box('#viewSeg [data-v="3d"]')
    rec.zoom(1.5, hx - 200, hy + 150, 0.6)
    rec.to('#viewSeg [data-v="3d"]', 0.8)
    rec.click('#viewSeg [data-v="3d"]')
    rec.hold_until('!!(R3 && MAP && view3.map === MAP.name)', 60)
    setup_3d(pg)
    rec.hold(0.4)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(0.8)
    # round 21's freeze end on the timeline, then Play, then 4x from the speed menu, so the run-out goes by fast
    # (Sujan, 21 Dec 2026: Player's eyes starts when Zeus has his rifle out and heads for the fight)
    t0 = freeze_end(pg, 21)
    rec.t_eyes = t0 + 13.0  # 1:31, his M4A1 out and running to the corner
    tx, ty = v(pg, f"(() => {{ const r = tlc.getBoundingClientRect(), [a, b] = tlRange(); return [r.left + ({t0} - a) / (b - a) * r.width, r.top + r.height * 0.7]; }})()")
    px, py = rec.box('#bPlay')
    rec.zoom(1.4, (tx + px) / 2, py - 60, 0.6)
    rec.move(tx, ty, 0.9)
    rec.click('#tlc')
    v(pg, f'seek({t0}); 0')  # a timeline pixel is 2.5 s of the match: the round's own start, as the click meant
    rec.hold(0.4)
    rec.to('#bPlay', 0.6)
    rec.click('#bPlay')
    rec.hold(0.35)
    rec.to('#bSpeed', 0.45)
    rec.click('#bSpeed')
    rec.hold(0.3)
    rec.to('#speeds button:nth-child(5)', 0.35)
    rec.click('#speeds button:nth-child(5)')
    if v(pg, 'speed') != 4:
        raise SystemExit('render: the speed is not 4x')
    rec.hold(0.2)
    rec.zoom(1.0, 720, 405, 0.6)
    # a look toward Zeus while they run (to where he is at the Eyes click, so Player's eyes follows him), and the wheel
    # flies the camera in on him
    rec.move(560, 380, 0.5)
    rec.drag_toward(ZEUS, at_t=rec.t_eyes, sec=0.8)
    rec.wheel(2)
    rec.hold_until(f'T >= {rec.t_eyes - 1.1 - 4 * 1.15}')  # the two clicks back to 1x take about 1.15 s at 4x
    rec.to('#bSpeed', 0.5)
    rec.click('#bSpeed')
    rec.hold(0.25)
    rec.to('#speeds button:nth-child(3)', 0.35)
    rec.click('#speeds button:nth-child(3)')
    if v(pg, 'speed') != 1:
        raise SystemExit('render: the speed is not 1x')
    rec.hold_until(f'T >= {rec.t_eyes - 1.1}')


def shot3(rec, pg):
    if rec.trial:
        rec.keep, rec.limit = True, 90
    crosshair_medium(pg)
    rec.mark('shot3')
    ex, ey = rec.box(EYES)
    rec.zoom(EYES_ZOOM, ex + 120, ey + 60, 0.6)  # the view goes into Player's eyes at the click
    rec.hold(0.3)
    rec.move(ex, ey, 0.75)
    who, zeus = v(pg, 'nearestToView()'), v(pg, ZEUS)
    if who != zeus:
        raise SystemExit(f'render: the player nearest the middle of the view is {who}, not Zeus ({zeus})')
    rec.caption("Player's eyes", 6.6)
    rec.click(EYES)  # the cursor fades out (in the 3D view)
    rec.zoom(1.0, 720, 405, 0.6)  # the whole frame at once: Player's eyes plays unzoomed (Sujan, 21 Dec 2026)
    rec.hold(6.3)
    bx, by = rec.box(BEHIND)
    rec.zoom(EYES_ZOOM, bx + 60, by + 60, 0.6)  # still in Player's eyes
    rec.hold(0.2)
    rec.move(bx, by, 0.7)
    rec.caption('Behind player', 6.0)
    rec.click(BEHIND)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(5.7)


def seg_main(rec, pg, HL):
    rec.log['demo'] = stage.DEMO
    v(pg, '__vclock.start(); 0')
    rec.hold(0.2)
    shot1a(rec, pg, HL)
    shot1b(rec, pg)
    shot2(rec, pg)
    shot3(rec, pg)


def seg_trial(rec, pg, HL):
    rec.keep, rec.trial = False, True
    try:
        seg_main(rec, pg, HL)
    except Done:
        pass


# Wallbang: shots 4 and 5 (0:37 to 1:10), a cut to SK vs eSTRO, on their own so they can be redone on the fallback

def start_at(rec, pg, HL, t_js, cam, demo, who):
    """a segment that starts mid-video: the demo open in 3D, the Wallbangs check finished, the player `who` (JS)
    followed at demo time t_js (JS, since a kill's time is known only once the demo is open)"""
    rec.log['demo'] = demo
    open_demo(pg, HL, demo)
    crosshair_medium(pg)
    for _ in range(20000):
        if v(pg, 'M.seenPending === 0'):  # undefined until the check starts
            break
        v(pg, '__vclock.step(33.3)')
    else:
        raise SystemExit('render: the Wallbangs check did not finish')
    v(pg, f'selected = {who}; seek({t_js}); playing = true; setPlayIcon(); setCam("{cam}", true); renderPane(); 0')
    for _ in range(3):
        v(pg, '__vclock.step(33.3)')
    # the cursor off the page, bottom right, until the shot moves it in (Sujan, 21 Dec 2026: not on a player at a cut)
    rec.cx, rec.cy = 1480.0, 880.0
    v(pg, f'__cursor.move({rec.cx}, {rec.cy}); 0')


def prev_end(out, seg, default):
    """the demo time the segment before ended on, from its log beside this one"""
    p = os.path.join(os.path.dirname(os.path.abspath(out)), seg, 'log.json')
    if os.path.exists(p):
        return json.load(open(p))['frames'][-1]
    return default


def shot4(rec, pg, kt, row):
    rec.caption('Wallbangs: kills through walls, found automatically', 14.0)
    rec.zoom(1.5, 1440, 330, 0.6)
    rec.to('[data-tab="wb"]', 0.9)
    rec.click('[data-tab="wb"]')
    rec.hold(0.6)
    # the filter: its list is drawn by overlay.js where the browser draws its own, with the select's real options
    rec.to('#wbSel', 0.5)
    rec.click('#wbSel', real=False)
    items = v(pg, "[...$('wbSel').options].map((o) => o.text)")
    vals = v(pg, "[...$('wbSel').options].map((o) => o.value)")
    cur, font = v(pg, "$('wbSel').selectedIndex"), v(pg, "getComputedStyle($('wbSel')).font")
    b = rec.bbox('#wbSel')
    menu = lambda hi: v(pg, f"__cursor.menu({b['x']}, {b['y'] + b['height'] + 2}, {b['width']}, {json.dumps(items)}, {hi}, {json.dumps(font)})")
    pos = menu(cur)
    rec.hold(0.4)
    si = vals.index('strict')
    rec.move(pos[si][0], pos[si][1], 0.45, during=lambda a: menu(si) if a > 0.6 else None)
    rec.hold(0.15)
    rec.click(None, real=False)
    v(pg, "__cursor.menuHide(); $('wbSel').value = 'strict'; $('wbSel').dispatchEvent(new Event('change')); 0")
    rec.hold(0.6)
    # the row, scrolled into view with the wheel over the list if it's below it
    pane = rec.bbox('#pane')
    rb = rec.bbox(row)
    if not rb or rb['y'] + rb['height'] > pane['y'] + pane['height'] - 8:
        rec.move(pane['x'] + pane['width'] / 2, pane['y'] + pane['height'] * 0.6, 0.5)
        for _ in range(12):
            rb = rec.bbox(row)
            if rb and rb['y'] + rb['height'] <= pane['y'] + pane['height'] - 8:
                break
            rec.pg.mouse.wheel(0, 100)
            rec.hold(0.2)
    rec.zoom(EYES_ZOOM, 1440, 330, 0.4)  # the row's click goes into Player's eyes
    rec.to(row, 0.7)
    rec.hold(0.15)
    rec.click(row)  # three seconds before the kill in the killer's eyes
    rec.hold(0.4)
    # the kill at the viewer's own Speed 0.25x, no frozen frame (Sujan, 22 Dec 2026): the zoom sits on the page's
    # bottom edge, so the speed button is in the picture with the middle of the view
    g, sb = rec.bbox('#gl'), rec.bbox('#bSpeed')
    ww, wh = 1440 / SLOW_ZOOM, 810 / SLOW_ZOOM
    gx = g['x'] + g['width'] / 2
    x0 = min(1440 - ww, max(0.0, gx - ww / 2, sb['x'] + sb['width'] + 12 - ww))
    if not (x0 + 0.25 * ww < gx < x0 + 0.75 * ww and 810 - wh < g['y'] + g['height'] * 0.35):
        raise SystemExit("render: shot 4's zoom can't hold the speed button and the middle of the view")
    rec.zoom(SLOW_ZOOM, x0 + ww / 2, 810 - wh / 2, 0.8)
    lag = v(pg, 'LAG3')
    rec.hold_until(f'T >= {kt} - 0.5')  # the last two hits before the kill, and the kill, at 0.25x
    v(pg, 'setSpeed(0.25); 0')  # as the speed menu's 0.25x does, the click not shown (Sujan, 22 Dec 2026)
    if v(pg, "[speed, $('bSpeed').textContent, $('speeds').hidden]") != [0.25, 'Speed 0.25×', True]:
        raise SystemExit('render: the speed is not 0.25x, or its menu is open')
    # the clock passes the kill; the 3D view draws it LAG3 later, and since 0.28.12 the marker, the skull and the feed's
    # line start then, the marker for 450 ms of the demo below 1x
    rec.hold_until(f'T >= {kt} + 0.03')
    rec.snap('clock_at_kill')
    rec.hold_until(f'T >= {kt} + {lag} + 0.01')
    if not v(pg, f"selected === ({K}).killer && cam3.mode === 'eyes'"):
        raise SystemExit("render: shot 4's kill is not in the killer's eyes")
    rec.snap('marker')
    rec.hold_until(f'T >= {kt} + {lag} + 0.4')
    v(pg, 'setSpeed(1); 0')
    if v(pg, 'speed') != 1:
        raise SystemExit('render: the speed is not back to 1x')
    rec.hold(0.5)
    # paused for shot 5's three clicks, which take longer than the 4.4 s until he takes out his HE grenade; its ball in
    # flight fills Player's eyes (Sujan, 22 Dec 2026; IDEAS.md, A thrown grenade's ball fills the view)
    if v(pg, f'playerState(({K}).killer, T - LAG3).weapon') != 'models/p_m4a1.mdl':
        raise SystemExit("render: the killer isn't holding his M4A1 at the pause")
    v(pg, "$('bPlay').click(); 0")  # the viewer's own pause, the click not shown
    if v(pg, 'playing'):
        raise SystemExit('render: the demo did not pause')
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(0.8)


def shot5(rec, pg, kt, row):
    """the kill again from the side: only its own kill line (Sujan, 21 Dec 2026, the test copy only), Names off; slowed
    to the one moment where the victim's outline and the kill's line are both drawn, held there 1.5 s while the camera
    pushes in, then on again (Sujan, 22 Dec 2026: no frozen frames)"""
    rec.mark('shot5')
    v(pg, f'window.__klOnly = (k) => k === {K}; 0')
    nx, ny = rec.box('#tgNames')
    xx, _ = rec.box('#tgXray')
    rec.zoom(EYES_ZOOM, (nx + xx) / 2 + 100, ny - 120, 0.6)  # still in the killer's eyes
    rec.caption('See through walls', 3.4)
    for sel in ('#tgNames', '#tgLines', '#tgXray'):
        rec.to(sel, 0.6 if sel == '#tgNames' else 0.35)
        rec.click(sel, out=sel == '#tgXray')  # the cursor fades after the last of the three
        rec.hold(0.3)
    if v(pg, '[!!opts.names, !!opts.lines, !!opts.xray, playing]') != [False, True, True, False]:
        raise SystemExit('render: Names, Kill lines and See through walls are not off, on, on, with the demo paused')
    rec.hold(0.3)
    rec.zoom(EYES_ZOOM, 1440, 330, 0.6)
    rec.to(row, 0.8)
    rec.click(row)  # back to three seconds before the kill, in the killer's eyes, playing again (watchKill)
    if not v(pg, 'playing'):
        raise SystemExit("render: the kill's row did not start the demo again")
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(0.2)
    rec.caption('Replay it from any angle', 8.0)
    rec.to(FREE, 0.45)
    rec.click(FREE)  # the cursor fades out (in the 3D view) while the camera moves
    # nobody selected, so the free camera draws the killer in his team's colour, not the selected player's gold
    # (Sujan, 21 Dec 2026: CT blue and T red, as in the rest of the video)
    v(pg, 'selected = null; 0')
    rec.hold(0.1)
    target = shot5_cam_js()
    rec.settle_all()
    rec.glide(target, 1.1)
    # the zoom on the line, done before the kill (the 3D view draws 0.1 s behind the clock, LAG3)
    lag = v(pg, 'LAG3')
    if v(pg, f'T >= {kt} + {lag} - 0.75'):
        raise SystemExit('render: the camera reached the angle too late for the kill')
    rec.zoom(1.3, *v(pg, LINE_MID), 0.6)
    # slow motion into the kill: the clock's step eases from a whole frame to nothing, landing on the kill as the 3D
    # view draws it (LAG3 after the clock), the one moment with both the victim's outline and the line
    land = kt + lag
    ease_in = [1 - smooth(i / SLOW_IN) for i in range(1, SLOW_IN + 1)]
    rec.hold_until(f'T >= {land} - {sum(ease_in) / FPS} - {1 / FPS}')
    left = v(pg, f'({land} - T) * 1000') + 0.0005
    for e in ease_in:
        rec.frame(ms=left * e / sum(ease_in))
    if v(pg, 'selected') is not None or v(pg, BOTH_DRAWN) != [True, True]:
        raise SystemExit(f"render: shot 5's kill lacks the victim's outline or the line: {v(pg, BOTH_DRAWN)}")
    rec.snap('side')
    # held there while the camera moves in toward the middle of the line, 1.0x to 1.15x as seen there, eased, so the
    # picture never stands still
    p0 = v(pg, 'cam3.pos')
    q = v(pg, f'(() => {{ const k = {K}, E = k.wb.eye; return [(E[0] + k.vpos[0]) / 2, (E[1] + k.vpos[1]) / 2, (E[2] + k.vpos[2] + 10) / 2]; }})()')
    n = round(PUSH_SEC * FPS)
    for i in range(1, n + 1):
        z = 1 + (PUSH - 1) * smooth(i / n)
        v(pg, f'cam3.pos = {json.dumps([q[j] + (p0[j] - q[j]) / z for j in range(3)])}; 0')
        rec.frame(ms=0)
        if v(pg, BOTH_DRAWN) != [True, True]:
            raise SystemExit(f"render: shot 5 lost the victim's outline or the line in the push-in, frame {i}")
        if i == n // 2:
            rec.snap('push')
    # and out of it, the step easing back to a whole frame
    for i in range(1, SLOW_OUT + 1):
        rec.frame(ms=1000 / FPS * smooth(i / SLOW_OUT))
    rec.hold_until(f'T >= {kt} + 1.6')
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(1.5)


def seg_wallbang(rec, pg, HL):
    """a clean cut to SK vs eSTRO with a caption naming it (Sujan, 21 Dec 2026, not the Open another demo flow), the
    killer followed in Behind player as shot 3 ended on Zeus"""
    start_at(rec, pg, HL, f'({K}).t - 13', 'chase', stage.WB_DEMO, f'({K}).killer')
    rec.caption('Another match: SK vs eSTRO, WCG 2008', 2.6)
    rec.hold(0.3)
    rec.snap('cut')
    rec.hold(2.3)
    kt = v(pg, f'({K}).t')
    ki = v(pg, f'D.kills.indexOf({K})')
    row = f'[data-wb][data-ki="{ki}"]'
    shot4(rec, pg, kt, row)
    shot5(rec, pg, kt, row)


# End: shots 6a and 6b (1:07 to 1:22)

def seg_end(rec, pg, HL):
    """a cut back to Na`Vi vs FX where shot 3 left it: Zeus in Behind player, Kill lines off"""
    t = prev_end(rec.out, 'main', None)
    start_at(rec, pg, HL, t if t else f'{freeze_end_js(21)} + 25', 'chase', stage.DEMO, ZEUS)
    # 6a: the scoreboard, Tab held
    rec.caption('Hold Tab for the scoreboard', 5.0)
    rec.hold(0.5)
    rec.log['keys'].append({'frame': rec.n, 'label': 'Tab', 'frames': round(3.6 * FPS)})
    pg.keyboard.down('Tab')
    rec.hold(0.1)
    sx, sy = rec.box('#sb')
    rec.zoom(1.2, sx, sy, 0.5)
    rec.hold(3.0)
    rec.zoom(1.0, 720, 405, 0.5)
    rec.hold(0.4)
    pg.keyboard.up('Tab')
    rec.hold(0.6)
    # 6b: the overview with the radar, then Theatre mode; the clicks follow one another, and the cursor fades after the
    # last, outside the menu
    rec.mark('shot6b')
    fx, fy = rec.box('#tgFit')
    rec.zoom(1.5, fx + 80, fy - 150, 0.6)
    rec.to('#tgFit', 0.9)
    rec.click('#tgFit', out=False)
    rec.hold(0.4)
    rec.to('#bVset', 0.45)
    rec.click('#bVset', out=False)
    rec.hold(0.4)
    rec.to('label:has(#radar3)', 0.5)
    rec.click('label:has(#radar3)', out=False)
    rec.hold(0.4)
    # outside the menu, on the open 3D view to its right and above the radar in the corner: the click only closes it
    before = v(pg, "[$('van3').checked, $('dn3').value, $('glow3').checked, $('radar3').checked]")
    g, m = rec.bbox('#gl'), rec.bbox('#vsetPanel')
    rec.move((m['x'] + m['width'] + g['x'] + g['width']) / 2, g['y'] + g['height'] * 0.3, 0.6)
    rec.click('#gl')  # the cursor fades out
    rec.hold(0.3)
    after = v(pg, "[$('van3').checked, $('dn3').value, $('glow3').checked, $('radar3').checked]")
    if after != before or not v(pg, "$('vsetPanel').hidden"):
        raise SystemExit(f'render: the click outside View settings changed it ({before} to {after}) or left it open')
    rec.zoom(1.0, 720, 405, 0.7)
    rec.hold(1.5)
    rec.key('t', label='T')
    rec.hold(4.0)


# Top: the README's first GIF, not in the video: round 21 of Na`Vi vs FX along a street, the free camera standing still,
# so only the players move and the GIF can be 800 px wide (Sujan, 22 Dec 2026)

TOP_FROM, TOP_TO = 34.0, 40.0  # seconds after round 21's freeze time: rendered from, to
# the GIF: from the round clock's 1:09 (35.0 s), Zeus against Loord in the middle, to Counter-Terrorists Win! on screen
# (it shows at 38.42 s, with Zeus's kill on Loord, for 2.5 s), 4.6 s (Sujan, 22 Dec 2026)
TOP_GIF = (35.0, 39.6)
# the camera: 35 degrees down at yaw 312, 460 units from a point of the street, looking along it to the A site's
# buildings; no sky, sand or black wall in the frame and no wall within 250 units of the camera (Sujan, 22 Dec 2026, of
# a lower framing; found by rendering framings and picked by eye); 64 degrees from above before
TOP_CAM = ([-170, 1250, 0], 312, 35, 460)
TOP_STILL = 38.0  # the still for review: Zeus and Loord face each other


def seg_top(rec, pg, HL):
    rec.log['demo'] = stage.DEMO
    start_at(rec, pg, HL, f'{freeze_end_js(21)} + {TOP_FROM}', 'free', stage.DEMO, 'null')
    t0 = freeze_end(pg, 21)
    v(pg, 'if (!opts.names) $("tgNames").click(); resetCam3(); 0')
    aim, yaw, pitch, d = TOP_CAM
    # R3.vis: the names' line of sight worked out again from this camera, not kept from the last
    v(pg, f"""(() => {{ const C = {aim}, y = {yaw} * Math.PI / 180, p = {pitch} * Math.PI / 180, f = [Math.cos(p) * Math.cos(y), Math.cos(p) * Math.sin(y), -Math.sin(p)];
      cam3.pos = C.map((c, i) => c - f[i] * {d}); cam3.yaw = {yaw}; cam3.pitch = {pitch}; R3.vis = null; }})()""")
    if v(pg, "[cam3.mode, selected, !!opts.names, !!opts.lines]") != ['free', None, True, False]:
        raise SystemExit('render: the top GIF is not on the free camera with Names on and Kill lines off')
    rec.hold_until(f'T >= {t0} + {TOP_STILL}')
    rec.snap('top')
    rec.hold_until(f'T >= {t0} + {TOP_TO}')
    rec.log['top'] = [t0 + TOP_GIF[0], t0 + TOP_GIF[1]]  # the GIF's stretch, in demo time


SEGMENTS = {'main': seg_main, 'wallbang': seg_wallbang, 'end': seg_end, 'trial': seg_trial, 'top': seg_top}


def main():
    seg, out = sys.argv[1], sys.argv[2]
    snaps = '--snaps' in sys.argv[3:]
    redo = next((a.split('=', 1)[1] for a in sys.argv[3:] if a.startswith('--redo-from=')), None)
    old = None
    if redo:
        old = json.load(open(os.path.join(out, 'log.json')))
        if redo not in old.get('marks', {redo: 0}) and old.get('marks'):
            raise SystemExit(f'render: the last render of {seg} has no mark {redo}')
    HL = stage.tidy_folder()
    url, _ = stage.page_copy()
    t0 = time.time()
    with sync_playwright() as p:
        b, pg, errs = stage.open_page(p, url, scale=2)
        rec = Rec(pg, out)
        rec.snaps_only = snaps
        if redo:
            rec.redo_from, rec.old_frames = redo, old['frames']
        SEGMENTS[seg](rec, pg, HL)
        if redo and redo not in rec.log['marks']:
            raise SystemExit(f'render: {seg} has no mark {redo}')
        rec.settle_all()
        if not stage.no_private_paths(pg):
            raise SystemExit('render: a path with the user name is on screen')
        rec.save()
        b.close()
    # frames the last render had past this one's end
    i = rec.n
    while not snaps and os.path.exists(os.path.join(out, f'f{i:05d}.jpg')):
        os.remove(os.path.join(out, f'f{i:05d}.jpg'))
        i += 1
    for c in rec.checks:
        print(f"click {c['sel']}: {c['after']}", file=sys.stderr)
    print(json.dumps({'segment': seg, 'frames': rec.n, 'seconds': round(time.time() - t0, 1), 'clicks': len(rec.checks), 'errors': errs[:10]}))


if __name__ == '__main__':
    main()
