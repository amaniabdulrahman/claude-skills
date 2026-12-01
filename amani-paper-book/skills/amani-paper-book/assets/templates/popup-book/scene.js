// amani-paper-book / templates / popup-book / scene.js: a WORKED EXAMPLE book: «رحلة أرنوب» (a kids' story, 3-6).
// Six spreads, six places, six lead colours (morning yellow, rose pink, river turquoise, field green, sunset orange,
// night blue), a big rabbit with a face that changes (happy, surprised, sleepy), and small things always moving.
// Replace this file for every new book: your spreads, your fonts, YOUR pieces. Keep book.js and the harness.
import { createBook, ease, hop, loadImage } from './book.js';


// ---- outline helpers (cards stand on a flat base at y = 0) ---------------------------------------------------------
const chaikin = (pts, n = 2) => {
  for (let k = 0; k < n; k++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    pts = out;
  }
  return pts.map(([x, y]) => [x, Math.max(0, y)]);
};
/** a scalloped disc on a stalk (flowers, round trees, suns, lollipops) */
const lolly = ({ r = 1, cy = 2, lobes = 10, depth = 0.12, stalk = 0.22 } = {}) => [[-stalk, 0], [stalk, 0], ...Array.from({ length: 96 }, (_, i) => {
  const a = 0.18 + (i / 95) * (Math.PI * 2 - 0.36), rr = r * (1 + depth * Math.cos(a * lobes));
  return [-Math.sin(a) * rr, cy - Math.cos(a) * rr];
}).reverse()];
/** a flat-bottomed shape with n round bumps on top (clouds, bushes, hedges) */
const bumps = (w, h, n, seed = 1) => {   // the top of n overlapping round puffs
  const puffs = Array.from({ length: n }, (_, i) => { const cx = -w / 2 + w * (i + 0.5) / n, r = (w / n) * (0.62 + 0.18 * Math.sin(seed * 3 + i * 2.1)); return [cx, r]; });
  const top = (x) => Math.max(h * 0.35, ...puffs.map(([cx, r]) => (Math.abs(x - cx) < r ? h * 0.35 + Math.sqrt(r * r - (x - cx) ** 2) * (h * 0.65) / r : 0)));
  const pts = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i <= 80; i++) { const x = w / 2 - (w * i) / 80; pts.push([x, top(x)]); }
  return pts;
};
const hills = (w, h, waves = 2.5, ph = 0) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 61 }, (_, i) => {
  const u = 1 - i / 60; return [-w / 2 + w * u, h * (0.62 + 0.38 * Math.sin(u * Math.PI * waves + ph))];
})];
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
const line = (g, w, fn) => { g.strokeStyle = g.fillStyle; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); fn(); g.stroke(); };

