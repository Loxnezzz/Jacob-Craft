// The creatures added with the big landmarks: savanna, forest and beach animals, ocean hunters, butterflies,
// and the guards of castles, ships, camps and tombs. Same units and helpers as models.js.
import { MODELS, PAT, box, part, beast, humanoid, eyes, finalize } from './models.js';
import { personModel, shadeHex } from './people.js';

const mir = (bs) => bs.map(b => Object.assign({}, b, { o: [-(b.o[0] + b.s[0]), b.o[1], b.o[2]] }));
const both = (bs) => bs.concat(mir(bs));
const { fur, flat, noise, skin, scales, stripes, spots, metal, cloth, leather, rock, glow, bark, eye: EYE } = PAT;

// ======================================================================= bears
function bear(c, c2, mz, claw) {
  const [E, Lid] = eyes(4.65, 0.9, -5.6, 1.1, 1.2, c, '#2a1a10');
  return beast({
    height: 25,
    body: { pivot: [0, 16, 0], boxes: [
      box([-7, -6.5, -12], [14, 13, 24], c, fur, c2), box([-6, 5.6, -10.8], [12, 2.6, 10], c, fur, c2),
      box([-7.5, -5.8, 2.6], [15, 11.6, 9], c, fur, c2), box([-6.2, -7.2, -10], [12.4, 1.6, 19], c2, fur, c2),
    ] },
    legs: { x: 4.4, zf: -8.4, zb: 8.2, top: 11.5, knee: 5.5, w: 5.6, w2: 5, c, sc: c, sc2: c2, hoof: claw, hoofH: 1, pat: fur },
    head: { pivot: [0, 19.5, -12], boxes: [
      box([-4.6, -4.2, -7.5], [9.2, 8.6, 9], c, fur, c2), box([-5.1, -3.8, -3.4], [10.2, 6.4, 4.4], c, fur, c2),
      box([-2.7, -3.9, -11.2], [5.4, 4.6, 4.2], mz, fur, shadeHex(mz, 0.86)), box([-1.4, -0.5, -11.7], [2.8, 1.6, 0.9], '#17120f', flat), box([-1.7, -3.1, -11.35], [3.4, 0.35, 0.2], '#3a221a', flat),
    ].concat(E), lids: Lid },
    ears: { pivot: [3.4, 3.7, -2.4], rz: 0.12, boxes: [box([-1.5, 0, -0.8], [3, 2.6, 1.6], c, fur, c2), box([-0.8, 0.3, -1], [1.6, 1.5, 0.3], mz, fur)] },
    tail: { pivot: [0, 20, 11.4], boxes: [box([-1.3, -1.6, 0], [2.6, 2.6, 2], c, fur, c2)] },
  });
}
MODELS.bear = bear('#6b4327', '#4c2d18', '#b48a5e', '#2a1c12');
MODELS.polar_bear = bear('#f3f1e8', '#d5dbe2', '#fbf8f0', '#5a5e66');

