// The Roman Legion's pictures (Years 2/3): one flat, friendly picture for each article's art id,
// the fort his warriors fill (fortSVG), the battle against Carthage (battleSVG) and a small warrior
// for counters (warriorIcon). Fixed colours, so they look the same in light and dark mode; words
// only as short labels on the labelled diagrams (the legionary, the maps, the road, the fort, the months).

const n1 = (v) => +(+v).toFixed(1);
const R = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${more}/>`;
const C = (cx, cy, r, fill, more = '') => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${fill}"${more}/>`;
const E = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${fill}"${more}/>`;
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
const L = (d, stroke, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const G = (t, body, more = '') => `<g transform="${t}"${more}>${body}</g>`;
const poly = (pts) => `M${pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L')}Z`;
const line = (pts) => `M${pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L')}`;
/** A short label with a pale halo, so it reads over any part of the picture. */
const T = (x, y, s, { size = 11, anchor = 'middle', fill = '#2b2a33', halo = '#fffaf0', weight = 700 } = {}) =>
  `<text x="${n1(x)}" y="${n1(y)}" font-family="'Atkinson Hyperlegible', 'Segoe UI', system-ui, sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" stroke="${halo}" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
/** A label with a thin leader line to the part it names. */
const tag = (x, y, s, tx, ty, anchor = 'start') => L(`M${tx} ${ty} L${x + (anchor === 'start' ? -4 : anchor === 'end' ? 4 : 0)} ${y - 4}`, '#2b2a33', 1.1) + C(tx, ty, 1.8, '#2b2a33') + T(x, y, s, { anchor });

const INK = '#2b2a33', RED = '#b3261e', REDD = '#8f1c16', GOLD = '#e0b13a', GOLDD = '#b8862a', IRON = '#b9c1cb', IROND = '#7d8692', IRONL = '#e3e8ee';
const WOOD = '#8a5a35', LEATHER = '#5a3a20', SKIN = '#f1c9a5', SKIN2 = '#d9a47a', SKIN3 = '#a8714b', CREAM = '#f5efe0';
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

const W = 320, H = 200;
const pic = (label, body) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const cloud = (x, y, s = 1, fill = '#fff') => G(`translate(${x} ${y}) scale(${s})`, E(0, 0, 16, 7, fill) + C(-6, -5, 7, fill) + C(5, -7, 9, fill));
const bird = (x, y, s = 1, col = '#5a5a6a') => L(`M${x - 5 * s} ${y} q${2.5 * s} ${-3 * s} ${5 * s} 0 q${2.5 * s} ${-3 * s} ${5 * s} 0`, col, 1.4);
const star5 = (cx, cy, r, fill) => P(poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; })), fill);
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// --- people and animals ---------------------------------------------------------------------

/** A legionary's curved shield, face on, centred on (0, 0): red, with a boss, wings and thunderbolts. */
function scutum(w = 28, h = 54) {
  const a = w / 2, b = h / 2, d = `M${-a} ${-b} Q0 ${-b - 3} ${a} ${-b} L${a} ${b} Q0 ${b + 3} ${-a} ${b}Z`;
  return P(d, RED) + R(-a, -b, w * 0.18, h, REDD, 0, ' opacity=".45"') + R(a - w * 0.18, -b, w * 0.18, h, REDD, 0, ' opacity=".45"')
    + L(`M0 ${-b} V${-b * 0.3} M0 ${b * 0.3} V${b}`, GOLD, 1.6)
    + L(`M${-a * 0.18} ${-b * 0.3} Q${-a * 0.65} ${-b * 0.45} ${-a * 0.7} ${-b * 0.85} M${a * 0.18} ${-b * 0.3} Q${a * 0.65} ${-b * 0.45} ${a * 0.7} ${-b * 0.85}`, GOLD, 1.8)
    + L(`M${-a * 0.2} ${b * 0.32} l${-a * 0.3} ${b * 0.2} l${a * 0.12} ${b * 0.06} l${-a * 0.28} ${b * 0.28} M${a * 0.2} ${b * 0.32} l${a * 0.3} ${b * 0.2} l${-a * 0.12} ${b * 0.06} l${a * 0.28} ${b * 0.28}`, GOLD, 1.4)
    + R(-a * 0.32, -a * 0.32, a * 0.64, a * 0.64, '#d4a64a', 1.5) + C(0, 0, a * 0.24, '#f0cf7a', ` stroke="${GOLDD}" stroke-width="1.2"`)
    + P(d, 'none', ` stroke="${GOLD}" stroke-width="1.8"`);
}

/** A cartoon legionary, face on, feet at (0, 0), about 108 tall with his javelin. */
/** A laurel wreath over a head centred on (cx, cy): leaves over the top, meeting above the brow. */
const wreath = (cx, cy, rx, ry, s = 1) => [194, 211, 228, 245, 295, 312, 329, 346].map((a, i) => {
  const t = (a * Math.PI) / 180, x = n1(cx + Math.cos(t) * rx), y = n1(cy + Math.sin(t) * ry), rot = a + 90 + (a < 270 ? 28 : -28);
  return E(x, y, 4.4 * s, 2 * s, i % 2 ? '#7cb35a' : '#4f8a3a', ` transform="rotate(${rot} ${x} ${y})"`);
}).join('');

/** A cartoon legionary, face on, feet at (0, 0), about 108 tall with his javelin. A `general` has a
 *  laurel wreath, a bronze cuirass and a red cloak, and points with his left hand. */
function legionary({ skin = SKIN, pilum = true, shield = true, crest = '', mood = 'smile', general = false, hair = '#6b5a48' } = {}) {
  const skD = shade(skin, 0.86);
  let o = '';
  if (general) { pilum = false; shield = false; o += P('M-17 -71 Q-34 -40 -30 -4 Q0 2 30 -4 Q34 -40 17 -71Z', '#a51d28') + L('M-22 -50 Q-26 -30 -24 -8 M22 -50 Q26 -30 24 -8', '#7a1414', 1.6); }
  if (pilum) o += L('M-24 2 V-70', WOOD, 3) + L('M-24 -70 V-99', '#8d96a3', 1.6) + P('M-24 -108 l-2.8 9 h5.6z', '#8d96a3') + R(-26.2, -73, 4.4, 4, '#5f6772', 1);
  if (!general) o += E(0, -78, 17, 4, IROND); // the helmet's neck guard, flaring out behind his head
  o += R(-9.5, -27, 7, 24, skin, 3) + R(2.5, -27, 7, 24, skin, 3);
  o += E(-6.5, -1.5, 6.5, 2.4, LEATHER) + E(6.5, -1.5, 6.5, 2.4, LEATHER) + L('M-10.5 -4 l7 -4 M-10.5 -8.5 l7 4.5 M3 -8.5 l7 4.5 M3 -4 l7 -4', '#7a4a2a', 1.5);
  o += P('M-15 -43 L15 -43 L18 -25 Q0 -22 -18 -25Z', RED) + L('M-8 -41 L-10 -25 M8 -41 L10 -25', REDD, 1.2);
  o += R(-15.5, -45, 31, 4.5, LEATHER, 1) + [-4.5, -1.5, 1.5, 4.5].map((x) => R(x - 1, -41, 2, 14, LEATHER) + C(x, -37, 0.8, GOLD) + C(x, -32, 0.8, GOLD)).join('');
  o += G('rotate(-10 -16 -44)', R(-19, -46, 5, 21, '#6b4226', 1.5) + R(-20, -47.5, 7, 2.6, GOLD, 1) + C(-16.5, -50, 2, GOLD) + R(-18.2, -30, 3.4, 4, GOLD, 1));
  o += P('M-16 -69 Q-22 -60 -24 -47', 'none', ` stroke="${skin}" stroke-width="6.5" stroke-linecap="round"`) + C(-24, -45, 3.8, skin);
  if (general) {
    // a bronze cuirass shaped like a strong chest, the red sash of a general, and his left arm pointing
    o += P('M16 -68 Q28 -76 40 -92', 'none', ` stroke="#a51d28" stroke-width="7" stroke-linecap="round"`) + P('M27 -80 Q34 -86 40 -92', 'none', ` stroke="${skin}" stroke-width="6" stroke-linecap="round"`)
      + C(41.5, -94, 3.8, skin) + L('M43 -96 l4 -5', skin, 2.6);
    o += P('M-16 -70 Q0 -74 16 -70 L15 -43 Q0 -40 -15 -43Z', '#d9a441') + L('M-11 -63 Q-5.5 -58 0 -62 Q5.5 -58 11 -63 M-5 -54 h10 M-5 -49 h10 M0 -62 V-44', '#a87a2a', 1.3)
      + L('M-15 -52 Q0 -48 15 -52', '#c0392b', 2.6) + C(3, -50.5, 1.8, '#c0392b')
      + P('M-16 -70 Q-24 -68 -24 -58 L-15 -58 Q-15 -64 -10 -70Z M16 -70 Q24 -68 24 -58 L15 -58 Q15 -64 10 -70Z', '#efe3c8') + C(-15, -69, 2.6, GOLD);
  } else {
    o += P('M-16 -70 Q0 -74 16 -70 L15 -43 Q0 -40 -15 -43Z', IRON)
      + [-63, -57, -51].map((y) => L(`M-15.5 ${y} Q0 ${y + 3} 15.5 ${y}`, IROND, 1.2)).join('') + L('M0 -70 V-63', IROND, 1.2)
      + [[-6, -66], [6, -66]].map(([x, y]) => C(x, y, 1.6, GOLD)).join('');
    o += P('M-16 -70 Q-25 -68 -25 -56 L-15 -56 Q-15 -64 -10 -70Z M16 -70 Q25 -68 25 -56 L15 -56 Q15 -64 10 -70Z', IRONL, ` stroke="${IROND}" stroke-width="1"`)
      + L('M-24 -62 h9 M24 -62 h-9', IROND, 1);
    o += P('M-7.5 -71 Q0 -66 7.5 -71 L6.5 -67.5 Q0 -63 -6.5 -67.5Z', CREAM);
  }
  o += R(-3.5, -75, 7, 6, skD) + C(0, -82, 11, skin);
  if (general) return o + C(-4, -82, 1.5, INK) + C(4, -82, 1.5, INK) + L('M-3.5 -77 Q0 -74.5 3.5 -77', INK, 1.3) + L('M-6 -85.5 q2 -1.5 4 0 M2 -85.5 q2 -1.5 4 0', hair, 1.2)
    + E(-11, -81, 2, 3.4, skD) + E(11, -81, 2, 3.4, skD)
    + P('M-11 -84 Q-11.5 -94 0 -94 Q11.5 -94 11 -84 Q8 -88.5 4 -87.5 L2 -89.5 L0 -87.5 L-2 -89.5 L-4 -87.5 Q-8 -88.5 -11 -84Z', hair)
    + wreath(0, -85.5, 11.5, 8.5, 0.8);
  o += mood === 'smile'
    ? C(-4, -82, 1.5, INK) + C(4, -82, 1.5, INK) + L('M-3.5 -77 Q0 -74.5 3.5 -77', INK, 1.3)
    : L('M-5.5 -82 h3 M2.5 -82 h3', INK, 1.4) + L('M-3 -76.5 h6', INK, 1.3);
  o += E(-7, -78.5, 2.2, 1.4, '#f29a8a', ' opacity=".55"') + E(7, -78.5, 2.2, 1.4, '#f29a8a', ' opacity=".55"');
  if (crest === 'side') o += E(0, -99, 17, 5, RED) + L('M-12 -101 v4 M-6 -102.5 v5 M0 -103 v5 M6 -102.5 v5 M12 -101 v4', '#e5675c', 1.3);
  if (crest === 'plume') o += E(0, -101, 4, 7, RED);
  o += P('M-12.5 -84 Q-12.5 -97 0 -97 Q12.5 -97 12.5 -84 Z', IRON) + L('M-7 -93 Q0 -96 7 -93', IRONL, 1.8)
    + P('M-13.5 -85 Q0 -89 13.5 -85 L13.5 -83 Q0 -87 -13.5 -83Z', '#d4a64a') + C(0, -97.5, 2, GOLD);
  o += P('M-12.5 -85 L-12.5 -73 Q-10 -70 -7.5 -73 L-8 -83Z M12.5 -85 L12.5 -73 Q10 -70 7.5 -73 L8 -83Z', IRON, ` stroke="${IROND}" stroke-width="1"`)
    + C(-10, -77, 0.9, GOLD) + C(10, -77, 0.9, GOLD);
  if (shield) o += G('translate(20 -40)', scutum(28, 56));
  return o;
}

/** A small toy soldier for the fort and the battle, side on, facing right, feet at (0, 0). */
function miniRoman(base = '#4f7f35') {
  return (base ? E(0, 0.6, 8.5, 2.4, base) : '')
    + L('M-4.5 -1 V-25', WOOD, 1.5) + P('M-4.5 -31 l-1.6 6 h3.2z', '#8d96a3')
    + L('M-1.5 -9 L-2.5 -1.5 M2 -9 L3 -1.5', SKIN, 2.4) + L('M-4.2 -1 h2.6 M1.6 -1 h2.6', LEATHER, 1.6)
    + P('M-5 -15.5 L5 -15.5 L6.2 -8 L-6.2 -8Z', RED)
    + R(-4.6, -21.5, 9.2, 7.5, IRON, 2) + L('M-4.4 -18.5 h8.8', IROND, 0.8)
    + C(0.8, -25, 4, SKIN) + C(3, -25.4, 0.8, INK)
    + P('M-3.6 -25.3 Q-3.6 -29.8 0.8 -29.8 Q5 -29.8 5.2 -25.6 Z', IRON) + P('M-3.6 -25.5 L-5.8 -22.8 L-3 -23Z', IROND) + P('M2.6 -25 L3.4 -21.6 L4.6 -22.4 L4.4 -25Z', IRON)
    + R(3.2, -22, 6.4, 15.5, RED, 1.6) + L('M6.4 -21 V-7.5', GOLD, 0.8) + C(6.4, -14.2, 1.7, GOLD);
}

/** A Carthaginian toy soldier, side on, facing left, feet at (0, 0): bronze helmet with a plume, round shield, purple tunic. */
function miniCarthaginian(base = '#4f7f35', facing = -1) {
  return G(`scale(${facing < 0 ? -1 : 1} 1)`, (base ? E(0, 0.6, 8.5, 2.4, base) : '')
    + L('M-4.5 -1 V-30', WOOD, 1.5) + P('M-4.5 -36 l-1.8 6 h3.6z', '#c8913a')
    + L('M-1.5 -9 L-2.5 -1.5 M2 -9 L3 -1.5', SKIN2, 2.4) + L('M-4.2 -1 h2.6 M1.6 -1 h2.6', LEATHER, 1.6)
    + P('M-5 -16 L5 -16 L6.2 -8 L-6.2 -8Z', '#6a3d9a') + L('M-6 -8.6 h12', '#efe7d2', 1)
    + R(-4.6, -21.5, 9.2, 6.5, '#efe7d2', 2)
    + C(0.8, -25, 4, SKIN2) + C(3, -25.4, 0.8, INK)
    + P('M-3.6 -25.3 Q-3.6 -30 0.8 -30 Q5 -30 5.2 -25.6 Z', '#d49a3a') + P('M0.5 -30 Q-3 -36 -7 -33 Q-3 -32 -2 -29.5Z', '#f4efe2')
    + C(5.8, -14, 6.2, '#d9a441') + C(5.8, -14, 4.6, '#3f5fa8') + P('M5.8 -17.5 a3 3 0 1 0 0.1 0Z', '#f0cf7a') + C(5.8, -14, 1.4, '#d9a441'));
}

/** An elephant, side on, facing right, feet at (0, 0), about 58 long and 52 tall with a rider. */
function elephant({ rider = true, blanket = RED, trim = GOLD, riderCol = '#6a3d9a', base = '' } = {}) {
  const g = '#9aa1ab', gd = '#7f8691';
  return (base ? E(2, 0.8, 30, 3, base) : E(2, 0.8, 28, 3, '#000', ' opacity=".12"'))
    + R(-19, -18, 8, 18, gd, 3) + R(9, -18, 8, 18, gd, 3)
    + L('M-24 -28 q-5 4 -4 12', gd, 2.2)
    + E(0, -27, 25, 15, g)
    + R(-15, -18, 8.5, 18, g, 3) + R(13, -18, 8.5, 18, g, 3) + L('M-14 -1 h6 M14 -1 h6', '#d5d9de', 1.2)
    + C(23, -33, 12, g) + L('M31 -28 Q39 -20 36 -9 Q35 -4 38.5 -2.5', g, 6.5) + L('M29 -24 q6 2.5 8 -1.5', '#fffaf0', 2.6)
    + E(17, -31, 7.5, 10.5, gd) + C(27, -36, 1.4, INK)
    + P('M-15 -39 Q-1 -44 11 -40 L13 -22 Q-1 -18 -17 -22Z', blanket) + L('M-16.5 -23 Q-1 -19 13 -23', trim, 1.6, ' stroke-dasharray="1.5 2"')
    + (rider ? G('translate(14 -40)', L('M-2 0 l2 7', SKIN2, 2.2) + R(-4, -9, 8, 9, riderCol, 2) + C(0, -12, 3.6, SKIN2) + P('M-3.8 -12.5 Q0 -18 3.8 -12.5Z', '#f4efe2') + L('M3 -6 L10 -12', WOOD, 1.2)) : '');
}

/** A Roman galley, side on, facing right, waterline at y = 0. */
function galley(sail = true) {
  const oars = Array.from({ length: 9 }, (_, i) => `M${-32 + i * 8} -6 l-6 12`).join(' ');
  return L(oars, '#c9a070', 1.6)
    + P('M-48 -16 Q-50 -6 -40 -2 L36 -2 Q46 -4 50 -10 L54 -10 L50 -16Z', '#7a4a2a') + P('M-40 -2 L36 -2 L40 -6 L-44 -6Z', '#5c3820')
    + P('M50 -6 L58 -4 L50 -2Z', '#c8913a') + P('M-48 -16 Q-58 -22 -52 -32 Q-50 -24 -44 -20Z', '#7a4a2a')
    + C(44, -11, 2.2, '#fffaf0') + C(44.5, -11, 1.1, INK) + L('M-42 -16 H48', '#c8913a', 1.6)
    + [-36, -26, -16, -6, 4, 14, 24].map((x) => C(x, -17.5, 3.4, x % 20 ? RED : GOLD)).join('')
    + (sail ? L('M0 -16 V-62 M-18 -58 H18', '#6b4226', 2) + P('M-17 -57 Q0 -52 17 -57 L19 -26 Q0 -21 -19 -26Z', '#f4efe2') + R(-18, -46, 36.5, 6, RED, 0, ' opacity=".9"') : '');
}

const grassTufts = (pts, col = '#5f9440') => L(pts.map(([x, y]) => `M${x - 4} ${y} q2 -6 3 -8 M${x} ${y} q0 -7 1 -10 M${x + 4} ${y} q-1 -6 -2 -8`).join(' '), col, 1.6);

// --- the twenty pictures --------------------------------------------------------------------

// 1. The she-wolf with Romulus and Remus by the Tiber, under the fig tree, with the basket and a woodpecker.
function wolfTwins() {
  const wolf = '#8c8173', wolfD = '#6f655a', wolfL = '#cfc5b5';
  const baby = (x, y, skin, hair, flip = 1) => G(`translate(${x} ${y}) scale(${flip} 1)`, E(0, 6, 10, 7, CREAM) + L('M-6 4 q6 4 12 0', '#e3d8c2', 1.2) + C(0, -5, 8, skin) + P('M-7 -7 Q-6 -14 0 -13 Q6 -14 7 -7 Q3 -10 0 -9 Q-3 -10 -7 -7Z', hair) + L('M-3.5 -5 q1 1 2 0 M1.5 -5 q1 1 2 0', INK, 1.1) + L('M-1.5 -1.5 q1.5 1 3 0', INK, 1) + E(-5, -2.5, 1.8, 1.1, '#f29a8a', ' opacity=".6"') + E(5, -2.5, 1.8, 1.1, '#f29a8a', ' opacity=".6"') + C(9, 4, 2.6, skin));
  return sky('#cdebf7', '#e3f4fb') + cloud(70, 26, 0.9) + cloud(250, 18, 0.7)
    + P('M0 92 Q60 70 120 86 Q190 66 250 84 Q290 74 320 82 V140 H0Z', '#a9cf7d')
    + P('M0 70 Q30 52 70 70 L70 140 H0Z', '#9b8f7d') + P('M14 140 Q14 96 40 92 Q62 96 62 140Z', '#4e463e') // the cave
    + P('M0 128 Q80 112 160 124 Q240 136 320 120 V200 H0Z', '#8cc266')
    + P('M0 168 Q90 150 170 170 Q250 186 320 166 V200 H0Z', '#5aa8d6') + L('M30 182 q10 -4 20 0 M120 176 q10 -4 20 0 M230 186 q10 -4 20 0', '#a9dcf5', 2)
    // the fig tree, its roots reaching the water, with a woodpecker
    + P('M262 170 Q266 120 258 92 L274 92 Q272 130 284 168Z', '#7a5234') + L('M266 168 q-10 6 -20 4 M278 168 q8 8 18 6', '#7a5234', 4)
    + C(266, 70, 34, '#4f9a4a') + C(238, 82, 20, '#5aa955') + C(292, 84, 22, '#5aa955') + C(270, 46, 20, '#5aa955')
    + [[248, 66], [282, 60], [262, 90], [296, 96]].map(([x, y]) => C(x, y, 3.2, '#7d3c6b')).join('')
    + G('translate(274 106)', E(0, 0, 4, 7, '#2b2a33') + C(0, -7, 3.6, '#2b2a33') + P('M-1.5 -10.5 Q0 -13 2 -10Z', '#d62f3a') + P('M3 -7 l5 1 l-5 1z', '#c9a070') + C(1.2, -7.5, 0.8, '#fff') + L('M-1 6 l-2 5', '#2b2a33', 1.6))
    // the basket, washed up in the reeds
    + E(210, 164, 18, 7, '#c9a070') + L('M194 162 q16 6 32 0 M196 166 q14 5 28 0', '#a07a4a', 1.4) + L('M228 166 q2 -14 -2 -24 M232 167 q4 -12 2 -22 M190 166 q-3 -12 0 -22', '#5f9440', 2)
    // the wolf, lying curled round the twins
    + E(156, 150, 58, 20, wolf) + E(150, 158, 40, 9, wolfL)
    + P('M212 152 Q236 150 240 134 Q232 146 214 142Z', wolf) + C(196, 146, 16, wolfD, ' opacity=".35"')
    + baby(148, 146, SKIN, '#6b4226', 1) + baby(176, 148, SKIN2, '#3a2419', -1)
    + G('translate(98 128)', E(18, 22, 16, 6, wolf) + P('M-14 -6 L-10 -24 L-2 -10Z M4 -10 L10 -26 L16 -8Z', wolfD) + P('M-10 -10 L-9 -19 L-4 -11Z M7 -10 L10 -20 L13 -9Z', '#e8b4a2')
      + C(2, 0, 16, wolf) + E(-12, 7, 11, 7, wolfL) + C(-21, 5, 3, INK) + L('M-6 -3 q3 2 6 0 M6 -3 q3 2 6 0', INK, 1.5) + L('M-18 11 q4 3 8 0', INK, 1.2))
    + R(76, 150, 30, 7, wolf, 3.5) + R(92, 155, 28, 7, wolf, 3.5);
}

// 2. Rome's seven hills by the River Tiber, with a little village of huts on one of them.
function sevenHills() {
  const hill = (x, y, rx, ry, col) => P(`M${x - rx} ${y} Q${x - rx * 0.6} ${y - ry} ${x} ${y - ry} Q${x + rx * 0.6} ${y - ry} ${x + rx} ${y}Z`, col);
  const hut = (x, y) => R(x - 5, y - 7, 10, 7, '#c9a070') + P(`M${x - 7} ${y - 6} L${x} ${y - 15} L${x + 7} ${y - 6}Z`, '#a0763c') + R(x - 1.5, y - 5, 3, 5, '#5c3820');
  const tree = (x, y) => R(x - 1, y - 6, 2, 6, '#6b4226') + E(x, y - 10, 4, 6, '#3f7f3a');
  return sky('#bfe3f5', '#d9eefa') + cloud(60, 30, 0.8) + cloud(240, 22, 1) + C(290, 30, 12, '#fff2b8')
    + P('M0 86 Q80 64 160 80 Q240 62 320 78 V130 H0Z', '#c3d99a')
    // seven hills, back to front
    + hill(56, 118, 44, 30, '#8fbf5f') + hill(130, 112, 40, 38, '#7fb257') + hill(204, 114, 42, 34, '#8fbf5f') + hill(276, 120, 44, 30, '#7fb257')
    + hill(92, 142, 42, 30, '#6ea84d') + hill(170, 144, 46, 38, '#79b356') + hill(246, 146, 42, 28, '#6ea84d')
    + hut(160, 112) + hut(176, 114) + hut(168, 120) + L('M156 122 q14 4 26 0', '#a0763c', 1.2)
    + tree(70, 92) + tree(124, 80) + tree(218, 86) + tree(284, 96) + tree(96, 118)
    + [[212, 128], [222, 131], [232, 127]].map(([x, y]) => E(x, y, 4, 2.6, '#fff') + C(x + 4, y - 1, 1.6, INK)).join('')
    // the Tiber curling in front, with a little boat
    + P('M0 168 Q60 150 120 162 Q190 176 250 160 Q290 150 320 156 V184 Q290 178 250 188 Q180 204 120 188 Q60 176 0 196Z', '#5aa8d6')
    + L('M30 178 q10 -4 20 0 M150 186 q10 -4 20 0 M270 168 q10 -4 20 0', '#a9dcf5', 2)
    + G('translate(206 182)', P('M-14 -4 L14 -4 L10 2 L-10 2Z', '#7a4a2a') + L('M0 -4 V-20', '#6b4226', 1.4) + P('M1 -19 L11 -8 L1 -8Z', '#f4efe2'))
    + P('M0 196 Q60 176 120 188 Q190 204 250 188 Q290 178 320 184 V200 H0Z', '#8cc266');
}

// 3. The Senate: senators in white togas with purple stripes, one standing to speak, two consuls on folding chairs.
function senate() {
  const senator = (x, y, s, skin, hair, stand = false, arm = false) => G(`translate(${x} ${y}) scale(${s})`,
    (stand ? R(-6, -6, 5, 8, CREAM) + R(1, -6, 5, 8, CREAM) + E(-3.5, 2, 4, 1.6, LEATHER) + E(3.5, 2, 4, 1.6, LEATHER) : '')
    + P(stand ? 'M-12 -34 Q0 -38 12 -34 L13 -4 Q0 -1 -13 -4Z' : 'M-12 -30 Q0 -34 12 -30 L14 -6 Q0 -2 -14 -6Z', '#fbf8f0')
    // the broad purple stripe is on the tunic underneath: it shows only at the neck
    + P(stand ? 'M-6 -35 L6 -35 L4 -29 L-4 -29Z' : 'M-6 -31 L6 -31 L4 -25 L-4 -25Z', '#f1ead8') + L(stand ? 'M-3 -35 V-29' : 'M-3 -31 V-25', '#7b3a8c', 2)
    + L(stand ? 'M12 -34 Q2 -22 -12 -12 M10 -26 Q2 -16 -10 -8' : 'M12 -30 Q2 -20 -12 -12', '#e1dccd', 1.6)
    + (arm ? L('M11 -32 Q18 -40 20 -50', '#fbf8f0', 5) + C(20.5, -52, 3, skin) : '')
    + C(0, (stand ? -41 : -37), 8, skin) + P(`M-8 ${stand ? -43 : -39} Q-7 ${stand ? -51 : -47} 0 ${stand ? -50 : -46} Q7 ${stand ? -51 : -47} 8 ${stand ? -43 : -39} Q4 ${stand ? -46 : -42} 0 ${stand ? -45.5 : -41.5} Q-4 ${stand ? -46 : -42} -8 ${stand ? -43 : -39}Z`, hair)
    + C(-3, stand ? -41 : -37, 1.1, INK) + C(3, stand ? -41 : -37, 1.1, INK) + L(`M-2 ${stand ? -37.5 : -33.5} q2 1 4 0`, INK, 1));
  const bench = (y) => R(0, y, 320, 8, '#c9b48a') + R(0, y + 8, 320, 3, '#a8946c');
  const looks = [[SKIN, '#d8d4cc'], [SKIN2, '#6b4226'], [SKIN, '#3a2419'], [SKIN3, '#211915'], [SKIN, '#b5562a'], [SKIN2, '#e8e4dc']];
  const r = rng(7);
  let rows = '';
  for (const [y, s, n] of [[88, 0.8, 4], [118, 0.92, 3]]) for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
    const x = side < 0 ? 16 + i * 26 + (y > 100 ? 8 : 0) : 304 - i * 26 - (y > 100 ? 8 : 0);
    const [sk, hr] = looks[Math.floor(r() * looks.length)];
    rows += senator(x, y, s, sk, hr);
  }
  const chair = (x) => L(`M${x - 9} 140 L${x + 9} 124 M${x + 9} 140 L${x - 9} 124`, '#d4a64a', 2.4) + R(x - 11, 121, 22, 4, '#e8dcc2', 1.5);
  return R(0, 0, 320, 200, '#efe4cc') + R(0, 0, 320, 14, '#d9c9a6')
    + [30, 90, 150, 210, 270].map((x) => R(x, 14, 20, 120, '#f7efdc') + R(x - 3, 14, 26, 6, '#e1d3b2') + R(x + 5, 20, 2, 114, '#e6dbc2') + R(x + 13, 20, 2, 114, '#e6dbc2')).join('')
    + R(0, 134, 320, 66, '#d6c39b') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 40 + 6, 160, 28, 28, i % 2 ? '#b8a37a' : '#c7b38b', 2) + C(i * 40 + 20, 174, 7, i % 2 ? '#8e6aa0' : '#e9e2d0')).join('')
    + bench(88) + bench(118) + rows
    + R(124, 118, 72, 8, '#c9b48a') + chair(146) + chair(174)
    + senator(146, 128, 0.85, SKIN2, '#d8d4cc') + senator(174, 128, 0.85, SKIN, '#3a2419')
    + senator(160, 190, 1.05, SKIN, '#6b4226', true, true);
}

// 4. A Roman standard: the golden eagle with spread wings on its pole, with SPQR on the plaque below.
function eagleStandard() {
  const wing = (k) => G(`scale(${k} 1)`, P('M6 -8 Q22 -30 30 -58 Q40 -48 40 -30 Q50 -40 52 -50 Q58 -30 50 -14 Q44 -2 26 2 Q14 2 6 -2Z', '#e8b923')
    + L('M14 -6 Q28 -20 34 -44 M20 -2 Q36 -12 46 -34 M26 2 Q40 -4 50 -18', '#b8862a', 1.6));
  const ranks = Array.from({ length: 9 }, (_, i) => G(`translate(${18 + i * 36} 200) scale(.62)`, legionary({ pilum: i % 2 === 0, shield: true, crest: '' }))).join('');
  return sky('#9fd3f2', '#c6e6f8') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = (i / 12) * Math.PI * 2; return L(`M160 70 L${n1(160 + Math.cos(a) * 240)} ${n1(70 + Math.sin(a) * 240)}`, '#fff', 14, ' opacity=".18"'); }).join('')
    + cloud(46, 30, 0.8) + cloud(282, 44, 0.9)
    + P('M0 150 Q80 136 160 146 Q240 136 320 148 V200 H0Z', '#8cc266')
    + ranks
    + L('M160 200 V96', '#8a5a35', 5) + R(155, 120, 10, 4, GOLD, 1)
    + R(136, 100, 48, 22, '#b3261e', 2, ` stroke="${GOLD}" stroke-width="2"`) + T(160, 116, 'SPQR', { size: 12, fill: GOLD, halo: '#7a1414' })
    + C(160, 96, 4, GOLD) + R(150, 90, 20, 4, GOLD, 1)
    + G('translate(160 84)', wing(-1) + wing(1)
      + P('M-8 -2 Q-10 -24 0 -30 Q10 -24 8 -2 Q0 6 -8 -2Z', '#f0c43a') + L('M-4 -14 q4 3 8 0 M-5 -6 q5 3 10 0', '#b8862a', 1.4)
      + P('M-4 -24 Q-6 -38 4 -40 Q12 -41 15 -35 Q20 -34 21 -29 Q20 -26 17 -27 Q16 -30 13 -30 Q10 -24 2 -22Z', '#f0c43a')
      + P('M13 -35 Q20 -34 21 -29 Q20 -26 17 -27 Q16 -30 13 -30Z', '#c98a1a') + L('M3 -35.5 L10 -34', '#b8862a', 1.6) + C(7, -33, 1.5, INK)
      + L('M-10 4 h20', '#d9a21b', 2) + L('M-12 6 l-6 6 l5 0 l-5 6 M12 6 l6 6 l-5 0 l5 6', '#ffd166', 2));
}

// 5. A legionary, labelled.
function legionaryLabelled() {
  return R(0, 0, W, H, '#f6ecd6') + R(0, 168, W, 32, '#e3d2ae') + E(160, 190, 46, 5, '#000', ' opacity=".1"')
    + G('translate(160 190) scale(1.6)', legionary({ crest: 'plume' }))
    + tag(70, 34, 'helmet', 150, 46, 'end') + tag(70, 92, 'javelin', 122, 78, 'end') + tag(70, 140, 'sword', 132, 120, 'end')
    + tag(250, 60, 'armour', 166, 100, 'start') + tag(250, 112, 'shield', 208, 112, 'start') + tag(250, 168, 'sandals', 172, 186, 'start');
}

// 6. The testudo: shields locked together in front, at the sides and overhead, with a real tortoise watching.
function testudo() {
  const sh = (x, y, w, h) => G(`translate(${x + w / 2} ${y + h / 2})`, scutum(w, h));
  let roof = '';
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
    const x = 86 + i * 34 + row * 12, y = 84 - row * 12;
    roof += G(`translate(${x + 16} ${y}) skewX(-40) scale(1 .42)`, scutum(30, 36));
  }
  let side = '';
  for (let i = 0; i < 3; i++) side += G(`translate(${222 + i * 12} ${118 - i * 12}) skewY(-45) scale(.38 1)`, scutum(30, 50));
  let front = '';
  for (let i = 0; i < 4; i++) front += sh(84 + i * 34, 92, 32, 52);
  const feet = [0, 1, 2, 3].map((i) => { const x = 100 + i * 34; return R(x - 8, 144, 5, 10, SKIN) + R(x + 2, 144, 5, 10, SKIN) + E(x - 5.5, 155, 5, 2, LEATHER) + E(x + 4.5, 155, 5, 2, LEATHER); }).join('');
  return sky('#bfe3f5', '#d9eefa') + cloud(50, 30, 0.8) + cloud(280, 26, 0.9)
    + R(262, 40, 58, 116, '#c9b48a') + [262, 276, 290, 304].map((x) => R(x, 32, 10, 10, '#c9b48a')).join('') + L('M262 70 h58 M262 100 h58 M262 130 h58 M280 40 v30 M300 70 v30 M280 100 v30', '#a8946c', 1.4)
    + P('M0 150 Q160 138 320 150 V200 H0Z', '#d8c39a') + R(0, 156, 320, 44, '#cdb68a')
    + [[30, 60, 4], [52, 48, 3], [214, 40, 3]].map(([x, y, s]) => L(`M${x} ${y} l${s * 4} ${s}`, '#6b4226', 1.5) + P(`M${x + s * 4} ${y + s} l2 -2 l0 4z`, '#8d96a3')).join('')
    + E(160, 160, 92, 6, '#000', ' opacity=".12"') + feet + side + roof + front
    + G('translate(46 176)', E(0, 0, 22, 4, '#000', ' opacity=".12"') + R(-14, -6, 6, 7, '#7c9a4a', 3) + R(8, -6, 6, 7, '#7c9a4a', 3) + C(22, -8, 6, '#8fb15a') + C(24, -9, 1.2, INK)
      + P('M-20 -4 Q-18 -24 0 -25 Q18 -24 20 -4Z', '#8a6a3a') + L('M-10 -5 L-6 -18 L6 -18 L10 -5 M-6 -18 L0 -24 L6 -18', '#c9a46a', 1.6));
}

// 7. Hannibal's march: Spain, over the Pyrenees and the Alps, into Italy. Lon/lat projected by hand.
const MED = (lon, lat) => [(lon + 10) * 10, (47 - lat) * 13];
const mp = (pts) => poly(pts.map(([lo, la]) => MED(lo, la)));
const EUROPE = [[-2.2, 47.6], [-1.2, 46.2], [-1.2, 45], [-1.5, 43.5], [-2.9, 43.4], [-3.8, 43.5], [-5.7, 43.6], [-8.4, 43.4], [-9.3, 42.9], [-8.9, 42.1], [-8.7, 41.1], [-9.5, 38.7], [-8.9, 38.5], [-8.8, 37.9], [-9, 37], [-7.4, 37.2], [-6.3, 36.5], [-5.6, 36], [-4.4, 36.7], [-2.2, 36.7], [-1, 37.6], [-0.5, 38.3], [0.2, 38.7], [-0.3, 39.5], [0.9, 40.7], [2.2, 41.4], [3.3, 42.3], [3.1, 43.2], [4.6, 43.4], [5.9, 43.1], [7.3, 43.7], [8.9, 44.4], [9.8, 44.1], [10.3, 43.5], [10.5, 42.9], [11.8, 42.1], [12.3, 41.7], [13.5, 41.2], [14.2, 40.8], [14.8, 40.6], [15.6, 40], [16, 39], [15.6, 38], [16.5, 38.4], [17.1, 39.1], [16.5, 39.7], [16.9, 40.4], [17.2, 40.45], [18, 40.1], [18.4, 39.8], [18.5, 40.1], [17.9, 40.6], [16.9, 41.1], [16, 41.5], [16.2, 41.9], [15.2, 41.9], [14.2, 42.5], [13.5, 43.6], [12.6, 44.1], [12.5, 45], [12.3, 45.4], [13.8, 45.6], [13.6, 45], [14.4, 45.3], [15.9, 43.5], [16.4, 43.5], [18.1, 42.6], [19, 42], [19.5, 41], [19.4, 40.4], [20, 39.6], [20.7, 39], [21.1, 38.4], [21.6, 37.9], [21.7, 36.8], [22.5, 36.8], [22.5, 47.6]];
const AFRICA = [[-9.3, 31.5], [-9.3, 32.3], [-8.5, 33.2], [-7.6, 33.6], [-6.8, 34], [-6.2, 35.2], [-5.8, 35.8], [-5.3, 35.9], [-4.4, 35.2], [-2.9, 35.3], [-0.6, 35.7], [1, 36.4], [3, 36.8], [5.1, 36.8], [6.9, 36.9], [7.8, 36.9], [8.8, 37], [9.9, 37.3], [10.3, 36.9], [11.1, 37.1], [10.6, 36.4], [10.6, 35.8], [11.1, 35.5], [10.8, 34.7], [10.1, 33.9], [11.2, 33.2], [13.2, 32.9], [15.2, 32.4], [16, 31.5]];
const SICILY = [[15.6, 38.3], [15.2, 38.2], [14, 38], [13.4, 38.1], [12.5, 38], [12.4, 37.8], [12.6, 37.6], [13.6, 37.3], [14.2, 37.1], [15.1, 36.7], [15.3, 37.1], [15.1, 37.5], [15.3, 37.85]];
const SARDINIA = [[9.2, 41.25], [9.6, 40.9], [9.8, 40], [9.6, 39.2], [9.1, 39.2], [8.4, 39], [8.4, 39.9], [8.5, 40.3], [8.2, 40.9], [8.2, 41]];
const CORSICA = [[9.4, 43], [9.45, 42.7], [9.55, 42.1], [9.3, 41.6], [9.2, 41.4], [8.7, 41.9], [8.6, 42.3], [8.75, 42.55], [9.3, 42.7]];
function medMap() {
  const land = '#e9dcae', landEdge = '#c9b47e';
  const mountains = (pts, s = 1) => pts.map(([lo, la]) => { const [x, y] = MED(lo, la); return P(`M${n1(x - 7 * s)} ${n1(y + 6 * s)} L${n1(x)} ${n1(y - 6 * s)} L${n1(x + 7 * s)} ${n1(y + 6 * s)}Z`, '#9b8a6e') + P(`M${n1(x - 2.6 * s)} ${n1(y - 1.5 * s)} L${n1(x)} ${n1(y - 6 * s)} L${n1(x + 2.6 * s)} ${n1(y - 1.5 * s)}Z`, '#fff'); }).join('');
  const route = [[-1, 37.6], [-0.5, 39.4], [0.6, 40.8], [2, 42.4], [3, 43.3], [4.7, 43.9], [5, 45], [6.5, 45.3], [7.7, 45.1], [9.6, 45], [12.1, 43.2], [16.1, 41.3]].map(([lo, la]) => MED(lo, la));
  const dot = (lo, la, col) => { const [x, y] = MED(lo, la); return C(x, y, 4.5, col, ' stroke="#fff" stroke-width="1.6"'); };
  const [ex, ey] = route.at(-1);
  return R(0, 0, W, H, '#8fcbea') + L('M20 150 q10 -4 20 0 M250 150 q10 -4 20 0 M60 36 q10 -4 20 0', '#b5def3', 2)
    + [EUROPE, AFRICA, SICILY, SARDINIA, CORSICA].map((pts) => P(mp(pts), land, ` stroke="${landEdge}" stroke-width="1.2" stroke-linejoin="round"`)).join('')
    + [[1.4, 38.95, 3, 2], [2.95, 39.6, 6, 3.5], [4.1, 39.95, 3, 2]].map(([lo, la, rx, ry]) => { const [x, y] = MED(lo, la); return E(x, y, rx, ry, land, ` stroke="${landEdge}" stroke-width="1"`); }).join('')
    + mountains([[6.6, 44.4], [7, 45.1], [7.5, 45.8], [8.6, 46.2], [9.8, 46.4], [11, 46.4], [12.2, 46.6], [13.4, 46.4]])
    + mountains([[-1, 42.9], [0.5, 42.75], [2, 42.55]], 0.75)
    + L(line(route), '#b3261e', 2.6, ' stroke-dasharray="0.1 6"')
    + P(`M${n1(ex)} ${n1(ey)} l-9 -2 l3 6Z`, '#b3261e')
    + dot(12.5, 41.9, '#b3261e') + dot(10.15, 36.8, '#6a3d9a') + dot(-1, 37.6, '#6a3d9a')
    + G(`translate(${n1(MED(-0.2, 38.9)[0] - 2)} ${n1(MED(-0.2, 38.9)[1] + 8)}) scale(.3)`, elephant({ rider: true }))
    + T(219, 64, 'Rome', { anchor: 'end', size: 12 }) + T(203, 148, 'Carthage', { size: 12 })
    + T(50, 88, 'Spain', { size: 12 }) + T(276, 104, 'Italy', { size: 12 }) + T(240, 24, 'the Alps', { size: 11 })
    + T(150, 120, 'Mediterranean Sea', { size: 11, fill: '#1d5f8a', halo: '#c6e7f7' })
    + T(70, 186, 'Africa', { size: 11 });
}

// 8. Hannibal's army and elephants climbing a snowy path through the Alps.
function alpsElephants() {
  const r = rng(13);
  const flakes = Array.from({ length: 34 }, () => C(r() * W, r() * 150, 0.8 + r() * 1.4, '#fff', ' opacity=".9"')).join('');
  const front = Array.from({ length: 12 }, () => C(r() * W, 40 + r() * 150, 1 + r() * 1.4, '#fff', ' opacity=".7"')).join('');
  const walker = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, L('M-2 -9 L-3 0 M2 -9 L3 0', '#6b4226', 2.2) + P('M-5 -18 L5 -18 L6 -8 L-6 -8Z', '#6a3d9a') + P('M-6 -19 Q0 -22 6 -19 L7 -10 Q0 -12 -7 -10Z', '#a0763c') + C(0, -22, 4, SKIN2) + P('M-4 -23 Q0 -28 4 -23Z', '#d49a3a') + L('M5 -2 V-30', WOOD, 1.2));
  return sky('#b7d3ea', '#cfe2f2') + flakes
    + P('M0 120 L40 60 L70 90 L120 20 L170 84 L210 40 L260 100 L300 50 L320 70 V200 H0Z', '#a9b4c6')
    + P('M120 20 L136 44 L126 40 L116 50 L108 38Z M210 40 L224 58 L214 54 L204 62 L198 54Z M40 60 L52 78 L42 74 L32 82Z M300 50 L312 64 L302 62 L292 70Z', '#fff')
    + P('M0 150 L60 110 L110 130 L170 100 L230 128 L320 104 V200 H0Z', '#e8eef6') + P('M0 172 Q160 140 320 168 V200 H0Z', '#f7fafd')
    + L('M10 168 Q90 150 150 132 Q200 118 250 112 Q290 106 320 96', '#cbd6e4', 10)
    + walker(232, 116, 0.55) + walker(244, 112, 0.5) + G('translate(272 106) scale(.38)', elephant({ rider: true, blanket: '#6a3d9a' })) + walker(296, 101, 0.45)
    + G('translate(190 128) scale(.55)', elephant({ rider: true, blanket: '#2f74e8' })) + walker(160, 134, 0.7)
    + G('translate(92 162) scale(1)', elephant({ rider: true, blanket: RED }))
    + walker(30, 172, 0.95) + walker(48, 176, 1) + front;
}

// 9. Julius Caesar: laurel wreath, the general's red cloak, pointing across the sea to Britain.
function caesar() {
  return sky('#bfe3f5') + cloud(250, 26, 0.9) + cloud(150, 40, 0.6)
    + R(0, 112, W, 88, '#4f9fd0') + L('M180 140 q10 -4 20 0 M250 160 q10 -4 20 0 M220 184 q10 -4 20 0', '#a9dcf5', 2)
    + P('M206 112 L218 94 L258 88 L296 94 L320 90 V112Z', '#fdfbf4') + P('M216 96 L258 88 L296 94 L320 90 L320 86 L296 89 L258 84 L218 92Z', '#7fb257')
    + L('M230 112 V100 M250 112 V97 M274 112 V98 M296 112 V99', '#e3dfd2', 1.4)
    + G('translate(176 128) scale(.42)', galley()) + G('translate(232 120) scale(.26)', galley())
    + P('M0 168 Q80 156 150 174 Q190 184 210 200 H0Z', '#e8d39b') + L('M20 180 q10 -3 20 0 M120 188 q8 -3 16 0', '#d4bb7c', 2)
    + E(92, 198, 40, 5, '#000', ' opacity=".12"') + G('translate(92 198) scale(1.75)', legionary({ general: true, hair: '#5a4636' }));
}

// 10. Caesar's galleys off the white cliffs, with British warriors and a chariot on the top.
function shipsCliffs() {
  const briton = (x, y, col) => G(`translate(${x} ${y})`, L('M-1.5 -5 L-2 0 M1.5 -5 L2 0', '#3a2419', 1.4) + P('M-3 -12 L3 -12 L3.6 -5 L-3.6 -5Z', col) + C(0, -14.5, 2.6, SKIN) + P('M-2.6 -15 Q0 -19 2.6 -15Z', '#b5562a') + L('M4 -2 V-20', WOOD, 1));
  return sky('#bfe3f5', '#d9eefa') + cloud(50, 26, 0.8) + cloud(180, 18, 0.7) + bird(120, 40) + bird(134, 32, 0.8)
    + R(0, 110, W, 90, '#3f8fc4') + R(0, 110, W, 14, '#5aa8d6')
    + P('M200 50 L320 44 V150 L214 150 Q206 120 212 96 Q200 78 200 50Z', '#fdfbf4') + P('M196 52 Q250 36 320 40 V48 L200 56Z', '#6ea84d')
    + L('M220 70 l6 60 M240 66 l-4 70 M262 60 l4 80 M286 56 l-3 86 M306 52 l4 90', '#e6e2d6', 2)
    + P('M200 150 L320 150 V160 L196 160Z', '#d9d4c4')
    + briton(214, 50, '#3f7f3a') + briton(226, 48, '#2f74e8') + briton(286, 42, '#a0763c') + briton(300, 42, '#3f7f3a')
    + G('translate(254 45)', C(-8, 0, 4, '#5c3820') + R(-12, -8, 16, 6, '#a0763c', 1) + L('M4 -4 L16 -4', WOOD, 1.4) + E(20, -5, 6, 3.5, '#8a5a35') + C(25, -8, 2.2, '#8a5a35') + L('M17 -3 v4 M23 -3 v4', '#8a5a35', 1.4) + C(-6, -12, 2.4, SKIN))
    + G('translate(70 128) scale(.95)', galley()) + G('translate(150 118) scale(.6)', galley()) + G('translate(26 114) scale(.42)', galley())
    + L('M10 150 q10 -4 20 0 M110 160 q10 -4 20 0 M160 180 q10 -4 20 0 M40 186 q10 -4 20 0', '#8fcbea', 2);
}

// 11. Emperor Claudius riding a big elephant in Britain, soldiers marching beside it.
function claudiusElephant() {
  const roundhouse = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, R(-14, -12, 28, 12, '#c9a070') + P('M-17 -11 L0 -30 L17 -11Z', '#b59255') + R(-3, -9, 6, 9, '#5c3820'));
  return sky('#bfe3f5', '#d9eefa') + cloud(260, 24, 0.9) + cloud(40, 34, 0.7)
    + P('M0 110 Q80 92 170 106 Q250 92 320 104 V150 H0Z', '#a9cf7d') + roundhouse(256, 108, 0.9) + roundhouse(286, 112, 0.7) + roundhouse(30, 106, 0.6)
    + R(0, 140, W, 60, '#8cc266') + P('M0 168 Q160 152 320 168 V200 H0Z', '#d8c39a')
    + G('translate(262 176) scale(.62)', legionary({ crest: 'plume' })) + G('translate(296 180) scale(.62)', legionary({ crest: 'plume', skin: SKIN2 }))
    + G('translate(140 178) scale(2.1)', elephant({ rider: false, blanket: RED, trim: GOLD }))
    // Claudius on its back, wreathed, in a purple cloak, waving
    + G('translate(140 90)', P('M-14 4 L14 4 L12 -22 Q0 -26 -12 -22Z', '#7b3a8c') + L('M-12 -22 L12 -22', GOLD, 1.6)
      + L('M10 -18 Q18 -26 20 -36', '#7b3a8c', 6) + C(20.5, -38, 3.6, SKIN)
      + C(0, -32, 10, SKIN) + P('M-10 -34 Q-8 -44 0 -43 Q8 -44 10 -34 Q5 -38 0 -38 Q-5 -38 -10 -34Z', '#e3ded4')
      + C(-3.5, -32, 1.3, INK) + C(3.5, -32, 1.3, INK) + L('M-3 -27 q3 2 6 0', INK, 1.2)
      + wreath(0, -36, 10.5, 7.5, 0.75))
    + G('translate(40 180) scale(.62)', legionary({ crest: 'plume', skin: SKIN3 }));
}

// 12. Building a road: a trench filled with big stones, small stones and gravel, a curved top and a ditch each side.
function roadBuilding() {
  const r = rng(29);
  const stones = (y0, y1, n, s, cols) => Array.from({ length: n }, () => { const x = 40 + r() * 240, y = y0 + r() * (y1 - y0); return E(x, y, s * (0.8 + r() * 0.6), s * (0.6 + r() * 0.4), cols[Math.floor(r() * cols.length)]); }).join('');
  const digger = (x, y, flip) => G(`translate(${x} ${y}) scale(${flip * 0.5} .5)`, legionary({ shield: false, pilum: false })
    + L('M-24 -46 L-34 -6', WOOD, 3) + P('M-38 -8 L-30 -4 L-32 4 L-40 0Z', '#8d96a3'));
  return sky('#bfe3f5', '#d9eefa') + cloud(60, 20, 0.7) + cloud(250, 16, 0.6)
    + P('M0 70 Q160 50 320 70 V110 H0Z', '#a9cf7d') + P('M150 62 L170 62 L260 110 L60 110Z', '#d8c39a') + L('M160 62 V110', '#c9b48a', 1)
    + R(0, 96, W, 16, '#8cc266')
    // the cut-away: gravel on top, small stones, big stones, in a trench
    + P('M20 112 L300 112 L290 186 L30 186Z', '#7a5a3c')
    + P('M40 156 L280 156 L276 182 L44 182Z', '#8e8676') + stones(160, 180, 30, 7, ['#a39a88', '#8b8372', '#b5ac98'])
    + P('M36 136 L284 136 L281 156 L39 156Z', '#b5ab95') + stones(139, 154, 70, 2.4, ['#9d927b', '#c8bea7', '#857b66'])
    + P('M30 126 Q160 104 290 126 L286 136 L34 136Z', '#d9c9a0') + stones(118, 134, 90, 1, ['#b9a87f', '#efe2bf'])
    + P('M4 112 Q14 132 26 112Z M294 112 Q306 132 316 112Z', '#4f9fd0')
    + digger(26, 110, 1) + digger(296, 110, -1)
    + tag(196, 104 - 2, 'curved top', 160, 115, 'start') + T(160, 132, 'gravel', { size: 10.5 }) + T(160, 151, 'small stones', { size: 10.5 }) + T(160, 174, 'big stones', { size: 10.5 }) + T(14, 140, 'ditch', { size: 10, anchor: 'start' });
}

// 13. Boudica in her chariot: long red-brown hair, a golden torc, a bright cloak and a spear, with her two daughters.
function boudicaChariot() {
  const pony = (x, y, col) => G(`translate(${x} ${y})`, R(-12, -14, 4, 14, shade(col, 0.85), 2) + R(10, -14, 4, 14, shade(col, 0.85), 2) + E(0, -20, 18, 9, col) + R(-14, -14, 4, 14, col, 2) + R(8, -14, 4, 14, col, 2)
    + P('M12 -24 Q18 -40 26 -40 L30 -32 Q24 -30 22 -22Z', col) + E(28, -34, 6, 4, col) + C(26, -37, 1, INK) + P('M14 -28 Q18 -40 24 -42 L20 -34Z', '#3a2419') + P('M-18 -22 Q-26 -18 -24 -8 Q-20 -16 -16 -18Z', '#3a2419'));
  const wheel = (x, y, r) => C(x, y, r, 'none', ` stroke="#6b4226" stroke-width="3"`) + [0, 30, 60, 90, 120, 150].map((a) => { const t = (a * Math.PI) / 180; return L(`M${n1(x - Math.cos(t) * r)} ${n1(y - Math.sin(t) * r)} L${n1(x + Math.cos(t) * r)} ${n1(y + Math.sin(t) * r)}`, '#8a5a35', 1.4); }).join('') + C(x, y, 3, '#5c3820');
  const girl = (x, y, hair) => G(`translate(${x} ${y})`, R(-5, -12, 10, 12, '#2f74e8', 2) + C(0, -16, 5.4, SKIN) + P('M-5.6 -16 Q-6 -23 0 -23 Q6 -23 5.6 -16 L6 -8 L4 -14 L-4 -14 L-6 -8Z', hair) + C(-2, -16, 0.9, INK) + C(2, -16, 0.9, INK));
  return sky('#bfe3f5', '#d9eefa') + cloud(60, 24, 0.8) + cloud(250, 30, 0.7)
    + P('M0 112 Q80 90 170 104 Q250 88 320 100 V150 H0Z', '#a9cf7d') + G('translate(280 104)', R(-12, -10, 24, 10, '#c9a070') + P('M-15 -9 L0 -26 L15 -9Z', '#b59255'))
    + R(0, 140, W, 60, '#8cc266') + L('M20 186 q10 -6 22 0 M290 180 q8 -6 18 0', '#77ad50', 2)
    + E(150, 184, 110, 6, '#000', ' opacity=".1"')
    + pony(230, 182, '#a0763c') + pony(256, 178, '#6b4226')
    + L('M120 162 L230 164', '#6b4226', 3) + L('M216 160 Q236 150 254 158', '#3a2419', 1.2)
    // the chariot: wicker sides, two big wheels
    + P('M70 168 L72 136 Q110 128 144 136 L148 168Z', '#c9a070') + L('M78 140 v26 M90 136 v30 M102 134 v32 M114 134 v32 M126 135 v32 M138 136 v31', '#a07a4a', 1.5) + L('M72 150 Q110 144 146 150', '#a07a4a', 1.5)
    + girl(84, 136, '#b5562a') + girl(98, 134, '#7a3b12')
    // Boudica
    + P('M108 136 L140 136 L144 96 Q124 88 106 96Z', '#2e8b57') + L('M110 104 L142 104 M110 116 L142 116 M116 96 V136 M130 94 V136', '#e0b13a', 1.4, ' opacity=".8"')
    + P('M104 98 Q96 120 100 136 L110 136 Q108 116 114 100Z', '#c0392b') + C(116, 98, 3, GOLD)
    + P('M118 62 Q100 66 94 90 Q90 110 96 130 Q100 114 106 106 Q104 120 112 130 Q112 110 117 94 Q121 82 122 70Z', '#b5562a')
    + R(120, 80, 8, 10, shade(SKIN, 0.86), 3)
    + C(124, 74, 11, SKIN) + P('M112.5 78 Q110 58 125 58 Q137 58 137 70 Q130 64 124 66 Q117 66 116.5 79Z', '#b5562a')
    + C(120, 74, 1.4, INK) + C(128, 74, 1.4, INK) + L('M120 80 q4 2 8 0', INK, 1.3) + L('M117 70 l5 1 M126 71 l5 -1', '#7a3b12', 1.4)
    + P('M115 88 Q124 94 133 88', 'none', ` stroke="${GOLD}" stroke-width="3.6" stroke-linecap="round"`) + C(115, 88, 2.4, GOLD) + C(133, 88, 2.4, GOLD)
    + L('M142 100 L150 96', SKIN, 5) + L('M152 160 L150 30', WOOD, 2.6) + P('M150 24 l-4 10 h8z', '#8d96a3') + C(151, 96, 4, SKIN)
    + wheel(100, 170, 20);
}

// 14. Southern Britain: the Iceni lands, and Colchester, London and St Albans in the order Boudica's army came.
const BRI = (lon, lat) => [20 + (lon + 2.6) * 45, 4 + (53.3 - lat) * 73.8]; // the south-east, close up
const BRI_SMALL = (lon, lat) => [272 + (lon + 2) * 5.2, 82 - (lat - 50) * 8.6]; // the whole island, in the corner
const SCOTLAND = [[-3.6, 54.9], [-5, 54.7], [-4.9, 55.6], [-5.7, 55.4], [-5.5, 56.3], [-5.8, 56.8], [-5.7, 57.6], [-5.2, 58.3], [-5, 58.6], [-3.4, 58.6], [-3, 58.4], [-4, 57.9], [-3.8, 57.6], [-1.8, 57.6], [-2.1, 57.1], [-2.5, 56.6], [-2.8, 56.3], [-3, 56], [-2, 55.9], [-1.6, 55.6], [-1.2, 54.9]];
const ENGLAND = [[-3.57, 54.64], [-3.64, 54.49], [-3.27, 54.05], [-3.05, 54.15], [-2.85, 54.05], [-3.01, 53.92], [-3.05, 53.82], [-3.01, 53.65], [-3, 53.42], [-3.2, 53.4], [-3.1, 53.25], [-3.32, 53.35], [-3.83, 53.33], [-4.09, 53.26], [-4.3, 53.14], [-4.55, 52.95], [-4.77, 52.8], [-4.4, 52.89], [-4.05, 52.72], [-4.05, 52.55], [-4.08, 52.41], [-4.66, 52.1], [-4.98, 52.0], [-5.31, 51.9], [-5.1, 51.7], [-4.93, 51.6], [-4.7, 51.67], [-4.4, 51.7], [-4.3, 51.57], [-3.94, 51.62], [-3.7, 51.48], [-3.27, 51.39], [-3.17, 51.46], [-2.99, 51.55], [-2.5, 51.68], [-2.7, 51.5], [-2.98, 51.35], [-3.05, 51.22], [-3.47, 51.2], [-4.12, 51.21], [-4.2, 51.05], [-4.53, 51.02], [-4.94, 50.54], [-5.08, 50.42], [-5.48, 50.21], [-5.71, 50.07], [-5.2, 49.96], [-4.14, 50.36], [-3.64, 50.22], [-3.41, 50.62], [-2.93, 50.72], [-2.45, 50.61], [-2.06, 50.57], [-1.88, 50.71], [-1.55, 50.75], [-1.4, 50.85], [-1.09, 50.79], [-0.79, 50.72], [-0.37, 50.81], [-0.14, 50.82], [0.25, 50.73], [0.58, 50.85], [0.97, 50.91], [1.18, 51.08], [1.32, 51.12], [1.4, 51.22], [1.42, 51.33], [1.38, 51.39], [1.03, 51.36], [0.76, 51.44], [0.4, 51.48], [0.71, 51.54], [0.95, 51.6], [0.85, 51.72], [0.95, 51.78], [1.15, 51.79], [1.28, 51.94], [1.35, 51.96], [1.57, 52.08], [1.6, 52.15], [1.68, 52.33], [1.75, 52.47], [1.73, 52.61], [1.53, 52.82], [1.3, 52.93], [0.85, 52.96], [0.49, 52.94], [0.4, 52.75], [-0.02, 52.97], [0.33, 53.1], [0.34, 53.14], [0.26, 53.34], [-0.07, 53.57], [-0.33, 53.74], [0.12, 53.58], [-0.16, 53.91], [-0.19, 54.08], [-0.08, 54.12], [-0.4, 54.28], [-0.61, 54.49], [-1.06, 54.62], [-1.18, 54.69], [-1.2, 54.9], [-3.6, 54.9]];
function britainMap() {
  const land = '#cfe3a8', edge = '#9dbb74';
  const [cx, cy] = BRI(0.9, 51.89), [lx, ly] = BRI(-0.12, 51.51), [sx, sy] = BRI(-0.34, 51.75), [ix, iy] = BRI(0.95, 52.62);
  const flame = (x, y) => P(`M${x} ${y - 13} Q${x + 6} ${y - 6} ${x + 3} ${y - 2} Q${x} ${y} ${x - 3} ${y - 2} Q${x - 6} ${y - 6} ${x} ${y - 13}Z`, '#ff8a3d') + P(`M${x} ${y - 9} Q${x + 3} ${y - 5} ${x + 1.5} ${y - 3} Q${x} ${y - 2} ${x - 1.5} ${y - 3} Q${x - 3} ${y - 5} ${x} ${y - 9}Z`, '#ffd166');
  const marker = (x, y, n) => flame(x, y - 5) + C(x, y, 6.5, '#b3261e', ' stroke="#fff" stroke-width="1.6"') + T(x, y + 3.6, n, { size: 9.5, fill: '#fff', halo: '#b3261e' });
  const thames = line([[-1.25, 51.75], [-0.97, 51.46], [-0.5, 51.48], [-0.12, 51.51], [0.3, 51.47], [0.6, 51.5]].map(([a, b]) => BRI(a, b)));
  const small = (pts) => poly(pts.map(([a, b]) => BRI_SMALL(a, b)));
  const [bx0, by0] = BRI_SMALL(-2.6, 53.3), [bx1, by1] = BRI_SMALL(2, 50.7);
  return R(0, 0, W, H, '#8fcbea') + L('M250 140 q10 -4 20 0 M270 178 q10 -4 20 0 M236 108 q10 -4 20 0', '#b5def3', 2)
    + P(mp2(ENGLAND), land, ` stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"`) + E(...BRI(-1.3, 50.67), 16, 7, land, ` stroke="${edge}" stroke-width="1.2"`)
    + L(thames, '#5aa8d6', 2.6)
    + P(`M${n1(ix - 30)} ${n1(iy - 4)} Q${n1(ix - 4)} ${n1(iy - 26)} ${n1(ix + 26)} ${n1(iy - 12)} Q${n1(ix + 32)} ${n1(iy + 12)} ${n1(ix)} ${n1(iy + 22)} Q${n1(ix - 28)} ${n1(iy + 18)} ${n1(ix - 30)} ${n1(iy - 4)}Z`, '#e8b923', ' opacity=".35"')
    + T(ix - 2, iy + 4, 'Iceni', { size: 11, fill: '#7a5a10' })
    + L(`M${n1(ix - 6)} ${n1(iy + 20)} Q${n1(cx - 8)} ${n1(cy - 24)} ${n1(cx - 1)} ${n1(cy - 18)}`, '#b3261e', 2.2, ' stroke-dasharray="0.1 5"')
    + L(`M${n1(cx - 6)} ${n1(cy + 4)} Q${n1((cx + lx) / 2)} ${n1((cy + ly) / 2 + 12)} ${n1(lx + 7)} ${n1(ly + 1)} M${n1(lx - 4)} ${n1(ly - 6)} Q${n1(lx - 10)} ${n1(ly - 12)} ${n1(sx - 2)} ${n1(sy + 7)}`, '#b3261e', 2.2, ' stroke-dasharray="0.1 5"')
    + marker(cx, cy, '1') + marker(lx, ly, '2') + marker(sx, sy, '3')
    + T(cx + 10, cy + 4, 'Colchester', { anchor: 'start', size: 12 }) + T(lx + 10, ly + 14, 'London', { anchor: 'start', size: 12 }) + T(sx - 10, sy + 4, 'St Albans', { anchor: 'end', size: 12 })
    + T(276, 124, 'North Sea', { size: 10.5, fill: '#1d5f8a', halo: '#c6e7f7' })
    // the whole of Britain, small, with the close-up marked
    + R(250, 4, 66, 86, '#b9e0f3', 6) + P(small(ENGLAND), land, ` stroke="${edge}" stroke-width=".8"`) + P(small(SCOTLAND), land, ` stroke="${edge}" stroke-width=".8"`)
    + R(bx0, by0, bx1 - bx0, by1 - by0, 'none', 0, ' stroke="#b3261e" stroke-width="1.6"');
}
const mp2 = (pts) => poly(pts.map(([lo, la]) => BRI(lo, la)));

