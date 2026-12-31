// Planes you can build or find: the Skyhopper biplane and the armed Thunderjack warbird.
// W speeds up, S slows down, the mouse (or A/D and Space) steers, Shift gets out. Also: the parachute for jumping out,
// the engine sound and the little flight panel.
import { Entity } from './entities.js';
import { moveEntity, moveWithStep, boxCollides } from './physics.js';
import { mat4 } from '../core/math.js';
import { B, IS_LIQUID, IS_WATERLOGGED } from '../world/blocks.js';
import { HEIGHT } from '../world/constants.js';
import { ITEMS, I } from './items.js';
import { PAT, box } from '../mobs/models.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

const roomFor = (w, e) => !boxCollides(w, e.x - e.hw, e.y + 0.05, e.z - e.hw, e.x + e.hw, e.y + e.h, e.z + e.hw);

const FAST = 15; // blocks per second into a wall or the ground: below this a plane is only dented
const blastsOf = (g) => (g._blasts && g._blasts.world === g.world ? g._blasts : (g._blasts = Object.assign([], { world: g.world })));
export const PLANES = {
  biplane: { name: 'Skyhopper Biplane', item: 'biplane', top: 24, stall: 8, accel: 9, turn: 1.25, climb: 1.05, hp: 24, seat: [0, 0.95, 0.42], prop: [0, 19.5, -40], cam: 9.5, paint: 'red', f0: 27 },
  warbird: { name: 'Thunderjack Warbird', item: 'warbird', top: 38, stall: 12, accel: 14, turn: 1.45, climb: 1.2, hp: 50, seat: [0, 0.95, 0.12], prop: [0, 19, -51], cam: 11, paint: 'green', guns: true, f0: 38 },
};
export const PAINTS = {
  red: ['#c8402e', '#96281e', '#f2e6cc'], orange: ['#e07a22', '#a04e10', '#f6ead2'], yellow: ['#e8bc2c', '#a87e12', '#fff8e0'], green: ['#5c7048', '#3e4e30', '#d8d2b0'], blue: ['#3a72b8', '#244a80', '#eef2f6'],
  purple: ['#7a48b0', '#4e2a78', '#efe4f8'], black: ['#34363e', '#1c1d23', '#e0453a'], white: ['#eceae4', '#b8b6ae', '#c83c30'], brown: ['#80583a', '#563822', '#efdcb8'], gray: ['#8e98a2', '#5e6872', '#f0c840'],
};
const WOOD = '#9a744a', WOOD2 = '#6b4c2c', METAL = '#aab2ba', DARK = '#3a3f46', RUBBER = '#1f2024', GLASS = '#a9dcf2';