// ======================================================================= savanna giants
{ // ---------------- elephant: big ears, tusks and a three-part trunk
  const c = '#8d8a92', c2 = '#74717b', [E, Lid] = eyes(7.45, 0.6, -8, 1.4, 1.5, c, '#4a2f1a');
  MODELS.elephant = beast({
    height: 46,
    body: { pivot: [0, 30, 0], boxes: [
      box([-11.5, -11, -17], [23, 21.5, 34], c, leather, c2), box([-9.5, 9.6, -14], [19, 2.6, 26], c, leather, c2), box([-10.5, -12.4, -13], [21, 2, 27], c2, leather, c2),
    ] },
    legs: { x: 7.2, zf: -11.4, zb: 11.2, top: 21, knee: 10, w: 8.4, w2: 7.6, c, sc: c, sc2: c2, hoof: '#d6cbb8', hoofH: 1.6, pat: leather },
    head: { pivot: [0, 35, -16.5], boxes: [
      box([-7.4, -7.6, -11.5], [14.8, 15, 13], c, leather, c2), box([-6, 7, -10], [12, 3, 9], c, leather, c2), box([-4, -4.6, -13.4], [8, 9, 2.6], c, leather, c2),
      ...both([box([-6.1, -9.6, -14.5], [2.2, 2.6, 6], '#f6efdc', noise, '#e2d6b8'), box([-6, -9.2, -19.4], [1.9, 2, 5.4], '#f6efdc', noise, '#e2d6b8'), box([-5.8, -7.8, -21.4], [1.5, 1.7, 2.8], '#fbf6ea', noise)]),
    ].concat(E), lids: Lid },
    ears: { pivot: [7, 6.4, -2.6], rz: -0.08, boxes: [box([0, -13.5, -0.7], [11, 14.5, 1.4], c, leather, c2), box([0.8, -12.4, -1], [9.2, 12, 0.4], '#b39aa0', skin), box([1.6, -16, -0.6], [6.4, 3, 1.2], c, leather, c2)] },
    tail: { pivot: [0, 37, 17], rx: 0.12, boxes: [box([-0.9, -13, -0.6], [1.8, 13.5, 1.6], c, leather, c2)], tip: { pivot: [0, 24.5, 17], boxes: [box([-1.4, -4, -1], [2.8, 4.4, 2.4], '#2c2a30', fur)] } },
    extraParts: [
      part('trunk', 'head', [0, 33, -28.6], [box([-2.9, -9, -2.6], [5.8, 11, 5.2], c, stripes, c2, 1.6)]),
      part('trunk2', 'trunk', [0, 24.5, -28.6], [box([-2.4, -8.6, -2.2], [4.8, 9.4, 4.4], c, stripes, c2, 1.6)]),
      part('trunk3', 'trunk2', [0, 16.5, -28.6], [box([-1.9, -8, -1.8], [3.8, 8.8, 3.6], c, stripes, c2, 1.6), box([-1.4, -8.6, -1.4], [2.8, 0.9, 2.8], '#b39aa0', flat)]),
    ],
  });
  MODELS.elephant.anim = 'elephant';
}
{ // ---------------- giraffe
  const c = '#e6b765', c2 = '#8f5426', [E, Lid] = eyes(2.6, 0.3, -4.4, 1.3, 1.4, c, '#2a1a10');
  MODELS.giraffe = beast({
    height: 74,
    body: { pivot: [0, 36, 0], boxes: [box([-5.6, -6.2, -11], [11.2, 12.4, 22], c, spots, c2, 3.4), box([-5, -5.4, -12.4], [10, 12.6, 4], c, spots, c2, 3.4), box([-4.8, -7, -9], [9.6, 1.2, 18], '#f2dcae', fur)] },
    legs: { x: 3.7, zf: -8.8, zb: 8.4, top: 31, knee: 15.5, w: 4.2, w2: 3.2, c, c2, sc: '#f0dcae', hoof: '#3a2818', hoofH: 1.8, pat: spots },
    neck: { pivot: [0, 39, -9.5], tilt: -0.34, boxes: [box([-2.9, -4, -3], [5.8, 13, 6], c, spots, c2, 3), box([-2.4, 8, -2.5], [4.8, 23, 5], c, spots, c2, 3), box([-0.7, 0, 2.2], [1.4, 31, 1.5], '#7a4520', fur)] },
    head: { pivot: [0, 69, -9.5], tilt: -0.1, boxes: [
      box([-2.6, -2.6, -6.2], [5.2, 5.4, 7.4], c, spots, c2, 2.6), box([-1.9, -2.7, -11.4], [3.8, 3.6, 5.6], '#f0dcae', fur), box([-2, -2.8, -12], [4, 2.6, 1], '#a87a58', noise),
      ...both([box([-1.2, -1, -12.1], [0.6, 0.6, 0.2], '#2a1812', flat), box([-2, 2.6, -2.6], [1, 3.6, 1], c, noise), box([-2.2, 5.9, -2.8], [1.4, 1.3, 1.4], '#3a2416', noise)]),
    ].concat(E), lids: Lid },
    ears: { pivot: [2.3, 1.6, -1], rz: 0.12, boxes: [box([0, -0.7, -0.7], [4, 1.4, 1.8], c, fur), box([0.6, -0.4, -0.8], [2.8, 0.8, 0.2], '#d8a090', flat)] },
    tail: { pivot: [0, 41, 11], rx: 0.1, boxes: [box([-0.6, -10, -0.5], [1.2, 10.5, 1.2], c, fur)], tip: { pivot: [0, 31, 11], boxes: [box([-1, -5, -0.9], [2, 5.4, 2], '#3a2416', fur)] } },
  });
}

