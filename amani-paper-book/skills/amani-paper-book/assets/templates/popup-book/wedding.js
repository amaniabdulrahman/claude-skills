// amani-paper-book / templates / popup-book / wedding.js: the WEDDING INVITATION example («دعوة زواج»).
// A high-key, soft pop-up invitation: a pearl box whose lid lifts away; inside, a book of three spreads that stand up
// in paper layers: a white palace with cut-out arches, a fine rose filigree gate, the couple as die-cut paper
// figures from the user's OWN drawing (cut out, white paper border; never drawn in code), a ribbon with their names,
// polaroid frames on wire stands, paper roses, lanterns and drifting petals. White, powder blue, blush and rose;
// smooth clean card; a close, low, gliding camera with a soft background. No music: the box, paper and shimmer only.
// Fill INVITE from the user's answers (SKILL.md section 3w). Photos: templates/popup-book/photos/.
import { createBook, loadImage } from './book.js';

const q = new URLSearchParams(location.search);
const INVITE = {
  groom: 'سالم', bride: 'نورة',
  date: 'الخميس ١٢ فبراير ٢٠٢٦', time: 'الساعة الثامنة مساءً',
  place: 'قاعة الياسمين', city: 'دبي',   // an invented hall: never a real venue's name
  figures: '../../characters/couple.png', // the library couple, or the user's own drawing cut by extract_cutouts.py ('' = none). Never draw people in code.
  photos: ['photos/h1.png', 'photos/h2.png', 'photos/h3.png', 'photos/h4.png'],   // [] = no photos
};

// the palette: high key, soft and clean
const WHITE = '#ffffff', PEARL = '#f5f8fc', ICE = '#d5e1ef', BLUE = '#adc4df', BLUSH = '#f8d3de', PINK = '#f2a7bd', ROSE = '#e2607f', DEEP = '#c94a6c',
  MINT = '#cfeadf', LEAF = '#9fd3b8', GOLD = '#e2bf72', SKIN = '#efd2c0', NIGHT = '#2c2a38';

// ---- small drawing helpers (canvas, y down, in units) -----------------------------------------------------------------
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
const cut = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; fn(); g.restore(); };
const archPath = (g, x, yBase, w, h) => { g.beginPath(); g.moveTo(x - w / 2, yBase); g.lineTo(x - w / 2, yBase - h + w / 2); g.arc(x, yBase - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, yBase); g.closePath(); };
const swirl = (g, x, y, s, dir = 1) => {   // a filigree curl: a stem that rolls into a spiral, with two leaves
  g.beginPath(); g.moveTo(x, y);
  g.bezierCurveTo(x + dir * s * 0.9, y - s * 0.1, x + dir * s * 1.2, y - s * 0.9, x + dir * s * 0.6, y - s * 1.0);
  g.bezierCurveTo(x + dir * s * 0.2, y - s * 1.05, x + dir * s * 0.25, y - s * 0.6, x + dir * s * 0.55, y - s * 0.65); g.stroke();
  ell(g, x + dir * s * 0.45, y - s * 0.25, s * 0.16, s * 0.07, dir * 0.6); ell(g, x + dir * s * 1.05, y - s * 0.55, s * 0.15, s * 0.06, dir * -0.9);
};
const heart = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.45, y - s, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.45, y - s, x + s, y - s * 0.3, x, y + s * 0.35); };
const rose = (g, x, y, r, col, light) => { g.fillStyle = col; ell(g, x, y, r, r * 0.92); g.fillStyle = light; for (let i = 0; i < 6; i++) { const a = i * 1.05; ell(g, x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.38, r * 0.4, r * 0.28, a); } g.fillStyle = col; ell(g, x, y, r * 0.34, r * 0.3); g.strokeStyle = light; g.lineWidth = r * 0.08; g.beginPath(); g.arc(x, y, r * 0.18, 0, 5); g.stroke(); };