// 15. Hadrian's Wall seen from the north: the ditch in front, the wall along the crags, a milecastle gate and a turret.
function hadriansWall() {
  const ridge = (dy) => `M0 ${112 + dy} Q40 ${92 + dy} 90 ${100 + dy} Q140 ${108 + dy} 180 ${88 + dy} Q230 ${70 + dy} 270 ${84 + dy} Q300 ${92 + dy} 320 ${80 + dy}`;
  const sentry = (x, y) => G(`translate(${x} ${y}) scale(.17)`, legionary({ crest: 'plume' }));
  return sky('#bfe3f5', '#d9eefa') + cloud(60, 22, 0.9) + cloud(220, 18, 0.7)
    + P('M0 70 Q80 54 160 64 Q240 50 320 60 V120 H0Z', '#b7d39a')
    + P(`${ridge(0)} V200 H0Z`, '#8fc066') + P(`${ridge(0)} V${130} Q240 120 180 128 Q120 136 60 134 Q30 132 0 140Z`, '#9a9a88')
    + L('M20 120 l4 26 M44 108 l-3 30 M70 104 l5 28 M110 104 l-4 30 M140 102 l3 30 M200 86 l-4 40 M230 80 l5 40 M252 84 l-3 36 M290 88 l4 34 M306 84 l-2 36', '#7f7f70', 2)
    + P('M0 136 Q60 128 120 136 Q180 126 240 124 Q290 122 320 128 V140 Q240 134 160 142 Q80 146 0 150Z', '#86b562')
    + L(ridge(-6), '#c8bda4', 14, ' stroke-linecap="butt"') + L(ridge(-11), '#ddd3bd', 2.5) + L(ridge(-6), '#9a8f78', 1, ' stroke-dasharray="4 3"')
    // a turret and a milecastle with its gate facing north
    + R(70, 80, 18, 22, '#c8bda4') + R(76, 88, 6, 8, '#6f6f62') + [70, 76, 82].map((x) => R(x, 76, 4, 5, '#c8bda4')).join('')
    + R(160, 70, 52, 30, '#cfc4ab') + R(180, 82, 12, 18, '#5c4a38', 6) + R(174, 58, 24, 14, '#c8bda4') + [174, 181, 188, 195].map((x) => R(x, 54, 3.5, 5, '#c8bda4')).join('') + R(183, 62, 6, 6, '#6f6f62')
    + L('M160 70 v30 M212 70 v30', '#a99d84', 1.4)
    + sentry(178, 58) + sentry(98, 102) + sentry(262, 80)
    // the ditch in front of the wall, and the open land to the north
    + P('M0 150 Q80 136 160 146 Q240 138 320 144 L320 156 Q240 150 160 158 Q80 148 0 162Z', '#5f8a3e') + L('M0 150 Q80 136 160 146 Q240 138 320 144', '#a7cf7d', 2)
    + [[40, 176], [70, 184], [250, 178], [280, 186]].map(([x, y]) => L(`M${x - 3} ${y + 2} v4 M${x + 3} ${y + 2} v4`, INK, 1.2) + E(x, y, 7, 4.6, '#f4f2ea') + C(x + 7, y - 1, 2.4, INK)).join('')
    + grassTufts([[120, 190], [180, 186], [10, 194], [306, 196]]);
}

