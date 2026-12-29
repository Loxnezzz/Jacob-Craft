// Phase 6: third-person player model ("Jacob") with walk/sneak/ride/sleep poses, attack swings, held item and armor.
import { personModel } from '../mobs/people.js';
import { box, PAT } from '../mobs/models.js';
import { ITEMS } from './items.js';
import { mat4 } from '../core/math.js';
import { heldModel, pushHeldModel } from '../gfx/heldModels.js';

const JACOB = {
  skin: '#d19e78', skinDark: '#b8835e', hair: '#5a3a22', hair2: '#4a2e1a', hairStyle: 'messy', eye: '#5a7a3a', brow: '#4a2e1a',
  shirt: '#335c9e', shirt2: '#2a4c86', sleeve: '#335c9e', cuff: '#dbcca3', collar: '#dbcca3',
  pants: '#2e3440', pants2: '#262b36', boots: '#5a3a22', belt: '#4a3020', buckle: '#c8a040', freckles: '#a87050',
};
const ARMOR_COL = { leather: ['#7a4a26', '#5a3418'], copper: ['#c06a36', '#8c4622'], iron: ['#c4c8d0', '#8a8e96'], gold: ['#e8bc28', '#b48a12'], diamond: ['#4cd6df', '#239fab'], emberite: ['#7c281c', '#e04e18'] };

function armorBoxes(p) {
  const out = { head: [], body: [], armL: [], armR: [], legL: [], legR: [] };
  const slots = p.armor.slots;
  const tierOf = (s) => { if (!s) return null; const n = ITEMS[s.id].name; return Object.keys(ARMOR_COL).find(k => n.startsWith(k)); };
  const h = tierOf(slots[0]), c = tierOf(slots[1]), l = tierOf(slots[2]), b = tierOf(slots[3]);
  if (h) { const [a, a2] = ARMOR_COL[h]; out.head.push(box([-4.5, 6.8, -4.5], [9, 1.9, 9], a, PAT.metal, a2), box([-4.55, 2.4, -4.5], [0.6, 4.6, 9], a, PAT.metal, a2), box([3.95, 2.4, -4.5], [0.6, 4.6, 9], a, PAT.metal, a2), box([-4.5, 0.6, 3.9], [9, 6.4, 0.6], a, PAT.metal, a2), box([-4.55, 5.5, -4.6], [9.1, 1.3, 0.6], a2, PAT.metal)); }
  if (c) { const [a, a2] = ARMOR_COL[c]; out.body.push(box([-4.45, 0.8, -2.6], [8.9, 10, 5.2], a, PAT.metal, a2), box([-2.5, 4, -2.75], [5, 5, 0.3], a2, PAT.metal)); for (const k of ['armL', 'armR']) out[k].push(box([-1.85, -3.2, -1.9], [3.7, 4.4, 3.8], a, PAT.metal, a2)); }
  if (l) { const [a, a2] = ARMOR_COL[l]; for (const k of ['legL', 'legR']) out[k].push(box([-2.1, -7.6, -2.1], [4.2, 8, 4.2], a, PAT.metal, a2)); out.body.push(box([-4.3, -0.4, -2.4], [8.6, 1.6, 4.8], a2, PAT.metal)); }
  if (b) { const [a, a2] = ARMOR_COL[b]; for (const k of ['legL', 'legR']) out[k].push(box([-2.25, -11.1, -2.55], [4.5, 4.2, 4.9], a, PAT.metal, a2)); }
  return out;
}

