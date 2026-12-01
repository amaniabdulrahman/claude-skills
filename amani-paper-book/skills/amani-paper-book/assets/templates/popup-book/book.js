// amani-paper-book / templates / popup-book / book.js  (AMANI.AI edition of papercraft)
// The FIXED book harness: an open Arabic pop-up book on a lived-in desk, built on the 3D harness
// (../popup-3d/harness.js). Every SPREAD (two facing pages) is one pop-up scene that stands up across both pages in
// layers (back to front: backdrop, trees, buildings, the character), moves while it is open, and folds flat as the
// next sheet turns. Pages turn as in an Arabic book: the left sheet turns over to the right. The words are small: one
// or two lines printed along the bottom of the pages. Silent: no generated sound or music; the user may add their own file.
//
//   const book = await createBook({ spreads: [...], fonts: { title: 'baloo' }, palette, ... });
//   book.start();
//
// A spread: { text, sub, hold, print(g), scene(ctx) }
//   text  the line read on this spread, printed small at the bottom of the RIGHT page (1-2 lines, joined Arabic)
//   sub   optional second line, printed at the bottom of the LEFT page
//   hold  seconds the spread stays open (default timing.hold)
//   tell  seconds of this spread's narration, when the user gives one recording per spread: the spread lasts exactly
//         that long (+0.3 s), so the narration runs on with no gap but the page turn
//   print(g)  draws on the two pages' paper (grass, a path, a pond) in SPREAD units: x from -(W+GAP) (left edge of the
//             left page) to +(W+GAP), z from -D/2 (top edge) to +D/2 (bottom edge), z down. Keep z > 5 clear for text.
//   scene(ctx) places the pop-up pieces (spread units as above) and their motion:
//     ctx.popup(pts, paint, { x, z, layer, ...popup opts }) -> handle   layer 0 back .. 3 front: the rise order
//     ctx.animate((t, dt) => ...)   t = seconds since this spread began to open (deterministic: pose from t only)
//     ctx.move(h, x, z, y = 0, yaw)  place a piece anywhere on the spread (it slides / hops / rises with it)
//     ctx.flip(h, dir)               face left (-1) or right (+1); ctx.sfx(name, t) logs a sound cue (narrator pass)
//     ctx.say(s)  the t at which the narrator is s seconds into this spread's clip: cue EVERY action on its words
//     ctx.sign(text, opts), ctx.printText, ctx.P2, ctx.C, ctx.W, ctx.D, ctx.GAP, ctx.ease, ctx.hop
// Window hooks: window.__papercraft (capture.py), window.__book = { duration, spreads, opens, checks, sfx }.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, paperMaterial, imageCard } from 'papercraft/lib/paperkit-3d.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { FONTS, CATEGORIES, SHORT_MAX_WORDS, loadFonts, printText, textCanvas, checkJoined, wordCount } from 'papercraft/lib/arabic-text.js';
import { createHarness } from 'papercraft/templates/popup-3d/harness.js';

export const DEFAULT_PALETTE = {
  desk: '#9a6a43', deskDark: '#7d5232', deskLight: '#b07d52',
  cover: '#2f6fd0', coverDark: '#2457a8', page: '#fffaf0', pageEdge: '#f4ecd9',
  text: '#3a2414', sub: '#5e4c3a',
  props: ['#d9473a', '#f0b429', '#3f8fd2', '#5aa457', '#9b59b6', '#f07c2a', '#e86a9a'],
};

const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const ease = (u) => { u = clamp01(u); return u * u * u * (u * (u * 6 - 15) + 10); };       // smootherstep
/** loadImage(url): an Image, decoded (for ctx.photo). */
export const loadImage = (url) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('cannot load image ' + url)); im.src = url; });
/** hop(u, n, h): height of n hops across u = 0..1 (each an arc of height h). */
export const hop = (u, n = 3, h = 0.8) => { u = clamp01(u); return Math.abs(Math.sin(Math.PI * u * n)) * h; };

/**
 * createBook(options) -> book. Options:
 *  spreads: [{ text, sub, hold, print, scene }] in reading order
 *  fonts: { title: id, body: id }   (text uses the title font; sub uses the body font)
 *  palette, page: { w: 12, d: 16 }
 *  timing: { hold: 7, turn: 1.8, intro: 0.4, outro: 2 }
 *  sound: false (default: the video is silent; the user may add their own audio file afterwards, scripts/add_audio.py); camera: { pitch: 44, wide: 44, close: 36, orbit: 0.16 }; harness: extra options
 */