// boxes in sixteenths of a block. The nose points to -z and the wheels stand on y = 0.
const CACHE = new Map();
function airframe(kind, paint) {
  const key = kind + paint;
  if (CACHE.has(key)) return CACHE.get(key);
  const [a, b, c] = PAINTS[paint] || PAINTS.red, F = PAT.flat, CL = PAT.cloth, M = PAT.metal, W = PAT.bark, L = PAT.leather;
  const both = (o, s, ...r) => [box(o, s, ...r), box([-o[0] - s[0], o[1], o[2]], s, ...r)];
  let m;
  if (kind === 'biplane') {
    m = {
      body: [
        box([-6, 13, -30], [12, 13, 33], a, CL, b), box([-6, 13, 3], [1.5, 13, 13], a, CL, b), box([4.5, 13, 3], [1.5, 13, 13], a, CL, b), box([-4.5, 13, 3], [9, 3, 13], WOOD2, W, WOOD),
        box([-5.2, 14, 16], [10.4, 11.4, 12], a, CL, b), box([-3.8, 15.5, 28], [7.6, 8.6, 14], a, CL, b), box([-5.35, 13.9, 21], [10.7, 11.6, 3], c, F),
        box([-7, 12, -38], [14, 15, 9], DARK, M, '#20242a'), box([-6, 13, -39], [12, 13, 1.2], '#8a5a2a', M, '#5a3818'), ...both([6.4, 15, -30], [1.6, 2, 12], '#8a6a4a', M, '#4a3420'),
        box([-4.5, 26, -1], [9, 4.4, 0.8], GLASS, F), box([-5, 26, -0.6], [10, 0.9, 1], WOOD2, W, WOOD), box([-4, 20, 13.6], [8, 9, 1.8], '#7a4a28', L, '#4e2c14'), box([-6.2, 25.6, 2.6], [1.8, 1.2, 14], '#5a3418', L, '#3a200e'), box([4.4, 25.6, 2.6], [1.8, 1.2, 14], '#5a3418', L, '#3a200e'),
        // wings, struts and wires
        box([-52, 12.4, -24], [104, 2, 18], a, CL, b), box([-57, 38, -27], [114, 2.2, 20], a, CL, b), box([-57.4, 37.8, -27.4], [114.8, 1.2, 2], WOOD, W, WOOD2),
        ...both([46, 40.1, -26], [8, 0.3, 18], c, F), ...both([42, 14.2, -23], [8, 0.35, 16], c, F), ...both([25, 40.2, -22], [9, 0.3, 9], c, F), ...both([27.5, 40.3, -19.5], [4, 0.4, 4], a, F),
        ...both([42, 14, -22], [1.6, 24, 1.8], WOOD, W, WOOD2), ...both([42, 14, -10], [1.6, 24, 1.8], WOOD, W, WOOD2), ...both([20, 14, -22], [1.6, 24, 1.8], WOOD, W, WOOD2), ...both([20, 14, -10], [1.6, 24, 1.8], WOOD, W, WOOD2),
        ...both([4.6, 25, -22], [1.2, 13, 1.4], DARK, M), ...both([4.6, 25, -10], [1.2, 13, 1.4], DARK, M),
        // tail
        box([-21, 21, 32], [42, 1.8, 11], a, CL, b), ...both([15, 22.7, 32], [6, 0.35, 11], c, F), box([-0.9, 23, 31], [1.8, 13, 8], a, CL, b), box([-0.8, 22, 39], [1.6, 16, 5], c, CL, b), box([-0.8, 11, 37], [1.6, 5, 2], DARK, M),
      ],
      gear: [...both([5, 6, -20], [1.4, 8, 1.6], DARK, M), ...both([9, 5, -20], [1.4, 9, 1.6], DARK, M), box([-14, 4.4, -20], [28, 1.4, 1.6], DARK, M)],
      wheels: [[-14.5, 5, -19.2, 5, 3], [11.5, 5, -19.2, 5, 3]],
      blade: 17, tip: '#e8c040', hub: a,
    };
  } else {
    m = {
      body: [
        box([-6.5, 11, -36], [13, 15.5, 34], a, M, b), box([-6.5, 11, -2], [1.6, 14.5, 14], a, M, b), box([4.9, 11, -2], [1.6, 14.5, 14], a, M, b), box([-5, 11, -2], [10, 3, 14], DARK, M),
        box([-5.8, 11.6, 12], [11.6, 14.4, 15], a, M, b), box([-4.4, 13.5, 27], [8.8, 11, 15], a, M, b), box([-3, 15.5, 42], [6, 7.5, 7], a, M, b), box([-6.6, 10.6, -35], [13.2, 2.4, 60], '#c2ccd2', M, '#97a4ac'),
        box([-7.2, 10.8, -49], [14.4, 16.4, 14], DARK, M, '#23272d'), box([-6, 12, -50], [12, 14, 1.2], '#1a1c20', F), box([-4.6, 23, 12], [9.2, 4.6, 15], a, M, b),
        // shark teeth and eyes
        box([-7.35, 13, -48], [14.7, 5.4, 12], '#a01c1c', F), ...[0, 1, 2, 3].flatMap(k => [...both([7.3, 16.6, -47 + k * 3], [0.35, 1.9, 1.6], '#ffffff', F), ...both([7.3, 12.9, -45.6 + k * 3], [0.35, 1.7, 1.6], '#ffffff', F)]),
        ...both([7.25, 20.6, -46], [0.35, 3.4, 4.4], '#ffffff', F), ...both([7.4, 21, -45.8], [0.4, 2, 2], '#111111', F),
        ...[0, 1, 2, 3].flatMap(k => both([7.2, 23.6, -47 + k * 2.6], [1.3, 1.4, 1.6], '#6a4a34', M, '#3a2a20')),
        // cockpit: windscreen and canopy frame
        box([-4.6, 25.5, -8], [9.2, 4.6, 0.9], GLASS, F), ...both([4.4, 25.4, -8.4], [0.9, 7.6, 1.2], '#d6dee2', M), box([-5, 32.4, -8.4], [10, 0.9, 1.2], '#d6dee2', M), box([-4, 17, 9.6], [8, 13, 2], '#4a3020', L, '#2c1a10'),
        // wings with guns and stars
        box([-20, 11.4, -21], [40, 3, 24], a, M, b), ...both([20, 12, -19.5], [24, 2.4, 20], a, M, b), ...both([44, 12.6, -17], [14, 1.8, 15], a, M, b), ...both([53, 14.3, -17], [5, 0.35, 15], c, F),
        ...both([30, 14.4, -14], [10, 0.3, 10], c, F), ...both([33, 14.5, -11], [4, 0.4, 4], b, F), ...both([20.5, 12.8, -29], [1.4, 1.4, 10], '#22252a', M), ...both([24.5, 12.8, -27], [1.4, 1.4, 8], '#22252a', M),
        // tail
        box([-21, 20.5, 37], [42, 2, 11], a, M, b), box([-1.1, 22, 34], [2.2, 14, 9], a, M, b), box([-1, 21, 43], [2, 17, 6], c, M, b), box([-6.6, 11.2, 27.5], [13.2, 0.1, 0.1], a, F),
      ],
      gear: [...both([13, 5, -16], [1.8, 8, 2], METAL, M), ...both([15.4, 4, -17], [0.8, 8, 7], a, M, b), box([-0.8, 6, 40], [1.6, 9, 1.8], METAL, M)],
      wheels: [[-15.4, 5, -15, 5, 2.6], [12.8, 5, -15, 5, 2.6], [-1, 2.4, 41, 2.4, 2]],
      blade: 19, tip: '#e8c040', hub: c,
    };
  }
  CACHE.set(key, m);
  return m;
}

