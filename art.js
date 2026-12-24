/* Draws every item and customer as SVG. All items share the same parts
   (wheels, spikes, fluff...) so each extra always looks the same. */

const INK = '#1d2326';
const PAINT = {
  red:    { m: '#e0313c', d: '#a81d2f', l: '#ff8d8a' },
  orange: { m: '#ff8f1f', d: '#d0620a', l: '#ffc37a' },
  yellow: { m: '#ffd324', d: '#dba40a', l: '#fff0a0' },
  green:  { m: '#3fae4b', d: '#23783a', l: '#93dc8c' },
  blue:   { m: '#2b8aea', d: '#1a5bb0', l: '#8fc8ff' },
  purple: { m: '#a244cc', d: '#6f2797', l: '#d79bf0' },
};
let uidCount = 0;
const uid = () => 'u' + ++uidCount;

/* ---- shapes ---- */
const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const box = (x, y, w, h, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const shape = d => `<path d="${d}"/>`;
const TRI = 'M50 17 L84 75 Q85 79 80 79 L20 79 Q15 79 16 75 Z';
const lines = (d, w = 3, col = INK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (s, col, w = 3) => `<g fill="${col}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round">${s}</g>`;
const flat = (s, col) => `<g fill="${col}">${s}</g>`;
/* A shape with a darker edge down one side, a thick outline, and things painted on it. */
function solid(s, c, inside = '', shift = '-5 -4') {
  const id = uid();
  return `<clipPath id="${id}">${s}</clipPath><g clip-path="url(#${id})"><g fill="${c.d}">${s}</g><g fill="${c.m}" transform="translate(${shift})">${s}</g>${inside}</g><g fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">${s}</g>`;
}
const turn = (deg, s, x = 50, y = 50) => `<g transform="rotate(${deg} ${x} ${y})">${s}</g>`;

/* ---- extras ---- */
const stripes = (deg = 25, gap = 17, w = 7.5) => { let s = ''; for (let x = -40; x < 150; x += gap) s += `<rect x="${x}" y="-40" width="${w}" height="190"/>`; return turn(deg, flat(s, '#fff')); };
const wheels = (xs, y = 82, r = 8.5) => xs.map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a4247" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * .38}" fill="#eef1f2"/>`).join('');
const spike = (x, y, a, h = 12, w = 5) => { const c = Math.cos(a), s = Math.sin(a); return `M${x - s * w} ${y + c * w} L${x + c * h} ${y + s * h} L${x + s * w} ${y - c * w} Z`; };
const spikesRound = (x, y, r, n = 14, h = 13) => fill(shape(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return spike(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), a, h, 5); }).join('')), '#eef2f4', 2.6);
const spikesLine = (x1, y1, x2, y2, n, h = 13) => { const a = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; return fill(shape(Array.from({ length: n }, (_, i) => { const t = (i + .5) / n; return spike(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, a, h, 4.6); }).join('')), '#eef2f4', 2.6); };
const spring = (x = 50, y1 = 70, y2 = 95, w = 13) => { let d = `M${x - w} ${y1}`; const n = 4; for (let i = 0; i < n; i++) { const a = y1 + (y2 - y1) * (i + .5) / n, b = y1 + (y2 - y1) * (i + 1) / n; d += ` L${x + w} ${a} L${x - w} ${b}`; } d += ` L${x + w} ${y2}`; return lines(d, 7.5) + lines(d, 3, '#dfe6e9'); };
const wing = 'M0 0 C-6 -16 -22 -26 -34 -20 C-31 -15 -31 -12 -33 -9 C-28 -8 -27 -5 -28 -1 C-22 -1 -20 2 -19 6 C-12 8 -5 6 0 0 Z';
const wings = (xl, xr, y, k = 1) => `<g class="flap l" style="transform-origin:${xl}px ${y}px"><g transform="translate(${xl} ${y}) scale(${k})">${fill(shape(wing), '#fff')}</g></g><g class="flap r" style="transform-origin:${xr}px ${y}px"><g transform="translate(${xr} ${y}) scale(${-k} ${k})">${fill(shape(wing), '#fff')}</g></g>`;
const eyes = (x = 50, y = 45, r = 8, gap = 10, brow = '') => [-1, 1].map(s => `<circle cx="${x + s * gap}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + s * gap + 1.5}" cy="${y + 1.5}" r="${r * .45}" fill="${INK}"/>`).join('') + (brow ? lines(`M${x - gap - r} ${y - r - 5} L${x - 3} ${y - r + 1} M${x + gap + r} ${y - r - 5} L${x + 3} ${y - r + 1}`, 4) : '');
/* Cloud-like scallops round any list of corner points. */
function fluffPath(pts, size = 15) {
  const out = [];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / size)); for (let k = 0; k < n; k++) out.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
  let d = `M${out[0][0].toFixed(1)} ${out[0][1].toFixed(1)}`;
  out.forEach((p, i) => { const q = out[(i + 1) % out.length], half = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2; d += ` A${(half * 1.02).toFixed(1)} ${(half * 1.02).toFixed(1)} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; });
  return shape(d + 'Z');
}
const ring = (x, y, r, n = 11) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r]);
const tufts = (c, list) => lines(list.map(([x, y]) => `M${x - 5} ${y - 1} q2.5 5 5 0 q2.5 5 5 0`).join(' '), 2.4, c.d);
/* These float around the item, so they sit outside the white sticker edge. */
const note = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 8 V-9 L9 -12 V5" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/><circle cx="-7.5" cy="8" r="6.4" fill="${INK}"/><circle cx="5.5" cy="5" r="6.4" fill="${INK}"/><path d="M-4 8 V-9 L9 -12 V5" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="-7.5" cy="8" r="4.2" fill="#fff"/><circle cx="5.5" cy="5" r="4.2" fill="#fff"/></g>`;
const notes = (...at) => at.map(([x, y], i) => `<g class="note" style="animation-delay:${-i * .5}s">${note(x, y, i % 2 ? .85 : 1.05)}</g>`).join('');
const stink = (...at) => at.map(([x, y], i) => { const d = `M${x} ${y} q-8 -6 0 -12 t0 -12`; return `<g class="stink" style="animation-delay:${-i * .4}s">${lines(d, 9)}${lines(d, 4.6, '#efe7c8')}</g>`; }).join('') + at.slice(0, 2).map(([x, y], i) => `<g class="fly" style="animation-delay:${-i * .7}s"><ellipse cx="${x + 10}" cy="${y - 13}" rx="5.5" ry="3.2" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${x + 10}" cy="${y - 10}" r="2.8" fill="${INK}"/></g>`).join('');
const glow = (x = 50, y = 50, r = 44) => { const id = uid(); let rays = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); rays += `M${x + c * (r + 1)} ${y + s * (r + 1)} L${x + c * (r + (i % 2 ? 6 : 10))} ${y + s * (r + (i % 2 ? 6 : 10))} `; } return `<g class="glow" style="transform-origin:${x}px ${y}px"><radialGradient id="${id}"><stop offset=".35" stop-color="#fffbd0"/><stop offset=".75" stop-color="#fff3a0" stop-opacity=".65"/><stop offset="1" stop-color="#fff3a0" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r + 10}" fill="url(#${id})"/>${lines(rays, 3.5, '#fffbd0')}</g>`; };