// ---- the pieces (each a card cut to its own silhouette) -----------------------------------------------------------
function palace(c, x, z, w = 13, h = 7.6, o = {}) {
  return c.cutout((g) => {
    const base = h;
    const towers = [[-w * 0.4, 1.5, 5.4], [-w * 0.22, 2.0, 6.6], [0, 2.6, 7.5], [w * 0.22, 2.0, 6.6], [w * 0.4, 1.5, 5.4]];
    for (const [tx, tw, th] of towers) {   // walls, a pale blue shaded side, a pointed roof
      const cx = w / 2 + tx;
      g.fillStyle = PEARL; g.fillRect(cx - tw / 2, base - th + 1.1, tw, th - 1.1);
      g.fillStyle = ICE; g.fillRect(cx + tw * 0.18, base - th + 1.1, tw * 0.32, th - 1.1);
      g.fillStyle = BLUE; g.beginPath(); g.moveTo(cx - tw / 2 - 0.12, base - th + 1.15); g.lineTo(cx, base - th - 0.2); g.lineTo(cx + tw / 2 + 0.12, base - th + 1.15); g.closePath(); g.fill();
      g.fillStyle = PINK; ell(g, cx, base - th - 0.15, 0.12, 0.12);
    }
    g.fillStyle = PEARL; g.fillRect(0.4, base - 3.3, w - 0.8, 3.3);
    g.fillStyle = ICE; g.fillRect(0.4, base - 0.5, w - 0.8, 0.5);
    for (let i = 0; i < 9; i++) cut(g, () => { archPath(g, w / 2 + (i - 4) * (w / 10.5), base - 0.55, 0.6, 1.9); g.fill(); });   // see-through arches
    for (const [tx, , th] of towers) { const cx = w / 2 + tx; cut(g, () => { archPath(g, cx, base - th + 3.0, 0.5, 1.2); g.fill(); }); }
    const cx = w / 2; g.fillStyle = BLUSH; ell(g, cx, base - 5.2, 0.75, 0.75);           // a rose window
    cut(g, () => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ell(g, cx + Math.cos(a) * 0.42, base - 5.2 + Math.sin(a) * 0.42, 0.17, 0.17); } ell(g, cx, base - 5.2, 0.16, 0.16); });
  }, { w, h, x, z, layer: 0, ...o });
}
function gate(c, x, z, w = 8.6, h = 8.4, o = {}) {   // the fine rose filigree gate the couple stands in
  return c.cutout((g) => {
    g.strokeStyle = ROSE; g.fillStyle = ROSE; g.lineCap = 'round'; g.lineWidth = 0.16;
    const L = 0.6, R = w - 0.6, top = 2.3;
    g.beginPath(); g.moveTo(L, h); g.lineTo(L, top + 1.2); g.moveTo(R, h); g.lineTo(R, top + 1.2); g.stroke();
    g.lineWidth = 0.13; g.beginPath(); g.moveTo(L, top + 1.2); g.bezierCurveTo(L, top - 1.2, R, top - 1.2, R, top + 1.2); g.stroke();
    g.lineWidth = 0.08; g.beginPath(); g.moveTo(L + 0.35, h); g.lineTo(L + 0.35, top + 1.4); g.moveTo(R - 0.35, h); g.lineTo(R - 0.35, top + 1.4); g.stroke();
    for (const [sx, d] of [[L + 0.35, 1], [R - 0.35, -1]]) for (let k = 0; k < 4; k++) swirl(g, sx, h - 0.8 - k * 1.45, 0.95 - k * 0.08, d);
    for (const d of [1, -1]) { swirl(g, w / 2, top + 0.05, 1.3, d); swirl(g, w / 2 + d * 1.6, top + 0.55, 0.9, d); }
    for (const [px, py] of [[L, top + 1.2], [R, top + 1.2], [L, h - 0.1], [R, h - 0.1]]) ell(g, px, py, 0.22, 0.22);
    g.fillStyle = DEEP; heart(g, w / 2, top - 0.35, 0.45); g.fill();
    for (const [rx, ry] of [[L + 0.1, top + 0.9], [R - 0.1, top + 0.9], [w / 2 - 1.7, top - 0.1], [w / 2 + 1.7, top - 0.1]]) rose(g, rx, ry, 0.32, PINK, BLUSH);
  }, { w, h, x, z, layer: 1, ...o });
}
function ribbon(c, x, z, text, o = {}) {   // a banner whose ends fold back, the names printed in it (joined)
  const w = o.w || 10, h = 2.6, f = c.fonts.title, w8 = c.FONTS[f].title;
  c.check(text, f, w8);
  return c.cutout((g) => {
    const m = 1.15;
    for (const d of [1, -1]) {
      const ex = d > 0 ? w - 0.05 : 0.05, ix = d > 0 ? w - m - 0.3 : m + 0.3;
      g.fillStyle = BLUSH; g.beginPath(); g.moveTo(ix, 0.95); g.lineTo(ex, 0.95); g.lineTo(ex - d * 0.55, 1.6); g.lineTo(ex, 2.3); g.lineTo(ix, 2.3); g.closePath(); g.fill();
      g.fillStyle = PINK; g.beginPath(); g.moveTo(ix, 2.3); g.lineTo(ix + d * 0.6, 2.3); g.lineTo(ix, 1.75); g.closePath(); g.fill();
    }
    g.fillStyle = WHITE; g.beginPath(); g.moveTo(m, 0.25); g.quadraticCurveTo(w / 2, -0.15, w - m, 0.25); g.lineTo(w - m, 1.95); g.quadraticCurveTo(w / 2, 1.55, m, 1.95); g.closePath(); g.fill();
    g.strokeStyle = PINK; g.lineWidth = 0.07; g.beginPath(); g.moveTo(m + 0.15, 0.42); g.quadraticCurveTo(w / 2, 0.02, w - m - 0.15, 0.42); g.moveTo(m + 0.15, 1.78); g.quadraticCurveTo(w / 2, 1.38, w - m - 0.15, 1.78); g.stroke();
    const tc = c.textCanvas(text, { font: f, weight: w8, px: 90, color: ROSE, maxWidth: (w - 2 * m - 0.8) * 90, maxLines: 1 });
    const sc = 1 / 90, tw = tc.w * sc, th = tc.h * sc;
    g.drawImage(tc.canvas, w / 2 - tw / 2, 1.0 - th / 2 - 0.05, tw, th);
  }, { w, h, x, z, layer: 3, ...o });
}
function polaroid(c, img, x, z, o = {}) {   // a photo on a thin wire stand with a heart; the frame rests on the wire
  const w = o.w || 3.0, hh = o.h || 2.3;
  c.cutout((g) => { g.strokeStyle = ROSE; g.lineWidth = 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.6, 3.0); g.lineTo(0.6, 0.9); g.stroke(); heart(g, 0.6, 0.75, 0.42); g.stroke(); g.fillStyle = PEARL; g.fillRect(0.25, 2.9, 0.7, 0.12); }, { w: 1.2, h: 3.0, x, z: z + 0.15, layer: 2 });
  const frame = c.photo(img, { x, z, w, h: hh, frame: WHITE, trim: PEARL, layer: 3, yaw: o.yaw || 0 });
  return { frame, lift: 2.3 };
}
function lantern(c, x, z, o = {}) {   // a fanous: a domed cap with a ring, six glass panes in a fine frame, a stepped base
  return c.cutout((g, w, h) => {
    const cx = w / 2, b = h - 0.05;
    g.fillStyle = PINK; g.beginPath(); g.moveTo(cx - 0.75, b); g.lineTo(cx + 0.75, b); g.lineTo(cx + 0.6, b - 0.3); g.lineTo(cx - 0.6, b - 0.3); g.closePath(); g.fill();   // base
    g.fillStyle = WHITE; g.beginPath(); g.moveTo(cx - 0.62, b - 0.3); g.lineTo(cx + 0.62, b - 0.3); g.lineTo(cx + 0.78, b - 2.5); g.lineTo(cx - 0.78, b - 2.5); g.closePath(); g.fill();   // body
    g.fillStyle = '#ffe7a8'; g.beginPath(); g.moveTo(cx - 0.5, b - 0.45); g.lineTo(cx + 0.5, b - 0.45); g.lineTo(cx + 0.62, b - 2.35); g.lineTo(cx - 0.62, b - 2.35); g.closePath(); g.fill();   // warm glass
    g.fillStyle = '#fff8e2'; ell(g, cx, b - 1.35, 0.2, 0.42);                                                                                               // the flame's glow
    g.strokeStyle = PINK; g.lineWidth = 0.06; for (const k of [-0.31, 0, 0.31]) { g.beginPath(); g.moveTo(cx + k * 0.85, b - 0.45); g.lineTo(cx + k, b - 2.35); g.stroke(); }
    g.beginPath(); g.moveTo(cx - 0.56, b - 1.4); g.lineTo(cx + 0.56, b - 1.4); g.stroke();
    g.fillStyle = PINK; g.fillRect(cx - 0.86, b - 2.62, 1.72, 0.16);                                                                                          // the cap's rim
    g.fillStyle = WHITE; g.beginPath(); g.moveTo(cx - 0.7, b - 2.62); g.quadraticCurveTo(cx - 0.6, b - 3.5, cx, b - 3.75); g.quadraticCurveTo(cx + 0.6, b - 3.5, cx + 0.7, b - 2.62); g.closePath(); g.fill();
    g.strokeStyle = PINK; g.lineWidth = 0.05; for (const k of [-0.35, 0, 0.35]) { g.beginPath(); g.moveTo(cx + k * 1.6, b - 2.65); g.quadraticCurveTo(cx + k * 0.8, b - 3.4, cx, b - 3.72); g.stroke(); }
    g.lineWidth = 0.07; g.beginPath(); g.arc(cx, b - 3.98, 0.2, 0, Math.PI * 2); g.stroke();
  }, { w: 1.9, h: 4.3, x, z, layer: 2, scale: o.scale || 1 });
}
function roses(c, x, z, o = {}) {
  return c.cutout((g, w, h) => {
    g.fillStyle = LEAF; for (let i = 0; i < 9; i++) ell(g, 0.4 + i * (w - 0.8) / 8, h - 0.35 - (i % 3) * 0.25, 0.42, 0.2, (i % 2 ? 0.5 : -0.5));
    const cols = [[ROSE, '#f7b6c8'], [WHITE, '#fde7ee'], [PINK, '#fcd9e3'], [BLUSH, '#fff0f4']];
    for (let i = 0; i < 6; i++) { const [a, b] = cols[i % 4]; rose(g, 0.5 + i * (w - 1) / 5, h - 0.75 - Math.abs(Math.sin(i * 1.7)) * 0.55, 0.46, a, b); }
  }, { w: o.w || 3.4, h: 1.7, x, z, layer: 2, sway: 0.25 });
}
const petalShape = (col) => (g) => { g.fillStyle = col; g.beginPath(); g.moveTo(0.3, 0.75); g.bezierCurveTo(-0.05, 0.45, 0.05, 0.05, 0.3, 0.02); g.bezierCurveTo(0.55, 0.05, 0.65, 0.45, 0.3, 0.75); g.fill(); };
function air(c, { petals = 18, seed = 1, lanterns = [] } = {}) {
  let s = seed * 9301; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ps = Array.from({ length: petals }, (_, i) => ({ h: c.cutout(petalShape([ROSE, PINK, '#ff8fab', BLUSH][i % 4]), { w: 0.6, h: 0.8, px: 60, layer: 3 }),
    x0: (r() < 0.5 ? -1 : 1) * (5.8 + r() * 8.2), z0: -6 + r() * 8.5,   // the sides only, and clear of the printed lines: petals never cover words
    sp: 0.4 + r() * 0.4, ph: r() * 10, a: 0.6 + r() * 1.4 }));
  c.animate((t) => {
    for (const p of ps) {
      p.h.group.visible = t > 0.3;
      const u = (t * p.sp * 0.11 + p.ph) % 1, y = 9 - u * 9.2;
      const sx = p.x0 + Math.sin(t * p.sp * 2 + p.ph) * p.a;
      c.move(p.h, Math.sign(p.x0) * Math.max(5.4, Math.abs(sx)), p.z0, Math.max(0.05, y));
      p.h.group.rotation.set(Math.sin(t * 1.7 + p.ph) * 0.8, t * 0.9 + p.ph, Math.sin(t * 1.3 + p.ph) * 0.9);
    }
    lanterns.forEach((h, i) => { h.pivot.rotation.z = Math.sin(t * 1.3 + i) * 0.03; });
  });
}