// 16. A Vindolanda writing tablet: a thin slice of wood, folded down the middle, with lines of ink.
function writingTablet() {
  const r = rng(41);
  const ink = (x0, y0, w, rows) => Array.from({ length: rows }, (_, i) => {
    let d = `M${x0} ${y0 + i * 14}`, x = x0;
    while (x < x0 + w - 8) { const s = 3 + r() * 5, up = 3 + r() * 5; d += ` q${n1(s / 2)} ${n1(-up)} ${n1(s)} 0`; x += s; if (r() < 0.15) { x += 4; d += ` m4 0`; } }
    return L(d, '#2b2118', 1.3);
  }).join('');
  return R(0, 0, W, H, '#8a5a35') + [20, 52, 88, 126, 160, 198].map((y) => L(`M0 ${y} Q160 ${y + 6} 320 ${y}`, '#7a4c2c', 2)).join('')
    + G('translate(160 98) rotate(-3)', R(-128, -64, 256, 128, '#000', 5, ' opacity=".18" transform="translate(4 5)"') + R(-128, -64, 256, 128, '#e6cf9f', 5)
      + L('M-120 -40 Q-60 -36 0 -42 M-120 20 Q-60 26 0 18 M8 -30 Q60 -26 120 -32 M8 40 Q60 46 120 38', '#d8bd88', 1.2)
      + L('M0 -64 V64', '#c4a46e', 1.6) + C(-124, -2, 2, '#a07a4a') + C(124, -2, 2, '#a07a4a')
      + ink(-116, -44, 104, 7) + ink(12, -44, 104, 5) + L('M14 30 q10 -6 20 0 q10 6 20 -2 q8 -4 16 2', '#2b2118', 1.6))
    + G('translate(286 168)', E(0, 6, 15, 5, '#3a2a1c') + P('M-13 6 L-13 -10 Q0 -16 13 -10 L13 6Z', '#6b5a48') + E(0, -10, 13, 4.5, '#2b2118'))
    + G('translate(36 176) rotate(-30)', R(-2, -40, 4, 36, '#c9a070', 1.5) + P('M-2 -4 L2 -4 L0.5 6 L-0.5 6Z', '#8d96a3'));
}