/* ---- the 48 items ----  body = the thing itself, back = glow, front = notes and pongs */
const DRAW = {
  bell: c => ({ body: turn(-10, fill(box(44, 78, 12, 12, 3), '#cdd5d8') + solid(circle(50, 52, 29), c) + fill(circle(50, 52, 8), '#eef1f2') + lines('M34 38 Q40 30 48 29', 4, c.l)), front: notes([13, 24], [89, 26], [90, 62]) }),
  brick: c => ({ body: solid(box(20, 24, 60, 54, 3), c, flat(circle(37, 41, 6.5) + circle(63, 41, 6.5) + circle(37, 62, 6.5) + circle(63, 62, 6.5), c.d)) + lines('M27 31 H46', 3.5, c.l) }),
  toolbox: c => ({ body: lines('M38 32 V20 H62 V32', 9) + lines('M38 32 V20 H62 V32', 3.5, '#cdd5d8') + solid(box(20, 30, 60, 46, 5), c, flat(box(10, 46, 80, 4, 0), c.d)) + fill(box(43, 42, 14, 12, 2), '#eef1f2') + wheels([33, 67], 80, 10) }),
  chilli: c => ({ back: glow(50, 52, 42), body: turn(-14, solid(shape('M12 40 Q14 34 24 34 L74 34 Q88 36 96 52 Q82 66 60 64 L22 64 Q11 62 12 52 Z'), c, lines('M30 43 H62', 5, c.l)) + fill(shape('M12 38 Q2 40 3 49 Q3 60 13 61 Q18 50 12 38 Z'), '#cdd5d8')), front: stink([34, 27], [60, 25]) }),
  tent: c => ({ body: solid(shape(TRI), c, stripes(0, 20, 9)) + fill(shape('M50 50 L62 79 H38 Z'), INK) + lines('M50 17 V6', 3.5) + fill(shape('M50 5 L63 10 L50 15 Z'), '#eef1f2', 2.5) }),
  rocket: c => ({ body: turn(-8, wings(42, 42, 40, .01) + fill(shape(wing), '#fff').replace('<path', '<path transform="translate(54 40) scale(1.1)"') + fill(shape('M10 44 L0 50 L8 53 L-1 59 L10 62 Z'), '#fff') + solid(shape('M12 38 H70 Q90 42 97 53 Q90 64 70 68 H12 Q8 53 12 38 Z'), c, lines('M24 45 H58', 4.5, c.l)) + fill(circle(70, 52, 6.5), '#eef1f2') + fill(shape(wing), '#fff').replace('<path', '<path transform="translate(52 62) scale(1 -1)"')), front: notes([84, 20], [90, 84]) }),
  cushion: c => ({ body: spikesLine(25, 27, 75, 27, 5) + spikesLine(75, 27, 75, 77, 5) + spikesLine(75, 77, 25, 77, 5) + spikesLine(25, 77, 25, 27, 5) + solid(box(24, 26, 52, 52, 8), c) + eyes(50, 50, 8.5, 11, 1) + lines('M41 69 Q50 62 59 69', 3.5) }),
  mine: c => ({ body: spikesRound(50, 51, 28, 12, 16) + solid(circle(50, 51, 28), c, lines('M20 53 Q50 63 80 53', 3.5, c.d)) + lines('M34 39 Q40 31 48 30', 4, c.l) }),
  siren: c => ({ back: glow(50, 50, 42), body: solid(shape('M50 18 L78 70 H22 Z'), c, lines('M46 34 L34 58', 5, c.l)) + fill(box(16, 70, 68, 12, 3), '#5b666c'), front: notes([12, 26], [90, 28]) }),

  hopper: c => ({ body: spring(50, 68, 95) + solid(circle(50, 46, 28), c) + eyes(50, 42, 8, 10) + lines('M40 58 Q50 66 60 58', 3.5) }),
  cone: c => ({ body: fill(box(14, 74, 72, 10, 3), '#5b666c') + solid(shape('M48 10 H52 L80 75 H20 Z'), c, flat(box(0, 30, 100, 10, 0) + box(0, 51, 100, 11, 0), '#fff')) }),
  carrot: c => ({ body: turn(-32, fill(shape('M80 50 q8 -18 14 -14 q-4 8 -8 12 q14 -6 14 1 q-4 6 -14 4 q8 6 4 11 q-8 0 -10 -14Z'), '#cdd5d8', 2.6) + solid(shape('M2 52 Q36 34 74 36 Q84 38 84 50 Q84 63 74 65 Q36 66 2 52 Z'), c, lines('M34 38 v9 M52 66 v-10 M66 36 v10', 3, c.d))) }),
  pumpkin: c => ({ body: fill(shape('M46 26 Q46 12 58 12 L58 18 Q54 19 55 27 Z'), '#7b6a56') + solid(shape('M50 26 C78 18 84 40 82 54 C80 76 62 80 50 78 C38 80 20 76 18 54 C16 40 22 18 50 26 Z'), c, lines('M50 27 V78 M34 28 Q24 52 36 77 M66 28 Q76 52 64 77', 3, c.d)), front: notes([12, 22], [89, 24], [92, 60]) }),
  heater: c => ({ back: glow(50, 50, 46), body: fill(box(26, 76, 10, 9, 2) + box(64, 76, 10, 9, 2), '#5b666c') + solid(box(20, 24, 60, 54, 6), c) + fill(box(28, 32, 44, 32, 3), INK) + lines('M32 40 H68 M32 48 H68 M32 56 H68', 3.8, '#fff3a0') + flat(circle(66, 71, 2.5), INK) }),
  catbox: c => ({ body: solid(fluffPath([[26, 28], [74, 28], [74, 76], [26, 76]], 16), c) + tufts(c, [[34, 32], [66, 32], [34, 68], [50, 72], [66, 68]]) + eyes(50, 47, 8, 11) + fill(shape('M46 58 h8 l-4 5Z'), INK, 1) + lines('M50 63 q-5 5 -9 1 M50 63 q5 5 9 1', 2.6) }),
  doorstop: c => ({ body: solid(shape('M14 73 L82 24 Q86 22 86 28 V73 Z'), c, lines('M46 58 L76 36', 4.5, c.l)) + wheels([34, 72], 78, 10) }),
  pogo: c => ({ body: turn(24, spring(50, 74, 100, 8) + solid(box(43, 4, 14, 72, 5), c, stripes(60, 15, 6.5)) + lines('M31 14 H69', 11) + lines('M31 14 H69', 5, '#cdd5d8') + lines('M34 72 H66', 10) + lines('M34 72 H66', 4, '#cdd5d8')) }),

  cheese: c => ({ body: solid(shape('M12 74 L84 30 V74 Z'), c, flat(circle(42, 67, 6) + circle(68, 52, 7.5) + circle(66, 72, 4.5) + circle(82, 66, 5), c.d)), front: stink([30, 42], [50, 32], [70, 24]) }),
  banana: c => ({ body: solid(shape('M8 34 Q10 28 15 32 Q44 58 90 40 Q97 40 95 46 Q78 74 46 71 Q18 66 8 34 Z'), c, lines('M24 50 Q46 66 78 55', 3.2, c.d)) + fill(shape('M88 40 L95 32 L100 36 L95 47 Z'), '#7b6a56', 2.5) }),
  sunlamp: c => ({ back: glow(50, 50, 44), body: solid(circle(50, 50, 27), c, lines('M34 40 Q40 32 48 31', 4.5, c.l)) + fill(box(46, 74, 8, 14, 2), '#cdd5d8') + fill(box(34, 86, 32, 7, 3), '#5b666c') }),
  sponge: c => ({ body: solid(box(21, 24, 58, 54, 9), c, flat(circle(35, 38, 5) + circle(56, 34, 3.5) + circle(66, 48, 5.5) + circle(44, 54, 4) + circle(33, 66, 5) + circle(58, 67, 5) + circle(70, 68, 2.5), c.d)) }),
  bee: c => ({ body: turn(-12, wings(48, 56, 40, .95) + fill(box(-2, 49, 30, 6, 3), '#7b6a56') + solid(box(22, 37, 70, 28, 14), c, stripes(0, 17, 8)) + lines('M88 40 q4 -9 10 -8 M91 46 q6 -4 11 -1', 3)), front: notes([86, 80], [16, 24]) }),
  chick: c => ({ body: wings(27, 73, 54, .85) + solid(fluffPath(ring(50, 50, 25)), c) + tufts(c, [[38, 62], [50, 67], [62, 62]]) + eyes(50, 44, 7.5, 10) + fill(shape('M44 54 H56 L50 62 Z'), '#5b666c', 2.6) }),
  taxi: c => ({ body: fill(box(40, 14, 20, 12, 3), '#fff') + solid(box(20, 26, 60, 50, 8), c) + fill(box(28, 33, 19, 17, 3) + box(53, 33, 19, 17, 3), '#cfdde2') + fill(box(30, 57, 40, 10, 5), INK) + wheels([33, 67], 80, 10), front: notes([12, 24], [90, 26]) }),
  nails: c => ({ body: spikesLine(24, 40, 76, 40, 6, 24) + spikesLine(74, 44, 74, 78, 3, 14) + spikesLine(26, 78, 26, 44, 3, 14) + solid(box(22, 37, 56, 44, 4), c, lines('M20 52 H80 M20 67 H80', 2.8, c.d)) }),
  nacho: c => ({ body: spring(50, 68, 96) + solid(shape('M50 12 L82 66 Q82 70 78 70 H22 Q18 70 18 66 Z'), c, flat(circle(34, 62, 3) + circle(66, 63, 3) + circle(50, 27, 2.5), c.d)) + eyes(50, 46, 7.5, 9) + lines('M44 60 Q50 65 56 60', 3) }),

  cactus: c => ({ body: turn(12, spikesLine(41, 84, 41, 14, 6, 11) + spikesLine(59, 14, 59, 84, 6, 11) + spikesRound(50, 16, 9, 8, 12) + solid(box(39, 8, 22, 80, 11), c, lines('M50 22 V80', 3, c.d)) + fill(shape('M33 80 H67 L63 98 H37 Z'), '#7b6a56')) }),
  sprout: c => ({ body: solid(circle(50, 56, 28), c, lines('M50 86 Q46 62 26 46 M50 86 Q56 62 76 48 M50 86 V40', 3.2, c.d) + lines('M32 38 Q42 28 56 32', 4, c.l)), front: stink([32, 26], [52, 22], [72, 27]) }),
  frog: c => ({ body: spring(50, 52, 74, 12) + solid(box(22, 14, 56, 42, 12), c) + eyes(50, 28, 8.5, 14) + lines('M34 44 Q50 54 66 44', 3.5) + solid(box(20, 68, 60, 24, 3), c, lines('M20 80 H80', 3, c.d)), front: notes([10, 32], [92, 34]) }),
  melon: c => ({ body: solid(circle(50, 48, 29), c, stripes(12, 16, 6.5)) + wheels([33, 67], 80, 10) }),
  xmas: c => ({ back: glow(50, 50, 45), body: fill(box(44, 78, 12, 12, 2), '#7b6a56') + solid(shape('M50 14 L82 74 Q82 79 77 79 H23 Q18 79 18 74 Z'), c, lines('M38 36 Q50 46 62 36 M28 57 Q50 70 72 57', 3, c.d)) + flat(circle(42, 41, 3.8) + circle(57, 41, 3.8) + circle(36, 62, 3.8) + circle(50, 65, 3.8) + circle(65, 62, 3.8), '#fffbd0') }),
  cater: c => ({ body: solid(shape('M8 52 Q8 38 22 38 Q30 30 38 38 Q46 30 54 38 Q62 30 70 38 Q92 26 96 48 Q98 68 82 68 H18 Q8 68 8 52 Z'), c, lines('M30 38 V68 M46 38 V68 M62 38 V68', 3, c.d)) + eyes(81, 47, 6.5, 7.5) + wheels([20, 42, 64, 84], 73, 7.5) }),
  swamp: c => ({ back: glow(50, 52, 44), body: solid(shape('M22 28 H78 V70 Q78 80 72 80 Q67 80 67 73 Q62 70 60 76 Q57 86 50 84 Q44 82 44 75 Q38 71 35 77 Q30 82 24 78 Q22 76 22 70 Z'), c, flat(circle(36, 44, 5) + circle(60, 40, 3.5) + circle(62, 58, 6) + circle(42, 60, 3.5), c.l)), front: stink([34, 21], [54, 18], [74, 22]) }),

  hedgehog: c => ({ body: spikesRound(50, 47, 27, 13, 15) + solid(circle(50, 47, 27), c, lines('M36 36 Q42 29 50 28', 4, c.l)) + wheels([35, 65], 79, 9.5) }),
  trumpet: c => ({ body: turn(-14, solid(shape('M2 44 H10 V48 H60 Q76 46 90 28 Q96 26 96 32 V74 Q96 80 90 77 Q76 60 60 58 H10 V62 H2 Z'), c) + fill(box(28, 36, 7, 13, 3) + box(40, 36, 7, 13, 3) + box(52, 36, 7, 13, 3), '#eef1f2', 2.6)), front: notes([70, 16], [40, 84], [92, 92]) }),
  radio: c => ({ body: lines('M66 28 L78 8', 3.5) + solid(box(19, 27, 62, 53, 7), c) + fill(circle(40, 57, 13), '#eef1f2') + lines('M33 53 H47 M32 58 H48 M34 63 H46', 2.2) + fill(box(29, 33, 42, 7, 2), '#eef1f2', 2.5) + fill(circle(67, 52, 5) + circle(67, 68, 5), '#eef1f2', 2.5), front: notes([12, 20], [94, 24], [94, 60]) }),
  hat: c => ({ body: solid(fluffPath([[50, 20], [78, 76], [22, 76]], 15), c) + tufts(c, [[50, 40], [42, 56], [58, 56], [34, 70], [50, 70], [66, 70]]) + fill(circle(50, 15, 7), '#fff') }),
  bowling: c => ({ body: solid(circle(50, 51, 31), c, lines('M30 40 Q34 28 46 26', 5, c.l)) + flat(circle(56, 36, 4) + circle(67, 41, 4) + circle(58, 48, 4.5), INK) }),
  suitcase: c => ({ body: wings(24, 76, 50, .9) + lines('M40 32 V21 H60 V32', 9) + lines('M40 32 V21 H60 V32', 3.5, '#cdd5d8') + solid(box(23, 30, 54, 50, 6), c, flat(box(32, 20, 6, 70, 0) + box(62, 20, 6, 70, 0), c.d)) + fill(box(45, 34, 10, 8, 2), '#eef1f2', 2.5) }),
  sock: c => ({ body: turn(-10, solid(shape('M10 34 H70 Q82 34 86 24 Q100 22 100 36 Q98 62 74 63 H10 Z'), c, stripes(0, 18, 8)) + fill(box(3, 31, 11, 35, 4), '#cdd5d8')), front: stink([28, 27], [50, 23], [68, 17]) }),

  disco: c => ({ back: glow(50, 52, 44), body: lines('M50 22 V6', 3.5) + solid(circle(50, 52, 29), c, lines('M20 42 H80 M18 53 H82 M20 64 H80 M50 20 V84 M36 22 Q28 52 36 82 M64 22 Q72 52 64 82', 2.2, c.d) + flat(box(40, 43, 9, 9, 0) + box(52, 54, 10, 9, 0) + box(29, 54, 7, 9, 0) + box(53, 32, 9, 9, 0), c.l)), front: notes([11, 20], [90, 20]) }),
  bat: c => ({ body: wings(34, 66, 52, 1) + solid(shape('M24 24 L36 30 H64 L76 24 L52 86 H48 Z'), c) + eyes(50, 43, 7, 9, 1) + fill(shape('M44 57 l3 6 l3 -6 Z M50 57 l3 6 l3 -6 Z'), '#fff', 1.8) }),
  fluff: c => ({ body: solid(fluffPath(ring(50, 51, 28, 12)), c) + tufts(c, [[34, 66], [50, 72], [66, 66], [36, 32], [62, 31]]) + eyes(50, 47, 9, 12, 1) + lines('M43 63 Q50 58 57 63', 3.2) }),
  mattress: c => ({ body: spring(32, 68, 94, 8) + spring(68, 68, 94, 8) + solid(box(20, 18, 60, 54, 9), c, lines('M20 36 H80 M20 54 H80 M40 18 V72 M60 18 V72', 2.4, c.d)) + flat(circle(40, 36, 3) + circle(60, 36, 3) + circle(40, 54, 3) + circle(60, 54, 3), c.l) }),
  wand: c => ({ back: glow(80, 28, 22) + glow(50, 50, 34), body: turn(-36, solid(box(4, 43, 78, 14, 6), c, lines('M12 47 H64', 3, c.l)) + fill(shape('M86 34 L90 45 L102 46 L93 53 L96 65 L86 58 L76 65 L79 53 L70 46 L82 45 Z'), '#fffbd0')) }),
  pyramid: c => ({ body: spikesLine(18, 78, 50, 18, 5, 14) + spikesLine(50, 18, 82, 78, 5, 14) + solid(shape('M50 18 L82 74 Q83 79 78 79 H22 Q17 79 18 74 Z'), c, lines('M36 46 H64 M27 62 H73 M50 46 V62 M40 62 V80 M60 62 V80', 2.6, c.d)) }),
  sofa: c => ({ body: solid(fluffPath([[25, 24], [75, 24], [75, 72], [25, 72]], 16), c, lines('M24 50 H76 M50 50 V74', 3, c.d)) + tufts(c, [[36, 34], [50, 38], [64, 34], [37, 62], [63, 62]]) + wheels([34, 66], 81, 9.5) }),
  onion: c => ({ body: wings(25, 75, 54, .95) + solid(shape('M50 18 Q53 28 66 34 Q82 42 80 58 Q76 82 50 82 Q24 82 20 58 Q18 42 34 34 Q47 28 50 18 Z'), c, lines('M50 28 V82 M46 30 Q28 56 42 82 M54 30 Q72 56 58 82', 2.8, c.d)), front: stink([32, 24], [66, 24]) }),
};