// ======================================================================= foxes & red pandas
{
  const c = '#d9692a', c2 = '#b04f1c', [E, Lid] = eyes(3.05, 0.5, -3, 1, 1.1, c, '#c8861e');
  MODELS.fox = beast({
    height: 12,
    body: { pivot: [0, 7.4, 0], boxes: [box([-2.9, -2.4, -6], [5.8, 5, 12], c, fur, c2), box([-2.5, -2.8, -6.3], [5, 3, 5], '#f6efe4', fur)] },
    legs: { x: 1.8, zf: -4.4, zb: 4.4, top: 5.4, knee: 2.7, w: 2, w2: 1.6, c, sc: '#2a1c18', pat: fur },
    head: { pivot: [0, 9.4, -6], boxes: [
      box([-3, -2, -4], [6, 4.7, 4.6], c, fur, c2), box([-1.3, -2, -7.4], [2.6, 2, 3.6], '#f6efe4', fur), box([-1.2, -0.3, -7.2], [2.4, 1.1, 3.4], c, fur, c2), box([-0.6, -0.4, -7.7], [1.2, 1, 0.5], '#1a1210', flat),
      ...both([box([-3.2, -2.2, -3.2], [1.6, 2.2, 2.6], '#f6efe4', fur)]),
    ].concat(E), lids: Lid },
    ears: { pivot: [1.9, 2.6, -1.8], rz: 0.06, boxes: [box([-1.1, 0, -0.5], [2.2, 3.4, 1], c, fur, c2), box([-0.7, 2.4, -0.6], [1.4, 1.4, 1.1], '#2a1c18', fur), box([-0.6, 0.3, -0.62], [1.2, 1.9, 0.2], '#f6efe4', fur)] },
    tail: { pivot: [0, 8.6, 6], rx: 0.42, boxes: [box([-1.9, -1.9, 0], [3.8, 3.8, 7.5], c, fur, c2)], tip: { pivot: [0, 8.6, 13], boxes: [box([-1.6, -1.6, 0], [3.2, 3.2, 3.6], '#f6efe4', fur)] } },
  });
}
{
  const c = '#b8542a', c2 = '#8f3c1b', dk = '#2b1a14', w = '#f7efe2', [E, Lid] = eyes(3.65, 0.3, -3.1, 1.1, 1.1, c, '#1c120c');
  E.push(box([-2.7, 0.1, -4.62], [1.3, 1.4, 0.3], '#1c120c', EYE, c, -1), box([1.4, 0.1, -4.62], [1.3, 1.4, 0.3], '#1c120c', EYE, c, 1));
  Lid.push(box([-2.8, 0, -4.7], [1.5, 1.6, 0.3], c, noise), box([1.3, 0, -4.7], [1.5, 1.6, 0.3], c, noise));
  MODELS.red_panda = beast({
    height: 13,
    body: { pivot: [0, 7.4, 0], boxes: [box([-3.4, -2.8, -6], [6.8, 6, 12], c, fur, c2), box([-3.1, -3.4, -5.6], [6.2, 1.6, 11], dk, fur)] },
    legs: { x: 2.1, zf: -4.2, zb: 4.2, top: 5.2, knee: 2.6, w: 2.7, w2: 2.4, c: dk, pat: fur },
    head: { pivot: [0, 10, -6], boxes: [
      box([-3.6, -2.6, -4.5], [7.2, 5.6, 5.4], c, fur, c2), box([-1.6, -2.6, -6.3], [3.2, 2.5, 2.1], w, fur), box([-0.7, -0.9, -6.7], [1.4, 1, 0.6], '#1a1210', flat),
      ...both([box([-3.1, 1.7, -4.75], [1.9, 1.1, 0.5], w, fur), box([-3.9, -2.4, -4], [1.6, 2.6, 2.8], w, fur), box([-2.6, -1.9, -4.7], [0.9, 1.9, 0.4], c2, fur)]),
    ].concat(E), lids: Lid },
    ears: { pivot: [2.8, 2.6, -1.7], rz: 0.1, boxes: [box([-1.3, 0, -0.6], [2.6, 2.4, 1.3], w, fur), box([-0.8, 0, -0.8], [1.6, 1.6, 0.3], c2, fur)] },
    tail: { pivot: [0, 8.8, 6], rx: 0.4, boxes: [0, 1, 2, 3, 4].map(i => box([-1.9 - (i & 1) * 0.12, -1.9 - (i & 1) * 0.12, i * 1.8], [3.8 + (i & 1) * 0.24, 3.8 + (i & 1) * 0.24, 1.85], i & 1 ? '#e2a266' : c, fur, i & 1 ? '#d08a4c' : c2)),
      tip: { pivot: [0, 8.8, 15], boxes: [box([-1.9, -1.9, 0], [3.8, 3.8, 1.8], '#e2a266', fur), box([-1.6, -1.6, 1.7], [3.2, 3.2, 2], dk, fur)] } },
  });
}

