// 3D box models for weapons that are held pointing forward (crossbows, firearms, spears).
// Flat item sprites read badly when seen end-on, so these are built from boxes like creature models.
// Coordinates are metres in the hand frame: fist at the origin, -Z forward (muzzle/tip), +Y up.
import { PAT } from '../mobs/models.js';
import { mat4 } from '../core/math.js';

function C(h) { const v = parseInt(h.slice(1), 16); return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; }
const WOOD = C('#7a5432'), WOOD_D = C('#4e3420'), WOOD_L = C('#9a7044');
const IRON = C('#c4c8d0'), IRON_D = C('#6e737c');
const GUN = C('#3a4048'), GUN_L = C('#5e6670');
const BRASS = C('#c89a3a'), BRASS_D = C('#8a6420');
const STRING = C('#dcd8cc'), LEATHER = C('#6a4024'), FEATHER = C('#ece8e0');
const HEADS = { flint_spear: [C('#55555e'), C('#2e2e34')], iron_spear: [C('#d4d6dc'), C('#8a8e96')] };

// st: { load: 0..1 crank/load progress, loaded: bool }
export function heldModel(it, st = {}) {
  if (!it || !it.tool) return null;
  const out = [];
  const A = (x0, y0, z0, x1, y1, z1, c, p = PAT.noise, c2 = c) => out.push({ t: 0, a: [x0, y0, z0], b: [x1, y1, z1], c, p, c2 });
  const L = (p0, p1, w, h, c, p = PAT.noise, c2 = c) => out.push({ t: 1, p0, p1, w, h, c, p, c2 });
  const type = it.tool.type;
  if (type === 'crossbow') {
    A(-0.024, 0.02, -0.40, 0.024, 0.06, 0.10, WOOD, PAT.bark, WOOD_D);       // stock
    A(-0.009, 0.06, -0.40, 0.009, 0.066, -0.03, WOOD_D);                     // bolt groove
    A(-0.03, -0.035, 0.06, 0.03, 0.06, 0.22, WOOD_D, PAT.bark, WOOD);        // butt
    A(-0.018, -0.07, -0.02, 0.018, 0.02, 0.05, WOOD);                        // grip
    A(-0.006, -0.04, -0.06, 0.006, 0.02, -0.035, IRON_D, PAT.metal);          // trigger
    A(-0.032, 0.012, -0.44, 0.032, 0.068, -0.39, IRON, PAT.metal, IRON_D);   // front cap
    A(-0.03, 0.055, -0.08, 0.03, 0.075, -0.03, IRON_D, PAT.metal);            // latch
    const tipL = [-0.21, 0.045, -0.35], tipR = [0.21, 0.045, -0.35];
    L([0, 0.045, -0.415], [-0.11, 0.045, -0.395], 0.024, 0.032, WOOD_L, PAT.bark, WOOD);
    L([-0.11, 0.045, -0.395], tipL, 0.02, 0.028, WOOD_L, PAT.bark, WOOD);
    L([0, 0.045, -0.415], [0.11, 0.045, -0.395], 0.024, 0.032, WOOD_L, PAT.bark, WOOD);
    L([0.11, 0.045, -0.395], tipR, 0.02, 0.028, WOOD_L, PAT.bark, WOOD);
    A(tipL[0] - 0.012, 0.03, tipL[2] - 0.012, tipL[0] + 0.012, 0.06, tipL[2] + 0.012, IRON, PAT.metal);
    A(tipR[0] - 0.012, 0.03, tipR[2] - 0.012, tipR[0] + 0.012, 0.06, tipR[2] + 0.012, IRON, PAT.metal);
    const pull = st.loaded ? 1 : (st.load || 0);
    const nock = [0, 0.066, -0.34 + 0.27 * pull];
    L(tipL, nock, 0.006, 0.006, STRING, PAT.flat);
    L(tipR, nock, 0.006, 0.006, STRING, PAT.flat);
    if (st.loaded) {
      L([0, 0.074, -0.07], [0, 0.074, -0.45], 0.012, 0.012, WOOD_L, PAT.flat, WOOD);
      L([0, 0.074, -0.45], [0, 0.074, -0.5], 0.022, 0.006, IRON, PAT.metal);
      L([0, 0.074, -0.07], [0, 0.074, -0.12], 0.03, 0.004, FEATHER, PAT.flat);
    }
    return out;
  }
  if (type === 'gun' && it.tool.gun === 'pistol') {
    A(-0.017, 0.05, -0.36, 0.017, 0.084, 0.0, GUN, PAT.metal, GUN_L);       // barrel
    A(-0.021, 0.046, -0.378, 0.021, 0.088, -0.35, BRASS, PAT.metal, BRASS_D); // muzzle ring
    A(-0.02, 0.026, -0.25, 0.02, 0.056, 0.02, WOOD, PAT.bark, WOOD_D);       // forestock
    A(0.017, 0.034, -0.045, 0.026, 0.078, 0.045, BRASS, PAT.metal, BRASS_D); // lock plate
    L([0.004, 0.072, 0.025], [0.004, 0.112, 0.045], 0.012, 0.016, GUN_L, PAT.metal);  // hammer
    A(-0.008, 0.082, -0.03, 0.008, 0.104, -0.008, GUN_L, PAT.metal);         // frizzen
    L([0, 0.045, 0.0], [0, -0.1, 0.075], 0.036, 0.05, WOOD, PAT.bark, WOOD_D); // grip
    L([0, -0.088, 0.07], [0, -0.118, 0.084], 0.044, 0.058, BRASS, PAT.metal, BRASS_D); // butt cap
    A(-0.004, 0.0, -0.065, 0.004, 0.012, -0.005, BRASS, PAT.metal);           // trigger guard
    A(-0.003, 0.008, -0.034, 0.003, 0.03, -0.024, GUN, PAT.metal);            // trigger
    return out;
  }
  if (type === 'gun') {
    A(-0.022, 0.05, -0.58, 0.022, 0.094, 0.02, BRASS, PAT.metal, BRASS_D);  // barrel
    A(-0.03, 0.042, -0.62, 0.03, 0.102, -0.578, BRASS, PAT.metal, BRASS_D); // flare
    A(-0.04, 0.032, -0.652, 0.04, 0.112, -0.618, BRASS, PAT.metal, BRASS_D);
    A(-0.026, 0.02, -0.42, 0.026, 0.056, 0.03, WOOD, PAT.bark, WOOD_D);      // forestock
    A(0.022, 0.03, -0.03, 0.031, 0.082, 0.06, GUN, PAT.metal, GUN_L);        // lock
    L([0.004, 0.08, 0.03], [0.004, 0.122, 0.052], 0.013, 0.018, GUN_L, PAT.metal);
    L([0, 0.045, 0.02], [0, -0.07, 0.38], 0.046, 0.075, WOOD, PAT.bark, WOOD_D); // shoulder stock
    A(-0.004, -0.002, -0.07, 0.004, 0.012, 0.0, GUN_L, PAT.metal);
    A(-0.003, 0.006, -0.04, 0.003, 0.028, -0.03, GUN, PAT.metal);
    return out;
  }
  if (type === 'spear') {
    const [h, h2] = HEADS[it.name] || HEADS.iron_spear;
    L([0, 0, 0.3], [0, 0, -0.86], 0.03, 0.03, WOOD_L, PAT.bark, WOOD);       // shaft
    A(-0.021, -0.021, -0.9, 0.021, 0.021, -0.83, LEATHER, PAT.cloth);        // binding
    A(-0.021, -0.021, -0.05, 0.021, 0.021, 0.05, LEATHER, PAT.cloth);        // hand wrap
    L([0, 0, -0.86], [0, 0, -1.2], 0.09, 0.016, h, PAT.metal, h2);           // leaf blade
    L([0, 0, -0.86], [0, 0, -1.14], 0.016, 0.07, h, PAT.metal, h2);
    L([0, 0, -1.18], [0, 0, -1.26], 0.03, 0.012, h, PAT.metal, h2);          // tip
    A(-0.018, -0.018, 0.3, 0.018, 0.018, 0.33, IRON_D, PAT.metal);            // butt cap
    return out;
  }
  return null;
}

