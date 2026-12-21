"""Builds the launch video and the README GIFs from render.py's frames (docs/launch-video-storyboard.md), with ffmpeg.

Usage:
  python3 compose.py segment DIR            DIR/segment.mp4: DIR's frames with their zooms, captions, key badges and
                                            frozen frames, 1920x1080, 30 fps, nearly lossless (crf 14)
  python3 compose.py stills DIR FRAME...    DIR/still_N.png: those frames of DIR/segment.mp4, for review
  python3 compose.py snaps DIR              DIR/still_NAME.png: each frame render.py --snaps kept (snap_NAME.png) with
                                            the zoom and captions it has in the video, 1920x1080
  python3 compose.py final OUT.mp4 SEG...   the segments joined, then the end card; H.264 in two passes, sized to stay
                                            under 20 MB. Segments of one demo are joined with a 0.3 s crossfade, a
                                            change of demo is a clean cut (Sujan, 21 Dec 2026), as each segment's
                                            log.json beside its segment.mp4 says
  python3 compose.py gif OUT.gif DIR RANGES 3d|page   a GIF under 5 MB, 800 px wide at 15 fps, smaller, slower or
                                            with fewer colours until it fits, of DIR's video frames RANGES ("540-690,756-846": the
                                            segment's own frame numbers, frozen frames counted, joined in order); 3d:
                                            the 3D view only, from the frames as rendered, no zooms, captions or
                                            badges; page: the whole page from segment.mp4, its zooms and captions in

Fades: the frames render.py marks (the folder picked in shot 1a) blend in from the frame before them.

Player's eyes: no frame render.py marks as in Player's eyes is zoomed past 1.3x (Sujan, 21 Dec 2026, so the crosshair
stays near its size); segment and snaps stop if one would be.

Zooms: each one starts at a frame render.py logged (a click) and eases (smoothstep) from the zoom before it to its own
over its length; the crop is scaled to 1920x1080 by ffmpeg's zoompan. The cursor and the click ripple are already in
the frames (overlay.js), so they zoom with the page. Captions and key badges are drawn after the zoom, so they keep
their size: Verdana from the computer (the page's own heading font), nothing downloaded.
"""
import json, os, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

W, H, SRC_W, SRC_H, FPS = 1920, 1080, 2880, 1620, 30
FONT_DIRS = ['/System/Library/Fonts/Supplemental', '/usr/share/fonts/truetype/msttcorefonts', 'C:/Windows/Fonts']


def font(bold, size):
    for d in FONT_DIRS:
        for n in (['Verdana Bold.ttf', 'verdanab.ttf'] if bold else ['Verdana.ttf', 'verdana.ttf']):
            if os.path.exists(os.path.join(d, n)):
                return ImageFont.truetype(os.path.join(d, n), size)
    return ImageFont.load_default()


def ffmpeg(*args):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *args], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit('ffmpeg: ' + r.stderr[-2000:])


def pill(text, path, size=34):
    """a caption: white Verdana Bold on a dark rounded box"""
    f = font(True, size)
    l, t, r, b = f.getbbox(text)
    pw, ph = r - l + 2 * 28, b - t + 2 * 16
    im = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, pw - 1, ph - 1), radius=ph // 2, fill=(12, 14, 17, 215), outline=(255, 255, 255, 40), width=2)
    d.text((28 - l, 16 - t), text, font=f, fill=(255, 255, 255, 255))
    im.save(path)
    return pw, ph