// 17. The Great Bath at Bath: a steaming green pool under a great vaulted roof, with the floor heating shown cut away.
function baths() {
  const steam = [[56, 128], [98, 120], [146, 126], [196, 118], [244, 126]].map(([x, y]) => L(`M${x} ${y} q-7 -9 0 -18 q7 -9 0 -18`, '#fff', 3.4, ' opacity=".6"')).join('');
  const bather = (x, y, skin, hair) => G(`translate(${x} ${y})`, E(0, 3, 11, 3.4, '#5fbfb0', ' opacity=".7"') + C(0, -6, 6.4, skin) + P('M-6.4 -7 Q-5.5 -13.5 0 -13 Q5.5 -13.5 6.4 -7 Q3 -10 0 -9.5 Q-3 -10 -6.4 -7Z', hair) + C(-2.2, -6, 1, INK) + C(2.2, -6, 1, INK) + L('M-1.8 -2.8 q1.8 1.3 3.6 0', INK, 1));
  const pier = (x) => R(x, 52, 20, 92, '#efe3c8') + R(x - 3, 48, 26, 7, '#e1d1ae') + R(x - 3, 138, 26, 8, '#d9c7a0') + R(x + 15, 55, 5, 83, '#dccfb3');
  return R(0, 0, W, H, '#e8dcc0')
    // the great vaulted roof, with a round window letting in the daylight
    + P('M0 70 Q160 -30 320 70 V0 H0Z', '#d2c09a') + L('M0 70 Q160 -30 320 70', '#bba67c', 4) + L('M40 52 Q160 -6 280 52', '#c4b18a', 2)
    + C(160, 24, 12, '#bfe3f5', ' stroke="#bba67c" stroke-width="3"') + P('M150 34 L126 140 L194 140 L170 34Z', '#fff', ' opacity=".18"')
    // the back wall: arches into the warm rooms beyond
    + R(0, 64, W, 80, '#e6d8b8') + [40, 130, 220].map((x) => P(`M${x} 140 V96 Q${x + 30} 66 ${x + 60} 96 V140Z`, '#a88f66') + P(`M${x + 8} 140 V100 Q${x + 30} 78 ${x + 52} 100 V140Z`, '#8e7552')).join('')
    + G('translate(160 118)', C(0, -10, 9, '#d9a441') + [0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => { const t = (a * Math.PI) / 180; return L(`M${n1(Math.cos(t) * 9)} ${n1(-10 + Math.sin(t) * 9)} L${n1(Math.cos(t) * 14)} ${n1(-10 + Math.sin(t) * 14)}`, '#d9a441', 2.4); }).join('') + C(-3, -11, 1.2, '#7a5a10') + C(3, -11, 1.2, '#7a5a10') + L('M-3 -6 q3 2 6 0', '#7a5a10', 1.2))
    + pier(4) + pier(96) + pier(204) + pier(296)
    // the green pool of warm spring water, with steps along the front
    + R(0, 144, W, 56, '#cdbb96') + P('M10 150 L310 150 L300 186 L20 186Z', '#3f9e93') + P('M10 150 L310 150 L307 156 L13 156Z', '#bfe6dd', ' opacity=".5"')
    + L('M50 168 q12 -4 24 0 M150 176 q12 -4 24 0 M226 164 q12 -4 24 0', '#8fd1c6', 2)
    + R(20, 186, 280, 6, '#b8a47c') + R(26, 192, 268, 8, '#a8946c')
    + bather(84, 168, SKIN, '#6b4226') + bather(190, 162, SKIN3, '#211915') + bather(252, 176, SKIN2, '#b5562a')
    + G('translate(34 150)', R(-6, -4, 5, 12, SKIN) + R(1, -4, 5, 12, SKIN) + P('M-8 -22 L8 -22 L9 -2 L-9 -2Z', '#f4efe2') + C(0, -28, 6.4, SKIN) + P('M-6.4 -29 Q-5.5 -35.5 0 -35 Q5.5 -35.5 6.4 -29 Q3 -32 0 -31.5 Q-3 -32 -6.4 -29Z', '#3a2419') + C(-2.2, -28, 1, INK) + C(2.2, -28, 1, INK) + L('M-1.8 -24.8 q1.8 1.3 3.6 0', INK, 1))
    + steam;
}