export async function createBook({ spreads, pages, fonts = { title: 'cairo' }, palette = {}, page = {}, timing = {}, sound = false, camera = {}, harness = {}, box: boxOpt = null, desk: deskOn = true, ground: groundPaint = null, bookLook = {} } = {}) {
  if (!spreads && pages) throw new Error('createBook: this version takes spreads (one scene per two facing pages), not pages');
  if (!spreads || !spreads.length) throw new Error('createBook: spreads is empty');
  const C = { ...DEFAULT_PALETTE, ...palette };
  const W = page.w ?? 12, D = page.d ?? 16, GAP = 0.18, CX = W / 2 + GAP;
  const T = { hold: 7, turn: 1.8, intro: boxOpt ? 3.4 : 0.4, outro: 2, ...timing };
  const CAM = { pitch: 44, wide: 3.9, close: 2.85, orbit: 0.16, lookY: 1.6, lookZ: 0.2, closePitch: 4, ...camera };   // distances in page widths
  const titleFont = fonts.title;
  if (!FONTS[titleFont]) throw new Error(`createBook: unknown title font "${titleFont}"`);
  const bodyFont = fonts.body ?? CATEGORIES[FONTS[titleFont].cat].body ?? titleFont;
  await loadFonts([...new Set([titleFont, bodyFont, ...(FONTS[titleFont].short ? ['tajawal'] : [])])]);
  const N = spreads.length;

  // ---- the harness: the desk is the printed ground; a camera on a controller; nothing rises by itself --------------
  const H = createHarness({
    ground: C.deskDark, stock: '#f6efe2', bounds: { x0: -60, x1: 60, z0: -50, z1: 42 },
    view: { pitch: CAM.pitch, dist: W * CAM.wide, target: [0, 1, 0] }, autoOpen: false, roam: true, crossTurn: 34,
    subject: [0, 0], focus: [0, 1.5, -1], lens: { focusBand: 0.5, ramp: 0.5, maxBlur: 9, exposure: 1.02, saturation: 1.28, greenDesat: 0, contrast: 1.06, vignette: 0.02, shadowLift: 0.06, haze: '#fff0d8', hazeAmount: 0.12, ...(harness.lens || {}) }, ...harness,
  });
  if (!sound) { H.recordFlap = () => {}; }

  // ---- the desk: warm planks, then the things a maker leaves around a book ----------------------------------------
  if (groundPaint) H.printGround(groundPaint, { ppu: 22 });
  else H.printGround(({ g, W: GW, H: GH, rnd }) => {
    const plank = 9 * 22;
    for (let y = 0, i = 0; y < GH; y += plank, i++) {
      g.fillStyle = [C.desk, C.deskLight, C.desk, C.deskDark][i % 4]; g.globalAlpha = 0.55; g.fillRect(0, y, GW, plank); g.globalAlpha = 1;
      g.fillStyle = 'rgba(60,34,18,0.55)'; g.fillRect(0, y, GW, 3);
      for (let k = 0; k < 26; k++) {
        const yy = y + rnd() * plank, len = 200 + rnd() * 900, x0 = rnd() * GW;
        g.strokeStyle = `rgba(70,40,20,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 2.5;
        g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + len * 0.3, yy + (rnd() - 0.5) * 8, x0 + len * 0.7, yy + (rnd() - 0.5) * 8, x0 + len, yy); g.stroke();
      }
    }
  }, { ppu: 22 });

  const mat = (color, o = {}) => paperMaterial({ color, map: H.paper.map, ...o });
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; H.scene.add(m); return m; };
  const box = (w, h, d, color, x, y, z, ry = 0) => { const m = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color))); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  if (deskOn) desk();

  function desk() {
    // things a maker leaves around a book, placed where the camera sees them: along the back edge and the sides
    const P = C.props, rnd = P2.rng(77), back = -D / 2 - 1.2;
    [[-W * 0.55, back - 3.2, 0.32, P[2]], [W * 0.7, back - 2.6, -0.26, P[0]], [W * 1.12, 2, 0.2, P[4]], [-W * 1.15, -1, -0.15, P[3]], [W * 0.05, back - 4.5, 0.08, P[1]]].forEach(([x, z, ry, c], i) =>
      box(9, 0.03, 7, c, x, 0.02 + i * 0.012, z, ry));
    const crayon = (x, z, ry, c, s = 1) => {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 5.2, 18), mat(c)); body.rotation.z = Math.PI / 2;
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.4, 18), mat('#fff6e6')); sleeve.rotation.z = Math.PI / 2; sleeve.position.x = -0.5;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.5, 18), mat(c)); band.rotation.z = Math.PI / 2; band.position.x = -0.5;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 18), mat(c)); tip.rotation.z = -Math.PI / 2; tip.position.x = 3.15;
      for (const m of [body, sleeve, band, tip]) { m.castShadow = m.receiveShadow = true; grp.add(m); }
      grp.position.set(x, 0.44 * s, z); grp.scale.setScalar(s); grp.rotation.y = ry; H.scene.add(grp);
    };
    [[-W * 0.2, back - 1.0, 0.15], [-W * 0.32, back - 1.9, -0.25], [W * 0.38, back - 1.2, 0.5], [W * 0.5, back - 2.4, -0.1], [-W * 0.75, back - 1.4, 0.9],
     [W * 1.08, 5.5, 1.3], [-W * 1.08, 4.5, -1.2], [W * 1.12, -4, 0.3]].forEach(([x, z, ry], i) => crayon(x, z, ry + (rnd() - 0.5) * 0.2, P[i % P.length]));
    const cupAt = [W * 0.92, back - 2.2];
    const cup = add(new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.8, 4.4, 28, 1, true), mat(P[1], { side: THREE.DoubleSide }))); cup.position.set(cupAt[0], 2.2, cupAt[1]);
    const cupBase = add(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.2, 28), mat(P[1]))); cupBase.position.set(cupAt[0], 0.1, cupAt[1]);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, r = 1.0 * Math.sqrt(rnd()), c = P[i % P.length];
      const pen = add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7, 6), mat(c))); pen.position.set(cupAt[0] + Math.cos(a) * r, 3.8, cupAt[1] + Math.sin(a) * r);
      pen.rotation.set((rnd() - 0.5) * 0.35, 0, (rnd() - 0.5) * 0.35);
    }
    box(2.2, 0.8, 1.3, '#ff9fb8', -W * 0.6, 0.4, back - 3.6, 0.4);   // an eraser
  }

  // ---- the book body: cover board and the two page blocks (static) -------------------------------------------------
  const COVER_T = bookLook.cover ?? 0.22, BLOCK_H = bookLook.block ?? 0.42, SHEET = 0.05;
  box(2 * W + 2 * GAP + 1.1, COVER_T, D + 1.1, C.cover, 0, COVER_T / 2, 0);
  box(1.2, COVER_T + 0.1, D + 1.1, C.coverDark, 0, (COVER_T + 0.1) / 2, 0);
  box(W, BLOCK_H, D, C.pageEdge, -CX, COVER_T + BLOCK_H / 2, 0);
  box(W, BLOCK_H, D, C.pageEdge, CX, COVER_T + BLOCK_H / 2, 0);
  const Y0 = COVER_T + BLOCK_H;

  // ---- an invitation box (optional): the book lies in a tray; the lid lifts off and away at the start -----------
  let lid = null;   // made once the text helpers exist (below)
  function makeBox() {
    const bw = 2 * W + 2 * GAP + 2.2, bd = D + 2.2, wall = 0.35, wh = Y0 + 1.4, col = boxOpt.color || '#f6c9d4', trim = boxOpt.trim || '#d9b25a';
    if (boxOpt.tray !== false) {
    box(bw, 0.2, bd, col, 0, 0.1, 0);                                                       // the tray
    box(bw, wh, wall, col, 0, wh / 2, bd / 2 - wall / 2); box(bw, wh, wall, col, 0, wh / 2, -bd / 2 + wall / 2);
    box(wall, wh, bd, col, bw / 2 - wall / 2, wh / 2, 0); box(wall, wh, bd, col, -bw / 2 + wall / 2, wh / 2, 0);
    box(bw + 0.05, 0.16, wall + 0.05, trim, 0, wh, bd / 2 - wall / 2);                     // gold edges on the rim
    box(bw + 0.05, 0.16, wall + 0.05, trim, 0, wh, -bd / 2 + wall / 2);
    }
    const g = new THREE.Group(); H.scene.add(g);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.5, 1.2, bd + 0.5), mat(col)); lb.castShadow = lb.receiveShadow = true; lb.position.y = 0.6; g.add(lb);
    const LW = bw + 0.3, LD = bd + 0.3;
    const top = makeCard([[-LW / 2, 0], [LW / 2, 0], [LW / 2, LD], [-LW / 2, LD]], { paint: (P) => (boxOpt.paint ? boxOpt.paint(P, { W: LW, D: LD, printText, note }) : lidPaint(P, LW, LD)), paper: H.paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 40, seed: 777, effects: 1 });
    top.rotation.x = -Math.PI / 2; top.position.set(0, 1.22, LD / 2); g.add(top);
    return { g, y0: wh - 0.35 };
  }
  function lidPaint(P, LW, LD) {
    const g = P.g, trim = boxOpt.trim || '#d9b25a';
    P.fill(boxOpt.color || '#f6c9d4');
    for (const [m, w] of [[1.0, 0.22], [1.6, 0.08]]) { g.strokeStyle = trim; g.lineWidth = w; g.beginPath(); g.roundRect(-LW / 2 + m, m, LW - 2 * m, LD - 2 * m, 0.8); g.stroke(); }
    if (boxOpt.title) { const f = fontFor(boxOpt.title, titleFont), w8 = FONTS[f].title; note(boxOpt.title, f, w8); P.layer((lg) => printText(lg, boxOpt.title, { x: 0, y: LD * 0.58, size: 2.6, width: LW * 0.7, font: f, weight: w8, color: trim, maxLines: 1 }), trim, { depth: 1 }); }
    if (boxOpt.subtitle) { const w8 = FONTS[bodyFont].body; note(boxOpt.subtitle, bodyFont, w8); printText(g, boxOpt.subtitle, { x: 0, y: LD * 0.38, size: 1.2, width: LW * 0.6, font: bodyFont, weight: w8, color: '#8a5a4a', maxLines: 1 }); }
  }
  const poseLid = (time) => {
    if (!lid) return;
    const u = ease((time - 0.7) / 2.0);
    lid.g.position.set(0, lid.y0 + 16 * u * u + 1.2 * u, -14 * u);
    lid.g.rotation.x = -0.9 * u; lid.g.visible = u < 0.999;
  };

  // ---- text: small, at the bottom of the pages; every line proven joined -------------------------------------------
  const checks = [];
  const fontFor = (text, id) => {
    if (FONTS[id].short && wordCount(text) > SHORT_MAX_WORDS) {
      console.warn(`[book] "${text}" has ${wordCount(text)} words: ${FONTS[id].name} is for short titles only; printed in ${FONTS[bodyFont].name}`);
      return bodyFont === id ? 'tajawal' : bodyFont;
    }
    return id;
  };
  const note = (text, font, weight) => { const c = checkJoined(text, font, weight); checks.push({ text, font: FONTS[font].name, ...c }); return c; };
  if (boxOpt) lid = makeBox();

  function pagePaint(sp, side) {
    const fcx = side === 'left' ? -CX : CX;
    return (P) => {
      P.fill(C.page);
      const g = P.g;
      if (sp && sp.print) {   // the scene's colours, inside a margin of white paper so they pop
        const m = 0.55; g.save(); g.beginPath(); g.roundRect(-W / 2 + m, m, W - 2 * m, D - 2 * m, 0.6); g.clip();
        g.translate(-fcx, D / 2); g.scale(1, -1); sp.print(g, { W, D, GAP, CX, side, P2 }); g.restore();
      }
      const sx = side === 'left' ? W / 2 : -W / 2, gr = g.createLinearGradient(sx, 0, sx + (side === 'left' ? -2.4 : 2.4), 0);
      gr.addColorStop(0, 'rgba(110,80,45,0.30)'); gr.addColorStop(1, 'rgba(110,80,45,0)'); g.fillStyle = gr; g.fillRect(-W / 2, 0, W, D);
      if (!sp) return;
      const line = side === 'right' ? sp.text : sp.sub;
      if (!line) return;
      const f = side === 'right' ? fontFor(line, titleFont) : bodyFont, w8 = side === 'right' ? Math.min(FONTS[f].title, 700) : FONTS[f].body;
      note(line, f, w8);
      // a pale paper strip under the words keeps them readable on any printed ground
      g.fillStyle = 'rgba(250,244,230,0.82)'; g.beginPath(); g.roundRect(-W * 0.46, D * 0.035, W * 0.92, D * 0.13, 0.5); g.fill();
      printText(g, line, { x: 0, y: D * 0.1, size: side === 'right' ? 0.82 : 0.62, width: W * 0.86, font: f, weight: w8, color: side === 'right' ? C.text : C.sub, maxLines: 2, lineHeight: 1.25 });
    };
  }

  const faces = [];
  function face(parent, sp, side, k, { x, y, rotZ = 0 }) {
    const frame = new THREE.Group(); frame.position.set(x, y, 0); frame.rotation.z = rotZ; parent.add(frame);
    const card = makeCard([[-W / 2, 0], [W / 2, 0], [W / 2, D], [-W / 2, D]], { paint: pagePaint(sp, side), paper: H.paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 48, seed: 900 + faces.length, effects: 1 });
    card.rotation.x = -Math.PI / 2; card.position.set(0, 0, D / 2); frame.add(card);
    const deck = new THREE.Group(); deck.position.y = 0.03; frame.add(deck);
    const f = { side, spread: k, frame, deck, handles: [], cx: side === 'left' ? -CX : CX };
    faces.push(f);
    return f;
  }

  // faces: base right (spread 0's right page), base left (the last spread's left page); sheet j: front = spread j's
  // left page (on the left stack), back = spread j+1's right page (shown once the sheet has turned to the right)
  const baseR = face(H.scene, spreads[0], 'right', 0, { x: CX, y: Y0 + 0.01 });
  const baseL = face(H.scene, spreads[N - 1], 'left', N - 1, { x: -CX, y: Y0 + 0.01 });
  const sheets = [];
  for (let j = 0; j < N - 1; j++) {
    const pivot = new THREE.Group(); H.scene.add(pivot);
    const front = face(pivot, spreads[j], 'left', j, { x: -CX, y: 0.012 });
    const back = face(pivot, spreads[j + 1], 'right', j + 1, { x: -CX, y: -0.012, rotZ: Math.PI });
    sheets.push({ pivot, front, back, yL: Y0 + 0.02 + (N - 1 - j) * SHEET, yR: Y0 + 0.02 + (j + 1) * SHEET, t0: Infinity });
  }
  const rightFace = (k) => (k === 0 ? baseR : sheets[k - 1].back);
  const leftFace = (k) => (k === N - 1 ? baseL : sheets[k].front);

  // ---- the timeline: spread k opens at open[k]; it closes as sheet k turns at close[k] -------------------------------
  const open = [], close = [];
  let t = T.intro;
  for (let k = 0; k < N; k++) {
    open.push(k === 0 ? t : close[k - 1] + T.turn * 0.35);   // the next scene starts rising while the sheet comes down
    // tell: seconds of this spread's narration (the user's own recording): the spread closes 0.3 s after it ends,
    // so the only silence between spreads is the page turn itself
    const tell = spreads[k].tell ?? (spreads[k].voice && spreads[k].voice.dur), hold = spreads[k].hold ?? (tell ? tell + (k === 0 ? 1.2 : 0.55) : T.hold);
    close.push(open[k] + (k === 0 ? 0 : T.turn * 0.65) + hold);
    t = close[k];
  }
  const duration = close[N - 1] + T.outro;
  const sfx = [];   // { t, name, spread, file? } cues for the narrator/sfx pass (scripts/mix_story.py)
  if (boxOpt) sfx.push({ t: 0.7, name: 'boxopen', spread: -1 });
  const voiceIn = (k) => (k === 0 ? 0.9 : T.turn * 0.65 + 0.25);   // seconds from a spread's open to its narrator
  spreads.forEach((sp, k) => { if (sp.voice) sfx.push({ t: +(open[k] + voiceIn(k)).toFixed(3), name: 'voice', file: sp.voice.file, spread: k }); });

  // ---- scenes: pieces routed to the page they stand on; rise in layers, fold as the sheet turns ---------------------
  const anims = [], byspread = spreads.map(() => []);
  spreads.forEach((sp, k) => {
    const R = rightFace(k), L = leftFace(k);
    const all = [];
    const toLocal = (x) => (x >= 0 ? R : L);
    const ctx = {
      W, D, GAP, C, P2, printText, ease, hop, FONTS, fonts: { title: titleFont, body: bodyFont }, spread: k,
      /** say(s): the spread time (as animate's t) of s seconds into this spread's narrator clip (scripts/voice_marks.py) */
      say: (s) => voiceIn(k) + s,
      popup(pts, paint, o = {}) {
        const f = toLocal(o.x ?? 0), layer = o.layer ?? 1;
        const h = H.popup(pts, paint, { yaw: 0, ...o, x: (o.x ?? 0) - f.cx, z: o.z ?? 0, parent: f.deck, order: all.length });
        h.layer = layer; h.face = f; h.home = [(o.x ?? 0), o.z ?? 0]; byspread[k].push(h);
        f.handles.push(h); all.push(h); return h;
      },
      move(h, x, z, y = 0, yaw = null) { h.group.position.set(x - h.face.cx, h.group.position.y * 0 + y + 0.02, z); if (yaw !== null) h.group.rotation.y = yaw; },
      flip(h, dir) { h.pivot.scale.x = dir < 0 ? -1 : 1; },
      animate(fn) { anims.push({ k, fn }); },
      sfx(name, at) { sfx.push({ t: +(open[k] + at).toFixed(3), name, spread: k }); },
      /** cutout(draw, { w, h, px, x, z, layer, scale, glow }): a card cut to ANY silhouette: draw(g, W, H) paints a
       *  transparent canvas of w x h units (px per unit), y down; the opaque pixels become the card (filigree, a
       *  ribbon, a wire stand, a lantern). Text drawn here must use textCanvas (joined) and be checked with ctx.check. */
      cutout(draw, { w = 4, h = 4, px = 90, x = 0, z = 0, layer = 1, scale = 1, yaw = 0, sway = 0 } = {}) {
        const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
        const g = cv.getContext('2d'); g.scale(px, px); draw(g, w, h);
        const node = imageCard(cv, { height: h, paper: H.paper, thickness: 0.06, back: 'mirror', alphaTest: 0.5, contact: 0.15, tooth: 0.12, maxPx: 2048, rim: 0.05 });
        return ctx.popup(null, null, { node, height: h, x, z, layer, scale, yaw, sway });
      },
      /** figure(img, { height, border, x, z, layer, scale }): a CHARACTER from the user's own drawing (people are never
       *  drawn in code): a transparent PNG cut with scripts/extract_cutouts.py becomes a die-cut paper piece with a
       *  white paper border (border: its width in units) that rises from the page like every other piece. */
      figure(img, { height = 5.5, border = 0.14, x = 0, z = 0, layer = 2, scale = 1, yaw = 0 } = {}) {
        const k = 360 / Math.max(img.width, img.height) * Math.max(1, height / 4);   // px per source px, about 90 px a unit
        const ppu = (img.height * k) / height, pad = Math.ceil(border * ppu) + 4;
        const w = Math.round(img.width * k) + 2 * pad, h = Math.round(img.height * k) + 2 * pad;
        const sil = document.createElement('canvas'); sil.width = w; sil.height = h;
        const sg = sil.getContext('2d'); sg.drawImage(img, pad, pad, w - 2 * pad, h - 2 * pad);
        sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#ffffff'; sg.fillRect(0, 0, w, h);   // the silhouette in white
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const g = cv.getContext('2d'), r = border * ppu;
        for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); }   // the white die-cut border
        g.drawImage(sil, 0, 0); g.drawImage(img, pad, pad, w - 2 * pad, h - 2 * pad);
        const node = imageCard(cv, { height: height * h / (h - 2 * pad), paper: H.paper, thickness: 0.07, back: 'mirror', alphaTest: 0.5, contact: 0.2, tooth: 0.1, maxPx: 2048, rim: 0.04 });
        return ctx.popup(null, null, { node, height, x, z, layer, scale, yaw });
      },
      check(text, font, weight) { return note(text, font, weight ?? FONTS[font].title); },
      textCanvas, FONTS_ALL: FONTS,
      /** photo(img, { x, z, w, h, frame, mat, layer, tilt }): the user's photo in a standing paper frame (cover-fit) */
      photo(img, { x = 0, z = -2, w = 4.2, h = 3.4, frame = '#fffaf3', trim = '#d9b25a', layer = 2, scale = 1, yaw = 0 } = {}) {
        const fw = w + 0.9, fh = h + 1.3;
        return ctx.popup(P2.shape.roundedRect(fw, fh, 0.25), (P) => {
          P.fill(frame);
          P.layer((g) => { g.beginPath(); g.roundRect(-w / 2 - 0.12, 0.83, w + 0.24, h + 0.24, 0.08); g.fill(); }, trim, { depth: 0.6 });
          const g = P.g, ia = img.width / img.height, ba = w / h;
          const sw = ia > ba ? img.height * ba : img.width, sh = ia > ba ? img.height : img.width / ba;
          g.save(); g.translate(0, 0.95 + h / 2); g.scale(1, -1);
          g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, -w / 2, -h / 2, w, h); g.restore();
          P.layer((lg) => { lg.beginPath(); lg.arc(0, 0.45, 0.22, 0, Math.PI * 2); lg.fill(); }, trim, { depth: 0.5 });
        }, { x, z, layer, scale, yaw });
      },
      /** plaque(lines, { x, z, w, h, color, trim, arch }): a standing card with an arched top and printed lines:
       *  lines: [{ text, size, font: 'title' | 'body', color }] from top to bottom; every line joined Arabic */
      plaque(lines, { x = 0, z = -2, w = 8, h = 6, color = '#fffaf3', trim = '#d9b25a', ink = '#8a4a5a', layer = 2, scale = 1, arch = 1.4 } = {}) {
        const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h - arch], ...Array.from({ length: 31 }, (_, i) => { const a = (i / 30) * Math.PI; return [Math.cos(a) * w / 2, h - arch + Math.sin(a) * arch]; }), [-w / 2, h - arch]];
        return ctx.popup(pts, (P) => {
          P.fill(color);
          const g = P.g; g.strokeStyle = trim; g.lineWidth = 0.14;
          g.beginPath(); g.moveTo(-w / 2 + 0.35, 0.35); g.lineTo(w / 2 - 0.35, 0.35); g.lineTo(w / 2 - 0.35, h - arch);
          g.arc(0, h - arch, w / 2 - 0.35, 0, Math.PI); g.closePath(); g.stroke();
          const total = lines.reduce((s, l) => s + (l.size || 0.8) * 1.45, 0);
          let y = (h - arch * 0.4) / 2 + total / 2;
          for (const l of lines) {
            const sz = l.size || 0.8; y -= sz * 0.75;
            const isTitle = l.font !== 'body', f = isTitle ? fontFor(l.text, titleFont) : bodyFont, w8 = isTitle ? FONTS[f].title : FONTS[f].body;
            note(l.text, f, w8);
            const draw = (dg) => printText(dg, l.text, { x: 0, y, size: sz, width: w * 0.84, font: f, weight: w8, color: l.color || (isTitle ? ink : '#6a4a3a'), maxLines: 1 });
            if (isTitle) P.layer(draw, l.color || ink, { depth: 0.8 }); else draw(g);
            y -= sz * 0.7;
          }
        }, { x, z, layer, scale });
      },
      sign(text, { x = 0, z = -3, w = 7.5, h = 4.2, color = C.page, band = '#c8452f', textColor = '#fff8ec', font = null, layer = 1, scale = 1 } = {}) {
        const fid = fontFor(text, font || titleFont), w8 = FONTS[fid].title;
        note(text, fid, w8);
        return ctx.popup(P2.shape.roundedRect(w, h, 0.5), (P) => {
          P.fill(color);
          P.layer((g) => { g.beginPath(); g.roundRect(-w * 0.42, h * 0.34, w * 0.84, h * 0.42, 0.35); g.fill(); }, band, { depth: 1 });
          P.layer((g) => { printText(g, text, { x: 0, y: h * 0.55, size: h * 0.2, width: w * 0.76, font: fid, weight: w8, color: textColor, maxLines: 1 }); }, textColor, { depth: 0.8 });
        }, { x, z, layer, scale });
      },
    };
    if (sp.scene) sp.scene(ctx);
    // rise: layer by layer, back to front (a real pop-up: the backdrop stands first, the character last)
    const t0 = open[k] + (k === 0 ? 0.3 : T.turn * 0.25);
    all.forEach((h, i) => H.cue(t0 + h.layer * 0.38 + (i % 4) * 0.06, () => H.fold(h, true)));
    if (k < N - 1) {
      all.slice().reverse().forEach((h, i) => H.cue(close[k] - 0.35 + (3 - h.layer) * 0.05 + i * 0.01, () => H.fold(h, false)));
      const s = sheets[k];
      H.cue(close[k], () => { s.t0 = close[k]; H.recordFlap({ size: 1, up: true, pan: 0, distance: 0, key: 'sheet' + k }); });
      sfx.push({ t: +close[k].toFixed(3), name: 'page-turn', spread: k });
    }
    sfx.push({ t: +(t0).toFixed(3), name: 'pop-up', spread: k });
  });

  // ---- per step: the sheets, what is covered, and every spread's motion --------------------------------------------
  const poseSheet = (s, u) => { const e = ease(u); s.pivot.rotation.z = -Math.PI * e; s.pivot.position.y = s.yL + (s.yR - s.yL) * e + Math.sin(Math.PI * e) * 0.3; };
  const uOf = (s) => (s.t0 === Infinity ? 0 : clamp01((H.clockTime - s.t0) / T.turn));
  const cover = () => {
    const u = sheets.map(uOf), done = (j) => u[j] >= 0.98, flat = (j) => u[j] <= 0.02;
    baseR.deck.visible = !(sheets.length && done(0));
    baseL.deck.visible = !(sheets.length && flat(sheets.length - 1));
    sheets.forEach((s, j) => {
      s.front.deck.visible = !done(j) && !(j > 0 && flat(j - 1));
      s.back.deck.visible = !flat(j) && !(j + 1 < sheets.length && done(j + 1));
    });
  };
  const runAnims = (time) => {
    for (const a of anims) {
      const lo = open[a.k] - 0.01, hi = (a.k < N - 1 ? close[a.k] + T.turn : duration) + 0.01;
      if (time >= lo && time <= hi) a.fn(time - open[a.k], 1 / 60);
      else if (time < lo && !a.posed) { a.fn(0, 0); a.posed = true; }
    }
  };
  // once a spread's sheet starts to turn, its pieces leave (a character that wandered across the gutter would
  // otherwise ride on the wrong page into the next scene)
  let shown0 = !lid;
  const retire = (time) => {
    if (lid) {   // nothing peeks out of the closed box; the first scene appears as the lid clears
      if (time < T.intro - 0.4) { for (const h of byspread[0]) h.group.visible = false; shown0 = false; }
      else if (!shown0) { for (const h of byspread[0]) h.group.visible = true; shown0 = true; runAnims(time); }
    }
    for (let k = 0; k < N - 1; k++) if (time > close[k] + 0.25) for (const h of byspread[k]) h.group.visible = false;
  };
  H.onStep((time) => { H.clockTime = time; poseLid(time); for (const s of sheets) poseSheet(s, uOf(s)); cover(); runAnims(time); retire(time); });
  H.onRestart(() => { H.clockTime = 0; poseLid(0); shown0 = !lid; for (const hs of byspread) for (const h of hs) h.group.visible = true; for (const s of sheets) { s.t0 = Infinity; poseSheet(s, 0); } for (const a of anims) { a.posed = false; a.fn(0, 0); } cover(); });
  H.clockTime = 0; sheets.forEach((s) => poseSheet(s, 0)); cover(); for (const a of anims) a.fn(0, 0);

  // ---- camera: per spread a slow push-in with a gentle orbit; it eases back out for each turn ----------------------
  // the scene stands on the far 2/3 of the spread; the camera looks at its middle and never crops a piece
  const closeness = (time) => {   // 0 = wide (turning), 1 = close (a scene held)
    let c = 0;
    for (let k = 0; k < N; k++) {
      const a = open[k] + (k === 0 ? 0.6 : T.turn * 0.6), b = k < N - 1 ? close[k] - 0.2 : duration;
      if (time >= a - 1.2 && time <= b + 1.2) c = Math.max(c, ease((time - a + 1.2) / 2.6) * (1 - ease((time - b + 0.2) / 1.4)));
    }
    return c;
  };
  const camAt = (time) => {
    const c = closeness(time);
    const tgt = [0, Y0 + CAM.lookY - 0.4 * c, CAM.lookZ - 0.9 * c];
    const azim = Math.sin(time * 0.23) * CAM.orbit * (0.4 + 0.6 * c);
    const dist = W * (CAM.wide + (CAM.close - CAM.wide) * c);
    const pitch = CAM.pitch - CAM.closePitch * c;
    return { tgt, yaw: azim, dist, pitchDeg: pitch, pos: polarCameraPos({ target: tgt, azim, pitchDeg: pitch, dist, time, drift: 0.06 }) };
  };
  const cont = checkContinuity(camAt, { duration, fps: 60 });
  if (!cont.ok) console.warn('[book] the camera path jumps: ' + JSON.stringify(cont.issues.slice(0, 3)));
  H.setCameraController((time, dt, ctx) => {
    const c = camAt(time);
    ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
    ctx.setFocus(0, Y0 + (CAM.focusY ?? 1.5), CAM.focusZ ?? -1);
    ctx.fitShadow(ctx.lights, ctx.target);
  });

  return {
    H, duration, spreads: N, checks, W, D, open, close,
    start() {
      H.start();
      const bad = checks.filter((c) => !c.ok);
      Object.defineProperty(window, '__bookFaces', { value: faces, configurable: true });
      window.__book = { duration: +duration.toFixed(2), spreads: N, opens: open.map((v) => +v.toFixed(2)), tells: open.map((v, k) => +(v + voiceIn(k)).toFixed(3)), closes: close.map((v) => +v.toFixed(2)), checks, sfx, fonts: { title: FONTS[titleFont].name, body: FONTS[bodyFont].name }, sound: !!sound };
      console.log(`[book] ${N} spreads, ${duration.toFixed(1)} s; text ${FONTS[titleFont].name}; joined-letter checks ${checks.length - bad.length}/${checks.length}`);
      if (bad.length) throw new Error('[book] Arabic letters did not join in: ' + bad.map((b) => `"${b.text}" (${b.font}, ratio ${b.ratio})`).join('; '));
    },
  };
}
