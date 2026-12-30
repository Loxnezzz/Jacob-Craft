// The giants. Kaiju is what they share: wading through terrain, flattening buildings, rising, raging, leaving, dying.
// Reefmaw, the Walking Reef: a colossal sea titan called up with the Tide Horn. A living coral reef on four pillar
// legs, with crab claws and an anglerfish lure. Unlike the other bosses it wades straight through terrain, flattens
// trees and buildings as it walks, and also rampages in creative mode. Its glowing lure is a weak point for bullets.
import { Mob, MOB_CLASSES, createMob } from './mobs.js';
import { MOBS } from './defs.js';
import { Boss, Boulder, BOSS_BASE, aoe, warn, ring } from './bosses.js';
import { box, part, PAT } from './models.js';
import { ANIMS } from './anim.js';
import { mat4 } from '../core/math.js';
import { B, BLOCKS, BLOCK_FACE_TEX, IS_LIQUID } from '../world/blocks.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ------------------------------------------------------------------ model (16 px = 1 block before scaling)
const SH = '#1d6f72', SH2 = '#3fb5a4', SHD = '#144a52', SKINC = '#2a5a6a', SKIN2 = '#3d8590', BELLY = '#efe2c0', BELLY2 = '#d2bb8c';
const COR = '#e8708c', COR2 = '#ffb0be', CORD = '#a83c5c', SPONGE = '#8a62c4', SPONGE2 = '#c4a0f0', FAN = '#f09a4a', FAN2 = '#ffd08a', BARN = '#e8dcc4', BARN2 = '#a89878', TOOTH = '#f6eed8', AMBER = '#ffc040';
function barnacles(list) { return list.map(([x, y, z, s]) => box([x - s / 2, y, z - s / 2], [s, s * 0.8, s], BARN, PAT.rock, BARN2)); }
function teeth(n, x0, x1, z, y, h, up) { const out = []; for (let i = 0; i < n; i++) { const hh = h * (0.65 + 0.35 * Math.abs(Math.sin(i * 2.4))); out.push(box([x0 + (x1 - x0) * i / (n - 1) - 1, up ? y : y - hh, z], [2, hh, 2], TOOTH)); } return out; }
function leg(name, x, z) {
  return part(name, null, [x, 56, z], [
    box([-11, -30, -11], [22, 36, 22], SKINC, PAT.scales, SKIN2),
    box([-9, -50, -9], [18, 22, 18], SHD, PAT.rock, SKINC),
    box([-13, -56, -14], [26, 9, 27], SH, PAT.rock, SH2),
    box([-12, -56, -18], [6, 6, 6], BARN, PAT.rock, BARN2), box([-3, -56, -19], [6, 6, 6], BARN, PAT.rock, BARN2), box([6, -56, -18], [6, 6, 6], BARN, PAT.rock, BARN2),
    ...barnacles([[-11, -22, -6, 5], [11, -30, 4, 6], [4, -14, -11, 4]]),
  ]);
}
function claw(side) {
  const s = side === 'L' ? -1 : 1, n = (k) => k + side;
  return [
    part(n('arm'), 'body', [s * 36, 74, -26], [box([-8, -8, -26], [16, 16, 32], SKINC, PAT.scales, SKIN2), ...barnacles([[s * 8, 0, -8, 5]])], { rest: [0.35, s * -0.55, 0] }),
    part(n('fore'), n('arm'), [s * 36, 74, -50], [box([-7, -8, -24], [14, 14, 28], SKINC, PAT.scales, SKIN2)], { rest: [-0.75, s * 0.7, 0] }),
    part(n('claw'), n('fore'), [s * 36, 72, -74], [
      box([-15, -14, -26], [30, 26, 30], COR, PAT.rock, CORD), box([-16, -4, -20], [32, 8, 20], CORD, PAT.rock, COR),
      box([s > 0 ? -15 : 3, -12, -52], [12, 14, 28], COR, PAT.rock, COR2), box([s > 0 ? -13 : 5, -9, -64], [8, 9, 13], BARN, PAT.rock, BARN2),
      ...barnacles([[0, 12, -8, 8], [-8, 12, -18, 5], [8, 12, -16, 6]]),
    ], { rest: [0.2, 0, 0] }),
    part(n('pin'), n('claw'), [s * 36 + s * 9, 72, -98], [box([-6, -9, -28], [12, 12, 30], COR, PAT.rock, COR2), box([-4, -7, -38], [8, 8, 12], BARN, PAT.rock, BARN2)], { rest: [0, s * -0.25, 0] }),
  ];
}
function branch(name, parent, pv, h, col, col2, rest) {
  return part(name, parent, pv, [
    box([-3, -2, -3], [6, h, 6], col, PAT.rock, col2),
    box([-11, h * 0.42, -2], [9, 4, 4], col, PAT.rock, col2), box([-12, h * 0.42, -2], [4, h * 0.45, 4], col, PAT.rock, col2),
    box([2, h * 0.6, -2], [9, 4, 4], col, PAT.rock, col2), box([8, h * 0.6, -2], [4, h * 0.42, 4], col, PAT.rock, col2),
    box([-2, h * 0.3, 2], [4, 4, 8], col, PAT.rock, col2), box([-2, h * 0.3, 7], [4, h * 0.4, 4], col, PAT.rock, col2),
    box([-4, h - 3, -4], [8, 4, 8], col2, PAT.flat), box([-13, h * 0.42 + h * 0.45, -3], [6, 3, 6], col2, PAT.flat), box([7, h * 0.6 + h * 0.42, -3], [6, 3, 6], col2, PAT.flat),
  ], { rest });
}
const parts = [
  part('body', null, [0, 64, 0], [
    box([-34, -14, -34], [68, 24, 70], SKINC, PAT.scales, SKIN2),
    box([-28, -20, -30], [56, 8, 60], BELLY, PAT.stripes, BELLY2, 2),
    box([-41, 4, -40], [82, 14, 82], SHD, PAT.rock, SH), box([-37, 16, -36], [74, 14, 74], SH, PAT.scales, SH2),
    box([-30, 29, -29], [60, 11, 60], SHD, PAT.scales, SH2), box([-21, 39, -20], [42, 9, 42], SH, PAT.scales, SH2), box([-11, 47, -10], [22, 6, 24], SHD, PAT.scales, SH2),
    // brain coral and barnacle clusters over the shell
    box([-34, 29, 8], [16, 10, 16], FAN, PAT.stripes, FAN2, 2), box([18, 39, -24], [14, 9, 13], COR, PAT.stripes, COR2, 2),
    ...barnacles([[-38, 17, -30, 8], [-36, 17, -16, 6], [38, 17, -22, 9], [36, 17, 6, 7], [-30, 29, -22, 7], [28, 29, 18, 8], [0, 17, -38, 7], [14, 17, -37, 6], [-14, 17, -38, 6], [-18, 39, 16, 6]]),
    // light spots along the rim
    ...[-28, -14, 14, 28].map(x => box([x - 2, 8, -40.6], [4, 4, 1], '#5affe0', PAT.glow)), ...[-24, -4, 16].flatMap(z => [box([-41.6, 8, z], [1, 4, 4], '#5affe0', PAT.glow), box([40.6, 8, z], [1, 4, 4], '#5affe0', PAT.glow)]),
  ]),
  branch('coral1', 'body', [-16, 108, -8], 34, COR, COR2, [-0.1, 0.4, 0.22]),
  branch('coral2', 'body', [15, 106, 10], 28, COR, COR2, [0.2, -0.6, -0.26]),
  branch('coral3', 'body', [2, 114, 4], 24, FAN, FAN2, [0.05, 1.1, 0.02]),
  part('sponge1', 'body', [24, 92, -12], [box([-5, 0, -5], [10, 24, 10], SPONGE, PAT.stripes, SPONGE2, 2), box([-3, 23.5, -3], [6, 1, 6], '#3a2458'), box([5, 0, -2], [8, 15, 8], SPONGE, PAT.stripes, SPONGE2, 2)], { rest: [-0.1, 0, -0.3] }),
  part('sponge2', 'body', [-26, 92, 22], [box([-5, 0, -5], [10, 20, 10], SPONGE, PAT.stripes, SPONGE2, 2), box([-11, 0, -3], [7, 13, 7], SPONGE, PAT.stripes, SPONGE2, 2)], { rest: [0.2, 0, 0.35] }),
  part('fan', 'body', [0, 102, 26], [box([-20, 0, -1], [40, 26, 2], FAN, PAT.stripes, FAN2, 2), box([-13, 25, -1], [26, 7, 2], FAN2, PAT.stripes, FAN, 2)], { rest: [0.35, 0, 0] }),
  part('weedL', 'body', [-39, 72, 4], [box([-1, -30, -5], [2, 32, 5], '#3e8038', PAT.stripes, '#6eb858', 2), box([-1, -22, 8], [2, 24, 4], '#3e8038', PAT.stripes, '#6eb858', 2)]),
  part('weedR', 'body', [39, 72, 0], [box([-1, -26, -8], [2, 28, 5], '#3e8038', PAT.stripes, '#6eb858', 2), box([-1, -34, 6], [2, 36, 4], '#3e8038', PAT.stripes, '#6eb858', 2)]),
  // anglerfish head
  part('head', 'body', [0, 74, -34], [
    box([-23, -10, -34], [46, 28, 38], SKINC, PAT.scales, SKIN2), box([-19, 16, -30], [38, 6, 30], SHD, PAT.rock, SH), box([-20, -9, -33], [40, 4, 30], '#5a1c34'),
    ...teeth(9, -19, 19, -35, -8, 12, false),
    box([-23.8, 3, -26], [1, 9, 9], '#fff0a8', PAT.glow), box([22.8, 3, -26], [1, 9, 9], '#fff0a8', PAT.glow), box([-24.2, 6, -23], [1, 4, 4], '#10181c'), box([23.2, 6, -23], [1, 4, 4], '#10181c'),
    box([-17, 5, -34.7], [8, 7, 1], '#fff0a8', PAT.glow), box([9, 5, -34.7], [8, 7, 1], '#fff0a8', PAT.glow), box([-14, 6, -35.2], [3, 4, 1], '#10181c'), box([11, 6, -35.2], [3, 4, 1], '#10181c'),
    box([-30, -4, -12], [8, 18, 3], COR, PAT.stripes, COR2, 2), box([22, -4, -12], [8, 18, 3], COR, PAT.stripes, COR2, 2),
    ...barnacles([[-12, 21, -12, 6], [10, 21, -20, 5], [16, 21, -8, 6]]),
  ]),
  part('jaw', 'head', [0, 66, -36], [
    box([-25, -14, -36], [50, 11, 40], SKINC, PAT.scales, SKIN2), box([-22, -4, -33], [44, 2, 34], '#7a2440'), box([-21, -16, -32], [42, 3, 34], BELLY, PAT.stripes, BELLY2, 2),
    ...teeth(10, -22, 22, -36, -4, 14, true), ...teeth(4, -23, -23, -28, -4, 9, true).map((b, i) => { b.o[2] = -28 + i * 7; return b; }), ...teeth(4, 23, 23, -28, -4, 9, true).map((b, i) => { b.o[2] = -28 + i * 7; return b; }),
  ], { rest: [0.12, 0, 0] }),
  part('lure1', 'head', [0, 95, -52], [box([-2, -2, -26], [4, 4, 28], SHD, PAT.scales, SH2)], { rest: [0.85, 0, 0] }),
  part('lure2', 'lure1', [0, 95, -77], [box([-1.5, -1.5, -22], [3, 3, 23], SHD, PAT.scales, SH2)], { rest: [-0.75, 0, 0] }),
  part('bulb', 'lure2', [0, 95, -102], [box([-6, -8, -6], [12, 12, 12], AMBER, PAT.glow), box([-7, 2, -7], [14, 3, 14], CORD, PAT.rock, COR), box([-1, -14, -1], [2, 7, 2], COR2), box([-5, -12, 2], [2, 5, 2], COR2), box([3, -12, -4], [2, 5, 2], COR2)], { rest: [-0.5, 0, 0] }),
  ...claw('L'), ...claw('R'),
  leg('legFL', -26, -18), leg('legFR', 26, -18), leg('legBL', -24, 24), leg('legBR', 24, 24),
  part('tail1', 'body', [0, 62, 34], [box([-16, -10, 0], [32, 18, 20], SH, PAT.scales, SH2)], { rest: [-0.25, 0, 0] }),
  part('tail2', 'tail1', [0, 62, 52], [box([-12, -8, 0], [24, 14, 20], SHD, PAT.scales, SH2)], { rest: [-0.2, 0, 0] }),
  part('tail3', 'tail2', [0, 62, 70], [box([-8, -5, 0], [16, 9, 14], SH, PAT.scales, SH2), box([-7, -2, 12], [14, 3, 22], COR, PAT.stripes, COR2, 2), box([-22, -2, 9], [15, 3, 18], COR, PAT.stripes, COR2, 2), box([7, -2, 9], [15, 3, 18], COR, PAT.stripes, COR2, 2)], { rest: [0.35, 0, 0] }),
];
export const REEFMAW = { anim: 'reefmaw', height: 146, parts, index: {} };
parts.forEach((p, i) => { REEFMAW.index[p.name] = i; });
for (const p of parts) p.pi = p.parent ? REEFMAW.index[p.parent] : -1;

