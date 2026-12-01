"""Start a new pop-up book project (AMANI.AI edition): copies the book template and only what it needs.

    python scripts/new_book.py <project folder> --fonts baloo[,tajawal] [--kind story|wedding]

Creates <project>/ with the same layout the template expects (so its import map works unchanged):
    lib/  vendor/three*.js  characters/ (the ready paper characters)  fonts/<the chosen fonts, each with its OFL.txt>
    templates/popup-3d/harness.js  templates/popup-book/{book.js, index.html, scene.js}
Then edit <project>/templates/popup-book/scene.js (the pages, the fonts, the pieces) and capture with
    python scripts/capture.py <project> "book:timeline=auto,30" --page templates/popup-book/index.html --size 1080x1350
Refuses to overwrite a scene.js that already exists (pass --force to refresh the fixed files only: scene.js is kept).
"""
import argparse, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.normpath(os.path.join(HERE, '..', 'assets'))
FONT_DIRS = {
    'baloo': 'BalooBhaijaan2', 'marhey': 'Marhey', 'lalezar': 'Lalezar', 'amiri': 'Amiri', 'elmessiri': 'ElMessiri',
    'arefruqaa': 'ArefRuqaa', 'cairo': 'Cairo', 'tajawal': 'Tajawal', 'almarai': 'Almarai', 'changa': 'Changa',
    'reemkufi': 'ReemKufi', 'rakkas': 'Rakkas',
}


def copy(rel, dest):
    src, dst = os.path.join(ASSETS, rel), os.path.join(dest, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.isdir(src):
        shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        shutil.copy2(src, dst)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project')
    ap.add_argument('--fonts', required=True, help='comma-separated font ids (title font first), e.g. baloo or changa,tajawal')
    ap.add_argument('--kind', default='story', choices=['story', 'wedding'], help='story (the book) or wedding (the invitation box)')
    ap.add_argument('--force', action='store_true', help='refresh the fixed files of an existing project (scene.js is kept)')
    a = ap.parse_args()
    dest = os.path.abspath(a.project)
    fonts = [f.strip() for f in a.fonts.split(',') if f.strip()]
    bad = [f for f in fonts if f not in FONT_DIRS]
    if bad:
        sys.exit(f'new_book.py: unknown font(s) {bad}; one of {sorted(FONT_DIRS)}')
    scene = os.path.join(dest, 'templates', 'popup-book', 'scene.js')
    if os.path.exists(scene) and not a.force:
        sys.exit(f'new_book.py: {scene} already exists (use --force to refresh the fixed files; scene.js is kept)')
    for rel in ['lib', 'vendor', 'characters', os.path.join('templates', 'popup-3d', 'harness.js'),
                os.path.join('templates', 'popup-book', 'book.js'), os.path.join('templates', 'popup-book', 'index.html')]:
        copy(rel, dest)
    if not os.path.exists(scene):
        if a.kind == 'wedding':   # the invitation becomes the project's scene.js; its photos go in <project>/photos/
            os.makedirs(os.path.dirname(scene), exist_ok=True)
            shutil.copy2(os.path.join(ASSETS, 'templates', 'popup-book', 'wedding.js'), scene)
            os.makedirs(os.path.join(dest, 'templates', 'popup-book', 'photos'), exist_ok=True)
            page = open(os.path.join(ASSETS, 'templates', 'popup-book', 'wedding.html'), encoding='utf-8').read().replace('./wedding.js', './scene.js')
            open(os.path.join(dest, 'templates', 'popup-book', 'index.html'), 'w', encoding='utf-8').write(page)
        else:
            copy(os.path.join('templates', 'popup-book', 'scene.js'), dest)
    if any(f in ('changa', 'reemkufi', 'rakkas') for f in fonts) and 'tajawal' not in fonts:
        fonts.append('tajawal')   # titles-only fonts print longer lines in Tajawal
    for f in fonts:
        copy(os.path.join('fonts', FONT_DIRS[f]), dest)
    print(f'new book at {dest}\n  edit: {scene}\n  fonts: {", ".join(fonts)} (each with its OFL.txt)')


if __name__ == '__main__':
    main()
