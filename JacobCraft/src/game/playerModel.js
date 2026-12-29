// Phase 6: third-person player model ("Jacob") with walk/sneak/ride/sleep poses, attack swings, held item and armor.
import { personModel } from '../mobs/people.js';
import { box, PAT } from '../mobs/models.js';
import { paintModel } from '../gfx/portrait.js';
import { ITEMS } from './items.js';
import { mat4 } from '../core/math.js';
import { heldModel, pushHeldModel } from '../gfx/heldModels.js';

const JACOB = {
  skin: '#dba57e', skinDark: '#b57c57', hair: '#6b4428', hair2: '#3d2413', hairStyle: 'messy', eye: '#5c8f3c', brow: '#4a2e1a', lip: '#a8604e', blush: true,
  shirt: '#35639f', shirt2: '#28508a', cuff: '#dfd2ac', jacket: { tee: '#ece4d2', lining: '#dfd2ac' },
  pants: '#39404f', pants2: '#2a303d', boots: '#6e4526', belt: '#523520', buckle: '#d0a640', freckles: '#b9825c',
};
const ARMOR_COL = { leather: ['#7a4a26', '#5a3418'], copper: ['#c06a36', '#8c4622'], iron: ['#c4c8d0', '#8a8e96'], gold: ['#e8bc28', '#b48a12'], diamond: ['#4cd6df', '#239fab'], emberite: ['#7c281c', '#e04e18'] };

function armorBoxes(p) {
  const out = {};
  const add = (n, ...b) => { (out[n] = out[n] || []).push(...b); };
  const slots = p.armor.slots;
  const tierOf = (s) => { if (!s) return null; const n = ITEMS[s.id].name; return Object.keys(ARMOR_COL).find(k => n.startsWith(k)); };
  const h = tierOf(slots[0]), c = tierOf(slots[1]), l = tierOf(slots[2]), b = tierOf(slots[3]);
  const pat = (t) => t === 'leather' ? PAT.leather : PAT.metal;
  const lr = (n, bs) => { add(n + 'L', ...bs.map(q => Object.assign({}, q, { o: [-(q.o[0] + q.s[0]), q.o[1], q.o[2]] }))); add(n + 'R', ...bs); };
  if (h) {
    const [a, a2] = ARMOR_COL[h], P = pat(h);
    add('head', box([-4.6, 6.5, -4.7], [9.2, 2.6, 9.4], a, P, a2), box([-3.7, 8.9, -3.7], [7.4, 0.9, 7.4], a, P, a2), box([-0.5, 8.9, -4.2], [1, 1.5, 8.6], a2, P, a2),
      box([-4.75, 5.7, -4.95], [9.5, 1.1, 9.9], a2, P, a2), box([-4.6, 0.6, 3.6], [9.2, 5.6, 1.1], a, P, a2),
      box([-4.75, 0.9, -2.6], [0.9, 5.2, 6.6], a, P, a2), box([3.85, 0.9, -2.6], [0.9, 5.2, 6.6], a, P, a2), box([-0.45, 3.2, -4.75], [0.9, 2.8, 0.6], a2, P, a2));
  }
  if (c) {
    const [a, a2] = ARMOR_COL[c], P = pat(c);
    add('body', box([-4.45, 4.6, -2.95], [8.9, 6.3, 5.9], a, P, a2), box([-4.05, 0.9, -2.7], [8.1, 4.2, 5.4], a, P, a2), box([-4.55, 4.3, -3.05], [9.1, 0.7, 6.1], a2, P, a2),
      box([-0.35, 5, -3.2], [0.7, 5.4, 0.4], a2, P, a2), box([-3.1, 10.6, -2.6], [6.2, 0.8, 5.2], a2, P, a2));
    lr('arm', [box([-1.9, -2.6, -2.05], [4.1, 4.1, 4.1], a, P, a2), box([-1.95, -3, -2.15], [4.2, 0.8, 4.3], a2, P, a2)]);
    lr('fore', [box([-1.75, -3.5, -1.8], [3.5, 2.9, 3.6], a, P, a2)]);
  }
  if (l) {
    const [a, a2] = ARMOR_COL[l], P = pat(l);
    lr('leg', [box([-2.15, -5.1, -2.2], [4.3, 4.9, 4.4], a, P, a2), box([-1.5, -6.4, -2.5], [3, 1.8, 0.8], a2, P, a2)]);
    lr('shin', [box([-2, -1.9, -2.05], [4, 1.7, 4.1], a, P, a2)]);
    add('body', box([-4.25, -0.8, -2.5], [8.5, 1.8, 5], a2, P, a2));
  }
  if (b) {
    const [a, a2] = ARMOR_COL[b], P = pat(b);
    lr('shin', [box([-2.2, -4.7, -2.25], [4.4, 3.2, 4.5], a, P, a2), box([-2.25, -5.35, -3.05], [4.5, 2.1, 5.3], a, P, a2), box([-2.3, -1.9, -2.35], [4.6, 0.7, 4.7], a2, P, a2), box([-2.35, -5.6, -3.15], [4.7, 0.6, 5.5], a2, P, a2)]);
  }
  return out;
}