// s: { kind, paint, x, y, z, yaw, pitch, roll, spin, gear (0 up .. 1 down), broken }
export function drawPlane(er, F, s, light, size = 1) {
  const def = PLANES[s.kind] || PLANES.biplane, m = airframe(s.kind in PLANES ? s.kind : 'biplane', s.paint in PAINTS ? s.paint : def.paint), cam = F.camPos;
  const W = mat4.create();
  mat4.translate(W, W, s.x - cam[0], s.y - cam[1], s.z - cam[2]);
  mat4.rotateY(W, W, s.yaw); mat4.rotateX(W, W, s.pitch || 0); mat4.rotateZ(W, W, s.roll || 0);
  if (size !== 1) mat4.scale(W, W, size, size, size);
  const put = (base, b, i) => {
    const M = mat4.create(); M.set(base);
    mat4.translate(M, M, b.o[0] / 16, b.o[1] / 16, b.o[2] / 16); mat4.scale(M, M, b.s[0] / 16, b.s[1] / 16, b.s[2] / 16);
    er.pushBox(M, b.c, b.p, b.c2, b.pa, b.s[0], b.s[1], b.s[2], i * 3 + 5, light);
  };
  m.body.forEach((b, i) => put(W, b, i));
  const gear = s.gear ?? 1;
  if (gear > 0.05) {
    const G = mat4.create(); G.set(W); mat4.translate(G, G, 0, (1 - gear) * 0.55, 0);
    m.gear.forEach((b, i) => put(G, b, i));
    for (const [x, y, z, r, w] of m.wheels) for (let k = 0; k < 3; k++) { // three turned boxes read as a round tyre
      const T = mat4.create(); T.set(G); mat4.translate(T, T, x / 16, y / 16, z / 16); mat4.rotateX(T, T, k * Math.PI / 6 - (s.roll2 || 0));
      put(T, box([0, -r * 0.72 - 0.28, -r * 0.72 - 0.28], [w, r * 1.44 + 0.56, r * 1.44 + 0.56], RUBBER, PAT.leather, '#101114'), k);
      if (!k) put(T, box([-0.25, -r * 0.4, -r * 0.4], [w + 0.5, r * 0.8, r * 0.8], METAL, PAT.metal), 9);
    }
  }
  const P = mat4.create(); P.set(W); mat4.translate(P, P, def.prop[0] / 16, def.prop[1] / 16, def.prop[2] / 16); mat4.rotateZ(P, P, s.spin || 0);
  put(P, box([-2, -2, -3.6], [4, 4, 5], m.hub, PAT.metal), 1); put(P, box([-1.1, -1.1, -5], [2.2, 2.2, 1.6], m.hub, PAT.metal), 2);
  for (let k = 0; k < (s.kind === 'warbird' ? 3 : 2); k++) {
    const Q = mat4.create(); Q.set(P); mat4.rotateZ(Q, Q, k * Math.PI * 2 / (s.kind === 'warbird' ? 3 : 2));
    if (s.broken && k) continue;
    put(Q, box([-1.5, 1.5, -1.6], [3, m.blade - 4, 0.9], s.kind === 'warbird' ? '#2a2d32' : WOOD, s.kind === 'warbird' ? PAT.metal : PAT.bark, WOOD2), k + 3);
    put(Q, box([-1.5, m.blade - 2.5, -1.6], [3, 2.6, 0.9], m.tip, PAT.flat), k + 6);
  }
}

// a striped canopy above somebody floating down. W: the matrix of the player
export function drawParachute(er, W, light, t = 0) {
  const put = (o, s, c, rz = 0, rx = 0) => {
    const M = mat4.create(); M.set(W); mat4.translate(M, M, o[0], o[1], o[2]); if (rz) mat4.rotateZ(M, M, rz); if (rx) mat4.rotateX(M, M, rx);
    mat4.translate(M, M, -s[0] / 2, 0, -s[2] / 2); mat4.scale(M, M, s[0], s[1], s[2]);
    const b = box([0, 0, 0], [s[0] * 16, s[1] * 16, s[2] * 16], c, PAT.cloth);
    er.pushBox(M, b.c, b.p, b.c2, 0, b.s[0], b.s[1], b.s[2], 3, light);
  };
  const sw = Math.sin(t * 1.7) * 0.05;
  for (let k = -3; k <= 3; k++) put([k * 0.56, 4.5 - k * k * 0.075, sw], [0.6, 0.12, 2.6 - Math.abs(k) * 0.28], k & 1 ? '#f4f0e6' : '#e0482e', -k * 0.16);
  for (const [x, z] of [[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]]) {
    const L = Math.hypot(x, 2.6, z), M = mat4.create(); M.set(W); mat4.translate(M, M, 0, 1.45, 0.1);
    mat4.rotateY(M, M, Math.atan2(x, z)); mat4.rotateX(M, M, Math.atan2(Math.hypot(x, z), 2.6)); mat4.translate(M, M, -0.015, 0, -0.015); mat4.scale(M, M, 0.03, L, 0.03);
    er.pushBox(M, [0.85, 0.82, 0.74], PAT.flat, [0.85, 0.82, 0.74], 0, 0.5, L * 16, 0.5, 1, light);
  }
}

