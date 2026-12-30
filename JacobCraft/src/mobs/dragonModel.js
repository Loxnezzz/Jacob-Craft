// The dragon's body: a horned head on a curving neck, webbed wings with four fingers that fold along its back, clawed
// legs and a long spined tail. Six colourings; every wild dragon has one of its own.
// Parts face -z and turn about their pivot; box positions are relative to it. 16 px are one block before the scale.
import { box, part, PAT } from './models.js';

export const COLOURS = [
  { id: 'amethyst', a: '#4a2160', b: '#8a4ab0', belly: '#d8b070', skin: '#5a2478', skin2: '#2e1240', horn: '#eadcf4', eye: '#ffd040', spark: [1, 0.5, 0.12] },
  { id: 'crimson', a: '#6e1518', b: '#c03a2a', belly: '#e6b878', skin: '#8e2018', skin2: '#4a0d10', horn: '#2c2020', eye: '#ffd23c', spark: [1, 0.45, 0.1] },
  { id: 'emerald', a: '#14502e', b: '#3fa85a', belly: '#dcd68e', skin: '#1f7a48', skin2: '#0c3622', horn: '#efe6c6', eye: '#ffe23a', spark: [0.6, 1, 0.25] },
  { id: 'azure', a: '#1b3b80', b: '#4f8fe0', belly: '#d6e8f6', skin: '#2a56b0', skin2: '#12265a', horn: '#eef2fa', eye: '#8af4ff', spark: [0.35, 0.75, 1] },
  { id: 'shadow', a: '#17151f', b: '#403858', belly: '#6e5e88', skin: '#4a2a78', skin2: '#1a1028', horn: '#bdb4cc', eye: '#d070ff', spark: [0.75, 0.35, 1] },
  { id: 'golden', a: '#93651a', b: '#ecc04a', belly: '#fff2c8', skin: '#d08a28', skin2: '#70440e', horn: '#fff8e6', eye: '#3ae6ff', spark: [1, 0.8, 0.3] },
];

// the same colour, lighter or darker
const tone = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const both = (f) => [...f(-1), ...f(1)];
const X = (s, x, w) => (s < 0 ? -x - w : x); // left edge of a box of width w that starts x away from the middle on side s