export function installPlayerModel(game) {
  let cacheKey = '', model = null, mats = null;
  const TMP = mat4.create();
  const st = { bodyYaw: 0, swingT: 0 };
  const buildModel = (p) => {
    const key = p.armor.slots.map(s => s ? s.id : 0).join(',');
    if (key === cacheKey && model) return model;
    cacheKey = key;
    const base = personModel(JACOB);
    const arm = armorBoxes(p);
    model = Object.assign({}, base, { parts: base.parts.map(pt => Object.assign({}, pt, { boxes: pt.boxes.concat(arm[pt.name] || []) })) });
    mats = model.parts.map(() => mat4.create());
    return model;
  };

  game.playerModel = (er, F) => {
    const p = game.player;
    if (!p || p.dead) return;
    const m = buildModel(p);
    const t = game.time;
    // body follows movement; when standing still it lags behind the view by up to ~50 degrees
    const moving = Math.hypot(p.vx, p.vz) > 0.5;
    let target = moving ? Math.atan2(-p.vx, -p.vz) : st.bodyYaw;
    let dv = p.yaw - target; while (dv > Math.PI) dv -= Math.PI * 2; while (dv < -Math.PI) dv += Math.PI * 2;
    if (moving && Math.abs(dv) > 1.2) target = p.yaw; // walking backwards keeps facing the view
    let dLag = p.yaw - st.bodyYaw; while (dLag > Math.PI) dLag -= Math.PI * 2; while (dLag < -Math.PI) dLag += Math.PI * 2;
    if (!moving && Math.abs(dLag) > 0.85) target = p.yaw - Math.sign(dLag) * 0.85;
    let dt = target - st.bodyYaw; while (dt > Math.PI) dt -= Math.PI * 2; while (dt < -Math.PI) dt += Math.PI * 2;
    st.bodyYaw += dt * Math.min(1, (F.dt || 0.016) * (moving ? 10 : 6));
    let headYaw = p.yaw - st.bodyYaw; while (headYaw > Math.PI) headYaw -= Math.PI * 2; while (headYaw < -Math.PI) headYaw += Math.PI * 2;
    headYaw = Math.max(-1.1, Math.min(1.1, headYaw));
    // pose
    const P = m.parts.map(() => [0, 0, 0, 0, 0, 0]);
    const S = (n, rx = 0, ry = 0, rz = 0, tx = 0, ty = 0, tz = 0) => { const i = m.index[n]; if (i === undefined) return; const q = P[i]; q[0] += rx; q[1] += ry; q[2] += rz; q[3] += tx; q[4] += ty; q[5] += tz; };
    const walk = Math.sin(p.bobPhase || 0) * (p.bobAmt || 0) * (p.sprinting ? 1.05 : 0.75);
    const riding = !!p.riding;
    if (riding) { S('legL', -1.35, 0.25, -0.25); S('legR', -1.35, -0.25, 0.25); }
    else { S('legL', walk); S('legR', -walk); }
    S('armL', -walk * 0.8 + Math.sin(t * 1.3) * 0.04, 0, -0.06);
    S('armR', walk * 0.8 - Math.sin(t * 1.3) * 0.04, 0, 0.06);
    if (p.sneaking && !riding) { S('body', 0.42, 0, 0, 0, -1, 0); S('head', -0.3); S('legL', 0, 0, 0, 0, -1, 1.5); S('legR', 0, 0, 0, 0, -1, 1.5); S('armL', 0.35); S('armR', 0.35); }
    if (p.flying && !riding) { S('armL', 0.2, 0, -0.25); S('armR', 0.2, 0, 0.25); }
    // attack / use swing
    if (p.swing > 0) { const k = Math.sin((1 - p.swing) * Math.PI); S('armR', -1.9 * k, 0.4 * k, 0); S('body', 0, -0.25 * k, 0); }
    const held = p.held(), it = held ? ITEMS[held.id] : null;
    const ia = game.interaction;
    if (it && it.tool && (it.tool.type === 'bow') && ia.bowDraw > 0) { S('armR', -1.55, 0.1); S('armL', -1.5, 0.5); }
    else if (it && it.tool && (it.tool.type === 'crossbow' || it.tool.type === 'gun')) { S('armR', -1.35, 0.15); S('armL', -1.3, 0.55); }
    else if (it && !p.swing) S('armR', -0.25);
    if (ia.eating) { S('armR', -1.2 + Math.sin(t * 16) * 0.12, 0.5); S('head', 0.15); }
    S('head', -p.pitch, headYaw);
    S('body', 0, 0, 0, 0, Math.sin(t * 2.2) * 0.1, 0);
    // world transform
    const cam = F.camPos;
    const W = mat4.create();
    let py = p.y;
    if (game.sleeping) py += 0.1;
    mat4.translate(W, W, p.x - cam[0], py - cam[1], p.z - cam[2]);
    mat4.rotateY(W, W, st.bodyYaw);
    if (game.sleeping) { mat4.rotateX(W, W, -Math.PI / 2); mat4.translate(W, W, 0, -0.9, -0.3); }
    const sc = 0.95 / 16;
    mat4.scale(W, W, sc, sc, sc);
    const l = game.world.getLight(Math.floor(p.x), Math.floor(p.y + 1), Math.floor(p.z));
    const light = [(l >> 4) / 15, (l & 15) / 15, Math.max(0, p.hurtTime || 0) * 1.6, 0];
    for (let i = 0; i < m.parts.length; i++) {
      const part = m.parts[i], pose = P[i], M = mats[i];
      M.set(part.pi >= 0 ? mats[part.pi] : W);
      const pv = part.pivot;
      mat4.translate(M, M, pv[0] + pose[3], pv[1] + pose[4], pv[2] + pose[5]);
      if (pose[1]) mat4.rotateY(M, M, pose[1]);
      if (pose[0]) mat4.rotateX(M, M, pose[0]);
      if (pose[2]) mat4.rotateZ(M, M, pose[2]);
      mat4.translate(M, M, -pv[0], -pv[1], -pv[2]);
      for (let k = 0; k < part.boxes.length; k++) {
        const b = part.boxes[k];
        TMP.set(M);
        mat4.translate(TMP, TMP, pv[0] + b.o[0], pv[1] + b.o[1], pv[2] + b.o[2]);
        mat4.scale(TMP, TMP, b.s[0], b.s[1], b.s[2]);
        er.pushBox(TMP, b.c, b.p, b.c2, b.pa, b.s[0], b.s[1], b.s[2], (i * 3 + k) % 97, light);
      }
    }
    // held item in the right hand
    if (it) {
      const A = mats[m.index.armR];
      const hand = m.hand; // model-space grip point
      const H = mat4.create(); H.set(A);
      mat4.translate(H, H, hand[0], hand[1], hand[2]);
      const model3d = heldModel(it, { loaded: !!held.loaded, load: ia.loadT || 0, ammo: held.ammo ?? 1 });
      if (model3d) {
        // position from the hand, orientation from the body: aimed along the view while using ranged weapons
        const hp = [H[12], H[13], H[14]];
        const Bm = mats[m.index.body];
        const G = mat4.create(); G.set(Bm); G[12] = hp[0]; G[13] = hp[1]; G[14] = hp[2];
        const aiming = (it.tool.type === 'crossbow' || it.tool.type === 'gun') || (it.tool.type === 'spear' && ia.bowDraw > 0);
        mat4.rotateY(G, G, headYaw * (aiming ? 0.8 : 0.3));
        mat4.rotateX(G, G, aiming ? p.pitch : -0.25);
        if (it.tool.type === 'spear' && !aiming) mat4.rotateX(G, G, 0.9);   // carried upright-ish
        mat4.scale(G, G, 16, 16, 16);
        pushHeldModel(er, model3d, G, mat4.create(), light);
      } else {
        const isBlock = it.block >= 0 && !it.flatIcon;
        mat4.rotateX(H, H, -Math.PI / 2);
        if (isBlock) { mat4.translate(H, H, 0, -1, -1.5); mat4.scale(H, H, 6, 6, 6); }
        else { mat4.translate(H, H, 0, -4, -1); mat4.rotateY(H, H, Math.PI / 2); mat4.rotateZ(H, H, Math.PI / 4); mat4.scale(H, H, 10, 10, 10); }
        game.entities.itemDraw.push([held.id, H, [light[0], light[1], 0, it.glow ? 0.5 : 0]]);
      }
    }
  };
}

