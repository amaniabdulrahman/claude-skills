// amani-paper-book / lib / arabic-text.js  (AMANI.AI edition of papercraft)
// Arabic text for paper prints that ALWAYS stays joined (connected letters).
//
// THE RULE: a sentence is shaped and drawn as ONE string, in one fillText call per line, right to left. Nothing here
// splits a word into letters, and nothing may: per-letter animation, per-letter cards, letterSpacing, or drawing
// characters one by one all break Arabic joining (every letter falls back to its isolated form). To animate text, move
// the whole card or the whole line it is printed on (a hinge, a slide, a fold). Lines break only at spaces.
//
// Fonts: twelve OFL Arabic families bundled in ../fonts/<Family>/ with their OFL.txt. loadFonts() registers them with
// FontFace and waits for them, so the first print never falls back to a system font.

/** The bundled fonts. desc: what the user sees on the choice button (Arabic), short: titles of a few words only. */
export const FONTS = {
  baloo:     { family: 'AB Baloo Bhaijaan 2', name: 'Baloo Bhaijaan 2', desc: 'مدوّر ومرح', cat: 'kids', files: [['BalooBhaijaan2/BalooBhaijaan2-Variable.ttf', '400 800']], title: 800, body: 500 },
  marhey:    { family: 'AB Marhey', name: 'Marhey', desc: 'مرسوم باليد وطفولي', cat: 'kids', files: [['Marhey/Marhey-Variable.ttf', '300 700']], title: 700, body: 500 },
  lalezar:   { family: 'AB Lalezar', name: 'Lalezar', desc: 'عريض وكرتوني', cat: 'kids', files: [['Lalezar/Lalezar-Regular.ttf', '400']], title: 400, body: 400 },
  amiri:     { family: 'AB Amiri', name: 'Amiri', desc: 'كلاسيكي فخم بروح الكتب', cat: 'documentary', files: [['Amiri/Amiri-Regular.ttf', '400'], ['Amiri/Amiri-Bold.ttf', '700']], title: 700, body: 400 },
  elmessiri: { family: 'AB El Messiri', name: 'El Messiri', desc: 'أنيق وهادئ', cat: 'documentary', files: [['ElMessiri/ElMessiri-Variable.ttf', '400 700']], title: 700, body: 500 },
  arefruqaa: { family: 'AB Aref Ruqaa', name: 'Aref Ruqaa', desc: 'خط رقعة تقليدي', cat: 'documentary', files: [['ArefRuqaa/ArefRuqaa-Regular.ttf', '400'], ['ArefRuqaa/ArefRuqaa-Bold.ttf', '700']], title: 700, body: 400 },
  cairo:     { family: 'AB Cairo', name: 'Cairo', desc: 'واضح وعصري', cat: 'lessons', files: [['Cairo/Cairo-Variable.ttf', '200 1000']], title: 800, body: 500 },
  tajawal:   { family: 'AB Tajawal', name: 'Tajawal', desc: 'بسيط وخفيف', cat: 'lessons', files: [['Tajawal/Tajawal-Regular.ttf', '400'], ['Tajawal/Tajawal-Bold.ttf', '700'], ['Tajawal/Tajawal-ExtraBold.ttf', '800']], title: 800, body: 400 },
  almarai:   { family: 'AB Almarai', name: 'Almarai', desc: 'مرتّب وسهل القراءة', cat: 'lessons', files: [['Almarai/Almarai-Regular.ttf', '400'], ['Almarai/Almarai-Bold.ttf', '700'], ['Almarai/Almarai-ExtraBold.ttf', '800']], title: 800, body: 400 },
  changa:    { family: 'AB Changa', name: 'Changa', desc: 'قوي ومربّع', cat: 'titles', short: true, files: [['Changa/Changa-Variable.ttf', '200 800']], title: 700, body: 500 },
  reemkufi:  { family: 'AB Reem Kufi', name: 'Reem Kufi', desc: 'كوفي هندسي', cat: 'titles', short: true, files: [['ReemKufi/ReemKufi-Variable.ttf', '400 700']], title: 700, body: 500 },
  rakkas:    { family: 'AB Rakkas', name: 'Rakkas', desc: 'جريء ودرامي', cat: 'titles', short: true, files: [['Rakkas/Rakkas-Regular.ttf', '400']], title: 400, body: 400 },
};

