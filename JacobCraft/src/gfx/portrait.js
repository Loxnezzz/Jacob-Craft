// A small software renderer for box models, used for the character portrait in the inventory. It keeps a depth buffer
// (so small details such as eyes and buttons never sort behind the face they sit on) and paints simplified versions of
// the surface patterns that the box shader in entityRenderer.js uses in the world.
import { PAT } from '../mobs/models.js';

const FACES = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]];
const h2 = (x, y, s) => { let n = Math.imul((x | 0) * 374761393 + (y | 0) * 668265263 + (s | 0) * 1274126177, 1103515245); n ^= n >>> 15; n = Math.imul(n, 2246822519); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };

function rot(m, rx, ry, rz) { // m * Ry * Rx * Rz, column-major 3x3
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const r = [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
  const o = new Array(9);
  for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[c * 3 + k] = m[k] * r[c * 3] + m[3 + k] * r[c * 3 + 1] + m[6 + k] * r[c * 3 + 2];
  return o;
}
// m * the turning part of a 4x4 matrix (its scale is left out)
const turned = (m, M) => { const s = Math.hypot(M[0], M[1], M[2]), o = new Array(9); for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[c * 3 + k] = (m[k] * M[c * 4] + m[3 + k] * M[c * 4 + 1] + m[6 + k] * M[c * 4 + 2]) / s; return o; };
const app = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];

// colour of one texel: u, v in model pixels on the face, w, h the face size
// (returns how much it glows, or -1 where there is nothing at all)
function surface(b, ax, dir, u, v, w, h, seed, time, out, skin) {
  if (b.sample) return b.sample(ax, dir, u / w, v / h, out);
  if (b.p === PAT.skinmap) {
    const [W, H, D] = b.sz, x = Math.min(0.9999, u / w), y = Math.min(0.9999, v / h);              // x runs along +x (or +z on the sides), y upwards
    const tu = ax === 1 ? D + (dir < 0 ? W : 0) + (1 - x) * W : ax === 0 ? (dir > 0 ? (1 - x) * D : D + W + x * D) : (dir < 0 ? D + (1 - x) * W : 2 * D + W + x * W), tv = ax === 1 ? (1 - y) * D : D + (1 - y) * H;
    const i = (Math.min(63, Math.floor(b.uv[1] + tv)) * 64 + Math.min(63, Math.floor(b.uv[0] + tu))) * 4;
    if (!skin || skin[i + 3] < 128) return -1;
    const k = ax === 1 ? 1 : 0.95 + 0.07 * y;
    out[0] = skin[i] / 255 * k; out[1] = skin[i + 1] / 255 * k; out[2] = skin[i + 2] / 255 * k; return 0;
  }
  const c = b.c, d = b.c2, fu = Math.floor(u * 2), fv = Math.floor(v * 2), n = h2(fu, fv, seed), p = b.p;
  let k = 1, mix = 0, glow = 0, col = null;
  if (p === PAT.eye) {
    if (ax !== 2) { out[0] = d[0] * 0.8; out[1] = d[1] * 0.8; out[2] = d[2] * 0.8; return 0; }
    const sg = b.pa < 0 ? -1 : 1, gx = (Math.floor(u / w * 8) + 0.5) / 8, gy = (Math.floor(v / h * 9) + 0.5) / 9, dx = gx - (0.5 - sg * 0.09), dy = gy - 0.45;
    const bt = (time * 0.21) % 1, lid = Math.max(0, 1 - Math.abs(bt / 0.018 - 1));
    col = [0.95, 0.94, 0.92]; k = 1 - 0.22 * Math.max(0, gy - 0.45) * 2;
    if (Math.hypot(dx / 0.33, dy / 0.47) < 1) { col = c; k = 1.35 - 0.6 * gy; }
    if (Math.hypot(dx / 0.17, dy / 0.27) < 1) { col = [0.09, 0.08, 0.08]; k = 1; }
    if (Math.abs(dx + 0.13) < 0.07 && Math.abs(gy - 0.62) < 0.1) { col = [1, 1, 1]; k = 1; glow = 1; }
    if (gy > 0.87) { col = [0.18, 0.13, 0.11]; k = 1; }
    if (gy > 1 - lid) { col = d; k = 1; glow = 0; }
    out[0] = col[0] * k; out[1] = col[1] * k; out[2] = col[2] * k; return glow;
  }
  if (p === PAT.hair) {
    const st = h2(fu, 1, seed), l = h2(Math.floor(u / 1.5), 2, seed);
    mix = 1 - Math.min(1, 0.4 + 0.35 * l + 0.4 * st);
    if (ax !== 1) k = 0.96 + 0.2 * Math.max(0, 1 - Math.abs(v / h - 0.68 - (st - 0.5) * 0.18) / 0.2);
  } else if (p === PAT.skin) {
    k = 0.99 + 0.02 * n;
    if (b.pa > 0.01 && ax === 2 && dir < 0) {
      const qx = Math.abs((fu + 0.5) / 2 / w - 0.5), qy = (fv + 0.5) / 2 / h;
      const cheek = Math.max(0, 1 - Math.hypot((qx - 0.36) * 5.5, (qy - 0.27) * 8)) * b.pa;
      out[0] = c[0]; out[1] = c[1] * (1 - 0.16 * Math.min(1, cheek * 1.6)); out[2] = c[2] * (1 - 0.18 * Math.min(1, cheek * 1.6));
      k = qy > 0.68 ? 0.88 : 1; out[0] *= k; out[1] *= k; out[2] *= k; return 0;
    }
  } else if (p === PAT.cloth) k = 0.96 + ((fu + fv) & 1 ? 0.03 : 0) + 0.04 * n + 0.08 * (h2(Math.floor(u / 1.8), Math.floor(v / 5), seed + 1) - 0.5);
  else if (p === PAT.metal) k = 0.92 + 0.1 * h2(1, Math.floor(v * 3), seed) + (v / h > 0.6 ? 0.1 : 0);
  else if (p !== PAT.flat) { k = 0.92 + 0.12 * n; mix = p === PAT.leather ? 0.25 * h2(fu >> 2, fv >> 1, seed) : 0; }
  if (p !== PAT.flat && Math.min(w, h) > 1.6) {
    const e = Math.min(u, v, w - u, h - v); if (e < 0.5) k *= 0.88;
    if (ax !== 1 && b.s[1] > 3) k *= 0.93 + 0.1 * (v / h);
  }
  for (let i = 0; i < 3; i++) out[i] = (c[i] + (d[i] - c[i]) * mix) * k;
  return 0;
}