// ---- the pieces of this story --------------------------------------------------------------------------------------
// the rabbit is a drawing from the character library (assets/characters), never drawn in code
const RABBIT_IMG = await loadImage('../../characters/rabbit.png');
const rabbit = (c, o = {}) => c.figure(RABBIT_IMG, { height: 8.2, border: 0.14, layer: 3, ...o });
const flower = (c, x, z, petal, o = {}) => c.popup(lolly({ r: 0.75, cy: 2.2, lobes: 6, depth: 0.28, stalk: 0.12 }), (P) => {
  P.fill('#4caf50');
  P.layer((g) => { ell(g, 0.45, 1.1, 0.45, 0.18, 0.6); }, '#6fd36f', { depth: 0.5 });
  P.layer((g) => { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ell(g, Math.cos(a) * 0.48, 2.2 + Math.sin(a) * 0.48, 0.42, 0.3, a); } }, petal, { depth: 0.8 });
  P.layer((g) => { ell(g, 0, 2.2, 0.28, 0.28); }, '#ffd23f', { depth: 0.6 });
}, { x, z, layer: 2, sway: 0.9, scale: 1.35, ...o });
const tree = (c, x, z, leaf, accent, o = {}) => c.popup(lolly({ r: 2, cy: 3.6, lobes: 8, depth: 0.1, stalk: 0.45 }), (P) => {
  P.fill(leaf);
  P.layer((g) => { g.fillRect(-0.45, 0, 0.9, 2.2); }, '#9a5b34', { depth: 0.8 });
  P.layer((g) => { for (const [a, b, r] of [[-0.8, 4.2, 0.6], [0.9, 3.9, 0.55], [0.1, 2.8, 0.5], [-1.1, 3.0, 0.4], [0.6, 4.9, 0.4]]) ell(g, a, b, r, r * 0.85); }, accent, { depth: 0.9 });
  P.layer((g) => { for (const [a, b] of [[-0.3, 4.6], [1.2, 3.1], [-1.4, 3.8], [0.4, 3.4]]) ell(g, a, b, 0.17, 0.17); }, '#ff5a5f', { depth: 0.4 });
}, { x, z, layer: 1, sway: 0.5, cross: true, ...o });
const mushroom = (c, x, z, cap, o = {}) => c.popup(chaikin([[-0.3, 0], [0.3, 0], [0.3, 0.8], [1.1, 0.85], [0.95, 1.5], [0.4, 1.85], [-0.4, 1.85], [-0.95, 1.5], [-1.1, 0.85], [-0.3, 0.8]], 2), (P) => {
  P.fill('#fff3e0');
  P.layer((g) => { g.beginPath(); g.moveTo(-1.1, 0.85); g.quadraticCurveTo(0, 2.5, 1.1, 0.85); g.closePath(); g.fill(); }, cap, { depth: 1 });
  P.layer((g) => { for (const [a, b, r] of [[-0.45, 1.25, 0.16], [0.35, 1.45, 0.13], [0.7, 1.05, 0.11], [-0.1, 1.6, 0.1]]) ell(g, a, b, r, r); }, '#ffffff', { depth: 0.4 });
}, { x, z, layer: 2, ...o });
const butterfly = (c, x, z, col, o = {}) => c.popup(chaikin([[-0.08, 0], [0.08, 0], [0.7, 0.5], [0.85, 1.3], [0.35, 1.6], [0, 1.0], [-0.35, 1.6], [-0.85, 1.3], [-0.7, 0.5]], 2), (P) => {   // a pair of petals on the air
  P.fill(col);
  P.layer((g) => { ell(g, 0.42, 1.05, 0.16, 0.32, 0.4); ell(g, -0.42, 1.05, 0.16, 0.32, -0.4); }, '#ffffff', { depth: 0.3, alpha: 0.7 });
}, { x, z, layer: 3, scale: 0.8, ...o });
const cloud = (c, x, z, o = {}) => c.popup(bumps(4.2, 1.7, 3, x), (P) => {
  P.fill('#ffffff');
  P.layer((g) => { ell(g, -0.6, 0.7, 1.3, 0.35); }, '#e3f2ff', { depth: 0.4 });
}, { x, z, layer: 0, ...o });
const rainbow = (c, x, z, o = {}) => {
  const R = 5, r = 3.4, arc = (rad, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * rad, Math.sin(a) * rad]; });
  return c.popup([...arc(R, 0, Math.PI), ...arc(r, Math.PI, 0)].map(([a, b]) => [a, Math.max(0, b)]), (P) => {
    const cols = ['#ff4d4d', '#ff9f1c', '#ffe14d', '#5cd65c', '#33bbff', '#9b6cff'];
    cols.forEach((col, i) => P.layer((g) => { const ro = R - i * (R - r) / 6, ri = ro - (R - r) / 6; g.beginPath(); g.arc(0, 0, ro, 0, Math.PI); g.arc(0, 0, ri, Math.PI, 0, true); g.closePath(); g.fill(); }, col, { depth: 0.5 }));
  }, { x, z, layer: 0, ...o });
};
const backdrop = (c, x, z, cols, o = {}) => c.popup(hills(c.W - 0.6, 4.4, 2.2, x * 0.3), (P) => {
  P.fill(cols[0]);
  P.layer((g) => { g.beginPath(); g.moveTo(-6, 0); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(-5.8 + 11.6 * u, 2.6 + Math.sin(u * 7 + x) * 0.5); } g.lineTo(6, 0); g.closePath(); g.fill(); }, cols[1], { depth: 0.9 });
  P.layer((g) => { g.beginPath(); g.moveTo(-6, 0); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(-5.8 + 11.6 * u, 1.3 + Math.sin(u * 9 + x * 2) * 0.35); } g.lineTo(6, 0); g.closePath(); g.fill(); }, cols[2], { depth: 0.9 });
  P.layer((g) => { for (let i = 0; i < 16; i++) ell(g, -5.2 + i * 0.7, 0.5 + (i % 3) * 0.25, 0.13, 0.13); }, cols[3] || '#ffffff', { depth: 0.4 });
}, { x, z, layer: 0, ...o });
const house = (c, x, z, wall, roof, o = {}) => c.popup([[-2.2, 0], [2.2, 0], [2.2, 3.1], [2.7, 3.1], [0, 5.7], [-2.7, 3.1], [-2.2, 3.1]], (P) => {
  P.fill(wall);
  P.layer((g) => { g.beginPath(); g.moveTo(-2.7, 3.1); g.lineTo(0, 5.7); g.lineTo(2.7, 3.1); g.closePath(); g.fill(); }, roof, { depth: 1 });
  P.layer((g) => { for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-2 + i * 1, 3.25, 0.5, Math.PI, 0); g.fill(); } }, '#ffffff', { depth: 0.4 });
  P.layer((g) => { g.beginPath(); g.arc(0, 0.9, 0.85, Math.PI, 0); g.lineTo(0.85, 0); g.lineTo(-0.85, 0); g.closePath(); g.fill(); }, '#8b5a3c', { depth: 0.8 });
  P.layer((g) => { ell(g, 1.45, 2.1, 0.45, 0.45); ell(g, -1.45, 2.1, 0.45, 0.45); }, o.window || '#7fd8ff', { depth: 0.6 });
  P.layer((g) => { for (const s of [1, -1]) { g.fillRect(s * 1.45 - 0.05, 1.65, 0.1, 0.9); g.fillRect(s * 1.45 - 0.45, 2.05, 0.9, 0.1); } }, '#ffffff', { depth: 0.3 });
}, { x, z, layer: 1, ...o });
const sun = (c, x, z, o = {}) => c.popup(lolly({ r: 1.5, cy: 1.8, lobes: 12, depth: 0.16, stalk: 0.2 }), (P) => {
  P.fill('#ffb703');
  P.layer((g) => { ell(g, 0, 1.8, 1.08, 1.08); }, '#ffe14d', { depth: 1 });
  P.layer((g) => { ell(g, -0.38, 1.98, 0.11, 0.14); ell(g, 0.38, 1.98, 0.11, 0.14); line(g, 0.09, () => g.arc(0, 1.95, 0.38, Math.PI * 1.15, Math.PI * 1.85)); }, '#6b3a10', { depth: 0.3 });
  P.layer((g) => { ell(g, -0.7, 1.6, 0.18, 0.12); ell(g, 0.7, 1.6, 0.18, 0.12); }, '#ff8fa3', { depth: 0.2 });
}, { x, z, layer: 0, ...o });
const carrot = (c, x, z, o = {}) => c.popup(chaikin([[-0.25, 0], [0.25, 0], [1.05, 3.2], [1.6, 3.6], [1.1, 4.4], [0.4, 3.9], [0, 4.9], [-0.4, 3.9], [-1.1, 4.4], [-1.6, 3.6], [-1.05, 3.2]], 1), (P) => {
  P.fill('#ff7f11');
  P.layer((g) => { g.beginPath(); g.moveTo(-1.6, 3.6); g.lineTo(-1.1, 4.4); g.lineTo(-0.4, 3.9); g.lineTo(0, 4.9); g.lineTo(0.4, 3.9); g.lineTo(1.1, 4.4); g.lineTo(1.6, 3.6); g.lineTo(0, 3.2); g.closePath(); g.fill(); }, '#43c443', { depth: 0.9 });
  P.layer((g) => { for (const y of [0.9, 1.6, 2.3]) g.fillRect(-0.45 + y * 0.12, y, 0.55, 0.1); }, '#d35400', { depth: 0.4 });
  P.layer((g) => { ell(g, 0.35, 2.2, 0.12, 0.5, 0.2); }, '#ffb066', { depth: 0.3 });
}, { x, z, layer: 2, scale: 1.15, ...o });
const bridge = (c, x, z, o = {}) => {
  const top = (u) => 1.6 + 0.7 * Math.cos(u * Math.PI / 2);   // u -1..1
  const pts = [[-3.4, 0], [-2.1, 0], ...Array.from({ length: 21 }, (_, i) => { const a = Math.PI - i * Math.PI / 20; return [Math.cos(a) * 2.1, Math.sin(a) * 1.25]; }), [2.1, 0], [3.4, 0],
    ...Array.from({ length: 31 }, (_, i) => { const u = 1 - i / 15; return [3.4 * u, top(u)]; })];
  return c.popup(pts, (P) => {
    P.fill('#c97b4a');
    P.layer((g) => { for (let i = -3; i <= 3; i++) g.fillRect(i * 0.95 - 0.06, 0, 0.12, 3); }, '#a85d33', { depth: 0.4 });
    P.layer((g) => { g.beginPath(); for (let i = 0; i <= 30; i++) { const u = -1 + i / 15; g.lineTo(3.4 * u, top(u) - 0.05); } for (let i = 30; i >= 0; i--) { const u = -1 + i / 15; g.lineTo(3.4 * u, top(u) - 0.4); } g.closePath(); g.fill(); }, '#ffd166', { depth: 0.7 });
  }, { x, z, layer: 2, ...o });
};
const fish = (c, x, z, col, o = {}) => c.popup(chaikin([[-0.25, 0], [0.25, 0], [0.45, 0.6], [0.3, 1.3], [0, 1.9], [-0.3, 1.3], [-0.45, 0.6]], 2), (P) => {   // a splash of water drops (not a fish)
  P.fill('#7fdcf0');
  P.layer((g) => { ell(g, 0, 0.7, 0.28, 0.4); ell(g, 0.35, 1.5, 0.12, 0.16); ell(g, -0.32, 1.35, 0.1, 0.14); }, '#ffffff', { depth: 0.4, alpha: 0.8 });
}, { x, z, layer: 3, scale: 1.1, ...o });
const bird = (c, x, z, col, o = {}) => c.popup(chaikin([[-0.08, 0], [0.08, 0], [0.6, 0.5], [0.7, 1.2], [0, 1.9], [-0.7, 1.2], [-0.6, 0.5]], 2), (P) => {   // a drifting leaf (not a bird)
  P.fill('#7ed957'); P.layer((g) => { g.fillRect(-0.04, 0.1, 0.08, 1.6); }, '#4cb944', { depth: 0.3 });
}, { x, z, layer: 3, scale: 0.6, ...o });
const star = (c, x, z, o = {}) => c.popup(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, 1 + Math.sin(a) * r]; }).map(([a, b]) => [a, Math.max(0, b)]).concat([]), (P) => {
  P.fill('#ffe14d'); P.layer((g) => { ell(g, -0.15, 1.15, 0.22, 0.22); }, '#fff6b0', { depth: 0.3 });
}, { x, z, layer: 0, scale: 0.6, ...o });
const moon = (c, x, z, o = {}) => c.popup(lolly({ r: 1.6, cy: 1.9, lobes: 1, depth: 0, stalk: 0.2 }), (P) => {
  P.fill('#fff3b0');
  P.layer((g) => { ell(g, 0.5, 2.4, 0.35, 0.35); ell(g, -0.6, 1.4, 0.25, 0.25); ell(g, 0.2, 1.2, 0.18, 0.18); }, '#f1dc7c', { depth: 0.3 });
  P.layer((g) => { for (const s of [1, -1]) line(g, 0.09, () => g.arc(s * 0.5, 2.05, 0.22, Math.PI * 1.1, Math.PI * 1.9)); line(g, 0.08, () => g.arc(0, 1.8, 0.3, Math.PI * 1.2, Math.PI * 1.8)); }, '#7a5a10', { depth: 0.2 });
}, { x, z, layer: 0, ...o });