// ======================================================================= the beach
{ // ---------------- crab: scuttles sideways with its claws up
  const c = '#de5a34', c2 = '#b23c1e', parts = [];
  parts.push(part('body', null, [0, 4.8, 0], [box([-5.4, -1.8, -3.8], [10.8, 3.6, 7.6], c, spots, c2, 1.4), box([-4.4, 1.6, -3], [8.8, 1.1, 6], c, spots, c2, 1.4), box([-4.6, -2.4, -3.2], [9.2, 0.8, 6.4], '#f2d2a8', noise)]));
  parts.push(part('head', 'body', [0, 6, -3.4], both([box([-2.5, 0, -0.5], [0.9, 2.6, 0.9], c, noise), box([-2.85, 2.4, -0.9], [1.6, 1.6, 1.6], '#1c1412', flat), box([-2.7, 3.2, -1], [0.6, 0.6, 0.2], '#ffffff', flat)]).concat([box([-1.2, -1.4, -0.6], [2.4, 0.4, 0.3], '#5a1c10', flat)])));
  [-2.2, 0.4, 2.8].forEach((z, i) => { for (const [n, s] of [['L', -1], ['R', 1]]) {
    const b = [box([0, -0.2, -0.55], [4.6, 1.1, 1.1], c, noise, c2), box([4, -4.6, -0.45], [1, 5.2, 0.9], c2, noise, c2)];
    parts.push(part('leg' + n + i, null, [s * 5, 4.6, z], s > 0 ? b : mir(b)));
  } });
  const claw = [box([-0.7, -0.7, -3.6], [1.5, 1.5, 4], c, noise, c2), box([-1.6, -1.3, -7.8], [3.6, 2.8, 4.6], c, spots, c2, 1.4), box([-1.5, -1, -10], [1.3, 2, 2.6], '#f2d2a8', noise)];
  const nip = [box([-0.6, -0.9, -2.8], [1.3, 1.9, 3], '#f2d2a8', noise)];
  for (const [n, s] of [['L', -1], ['R', 1]]) { parts.push(part('claw' + n, 'body', [s * 4.6, 5.4, -3], s > 0 ? claw : mir(claw))); parts.push(part('nip' + n, 'claw' + n, [s * 6, 5.4, -10.4], s > 0 ? nip : mir(nip))); }
  MODELS.crab = finalize({ parts, anim: 'crab', height: 9, legs: 3 });
}
{ // ---------------- sea turtle
  const sh = '#5c7d3a', sh2 = '#35502a', sk = '#7fae5a', sk2 = '#55803e', parts = [];
  parts.push(part('body', null, [0, 4.6, 0], [box([-6, 0, -7], [12, 3, 14], sh, scales, sh2, 3.6), box([-5, 2.8, -5.8], [10, 2, 11.6], sh, scales, sh2, 3.6), box([-3.4, 4.6, -4], [6.8, 1.2, 8], sh, scales, sh2, 3.6), box([-6.6, -0.7, -7.6], [13.2, 1.2, 15.2], '#a08a50', noise, '#7c6a3a'), box([-5.4, -1.8, -6.4], [10.8, 1.3, 12.8], '#e2d29c', noise)]));
  parts.push(part('head', 'body', [0, 5, -7], [box([-1.5, -1.5, -2.2], [3, 2.8, 3], sk, scales, sk2, 1.4), box([-2.1, -1.5, -5.8], [4.2, 3.7, 4], sk, scales, sk2, 1.4), box([-1.3, -1.6, -6.3], [2.6, 1.8, 0.7], '#c8b878', noise), box([-2.3, 0.3, -5], [0.4, 1.3, 1.3], '#1c1a14', EYE, sk, -2), box([1.9, 0.3, -5], [0.4, 1.3, 1.3], '#1c1a14', EYE, sk, 2)]));
  const fl = [box([-0.6, -1.4, -1.8], [6.2, 1.2, 3.4], sk, scales, sk2, 1.6), box([4.6, -1.5, -0.8], [2.4, 1, 3.6], sk, scales, sk2, 1.6)];
  const bk = [box([-0.4, -1.5, -1.4], [3.6, 1.2, 3.4], sk, scales, sk2, 1.6)];
  for (const [n, s] of [['L', -1], ['R', 1]]) { parts.push(part('legF' + n, null, [s * 5.2, 3.2, -4.6], s > 0 ? fl : mir(fl))); parts.push(part('legB' + n, null, [s * 4.6, 3.2, 5.2], s > 0 ? bk : mir(bk))); }
  parts.push(part('tail', 'body', [0, 4.4, 7], [box([-0.8, -0.8, 0], [1.6, 1.4, 2.4], sk, scales, sk2, 1.4)]));
  MODELS.turtle = finalize({ parts, anim: 'turtle', height: 11 });
}
{ // ---------------- shark
  const c = '#6d7f90', c2 = '#566676', bl = '#e6eef2', parts = [];
  parts.push(part('body', null, [0, 9, 0], [box([-5.2, -4.6, -10], [10.4, 10, 20], c, skin, c2), box([-4.8, -5.4, -9.6], [9.6, 3, 19], bl, skin, '#cfdbe2'),
    box([-0.8, 5, -3.6], [1.6, 3, 7], c, skin, c2), box([-0.7, 7.8, -1.2], [1.4, 2.8, 4.8], c, skin, c2), box([-0.6, 10.4, 1], [1.2, 2, 2.8], c2, skin, c2),
    ...both([0, 1, 2].map(i => box([-5.3, -1.6, -8.6 + i * 1.5], [0.2, 4, 0.5], '#3a4854', flat)))]));
  parts.push(part('head', 'body', [0, 9.6, -10], [box([-4.7, -2.4, -8], [9.4, 7, 8.6], c, skin, c2), box([-3.7, -1.2, -12.4], [7.4, 4.8, 5], c, skin, c2), box([-2.6, 0, -14.4], [5.2, 2.8, 2.4], c, skin, c2),
    ...both([box([-4.95, 0.9, -7.2], [0.4, 1.5, 1.5], '#0c0c10', flat), box([-5, 1.8, -7], [0.3, 0.45, 0.45], '#ffffff', flat), box([-3.4, -2.9, -11.4], [1, 1.2, 0.8], '#ffffff', flat), box([-1.6, -2.6, -12.1], [1, 1.1, 0.6], '#ffffff', flat), box([-4.3, -3.2, -8.6], [0.8, 1, 1.4], '#ffffff', flat)]), box([-3.2, -2.3, -11], [6.4, 0.6, 9], '#7a2c34', flat)]));
  parts.push(part('jaw', 'head', [0, 6.8, -10.6], [box([-3.9, -1.9, -7.6], [7.8, 1.9, 8.4], bl, skin, '#cfdbe2'), ...both([box([-3.4, -0.1, -7.4], [0.9, 1.1, 0.7], '#ffffff', flat), box([-1.5, -0.1, -7.5], [0.9, 1.1, 0.7], '#ffffff', flat), box([-3.7, -0.1, -4.6], [0.7, 1, 1], '#ffffff', flat)])]));
  const fin = [box([0, -0.7, -2], [7, 1.4, 5], c, skin, c2), box([6.2, -0.6, 0], [4, 1.1, 4.4], c2, skin, c2)];
  parts.push(part('finL', 'body', [-4.6, 5.6, -4], mir(fin), { rest: [0, 0, 0.45] }), part('finR', 'body', [4.6, 5.6, -4], fin, { rest: [0, 0, -0.45] }));
  parts.push(part('tail', 'body', [0, 9.4, 10], [box([-3.6, -3.6, -0.4], [7.2, 7.6, 8], c, skin, c2), box([-3.2, -4.1, 0], [6.4, 1.6, 7], bl, skin, '#cfdbe2')]));
  parts.push(part('tail2', 'tail', [0, 9.6, 17], [box([-2, -2, -0.6], [4, 4.4, 6.6], c, skin, c2), box([-0.7, 1, 3.6], [1.4, 6, 4.4], c, skin, c2), box([-0.6, 6, 6], [1.2, 4.4, 3.6], c2, skin, c2), box([-0.7, -5.6, 3.8], [1.4, 5, 3.6], c, skin, c2)]));
  MODELS.shark = finalize({ parts, anim: 'shark', height: 18, len: 2.6 });
}

