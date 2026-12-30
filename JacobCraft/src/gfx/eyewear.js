// Glasses and goggles, as worn: boxes in the head's own space (y 0..8, face looking towards -z, eyes at y 3..5).
// Hair and hats stay on: these only sit on the nose.
import { box, PAT } from '../mobs/models.js';
import { pair } from './skin.js';

const { metal: M, leather: L, glow: G, flat: F, noise: N } = PAT;
const lit = (o, s, c, e = 1) => box(o, s, c, G, c, 0, e);
const arms = (c, c2 = c, y = 4.2) => pair(box([4, y, -4.7], [0.6, 0.8, 7], c, M, c2), box([4, y - 1.2, 1.6], [0.6, 1.4, 0.7], c, M, c2));
// one lens built from a few plates: [x, y, w, h] from its middle, in frame colour, with smaller plates of glass in front
const EY = 4.2, EX = 2.15;                  // where the eyes are
const lensOf = (rects, cx, frame, glass, shine, rim = 0.42, p = M) => {
  const out = rects.map(([x, y, w, h]) => box([cx + x, EY + y, -4.85], [w, h, 0.75], frame, p, frame));
  for (const [x, y, w, h] of rects) { const q = [cx + x + rim, EY + y + rim, w - rim * 2, h - rim * 2]; if (q[2] > 0.2 && q[3] > 0.2) out.push(box([q[0], q[1], -4.98], [q[2], q[3], 0.3], glass, F, glass)); }
  if (shine) out.push(box([cx - 0.95, EY + 0.35, -5.06], [0.7, 0.7, 0.2], shine, F));
  return out;
};
const two = (rects, ...a) => [...lensOf(rects, EX, ...a), ...lensOf(rects, -EX, ...a)];
// held up to the eyes while looking
export const OPTICS = {
  binoculars: (h) => h.push(box([-1, 3, -7.4], [2, 1.6, 2.4], '#c06a36', M, '#8c4622'), ...pair(box([0.6, 2.4, -6.6], [2.8, 2.8, 2.6], '#5e3a20', L, '#3e2412'), box([0.4, 2.2, -10], [3.2, 3.2, 3.6], '#5e3a20', L, '#3e2412'), box([0.2, 2, -10.8], [3.6, 3.6, 1], '#c06a36', M, '#8c4622'), box([0.7, 2.5, -10.95], [2.6, 2.6, 0.3], '#6aa4e0', F))),
  spyglass: (h) => h.push(box([0.8, 2.7, -7.6], [2.6, 2.6, 3.4], '#c06a36', M, '#8c4622'), box([1.1, 3, -11], [2, 2, 3.6], '#e09058', M, '#b0602c'), box([0.7, 2.6, -13.6], [2.8, 2.8, 2.8], '#c06a36', M, '#8c4622'), box([1.1, 3, -13.8], [2, 2, 0.3], '#6aa4e0', F)),
};

export const EYEWEAR = {
  round_glasses: (h) => h.push(...two([[-1.7, -1.2, 3.4, 2.4], [-1.2, -1.7, 2.4, 3.4]], '#c06a36', '#cdeaf6', '#ffffff'), box([-0.7, 4.2, -4.9], [1.4, 0.6, 0.6], '#c06a36', M), ...arms('#c06a36', '#8c4622')),
  sunglasses: (h) => h.push(...two([[-1.9, -0.7, 3.8, 2.2], [-1.4, -1.4, 2.8, 1]], '#101218', '#262c42', '#9ab0e0', 0.3, N), box([-4.3, 5.2, -5], [8.6, 0.6, 0.8], '#101218', N), ...arms('#101218', '#2a2e3a', 4.8)),
  heart_glasses: (h) => h.push(...two([[-2, -0.2, 1.95, 2.1], [0.05, -0.2, 1.95, 2.1], [-2, -0.6, 4, 1.7], [-1.35, -1.4, 2.7, 1.2], [-0.65, -2.1, 1.3, 1.1]], '#d81e52', '#ff7aa8', '#ffffff', 0.34), box([-0.6, 4.3, -4.9], [1.2, 0.7, 0.6], '#d81e52', M), ...arms('#d81e52', '#a81840')),
  star_glasses: (h) => h.push(...two([[-0.6, 0.6, 1.2, 1.9], [-2.05, -0.1, 4.1, 1.3], [-1.25, -1.1, 2.5, 1.6], [-1.65, -2, 1.2, 1.4], [0.45, -2, 1.2, 1.4]], '#f0b010', '#ffe470', '#ffffff', 0.32), box([-0.6, 4.3, -4.9], [1.2, 0.7, 0.6], '#f0b010', M), ...arms('#f0b010', '#b48a12')),
  glasses_3d: (h) => {
    const r = [[-2, -1.35, 4, 2.9]];
    h.push(...lensOf(r, EX, '#f4f4f0', '#2a74ff', '#a0c8ff', 0.6, F), ...lensOf(r, -EX, '#f4f4f0', '#e8202a', '#ffa0a4', 0.6, F), box([-0.6, 4.6, -4.8], [1.2, 1, 0.6], '#f4f4f0', F), ...arms('#f4f4f0', '#c8c8c0'));
  },
  night_goggles: (h) => {
    const k = '#2b3338', d = '#1a1f22', g = '#46525a';
    h.push(box([-4.5, 3.6, -4.7], [9, 1.7, 9.3], '#3a3f34', L, '#2a2e26'), box([-1.1, 8, -4.5], [2.2, 0.8, 8.6], '#3a3f34', L, '#2a2e26'), box([-1.1, 5.2, -5], [2.2, 3.4, 0.8], '#3a3f34', L, '#2a2e26'),   // straps
      box([-4, 2.8, -5.6], [8, 3.2, 1.3], k, N, d), box([-1, 3.4, -6.6], [2, 2, 1.2], g, M, k), box([-0.6, 5.8, -6], [1.2, 1, 1.2], g, M, k), lit([0.9, 6, -5.7], [0.5, 0.5, 0.5], '#ff3a24', 1.4),
      ...pair(box([0.7, 2.7, -7.8], [3, 3.2, 2.6], k, M, g), box([0.4, 2.4, -8.4], [3.6, 3.8, 0.9], d, M, g), lit([0.9, 2.9, -8.6], [2.6, 2.8, 0.4], '#5cff6a', 1.5), box([1.2, 4.6, -8.7], [0.8, 0.7, 0.2], '#eaffea', F)));
  },
};