const SCALE = 2.4;
MOBS.reefmaw = Object.assign({}, MOBS.cow, BOSS_BASE, {
  id: 'reefmaw', name: 'Reefmaw, the Walking Reef', hp: 1500, speed: 3.4, runSpeed: 4.5, size: [10, 17.5], model: REEFMAW, scale: SCALE, giant: true, barRange: 150, bleed: 'reef', fireImmune: true,
  drops: [['reef_pearl', 1, 1], ['diamond', 6, 10], ['emerald', 12, 20], ['gold_ingot', 12, 18], ['rocket', 6, 10], ['rifle_rounds', 48, 64]],
  sounds: { hurt: null, death: null }, wake: 60, xp: 400, title: 'Reefmaw', subtitle: 'The Walking Reef has risen',
  kaiju: { roar: 'kaiju_roar', call: 'kaiju_call', hurt: 'kaiju_hurt', tall: 17, wide: 7.5, stride: 4, gait: 0.36, foot: 6, rageSpeed: 4.6, sink: 23, light: [0.4, 0.95, 1],
    rage: 'Reefmaw is enraged!', leave: 'Reefmaw sinks back beneath the earth.', busy: 'Reefmaw already walks the land!', where: 'Sound the horn under open sky.', omen: 'The ground begins to tremble…', horn: 'tide_horn' },
});

