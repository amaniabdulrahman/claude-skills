"""Font preview: the user's own sentence in the three fonts of their content kind, as one PNG (AMANI.AI edition).

    python scripts/font_preview.py --cat kids --text "جملة المستخدم" --out preview.png

--cat: kids | documentary | lessons | titles. Serves the skill's assets/ on 127.0.0.1 only, opens
templates/font-preview/ in headless Chrome (Playwright), waits for the fonts, checks that the letters joined, and
saves a screenshot. Prints JSON: { out, fonts: [{ id, name, desc, ok }], long } (long: a titles-only font got a
sentence of more than 5 words). Exits non-zero if a font failed to load or the letters did not join.
"""
import argparse, functools, http.server, json, os, sys, threading, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.normpath(os.path.join(HERE, '..', 'assets'))


def serve(root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cat', required=True, choices=['kids', 'documentary', 'lessons', 'titles', 'wedding'])
    ap.add_argument('--text', required=True)
    ap.add_argument('--out', default='font-preview.png')
    a = ap.parse_args()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit('font_preview.py needs Playwright: pip install playwright')
    srv = serve(ASSETS)
    url = f'http://127.0.0.1:{srv.server_address[1]}/templates/font-preview/index.html?' + urllib.parse.urlencode({'cat': a.cat, 'text': a.text})
    out = os.path.abspath(a.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with sync_playwright() as p:
        try:
            br = p.chromium.launch(channel='chrome')
        except Exception:
            br = p.chromium.launch()
        pg = br.new_page(viewport={'width': 1600, 'height': 300}, device_scale_factor=1)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(url)
        pg.wait_for_function('window.__preview && window.__preview.ready', timeout=30000)
        info = pg.evaluate('window.__preview')
        pg.screenshot(path=out, full_page=True)
        br.close()
    srv.shutdown()
    fonts = [{**f, 'ok': c['ok'], 'ratio': c['ratio']} for f, c in zip(info['fonts'], info['checks'])]
    print(json.dumps({'out': out, 'fonts': fonts, 'long': info['long'], 'errors': errors}, ensure_ascii=False, indent=1))
    if errors or not all(f['ok'] for f in fonts):
        sys.exit(1)


if __name__ == '__main__':
    main()