/** The four content kinds, their three fonts (first = the default pick), and the body font that goes with them. */
export const CATEGORIES = {
  kids:        { label: 'قصة أطفال', fonts: ['baloo', 'marhey', 'lalezar'], body: null },
  documentary: { label: 'وثائقي', fonts: ['amiri', 'elmessiri', 'arefruqaa'], body: null },
  lessons:     { label: 'درس', fonts: ['cairo', 'tajawal', 'almarai'], body: null },
  titles:      { label: 'عنوان جريء', fonts: ['changa', 'reemkufi', 'rakkas'], body: 'tajawal' },   // short titles only: body text in Tajawal
  wedding:     { label: 'دعوة زواج', fonts: ['arefruqaa', 'amiri', 'elmessiri'], body: 'elmessiri' },  // names in a fine script; dates and places in El Messiri
};

/** How many words a `short` (titles-only) font may carry on one card. */
export const SHORT_MAX_WORDS = 5;

const FONT_BASE = new URL('../fonts/', import.meta.url);
const loaded = new Set();

/** Register and load fonts (ids from FONTS; default: all). Resolves when every face is ready; throws if one fails. */
export async function loadFonts(ids = Object.keys(FONTS), base = FONT_BASE) {
  const jobs = [];
  for (const id of ids) {
    const f = FONTS[id];
    if (!f) throw new Error(`arabic-text: unknown font "${id}" (one of ${Object.keys(FONTS).join(', ')})`);
    if (loaded.has(id)) continue;
    for (const [file, weight] of f.files) {
      const face = new FontFace(f.family, `url(${new URL(file, base).href})`, { weight, style: 'normal', display: 'block' });
      jobs.push(face.load().then((ff) => { document.fonts.add(ff); }));
    }
    loaded.add(id);
  }
  await Promise.all(jobs);
  for (const id of ids) {
    const f = FONTS[id];
    if (!document.fonts.check(`${f.title} 40px "${f.family}"`, 'بسم')) throw new Error(`arabic-text: font ${f.name} did not load`);
  }
}

/** A CSS font string for a bundled font. */
export const fontCSS = (id, weight, px) => `${weight ?? FONTS[id].title} ${px}px "${FONTS[id].family}"`;

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const JOINABLE = /[ئبت-خس-غف-هيىلمن]/;  // dual-joining letters

function ctx2d(w = 8, h = 8) {
  const c = (typeof OffscreenCanvas !== 'undefined') ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  return c.getContext('2d');
}

function setup(g, id, weight, px) {
  g.font = fontCSS(id, weight, px);
  g.direction = 'rtl';
  if ('letterSpacing' in g) g.letterSpacing = '0px';   // any spacing between letters breaks the joins
  if ('fontKerning' in g) g.fontKerning = 'normal';
}

/**
 * checkJoined(text, id, weight): proves the browser shaped the line (letters joined). Measures the line as one string
 * against the same letters forced apart with ZERO WIDTH NON-JOINER: joined Arabic is clearly narrower. Returns
 * { ok, ratio, arabic }. Throws nothing; the book harness throws a page error when ok is false.
 */
export function checkJoined(text, id, weight) {
  const arabic = ARABIC.test(text);
  if (!arabic) return { ok: true, ratio: 1, arabic };
  const letters = [...text.replace(/\s+/g, ' ')];
  let pairs = 0;
  for (let i = 1; i < letters.length; i++) if (JOINABLE.test(letters[i - 1]) && ARABIC.test(letters[i])) pairs++;
  if (!pairs) return { ok: true, ratio: 1, arabic };
  const g = ctx2d(); setup(g, id, weight, 100);
  const joined = g.measureText(text).width;
  const apart = g.measureText(letters.join('‌')).width;
  const ratio = joined / apart;
  if (ratio < 0.985) return { ok: true, ratio: +ratio.toFixed(3), arabic };
  // few joins (or a script font whose joined forms are as wide): compare the drawn shapes themselves
  const W = Math.ceil(Math.max(joined, apart)) + 40, H = 180;
  const draw = (s) => { const c = ctx2d(W, H); setup(c, id, weight, 100); c.textAlign = 'right'; c.fillStyle = '#000'; c.fillText(s, W - 20, 130); return c.getImageData(0, 0, W, H).data; };
  const a = draw(text), b = draw(letters.join('\u200C'));
  let ink = 0, diff = 0;
  for (let i = 3; i < a.length; i += 4) { if (a[i] > 64 || b[i] > 64) { ink++; if (Math.abs(a[i] - b[i]) > 96) diff++; } }
  const shaped = ink > 0 ? diff / ink : 0;
  return { ok: shaped > 0.04, ratio: +ratio.toFixed(3), shaped: +shaped.toFixed(3), arabic };
}