def keycap(label, path, size=36):
    """a key badge: the key's name on a light key cap"""
    f = font(True, size)
    l, t, r, b = f.getbbox(label)
    kw, kh = max(r - l + 2 * 24, 76), b - t + 2 * 18
    im = Image.new('RGBA', (kw + 8, kh + 10), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((4, 8, kw + 3, kh + 9), radius=14, fill=(0, 0, 0, 120))
    d.rounded_rectangle((4, 2, kw + 3, kh + 1), radius=14, fill=(240, 236, 226, 245), outline=(150, 140, 120, 255), width=2)
    d.text((4 + (kw - (r - l)) / 2 - l, 2 + 18 - t), label, font=f, fill=(25, 25, 25, 255))
    im.save(path)
    return kw + 8, kh + 10


def timeline(log):
    """the source frame of each output frame (frozen frames repeated), and where each source frame first shows"""
    fr = {f['frame']: f['frames'] for f in log['freezes']}
    seq, first = [], {}
    for i in range(len(log['frames'])):
        first[i] = len(seq)
        seq.append(i)
        seq += [i] * fr.get(i, 0)
    first[len(log['frames'])] = len(seq)
    return seq, first


def piecewise(keys, start):
    """an ffmpeg expression of `on`: start, then each key eased in over its frames ([(frame, frames, value)])"""
    expr, cur = None, start
    parts = []
    for a, n, val in sorted(keys):
        b = a + max(1, n)
        parts.append((a, b, cur, val))
        cur = val
    expr = f'{parts[-1][3]:.4f}' if parts else f'{start:.4f}'
    for a, b, v0, v1 in reversed(parts):
        p = f'(on-{a})/{b - a}'
        ease = f'({v0:.4f}+({v1 - v0:.4f})*({p})*({p})*(3-2*{p}))'
        expr = f'if(lt(on,{a}),{v0:.4f},if(lt(on,{b}),{ease},{expr}))'
    return expr


EYES_ZOOM = 1.3  # the most zoom on a frame in Player's eyes (Sujan, 21 Dec 2026; render.py)


def eyes_check(log, seq, first):
    """stops if a frame render.py marked as Player's eyes would be zoomed past EYES_ZOOM"""
    eyes = log.get('eyes')
    if not eyes:
        return
    for o, src in enumerate(seq):
        if eyes[src]:
            z = zoom_at(log, first, o)[0]
            if z > EYES_ZOOM + 1e-6:
                raise SystemExit(f'compose: frame {o} is in Player\'s eyes at {z:.2f}x, over {EYES_ZOOM}x')


def segment(d):
    log = json.load(open(os.path.join(d, 'log.json')))
    seq, first = timeline(log)
    eyes_check(log, seq, first)
    tmp = tempfile.mkdtemp(prefix='compose_')
    try:
        # fades: a change the page makes at once (the folder picked) blends in from the frame before it
        src = {}
        for fd in log.get('fades', []):
            a, n = fd['frame'], max(1, fd['frames'])
            if a < 1:
                continue
            before = Image.open(os.path.join(d, f'f{a - 1:05d}.jpg')).convert('RGB')
            for k in range(n):
                if a + k >= len(log['frames']):
                    break
                out = os.path.join(tmp, f'fade{a + k:05d}.jpg')
                Image.blend(before, Image.open(os.path.join(d, f'f{a + k:05d}.jpg')).convert('RGB'), (k + 1) / (n + 1)).save(out, quality=95)
                src[a + k] = out
        for i, s in enumerate(seq):
            os.symlink(src.get(s) or os.path.abspath(os.path.join(d, f'f{s:05d}.jpg')), os.path.join(tmp, f'o{i:05d}.jpg'))
        zk = [(first[z['frame']], z['frames'], z['z']) for z in log['zooms']]
        xk = [(first[z['frame']], z['frames'], z['x']) for z in log['zooms']]
        yk = [(first[z['frame']], z['frames'], z['y']) for z in log['zooms']]
        Z, X, Y = piecewise(zk, 1), piecewise(xk, SRC_W / 2), piecewise(yk, SRC_H / 2)
        zp = (f"zoompan=z='{Z}':x='max(0,min(iw-iw/zoom,({X})-iw/zoom/2))':y='max(0,min(ih-ih/zoom,({Y})-ih/zoom/2))'"
              f":d=1:s={W}x{H}:fps={FPS}")
        inputs, chains, last = ['-framerate', str(FPS), '-i', os.path.join(tmp, 'o%05d.jpg')], [f'[0:v]{zp},format=yuv420p[v0]'], 'v0'
        k = 1
        overlays = [('cap', dict(c, frames=n), *pill(c['text'], os.path.join(tmp, f'cap{k + i}.png')))
                    for i, (c, n) in enumerate(zip(log['captions'], caption_frames(log, first)))]
        overlays += [('key', c, *keycap(c['label'], os.path.join(tmp, f'key{k + len(log["captions"]) + i}.png'))) for i, c in enumerate(log['keys'])]
        for i, (kind, c, w, h) in enumerate(overlays):
            path = os.path.join(tmp, f'{kind}{k + i}.png')
            a = first[c['frame']] / FPS
            dur = c['frames'] / FPS
            inputs += ['-loop', '1', '-t', f'{dur:.3f}', '-i', path]
            # a caption where render.py put it (low in the 3D view); a key badge above it
            cx, bottom = (c.get('cx', W // 2), c.get('bottom', H - 175)) if kind == 'cap' else (c.get('cx', 733), c.get('bottom', 700))
            x, y = int(cx - w / 2), int(bottom - h)
            chains.append(f'[{k + i}:v]format=rgba,fade=in:st=0:d=0.2:alpha=1,fade=out:st={max(0, dur - 0.25):.3f}:d=0.25:alpha=1,setpts=PTS+{a:.3f}/TB[o{i}]')
            chains.append(f'[{last}][o{i}]overlay={x}:{y}:eof_action=pass[v{i + 1}]')
            last = f'v{i + 1}'
        ffmpeg(*inputs, '-filter_complex', ';'.join(chains), '-map', f'[{last}]', '-frames:v', str(len(seq)),
               '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', str(FPS), os.path.join(d, 'segment.mp4'))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return os.path.join(d, 'segment.mp4')


def caption_frames(log, first):
    """each caption's length in output frames, cut short where the next caption starts, so two never share the screen
    (shot 1's first caption ran 0.7 s into "Search your demos", the folder pick taking less than its 4 s)"""
    starts = [first[c['frame']] for c in log['captions']]
    return [min(c['frames'], *(b - a for b in starts if b > a)) if any(b > a for b in starts) else c['frames']
            for c, a in zip(log['captions'], starts)]


def zoom_at(log, first, o):
    """the zoom (z, x, y in source pixels) at output frame o, as piecewise() gives it to ffmpeg"""
    out = []
    for key, start in (('z', 1), ('x', SRC_W / 2), ('y', SRC_H / 2)):
        cur = start
        for a, n, val in sorted((first[z['frame']], z['frames'], z[key]) for z in log['zooms']):
            b = a + max(1, n)
            if o < a:
                break
            if o < b:
                p = (o - a) / (b - a)
                cur = cur + (val - cur) * p * p * (3 - 2 * p)
                break
            cur = val
        out.append(cur)
    return out


def snaps(d):
    """the frames render.py --snaps kept, cropped and scaled as the zoom has them, with the captions on screen then"""
    log = json.load(open(os.path.join(d, 'log.json')))
    seq, first = timeline(log)
    eyes_check(log, seq, first)
    tmp = tempfile.mkdtemp(prefix='snaps_')
    try:
        for sn in log['snaps']:
            o = first[sn['frame']]
            z, x, y = zoom_at(log, first, o)
            im = Image.open(os.path.join(d, f"snap_{sn['name']}.png")).convert('RGB')
            cw, ch = SRC_W / z, SRC_H / z
            x0, y0 = max(0, min(SRC_W - cw, x - cw / 2)), max(0, min(SRC_H - ch, y - ch / 2))
            im = im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))
            for i, (c, n) in enumerate(zip(log['captions'], caption_frames(log, first))):
                a = first[c['frame']]
                if a <= o < a + n:
                    path = os.path.join(tmp, f'cap{i}.png')
                    w, h = pill(c['text'], path)
                    cap = Image.open(path)
                    im.paste(cap, (int(c.get('cx', W // 2) - w / 2), int(c.get('bottom', H - 175) - h)), cap)
            out = os.path.join(d, f"still_{sn['name']}.png")
            im.save(out)
            print(f"{out}: frame {o} of the segment, zoom {z:.2f}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def stills(d, frames):
    for n in frames:
        ffmpeg('-i', os.path.join(d, 'segment.mp4'), '-vf', f'select=eq(n\\,{n})', '-frames:v', '1', os.path.join(d, f'still_{n}.png'))


def end_card(path, sec=4):
    im = Image.new('RGB', (W, H), (14, 16, 19))
    d = ImageDraw.Draw(im)
    lines = [('CS 1.6 ', 'DEMO VIEWER', 96, True), ('deswalsujan.github.io/cs16-demo-viewer', None, 44, False),
             ('Free and open source. Uses your own CS 1.6 files.', None, 32, False)]
    y = 360
    for a, b, size, bold in lines:
        f = font(bold, size)
        wa = f.getlength(a) + (f.getlength(b) if b else 0)
        x = (W - wa) / 2
        d.text((x, y), a, font=f, fill=(240, 236, 226))
        if b:
            d.text((x + f.getlength(a), y), b, font=f, fill=(214, 186, 116))
        y += size + 48
    png = path + '.png'
    im.save(png)
    ffmpeg('-loop', '1', '-t', str(sec), '-i', png, '-r', str(FPS), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', path)
    return path


def duration(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)


def final(out, segs):
    tmp = tempfile.mkdtemp(prefix='final_')
    try:
        parts = list(segs) + [end_card(os.path.join(tmp, 'end.mp4'))]
        inputs, chain, last, t = [], [], 'v0', 0.0
        for i, p in enumerate(parts):
            inputs += ['-i', p]
            # one timebase, frame rate and pixel format for all, since xfade refuses two different timebases (a concat's
            # output against the end card's)
            chain.append(f'[{i}:v]setpts=PTS-STARTPTS,fps={FPS},format=yuv420p,setsar=1,settb=AVTB[v{i}]')
        x = 0.3
        t = duration(parts[0])
        demo = lambda p: json.load(open(os.path.join(os.path.dirname(os.path.abspath(p)), 'log.json'))).get('demo')
        demos = [demo(p) for p in segs] + [None]
        for i in range(1, len(parts)):
            if i < len(segs) and demos[i] != demos[i - 1]:
                chain.append(f'[{last}][v{i}]concat=n=2:v=1:a=0[x{i}]')  # another demo: a clean cut
                t += duration(parts[i])
            else:
                chain.append(f'[{last}][v{i}]xfade=transition=fade:duration={x}:offset={t - x:.3f}[x{i}]')
                t += duration(parts[i]) - x
            last = f'x{i}'
        joined = os.path.join(tmp, 'joined.mp4')
        ffmpeg(*inputs, '-filter_complex', ';'.join(chain), '-map', f'[{last}]', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', joined)
        # two passes at the bitrate that lands at about 18.5 MB, under the 20 MB limit
        kbps = int(18.5 * 8 * 1024 / duration(joined))
        common = ['-i', joined, '-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{kbps}k', '-pix_fmt', 'yuv420p', '-an']
        log = os.path.join(tmp, 'pass')
        ffmpeg(*common, '-pass', '1', '-passlogfile', log, '-f', 'mp4', os.devnull)
        ffmpeg(*common, '-pass', '2', '-passlogfile', log, '-movflags', '+faststart', out)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'{out}: {os.path.getsize(out) / 1e6:.1f} MB, {duration(out):.1f} s')


def gif(out, d, ranges, mode):
    spans = [tuple(int(x) for x in r.split('-')) for r in ranges.split(',')]
    tmp = tempfile.mkdtemp(prefix='gif_')
    try:
        k = 0
        if mode == '3d':
            seq, _ = timeline(json.load(open(os.path.join(d, 'log.json'))))
            for a, b in spans:
                for o in range(a, b + 1):
                    os.symlink(os.path.abspath(os.path.join(d, f'f{seq[o]:05d}.jpg')), os.path.join(tmp, f'g{k:05d}.jpg'))
                    k += 1
            crop = 'crop=2200:1324:0:102,'  # the 3D view, #gl at 2x
        else:
            for a, b in spans:
                ffmpeg('-i', os.path.join(d, 'segment.mp4'), '-vf', f'select=between(n\\,{a}\\,{b})', '-vsync', '0',
                       '-start_number', str(k), os.path.join(tmp, 'g%05d.png'))
                k += b - a + 1
            crop = ''
        pattern = os.path.join(tmp, 'g%05d.jpg' if mode == '3d' else 'g%05d.png')
        # the first that fits under 5 MB (a textured 3D view moving takes about 0.6 MB a second at 640 px and 12 fps)
        for width, fps, colours, bayer in ((800, 15, 192, 4), (720, 12, 192, 4), (640, 12, 160, 5), (640, 12, 128, 5),
                                           (560, 12, 128, 5), (560, 10, 128, 5), (480, 10, 128, 5)):
            vf = (f'{crop}fps={fps},scale={width}:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors={colours}:stats_mode=diff[p];'
                  f'[b][p]paletteuse=dither=bayer:bayer_scale={bayer}:diff_mode=rectangle')
            ffmpeg('-framerate', str(FPS), '-i', pattern, '-filter_complex', vf, out)
            if os.path.getsize(out) < 5e6:
                break
        else:
            raise SystemExit(f'compose: {out} is {os.path.getsize(out) / 1e6:.2f} MB even at {width} px, {fps} fps')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'{out}: {os.path.getsize(out) / 1e6:.2f} MB at {width} px, {fps} fps, {colours} colours, {k / FPS:.1f} s')


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'segment':
        print(segment(sys.argv[2]))
    elif cmd == 'snaps':
        snaps(sys.argv[2])
    elif cmd == 'stills':
        stills(sys.argv[2], [int(x) for x in sys.argv[3:]])
    elif cmd == 'final':
        final(sys.argv[2], sys.argv[3:])
    elif cmd == 'gif':
        gif(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
    else:
        print(__doc__)
