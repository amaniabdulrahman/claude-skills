"""Put the USER'S OWN audio file on a finished (silent) video, fitted to its length (AMANI.AI edition).

    python scripts/add_audio.py <video.mp4> <audio file> --out <out.mp4> [--fit auto|loop|pad] [--start 0] [--volume 0]
    python scripts/add_audio.py <video.mp4> --clips 1.mp3,2.mp3,... --project <project> --out <out.mp4>

--clips: the user's OWN recordings, one per spread (their narration), each placed where its spread is told
(window.__book.tells, read from the project's book page), so the actions cued with ctx.say() land on the words.

The skill never generates sound and never adds music of its own: the video is silent unless the user gives a file
(a nasheed, a daf recording, their own voice). This script:
  - longer audio: cut to the video's length, with a soft fade out over the last 1.5 s;
  - shorter audio: --fit loop repeats it (for a rhythm or a nasheed), --fit pad keeps it once and lets it end
    (for a voice); auto = loop when it is shorter than 60 % of the video, else pad;
  - --start skips the first seconds of the audio; --volume adds dB; a short fade in avoids a click.
The picture is copied untouched. Prints the lengths and what it did.
"""
import argparse, functools, http.server, os, re, shutil, subprocess, sys, threading


def ffmpeg():
    exe = shutil.which('ffmpeg')
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        sys.exit('add_audio.py needs ffmpeg on PATH or: pip install imageio-ffmpeg')


def duration(path):
    err = subprocess.run([ffmpeg(), '-hide_banner', '-i', path], capture_output=True, text=True).stderr
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err)
    if not m:
        sys.exit(f'add_audio.py: cannot read {path}')
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])


def tells(project, page):
    from playwright.sync_api import sync_playwright

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=project))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        try:
            br = p.chromium.launch(channel='chrome')
        except Exception:
            br = p.chromium.launch()
        pg = br.new_page(viewport={'width': 640, 'height': 360})
        pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/{page}?size=640x360')
        import time as _t
        _end = _t.monotonic() + 120
        while not pg.evaluate('!!(window.__book && window.__book.tells)'):
            if _t.monotonic() > _end:
                raise SystemExit('the book page never reported its spreads (window.__book.tells)')
            _t.sleep(0.25)
        t = pg.evaluate('window.__book.tells')
        br.close()
    srv.shutdown()
    return t


def place_clips(a):
    files = [f.strip() for f in a.clips.split(',') if f.strip()]
    at = tells(os.path.abspath(a.project), a.page)
    if len(files) > len(at):
        sys.exit(f'add_audio.py: {len(files)} clips for {len(at)} spreads')
    vd = duration(a.video)
    cmd = [ffmpeg(), '-y', '-hide_banner', '-loglevel', 'error', '-i', a.video]
    parts, labels = [], []
    for i, (f, t) in enumerate(zip(files, at)):
        cmd += ['-i', f]; ms = int(round(t * 1000))
        parts.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.05,volume={a.volume}dB,adelay={ms}|{ms}[c{i}]'); labels.append(f'[c{i}]')
        print(f'  spread {i + 1}: {os.path.basename(f)} at {t:.2f} s ({duration(f):.2f} s)')
    parts.append(f'{"".join(labels)}amix=inputs={len(labels)}:duration=longest:normalize=0,apad,atrim=0:{vd:.3f}[a]')
    cmd += ['-filter_complex', ';'.join(parts), '-map', '0:v:0', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', a.out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit('add_audio.py: ffmpeg failed: ' + r.stderr[-800:])
    print(f'video {vd:.2f} s: {len(files)} clips placed on their spreads -> {a.out}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('audio', nargs='?'); ap.add_argument('--out', required=True)
    ap.add_argument('--clips', default=None); ap.add_argument('--project', default=None); ap.add_argument('--page', default='templates/popup-book/index.html')
    ap.add_argument('--fit', default='auto', choices=['auto', 'loop', 'pad'])
    ap.add_argument('--start', type=float, default=0.0); ap.add_argument('--volume', type=float, default=0.0)
    a = ap.parse_args()
    if a.clips:
        if not a.project:
            sys.exit('add_audio.py: --clips needs --project')
        return place_clips(a)
    if not a.audio:
        sys.exit('add_audio.py: give an audio file, or --clips with --project')
    vd, ad = duration(a.video), max(0.01, duration(a.audio) - a.start)
    fit = a.fit if a.fit != 'auto' else ('loop' if ad < vd * 0.6 else 'pad')
    fade = min(1.5, vd * 0.1)
    chain = [f'atrim=start={a.start:.3f}', 'asetpts=PTS-STARTPTS']
    if ad < vd and fit == 'loop':
        chain += ['aloop=loop=-1:size=2e9']
    chain += [f'atrim=0:{vd:.3f}', 'afade=t=in:d=0.15']
    if ad >= vd or fit == 'loop':
        chain += [f'afade=t=out:st={max(0.0, vd - fade):.3f}:d={fade:.3f}']
    chain += [f'volume={a.volume}dB', 'apad', f'atrim=0:{vd:.3f}']
    cmd = [ffmpeg(), '-y', '-hide_banner', '-loglevel', 'error', '-i', a.video, '-i', a.audio,
           '-filter_complex', f'[1:a]{",".join(chain)}[a]', '-map', '0:v:0', '-map', '[a]',
           '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', a.out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit('add_audio.py: ffmpeg failed: ' + r.stderr[-800:])
    what = 'cut to the video, faded out' if ad >= vd else ('repeated to fill the video, faded out' if fit == 'loop' else 'played once, then silence')
    print(f'video {vd:.2f} s, audio {ad:.2f} s: {what} -> {a.out}')


if __name__ == '__main__':
    main()