// ======================================================================= butterflies and glowmoths
function flutterer(c, c2, body, e) {
  const P = e ? glow : spots, wing = [box([0, -0.06, -3.6], [4.6, 0.16, 3.8], c, P, c2, 1.1, e), box([0, -0.05, 0.1], [3.4, 0.14, 3], c2, P, c, 1.1, e), box([4.3, -0.04, -3.2], [0.6, 0.12, 2.6], body, flat)];
  return finalize({ parts: [
    part('body', null, [0, 3, 0], [box([-0.4, -0.4, -1.8], [0.8, 0.8, 4], body, fur), box([-0.5, -0.45, -2.6], [1, 1, 1], body, fur), box([-0.5, 0.4, -4], [0.18, 0.18, 1.6], body, flat), box([0.32, 0.4, -4], [0.18, 0.18, 1.6], body, flat)]),
    part('wingR', 'body', [0.35, 3.3, 0], wing), part('wingL', 'body', [-0.35, 3.3, 0], mir(wing)),
  ], anim: 'flutter', height: 5 });
}
MODELS.butterfly = flutterer('#f08a24', '#f8c84a', '#241a16', 0);
MODELS.glowmoth = flutterer('#7af0ff', '#c8a0ff', '#3a4a78', 0.9);

// ======================================================================= bone archers, tomb walkers, cursed knights
const BOW = (w) => [box([-0.45, -12.4, -5.4], [0.9, 1, 10.8], w, bark, shadeHex(w, 0.7)), box([-0.4, -11.7, -7.4], [0.8, 1, 2.3], w, bark), box([-0.4, -11.7, 5.1], [0.8, 1, 2.3], w, bark), box([-0.1, -10.8, -7], [0.2, 0.2, 14], '#ece8da', flat), box([-0.6, -12.6, -1.1], [1.2, 1.5, 2.2], '#6a2a20', leather)];
{
  const c = '#e6dec8', c2 = '#b9ae92';
  const m = MODELS.bonewalker = humanoid({
    legH: 12, legW: 2, tw: 7, th: 11, td: 3, aw: 2, ah: 12, hw: 7.2, hh: 7, hd: 7.2, colors: { leg: c, leg2: c2, body: c, arm: c, arm2: c2, head: c, head2: c2, eye: '#17120f', foot: c2 },
    legPat: noise, armPat: noise, headPat: noise, eyeY: 2.9, eyeW: 2.1, eyeH: 2, handR: BOW('#7a5230'),
    headExtra: [box([-0.7, 1.9, -3.75], [1.4, 1.1, 0.3], '#2a221c', flat), box([-2.6, 0.3, -3.8], [5.2, 1.3, 0.4], '#f4eedd', stripes, '#6a604e', 0.9),
      ...both([box([-2, 3.5, -3.82], [0.8, 0.8, 0.2], '#ff5a3a', glow, null, 0, 0.8), box([-3.75, 1.4, -1.8], [0.4, 1.6, 2.4], c2, noise)]), box([1, 5.4, -3.7], [0.3, 1.6, 0.2], '#8a7e66', flat)],
    anim: 'archer',
  });
  m.parts[m.index.body].boxes = [box([-0.9, 0, -0.4], [1.8, 11, 1.8], c, stripes, c2, 1.2), box([-3.2, -0.5, -1.4], [6.4, 2.2, 2.8], c, noise, c2), box([-0.8, 4, -2.1], [1.6, 6.4, 0.6], c, noise, c2), box([-4.2, 10, -1], [8.4, 1.3, 2], c, noise, c2),
    ...[4, 5.9, 7.8, 9.5].flatMap(y => [box([-3.3, y, -1.9], [6.6, 0.9, 0.6], c, noise, c2), box([-3, y, 1.2], [6, 0.9, 0.5], c2, noise, c2), ...both([box([-3.5, y, -1.7], [0.6, 0.9, 3.2], c, noise, c2)])]), box([-3.6, 0.2, -1.8], [7.2, 1, 3.6], '#5a3a22', leather)];
}
{
  const c = '#d9caa2', c2 = '#a28d62';
  MODELS.mummy = humanoid({
    legH: 12, legW: 3.6, tw: 8, th: 12, td: 5, aw: 3.2, ah: 14, hw: 7, hh: 7.4, hd: 7, colors: { leg: c, leg2: c2, body: c, body2: c2, arm: c, arm2: c2, head: c, head2: c2, eye: '#ffb23a', foot: c2 },
    legPat: stripes, bodyPat: stripes, armPat: stripes, headPat: stripes, bodyParam: 1.6, headParam: 1.5, eyeGlow: true, eyeY: 3.6, eyeW: 1.5, eyeH: 1.1,
    headExtra: [box([-3.1, 2.9, -3.62], [6.2, 2.4, 0.2], '#2c2216', flat), box([-3.7, 5.6, -3.7], [7.4, 1, 7.4], c2, cloth), box([3.4, -1.6, 0.6], [0.4, 6, 1.4], c, cloth), box([-2.4, 0.9, -3.65], [4.8, 0.5, 0.2], '#4a3a24', flat)],
    bodyExtra: [box([-4.3, 8.6, -2.8], [8.6, 1.6, 0.5], '#d8a632', metal, '#a87a1c'), box([-1.2, 6.6, -3], [2.4, 2.6, 0.5], '#2ab0a4', glow, null, 0, 0.4), box([-4.4, -3.6, -2.7], [1.5, 5, 0.4], c, cloth, c2), box([2.2, -4.6, 2.4], [1.6, 6, 0.4], c, cloth, c2)],
    handL: [box([-1.4, -17.5, 1.2], [1, 5, 0.4], c, cloth, c2)], handR: [box([0.4, -16.6, 1.2], [1, 4, 0.4], c, cloth, c2)], anim: 'shambler',
  });
}
{
  const c = '#4d5464', c2 = '#2f3440', tr = '#c79a3c';
  MODELS.cursed_knight = humanoid({
    legH: 13, legW: 4.2, tw: 10, th: 13, td: 6, aw: 4, ah: 14, hw: 7.8, hh: 8.4, hd: 7.8, colors: { leg: c, leg2: c2, body: c, body2: c2, arm: c, arm2: c2, head: c, head2: c2, eye: '#74e4ff', foot: c2 },
    legPat: noise, bodyPat: noise, armPat: noise, headPat: noise, eyeGlow: true, eyeY: 4, eyeW: 2, eyeH: 0.9,
    headExtra: [box([-3.6, 3.5, -4], [7.2, 1.9, 0.2], '#0c0e14', flat), box([-4.1, 5.6, -4.3], [8.2, 1, 8.5], c2, noise), box([-0.5, 0, -4.35], [1, 5.6, 0.5], tr, metal), box([-1, 8.3, -3], [2, 1.2, 6.6], tr, metal), box([-0.9, 9.2, -2.4], [1.8, 3, 7], '#8a1f3a', fur, '#5c1226'), box([-0.8, 5, 3.6], [1.6, 5.8, 2], '#8a1f3a', fur, '#5c1226'), ...both([box([-3.4, 1, -4.1], [1.6, 0.4, 0.2], '#0c0e14', flat), box([-3.4, 2, -4.1], [1.6, 0.4, 0.2], '#0c0e14', flat)])],
    bodyExtra: [box([-5.3, 5.4, -3.6], [10.6, 7.8, 7.2], c, noise, c2), box([-2.8, -5, -3.75], [5.6, 14.6, 0.4], '#6a1c34', cloth, '#4a1022'), box([-1.4, 3.6, -3.95], [2.8, 2.8, 0.3], tr, metal), box([-5.2, -0.4, -3.4], [10.4, 1.5, 6.8], '#3a2418', leather), box([-4.8, -9, 3.1], [9.6, 21, 0.6], '#5a162c', cloth, '#3a0c1c')],
    handL: [box([-2.7, 0, -2.7], [5, 3.4, 5.4], c, noise, c2), box([-3.6, -15.5, -5], [1.2, 12.5, 10], '#5a162c', cloth, '#3a0c1c'), box([-3.8, -16, -5.5], [1.3, 1, 11], tr, metal), box([-3.8, -4, -5.5], [1.3, 1, 11], tr, metal), box([-4.1, -11, -1.8], [0.8, 3.6, 3.6], tr, metal)],
    handR: [box([-2.3, 0, -2.7], [5, 3.4, 5.4], c, noise, c2), box([-0.6, -13.4, -2.6], [1.2, 1.2, 5.4], '#3a2418', leather), box([-0.7, -14.8, -3.6], [1.4, 4, 1.2], tr, metal), box([-0.45, -14, -19], [0.9, 2.4, 15.6], '#b8c4d4', noise, '#93a0b4'), box([-0.4, -13.5, -21], [0.8, 1.4, 2.2], '#dce6f2', noise)],
    anim: 'biped',
  });
}