/** Break text into lines at spaces only (never inside a word) so each line fits maxWidth px. */
export function wrapWords(text, id, weight, px, maxWidth) {
  const g = ctx2d(); setup(g, id, weight, px);
  const words = text.trim().split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (!line || g.measureText(t).width <= maxWidth) line = t; else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * textCanvas(text, { font, weight, px, color, maxWidth, maxLines, lineHeight, align, shrink })
 * Renders text (any length) into its own canvas, one whole string per line, right to left. maxWidth (px) wraps at
 * spaces; with shrink (default true) the size steps down until it fits maxLines. Returns { canvas, w, h, px, lines,
 * check } (check: checkJoined of the text).
 */
export function textCanvas(text, { font = 'cairo', weight = null, px = 64, color = '#2a1d12', maxWidth = Infinity, maxLines = 3, lineHeight = 1.35, align = 'center', shrink = true } = {}) {
  const w8 = weight ?? FONTS[font].title;
  let size = px, lines = wrapWords(text, font, w8, size, maxWidth);
  while (shrink && size > 8 && (lines.length > maxLines || lines.some((l) => measure(l, font, w8, size) > maxWidth))) {
    size *= 0.92; lines = wrapWords(text, font, w8, size, maxWidth);
  }
  const g0 = ctx2d(); setup(g0, font, w8, size);
  const ms = lines.map((l) => g0.measureText(l));
  const asc = Math.max(...ms.map((m) => m.actualBoundingBoxAscent || size * 0.8), size * 0.75);
  const desc = Math.max(...ms.map((m) => m.actualBoundingBoxDescent || size * 0.3), size * 0.3);
  const lh = size * lineHeight, pad = Math.ceil(size * 0.12);
  const W = Math.ceil(Math.max(...ms.map((m) => Math.max(m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0))))) + pad * 2;
  const H = Math.ceil(asc + desc + lh * (lines.length - 1)) + pad * 2;
  const c = (typeof OffscreenCanvas !== 'undefined') ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = c.getContext('2d');
  setup(g, font, w8, size);
  g.fillStyle = color; g.textBaseline = 'alphabetic';
  g.textAlign = align === 'center' ? 'center' : align === 'left' ? 'left' : 'right';
  const x = align === 'center' ? W / 2 : align === 'left' ? pad : W - pad;
  lines.forEach((l, i) => g.fillText(l, x, pad + asc + i * lh));     // ONE call per line: the whole line, shaped
  return { canvas: c, w: W, h: H, px: size, lines, check: checkJoined(text, font, w8) };
}

function measure(t, id, weight, px) { const g = ctx2d(); setup(g, id, weight, px); return g.measureText(t).width; }

/**
 * printText(g, text, { x, y, size, width, font, weight, color, maxLines, align }) inside a paperkit print (P.g, or a
 * P.layer's g, whose transform is y-up in shape units). x, y: the centre of the text block in shape units; size: the
 * font size in shape units; width: the widest a line may be, in shape units. Draws a pre-shaped text canvas (never
 * letters), upright. Returns the textCanvas result (its check tells whether the letters joined).
 */
export function printText(g, text, { x = 0, y = 0, size = 1, width = Infinity, font = 'cairo', weight = null, color = '#2a1d12', maxLines = 3, align = 'center', lineHeight = 1.35 } = {}) {
  const T = g.getTransform(), ppu = Math.hypot(T.a, T.b) || 1;
  const k = 1.5;                                             // print the text a little finer than the card
  const tc = textCanvas(text, { font, weight, px: size * ppu * k, color, maxWidth: width * ppu * k, maxLines, align, lineHeight });
  g.save();
  g.translate(x, y);
  g.scale(1 / (ppu * k), -1 / (ppu * k));                   // back to pixels, y down: the text stands upright
  const dx = align === 'center' ? -tc.w / 2 : align === 'left' ? 0 : -tc.w;
  g.drawImage(tc.canvas, dx, -tc.h / 2);
  g.restore();
  return tc;
}

/** The words in a line (for the titles-only fonts' SHORT_MAX_WORDS rule). */
export const wordCount = (t) => t.trim().split(/\s+/).filter(Boolean).length;