function drawItem(item) {
  const a = DRAW[item.id](PAINT[item.colour]);
  return `<svg class="item" viewBox="-4 -4 108 108" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${a.back || ''}<g class="halo">${a.body.replace(/ class="flap/g, ' data-x="').replace(/id="u\d+"/g, '')}</g>${a.body}${a.front || ''}</svg>`;
}

/* ---- customers ---- */
const SKIN = ['#f3cfae', '#e0aa80', '#b97a50', '#8a5638', '#5f3a28', '#f7dcc6'];
const HAIR = ['#2b2422', '#5b3a26', '#8c8781', '#d9d3c8', '#3d3f45', '#b08a58'];
const COAT = ['#56626a', '#6d6157', '#39444a', '#7f868b', '#8b7c69', '#4b4a55'];

function drawCustomer() {
  const skin = pickOne(SKIN), hair = pickOne(HAIR), coat = pickOne(COAT), w = 40 + rand(14), h = 48 + rand(14), y = 92;
  const top = y - h, f = (s, col) => `<g fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${s}</g>`;
  const styles = [
    () => f(shape(`M${100 - w - 3} ${y - 8} Q${100 - w - 8} ${top - 12} 100 ${top - 14} Q${100 + w + 8} ${top - 12} ${100 + w + 3} ${y - 8} Q${100 + w - 6} ${top + 16} 100 ${top + 18} Q${100 - w + 6} ${top + 16} ${100 - w - 3} ${y - 8} Z`), hair),
    () => f(circle(100, top - 14, 17), hair) + f(shape(`M${100 - w - 2} ${y - 14} Q${100 - w} ${top - 8} 100 ${top - 8} Q${100 + w} ${top - 8} ${100 + w + 2} ${y - 14} Q100 ${top + 10} ${100 - w - 2} ${y - 14} Z`), hair),
    () => f([...Array(7)].map((_, i) => { const a = Math.PI * (1 + i / 6); return circle(100 + Math.cos(a) * w, y - 14 + Math.sin(a) * (h - 10), 16); }).join(''), hair),
    () => f(box(100 - w - 2, top - 20, w * 2 + 4, 34, 6), hair),
    () => f(shape(`M${100 - w - 4} ${top + 24} Q${100 - w} ${top - 20} 100 ${top - 20} Q${100 + w} ${top - 20} ${100 + w + 4} ${top + 24} Z`), coat) + f(box(100 - w - 8, top + 14, w * 2 + 16, 14, 7), '#e4e2dc') + f(circle(100, top - 22, 10), '#e4e2dc'),
    () => f(shape(`M${100 - w - 2} ${top + 22} Q${100 - w} ${top - 14} 100 ${top - 14} Q${100 + w} ${top - 14} ${100 + w + 2} ${top + 22} L${100 + w + 28} ${top + 27} L${100 + w} ${top + 32} H${100 - w} Z`), '#6d6157'),
    () => '',
  ];
  const long = Math.random() < .25 ? f(shape(`M${100 - w - 10} ${top + 20} Q${100 - w - 18} ${y + h + 26} ${100 - w + 4} ${y + h + 22} H${100 + w - 4} Q${100 + w + 18} ${y + h + 26} ${100 + w + 10} ${top + 20} Z`), hair) : '';
  const extra = pickOne([
    '', '',
    `<g fill="#ffffff55" stroke="${INK}" stroke-width="4">${circle(82, y - 2, 14)}${circle(118, y - 2, 14)}</g>` + lines(`M96 ${y - 2} H104`, 4),
    f(shape(`M100 ${y + 20} Q84 ${y + 10} 74 ${y + 24} Q88 ${y + 32} 100 ${y + 25} Q112 ${y + 32} 126 ${y + 24} Q116 ${y + 10} 100 ${y + 20} Z`), hair),
  ]);
  const dot = (x, yy, r = 5) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${INK}"/>`;
  const face = {
    wait: dot(82, y - 2) + dot(118, y - 2) + lines(`M88 ${y + 34} H112`, 4.5),
    cross: dot(82, y) + dot(118, y) + lines(`M68 ${y - 20} L92 ${y - 11} M132 ${y - 20} L108 ${y - 11}`, 6) + lines(`M86 ${y + 38} Q100 ${y + 28} 114 ${y + 38}`, 5),
    happy: lines(`M74 ${y} Q82 ${y - 10} 90 ${y} M110 ${y} Q118 ${y - 10} 126 ${y}`, 5) + f(shape(`M80 ${y + 28} H120 Q118 ${y + 48} 100 ${y + 48} Q82 ${y + 48} 80 ${y + 28} Z`), '#fff'),
    baffled: `<g fill="#fff" stroke="${INK}" stroke-width="3.5">${circle(82, y - 3, 11)}${circle(118, y - 3, 8)}</g>` + dot(83, y - 2, 4) + dot(118, y - 2, 3) + lines(`M68 ${y - 24} Q82 ${y - 32} 94 ${y - 22} M108 ${y - 17} H130`, 5) + lines(`M88 ${y + 36} q6 -6 12 0 t12 0`, 4.5),
  };
  const nose = lines(`M100 ${y + 4} q${6 + rand(8)} 10 -2 12`, 4);
  return `<svg class="customer" viewBox="0 0 200 230" preserveAspectRatio="xMidYMax meet" data-mood="wait" aria-hidden="true">${long}
    ${f(shape(`M8 232 Q8 ${y + h + 26} 62 ${y + h + 18} H138 Q192 ${y + h + 26} 192 232 Z`), coat)}${f(shape(`M84 ${y + h - 16} V${y + h + 22} Q100 ${y + h + 36} 116 ${y + h + 22} V${y + h - 16} Z`), skin)}
    ${f(circle(100 - w - 1, y + 4, 9) + circle(100 + w + 1, y + 4, 9), skin)}${f(box(100 - w, top, w * 2, h * 2, Math.min(w, 36 + rand(14))), skin)}
    ${pickOne(styles)()}${nose}${Object.entries(face).map(([k, s]) => `<g class="face ${k}">${s}</g>`).join('')}${extra}</svg>`;
}