export function dragonModel(col) {
  const { a, b, belly, skin, skin2, horn, eye } = col, S = PAT.scales, claw = horn, dark = skin2, horn2 = tone(horn, parseInt(horn.slice(1, 3), 16) > 128 ? 0.82 : 2), belly2 = tone(belly, 0.55);
  // a spine: broad foot, narrow tip, leaning back
  const spine = (y, z, h, w = 2) => [box([-w / 2, y, z], [w, h * 0.6, h * 0.75], horn, PAT.rock, horn2), box([-w * 0.3, y + h * 0.5, z + h * 0.3], [w * 0.6, h * 0.55, h * 0.5], horn, PAT.rock, horn2)];
  const leg = (n, s, x, y, z, hind) => {
    const px = s * x, W = hind ? 11 : 8, out = [];
    out.push(part(n, 'body', [px, y, z], [box([-W / 2, -15, hind ? -7 : -5], [W, 20, hind ? 15 : 10], a, S, b), box([X(s, W / 2 - 0.6, 1.4), -8, hind ? -5 : -3], [1.4, 11, hind ? 10 : 6], b, S, a)]));
    out.push(part(n + '2', n, [px, y - 13, z + (hind ? 5 : 2)], [box([-3, -(y - 13) + 2, -2.5], [6, y - 13, 6], a, S, b), box([-3.4, -2, hind ? -4 : -3.4], [6.8, 5, 7], b, S, a), box([-0.8, -5, 3], [1.6, 5, 3.4], horn, PAT.rock, horn2),
      box([-4.6, -(y - 13), -7.5], [9.2, 4, 11.5], dark, S, a), ...[-3.6, -0.9, 1.8].flatMap(q => [box([q, -(y - 13) + 0.2, -10.6], [1.8, 2.4, 3.4], claw, PAT.rock, horn2), box([q + 0.35, -(y - 13), -12.4], [1.1, 1.3, 2], claw, PAT.rock, horn2)])]));
    return out;
  };
  const wing = (s) => {
    const n = s < 0 ? 'wingL' : 'wingR', r = (z0, L, d, y, c, c2, t = 0.7) => box([s < 0 ? -L : 0, y, z0], [L, t, d], c, PAT.leather, c2), out = [], sx = s * 10, hx = s * 38;
    // upper arm, with the skin that joins it to the flank
    out.push(part(n, 'body', [sx, 43, -13], [box([s < 0 ? -29 : 0, -2.6, -2.6], [29, 5.2, 5.2], a, S, b), box([X(s, -2, 7), -4, -4], [7, 7, 9], b, S, a), r(2, 27, 30, -0.4, skin, skin2)]));
    // hand: the long leading finger and a hooked thumb
    out.push(part(n + '2', n, [hx, 43, -13], [box([-3, -3, -3], [6, 6, 6], b, S, a), box([-1, -0.6, -8.4], [2, 2.2, 6], horn, PAT.rock, horn2), box([-0.6, -1.8, -10], [1.2, 1.8, 2.6], horn, PAT.rock, horn2)]));
    // four webbed fingers, fanned towards the tail; each lies a hair lower than the one before it
    [[0, 46, 13], [0.36, 42, 14], [0.74, 36, 15], [1.14, 30, 16]].forEach(([ang, L, d], i) => out.push(part(n + 'f' + i, n + '2', [hx, 43, -13],
      [box([s < 0 ? -L : 0, -1.1 + i * 0.12, -1.1], [L, 2.2 - i * 0.24, 2.2], i ? horn : a, i ? PAT.rock : S, i ? horn2 : b), r(0.6, L * 0.62, d, -0.45 - i * 0.16, skin, skin2), box([s < 0 ? -L * 0.86 : L * 0.6, -0.45 - i * 0.16, 0.6], [L * 0.26, 0.7, d * 0.66], skin, PAT.leather, skin2), box([s < 0 ? -L * 0.97 : L * 0.84, -0.45 - i * 0.16, 0.6], [L * 0.13, 0.7, d * 0.3], skin, PAT.leather, skin2)],
      { rest: [0, s < 0 ? ang : -ang, 0], fan: s < 0 ? ang : -ang })));
    return out;
  };
  const parts = [
    part('body', null, [0, 34, 0], [
      box([-11.5, -9, -25], [23, 21, 25], a, S, b), box([-10, -8, -1], [20, 18.5, 16], a, S, b), box([-8.5, -7, 14], [17, 16, 11], a, S, b),
      box([-9, -10.6, -24], [18, 3, 24], belly, PAT.stripes, belly2, -4), box([-7.6, -9.4, 0], [15.2, 3, 22], belly, PAT.stripes, belly2, -4), box([-7, -9, -26.2], [14, 15, 2], belly, PAT.stripes, belly2, -4),
      ...both(s => [box([X(s, 9.4, 3.6), 0, -22], [3.6, 10, 16], b, S, a), box([X(s, 9.2, 1.6), -5, -4], [1.6, 9, 14], b, S, a)]),
      box([-3, 11.6, -24], [6, 1.6, 47], b, S, a), ...spine(12.4, -22, 6.5, 2.4), ...spine(12.4, -14.5, 7.5, 2.4), ...spine(11.4, 8, 7, 2.2), ...spine(10, 15.5, 6, 2),
    ]),
    part('neck', 'body', [0, 39, -21], [box([-7.5, -7.5, -15], [15, 15, 19], a, S, b), box([-5.5, -8.6, -14.6], [11, 2, 17], belly, PAT.stripes, belly2, -4), ...spine(7, -9, 6, 2.2)], { rest: [0.85, 0, 0] }),
    part('neck2', 'neck', [0, 39, -34], [box([-6.2, -6.2, -14], [12.4, 12.4, 17], a, S, b), box([-4.5, -7.2, -13.6], [9, 2, 15], belly, PAT.stripes, belly2, -4), ...spine(5.8, -9, 5.4, 2)], { rest: [-0.12, 0, 0] }),
    part('neck3', 'neck2', [0, 39, -46], [box([-5.4, -5.4, -11], [10.8, 10.8, 14], a, S, b), box([-3.9, -6.3, -10.6], [7.8, 1.8, 12], belly, PAT.stripes, belly2, -4), ...spine(5, -7, 4.8, 1.8)], { rest: [-0.4, 0, 0] }),
    part('head', 'neck3', [0, 39, -55], [
      box([-6.6, -3.6, -11], [13.2, 9.4, 13.6], a, S, b), box([-7.2, -2, -4], [14.4, 6, 6], b, S, a), box([-4.8, -3, -23], [9.6, 5.4, 13], a, S, b), box([-3.4, 2.2, -21], [6.8, 1.4, 11], b, S, a),
      box([-4.3, 1.8, -23.4], [8.6, 2.2, 4.4], b, S, a), ...both(s => [box([X(s, 1.4, 1.8), 2.6, -23.8], [1.8, 1, 1], '#120a0c', PAT.flat), // nostrils
        box([X(s, 6.35, 0.45), 0.5, -9.8], [0.45, 2.5, 4], eye, PAT.glow), box([X(s, 6.55, 0.5), 0.3, -8.1], [0.5, 2.7, 0.6], '#140a08', PAT.flat), // slit eyes under a heavy brow
        box([X(s, 4.4, 3.4), 2.9, -11.8], [3.4, 2.4, 9.4], b, S, a), box([X(s, 5.6, 1.8), 4.6, -4], [1.8, 1.8, 6], horn, PAT.rock, horn2),
        ...[-22, -18.6, -15.2, -12].map((z, i) => box([X(s, 3.7, 1), -4.7 + (i & 1) * 0.5, z], [1, 2.2, 1.2], '#f6f0e0', PAT.flat))]),
      box([-2.4, -4.6, -23], [1, 2, 1], '#f6f0e0', PAT.flat), box([1.4, -4.6, -23], [1, 2, 1], '#f6f0e0', PAT.flat), ...spine(5.4, -7, 3.6, 1.6),
    ], { rest: [-0.38, 0, 0] }),
    part('jaw', 'head', [0, 36, -58], [box([-4.4, -3.6, -19], [8.8, 3, 20], b, S, a), box([-5.4, -3.4, -6], [10.8, 3.4, 8], a, S, b), box([-3, -0.8, -16.5], [6, 0.6, 15], '#8e1c2c', PAT.flat), box([-1, -5.4, -17], [2, 2.6, 2.4], horn, PAT.rock, horn2), box([-0.8, -5.2, -11], [1.6, 2, 2.2], horn, PAT.rock, horn2),
      ...both(s => [-18, -14.4, -10.8].map(z => box([X(s, 3.2, 0.9), -1, z], [0.9, 1.9, 1.1], '#f6f0e0', PAT.flat)))]),
    ...both(s => {
      const L = s < 0 ? 'L' : 'R';
      return [
        part('horn' + L, 'head', [s * 4.4, 44.4, -55], [box([-1.9, -1.9, -1], [3.8, 3.8, 11], horn, PAT.rock, horn2)], { rest: [-0.62, s * 0.3, 0] }),
        part('horn' + L + '2', 'horn' + L, [s * 4.4, 44.4, -45.6], [box([-1.35, -1.35, -0.6], [2.7, 2.7, 9.6], horn, PAT.rock, horn2), box([-0.7, -0.7, 8.4], [1.4, 1.4, 4.4], horn, PAT.rock, horn2)], { rest: [0.42, 0, 0] }),
        part('frill' + L, 'head', [s * 6.6, 39, -53], [box([-1, -1.2, 0], [2, 2.4, 9], horn, PAT.rock, horn2), box([-0.7, -5.4, -0.4], [1.4, 1.8, 7], horn, PAT.rock, horn2), box([-0.3, -4.6, 0], [0.6, 5, 6.6], skin, PAT.leather, skin2)], { rest: [-0.1, s * 0.62, 0] }),
      ];
    }),
    ...wing(-1), ...wing(1),
    ...leg('legFL', -1, 9.5, 29, -17), ...leg('legFR', 1, 9.5, 29, -17), ...leg('legBL', -1, 9.5, 31, 13, 1), ...leg('legBR', 1, 9.5, 31, 13, 1),
  ];
  let z = 24, from = 'body', w = 14;
  for (let i = 1; i <= 6; i++) { // the tail narrows joint by joint and ends in a blade
    const L = 15 - i * 0.5, end = i === 6;
    parts.push(part('tail' + i, from, [0, 35, z], [box([-w / 2, -w / 2, -1.5], [w, w, L + 1.5], a, S, b), box([-w * 0.36, -w / 2 - 0.8, -1], [w * 0.72, 1.4, L], belly, PAT.stripes, belly2, -4), ...(end ? [] : spine(w / 2 - 0.6, 4, 6.4 - i * 0.7, 1.9 - i * 0.14)),
      ...(end ? [box([-7, -0.6, L - 5], [14, 1.4, 6], horn, PAT.rock, horn2), box([-4.6, -0.6, L + 0.4], [9.2, 1.4, 5], horn, PAT.rock, horn2), box([-2, -0.6, L + 4.8], [4, 1.4, 5], horn, PAT.rock, horn2)] : [])], { rest: [i === 1 ? 0.22 : i < 4 ? 0.05 : -0.07, 0, 0] }));
    from = 'tail' + i; z += L; w -= 2;
  }
  const m = { anim: 'dragon', height: 74, parts, index: {}, saddle: [-8.5, 45, -8, 17, 3, 17] };
  parts.forEach((p, i) => { m.index[p.name] = i; }); for (const p of parts) p.pi = p.parent ? m.index[p.parent] : -1;
  return m;
}
const cache = new Map();
export const dragonLook = (i) => { const c = COLOURS[i] || COLOURS[0]; if (!cache.has(c.id)) cache.set(c.id, dragonModel(c)); return cache.get(c.id); };
