// People: the detailed humanoid builder shared by villagers, wizards and the third-person player.
// Tapered bodies with necks, elbows and knees, hands with fingers and thumbs, soled boots, layered hair with loose
// locks, beards, hats and clothing layers. Eyes are drawn and animated (blinking, glancing) by the box shader.
import { box, part, PAT } from './models.js';

function fin(m) {
  const idx = {};
  m.parts.forEach((p, i) => { idx[p.name] = i; });
  for (const p of m.parts) p.pi = p.parent ? idx[p.parent] : -1;
  m.index = idx;
  return m;
}
const mir = (bs) => bs.map(b => Object.assign({}, b, { o: [-(b.o[0] + b.s[0]), b.o[1], b.o[2]] }));
const both = (bs) => bs.concat(mir(bs));
export function shadeHex(h, k) {
  const v = parseInt(h.slice(1), 16), f = (s) => Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * k)));
  return '#' + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, '0');
}

// ---------------------------------------------------------------- hair
// The head is 7.4 wide (x and z from -3.7 to 3.7, y from 0.3 to 7.9). Every style returns { b: boxes, locks: tilted boxes }.
// lk(x, y, z, rx, rz, boxes) is one lock of hair, tilted about its root.
const lk = (x, y, z, rx, rz, b) => ({ p: [x, y, z], r: [rx, 0, rz], b });
const cap = (c, c2, hat, P = PAT.hair) => [
  box([-4.1, 6.1, -3.9], [8.2, 2.3, 8.1], c, P, c2),
  box([-4.05, 1.5, 1.5], [8.1, 5.6, 2.7], c, P, c2),
  box([-3.1, 0.4, 2.2], [6.2, 1.5, 1.7], c, P, c2),
  ...both([box([-4.2, 3.6, -1.5], [0.8, 3.4, 4], c, P, c2), box([-4.05, 2.5, -2.3], [0.5, 4, 1.3], c, P, c2)]),
  ...(hat ? [] : [box([-3.5, 8.1, -3.2], [7, 0.8, 6.8], c, P, c2)]),
];
const HAIR = {
  short: (c, c2, hat) => ({ b: cap(c, c2, hat).concat([
    box([-3.95, 6, -4.3], [2.9, 1.8, 0.9], c, PAT.hair, c2), box([-1.3, 6.35, -4.5], [2.8, 1.6, 1], c, PAT.hair, c2), box([1.2, 5.85, -4.3], [2.75, 2, 0.9], c, PAT.hair, c2),
  ]) }),
  messy: (c, c2, hat) => ({ b: cap(c, c2, hat), locks: [
    lk(-2.9, 7.6, -3.9, 0, -0.22, [box([-1.1, -2.1, -0.55], [2.2, 2.6, 1], c, PAT.hair, c2)]),
    lk(-0.9, 7.8, -4, 0, 0.2, [box([-1.1, -1.8, -0.6], [2.1, 2.3, 1], c, PAT.hair, c2)]),
    lk(1.2, 7.8, -4, 0, 0.42, [box([-1, -2.2, -0.55], [2, 2.7, 1], c, PAT.hair, c2)]),
    lk(3.1, 7.4, -3.8, 0, 0.28, [box([-1, -2.2, -0.55], [1.9, 2.6, 1], c, PAT.hair, c2)]),
    lk(-2.2, 1.8, 3.9, 0.3, 0.15, [box([-1.1, -1.6, -0.5], [2.2, 2.4, 1], c, PAT.hair, c2)]),
    lk(1.4, 1.6, 3.9, 0.35, -0.12, [box([-1.1, -1.5, -0.5], [2.3, 2.4, 1], c, PAT.hair, c2)]),
  ].concat(hat ? [] : [
    lk(-1.9, 8.5, -1.3, -0.3, 0.3, [box([-1.2, -0.6, -1.2], [2.4, 1.7, 2.6], c, PAT.hair, c2)]),
    lk(1.5, 8.5, -0.6, -0.22, -0.32, [box([-1.3, -0.6, -1.2], [2.5, 1.6, 2.6], c, PAT.hair, c2)]),
    lk(0, 8.4, 1.9, 0.38, 0.1, [box([-1.4, -0.6, -1.1], [2.8, 1.6, 2.3], c, PAT.hair, c2)]),
  ]) }),
  long: (c, c2, hat) => ({ b: cap(c, c2, hat).concat(both([
    box([-3.95, 5.7, -4.25], [3.3, 2.1, 0.9], c, PAT.hair, c2), box([-4.35, -2.2, -1.4], [1, 7.6, 4.3], c, PAT.hair, c2), box([-4.15, 3.2, -2.9], [0.6, 3.6, 1.6], c, PAT.hair, c2)]),
    [box([-4.1, -3.4, 2.5], [8.2, 6, 1.9], c, PAT.hair, c2), box([-3.3, -4.7, 2.7], [6.6, 1.6, 1.4], c, PAT.hair, c2)]) }),
  ponytail: (c, c2, hat) => ({ b: cap(c, c2, hat).concat([
    box([-3.95, 5.8, -4.3], [4.6, 2, 0.9], c, PAT.hair, c2), box([0.5, 6.4, -4.25], [3.4, 1.4, 0.8], c, PAT.hair, c2), box([-4.15, 1.6, -2.7], [0.55, 4.8, 1], c, PAT.hair, c2),
    box([-1, 5, 3.8], [2, 1.9, 1.3], '#b03a3a', PAT.cloth)]),
    locks: [lk(0, 6, 4.6, 0.3, 0.06, [box([-1.25, -5.4, -0.6], [2.5, 6, 1.9], c, PAT.hair, c2), box([-0.8, -7, -0.4], [1.6, 1.9, 1.4], c, PAT.hair, c2)])] }),
  bun: (c, c2, hat) => ({ b: cap(c, c2, hat).concat(both([box([-3.95, 5.8, -4.25], [3.5, 2, 0.9], c, PAT.hair, c2), box([-4.1, 1.4, -2.6], [0.5, 5, 0.9], c, PAT.hair, c2)]),
    hat ? [box([-1.6, 1.8, 3.8], [3.2, 2.8, 2], c, PAT.wool, c2)] : [box([-1.9, 7.4, 1.3], [3.8, 3.2, 3.6], c, PAT.wool, c2), box([-1.4, 7.1, 1.1], [2.8, 0.7, 4], '#c8a040', PAT.flat)]) }),
  bald: (c, c2) => ({ b: [box([-4.05, 1.6, 2.2], [8.1, 3.4, 1.9], c, PAT.hair, c2), ...both([box([-4.1, 2.5, -1], [0.6, 2.5, 3.6], c, PAT.hair, c2)])] }),
  curly: (c, c2, hat) => ({ b: [
    box([-4.5, hat ? 5.6 : 5.8, -4.3], [9, hat ? 2.6 : 3.4, 8.9], c, PAT.wool, c2), box([-4.4, 1, 1.5], [8.8, 5.2, 3.1], c, PAT.wool, c2),
    ...both([box([-4.75, 2.4, -1.7], [1.2, 4, 4], c, PAT.wool, c2)]), box([-3.4, 5.4, -4.75], [6.6, 2, 1], c, PAT.wool, c2)].concat(hat ? [] : [box([-3.5, 8.7, -3.2], [7, 1.2, 6.8], c, PAT.wool, c2)]) }),
  braids: (c, c2, hat) => ({ b: cap(c, c2, hat).concat(both([box([-3.95, 5.7, -4.25], [3.4, 2.1, 0.9], c, PAT.hair, c2),
    box([-4.75, 1.2, -1.5], [1.7, 2.6, 1.8], c, PAT.wool, c2), box([-4.65, -1, -1.45], [1.5, 2.4, 1.7], c, PAT.wool, c2), box([-4.55, -3, -1.4], [1.3, 2.2, 1.5], c, PAT.wool, c2),
    box([-4.6, -3.5, -1.45], [1.4, 0.7, 1.6], '#c84a3a', PAT.flat), box([-4.4, -4.6, -1.3], [1, 1.2, 1.3], c, PAT.hair, c2)])) }),
};
const BEARD = {
  full: (c, c2) => [box([-3.3, -1.5, -4.35], [6.6, 2.4, 1.7], c, PAT.hair, c2), ...both([box([-3.95, -0.7, -3.9], [1.4, 3.6, 3.2], c, PAT.hair, c2), box([-2.1, 1.65, -4.2], [1.9, 0.75, 0.6], c, PAT.hair, c2)])],
  long: (c, c2) => BEARD.full(c, c2).concat([box([-2.6, -5.6, -4.5], [5.2, 4.6, 1.5], c, PAT.hair, c2), box([-1.6, -8.2, -4.4], [3.2, 3, 1.3], c, PAT.hair, c2)]),
  mustache: (c, c2) => both([box([-2.3, 1.6, -4.25], [2.1, 0.85, 0.6], c, PAT.hair, c2), box([-2.7, 1, -4.1], [0.8, 1.1, 0.5], c, PAT.hair, c2)]),
  goatee: (c, c2) => [box([-1.2, -1.4, -4.3], [2.4, 2.2, 0.9], c, PAT.hair, c2), ...both([box([-1.8, 1.65, -4.15], [1.6, 0.65, 0.5], c, PAT.hair, c2)])],
  stubble: () => [],
};