// ---- motion helpers -------------------------------------------------------------------------------------------------
const flutter = (c, h, t, { x0, z0, y0 = 2, rx = 3, rz = 1.2, sp = 0.7, ph = 0 }) => {
  const a = t * sp + ph;
  c.move(h, x0 + Math.sin(a) * rx, z0 + Math.sin(a * 1.7) * rz, y0 + Math.sin(a * 2.3) * 0.5 + 0.4);
  h.pivot.scale.x = 0.35 + 0.65 * Math.abs(Math.cos(t * 9 + ph));
  c.flip(h, Math.cos(a) >= 0 ? 1 : -1);
};
const drift = (c, h, t, { x0, z0, y = 4, sp = 0.35, span = 3, ph = 0 }) => c.move(h, x0 + Math.sin(t * sp + ph) * span, z0, y);
/** moves from stop i to stop i + 1. hgt[i] > 0 is a HOP cued on its word: the narrator says it FIRST («هوب») and
 *  the rabbit answers: it crouches on the word and takes off `lag` s after the word's onset (call, then response;
 *  a jump that starts before the word reads as early). hgt 0 is a walk (a small sway, no jump).
 *  Two words close together need short hops (dur <= the gap between them minus lag), so it lands in between.
 *  stops: [[x, z, y?], ...]; dur: seconds per move (or one per move) */