export class Plane extends Entity {
  constructor(game, kind, x, y, z, yaw = 0, o = {}) {
    super(game, x, y, z);
    this.type = 'plane'; this.kind = kind in PLANES ? kind : 'biplane'; this.def = null; this.pd = PLANES[this.kind];
    this.isPlane = true; this.guns = !!this.pd.guns; this.camDist = this.pd.cam;
    this.hw = 1.15; this.h = 1.9; this.yaw = yaw; this.pitch = 0; this.roll = 0;
    this.hittable = true; this.persistent = true;
    this.paint = o.paint in PAINTS ? o.paint : this.pd.paint; this.hp = o.hp > 0 ? o.hp : this.pd.hp; this.broken = !!o.broken;
    this.throttle = 0; this.spd = 0; this.spin = 0; this.gear = 1; this.airT = 0; this.sink = 0; this.hurtT = 0; this.bailT = 0; this.gunCD = 0; this.side = 1; this.rider = null; this.wet = false; this.hint = 0;
  }
  waterLevel() {
    const w = this.world, x = Math.floor(this.x), z = Math.floor(this.z);
    for (let y = Math.floor(this.y + 1.2); y >= Math.floor(this.y - 0.2); y--) {
      const id = w.getBlock(x, y, z);
      if ((IS_LIQUID[id] === 1 || IS_WATERLOGGED[id]) && IS_LIQUID[w.getBlock(x, y + 1, z)] !== 1) return y + 0.875;
    }
    return null;
  }
  update(dt) {
    this.age += dt;
    if (this.hurtT > 0) this.hurtT -= dt;
    if (this.broken) { if (Math.random() < dt * 5) this.game.particles.smoke(this.x - Math.sin(this.yaw) * 2.2, this.y + 1.6, this.z - Math.cos(this.yaw) * 2.2, 1, 0.5); }
    if (!this.rider) { this.throttle = Math.max(0, this.throttle - dt); if (this.world.isLoaded(this.x, this.z)) this.fly(dt, this.yaw, this.onGround ? 0 : -0.25, 0); }
    this.spin += dt * (this.throttle * 38 + this.spd * 0.4);
    const p = this.pd;
    if (this.hp < p.hp * 0.4 && !this.broken && Math.random() < dt * 14) { const f = this.dir(); this.game.particles.smoke(this.x + f[0] * 2, this.y + 1.6 + f[1] * 2, this.z + f[2] * 2, 1, 0.45); }
  }
  dir() { const c = Math.cos(this.pitch); return [-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c]; }

  // one step of flight: turn towards the wanted heading, move, and deal with whatever was hit
  fly(dt, wantYaw, wantPitch, thr) {
    const p = this.pd, w = this.world, wl = this.waterLevel();
    this.throttle = clamp(this.throttle + thr * dt * 0.75, 0, 1);
    const wasGround = this.onGround, grounded = wasGround || wl !== null, lift = clamp((this.spd - p.stall) / 3, 0, 1);
    // heading: rolls into turns
    const err = wrap(wantYaw - this.yaw), rate = grounded ? clamp(this.spd * 0.35, 0, 1.6) : p.turn * clamp(this.spd / p.stall, 0.25, 1);
    const turn = clamp(err * 2.6, -rate, rate);
    this.yaw = wrap(this.yaw + turn * dt);
    const wantRoll = grounded && this.airT < 0.1 ? 0 : clamp(turn * 0.62, -0.85, 0.85);
    this.roll += (wantRoll - this.roll) * Math.min(1, dt * 4);
    // nose: only lifts once there is enough air under the wings
    let tp = clamp(wantPitch, -1.15, 1.0);
    if (grounded) tp = this.spd > p.stall && wantPitch > 0.03 ? Math.min(tp, 0.55) : 0;
    else if (lift < 1) tp = Math.min(tp, -0.35 + lift * 1.35);
    this.pitch += clamp(tp - this.pitch, -p.climb * dt * 1.4, p.climb * dt * 1.4);
    const d = this.dir();
    // speed: engine against drag, gravity along the slope
    const drag = p.accel / (p.top * p.top);
    this.spd += (this.throttle * p.accel - drag * this.spd * this.spd - (grounded ? 0 : d[1] * 7)) * dt;
    if (grounded && this.throttle < 0.05) this.spd -= Math.sign(this.spd) * Math.min(Math.abs(this.spd), dt * (thr < 0 ? 14 : 5));
    if (grounded && this.throttle <= 0 && thr < 0 && this.spd < 0.5) this.spd = Math.max(-2, this.spd - dt * 4); // back up
    if (wl !== null) this.spd *= Math.exp(-dt * 0.25);
    this.spd = clamp(this.spd, -2, p.top * 1.45);
    // sinking when too slow to fly
    this.sink = grounded ? 0 : this.sink + ((1 - lift) * 14 - this.sink) * Math.min(1, dt * (lift < 1 ? 1.1 : 3));
    let vx = d[0] * this.spd, vy = d[1] * this.spd - this.sink, vz = d[2] * this.spd;
    if (wl !== null && !(d[1] > 0.02 && this.spd > p.stall)) vy = clamp((wl - 0.2 - this.y) * 6, -3, 3);
    else if (wasGround && !(d[1] > 0.02 && this.spd > p.stall)) vy = -6;
    if (this.y > HEIGHT - 14 && vy > 0) vy = Math.min(vy, Math.max(0, HEIGHT - 6 - this.y));
    // wait in the air for the world ahead rather than crash into chunks that are not there yet
    const ahead = Math.max(6, Math.abs(this.spd) * 0.4), sgn = Math.sign(this.spd) || 1;
    this.waiting = !w.isLoaded(this.x + d[0] * ahead * sgn, this.z + d[2] * ahead * sgn) || !w.isLoaded(this.x, this.z);
    if (this.waiting) { this.vx = this.vy = this.vz = 0; return; }
    const ox = this.x, oy = this.y, oz = this.z, spd0 = Math.abs(this.spd);
    const r = grounded ? moveWithStep(w, this, vx * dt, vy * dt, vz * dt, 1.05) : moveEntity(w, this, vx * dt, vy * dt, vz * dt);
    this.onGround = r.onGround;
    const wall = r.hitX || r.hitZ;
    if (wall) {
      if (spd0 > 7) this.crash(spd0); else this.spd *= 0.3;
      if (this.dead) return;
    }
    if (r.hitY && vy < 0 && !wasGround) {
      const hard = -vy;
      if (hard > 11 || (hard > 7 && this.pitch < -0.45)) { this.crash(hard * 1.15); if (this.dead) return; }
      else if (this.airT > 0.4) this.game.audio.blockSound(B.gravel, 'break', this.x, this.y, this.z);
      this.pitch = 0; this.sink = 0;
    }
    if (wl !== null && spd0 > 4 && Math.random() < dt * spd0) this.game.particles.splash(this.x - d[0] * 1.5, wl, this.z - d[2] * 1.5, 4);
    if (this.onGround || wl !== null) { this.airT = 0; } else this.airT += dt;
    this.wet = wl !== null;
    const up = this.airT > 1.2 && this.kind === 'warbird';
    this.gear += clamp((up ? 0 : 1) - this.gear, -dt * 0.9, dt * 1.4);
    this.vx = (this.x - ox) / dt; this.vy = (this.y - oy) / dt; this.vz = (this.z - oz) / dt;
  }