// 18. A mosaic: a boy riding a dolphin over the waves, made of thousands of tiny cubes, with a pattern border.
function mosaic() {
  const grout = `<pattern id="ra-tess" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0 H4 M0 0 V4" stroke="#f3ead6" stroke-width=".55" fill="none" opacity=".7"/></pattern>`;
  const border = Array.from({ length: 12 }, (_, i) => R(54 + i * 18, 14, 10, 10, i % 2 ? '#b3261e' : '#2f5a8a') + R(54 + i * 18, 176, 10, 10, i % 2 ? '#2f5a8a' : '#b3261e')).join('')
    + Array.from({ length: 8 }, (_, i) => R(46, 30 + i * 18, 10, 10, i % 2 ? '#b3261e' : '#2f5a8a') + R(264, 30 + i * 18, 10, 10, i % 2 ? '#2f5a8a' : '#b3261e')).join('');
  return `<defs>${grout}</defs>` + R(0, 0, W, H, '#7a5a3c') + R(36, 4, 248, 192, '#efe2c4', 3)
    + border + R(64, 32, 192, 136, '#f6eedb') + R(64, 32, 192, 136, 'none', 0, ' stroke="#3b3a4a" stroke-width="3"')
    + [0, 1, 2, 3].map((i) => L(`M${70 + i * 46} 156 q11 -10 22 0 q11 10 22 0`, '#2f5a8a', 4)).join('') + [0, 1, 2, 3].map((i) => L(`M${80 + i * 44} 140 q10 -8 20 0`, '#5f9fd0', 3)).join('')
    // the dolphin, leaping to the right: a curved back, a beak and a smile
    + P('M80 120 Q96 84 146 80 Q196 76 216 90 Q224 95 226 100 Q238 100 246 104 Q240 110 226 110 Q204 126 158 128 Q118 130 98 122 Q90 134 76 142 Q82 128 80 120Z', '#3b6e8f')
    + P('M98 122 Q130 126 158 124 Q194 122 214 110 Q190 116 158 117 Q126 118 100 114Z', '#e9d9a8')
    + P('M124 84 Q130 70 146 66 Q138 74 144 82Z', '#2f5a8a') + P('M150 124 L144 140 L164 126Z', '#2f5a8a')
    + P('M82 120 Q70 104 58 106 Q68 116 70 124 Q64 132 58 142 Q72 138 84 124Z', '#2f5a8a') + C(212, 96, 3, '#1c1a33') + L('M226 107 q8 1 15 -2', '#1c1a33', 1.4)
    // the boy on its back, one arm up
    + G('translate(168 82)', P('M-12 0 Q-10 -22 2 -24 Q12 -22 12 0Z', '#b3261e') + L('M8 -18 Q20 -30 22 -42', SKIN2, 5) + C(22.5, -44, 3, SKIN2)
      + L('M-8 -4 Q-14 6 -10 16', SKIN2, 5) + C(0, -32, 10, SKIN2) + P('M-10 -34 Q-8 -44 0 -43 Q8 -44 10 -34 Q4 -38 0 -37 Q-4 -38 -10 -34Z', '#3a2419') + C(-3.5, -32, 1.4, INK) + C(3.5, -32, 1.4, INK) + L('M-2.5 -27.5 q2.5 1.6 5 0', '#7a3b2a', 1.1))
    + R(64, 32, 192, 136, 'url(#ra-tess)') + R(36, 4, 248, 192, 'url(#ra-tess)', 3, ' opacity=".6"')
    + [[18, 40], [24, 60], [14, 150], [296, 70], [304, 140], [300, 160]].map(([x, y], i) => R(x, y, 6, 6, ['#b3261e', '#2f5a8a', '#e9d9a8', '#3b6e8f', '#e0b13a', '#f6eedb'][i], 1, ` transform="rotate(${i * 17} ${x + 3} ${y + 3})"`)).join('');
}