const hops = (c, h, t, stops, at, { dur = 0.4, hgt = 1.0, face = null, lag = 0.1 } = {}) => {
  const D = (i) => (Array.isArray(dur) ? dur[i] : dur), Hh = (i) => (Array.isArray(hgt) ? hgt[i] : hgt);
  const start = (i) => at[i] + (Hh(i) > 0 ? lag : 0);
  let i = 0; while (i < at.length && t >= start(i) + D(i)) i++;
  const [x0, z0, y0 = 0] = stops[Math.min(i, stops.length - 1)];
  h.pivot.rotation.z = 0;
  if (i < at.length && t > start(i)) {
    const u = (t - start(i)) / D(i), [x1, z1, y1 = 0] = stops[i + 1], e = ease(u), jump = Hh(i);
    c.move(h, x0 + (x1 - x0) * e, z0 + (z1 - z0) * e, y0 + (y1 - y0) * e + Math.sin(Math.PI * u) * jump);
    h.pivot.scale.y = jump > 0 ? 1 + 0.1 * Math.sin(Math.PI * u) : 1;
    if (!jump) h.pivot.rotation.z = Math.sin(u * Math.PI * 4) * 0.05;   // a walk: a little side-to-side
    c.flip(h, face ?? (x1 >= x0 ? 1 : -1));
  } else {
    c.move(h, x0, z0, y0);
    const crouch = i < at.length && Hh(i) > 0 ? Math.max(0, 1 - (start(i) - t) / 0.12) : 0;   // gathering on the word, just before the hop
    h.pivot.scale.y = 1 - 0.12 * crouch * (t < start(i) ? 1 : 0);
    if (face !== null) c.flip(h, face);
  }
};
/** show exactly one of several faces of the same character (they move together) */
const pulse = (h, t, at, k = 0.18) => { const u = (t - at) / 0.6; const s = u > 0 && u < 1 ? 1 + k * Math.sin(Math.PI * u) : 1; h.pivot.scale.set(s, s, 1); };

// ---- the story: six places, six colours -----------------------------------------------------------------------------
const wash = (g, colA, colB, x0 = -25, x1 = 25) => { const gr = g.createLinearGradient(0, -8, 0, 8); gr.addColorStop(0, colA); gr.addColorStop(1, colB); g.fillStyle = gr; g.fillRect(x0, -8, x1 - x0, 16); };
const dots = (g, cols, n, seed, z0 = -6, z1 = 4) => { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; ell(g, -24 + r() * 48, z0 + r() * (z1 - z0), 0.18, 0.18); } };