  crash(force) {
    const g = this.game, p = this.rider;
    if (this._crashT && this.age - this._crashT < 0.5) { this.spd *= 0.4; return; }
    this._crashT = this.age;
    if (force >= FAST) { this.fireball(force); return; }
    this.hp -= (force - 5) * 1.1;
    this.spd *= -0.15; this.sink = Math.max(this.sink, 2); this.throttle *= 0.4;
    g.camShake = Math.max(g.camShake || 0, 0.5);
    g.audio.blockSound(B.iron_block, 'break', this.x, this.y, this.z); g.audio.play('hurt', this);
    for (let k = 0; k < 10; k++) g.particles.smoke(this.x + (Math.random() - 0.5) * 2, this.y + 1 + Math.random(), this.z + (Math.random() - 0.5) * 2, 1, 0.6);
    if (p && !p.creative) p.damage(Math.max(1, (force - 6) * 0.45), 'fall');
    if (this.hp <= 0) this.wreck();
  }
  // flown into something at speed: fuel and ammunition go up like a stack of TNT, one blast setting off the next
  fireball(force) {
    const g = this.game, p = this.rider, { x, z } = this, y = this.y + 0.8;
    this.wreck();
    if ((p || this.pilot) === g.player && g.onPlaneCrash) g.onPlaneCrash();
    if (p && !p.creative) p.damage((force - 6) * 0.7, 'plane');
    const k = Math.min(1, (force - FAST) / 22);
    g.explode(x, y, z, 5.5 + k * 2.5, { source: this, fire: true, mobMul: 1.5 });
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * (3 + k * 3);
      blastsOf(g).push({ t: 0.12 + i * 0.13 + Math.random() * 0.06, x: x + Math.cos(a) * r, y: y - Math.random() * 2, z: z + Math.sin(a) * r, power: 3.4 + Math.random() * 1.4 });
    }
    g.camShake = Math.max(g.camShake || 0, 1.4);
  }
  // too much damage: it blows up without hurting the ground, and leaves some of its parts behind
  wreck() {
    const g = this.game, p = this.rider;
    if (p) this.dismount(true);
    this.dead = true;
    for (let k = 0; k < 26; k++) { g.particles.smoke(this.x + (Math.random() - 0.5) * 3, this.y + Math.random() * 2, this.z + (Math.random() - 0.5) * 3, 1, 0.9); g.particles.ember(this.x + (Math.random() - 0.5) * 2, this.y + 1, this.z + (Math.random() - 0.5) * 2, 1); }
    g.audio.play('explode', this); g.camShake = Math.max(g.camShake || 0, 0.6);
    if (!(p && p.creative)) for (const [n, c] of [['plane_engine', 1], ['plane_wing', 1], ['iron_ingot', 3]]) g.entities.dropItem(this.x, this.y + 1, this.z, I[n], c);
  }

  controlRide(dt, input, active) {
    const p = this.rider, g = this.game;
    if (!p) return;
    let thr = 0;
    if (active) {
      if (input.is('forward')) thr = 1; else if (input.is('back')) thr = -1.3;
      const k = input.is('sprint') ? 1.5 : 1;
      if (input.is('left')) p.yaw += dt * 1.35 * k;
      if (input.is('right')) p.yaw -= dt * 1.35 * k;
      if (input.is('jump')) p.pitch = Math.min(0.75, Math.max(p.pitch, 0) + dt * 1.1);
      if (input.is('sneak')) {
        this.bailT += dt;
        if (this.onGround || this.wet) { if (Math.abs(this.spd) < 5) { this.dismount(); return; } if (this.bailT < 0.05) g.ui.actionText('Slow down first (hold S)'); }
        else if (this.bailT > 0.7) { this.dismount(true); return; } else if (this.bailT < 0.05) g.ui.actionText('Keep holding Shift to jump out with a parachute');
      } else this.bailT = 0;
    }
    this.fly(dt, p.yaw, p.pitch, thr);
    if (this.dead || !this.rider) return;
    this.seat(p);
    if (this.guns && active) { this.gunCD -= dt; if (input.btn(0) && this.gunCD <= 0) this.shoot(p); }
  }
  // the pilot's place turns with the plane
  seat(p) {
    const M = mat4.create(), [x, y, z] = this.pd.seat;
    mat4.rotateY(M, M, this.yaw); mat4.rotateX(M, M, this.pitch); mat4.rotateZ(M, M, this.roll);
    p.x = this.x + M[0] * x + M[4] * y + M[8] * z; p.y = this.y + M[1] * x + M[5] * y + M[9] * z; p.z = this.z + M[2] * x + M[6] * y + M[10] * z;
    p.vx = this.vx; p.vy = 0; p.vz = this.vz; p.fallDist = 0; p.onGround = true; p.eyeCur = 1.16;
  }
  shoot(p) {
    const g = this.game;
    this.gunCD = 0.075;
    if (!p.creative) {
      if (!p.inventory.count(I.rifle_rounds)) { this.gunCD = 0.6; g.audio.play('dry_fire'); g.ui.actionText('The guns need Rifle Rounds'); return; }
      if ((this.side > 0)) p.inventory.remove(I.rifle_rounds, 1);
    }
    this.side = -this.side;
    const d = this.dir(), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw), s = this.side * 1.35;
    const m = [this.x + rx * s + d[0] * 1.9, this.y + 0.85 + d[1] * 1.9 + Math.sin(this.roll) * s, this.z + rz * s + d[2] * 1.9];
    g.firearms.burst(m, d, 5);
  }
  riderTilt() { return [this.pitch, this.roll, this.yaw]; }
  interact(player, held) {
    const g = this.game, it = held && ITEMS[held.id];
    if (this.rider) return false;
    if (this.broken) {
      const inv = player.inventory, iron = inv.count(I.iron_ingot), prop = inv.count(I.propeller);
      if (!player.creative && (iron < 6 || prop < 1)) { g.ui.actionText(`This plane is broken. Fix it with 6 Iron Ingots (${Math.min(iron, 6)}/6) and a Propeller (${Math.min(prop, 1)}/1)`); return true; }
      if (!player.creative) { inv.remove(I.iron_ingot, 6); inv.remove(I.propeller, 1); }
      this.broken = false; this.hp = this.pd.hp; this.pitch = this.roll = 0; this.y += 0.6;
      g.audio.play('craft'); g.ui.toast('Plane fixed!', 'Right click to climb in.');
      for (let k = 0; k < 16; k++) g.particles.sparkle(this.x + (Math.random() - 0.5) * 4, this.y + 1 + Math.random(), this.z + (Math.random() - 0.5) * 4, [1, 0.9, 0.5], 1);
      if (g.net && g.net.vehicleChanged) g.net.vehicleChanged(this);
      return true;
    }
    if (it && it.name.startsWith('wool_') && it.name.slice(5) in PAINTS && this.paint !== it.name.slice(5)) {
      this.paint = it.name.slice(5); g.interaction.consumeHeld(); g.audio.blockSound(held.id, 'place', this.x, this.y, this.z);
      if (g.net && g.net.vehicleChanged) g.net.vehicleChanged(this);
      return true;
    }
    if (it && it.name === 'iron_ingot' && this.hp < this.pd.hp) { this.hp = Math.min(this.pd.hp, this.hp + this.pd.hp * 0.25); g.interaction.consumeHeld(); g.audio.play('craft'); g.ui.actionText(`Repaired to ${Math.round(this.hp / this.pd.hp * 100)}%`); return true; }
    this.mount(player);
    return true;
  }
  mount(player) {
    const g = this.game;
    if (this.rider || player.riding) return;
    this.rider = this.pilot = player; player.riding = this; player.yaw = this.yaw; player.pitch = 0; player.chute = false; this.bailT = -0.4;
    g.thirdPersonBeforeRide = g.thirdPerson; if (!g.thirdPerson) g.thirdPerson = 1;
    // climbing back in while airborne (after loading a save)
    if (this.age < 3 && this.y - g.mobs.groundAt(this.x, this.z) > 3) { this.spd = this.pd.top * 0.7; this.throttle = 0.8; }
    if (!g._planeTip) { g._planeTip = true; g.ui.chat('W: faster   S: slower   Mouse or A/D: steer   Space: climb   Shift: get out' + (this.guns ? '   Left click: guns' : ''), '#ffd98a'); }
  }
  dismount(bail = false) {
    const p = this.rider, g = this.game;
    if (!p) return;
    p.riding = null; this.rider = null;
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    p.x = this.x + rx * (bail ? 0 : 1.9); p.z = this.z + rz * (bail ? 0 : 1.9); p.y = this.y + (bail ? 2.2 : 0.4); p.vx = this.vx * 0.6; p.vz = this.vz * 0.6; p.vy = bail ? 5 : 0; p.fallDist = 0; p.onGround = false;
    if (!roomFor(g.world, p)) { p.x = this.x; p.z = this.z; p.y = this.y + 2.2; }
    if (bail && !this.onGround) p.chute = true;
    if (g.thirdPersonBeforeRide !== undefined) { if (!bail) g.thirdPerson = g.thirdPersonBeforeRide; g._chuteView = bail ? g.thirdPersonBeforeRide : undefined; }
  }
  hurt(amount, src = {}) {
    if (this.hurtT > 0 || this.dead) return false;
    this.hurtT = 0.25;
    const by = src.entity;
    this.game.audio.blockSound(B.iron_block, 'hit', this.x, this.y, this.z);
    if (by && by.creative && !this.rider) amount = 99;
    else if (!this.rider && by === this.game.player) amount = Math.max(amount, this.pd.hp / 3 + 0.01); // three knocks pack a parked plane up
    this.hp -= amount;
    if (this.hp <= 0) {
      if (this.rider) { this.wreck(); return true; }
      this.dead = true;
      if (!(by && by.creative)) { if (this.broken) { this.game.entities.dropItem(this.x, this.y + 1, this.z, I.plane_wing, 1); this.game.entities.dropItem(this.x, this.y + 1, this.z, I.iron_ingot, 3); } else this.game.entities.dropItem(this.x, this.y + 0.8, this.z, I[this.pd.item], 1); }
      this.game.particles.poof(this.x, this.y + 0.5, this.z, 14);
    }
    return true;
  }
  view() { return { kind: this.kind, paint: this.paint, x: this.x, y: this.y, z: this.z, yaw: this.yaw, pitch: this.pitch, roll: this.roll, spin: this.spin, gear: this.gear, broken: this.broken }; }
  render(er, F) {
    const l = this.world.getLight(Math.floor(this.x), Math.floor(this.y + 1.5), Math.floor(this.z));
    const s = this.view();
    if (this.broken) { s.pitch = -0.2; s.roll = 0.24; s.y -= 0.35; }
    if (this.hurtT > 0) s.roll += Math.sin(this.hurtT * 50) * 0.03;
    drawPlane(er, F, s, [(l >> 4) / 15, (l & 15) / 15, 0, 0]);
  }
  serialize() { return { t: 'plane', kind: this.kind, x: this.x, y: this.y, z: this.z, yaw: this.yaw, paint: this.paint, hp: this.hp, broken: this.broken }; }
}