// ======================================================================= mushroom folk and living crystal
MODELS.sporeling = humanoid({
  legH: 3.4, legW: 2.6, tw: 6.4, th: 5.4, td: 5.6, aw: 1.9, ah: 5, hw: 6, hh: 4.4, hd: 5.4, colors: { leg: '#e8dcc0', body: '#efe4cc', body2: '#d2c2a0', arm: '#e8dcc0', head: '#efe4cc', head2: '#d8caa8', eye: '#241a1a' },
  legPat: noise, bodyPat: noise, armPat: noise, headPat: noise, eyeY: 1.5, eyeW: 1.3, eyeH: 1.7,
  headExtra: [box([-6.2, 3.7, -6.2], [12.4, 3, 12.4], '#cf3338', noise, '#a8222c'), box([-5, 6.6, -5], [10, 2, 10], '#cf3338', noise, '#a8222c'), box([-3, 8.5, -3], [6, 1.2, 6], '#cf3338', noise, '#a8222c'), ...[[-4.6, 5.2, -6.4, 2.2, 1.6, 0.4], [2.2, 4.2, -6.4, 2.6, 1.8, 0.4], [-6.4, 4.4, -1, 0.4, 1.8, 2.6], [6, 4.6, -3.4, 0.4, 1.6, 2.2], [6, 4.2, 2, 0.4, 2, 2.4], [-3.4, 8.4, -3.4, 2.2, 0.4, 1.8], [2.6, 8.4, -4.4, 1.6, 0.4, 2], [-1.2, 9.5, -1.4, 2.6, 0.4, 2.4], [1.6, 8.4, 2.6, 2.4, 0.4, 1.8], [-2.6, 4.4, 6, 2.6, 1.8, 0.4]].map(([x, y, z, w, h, d]) => box([x, y, z], [w, h, d], '#fff3e2', flat)), box([-5.4, 3.1, -5.4], [10.8, 0.7, 10.8], '#f0d8b4', stripes, '#d0b088', 1),
    ...both([box([-2.4, 2.6, -2.85], [0.5, 0.5, 0.2], '#ffffff', flat), box([-2.9, 0.7, -2.8], [1, 0.6, 0.2], '#f0a0a0', flat)]), box([-0.8, 0.8, -2.82], [1.6, 0.4, 0.2], '#5a2a2a', flat)],
  anim: 'biped',
});
{
  const cr = (o, s, c = '#69dcff', c2 = '#b9f4ff') => box(o, s, c, glow, c2, 0, 0.75);
  MODELS.shardling = humanoid({
    legH: 7, legW: 4.8, tw: 12, th: 10, td: 8, aw: 4.4, ah: 14, hw: 6.4, hh: 5.6, hd: 6, colors: { leg: '#5b5f6e', leg2: '#3d404c', body: '#666a7a', body2: '#444855', arm: '#5b5f6e', arm2: '#3d404c', head: '#666a7a', head2: '#444855', eye: '#c9f7ff' },
    legPat: rock, bodyPat: rock, armPat: rock, headPat: rock, eyeGlow: true, eyeY: 2.2, eyeW: 1.7, eyeH: 1.2,
    headExtra: [cr([-1, 5, -1.6], [2, 4.6, 2]), cr([-3, 4.8, 0], [1.6, 3, 1.6], '#b58aff', '#e2ccff'), cr([1.6, 4.8, 0.4], [1.4, 2.4, 1.4])],
    bodyExtra: [cr([-1.7, 3.6, -4.6], [3.4, 3.6, 1.4]), cr([-4.6, 9, 0.6], [2.4, 6, 2.4]), cr([-1.6, 9.4, 1.8], [2.6, 8, 2.6], '#b58aff', '#e2ccff'), cr([2, 9, 0.4], [2.6, 5, 2.4]), cr([-0.4, 5, 3.6], [2.2, 3, 3.4], '#b58aff', '#e2ccff'), box([-6.6, 7, -4.4], [13.2, 3.6, 8.8], '#565a68', rock, '#3d404c')],
    handL: [cr([-2.9, -2, -1], [1.4, 3.4, 2]), box([-2.8, -14.6, -2.8], [5.4, 5, 5.6], '#565a68', rock, '#3d404c')], handR: [cr([1.5, -2.6, -1], [1.4, 3.4, 2], '#b58aff', '#e2ccff'), box([-2.6, -14.6, -2.8], [5.4, 5, 5.6], '#565a68', rock, '#3d404c')],
    anim: 'golem',
  });
}