// when each line of the story is told (seconds into the spread's telling): every action is cued on its words with
// c.say(seconds). The video is silent; if the user adds their own narration afterwards, these times are where it speaks.
const SAY = [
  { morning: 0, sun: 1.77, out: 3.49, hop1: 5.76, hop2: 6.19 },                     // صباح الخير | طلعت الشمس | وطلع أرنوب من بيته | هوب، | هوب!
  { arrive: 0, red: 2.61, yellow: 3.73, wings: 4.94 },                                // وصل أرنوب لحديقة الورد | ورد أحمر | وورد أصفر | والبتلات تطير حوله
  { river: 0.07, bridge: 1.32, hop1: 2.63, hop2: 3.07, look: 4.7, fish1: 5.52, fish2: 7.12 }, // نهر أزرق | جسر صغير | هوب، | هوب! عبر | وشوفوا | السمك يقفز
  { wow: 0.09, big: 1.11, pull: 2.99, bite1: 5.38, bite2: 6.22, yum: 7.09 },        // واااو! | جزرة كبيرة! | سحبها... | وقرمش، | قرمش! | يمّي!
  { sky: 0, sunset: 2.39, home: 4.91 },                                               // صارت السماء برتقالية | والشمس تنزل | ورجع أرنوب لبيته
  { moon: 0, stars: 1.46, night: 3.25, all: 5.34 },                                  // طلع القمر | والنجوم تلمع | تصبح على خير يا أرنوب | وتصبحون على خير
];