// o: { skin, skinDark, hair, hair2, hairStyle, beard, beardStyle, eye, shirt, shirt2, sleeve, pants, pants2, boots,
//      collar, belt, buckle, apron, vest, robe, robeTrim, scarf, cape, rolled, glasses, blush, earring, hat:[boxes], jacket,
//      handR:[boxes], back:[boxes], height (scale), wide (shoulder factor), stripe }
export function personModel(o) {
  const parts = [];
  const sk = o.skin, skd = o.skinDark || shadeHex(sk, 0.84);
  const W = o.wide || 1, tw = 8 * W;
  const pants = o.pants || '#3a3a46', pants2 = o.pants2 || shadeHex(pants, 0.82), boots = o.boots || '#4a3424', boots2 = shadeHex(boots, 0.62);
  const sleeve = o.sleeve || o.shirt, shirt2 = o.shirt2 || shadeHex(o.shirt, 0.84);
  const P = (name, parent, pivot, boxes, rest) => parts.push(part(name, parent, pivot, boxes, rest ? { rest } : {}));

  // ---- legs: thigh, then shin and boot below the knee
  const thigh = [box([-1.95, -6, -1.95], [3.9, 6.3, 3.9], pants, PAT.cloth, pants2)];
  const shin = [
    box([-1.75, -2.4, -1.75], [3.5, 3.1, 3.5], pants, PAT.cloth, pants2),
    box([-1.9, -4.4, -1.9], [3.8, 2.7, 3.8], boots, PAT.leather, boots2),
    box([-1.95, -5.2, -2.75], [3.9, 1.9, 4.75], boots, PAT.leather, boots2),
    box([-2.1, -5.5, -2.95], [4.2, 0.7, 5.1], boots2, PAT.noise),
    box([-2.1, -2.2, -2.1], [4.2, 0.75, 4.2], shadeHex(boots, 1.25), PAT.leather, boots),
    box([-0.9, -3.3, -2.05], [1.8, 0.35, 0.25], shadeHex(boots, 1.5), PAT.flat),
  ];
  if (o.kneePatch) thigh.push(box([-1.3, -5.6, -2.1], [2.6, 2.2, 0.3], o.kneePatch, PAT.cloth));
  P('legL', null, [-2, 11, 0], thigh); P('legR', null, [2, 11, 0], mir(thigh));
  P('shinL', 'legL', [-2, 5.5, 0], shin); P('shinR', 'legR', [2, 5.5, 0], mir(shin));

  // ---- torso: broad at the shoulders, narrower at the waist, with a neck
  const body = [
    box([-tw / 2, 5, -2.15], [tw, 6, 4.3], o.shirt, PAT.cloth, shirt2, o.stripe || 0),
    box([-tw / 2 + 0.35, -0.2, -1.95], [tw - 0.7, 5.6, 3.9], o.shirt, PAT.cloth, shirt2, o.stripe || 0),
    box([-2.7, 10.7, -1.7], [5.4, 0.7, 3.4], o.shirt, PAT.cloth, shirt2),
    box([-1.6, 10.6, -1.5], [3.2, 1.6, 3], skd, PAT.skin, skd),
  ];
  if (o.jacket) {
    // open jacket over a pale shirt: zip, pockets, drawstrings and a hood resting on the shoulders
    const j = o.jacket;
    body.push(box([-1.25, 0.8, -2.28], [2.5, 10.2, 0.3], j.tee, PAT.cloth, shadeHex(j.tee, 0.86)), box([-1, 10, -1.95], [2, 0.8, 0.4], skd, PAT.skin, skd),
      ...both([
        box([-1.75, 0.8, -2.42], [0.6, 10, 0.45], shirt2, PAT.cloth, shirt2), box([-1.18, 0.9, -2.44], [0.16, 9, 0.2], '#c8ccd4', PAT.metal),
        box([-3.45, 1.7, -2.3], [1.7, 1.9, 0.4], shirt2, PAT.cloth, shirt2), box([-3.5, 3.4, -2.36], [1.8, 0.4, 0.4], j.lining, PAT.flat),
        box([-3.3, 9.9, -2.35], [2.2, 1.5, 1.6], o.shirt, PAT.cloth, shirt2), box([-1.62, 7.3, -2.62], [0.26, 2.9, 0.2], j.lining, PAT.flat),
      ]),
      box([-3.5, 8.3, 1.7], [7, 3.1, 2], o.shirt, PAT.cloth, shirt2), box([-2.6, 7.6, 2.1], [5.2, 1.2, 1.6], shirt2, PAT.cloth, shirt2), box([-2.7, 11, 1.75], [5.4, 0.55, 1.5], j.lining, PAT.cloth, j.lining));
  } else {
    body.push(...both([box([-2.5, 10, -2.45], [2.3, 1.2, 0.9], o.collar || shirt2, PAT.cloth, o.collar || shirt2)]));
    if (!o.apron && !o.robe && !o.vest) body.push(...[2.6, 5.2, 7.8].map(y => box([-0.3, y, -2.32], [0.6, 0.6, 0.3], '#d8ccb0', PAT.flat)));
  }
  if (o.vest) {
    const v = o.vest, v2 = shadeHex(v, 0.8);
    body.push(...both([box([-tw / 2 - 0.2, 0.9, -2.45], [tw * 0.37, 10, 4.9], v, PAT.leather, v2), box([-tw * 0.13 - 0.36, 1.1, -2.6], [0.4, 9.4, 0.3], v2, PAT.flat), box([-tw / 2 + 0.5, 2.4, -2.62], [1.7, 1.4, 0.3], v2, PAT.leather, v2)]),
      box([-tw / 2 - 0.2, 0.9, 0.8], [tw + 0.4, 10, 1.75], v, PAT.leather, v2));
  }
  if (o.apron) {
    const a2 = shadeHex(o.apron, 0.8);
    body.push(box([-3.4, -6.6, -2.65], [6.8, 7.6, 0.45], o.apron, PAT.leather, a2), box([-2.9, 0.8, -2.65], [5.8, 7.6, 0.45], o.apron, PAT.leather, a2),
      box([-1.7, 2.8, -2.85], [3.4, 2.4, 0.3], o.apronPocket || a2, PAT.leather, a2), ...both([box([-2.7, 8, -2.6], [0.8, 3.2, 0.4], a2, PAT.leather, a2)]), box([-tw / 2 - 0.1, 0.6, -2.3], [tw + 0.2, 0.9, 4.6], a2, PAT.leather, a2));
  }
  if (o.belt) body.push(box([-tw / 2 + 0.1, 0.1, -2.2], [tw - 0.2, 1.3, 4.4], o.belt, PAT.leather, shadeHex(o.belt, 0.7)), box([-0.85, 0, -2.5], [1.7, 1.5, 0.4], o.buckle || '#d8b040', PAT.metal), box([-0.4, 0.4, -2.55], [0.8, 0.7, 0.2], shadeHex(o.belt, 0.6), PAT.flat));
  if (o.pouch) body.push(box([1.9, -1.7, -2.75], [2, 2.3, 1.3], o.pouch, PAT.leather, shadeHex(o.pouch, 0.7)), box([1.8, -0.2, -2.85], [2.2, 0.9, 1.4], shadeHex(o.pouch, 0.78), PAT.leather));
  if (o.scarf) body.push(box([-3.3, 10.1, -2.9], [6.6, 2, 5.8], o.scarf, PAT.cloth, o.scarf2 || shadeHex(o.scarf, 0.8), 2), box([-2.8, 5, -2.95], [1.9, 5.6, 0.6], o.scarf, PAT.cloth, o.scarf2 || shadeHex(o.scarf, 0.8), 2));
  if (o.robe) {
    const r2 = shadeHex(o.robe, 0.8), trim = o.robeTrim || r2;
    body.push(box([-tw / 2 - 0.2, -4, -2.5], [tw + 0.4, 4.6, 5], o.robe, PAT.cloth, r2), box([-tw / 2 - 0.55, -8.4, -2.85], [tw + 1.1, 4.8, 5.7], o.robe, PAT.cloth, r2),
      box([-tw / 2 - 0.65, -8.6, -2.95], [tw + 1.3, 1, 5.9], trim, PAT.cloth, trim), box([-0.7, -8, -3], [1.4, 18.4, 0.3], trim, PAT.cloth, shadeHex(trim, 0.85)),
      box([-tw / 2 - 0.05, 0.3, -2.4], [tw + 0.1, 1.2, 4.8], trim, PAT.cloth, shadeHex(trim, 0.8)), box([1.1, -3.4, -2.95], [0.8, 4, 0.4], trim, PAT.cloth, trim), box([-2.9, 10.2, -2.35], [5.8, 1.1, 4.7], trim, PAT.cloth, trim));
  }
  if (o.back) body.push(...o.back);
  if (o.cape) body.push(box([-tw / 2 + 0.2, 1, 2.3], [tw - 0.4, 10, 0.7], o.cape, PAT.cloth, o.capeTrim || o.cape), box([-tw / 2 - 0.4, -8.6, 2.6], [tw + 0.8, 9.9, 0.7], o.cape, PAT.cloth, o.capeTrim || o.cape), box([-tw / 2 - 0.45, -9.2, 2.55], [tw + 0.9, 0.9, 0.8], o.capeTrim || o.cape, PAT.cloth, o.capeTrim || o.cape), box([-3, 10.4, 1.4], [6, 1.1, 1.6], o.capeTrim || o.cape, PAT.cloth));
  P('body', null, [0, 11, 0], body);

  // ---- arms: upper arm, then forearm and hand below the elbow
  const upper = [box([-1.55, -5.8, -1.6], [3.1, 6.9, 3.2], sleeve, PAT.cloth, shirt2, o.sleeveStripe || 0)];
  if (o.rolled) upper.push(box([-1.7, -6, -1.75], [3.4, 1.2, 3.5], o.cuff || shirt2, PAT.cloth, o.cuff || shirt2));
  const flare = o.robe ? 0.4 : 0;
  const fore = [
    o.rolled ? box([-1.25, -4.2, -1.3], [2.5, 4.6, 2.6], sk, PAT.skin, skd) : box([-1.4 - flare, -4, -1.45 - flare], [2.8 + flare * 2, 4.5, 2.9 + flare * 2], sleeve, PAT.cloth, shirt2, o.sleeveStripe || 0),
    box([-1.25, -5.9, -1.3], [2.5, 2.1, 2.6], sk, PAT.skin, skd),                 // palm
    box([-1.15, -7, -1.25], [2.2, 1.5, 0.75], sk, PAT.skin, skd), box([-1.15, -7.15, -0.45], [2.2, 1.6, 0.8], sk, PAT.skin, skd), box([-1.1, -6.9, 0.4], [2.1, 1.4, 0.75], sk, PAT.skin, skd), // fingers
    box([-1.75, -6.1, -1.55], [0.85, 1.9, 0.95], sk, PAT.skin, skd),              // thumb (inner side)
  ];
  if (!o.rolled) fore.push(box([-1.6 - flare, -4.4, -1.65 - flare], [3.2 + flare * 2, 1, 3.3 + flare * 2], o.cuff || shirt2, PAT.cloth, o.cuff || shirt2));
  else if (o.band !== null) fore.push(box([-1.35, -3.6, -1.4], [2.7, 0.7, 2.8], o.band || boots, PAT.leather, boots2));
  const elbow = 5.2, props = (o.handR || []).map(b => Object.assign({ awake: true }, b, { o: [b.o[0], b.o[1] + elbow, b.o[2]] }));
  P('armL', 'body', [-tw / 2 - 1.5, 21, 0], mir(upper)); P('armR', 'body', [tw / 2 + 1.5, 21, 0], upper);
  P('foreL', 'armL', [-tw / 2 - 1.5, 21 - elbow, 0], mir(fore)); P('foreR', 'armR', [tw / 2 + 1.5, 21 - elbow, 0], fore.concat(props));

  // ---- head & face
  const eye = o.eye || '#3a6aa8', brow = o.brow || shadeHex(o.hair || '#3a2418', 0.75), lip = o.lip || shadeHex(sk, 0.62);
  const nose = shadeHex(sk, 0.93);
  const head = [
    box([-3.7, 0.3, -3.7], [7.4, 7.6, 7.4], sk, PAT.skin, skd, o.blush ? 1 : 0.55),
    box([-2.85, -0.2, -3.45], [5.7, 1.1, 5.4], sk, PAT.skin, skd),                                      // jaw
    box([-2.85, 2.65, -3.82], [1.9, 2.05, 0.16], eye, PAT.eye, sk, -1), box([0.95, 2.65, -3.82], [1.9, 2.05, 0.16], eye, PAT.eye, sk, 1),
    ...both([box([-3, 5, -4], [2.05, 0.5, 0.4], brow, PAT.flat)].concat(o.hideEars || o.hairStyle === 'long' || o.hairStyle === 'curly' ? [] : [box([-4.3, 2.4, -0.9], [0.8, 1.9, 1.5], sk, PAT.skin, skd), box([-4.36, 2.9, -0.55], [0.2, 0.9, 0.7], skd, PAT.flat)])),
    box([-0.6, 1.9, -4.2], [1.2, 1.05, 0.65], nose, PAT.skin, skd), box([-0.35, 2.7, -3.9], [0.7, 0.9, 0.3], sk, PAT.skin, skd),
    box([-1.15, 1.02, -3.78], [2.3, 0.36, 0.14], lip, PAT.flat), ...both([box([-1.5, 1.22, -3.77], [0.42, 0.34, 0.12], lip, PAT.flat)]),
    box([-0.8, 0.66, -3.76], [1.6, 0.3, 0.1], shadeHex(sk, 0.86), PAT.flat),
  ];
  if (o.beardStyle === 'stubble') head.push(box([-3.1, 0.35, -3.74], [6.2, 0.62, 0.08], shadeHex(sk, 0.72), PAT.noise), box([-2, 1.5, -3.74], [4, 0.4, 0.07], shadeHex(sk, 0.76), PAT.noise));
  if (o.freckles) for (const [x, y] of [[-2.9, 2.2], [-2.2, 1.9], [-1.5, 2.3], [1.2, 2.3], [1.9, 1.9], [2.6, 2.2]]) head.push(box([x, y, -3.75], [0.32, 0.32, 0.08], o.freckles, PAT.flat));
  if (o.glasses) head.push(...both([
    box([-3.3, 2.5, -4.25], [2.7, 0.3, 0.3], o.glasses, PAT.metal), box([-3.3, 4.9, -4.25], [2.7, 0.3, 0.3], o.glasses, PAT.metal),
    box([-3.4, 2.6, -4.25], [0.3, 2.5, 0.3], o.glasses, PAT.metal), box([-0.8, 2.6, -4.25], [0.3, 2.5, 0.3], o.glasses, PAT.metal),
    box([-4.15, 4, -4.1], [0.25, 0.35, 3.4], o.glasses, PAT.metal), box([-3.9, 4, -4.2], [0.6, 0.35, 0.25], o.glasses, PAT.metal)]), box([-0.5, 3.9, -4.3], [1, 0.3, 0.3], o.glasses, PAT.metal));
  if (o.earring) head.push(...both([box([-4.4, 1.6, -0.5], [0.35, 0.8, 0.5], o.earring, PAT.metal)]));
  const hs = o.hairStyle === 'none' ? { b: [] } : (HAIR[o.hairStyle] || HAIR.short)(o.hair, o.hair2 || shadeHex(o.hair, 0.6), !!o.hat);
  head.push(...hs.b);
  if (o.beardStyle && o.beard) head.push(...(BEARD[o.beardStyle] || BEARD.full)(o.beard, shadeHex(o.beard, 0.66)));
  if (o.hat) { // hats come off in bed, so there is hair under them
    head.push(...o.hat.map(b => Object.assign({ awake: true }, b)));
    if (o.hat.length && o.hairStyle !== 'none' && o.hair) head.push(Object.assign(box([-3.9, 7, -3.9], [7.8, 1.6, 7.8], o.hair, PAT.hair, o.hair2 || shadeHex(o.hair, 0.6)), { asleep: true }));
  }
  P('head', 'body', [0, 22, 0], head);
  (hs.locks || []).forEach((l, i) => P('lock' + i, 'head', [l.p[0], 22 + l.p[1], l.p[2]], l.b, l.r));
  return fin({ parts, anim: o.anim || 'person', height: 31, hand: [tw / 2 + 1.5, 9.7, -0.2], handPart: 'foreR' });
}