function set(m, P, name, rx = 0, ry = 0, rz = 0, tx = 0, ty = 0, tz = 0) {
  const i = m.model.index[name]; if (i === undefined) return;
  const p = P[i]; p[0] += rx; p[1] += ry; p[2] += rz; p[3] += tx; p[4] += ty; p[5] += tz;
}
ANIMS.reefmaw = (m, P, t) => {
  const a = m.walkPhase * 0.36, w = m.walkAmt;
  const step = (n, ph) => set(m, P, n, Math.sin(a + ph) * 0.34 * w, 0, 0, 0, Math.max(0, Math.cos(a + ph)) * 9 * w);
  step('legFL', 0); step('legBR', 0.5); step('legFR', Math.PI); step('legBL', Math.PI + 0.5);
  const slam = m.slamPose || 0, rear = m.rearing || 0, jaw = m.jawOpen || 0, brace = m.brace || 0;
  set(m, P, 'body', rear * 0.2 + brace * 0.06, 0, Math.sin(a) * 0.035 * w, 0, Math.abs(Math.sin(a)) * 3 * w + Math.sin(t * 0.9) * 0.8 + rear * 8);
  set(m, P, 'head', -m.headPitch * 0.35 - rear * 0.12 + Math.sin(t * 0.8) * 0.03, m.headYaw * 0.5);
  set(m, P, 'jaw', -jaw * 0.55 - Math.max(0, Math.sin(t * 0.7)) * 0.06);
  for (const [s, k] of [['L', -1], ['R', 1]]) {
    const up = m.slamArm === s || m.slamArm === 'B' ? slam : 0;
    set(m, P, 'arm' + s, up * 1.25 + Math.sin(t * 0.8 + k) * 0.05 - Math.sin(a) * 0.12 * w * k, 0, 0);
    set(m, P, 'fore' + s, up * 0.35 + Math.sin(t * 1.1 + k * 2) * 0.05);
    set(m, P, 'claw' + s, -up * 0.5);
    set(m, P, 'pin' + s, 0, k * -(0.12 + 0.12 * Math.sin(t * 1.7 + k) + up * 0.35));
  }
  set(m, P, 'lure1', Math.sin(t * 0.9) * 0.06 + brace * 0.25, Math.sin(t * 0.6) * 0.1);
  set(m, P, 'lure2', Math.sin(t * 1.2 + 1) * 0.08, Math.sin(t * 0.8 + 1) * 0.1);
  for (const [n, k] of [['coral1', 0], ['coral2', 1.3], ['coral3', 2.2], ['sponge1', 0.7], ['sponge2', 3], ['fan', 1.8]]) set(m, P, n, 0, 0, Math.sin(t * 0.7 + k) * 0.03 + Math.sin(a + k) * 0.03 * w);
  set(m, P, 'weedL', 0, 0, -0.08 + Math.sin(t * 1.3) * 0.08); set(m, P, 'weedR', 0, 0, 0.08 + Math.sin(t * 1.3 + 1) * 0.08);
  set(m, P, 'tail1', Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.7) * 0.14); set(m, P, 'tail2', 0, Math.sin(t * 0.7 - 0.6) * 0.18); set(m, P, 'tail3', Math.sin(t * 1.1) * 0.12, Math.sin(t * 0.7 - 1.2) * 0.2);
};

// ------------------------------------------------------------------ behaviour
const SOFT = new Set(['wood', 'cloth', 'glass', 'grass']);
const RISE = 3.6;
export class Kaiju extends Boss {
  constructor(game, kind, x, y, z, opts) {
    super(game, kind, x, y, z, opts);
    this.awake = true; this.riseT = RISE; this.leaveT = 0; this.stepN = 0; this.groundY = y; this.groundT = 0;
    this.lureHp = 0; this.voiceT = 0; this.shots = 0; this.cd = 1.5;
    const p = game.player; this.yaw = Math.atan2(-(p.x - x), -(p.z - z)); this.bodyYaw = this.yaw;
  }
  get K() { return this.def.kaiju; }
  // lit by the sky above it, even while it is still climbing out of the ground
  lightAt() { const l = this.world.getLight(Math.floor(this.x), Math.floor(this.groundY + 12), Math.floor(this.z)); return [(l >> 4) / 15, (l & 15) / 15]; }
  hurt(amount, src = {}) {
    if (this.riseT > 0 || this.leaveT > 0) return false;
    const r = super.hurt(amount, src);
    if (r && this.deathT < 0 && this.voiceT <= 0 && Math.random() < 0.25) { this.voiceT = 3.5; this.game.audio.play(this.K.hurt, this); }
    return r;
  }
  die(src) { super.die(src); this.endPoses(); this.game.audio.play(this.K.roar, this, 0.72); }
  solidRay() { const sel = this.game.interaction.selectFn(false); return (id, ...a) => BLOCKS[id].solid && !/_leaves$/.test(BLOCKS[id].name) ? sel(id, ...a) : null; }
  endPoses() { this.beam = null; this.slamPose = 0; this.rearing = 0; this.jawOpen = 0; this.brace = 0; this.charge = 0; }
  preferDist() { return 15; }