// hair is tucked in under a helmet
const jacob = (p) => p.armor.slots[0] ? Object.assign({}, JACOB, { hat: [] }) : JACOB;

export function installPlayerModel(game) {
  let cacheKey = '', model = null, mats = null;
  const TMP = mat4.create();
  const st = { bodyYaw: 0, swingT: 0 };
  const buildModel = (p) => {
    const key = p.armor.slots.map(s => s ? s.id : 0).join(',');
    if (key === cacheKey && model) return model;
    cacheKey = key;
    const base = personModel(jacob(p));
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
    const P = m.parts.map((pt) => pt.rest ? [pt.rest[0], pt.rest[1], pt.rest[2], 0, 0, 0] : [0, 0, 0, 0, 0, 0]);
    // rx > 0 tips a part forward and down and swings a hanging limb back; rx < 0 raises it forward
    const S = (n, rx = 0, ry = 0, rz = 0, tx = 0, ty = 0, tz = 0) => { const i = m.index[n]; if (i === undefined) return; const q = P[i]; q[0] -= rx; q[1] += ry; q[2] += rz; q[3] += tx; q[4] += ty; q[5] += tz; };
    const walk = Math.sin(p.bobPhase || 0) * (p.bobAmt || 0) * (p.sprinting ? 1.05 : 0.75);
    const riding = !!p.riding;
    // knees fold as each foot swings through, elbows pump when running
    const step = Math.cos(p.bobPhase || 0) * (p.bobAmt || 0) * (p.sprinting ? 1.35 : 0.9), run = (p.bobAmt || 0) * (p.sprinting ? 1 : 0.35);
    if (riding) { S('legL', -1.35, 0.25, -0.25); S('legR', -1.35, -0.25, 0.25); S('shinL', 1.15); S('shinR', 1.15); }
    else if (!p.onGround && !p.flying && !p.sneaking) { S('legL', walk * 0.4 - 0.35); S('legR', -walk * 0.4 + 0.12); S('shinL', 0.75); S('shinR', 0.35); }
    else { S('legL', walk); S('legR', -walk); S('shinL', Math.max(0, -step) + 0.04); S('shinR', Math.max(0, step) + 0.04); }
    S('foreL', -0.14 - run * 0.8 - Math.max(0, walk) * 0.3); S('foreR', -0.14 - run * 0.8 - Math.max(0, -walk) * 0.3);
    if (p.sprinting && !riding) S('body', 0.12 * (p.bobAmt || 0));
    S('armL', -walk * 0.8 + Math.sin(t * 1.3) * 0.04, 0, -0.06);
    S('armR', walk * 0.8 - Math.sin(t * 1.3) * 0.04, 0, 0.06);
    if (p.sneaking && !riding) { S('body', 0.42, 0, 0, 0, -1, 0); S('head', -0.3); S('legL', -0.42, 0, 0, 0, -1, 1.5); S('legR', -0.42, 0, 0, 0, -1, 1.5); S('shinL', 0.7); S('shinR', 0.7); S('armL', -0.34); S('armR', -0.34); }
    if (p.flying && !riding) { S('armL', 0.2, 0, -0.25); S('armR', 0.2, 0, 0.25); }
    // attack / use swing
    if (p.swing > 0) { const k = Math.sin((1 - p.swing) * Math.PI); S('armR', -1.9 * k, 0.4 * k, 0); S('foreR', -0.35 * k); S('body', 0, -0.25 * k, 0); }
    const held = p.held(), it = held ? ITEMS[held.id] : null;
    const ia = game.interaction;
    const straight = () => { for (const n of ['foreL', 'foreR']) P[m.index[n]][0] = 0; }; // both arms out along the weapon
    if (it && it.tool && (it.tool.type === 'bow') && ia.bowDraw > 0) { S('armR', -1.55, 0.1); S('armL', -1.5, -0.5); straight(); }
    else if (it && it.tool && (it.tool.type === 'crossbow' || it.tool.type === 'gun')) { S('armR', -1.35, 0.15); S('armL', -1.38, -0.5); straight(); }
    else if (it && !p.swing) { S('armR', -0.2); S('foreR', -0.35); }
    if (ia.eating) { S('armR', -1.2 + Math.sin(t * 16) * 0.12, 0.5); S('head', 0.15); }
    if (game.sleeping) P.forEach((q, i) => { const r = m.parts[i].rest; q[0] = r ? r[0] : 0; q[1] = r ? r[1] : 0; }); // lying still, arms by the sides
    else S('head', -p.pitch, headYaw);
    S('body', 0, 0, 0, 0, Math.sin(t * 2.2) * 0.1, 0);
    // world transform
    const cam = F.camPos;
    const W = mat4.create();
    const sl = game.sleeping, bed = sl ? game.world.bedAt(sl.x, sl.y, sl.z) : null;
    mat4.translate(W, W, (bed ? bed.x : p.x) - cam[0], p.y - cam[1], (bed ? bed.z : p.z) - cam[2]);
    mat4.rotateY(W, W, bed ? bed.yaw : st.bodyYaw);
    if (game.sleeping) { mat4.rotateX(W, W, Math.PI / 2); mat4.translate(W, W, 0, -0.9, -0.17); }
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
        er.pushBox(TMP, b.c, b.p, b.c2, b.p === PAT.eye && game.sleeping ? b.pa + Math.sign(b.pa) * 10 : b.pa, b.s[0], b.s[1], b.s[2], b.p === PAT.eye ? 5 : (i * 3 + k) % 97, light);
      }
    }
    // held item in the right hand
    if (it) {
      const A = mats[m.index[m.handPart]];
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
        const isBow = it.tool && it.tool.type === 'bow';
        mat4.rotateX(H, H, -Math.PI / 2);                                       // item "up" now points forward from the fist
        if (isBlock) { mat4.translate(H, H, 0, 2, -2); mat4.scale(H, H, 6, 6, 6); }
        else { mat4.translate(H, H, 0, isBow ? 0 : it.tool ? 4.6 : 2.6, isBow ? -1.5 : -0.3); mat4.rotateY(H, H, isBow ? -Math.PI / 2 : Math.PI / 2); mat4.rotateZ(H, H, Math.PI / 4); const s = it.tool ? 10 : 7; mat4.scale(H, H, s, s, s); }
        game.entities.itemDraw.push([held.id, H, [light[0], light[1], 0, it.glow ? 0.5 : 0]]);
      }
    }
  };
}