/* ---- request icons: the same parts as on the items, on their own ---- */
const BLANK = '#eef1f2';
const ICON = {
  round: () => fill(circle(50, 50, 36), BLANK, 8),
  square: () => fill(box(17, 17, 66, 66, 5), BLANK, 8),
  triangle: () => fill(shape('M50 14 L90 82 H10 Z'), BLANK, 8),
  long: () => fill(box(3, 34, 94, 32, 12), BLANK, 8),
  wheels: () => `<circle cx="50" cy="50" r="38" fill="#3a4247" stroke="${INK}" stroke-width="7"/><circle cx="50" cy="50" r="19" fill="${BLANK}"/>` + lines('M50 33 V67 M33 50 H67', 6),
  noisy: () => `<g transform="translate(50 54) scale(3.1)">${lines('M-4 8 V-9 L9 -12 V5', 3.2)}<circle cx="-7.5" cy="8" r="5" fill="${INK}"/><circle cx="5.5" cy="5" r="5" fill="${INK}"/></g>`,
  spiky: () => `<g stroke-width="7">${fill(shape(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return spike(50 + Math.cos(a) * 20, 50 + Math.sin(a) * 20, a, 26, 9); }).join('')), BLANK, 6)}</g>` + fill(circle(50, 50, 22), BLANK, 6),
  fluffy: () => `<g transform="translate(50 50) scale(1.25) translate(-50 -50)">${fill(fluffPath(ring(50, 50, 26, 9), 40), BLANK, 5.5)}${lines('M36 48 q4 8 8 0 q4 8 8 0 M50 62 q4 8 8 0 q4 8 8 0', 4)}</g>`,
  glows: () => fill(shape('M50 14 C76 14 80 44 64 58 L62 70 H38 L36 58 C20 44 24 14 50 14 Z'), '#ffe95c', 7) + fill(box(38, 70, 24, 18, 4), BLANK, 6) + lines('M8 40 H1 M92 40 H99 M16 12 L10 6 M84 12 L90 6', 7),
  smelly: () => lines('M24 88 q-14 -19 0 -38 t0 -38 M50 88 q-14 -19 0 -38 t0 -38 M76 88 q-14 -19 0 -38 t0 -38', 9),
  spring: () => lines('M24 10 H76 L24 28 L76 44 L24 60 L76 76 L24 90 H76', 9),
  wings: () => `<g transform="translate(47 60) scale(1.35)">${fill(shape(wing), '#fff', 5)}<g transform="scale(-1 1) translate(-4 0)">${fill(shape(wing), '#fff', 5)}</g></g>`,
  stripy: () => { const id = uid(); return `<clipPath id="${id}">${box(12, 12, 76, 76, 10)}</clipPath><g clip-path="url(#${id})">${flat(box(0, 0, 100, 100, 0), '#fff')}${turn(30, flat([-20, 12, 44, 76, 108].map(x => box(x, -40, 15, 190, 0)).join(''), INK))}</g>` + `<g fill="none" stroke="${INK}" stroke-width="7">${box(12, 12, 76, 76, 10)}</g>`; },
  eyes: () => [26, 74].map(x => `<circle cx="${x}" cy="50" r="21" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="${x + 4}" cy="54" r="9.5" fill="${INK}"/>`).join(''),
};
const blob = 'M50 8 C74 4 94 24 92 48 C94 74 78 94 52 92 C26 96 6 76 9 50 C6 26 26 8 50 8 Z';
function drawIcon(want) {
  const art = want.riddle ? `<text x="50" y="82" text-anchor="middle" font-size="92" fill="${INK}">?</text>`
    : WANTS[want.trait].kind === 'colour' ? fill(shape(blob), PAINT[want.trait].m, 8) : ICON[want.trait]();
  return `<svg class="icon" viewBox="-6 -6 112 112" aria-hidden="true">${art}${want.not ? lines('M8 92 L92 8', 26, '#fff') + lines('M8 92 L92 8', 13, '#d4202f') : ''}</svg>`;
}