const spreads = [
  { // 1 — morning, warm yellow
    text: 'صباح الخير يا أرنوب!', sub: 'طلعت الشمس، وطلع أرنوب من بيته',
    print: (g) => { wash(g, '#fff3a8', '#ffe066'); g.fillStyle = '#b8f28a'; g.beginPath(); g.ellipse(0, 3.5, 26, 5, 0, 0, Math.PI * 2); g.fill(); dots(g, ['#ff7eb6', '#ffffff', '#ff9f1c'], 70, 11, 0, 5); },
    scene: (c) => {
      const S = SAY[0], at = (k) => c.say(S[k]);
      backdrop(c, -8.2, -6.6, ['#ffd23f', '#ffb703', '#9be15d', '#ffffff']); backdrop(c, 8.2, -6.6, ['#ffd23f', '#ffb703', '#9be15d', '#ffffff']);
      const s = sun(c, 3.5, -7.2, { scale: 1.25 });
      const cl = [cloud(c, -8, -7.4), cloud(c, 9.5, -7.6, { scale: 0.8 })];
      house(c, 6.5, -3.2, '#ffcf99', '#ff6b6b');
      tree(c, -8.5, -3.6, '#7ed957', '#4cb944'); tree(c, 12, -4.4, '#9be15d', '#5cc75c', { scale: 0.85 });
      ['#ff5d8f', '#ffd23f', '#b388ff', '#ff9f1c', '#ff5d8f'].forEach((p, i) => flower(c, -13 + i * 2.6 + (i > 2 ? 8 : 0), -0.2 + (i % 2) * 0.9, p));
      mushroom(c, -3.5, 0.2, '#ff4d6d'); mushroom(c, 11, 0.6, '#9b6cff', { scale: 0.8 });
      const b1 = butterfly(c, -4, -1, '#ff7eb6'), b2 = butterfly(c, 2, -2, '#4cc9f0');
      const r = rabbit(c, { x: 6.5, z: -1.2 });
      // «وطلع أرنوب من بيته»: he walks out of the door (no jumping yet); «هوب، هوب!»: two big hops, their tops on the words
      const steps = [at('out') + 0.1, at('out') + 1.0, at('hop1'), at('hop2')];
      c.animate((t) => {
        c.move(s, 3.5, -7.2, -3.2 + 6.2 * ease((t - at('sun')) / 1.8));            // «طلعت الشمس»: the sun comes up
        cl.forEach((h, i) => drift(c, h, t, { x0: i ? 9.5 : -8, z0: i ? -7.6 : -7.4, y: 3.8 + i * 0.6, ph: i * 2 }));
        flutter(c, b1, t, { x0: -5, z0: -0.5, ph: 0 }); flutter(c, b2, t, { x0: 1.5, z0: -1.5, ph: 2, sp: 0.9 });
        hops(c, r, t, [[6.5, -1.2], [5.6, 0.3], [4.6, 1.4], [1.6, 2.0], [-1.8, 2.2]], steps, { hgt: [0, 0, 1.8, 1.8], dur: [0.8, 0.8, 0.36, 0.36] });
      });
    },
  },
  { // 2 — the rose garden, pink
    text: 'أرنوب في حديقة الورد', sub: 'ورد أحمر وأصفر، وبتلات تطير',
    print: (g) => { wash(g, '#ffd1e8', '#ff9ccf'); g.fillStyle = '#fff0f7'; for (let i = 0; i < 14; i++) ell(g, 20 - i * 3, 1.5 + Math.sin(i) * 1.2, 1.1, 0.6); dots(g, ['#ffffff', '#ff4d8d', '#ffd23f'], 90, 23, -5, 5); },
    scene: (c) => {
      const S = SAY[1], at = (k) => c.say(S[k]);
      backdrop(c, -8.2, -6.6, ['#ff8fc7', '#ff5d8f', '#7ed957', '#ffe14d']); backdrop(c, 8.2, -6.6, ['#ff8fc7', '#ff5d8f', '#7ed957', '#ffe14d']);
      rainbow(c, 0.6, -5.6, { scale: 0.95 });
      const cl = [cloud(c, -9, -7.6), cloud(c, 10, -7.4, { scale: 0.85 })];
      const roses = ['#ff1f5a', '#ffd23f', '#ff5d8f', '#ff7a00', '#c77dff', '#ff1f5a', '#ffd23f', '#ff1f5a', '#ffd23f', '#c77dff'];
      const fl = roses.map((p, i) => [p, flower(c, -15 + i * 3.3, -3 + (i % 3) * 1.3, p, { scale: 1.1 + (i % 2) * 0.2 })]);
      const bs = [butterfly(c, -6, -2, '#ffd23f'), butterfly(c, 4, -2, '#7b2ff7'), butterfly(c, 11, -1, '#4cc9f0')];
      const r = rabbit(c, { x: 13, z: 1.5 });
      const steps = [at('arrive') + 0.15, at('arrive') + 0.75, at('arrive') + 1.35];
      const stops = [[13, 1.5], [9.5, 1.6], [6, 1.7], [3, 1.8]];
      c.animate((t) => {
        cl.forEach((h, i) => drift(c, h, t, { x0: i ? 10 : -9, z0: i ? -7.4 : -7.6, y: 4 + i * 0.5, ph: i * 2.5 }));
        hops(c, r, t, stops, steps, { hgt: 1.1 });                                     // «وصل أرنوب لحديقة الورد»
        fl.forEach(([p, h], i) => {                                                     // «ورد أحمر» then «وورد أصفر»: those flowers bounce
          const cue = p === '#ff1f5a' ? at('red') : p === '#ffd23f' ? at('yellow') : -9;
          pulse(h, t, cue + (i % 3) * 0.08, 0.25);
        });
        const k = ease((t - at('wings')) / 1.2);                                        // «والفراشات تطير حوله»: they gather round him
        bs.forEach((h, i) => flutter(c, h, t, { x0: [-6, 3, 11][i] * (1 - k) + 3 * k, z0: (-1.2 + i * 0.4) * (1 - k) + 1.2 * k, ph: i * 2.1, sp: 0.8 + i * 0.15, y0: 2.2 + k * 1.5 + i * 0.4, rx: 3 - k * 1.2 }));
      });
    },
  },
  { // 3 — the river and the bridge, turquoise
    text: 'جسر فوق النهر', sub: 'هوب هوب! أرنوب يعبر الجسر',
    print: (g) => { wash(g, '#c8fff4', '#8ff0e0'); g.fillStyle = '#2ec4b6'; g.beginPath(); g.moveTo(-8, -8); g.bezierCurveTo(-2, -3, -8, 2, -3, 8); g.lineTo(3, 8); g.bezierCurveTo(-2, 2, 4, -3, -1, -8); g.closePath(); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.12; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-3 + Math.sin(i) * 1.5, -6 + i * 1.6, 0.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } },
    scene: (c) => {
      const S = SAY[2], at = (k) => c.say(S[k]);
      backdrop(c, -8.2, -6.6, ['#7fdbff', '#33bbff', '#7ed957', '#ffffff']); backdrop(c, 8.2, -6.6, ['#7fdbff', '#33bbff', '#7ed957', '#ffffff']);
      const cl = [cloud(c, -10, -7.6), cloud(c, 8, -7.5)];
      const br = bridge(c, -2.3, -0.6, { scale: 1.2 });
      tree(c, -14, -3.5, '#5cd65c', '#2fb36b'); tree(c, 12.5, -3.8, '#7ed957', '#43c443');
      flower(c, 8, 0.5, '#ff5d8f'); flower(c, 10, -0.3, '#ffd23f'); flower(c, -12, 0.4, '#c77dff'); mushroom(c, 14.5, 0.8, '#ff4d6d');
      const f1 = fish(c, -1.5, 2.6, '#ff9f1c'), f2 = fish(c, -4.2, -3.4, '#ff5d8f');
      const bd = bird(c, 0, -5, '#3a86ff');
      const r = rabbit(c, { x: 5, z: -0.2 });
      // «هوب،» onto the top of the bridge, «هوب!» down the far side, then on along the bank («عبر أرنوب الجسر»)
      const steps = [at('hop1'), at('hop2'), at('hop2') + 0.7];   // «هوب،» up onto the bridge, «هوب!» down the far side, then a walk
      const leap = (h, t, cue, x, z) => {                                               // «السمك يقفز»: a fish leaps on the words
        const u = (t - cue) / 1.1, up = u > 0 && u < 1;
        c.move(h, x + (u - 0.5) * 1.8, z, up ? Math.sin(Math.PI * u) * 2.6 - 0.9 : -1.6);
        h.group.rotation.z = up ? (0.5 - u) * 1.3 : 0;
      };
      c.animate((t) => {
        cl.forEach((h, i) => drift(c, h, t, { x0: i ? 8 : -10, z0: -7.5, y: 4 + i * 0.4, ph: i * 3 }));
        pulse(br, t, at('bridge'), 0.12);                                               // «وفوقه جسر صغير»
        hops(c, r, t, [[5, -0.2], [-2.3, -0.2, 2.5], [-8, -0.2], [-11, 0.6]], steps, { hgt: [1.5, 1.5, 0], dur: [0.36, 0.5, 1.0], face: -1 });
        leap(f1, t, at('fish1'), -1.5, 2.6); leap(f2, t, at('fish2'), -4.2, -3.4);
        c.move(bd, -12 + ((t * 2.6) % 30), -5 + Math.sin(t) * 0.5, 5.2 + Math.sin(t * 2) * 0.4); bd.pivot.scale.y = 0.5 + 0.5 * Math.abs(Math.sin(t * 8));
      });
    },
  },
  { // 4 — the field and the big carrot, light green
    text: 'جزرة كبيرة!', sub: 'سحبها أرنوب... قرمش قرمش!',
    print: (g) => { wash(g, '#dcffb8', '#a8f07a'); g.fillStyle = '#8bd65a'; for (let i = 0; i < 9; i++) g.fillRect(-24, -6 + i * 1.4, 48, 0.45); dots(g, ['#ffffff', '#ffd23f'], 60, 41, -6, 5); },
    scene: (c) => {
      const S = SAY[3], at = (k) => c.say(S[k]);
      backdrop(c, -8.2, -6.6, ['#9be15d', '#43c443', '#ffe14d', '#ff9f1c']); backdrop(c, 8.2, -6.6, ['#9be15d', '#43c443', '#ffe14d', '#ff9f1c']);
      const cl = [cloud(c, -7, -7.5), cloud(c, 11, -7.6, { scale: 0.8 })];
      tree(c, -6, -3.6, '#5cd65c', '#2fb36b', { scale: 1.15 }); tree(c, 13, -4, '#9be15d', '#43c443');
      mushroom(c, -11, -0.6, '#ff4d6d', { scale: 1.2 }); mushroom(c, -13, 0.6, '#ffd23f'); mushroom(c, 8, 1, '#9b6cff');
      [-15.5, -8.5, 10, 15].forEach((x, i) => flower(c, x, -1.6 + (i % 2), ['#ff5d8f', '#ffd23f', '#c77dff', '#ff7a00'][i]));
      const car = carrot(c, -0.8, 0.2);
      const mood = [rabbit(c, { x: 7, z: 0.8 })];
      const bs = [butterfly(c, 4, -2, '#ffd23f'), bird(c, 0, -6, '#ff5d8f')];
      const arrive = [0.5, 1.0];                                                        // he reaches the carrot top before the narrator speaks
      c.animate((t) => {
        cl.forEach((h, i) => drift(c, h, t, { x0: i ? 11 : -7, z0: -7.5, y: 4 + i * 0.5, ph: i }));
        flutter(c, bs[0], t, { x0: 6, z0: -2, ph: 1 });
        c.move(bs[1], 14 - ((t * 2.2) % 30), -6, 5.4 + Math.sin(t * 2) * 0.3); bs[1].pivot.scale.y = 0.5 + 0.5 * Math.abs(Math.sin(t * 8)); c.flip(bs[1], -1);
        // the face follows the words: «واااو!» surprised, «سحبها» happy and pulling, «قرمش» / «يمّي» chewing, delighted
        const wowHop = t > at('wow') && t < at('wow') + 0.4 ? Math.sin(Math.PI * (t - at('wow')) / 0.4) * 0.7 : 0;   // «واااو!» a little jump of surprise
        const tug = t > at('pull') && t < at('pull') + 1.7 ? Math.sin((t - at('pull')) * 18) * 0.06 : 0;
        for (const h of mood) {
          hops(c, h, t, [[7, 0.8], [4.4, 0.6], [2.4, 0.6]], arrive, { hgt: 0.9, face: -1 });
          if (wowHop) c.move(h, 2.4, 0.6, wowHop);
          h.pivot.rotation.z = tug;
          const chew = (t > at('bite1') && t < at('bite1') + 0.5) || (t > at('bite2') && t < at('bite2') + 0.5) ? Math.abs(Math.sin((t - at('bite1')) * 22)) * 0.05 : 0;
          h.pivot.scale.y = 1 - chew;
          if (t > at('yum') && t < at('yum') + 0.45) { const u = (t - at('yum')) / 0.45; c.move(h, 2.4, 0.6, Math.sin(Math.PI * u) * 0.9); }   // «يمّي!» a happy little hop
        }
        // «سحبها»: the carrot shakes, then pops up out of the ground; each «قرمش» takes a bite off it
        const pop = ease((t - (at('pull') + 1.8)) / 0.5);
        c.move(car, -0.8, 0.2, -3.2 + 3.2 * pop + Math.sin(Math.min(1, Math.max(0, pop)) * Math.PI) * 0.7);
        car.group.rotation.z = t > at('pull') && t < at('pull') + 1.8 ? Math.sin(t * 20) * 0.08 : pop >= 1 ? -0.25 : 0;
        const left = t < at('bite1') ? 1 : t < at('bite2') ? 0.72 : 0.45;
        car.pivot.scale.set(1, left, 1);
      });
    },
  },
  { // 5 — sunset, orange
    text: 'السماء صارت برتقالية', sub: 'أرنوب يرجع لبيته فرحان',
    print: (g) => { wash(g, '#ffd08a', '#ff8c42'); g.fillStyle = '#ffe3b3'; for (let i = 0; i < 8; i++) ell(g, -21 + i * 6, -4 + (i % 2), 2.2, 0.5); dots(g, ['#ffffff', '#ff5d8f'], 40, 7, -6, 4); },
    scene: (c) => {
      const S = SAY[4], at = (k) => c.say(S[k]);
      backdrop(c, -8.2, -6.6, ['#ff9f1c', '#ff6b6b', '#c77dff', '#ffe14d']); backdrop(c, 8.2, -6.6, ['#ff9f1c', '#ff6b6b', '#c77dff', '#ffe14d']);
      const s = sun(c, -2, -7.2, { scale: 1.35 });
      const cl = [cloud(c, 6, -7.4), cloud(c, -12, -7.6, { scale: 0.8 })];
      house(c, -9, -3, '#ffcf99', '#ff6b6b', { window: '#ffd23f' });
      tree(c, 5, -4, '#ff9f1c', '#ff6b6b'); tree(c, 13, -3.4, '#ffb703', '#ff7a00', { scale: 0.9 });
      flower(c, -3, 0.2, '#ff5d8f'); flower(c, 1, -0.6, '#ffd23f'); flower(c, 9, 0.4, '#c77dff'); mushroom(c, -14, 0.6, '#ff4d6d');
      const bd = [bird(c, 0, -6, '#6a4c93'), bird(c, 2, -6.4, '#6a4c93')];
      const r = rabbit(c, { x: 12, z: 1 });
      const steps = Array.from({ length: 5 }, (_, i) => at('home') + i * 0.5);           // «ورجع أرنوب لبيته فرحان»
      c.animate((t) => {
        c.move(s, -2, -7.2, 2.6 - 5.6 * ease((t - at('sunset')) / 2.4));                 // «والشمس تنزل شوي شوي»
        cl.forEach((h, i) => drift(c, h, t, { x0: i ? -12 : 6, z0: -7.5, y: 4 + i * 0.5, ph: i }));
        bd.forEach((h, i) => { c.move(h, 16 - ((t * 2 + i * 1.5) % 32), -6 - i * 0.4, 5 + i * 0.6); h.pivot.scale.y = 0.5 + 0.5 * Math.abs(Math.sin(t * 7 + i)); c.flip(h, -1); });
        hops(c, r, t, [[12, 1], [8, 0.8], [4, 0.6], [0, 0.2], [-3.5, -0.3], [-6.5, -0.8]], steps, { hgt: 1.0 });
      });
    },
  },
  { // 6 — night, blue with stars
    text: 'تصبح على خير يا أرنوب', sub: 'نام أرنوب تحت النجوم',
    print: (g) => { wash(g, '#5b7bff', '#2a3ea8'); dots(g, ['#ffffff', '#ffe14d'], 120, 3, -8, 3); },
    scene: (c) => {
      const S = SAY[5], at = (k) => c.say(S[k]);
      backdrop(c, -8.2, -6.6, ['#3a56d4', '#2a3ea8', '#4cc9f0', '#ffe14d']); backdrop(c, 8.2, -6.6, ['#3a56d4', '#2a3ea8', '#4cc9f0', '#ffe14d']);
      const m = moon(c, 6, -7.2, { scale: 1.2 });
      const SP = [[-13, -7], [-7, -7.6], [-1, -7.3], [11, -7.6], [15, -7]];
      const st = SP.map(([x, z]) => star(c, x, z));
      house(c, -6, -3, '#a0c4ff', '#7b2ff7', { window: '#ffd23f' });
      tree(c, 9, -3.8, '#2fb36b', '#4cc9f0'); mushroom(c, 13, 0.4, '#ff4d6d'); flower(c, 3, 0.2, '#ffd23f'); flower(c, -13, 0.6, '#ff5d8f');
      const mood = [rabbit(c, { x: 0, z: 0.6 })];
      c.animate((t) => {
        c.move(m, 6, -7.2, -3.4 + 6.6 * ease((t - at('moon')) / 1.4) + Math.sin(t * 0.6) * 0.2);      // «طلع القمر»
        st.forEach((h, i) => {                                                                          // «والنجوم تلمع»: one by one, then twinkling
          const u = ease((t - at('stars') - i * 0.18) / 0.35), k = u * (0.85 + 0.2 * Math.sin(t * 3 + i * 1.3));
          c.move(h, SP[i][0], SP[i][1], 4.5 + (i % 2) * 1.2); h.pivot.scale.set(Math.max(0.001, k), Math.max(0.001, k), 1);
        });
        // «تصبح على خير يا أرنوب»: he settles down and sways softly, as if falling asleep
        for (const h of mood) { const k = ease((t - at('night')) / 1.5); c.move(h, 0, 0.6, -0.25 * k); h.pivot.rotation.z = k * (0.08 + Math.sin(t * 1.1) * 0.03); }
      });
    },
  },
];

const book = await createBook({
  spreads,
  fonts: { title: 'baloo' },
  page: { w: 16, d: 16 },             // a wide book for a 16:9 frame
  timing: { hold: 10.5 },
  sound: false,
});
book.start();