  // ---------------------------------------------------------------- terrain: no collision, it wades and crushes
  solidTop(x, z, from) {
    const w = this.game.world, bx = Math.floor(x), bz = Math.floor(z);
    for (let y = Math.min(250, Math.floor(from + 14)); y > from - 34 && y > 1; y--) {
      const id = w.getBlock(bx, y, bz);
      if (id && BLOCKS[id].solid && !SOFT.has(BLOCKS[id].sound)) return y + 1;
      if (id && BLOCKS[id].solid && /^(grass|snowy_grass|moss_block)$/.test(BLOCKS[id].name)) return y + 1;
    }
    return null;
  }
  physicsStep(dt) {
    const w = this.game.world;
    this.groundT -= dt;
    if (this.groundT <= 0) {
      this.groundT = 0.2;
      const hs = [];
      for (const [ox, oz] of [[0, 0], [5, 4], [-5, 4], [5, -5], [-5, -5]]) { const h = this.solidTop(this.x + ox, this.z + oz, this.groundY); if (h !== null) hs.push(h); }
      if (hs.length) { hs.sort((a, b) => a - b); this.groundY = hs[hs.length >> 1]; }
    }
    const nx = this.x + this.vx * dt, nz = this.z + this.vz * dt;
    if (w.isLoaded(nx, nz)) { this.x = nx; this.z = nz; } else { this.vx = this.vz = 0; }
    this.y += clamp(this.groundY - this.y, -dt * 9, dt * 6);
    this.onGround = true;
  }
  // flatten trees, houses and anything taller than a step inside a disc
  crush(cx, cz, r, limit = 240) {
    const g = this.game, w = g.world, P = g.particles, y0 = Math.floor(this.y), out = [], R = Math.ceil(r);
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) {
      if (dx * dx + dz * dz > r * r) continue;
      const bx = Math.floor(cx + dx), bz = Math.floor(cz + dz);
      if (!w.isLoaded(bx, bz)) continue;
      for (let y = y0 + this.K.tall; y >= y0; y--) {
        const id = w.getBlock(bx, y, bz);
        if (!id || IS_LIQUID[id]) continue;
        const b = BLOCKS[id];
        if (b.hardness < 0 || b.hardness >= 40 || (y < y0 + 3 && !SOFT.has(b.sound))) continue;
        if (y < y0 + 2 && b.solid && /grass|moss/.test(b.name)) continue;
        out.push([bx, y, bz, id]);
        if (out.length >= limit) break;
      }
      if (out.length >= limit) break;
    }
    if (!out.length) return 0;
    for (const [x, y, z] of out) { g.dropTileContents && g.dropTileContents(x, y, z); w.setBlock(x, y, z, 0, 0, { noUpdate: true }); }
    const seen = new Set();
    for (const [x, y, z] of out) for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) {
      const k = (x + ox) + ',' + (y + oy) + ',' + (z + oz);
      if (seen.has(k)) continue; seen.add(k);
      if (w.getBlock(x + ox, y + oy, z + oz)) w._updateBlock(x + ox, y + oy, z + oz);
    }
    for (let i = 0; i < Math.min(46, out.length); i++) {
      const b = out[(Math.random() * out.length) | 0];
      P.add({ x: b[0] + 0.5, y: b[1] + 0.5, z: b[2] + 0.5, vx: rnd(-5, 5), vy: rnd(1, 8), vz: rnd(-5, 5), size: rnd(0.12, 0.3), r: 1, g: 1, b: 1, a: 1, layer: BLOCK_FACE_TEX[b[3] * 6], u0: Math.random() * 0.8, v0: Math.random() * 0.8, uvs: 0.2, life: rnd(0.9, 1.9), grav: 22, drag: 0.3, collide: true, light: P.lightAt(b[0], b[1] + 2, b[2]) });
    }
    for (let i = 0; i < 3; i++) { const b = out[(Math.random() * out.length) | 0]; g.audio.blockSound(b[3], 'break', b[0], b[1], b[2]); }
    if (out.length > 12) g.audio.play('timber', { x: cx, y: this.y + 5, z: cz });
    return out.length;
  }
  crater(x, y, z, r) {
    const g = this.game, w = g.world; let n = 0;
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dy, dz) > r + Math.random() * 0.5) continue;
      const bx = Math.floor(x + dx), by = Math.floor(y + dy), bz = Math.floor(z + dz), id = w.getBlock(bx, by, bz);
      if (!id || IS_LIQUID[id] || BLOCKS[id].hardness < 0 || BLOCKS[id].hardness >= 40) continue;
      if (n++ < 4) g.particles.blockBreak(bx, by, bz, id);
      g.dropTileContents && g.dropTileContents(bx, by, bz);
      w.setBlock(bx, by, bz, 0, 0);
    }
    return n;
  }
  footfall() {
    const g = this.game, p = g.player, side = this.stepN++ % 2 ? 1 : -1;
    const [fx, fz] = this.forward();
    const q = this.K.stride, x = this.x + fx * q - fz * side * q, z = this.z + fz * q + fx * side * q;
    const d = Math.hypot(p.x - x, p.z - z);
    g.audio.play('kaiju_step', { x, y: this.y, z });
    g.camShake = Math.max(g.camShake || 0, 0.34 * Math.max(0, 1 - d / 60));
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.particles.add({ x: x + Math.cos(a) * 2, y: this.y + 0.2, z: z + Math.sin(a) * 2, vx: Math.cos(a) * rnd(4, 7), vy: rnd(0.3, 1.6), vz: Math.sin(a) * rnd(4, 7), size: 0.55, size0: 0.55, grow: 2, r: 0.7, g: 0.66, b: 0.58, a: 0.5, a0: 0.5, fade: true, layer: -1, life: rnd(0.7, 1.2), drag: 2.6, light: 0.9 }); }
    aoe(g, x, this.y, z, 3.4, this.K.foot, this, { knock: 8, up: 7, groundOnly: true });
    this.crush(this.x + fx * 5, this.z + fz * 5, this.K.wide);
  }

  // ---------------------------------------------------------------- update
  update(dt) {
    const g = this.game, p = g.player, P = g.particles;
    this.age += dt;
    if (this.hurtT > 0) this.hurtT -= dt;
    if (this.voiceT > 0) this.voiceT -= dt;
    this.mx = 0; this.mz = 0; this.wantSpeed = 0; this.lookAt = null;
    const dp = Math.hypot(p.x - this.x, p.z - this.z);
    if (this.deathT >= 0) { this.dying(dt); return; }
    if (this.riseT > 0) {
      const before = this.riseT; this.riseT -= dt;
      g.camShake = Math.max(g.camShake || 0, 0.32 * Math.max(0.15, 1 - dp / 90));
      if (Math.floor(before * 2.5) !== Math.floor(this.riseT * 2.5)) { g.audio.play('kaiju_step', this, 0.8); this.crush(this.x, this.z, 9, 300); }
      for (let i = 0; i < 6; i++) { const a = rnd(0, 6.283), r = rnd(3, 8); P.add({ x: this.x + Math.cos(a) * r, y: this.y + 0.3, z: this.z + Math.sin(a) * r, vx: Math.cos(a) * 2, vy: rnd(3, 9), vz: Math.sin(a) * 2, size: 0.6, size0: 0.6, grow: 2, r: 0.62, g: 0.55, b: 0.45, a: 0.65, a0: 0.65, fade: true, layer: -1, life: rnd(0.8, 1.6), grav: 9, drag: 0.6, light: 0.9 }); }
      if (this.riseT <= 0) { g.audio.play(this.K.roar, this); if (g.bossIntro) g.bossIntro(this); this.roarT = 2.6; g.camShake = 0.7; }
      this.physicsStep(dt); this.updateAnim(dt); return;
    }
    if (this.leaveT > 0) {
      this.leaveT -= dt;
      if (Math.random() < dt * 30) P.poof(this.x + rnd(-7, 7), this.y, this.z + rnd(-7, 7), 2);
      if (this.leaveT <= 0) this.dead = true;
      this.updateAnim(dt); return;
    }
    if (this.roarT > 0) { this.roarT -= dt; this.jawOpen = Math.min(1, this.roarT * 2, (2.6 - this.roarT) * 4); this.rearing = this.jawOpen * 0.6; this.faceTarget(dt, 2); this.physicsStep(dt); this.updateAnim(dt); return; }
    // it gives up when the player is long gone
    if (dp > 170 || p.dead) { this.awayT = (this.awayT || 0) + dt; if (this.awayT > 14) { this.leaveT = 4; this.endPoses(); g.audio.play(this.K.roar, this, 0.8); g.ui.subtitle('', this.K.leave, 3); this.gone(); return; } } else this.awayT = 0;
    this.target = p;
    if (!this.phase2 && this.hp < this.maxHp * 0.5) {
      this.phase2 = true; this.enraged = true; this.act = null; this.endPoses(); this.roarT = 2.6; this.stunT = 0;
      this.def = Object.assign({}, this.def, { speed: this.K.rageSpeed });
      g.audio.play(this.K.roar, this, 1.12); g.camShake = 0.7;
      g.ui.subtitle('', this.K.rage, 2.5);
      ring(g, this, this.x, this.y, this.z, 6, 30, 1.9, 7, this.K.light, { emis: 2 });
      return;
    }
    if (this.stunT > 0) {
      this.stunT -= dt; this.jawOpen = 0.5; this.rearing = -0.5;
      if (Math.random() < dt * 14) P.sparkle(this.x + rnd(-4, 4), this.y + this.K.tall, this.z + rnd(-4, 4), [1, 1, 0.6], 1);
      if (this.stunT <= 0) this.endPoses();
    } else if (this.act) {
      this.actT += dt;
      const a = this.act;
      if (a.tick) a.tick(this, dt, this.actT);
      if (this.act && this.actT >= a.dur) { if (a.end) a.end(this); this.act = null; this.cd = (a.cd ?? 1.5) * (this.enraged ? 0.6 : 1); }
    } else {
      this.cd -= dt; this.lookAt = p;
      this.chase(dt, dp);
      if (dp <= this.preferDist()) this.faceTarget(dt, 1.4);
      if (this.cd <= 0) this.chooseAttack(dp);
    }
    if (this.lureHp > 0) this.lureHp = Math.max(0, this.lureHp - dt * 6);
    this.move(dt);
    this.updateAnim(dt);
    const n = Math.floor(this.walkPhase * this.K.gait / Math.PI);
    if (n !== this._n && this.walkAmt > 0.35) { this._n = n; this.footfall(); }
    this.aura(dt);
    if (this.voiceT <= 0 && Math.random() < dt * 0.06) { this.voiceT = 6; g.audio.play(this.K.call, this); }
  }
  aura() {}
  gone() {}
  dying(dt) {
    const g = this.game, P = g.particles, before = this.deathT;
    this.deathT += dt;
    this.physicsStep(dt);
    if (Math.random() < dt * 60) P.add({ x: this.x + rnd(-6, 6), y: this.y + rnd(0, 14), z: this.z + rnd(-6, 6), vx: 0, vy: rnd(2, 6), vz: 0, size: rnd(0.12, 0.3), r: this.K.light[0], g: this.K.light[1], b: this.K.light[2], a: 1, a0: 1, fade: true, layer: -2, life: 1.6, emis: 4, add: true });
    if (this.deathT < 3 && Math.floor(before * 3) !== Math.floor(this.deathT * 3)) g.explode(this.x + rnd(-6, 6), this.y + rnd(4, 15), this.z + rnd(-6, 6), 2.4, { breakBlocks: false, source: this, owner: null });
    if (before < 2.3 && this.deathT >= 2.3) { g.audio.play('kaiju_slam', this); g.camShake = 0.9; const r = Math.cos(this.yaw), s = -Math.sin(this.yaw); this.crush(this.x - r * 8, this.z - s * 8, 9, 300); for (let i = 0; i < 60; i++) P.poof(this.x + rnd(-14, 14), this.y, this.z + rnd(-14, 14), 1); }
    if (this.deathT > 4.6) {
      this.dead = true; this.gone(); g.camShake = 0.7; g.flashT = Math.max(g.flashT || 0, 0.08); g.audio.play('explode', this);
      for (let i = 0; i < 110; i++) { const a = rnd(0, 6.283), s = rnd(3, 14); P.add({ x: this.x + rnd(-4, 4), y: this.y + rnd(1, 6), z: this.z + rnd(-4, 4), vx: Math.cos(a) * s, vy: rnd(0, 12), vz: Math.sin(a) * s, size: rnd(0.12, 0.3), r: i % 3 ? 0.4 : 1, g: i % 3 ? 1 : 0.6, b: i % 3 ? 0.85 : 0.7, a: 1, a0: 1, fade: true, layer: -2, life: rnd(1, 2.4), emis: 4, add: true, drag: 1.2, grav: 3 }); }
    }
  }

  // walks a beam from l across the ground towards the player, burning a trench where it lands
  sweepBeam(dt, l, o) {
    const b = this, g = this.game, p = g.player, P = g.particles, m = b.beam, sp = o.speed * dt, [cr, cg, cb] = o.col || [1, 0.8, 0.3];
    const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, sp / d);
    m.x += dx * k; m.z += dz * k; m.y += clamp(p.y + 0.2 - m.y, -9 * dt, 9 * dt);
    b.faceTarget(dt, 0.8);
    const vx = m.x - l[0], vy = m.y - l[1], vz = m.z - l[2], L = Math.hypot(vx, vy, vz) || 1, D = [vx / L, vy / L, vz / L];
    const h = g.world.raycast(l[0], l[1], l[2], D[0], D[1], D[2], Math.min(L + 12, 90), b.beamSel || (b.beamSel = b.solidRay()));
    const R = h ? Math.max(1, h.dist) : L + 12;
    m.hx = l[0] + D[0] * R; m.hy = l[1] + D[1] * R; m.hz = l[2] + D[2] * R;
    // damage anything touching the beam
    m.tick -= dt;
    if (m.tick <= 0) {
      m.tick = 0.3;
      const near = (x, y, z) => { const q = clamp((x - l[0]) * D[0] + (y - l[1]) * D[1] + (z - l[2]) * D[2], 0, R); return Math.hypot(x - l[0] - D[0] * q, y - l[1] - D[1] * q, z - l[2] - D[2] * q); };
      if (near(p.x, p.y + 0.9, p.z) < 1.5 && p.damage(o.dmg, 'mob', false, b)) p.fireTime = Math.max(p.fireTime, 2);
      for (const e of g.entities.list) if (e !== b && e.type === 'mob' && !e.isBoss && !e.dead && e.hurt && near(e.x, e.y + e.h / 2, e.z) < 1.8) { e.hurt(8, { entity: b, type: 'fire' }); if (e.def && !e.def.fireImmune) e.fireT = 4; }
    }
    m.burn -= dt;
    if (h && m.burn <= 0) {
      m.burn = 0.14;
      b.crater(m.hx, m.hy, m.hz, o.r);
      const fy = Math.floor(m.hy); if (Math.random() < 0.35 && !g.world.getBlock(Math.floor(m.hx), fy + 1, Math.floor(m.hz)) && g.world.getBlock(Math.floor(m.hx), fy, Math.floor(m.hz))) g.world.setBlock(Math.floor(m.hx), fy + 1, Math.floor(m.hz), B.fire, 0);
    }
    for (let i = 0; i < 5; i++) P.add({ x: m.hx, y: m.hy + 0.2, z: m.hz, vx: rnd(-6, 6), vy: rnd(1, 8), vz: rnd(-6, 6), size: rnd(0.12, 0.35), size0: 0.3, grow: -0.6, r: cr, g: cg * rnd(0.75, 1.1), b: cb, a: 1, a0: 1, fade: true, layer: -1, life: rnd(0.2, 0.6), emis: 6, add: true, grav: 9 });
    P.smoke(m.hx, m.hy + 0.4, m.hz, 1, 0.35);
  }
  // a white-hot core wrapped in a turning lattice of coloured light
  drawBeam(er, F, l, core, wrap, w = 1) {
    if (!this.beam || !this.beam.hx) return;
    const m = this.beam, dx = m.hx - l[0], dy = m.hy - l[1], dz = m.hz - l[2], L = Math.hypot(dx, dy, dz) || 1;
    const base = mat4.create();
    mat4.translate(base, base, l[0] - F.camPos[0], l[1] - F.camPos[1], l[2] - F.camPos[2]);
    mat4.rotateY(base, base, Math.atan2(-dx, -dz)); mat4.rotateX(base, base, Math.atan2(dy, Math.hypot(dx, dz)));
    const bar = (ang, off, t, col, e) => { const Q = mat4.create(); Q.set(base); mat4.rotateZ(Q, Q, ang); mat4.translate(Q, Q, off - t / 2, -t / 2, -L); mat4.scale(Q, Q, t, t, L); er.pushBox(Q, col, PAT.glow, col, 0, 4, 4, L * 16, 3, [1, 1, 0, e]); };
    bar(this.age * 3, 0, (0.34 + Math.sin(this.age * 40) * 0.06) * w, core, 9);
    for (let k = 0; k < 4; k++) bar(this.age * 9 + k * Math.PI / 2, (0.42 + Math.sin(this.age * 14 + k) * 0.07) * w, 0.09 * w, wrap, 4);
  }
  // rears up and brings a foot down
  stomp(r) {
    const g = this.game, P = g.particles;
    return { name: 'stomp', w: 6, dur: 1.7, cd: 0.8, when: (b, d) => d < r,
      start: (b) => warn(g, b.x, b.y, b.z, r, 0.95, [1, 0.8, 0.5]),
      tick: (b, dt, t) => {
        b.rearing = t < 0.9 ? t / 0.9 : Math.max(0, 1 - (t - 0.9) * 7);
        if (t >= 0.98 && !b._hit) { b._hit = true; aoe(g, b.x, b.y, b.z, r, 10, b, { up: 11, knock: 13, groundOnly: true }); b.crush(b.x, b.z, r); g.audio.play('kaiju_slam', b); g.camShake = 0.7; for (let i = 0; i < 40; i++) P.poof(b.x + rnd(-r, r), b.y, b.z + rnd(-r, r), 1); }
      },
      end: (b) => { b._hit = false; b.rearing = 0; } };
  }
  // draws it part-buried while it rises or leaves, and toppling slowly when it dies
  drawBody(er, F) {
    const y = this.y, dT = this.deathT, hurt = this.hurtT, hd = this.hurtDir;
    const down = this.riseT > 0 ? this.riseT / RISE : this.leaveT > 0 ? 1 - this.leaveT / 4 : 0;
    this.y = y - this.K.sink * down * down * (3 - 2 * down);
    this.hurtT = Math.min(hurt, 0.12); this.hurtDir = null;                       // a mountain does not flinch
    if (dT >= 0) { const k = clamp(dT / 2.3, 0, 1); this.deathT = k * k * 0.31; if (dT > 3) this.y = y - (dT - 3) * 5; }
    super.render(er, F);
    this.y = y; this.deathT = dT; this.hurtT = hurt; this.hurtDir = hd;
  }
  render(er, F) { this.drawBody(er, F); }
}