// ---------------------------------------------------------------- the engine: two rough waves and a breath of propeller wash
class EngineSound {
  constructor(audio, f0) {
    const c = audio.ctx, t = c.currentTime;
    this.a = audio; this.f0 = f0;
    this.g = c.createGain(); this.g.gain.value = 0;
    const lp = this.lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 0.8;
    this.o = [['sawtooth', 1, 0.5], ['square', 0.503, 0.32], ['sawtooth', 2.01, 0.16]].map(([w, k, v]) => { const o = c.createOscillator(), g = c.createGain(); o.type = w; o.frequency.value = f0 * k; g.gain.value = v; o.connect(g); g.connect(lp); o.start(t); return [o, k]; });
    const n = this.n = c.createBufferSource(); n.buffer = audio.pink || audio.white; n.loop = true; const ng = this.ng = c.createGain(), nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = 0.6; ng.gain.value = 0;
    n.connect(nf); nf.connect(ng); ng.connect(this.g); n.start(t);
    // the chop of the blades
    const am = c.createGain(); am.gain.value = 0.75; const lfo = this.lfo = c.createOscillator(), ld = c.createGain(); lfo.frequency.value = 12; ld.gain.value = 0.25; lfo.connect(ld); ld.connect(am.gain); lfo.start(t);
    lp.connect(am); am.connect(this.g); this.g.connect(audio.sfx);
  }
  set(thr, spd, vol) {
    const t = this.a.ctx.currentTime, r = 0.55 + thr * 0.75 + spd * 0.006;
    for (const [o, k] of this.o) o.frequency.setTargetAtTime(this.f0 * 2 * k * r, t, 0.12);
    this.lfo.frequency.setTargetAtTime(10 + thr * 14, t, 0.15); this.lp.frequency.setTargetAtTime(240 + thr * 900, t, 0.15);
    this.ng.gain.setTargetAtTime(Math.min(0.9, spd * 0.022 + thr * 0.15), t, 0.2); this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(vol * (0.1 + thr * 0.13), t, 0.12); this.g.gain.setTargetAtTime(0, t + 0.4, 0.12); // goes quiet by itself when the game is paused
  }
  stop() { const t = this.a.ctx.currentTime; this.g.gain.setTargetAtTime(0, t, 0.18); for (const n of [...this.o.map(x => x[0]), this.n, this.lfo]) n.stop(t + 1.2); }
}