// 19. An aqueduct like the Pont du Gard: three rows of arches carrying a water channel across a river valley.
function aqueduct() {
  const stone = '#e3c98f', shadow = '#c4a76a', dark = '#8f7a52';
  const tier = (x0, x1, y, h, n, pier) => {
    const w = (x1 - x0) / n;
    let d = `M${x0} ${y} H${x1} V${y + h} H${x0}Z`;
    for (let i = 0; i < n; i++) { const ax = x0 + i * w + pier / 2, aw = w - pier, r = aw / 2; d += ` M${n1(ax)} ${y + h} V${n1(y + h - Math.max(0, h - 6 - r))} A${n1(r)} ${n1(r)} 0 0 1 ${n1(ax + aw)} ${n1(y + h - Math.max(0, h - 6 - r))} V${y + h}Z`; }
    return P(d, stone, ' fill-rule="evenodd"') + R(x0, y, x1 - x0, 3, shadow);
  };
  return sky('#bfe3f5') + cloud(70, 24, 0.9) + cloud(260, 20, 0.7)
    + P('M0 110 Q80 84 160 100 Q240 82 320 104 V200 H0Z', '#a9cf7d') + P('M0 150 Q80 130 160 146 Q240 128 320 150 V200 H0Z', '#93c26a')
    + P('M0 48 Q30 44 56 76 Q74 110 92 200 H0Z', '#8fbf5f') + P('M320 48 Q290 44 264 76 Q246 110 228 200 H320Z', '#8fbf5f')
    + P('M84 178 Q160 164 236 178 L250 200 H70Z', '#4f9fd0') + L('M120 186 q10 -4 20 0 M180 190 q10 -4 20 0', '#a9dcf5', 2)
    + tier(78, 242, 124, 62, 6, 9) + tier(40, 280, 72, 52, 11, 7) + tier(22, 298, 50, 22, 30, 3)
    + R(20, 44, 280, 7, shadow) + R(20, 42, 280, 3, dark) + L('M24 47 H296', '#5aa8d6', 2.4)
    + L('M40 72 H280 M78 124 H242', dark, 1.2)
    + G('translate(150 42)', C(0, -9, 3, SKIN) + R(-3, -6, 6, 7, '#2f74e8', 1) + L('M-2 1 v4 M2 1 v4', INK, 1.2))
    + bird(150, 20) + bird(166, 14, 0.8);
}