class Reefmaw extends Kaiju {
  // where the lure hangs: read from the last rendered pose, or estimated before the first frame
  lurePos() {
    if (this.lure && this.age - this.lureAt < 0.5) return this.lure;
    const [fx, fz] = this.forward();
    return [this.x + fx * 15, this.y + 15.5, this.z + fz * 15];
  }
  weakPoint() { if (this.riseT > 0 || this.leaveT > 0) return null; const l = this.lurePos(); return { x: l[0], y: l[1], z: l[2], r: 1.7 }; }
  weakHit(dmg) {
    const g = this.game, l = this.lurePos();
    g.particles.sparkle(l[0], l[1], l[2], [1, 0.8, 0.35], 6);
    this.lureHp += dmg;
    if (this.lureHp > 170 && this.stunT <= 0) {
      this.lureHp = 0; this.act = null; this.endPoses(); this.stunT = 5;
      g.audio.play('kaiju_hurt', this); g.audio.play('break_tool');
      g.ui.subtitle('', 'The lure cracks — Reefmaw is stunned!', 2.2);
      g.camShake = Math.max(g.camShake || 0, 0.4);
    }
  }
  // sea water still streams off the reef
  aura(dt) {
    if (Math.random() < dt * 14) this.game.particles.add({ x: this.x + rnd(-6, 6), y: this.y + rnd(9, 13), z: this.z + rnd(-6, 6), vx: 0, vy: -2, vz: 0, size: 0.09, r: 0.6, g: 0.85, b: 0.95, a: 0.8, a0: 0.8, fade: true, layer: -1, life: 1.4, grav: 14, light: 1 });
  }