// ---------------------------------------------------------------- inventory portrait
// Jacob (with his current armor) on the inventory screen; the head and a little of the body follow the mouse.
let portrait = null, portraitKey = '';
export function drawPlayerPortrait(canvas, p, lookX = 0, lookY = 0) {
  const key = p.armor.slots.map(s => s ? s.id : 0).join(',');
  if (!portrait || key !== portraitKey) {
    const base = personModel(jacob(p)), arm = armorBoxes(p);
    portrait = base.parts.map(pt => Object.assign({}, pt, { boxes: pt.boxes.concat(arm[pt.name] || []) })); portraitKey = key;
  }
  const headYaw = Math.max(-0.9, Math.min(0.9, lookX)), headPitch = Math.max(-0.6, Math.min(0.6, lookY));
  const POSE = { head: [-headPitch, headYaw * 0.7, 0], armL: [-0.05, 0, -0.09], armR: [0.05, 0, 0.09], foreL: [0.2, 0, 0], foreR: [0.28, 0, 0], legL: [-0.06, 0, -0.03], legR: [0.05, 0, 0.03] };
  paintModel(canvas, portrait, (pt) => POSE[pt.name] || pt.rest || null, { yaw: 0.42 + headYaw * 0.3, pitch: -0.12, midY: 15.6, span: 35, time: performance.now() / 1000 });
}