// 20. The months: a calendar of the year, July and August picked out with Julius Caesar and Augustus.
function months() {
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'July', 'August', 'Sep', 'Oct', 'Nov', 'Dec'];
  const head = (x, y, hair) => C(x, y, 8, SKIN) + P(`M${x - 8} ${y - 2} Q${x - 7} ${y - 10} ${x} ${y - 9.5} Q${x + 7} ${y - 10} ${x + 8} ${y - 2} Q${x + 4} ${y - 6} ${x} ${y - 5.5} Q${x - 4} ${y - 6} ${x - 8} ${y - 2}Z`, hair)
    + wreath(x, y - 3, 8.5, 6.5, 0.62) + C(x - 3, y, 1, INK) + C(x + 3, y, 1, INK) + L(`M${x - 2.5} ${y + 3.5} q2.5 1.6 5 0`, INK, 1);
  let o = R(0, 0, W, H, '#c9b48a') + R(14, 10, 292, 180, '#fbf6e9', 8) + R(14, 10, 292, 24, '#b3261e', 8) + R(14, 26, 292, 8, '#b3261e')
    + [60, 120, 200, 260].map((x) => C(x, 12, 4, '#7a5a3c')).join('');
  names.forEach((nm, i) => {
    const col = i % 4, row = Math.floor(i / 4), x = 24 + col * 70, y = 42 + row * 48, big = i === 6 || i === 7;
    o += R(x, y, 64, 42, big ? '#ffe8a3' : '#efe7d4', 5, big ? ` stroke="${GOLD}" stroke-width="2.5"` : '');
    if (big) o += head(x + 14, y + 22, i === 6 ? '#6b5a48' : '#7a4a2a') + T(x + 42, y + 26, nm, { size: nm.length > 5 ? 10.5 : 13, fill: '#7a1414', halo: '#ffe8a3' });
    else { o += T(x + 32, y + 18, nm, { size: 12, halo: '#efe7d4' }); for (let k = 0; k < 7; k++) o += R(x + 8 + k * 7, y + 26, 4, 4, '#d6cbb2', 1) + R(x + 8 + k * 7, y + 33, 4, 4, '#d6cbb2', 1); }
  });
  return o;
}

const sky = (c1) => R(0, 0, W, H, c1);

const ART = {
  'wolf-twins': ['The she-wolf with the twins Romulus and Remus by the river', wolfTwins],
  'seven-hills': ['Seven green hills beside the River Tiber, with a village of huts', sevenHills],
  senate: ['Senators in white togas with purple stripes, meeting in the Senate', senate],
  'eagle-standard': ['A Roman standard with a golden eagle', eagleStandard],
  legionary: ['A Roman legionary, labelled: helmet, armour, shield, sword, javelin and sandals', legionaryLabelled],
  testudo: ['Roman soldiers in the tortoise: shields locked together in front and overhead', testudo],
  'med-map': ['A map of Hannibal’s march from Spain over the Alps into Italy', medMap],
  'alps-elephants': ['Hannibal’s army and elephants climbing through the snowy Alps', alpsElephants],
  caesar: ['Julius Caesar in his laurel wreath and red cloak, pointing across the sea', caesar],
  'ships-cliffs': ['Roman ships near the white cliffs of Britain, with British warriors on top', shipsCliffs],
  'claudius-elephant': ['Emperor Claudius riding an elephant in Britain', claudiusElephant],
  'road-building': ['Roman soldiers building a road: a trench filled with big stones, small stones and gravel', roadBuilding],
  'boudica-chariot': ['Boudica in her chariot with her daughters, holding a spear', boudicaChariot],
  'britain-map': ['A map of southern Britain with Colchester, London and St Albans', britainMap],
  'hadrians-wall': ['Hadrian’s Wall along the hills, with a milecastle, a turret and a ditch', hadriansWall],
  'writing-tablet': ['A thin wooden writing tablet with lines of ink, from Vindolanda', writingTablet],
  baths: ['The Roman baths at Bath, with steam rising from the warm water', baths],
  mosaic: ['A Roman mosaic of a boy riding a dolphin', mosaic],
  aqueduct: ['A Roman aqueduct carrying water across a valley on three rows of arches', aqueduct],
  months: ['A calendar with July and August picked out', months],
};
export const ART_IDS = Object.keys(ART);

/** One article picture as an SVG string (320 × 200), or '' for an unknown id. */
export function romanArt(id) {
  const a = ART[id];
  return a ? pic(a[0], a[1]()) : '';
}

// --- the fort ------------------------------------------------------------------------------
// A playing-card-shaped fort seen from the front gate, a little from above: plan coordinates (u
// across, v from the back wall to the front) are squashed into the picture by SQ, and each building
// is a box whose roof sits `h` above its footprint and whose front wall shows below the roof.

const FW = 360, FH = 300, FX = 180, FY = 148, SQ = 0.7;
const fx = (u) => FX + u, fy = (v) => FY + v * SQ;
const ROOF = '#c8643b', ROOFD = '#a84f2c', WALLF = '#efe3c8', STONE = '#d8cbb0', STONED = '#b9ab8c';
/** A box on the plan: roof `h` up, with its front wall below. */
function box(u0, v0, u1, v1, h, roof, front, more = '') {
  return R(fx(u0), fy(v1) - h, u1 - u0, h, front, 0, more) + R(fx(u0), fy(v0) - h, u1 - u0, (v1 - v0) * SQ, roof, 0, more);
}
const rrect = (u0, v0, u1, v1, r) => `M${u0 + r} ${v0} H${u1 - r} A${r} ${r} 0 0 1 ${u1} ${v0 + r} V${v1 - r} A${r} ${r} 0 0 1 ${u1 - r} ${v1} H${u0 + r} A${r} ${r} 0 0 1 ${u0} ${v1 - r} V${v0 + r} A${r} ${r} 0 0 1 ${u0 + r} ${v0}Z`;
const plan = (body, dy = 0) => G(`translate(${FX} ${FY + dy}) scale(1 ${SQ})`, body);
const U = 140, V = 156, RAD = 26;
// the barrack rows: [u0, u1, v0] (each block 14 deep); filled in this order, nearest the front gate first
const BARRACKS = [
  [-128, -10, 108], [10, 128, 108], [-128, -10, 74], [10, 128, 74], [-128, -10, 40], [10, 128, 40],
  [-128, -10, -104], [10, 128, -104], [-128, -10, -138], [10, 128, -138],
];
function barrack([u0, u1, v0], full) {
  const v1 = v0 + 14, h = 7, rd = (v1 - v0) * SQ / 2;
  const roofBack = full ? '#d27448' : '#c9c3b8', roofFront = full ? '#b2552f' : '#b3ada2', face = full ? WALLF : '#ddd8ce';
  let o = R(fx(u0), fy(v1) - h, u1 - u0, h, face) + R(fx(u0), fy(v0) - h, u1 - u0, rd, roofBack) + R(fx(u0), fy(v0) - h + rd, u1 - u0, rd, roofFront)
    + R(fx(u0) - 1, fy(v0) - h - 1.5, 16, rd * 2 + 1.5, full ? '#d27448' : '#c9c3b8') // the centurion's rooms at the end, a little taller
    + R(fx(u0) - 1, fy(v1) - h - 1.5, 16, h + 1.5, face);
  const n = 10, step = (u1 - u0 - 18) / n;
  for (let i = 0; i < n; i++) o += R(fx(u0) + 19 + i * step + step / 2 - 1.6, fy(v1) - 4.4, 3.2, 4.4, full ? '#6b4226' : '#b8b0a2');
  if (full) for (let i = 0; i < n; i++) o += G(`translate(${n1(fx(u0) + 19 + i * step + step / 2)} ${n1(fy(v1) + 7)}) scale(.55)`, miniRoman(''));
  return full ? o : `<g opacity=".6">${o}</g>`;
}
function tower(u, v, w = 14, d = 12, h = 20) {
  return box(u - w / 2, v - d / 2, u + w / 2, v + d / 2, h, STONE, '#cbbd9e') + [0, 1, 2].map((i) => R(fx(u - w / 2) + i * (w / 3) + 0.5, fy(v - d / 2) - h - 3, w / 3 - 2, 3.5, STONE)).join('')
    + R(fx(u) - 1.5, fy(v + d / 2) - h + 4, 3, 5, '#6f6552');
}
function wallLoop(half) {
  // the wall as a stack of outlines (its face), then its walkway on top; half: 'back' | 'front'
  const d = half === 'back'
    ? `M${-U} 0 V${-V + RAD} A${RAD} ${RAD} 0 0 1 ${-U + RAD} ${-V} H${U - RAD} A${RAD} ${RAD} 0 0 1 ${U} ${-V + RAD} V0`
    : `M${U} 0 V${V - RAD} A${RAD} ${RAD} 0 0 1 ${U - RAD} ${V} H${-U + RAD} A${RAD} ${RAD} 0 0 1 ${-U} ${V - RAD} V0`;
  let o = '';
  for (let k = 0; k <= 9; k += 1.5) o += plan(`<path d="${d}" fill="none" stroke="${k < 9 ? STONED : STONE}" stroke-width="7" vector-effect="non-scaling-stroke"/>`, -k);
  return o + plan(`<path d="${d}" fill="none" stroke="#a99c80" stroke-width="2" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`, -12);
}
function gate(u, v, front = false) {
  if (u === 0) { // in the back or front wall: two towers with an arched gateway between
    return tower(-16, v, 14, 14, 22) + tower(16, v, 14, 14, 22) + R(fx(-9), fy(v + 5) - 18, 18, 6, '#cbbd9e')
      + (front ? P(`M${fx(-8)} ${fy(v + 7)} V${fy(v + 7) - 9} Q${FX} ${fy(v + 7) - 15} ${fx(8)} ${fy(v + 7) - 9} V${fy(v + 7)}Z`, '#5c4a38') + L(`M${FX} ${fy(v + 7) - 12} V${fy(v + 7)}`, '#3f3226', 1) : '');
  }
  return tower(u, v - 12, 12, 12, 18) + tower(u, v + 12, 12, 12, 18);
}