// ======================================================================= pirates and bandits
const CUTLASS = [box([-0.5, -12, -1.6], [1, 1.2, 3.2], '#3a2418', leather), box([-0.9, -13, -2.6], [1.8, 3.2, 1], '#d8b040', metal), box([-0.35, -12.6, -11.4], [0.7, 2.2, 9], '#cfd8e2', metal, '#98a4b4'), box([-0.3, -11.6, -14.2], [0.6, 2, 3.2], '#e4ecf4', metal, '#98a4b4')];
const bandana = (c) => [box([-4, 5.6, -4.1], [8, 2.9, 8.2], c, spots, shadeHex(c, 1.5), 1.2), box([-1.2, 4.6, 3.9], [2.4, 2.2, 1.2], c, cloth), box([-2.2, 1.6, 4], [1.3, 3.4, 0.6], c, cloth), box([0.8, 0.8, 4], [1.3, 4.2, 0.6], c, cloth)];
const patch = [box([0.7, 2.3, -4.1], [2.4, 2.7, 0.4], '#17120f', leather), box([-3.9, 4.7, -3.95], [7.8, 0.5, 0.3], '#17120f', flat)];
const tricorn = [box([-4.3, 6.4, -4.3], [8.6, 3.2, 8.6], '#26202a', cloth, '#17131a'), box([-7, 6, -5.6], [14, 1, 11.4], '#26202a', cloth, '#17131a'), box([-6.4, 6.8, -6.2], [12.8, 2.6, 1], '#26202a', cloth, '#17131a'), ...both([box([-7.6, 6.8, -5], [1, 2.4, 10], '#26202a', cloth, '#17131a')]), box([-6.4, 9.2, -6.3], [12.8, 0.4, 1.2], '#d8b040', metal), box([-1.2, 7.2, -6.5], [2.4, 1.6, 0.4], '#efe9da', flat), box([4, 8, 2], [1, 5.6, 2.6], '#c8303a', PAT.feathers)];
const P0 = { eye: '#4a6a3a', belt: '#3a2416', boots: '#2a1c14', handR: CUTLASS };
export const PEOPLE = {
  pirate: [
    { skin: '#c98e62', hair: '#241812', hairStyle: 'short', beard: '#241812', beardStyle: 'full', shirt: '#e9e2d2', shirt2: '#a8303a', stripe: 1.5, pants: '#33405a', earring: '#e0b040', hat: bandana('#b8303a') },
    { skin: '#8a5a3a', hair: '#17110e', hairStyle: 'bald', beard: '#17110e', beardStyle: 'goatee', shirt: '#d9d2c0', vest: '#5a3420', pants: '#5a4630', rolled: true, wide: 1.1, hat: patch.concat(bandana('#2f5a8a')) },
    { skin: '#e0b088', hair: '#a8461c', hairStyle: 'ponytail', shirt: '#2f6a62', vest: '#3a2a20', pants: '#4a3a2c', freckles: '#b87a50', earring: '#e0b040', hat: bandana('#26202a') },
    { skin: '#d6a27a', hair: '#1c1614', hairStyle: 'long', beard: '#1c1614', beardStyle: 'long', shirt: '#efe8d8', jacket: { tee: '#efe8d8', lining: '#d8b040' }, sleeve: '#7a1c2a', pants: '#26202a', cape: '#7a1c2a', capeTrim: '#d8b040', wide: 1.12, hat: tricorn.concat(patch) },
  ],
  bandit: [
    { skin: '#c99a70', hair: '#3a2418', shirt: '#4c5238', vest: '#5a4028', pants: '#3a3428', scarf: '#8a2c24' },
    { skin: '#9a6a46', hair: '#17110e', hairStyle: 'messy', shirt: '#5c4632', vest: '#33302c', pants: '#2c2c30', scarf: '#33302c' },
    { skin: '#e4bc94', hair: '#8a5a2a', hairStyle: 'braids', shirt: '#6a5a44', vest: '#3e4a34', pants: '#4a3a2c', scarf: '#c08a2c' },
  ].map(o => Object.assign({ handR: BOW('#5a3a20'), belt: '#2c1c12', boots: '#2c1c12', pouch: '#7a5230', eye: '#5a4a2a',
    hat: [box([-3.9, 0.1, -4.15], [7.8, 2.4, 7.4], o.scarf, cloth, shadeHex(o.scarf, 0.75)), box([-4.35, 5.4, -4], [8.7, 3.4, 8.7], shadeHex(o.vest, 0.85), leather), box([-4.4, 0.4, 0.4], [8.8, 5.4, 4.4], shadeHex(o.vest, 0.85), leather)] }, o, { scarf: null })),
};
for (const k of Object.keys(PEOPLE)) MODELS[k] = Object.assign(personModel(Object.assign({}, P0, PEOPLE[k][0])), { anim: 'raider' });
const CREW = new Map();
export function crewModel(kind, i) {
  const list = PEOPLE[kind], n = ((i % list.length) + list.length) % list.length, key = kind + n;
  let m = n ? CREW.get(key) : MODELS[kind];
  if (!m) CREW.set(key, m = Object.assign(personModel(Object.assign({}, P0, list[n])), { anim: 'raider' }));
  return m;
}