// ---------------------------------------------------------------- inventory portrait
// A small software render of Jacob (with his current armor) for the inventory screen: boxes are posed, turned to a
// three-quarter view, split into faces and painted back-to-front. The head (and a little of the body) follows the mouse.
const rotAround = (q, pv, ry, rx) => {
  let x = q[0] - pv[0], y = q[1] - pv[1], z = q[2] - pv[2];
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); const y2 = y * c - z * s; z = y * s + z * c; y = y2; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); const x2 = x * c + z * s; z = -x * s + z * c; x = x2; }
  return [x + pv[0], y + pv[1], z + pv[2]];
};
const FACES = [[0, 1, 3, 2, [-1, 0, 0]], [4, 6, 7, 5, [1, 0, 0]], [0, 4, 5, 1, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [0, 0, -1]], [1, 5, 7, 3, [0, 0, 1]]];
export function drawPlayerPortrait(canvas, p, lookX = 0, lookY = 0) {
  const base = personModel(JACOB), arm = armorBoxes(p);
  const parts = base.parts.map(pt => Object.assign({}, pt, { boxes: pt.boxes.concat(arm[pt.name] || []) }));
  const headYaw = Math.max(-0.9, Math.min(0.9, lookX)), headPitch = Math.max(-0.6, Math.min(0.6, lookY));
  const pose = parts.map(pt => pt.name === 'head' ? [headYaw * 0.7, -headPitch] : pt.name === 'armL' || pt.name === 'armR' ? [0, 0] : [0, 0]);
  const viewYaw = 0.5 + headYaw * 0.3, viewPitch = -0.16;
  const cy = Math.cos(viewYaw), sy = Math.sin(viewYaw), cp = Math.cos(viewPitch), sp = Math.sin(viewPitch);
  const view = (q) => { const x = q[0] * cy + q[2] * sy, z0 = -q[0] * sy + q[2] * cy, y = (q[1] - 16) * cp - z0 * sp, z = (q[1] - 16) * sp + z0 * cp; return [x, y, z]; };
  const xf = (i, q) => { let j = i; while (j >= 0) { q = rotAround(q, parts[j].pivot, pose[j][0], pose[j][1]); j = parts[j].pi; } return view(q); };
  const L = [-0.45, 0.7, -0.55];
  const faces = [];
  parts.forEach((pt, i) => {
    const pv = pt.pivot;
    for (const b of pt.boxes) {
      const o = [pv[0] + b.o[0], pv[1] + b.o[1], pv[2] + b.o[2]], s = b.s;
      const V = [];
      for (let k = 0; k < 8; k++) V.push(xf(i, [o[0] + (k & 4 ? s[0] : 0), o[1] + (k & 2 ? s[1] : 0), o[2] + (k & 1 ? s[2] : 0)]));
      for (const f of FACES) {
        const n = xf(i, [o[0] + f[4][0], o[1] + f[4][1], o[2] + f[4][2]]), c0 = xf(i, o);
        const N = [n[0] - c0[0], n[1] - c0[1], n[2] - c0[2]];
        if (N[2] >= -0.02) continue; // facing away
        const pts = [V[f[0]], V[f[1]], V[f[2]], V[f[3]]];
        const depth = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4;
        const lit = 0.58 + 0.5 * Math.max(0, N[0] * L[0] + N[1] * L[1] + N[2] * L[2]);
        const col = f[4][1] !== 0 ? b.c2 : b.c;
        faces.push({ pts, depth, col: col.map(v => Math.min(255, Math.round(v * lit * 255))) });
      }
    }
  });
  faces.sort((a, b) => b.depth - a.depth);
  const W = canvas.width, H = canvas.height, sc = H / 40;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = 'round'; ctx.lineWidth = 0.7;
  for (const f of faces) {
    ctx.beginPath();
    f.pts.forEach((q, k) => { const X = W / 2 + q[0] * sc, Y = H * 0.45 - q[1] * sc; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
    ctx.closePath();
    const c = `rgb(${f.col[0]},${f.col[1]},${f.col[2]})`;
    ctx.fillStyle = c; ctx.strokeStyle = c; ctx.fill(); ctx.stroke();
  }
}