/** The fort with `filled` (0–10) of its ten barrack blocks full of warriors. labels: false for a thumbnail. */
export function fortSVG({ filled = 0, labels = true } = {}) {
  const full = Math.max(0, Math.min(10, Math.round(+filled || 0)));
  const ditch = plan(`<path d="${rrect(-U - 18, -V - 18, U + 18, V + 18, RAD + 18)}" fill="none" stroke="#6f9a4a" stroke-width="12" vector-effect="non-scaling-stroke"/><path d="${rrect(-U - 18, -V - 18, U + 18, V + 18, RAD + 18)}" fill="none" stroke="#5c8a3c" stroke-width="3" vector-effect="non-scaling-stroke"/>`);
  const ground = plan(`<path d="${rrect(-U, -V, U, V, RAD)}" fill="#e6d7b0"/>`)
    + R(fx(-8), fy(-V), 16, (2 * V) * SQ, '#f1e6c9') + R(fx(-U), fy(18), 2 * U, 16 * SQ, '#f1e6c9');
  // the middle range: commander's house, headquarters, granaries
  const hq = box(-36, -60, 36, 16, 8, ROOF, WALLF) + R(fx(-24), fy(-44) - 8, 48, 26, '#f1e6c9') + box(-36, -60, 36, -48, 13, ROOFD, WALLF)
    + box(-8, -66, 8, -56, 16, ROOFD, WALLF) + R(fx(-6), fy(16) - 7, 12, 7, '#6b4a30');
  const house = box(-128, -56, -48, 12, 7, ROOF, WALLF) + R(fx(-116), fy(-42) - 7, 56, 22, '#9fcf7a') + C(fx(-88), fy(-28) - 7, 3, '#5aa8d6');
  const granary = (u0) => box(u0, -56, u0 + 34, 12, 11, '#bb5a34', '#e8dcc0') + [0, 1, 2, 3, 4].map((i) => R(fx(u0) + 2 + i * 7.4, fy(12) - 11, 2.4, 11, '#cdbd98')).join('') + R(fx(u0) + 4, fy(-22) - 11, 26, 1.4, '#9a4626');
  const order = BARRACKS.map((b, i) => [b, i < full]);
  const back = order.filter(([b]) => b[2] < 0).sort((a, b) => a[0][2] - b[0][2]).map(([b, f]) => barrack(b, f)).join('');
  const front = order.filter(([b]) => b[2] > 0).sort((a, b) => a[0][2] - b[0][2]).map(([b, f]) => barrack(b, f)).join('');
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const towers = (vs) => corners.filter(([, sv]) => vs === sv).map(([su, sv]) => tower(su * (U - 8), sv * (V - 8), 14, 12, 18)).join('');
  const lab = labels
    ? T(FX, fy(-24) - 18, 'Headquarters', { size: 11 }) + T(fx(-88), fy(-14), 'Commander’s house', { size: 10.5 }) + T(fx(84), fy(-18), 'Granaries', { size: 11 })
      + T(fx(-69), fy(-138) - 12, 'Barracks', { size: 11 }) + T(FX, FH - 6, 'Main gate', { size: 11 })
      + tag(44, FH - 8, 'Ditch', fx(-112), fy(V + 18) + 1, 'end') + tag(316, FH - 8, 'Wall', fx(104), fy(V) + 2, 'start')
    : '';
  const warriors = full * 10;
  return `<svg viewBox="0 0 ${FW} ${FH}" role="img" aria-label="A Roman fort with ${full} of its 10 barrack blocks full: ${warriors} warriors" xmlns="http://www.w3.org/2000/svg">`
    + R(0, 0, FW, FH, '#9cc96b') + grassTufts([[20, 20], [340, 30], [24, 250], [336, 240], [300, 14]], '#86b45a')
    + ditch + ground + wallLoop('back') + gate(0, -V) + towers(-1) + gate(-U, 26) + gate(U, 26)
    + back + house + hq + granary(44) + granary(88) + front
    + wallLoop('front') + towers(1) + gate(0, V, true)
    + lab + '</svg>';
}

// --- the battle ----------------------------------------------------------------------------
// A toy battlefield: his legion on the left, one figure for every 5 warriors (20 slots, the empty
// ones shown as bare stands), and Carthage on the right with the same 20 figures (100 soldiers) and
// three war elephants. 'held': the Carthaginians stand firm and the Romans step back; 'won': the
// Carthaginians march away and the eagle is raised.

const BW = 400, BH = 240, ROWS = [138, 160, 182, 204];
export function battleSVG({ romans = 0, phase = 'ready' } = {}) {
  const n = Math.max(0, Math.min(20, Math.ceil((+romans || 0) / 5)));
  const won = phase === 'won', held = phase === 'held';
  const rx = held ? -16 : won ? 14 : 0, cxShift = won ? 46 : 0;
  // slots fill from the front file (nearest the enemy) back, top to bottom
  const slots = [];
  for (let col = 4; col >= 0; col--) for (let row = 0; row < 4; row++) slots.push([46 + col * 24 + row * 5, ROWS[row]]);
  const placed = slots.map(([x, y], i) => [x, y, i < n]).sort((a, b) => a[1] - b[1]);
  const romansSvg = placed.map(([x, y, on]) => on ? G(`translate(${x + rx} ${y})`, miniRoman()) : E(x + rx, y + 0.6, 8.5, 2.4, '#6f9a4a', ' stroke="#4f7f35" stroke-width="1" stroke-dasharray="2 2"')).join('');
  // the eagle-bearer behind the legion: raised high when Rome wins
  const raise = won ? -26 : 0;
  const eagle = G(`translate(${22 + (won ? rx : 0)} 176)`, miniRoman()
    + L(`M7 -14 V${-60 + raise}`, WOOD, 2.6) + C(5.5, -14, 2.4, SKIN)
    + G(`translate(7 ${-62 + raise}) scale(.8)`, P('M0 0 Q-14 -8 -22 -26 Q-10 -24 -3 -14Z M0 0 Q14 -8 22 -26 Q10 -24 3 -14Z', '#e8b923')
      + L('M-4 -6 Q-12 -12 -16 -22 M4 -6 Q12 -12 16 -22', '#b8862a', 1.2) + E(0, -3, 4.6, 7.5, '#f0c43a') + C(1.5, -12, 4, '#f0c43a') + P('M5 -13 l6 2 l-5 2.5z', '#d9a21b') + C(2.4, -13, 0.8, INK) + R(-8, 5, 16, 3, GOLD, 1))
    + (won ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const t = (a * Math.PI) / 180, cy = -70 + raise; return L(`M${n1(7 + Math.cos(t) * 20)} ${n1(cy + Math.sin(t) * 20)} L${n1(7 + Math.cos(t) * 27)} ${n1(cy + Math.sin(t) * 27)}`, '#ffd166', 2.4); }).join('') : ''));
  const facing = won ? 1 : -1;
  const cs = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) cs.push([282 + col * 22 + row * 5, ROWS[row]]);
  const elephants = [[238, 150], [244, 176], [250, 202]];
  const items = [...cs.map(([x, y]) => [y, G(`translate(${x} ${y})`, miniCarthaginian('#4f7f35', facing))]), ...elephants.map(([x, y]) => [y + 0.5, G(`translate(${x} ${y}) scale(${won ? 0.62 : -0.62} .62)`, elephant({ rider: true, blanket: '#6a3d9a', base: '#4f7f35' }))])];
  let carth = items.sort((a, b) => a[0] - b[0]).map(([, s]) => s).join('');
  // retreating: the whole army turned round and smaller, marching off towards the hills on the right
  if (won) carth = G(`translate(${BW - 6} 112) scale(.62) translate(${-BW + 40} -118)`, carth);
  const dust = won ? [[268, 196], [300, 172], [286, 150], [320, 204]].map(([x, y]) => C(x, y, 7, '#e8dcc0', ' opacity=".8"') + C(x - 9, y + 2, 4.5, '#e8dcc0', ' opacity=".7"') + C(x + 8, y + 1, 5, '#e8dcc0', ' opacity=".7"')).join('') : '';
  const stepBack = held ? [150, 172, 194].map((y) => L(`M${168 + (y - 150) / 4} ${y - 14} q-6 4 0 8 M${175 + (y - 150) / 4} ${y - 14} q-6 4 0 8`, '#fff', 2, ' opacity=".9"')).join('') : '';
  const label = `Battle against Carthage: ${n * 5 >= 100 ? 100 : Math.min(100, Math.max(0, Math.round(+romans || 0)))} Roman warriors against 100 Carthaginians and three elephants. ${won ? 'The Carthaginians march away: Rome wins!' : held ? 'The Carthaginians stand firm, and the Romans step back.' : 'The two armies face each other.'}`;
  return `<svg viewBox="0 0 ${BW} ${BH}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">`
    + R(0, 0, BW, BH, '#bfe3f5') + C(340, 34, 16, '#fff2b8') + cloud(80, 30, 0.9) + cloud(220, 22, 0.7)
    + P('M0 108 Q60 88 130 100 Q200 84 270 98 Q340 86 400 96 V130 H0Z', '#b7d39a')
    + G('translate(372 102)', L('M0 0 Q2 -14 -2 -28', '#8a5a35', 3) + ['M-2 -28 Q-12 -32 -20 -26', 'M-2 -28 Q8 -34 18 -28', 'M-2 -28 Q-6 -36 -14 -38', 'M-2 -28 Q2 -38 10 -38'].map((d) => L(d, '#3f9a4a', 4)).join(''))
    + G('translate(318 104) scale(.8)', L('M0 0 Q2 -14 -2 -28', '#8a5a35', 3) + ['M-2 -28 Q-12 -32 -20 -26', 'M-2 -28 Q8 -34 18 -28', 'M-2 -28 Q-6 -36 -14 -38', 'M-2 -28 Q2 -38 10 -38'].map((d) => L(d, '#3f9a4a', 4)).join(''))
    + R(0, 118, BW, 122, '#8cc266') + P('M0 118 Q200 108 400 118 V124 Q200 114 0 124Z', '#9ad35a')
    + romansSvg + eagle + stepBack + dust + carth
    + (won ? G('translate(200 60)', star5(0, 0, 9, '#ffd166') + star5(-30, 12, 6, '#ffd166') + star5(30, 12, 6, '#ffd166')) : '')
    + '</svg>';
}

/** One Roman warrior, for counters: helmet, face and a red shield. */
export function warriorIcon() {
  return '<svg viewBox="-30 -112 68 68" role="img" aria-label="Roman warrior" xmlns="http://www.w3.org/2000/svg">'
    + legionary({ crest: 'plume', pilum: true })
    + '</svg>';
}