// parts: model parts ({ pivot, pi, boxes }), poseOf(part) -> [rx, ry, rz] or null, view: { yaw, pitch, midY, span, time, skin, ss }
export function paintModel(canvas, parts, poseOf, view) {
  const SS = view.ss || 2, W = canvas.width * SS, H = canvas.height * SS, S = H / view.span;
  const buf = canvas._paint || (canvas._paint = { z: new Float32Array(W * H), cv: Object.assign(document.createElement('canvas'), { width: W, height: H }) });
  const g2 = buf.cv.getContext('2d'), img = g2.createImageData(W, H), px = img.data, Z = buf.z.fill(1e9);
  const V = rot([1, 0, 0, 0, 1, 0, 0, 0, 1], view.pitch, 0, 0), VW = rot(V, 0, view.yaw, 0);
  const L = [0.42, 0.68, -0.6], mats = [], c = [0, 0, 0];
  parts.forEach((pt, i) => {
    const par = pt.pi >= 0 ? mats[pt.pi] : { m: VW, t: app(VW, [0, -view.midY, 0]) };
    const q = app(par.m, pt.M ? [pt.pivot[0] + pt.M[12], pt.pivot[1] + pt.M[13], pt.pivot[2] + pt.M[14]] : pt.pivot), r = pt.M ? null : poseOf(pt), at = [q[0] + par.t[0], q[1] + par.t[1], q[2] + par.t[2]];
    const m = pt.M ? turned(par.m, pt.M) : r ? rot(par.m, r[0], r[1], r[2]) : par.m, back = app(m, pt.pivot);
    mats[i] = { m, t: [at[0] - back[0], at[1] - back[1], at[2] - back[2]] };
    pt.boxes.forEach((b, k) => {
      const o = app(m, b.o).map((v, a) => v + at[a]), seed = i * 31 + k;
      for (const [ax, dir] of FACES) {
        const N = [m[ax * 3] * dir, m[ax * 3 + 1] * dir, m[ax * 3 + 2] * dir];
        if (N[2] >= -0.01) continue;                                                   // turned away (we look along +z)
        const ua = ax === 0 ? 2 : 0, va = ax === 1 ? 2 : 1, w = b.s[ua], h = b.s[va];
        const base = dir > 0 ? app(m, [ax === 0 ? b.s[0] : 0, ax === 1 ? b.s[1] : 0, ax === 2 ? b.s[2] : 0]) : [0, 0, 0];
        const P = [o[0] + base[0], o[1] + base[1], o[2] + base[2]], U = [m[ua * 3], m[ua * 3 + 1], m[ua * 3 + 2]], T = [m[va * 3], m[va * 3 + 1], m[va * 3 + 2]];
        if (!(w > 0 && h > 0)) continue;
        const det = U[0] * T[1] - U[1] * T[0]; if (Math.abs(det) < 1e-5) continue;
        const lit = 0.62 + 0.44 * Math.max(0, N[0] * L[0] + N[1] * L[1] + N[2] * L[2]) + 0.1 * Math.max(0, N[1]);
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const [s, t] of [[0, 0], [w, 0], [0, h], [w, h]]) { const X = P[0] + U[0] * s + T[0] * t, Y = P[1] + U[1] * s + T[1] * t; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
        const sx0 = Math.max(0, Math.floor(W / 2 + x0 * S)), sx1 = Math.min(W - 1, Math.ceil(W / 2 + x1 * S)), sy0 = Math.max(0, Math.floor(H / 2 - y1 * S)), sy1 = Math.min(H - 1, Math.ceil(H / 2 - y0 * S));
        for (let sy = sy0; sy <= sy1; sy++) for (let sx = sx0; sx <= sx1; sx++) {
          const dx = (sx + 0.5 - W / 2) / S - P[0], dy = (H / 2 - sy - 0.5) / S - P[1];
          const s = (dx * T[1] - dy * T[0]) / det, t = (dy * U[0] - dx * U[1]) / det;
          if (s < 0 || t < 0 || s > w || t > h) continue;
          const z = P[2] + U[2] * s + T[2] * t, at2 = sy * W + sx;
          if (z >= Z[at2]) continue;
          const e = surface(b, ax, dir, s, t, w, h, seed, view.time || 0, c, view.skin), f = e ? 1 : lit;
          if (e < 0) continue;
          Z[at2] = z;
          px[at2 * 4] = Math.min(255, c[0] * f * 255); px[at2 * 4 + 1] = Math.min(255, c[1] * f * 255); px[at2 * 4 + 2] = Math.min(255, c[2] * f * 255); px[at2 * 4 + 3] = 255;
        }
      }
    });
  });
  g2.putImageData(img, 0, 0);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.save(); ctx.translate(canvas.width, 0); ctx.scale(-1, 1);                                     // we face the model, so its left is on our right
  ctx.drawImage(buf.cv, 0, 0, canvas.width, canvas.height);
  ctx.restore();
}