  // ---------------------------------------------------------------- attacks
  attacks() {
    const g = this.game, p = g.player, P = g.particles;
    return [
      { name: 'claw', w: 5, dur: 2.1, cd: 1.1, when: (b, d) => d < 24,
        start: (b) => {
          const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1, r = clamp(d, 8, 19);
          b.slamAt = [b.x + dx / d * r, 0, b.z + dz / d * r];
          b.slamAt[1] = b.solidTop(b.slamAt[0], b.slamAt[2], b.y) ?? b.y;
          const [fx, fz] = b.forward(); b.slamArm = dx * -fz + dz * fx > 0 ? 'R' : 'L';
          warn(g, b.slamAt[0], b.slamAt[1], b.slamAt[2], 5, 1.2, [1, 0.45, 0.6]);
          g.audio.play('kaiju_call', b, 1.2);
        },
        tick: (b, dt, t) => {
          if (t < 1) b.faceTarget(dt, 1.5);
          b.slamPose = t < 1 ? Math.min(1, t * 1.3) : Math.max(-0.75, 1 - (t - 1) * 9);
          if (t > 1.7) b.slamPose = Math.min(0, b.slamPose + (t - 1.7) * 3);
          if (t >= 1.2 && !b._hit) {
            b._hit = true;
            const [x, y, z] = b.slamAt;
            aoe(g, x, y, z, 5, 12, b, { up: 10, knock: 10 });
            g.audio.play('kaiju_slam', { x, y, z }); g.camShake = Math.max(g.camShake || 0, 0.6 * Math.max(0.2, 1 - Math.hypot(p.x - x, p.z - z) / 50));
            b.crater(x, y - 0.5, z, 2);
            for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; P.add({ x, y: y + 0.3, z, vx: Math.cos(a) * 11, vy: rnd(0.5, 4), vz: Math.sin(a) * 11, size: 0.6, size0: 0.6, grow: 2, r: 0.68, g: 0.62, b: 0.54, a: 0.6, a0: 0.6, fade: true, layer: -1, life: 1, drag: 3, light: 0.9 }); }
          }
        },
        end: (b) => { b._hit = false; b.slamPose = 0; } },
      { name: 'tide', w: 3, dur: 3, cd: 1.6, when: (b, d) => d < 44,
        start: (b) => { b.slamArm = 'B'; g.audio.play('kaiju_call', b, 0.8); warn(g, b.x, b.y, b.z, 9, 1.3, [0.4, 0.9, 1]); },
        tick: (b, dt, t) => {
          b.slamPose = t < 1.1 ? Math.min(1, t) : Math.max(-0.75, 1 - (t - 1.1) * 8); b.rearing = t < 1.1 ? t : Math.max(0, 1.1 - (t - 1.1) * 5);
          if (t > 2.3) b.slamPose = Math.min(0, b.slamPose + (t - 2.3) * 2);
          if (t >= 1.3 && !b._hit) {
            b._hit = true;
            aoe(g, b.x, b.y, b.z, 9, 9, b, { up: 10, knock: 10, groundOnly: true });
            ring(g, b, b.x, b.y, b.z, 7, 46, 2.6, 9, [0.45, 0.85, 1]);
            if (b.enraged) setTimeout(() => { if (b.deathT < 0 && !b.dead) ring(g, b, b.x, b.y, b.z, 7, 46, 2.6, 9, [0.45, 0.85, 1]); }, 900);
            g.audio.play('kaiju_slam', b); g.audio.play('kaiju_wave', b); g.camShake = 0.65;
            for (let i = 0; i < 90; i++) { const a = rnd(0, 6.283); P.add({ x: b.x + Math.cos(a) * 7, y: b.y + 0.3, z: b.z + Math.sin(a) * 7, vx: Math.cos(a) * 8, vy: rnd(3, 11), vz: Math.sin(a) * 8, size: 0.18, r: 0.65, g: 0.88, b: 1, a: 0.9, a0: 0.9, fade: true, layer: -1, life: 1.3, grav: 16, light: 1 }); }
          }
        },
        end: (b) => { b._hit = false; b.slamPose = 0; b.rearing = 0; } },
      { name: 'lure beam', w: 5, dur: 5.6, cd: 2, when: (b, d) => d > 10 && d < 70,
        start: (b) => { b.lureUp = 0; g.audio.play('kaiju_charge', b); if (!b._told) { b._told = true; g.ui.subtitle('', 'Its lure is glowing. Shoot it!', 2.2); } },
        tick: (b, dt, t) => {
          const l = b.lurePos();
          if (t < 2) {
            b.faceTarget(dt, 2.4); b.brace = t / 2; b.charge = t / 2; b.jawOpen = t * 0.3;
            for (let i = 0; i < 3; i++) { const a = rnd(0, 6.283), e = rnd(-1, 1), r = rnd(3, 5), c = Math.sqrt(1 - e * e); P.add({ x: l[0] + Math.cos(a) * c * r, y: l[1] + e * r, z: l[2] + Math.sin(a) * c * r, vx: -Math.cos(a) * c * r * 2.4, vy: -e * r * 2.4, vz: -Math.sin(a) * c * r * 2.4, size: 0.12, r: 1, g: 0.8, b: 0.35, a: 1, a0: 1, fade: true, layer: -2, life: 0.4, emis: 5, add: true, drag: 0 }); }
            return;
          }
          if (t < 5.2) {
            if (!b.beam) {
              const [fx, fz] = b.forward();
              b.beam = { x: l[0] + fx * 6, y: b.y, z: l[2] + fz * 6, hx: 0, hy: 0, hz: 0, tick: 0, burn: 0 };
              g.audio.play('kaiju_beam', b); g.camShake = 0.5;
            }
            b.sweepBeam(dt, l, { speed: b.enraged ? 7.6 : 6.2, dmg: 5, r: 1.2 });
            b.brace = 1; b.jawOpen = 0.7;
            g.camShake = Math.max(g.camShake || 0, 0.12);
          } else if (b.beam) { b.beam = null; b.charge = 0; b.jawOpen = 0; }
          if (t >= 5.2) b.brace = Math.max(0, 1 - (t - 5.2) * 2.5);
        },
        end: (b) => { b.beam = null; b.charge = 0; b.brace = 0; b.jawOpen = 0; } },
      { name: 'barnacle mortar', w: 4, dur: 2.8, cd: 1.4, when: (b, d) => d > 14 && d < 75,
        start: (b) => { b.shots = 0; g.audio.play('kaiju_call', b, 0.95); },
        tick: (b, dt, t) => {
          b.faceTarget(dt, 1); b.brace = Math.min(1, t);
          const want = Math.min(b.enraged ? 9 : 6, Math.floor(Math.max(0, t - 0.7) * (b.enraged ? 5.5 : 4)));
          while (b.shots < want) {
            const lead = b.shots === 0 ? 0 : 9;
            const tx = p.x + p.vx * 1.2 + rnd(-lead, lead), tz = p.z + p.vz * 1.2 + rnd(-lead, lead);
            const ty = b.solidTop(tx, tz, p.y) ?? p.y, x = b.x + rnd(-3, 3), y = b.y + 17, z = b.z + rnd(-3, 3), T = 2.3;
            g.entities.add(new Boulder(g, b, x, y, z, (tx - x) / T, (ty - y) / T + 11 * T, (tz - z) / T, { size: 1.5, dmg: 9, radius: 3.4, color: [0.91, 0.86, 0.77], color2: [0.85, 0.42, 0.52] }));
            warn(g, tx, ty, tz, 3.4, T, [1, 0.75, 0.5]);
            g.audio.play('mortar', { x, y, z }); b.shots++;
            for (let i = 0; i < 8; i++) P.add({ x, y, z, vx: rnd(-2, 2), vy: rnd(3, 9), vz: rnd(-2, 2), size: 0.4, size0: 0.4, grow: 2, r: 0.8, g: 0.9, b: 0.95, a: 0.6, a0: 0.6, fade: true, layer: -1, life: 1, drag: 1.5, light: 1 });
          }
        },
        end: (b) => { b.brace = 0; } },
      this.stomp(9),
    ];
  }

  // ---------------------------------------------------------------- render
  render(er, F) {
    const bulb = this.model.parts[this.model.index.bulb], b0 = bulb.boxes[0], c0 = b0.c;
    const c = this.charge || 0, fl = 0.85 + Math.sin(this.age * (c > 0 ? 34 : 3)) * 0.15;
    b0.c = this.stunT > 0 ? [0.35, 0.3, 0.25] : [1, 0.75 + c * 0.2 * fl, (0.25 + c * 0.55) * fl];
    this.drawBody(er, F);
    b0.c = c0;
    const M = this._mats[this.model.index.bulb], pv = bulb.pivot;
    this.lure = [0, 1, 2].map(i => M[i] * pv[0] + M[4 + i] * (pv[1] - 2) + M[8 + i] * pv[2] + M[12 + i] + F.camPos[i]); this.lureAt = this.age;
    this.drawBeam(er, F, this.lure, [1, 0.96, 0.8], [1, 0.66, 0.2]);
  }
}
MOB_CLASSES.reefmaw = Reefmaw;
void Mob;