export function installPlanes(game) {
  game.placePlane = (kind) => {
    const p = game.player, hit = game.interaction.raycastBlock(6, true);
    if (!hit) return;
    const x = hit.x + 0.5 - Math.sin(p.yaw) * 1.4, z = hit.z + 0.5 - Math.cos(p.yaw) * 1.4;
    const e = new Plane(game, kind, x, hit.y + (IS_LIQUID[hit.id] === 1 ? 0.8 : 1), z, p.yaw);
    const near = { x: e.x, y: e.y + 0.1, z: e.z, hw: e.hw, h: e.h };
    if (!roomFor(game.world, near)) { game.ui.actionText('There is not enough room here for a plane'); return; }
    game.entities.add(e); game.interaction.consumeHeld(); game.audio.blockSound(B.oak_planks, 'place', x, e.y, z);
    game.ui.actionText('Right click the plane to climb in');
  };
  game.restoreSpecial = ((prev) => (d) => {
    if (d.t === 'plane') { const e = new Plane(game, d.kind, d.x, d.y, d.z, d.yaw, d); game.entities.add(e); return e; }
    return prev ? prev(d) : undefined;
  })(game.restoreSpecial);
  // planes standing at airstrips, or lying where they came down
  game.onStructures = ((prev) => (c, fresh) => {
    if (fresh && c.structures) for (const s of c.structures) if (s.type === 'plane') game.entities.add(new Plane(game, s.kind, s.x, s.y + 0.05, s.z, s.yaw, { paint: s.paint, broken: s.broken }));
    prev(c, fresh);
  })(game.onStructures);

  // ---- flight panel, engine sound and parachute
  const hud = document.createElement('div'); hud.id = 'planeHud'; hud.style.display = 'none';
  hud.innerHTML = '<div><b></b><small>SPEED</small></div><div class="thr"><i></i></div><div><b></b><small>HEIGHT</small></div><div class="hp"><i></i></div>';
  game.ui.hud.appendChild(hud);
  const [spd, alt] = hud.querySelectorAll('b'), thr = hud.querySelector('.thr i'), hp = hud.querySelector('.hp i');
  let snd = null, t = 0;
  game.stopEngine = () => { if (snd) { snd.stop(); snd = null; } };
  game.extUpdate = ((prev) => (dt) => {
    if (game._blasts && game._blasts.length) { const q = blastsOf(game), due = q.filter(b => (b.t -= dt) <= 0); if (due.length) { for (let i = q.length; i--;) if (q[i].t <= 0) q.splice(i, 1); for (const b of due) game.explode(b.x, b.y, b.z, b.power, { fire: true }); } }
    prev(dt);
    const p = game.player, e = p.riding && p.riding.isPlane ? p.riding : null, A = game.audio;
    if (e && p.dead) { e.dismount(); return; }
    hud.style.display = e ? '' : 'none';
    if (e) {
      if (!snd && A.ctx && A.enabled) snd = new EngineSound(A, e.pd.f0);
      if (snd) snd.set(e.throttle, Math.abs(e.spd), 1);
      if ((t -= dt) <= 0) {
        t = 0.1;
        const g = game.mobs.groundAt(e.x, e.z);
        spd.textContent = Math.round(Math.abs(e.spd) * 3.6); alt.textContent = Math.max(0, Math.round(e.y - Math.max(g, 0)));
        thr.style.height = Math.round(e.throttle * 100) + '%'; hp.style.height = Math.round(clamp(e.hp / e.pd.hp, 0, 1) * 100) + '%';
        spd.style.color = !e.onGround && !e.wet && e.spd < e.pd.stall + 1 ? '#ff7a5a' : '';
        if (e.waiting && Math.abs(e.spd) > 4) game.ui.actionText('Waiting for the world to catch up…');
        else if (e.onGround && e.spd > e.pd.stall && !(e.hint++ % 12)) game.ui.actionText('Hold Space to take off!');
        else if (!e.onGround && !e.wet && e.airT > 1 && e.spd < e.pd.stall && !(e.hint++ % 12)) game.ui.actionText('Too slow! Hold W or point the nose down');
      }
    } else if (snd) game.stopEngine();
    if (p.chute) {
      p.fallDist = 0; if (p.vy < -3.6) p.vy += (-3.6 - p.vy) * Math.min(1, dt * 6);
      if (p.onGround || p.liquid.inWater || p.flying || p.riding || p.dead) { p.chute = false; if (game._chuteView !== undefined) game.thirdPerson = game._chuteView; }
    }
  })(game.extUpdate);
}