// Push a held model's boxes. H = view-space hand matrix, invView converts view -> camera-relative world.
export function pushHeldModel(er, boxes, H, invView, light) {
  const tmp = mat4.create();
  for (const b of boxes) {
    const M = mat4.create();
    if (b.t === 0) {
      M.set(H);
      mat4.translate(M, M, b.a[0], b.a[1], b.a[2]);
      const sx = b.b[0] - b.a[0], sy = b.b[1] - b.a[1], sz = b.b[2] - b.a[2];
      mat4.scale(M, M, sx, sy, sz);
      er.pushBox(mat4.multiply(tmp, invView, M).slice(), b.c, b.p, b.c2, 0, sx * 16, sy * 16, sz * 16, 3, light);
    } else {
      const dx = b.p1[0] - b.p0[0], dy = b.p1[1] - b.p0[1], dz = b.p1[2] - b.p0[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      // side axis (horizontal, perpendicular to the bar) and up axis
      let sxv = -dz, syv = 0, szv = dx; let sl = Math.hypot(sxv, syv, szv);
      if (sl < 1e-5) { sxv = 1; syv = 0; szv = 0; sl = 1; }
      sxv /= sl; syv /= sl; szv /= sl;
      const ux = (dy * szv - dz * syv) / len, uy = (dz * sxv - dx * szv) / len, uz = (dx * syv - dy * sxv) / len;
      const L = mat4.create();
      L[0] = sxv * b.w; L[1] = syv * b.w; L[2] = szv * b.w;
      L[4] = ux * b.h; L[5] = uy * b.h; L[6] = uz * b.h;
      L[8] = dx; L[9] = dy; L[10] = dz;
      L[12] = b.p0[0] - (sxv * b.w + ux * b.h) / 2; L[13] = b.p0[1] - (syv * b.w + uy * b.h) / 2; L[14] = b.p0[2] - (szv * b.w + uz * b.h) / 2;
      mat4.multiply(M, H, L);
      er.pushBox(mat4.multiply(tmp, invView, M).slice(), b.c, b.p, b.c2, 0, b.w * 16, b.h * 16, len * 16, 3, light);
    }
  }
}