// ------------------------------------------------------------------ calling them: the Tide Horn and the Thunder Drum
export function installKaiju(game) {
  let cool = 0, pending = null;
  game.kaiju = () => game.entities.list.find(e => e.def && e.def.giant && !e.dead) || null;
  game.blowTideHorn = (kind = 'reefmaw') => {
    const p = game.player, ui = game.ui, d = MOBS[kind], K = d && d.kaiju;
    if (!K || cool > 0 || pending) return;
    const now = game.kaiju();
    if (now) { ui.actionText(now.def.kaiju.busy); cool = 1; return; }
    if (game.world.skyLight(p.x, p.eyeY, p.z) < 13) { ui.actionText(K.where); cool = 1; return; }
    cool = 8; p.swing = 1;
    game.audio.play(K.horn);
    const [cr, cg, cb] = K.light;
    for (let i = 0; i < 24; i++) { const d = p.lookDir(); game.particles.add({ x: p.x + d[0], y: p.eyeY, z: p.z + d[2], vx: d[0] * rnd(3, 9) + rnd(-1, 1), vy: d[1] * 5 + rnd(-0.5, 1.5), vz: d[2] * rnd(3, 9) + rnd(-1, 1), size: 0.2, size0: 0.2, grow: 2, r: cr, g: cg, b: cb, a: 0.6, a0: 0.6, fade: true, layer: -2, life: 1.3, emis: 2, add: true, drag: 1.5 }); }
    // pick the spot now: about 34 blocks ahead, inside the loaded world
    const base = p.yaw; let at = null;
    for (const r of [34, 28, 24]) { for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 3.1]) { const x = p.x - Math.sin(base + a) * r, z = p.z - Math.cos(base + a) * r; const w = game.world; if (w.isLoaded(x, z) && w.isLoaded(x + 16, z) && w.isLoaded(x - 16, z) && w.isLoaded(x, z + 16) && w.isLoaded(x, z - 16)) { at = [x, z]; break; } } if (at) break; }
    if (!at) { ui.actionText('Nothing answers here. Try again in a moment.'); return; }
    pending = { t: 3.4, at, kind };
    ui.subtitle('', K.omen, 3);
  };
  const prev = game.extUpdate;
  game.extUpdate = (dt) => {
    if (prev) prev(dt);
    if (cool > 0) cool -= dt;
    if (!pending) return;
    pending.t -= dt;
    game.camShake = Math.max(game.camShake || 0, 0.14);
    if (Math.random() < dt * 3) game.audio.play('kaiju_step', { x: pending.at[0], y: game.player.y, z: pending.at[1] }, 0.7);
    if (pending.t > 0) return;
    const { at: [x, z], kind } = pending; pending = null;
    game.entities.add(createMob(game, kind, x, spawnY(game, x, z), z));
  };
}
export function spawnY(game, x, z) {
  const w = game.world, bx = Math.floor(x), bz = Math.floor(z);
  for (let y = 250; y > 1; y--) { const id = w.getBlock(bx, y, bz); if (id && BLOCKS[id].solid && !/_leaves$|_log$/.test(BLOCKS[id].name)) return y + 1; }
  return game.player.y;
}