// ---- the pages: white paper with a soft mint and blush garden under each scene ---------------------------------------
const garden = (g) => {
  g.fillStyle = '#f2f8f6'; g.fillRect(-25, -8, 50, 16);
  g.fillStyle = MINT; g.beginPath(); g.ellipse(0, -1.5, 13.5, 5.2, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e3f3ec'; g.beginPath(); g.ellipse(0, -1.8, 10.5, 3.8, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = BLUSH; for (const [hx, hz, hs] of [[-11, 2.6, 0.5], [9, 3.2, 0.42], [-4, 4.2, 0.36], [13, -0.5, 0.4], [3, 3.8, 0.3]]) { heart(g, hx, hz, hs); g.fill(); }
};
const ground = ({ g, W, H, rnd }) => {   // the soft, bright room behind the book: white into powder blue, out-of-focus light
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#c9d8ea'); gr.addColorStop(0.55, '#e9f0f8'); gr.addColorStop(1, '#ffffff');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H * 0.6, r = 80 + rnd() * 260, c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(255,255,255,0.75)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
};

// ---- build -------------------------------------------------------------------------------------------------------------
// the couple's names joined the Arabic way: the «و» sticks to the second name, no space after it («سالم ونورة»)
const couple = `${INVITE.groom.trim()} و${INVITE.bride.trim()}`;
const photos = await Promise.all(INVITE.photos.map((u) => loadImage(u).catch(() => null)));
const figures = INVITE.figures ? await loadImage(INVITE.figures).catch(() => null) : null;
const framed = (c, i, x, z, o = {}) => {   // o: { yaw, w, h }
  if (!photos[i]) { roses(c, x, z); return; }
  const p = polaroid(c, photos[i], x, z, o);
  c.animate(() => { const [hx, hz] = p.frame.home; c.move(p.frame, hx, hz, p.lift); });   // the frame rests on its wire stand
};

const spreads = [
  { // 1 — the couple are the heroes: they stand up under the gate, their names on the ribbon above them
    text: 'دعوة زواج', sub: 'بكل الحب نتشرّف بدعوتكم',
    print: garden,
    scene: (c) => {
      palace(c, -6.6, -6.9); palace(c, 6.6, -6.9);
      gate(c, 0.15, -3.3);
      if (figures) c.figure(figures, { height: 5.8, border: 0.16, x: 0.15, z: -2.6, layer: 2 });
      const rb = ribbon(c, 0.15, -3.5, couple);
      const ls = [lantern(c, -5.2, 0.6), lantern(c, 5.5, 0.6), lantern(c, -10.8, -2.2, { scale: 1.15 }), lantern(c, 11.1, -2.2, { scale: 1.15 })];
      roses(c, -3.0, 2.6); roses(c, 3.2, 2.6); roses(c, -8.4, 2.3); roses(c, 8.7, 2.3);
      c.animate(() => c.move(rb, 0.15, -3.5, 6.8));   // the ribbon rests on top of the gate
      air(c, { seed: 1, lanterns: ls });
    },
  },
  { // 2 — the frames: their photos on wire stands
    text: 'أجمل اللحظات', sub: couple,
    print: garden,
    scene: (c) => {
      palace(c, -6.6, -6.9, 13, 7.0); palace(c, 6.6, -6.9, 13, 7.0);
      framed(c, 0, -8.4, -1.8, { yaw: 0.2, w: 3.2, h: 2.45 }); framed(c, 1, -2.9, -2.7, { yaw: 0.05, w: 3.6, h: 2.75 });
      framed(c, 2, 3.2, -2.7, { yaw: -0.05, w: 3.6, h: 2.75 }); framed(c, 3, 8.7, -1.8, { yaw: -0.2, w: 3.2, h: 2.45 });
      const ls = [lantern(c, -6.4, 1.4), lantern(c, 6.6, 1.4)];
      roses(c, -8.6, 2.4); roses(c, -2.9, 2.2); roses(c, 3.1, 2.2); roses(c, 8.9, 2.4);
      air(c, { seed: 4, petals: 8, lanterns: ls });   // few petals here: they must not cross the photos
    },
  },
  { // 3 — the date and the place
    text: 'موعد الفرح', sub: `${INVITE.place}، ${INVITE.city}`,
    print: garden,
    scene: (c) => {
      palace(c, -6.6, -6.9, 13, 7.0); palace(c, 6.6, -6.9, 13, 7.0);
      gate(c, 0.15, -4.4, 10.4, 9.4);
      c.plaque([{ text: 'موعدنا', size: 1.35 }, { text: INVITE.date, size: 0.7, font: 'body' }, { text: INVITE.time, size: 0.62, font: 'body' }, { text: INVITE.place, size: 1.15 }, { text: INVITE.city, size: 0.62, font: 'body' }],
        { x: 0.15, z: -3.0, w: 8.6, h: 8.0, layer: 2, color: WHITE, trim: PINK, ink: ROSE });
      const ls = [lantern(c, -6.4, 0.6), lantern(c, 6.7, 0.6), lantern(c, -11, -2.4, { scale: 1.15 }), lantern(c, 11.3, -2.4, { scale: 1.15 })];
      roses(c, -2.4, 2.8); roses(c, 2.7, 2.8); roses(c, -9, 2.4); roses(c, 9.3, 2.4);
      air(c, { seed: 2, lanterns: ls });
    },
  },
  { // 4 — «بانتظاركم»: the couple again
    text: 'بانتظاركم', sub: 'حيّاكم الله، حضوركم يكمّل فرحتنا',
    print: garden,
    scene: (c) => {
      palace(c, -6.6, -6.9); palace(c, 6.6, -6.9);
      gate(c, 0.15, -3.4);
      if (figures) c.figure(figures, { height: 5.6, border: 0.16, x: 0.15, z: -2.7, layer: 2 });
      const rb = ribbon(c, 0.15, -3.6, 'بانتظاركم', { w: 9 });
      const ls = [lantern(c, -4.8, 0.6), lantern(c, 5.1, 0.6), lantern(c, -10.6, -2.2, { scale: 1.2 }), lantern(c, 10.9, -2.2, { scale: 1.2 })];
      roses(c, -2.9, 2.6); roses(c, 3.2, 2.6); roses(c, -8.2, 2.4); roses(c, 8.5, 2.4);
      c.animate(() => c.move(rb, 0.15, -3.6, 6.6));
      air(c, { seed: 3, petals: 26, lanterns: ls });
    },
  },
];

const book = await createBook({
  spreads,
  fonts: { title: q.get('font') || 'arefruqaa', body: 'elmessiri' },
  page: { w: 15, d: 16 },
  palette: { cover: '#f4f1f3', coverDark: '#ece6ea', page: '#ffffff', pageEdge: '#f6f4f1', text: ROSE, sub: '#7d6a76' },
  bookLook: { block: 1.3, cover: 0.25 },
  box: { color: '#fbf8f8', trim: PINK, title: 'دعوة زواج', subtitle: couple, tray: false },
  desk: false, ground,
  camera: { pitch: 22, wide: 2.75, close: 2.05, orbit: 0.07, lookY: 3.6, lookZ: -2.2, closePitch: 3, focusY: 3.2, focusZ: -2.8 },
  harness: {
    stock: '#ffffff', ground: '#eef3f9',
    light: { key: '#ffffff', keyIntensity: 2.7, fill: '#eef3ff', fillIntensity: 1.35, sky: '#ffffff', ground: '#e4eaf3', skyIntensity: 0.9, leak: '#b7c4dc' },
    paperTex: { fibres: 0.15, mottle: 0.012, normalStrength: 0.5 },
    lens: { focusBand: 0.34, ramp: 0.4, maxBlur: 18, exposure: 1.16, saturation: 1.08, greenDesat: 0, contrast: 1.07, tint: [0.96, 0.995, 1.05], shadowTint: '#a9b9d2', shadowLift: 0.16, ao: 0.35, aoTint: '#9fb0c8', haze: '#f3f6fb', hazeStart: 18, hazeEnd: 55, hazeAmount: 0.55, vignette: 0, grain: 0.003, chroma: 0.2 },
  },
  timing: { hold: 7.5 },
  sound: false,   // silent: the user may add their own audio file after the video
});
book.start();
