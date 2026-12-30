// Stormjaw, the Thunder King: a towering upright lizard called up with the Thunder Drum. Two rows of storm crystal,
// each bent like a lightning bolt, run from its neck to the tip of its tail; they light one after another as it
// gathers a charge, then its neck frill snaps open and it breathes a beam of lightning. Shooting the glow in its
// throat while it charges makes the blast go off in its own mouth.
import { MOB_CLASSES } from './mobs.js';
import { MOBS } from './defs.js';
import { BOSS_BASE, aoe, warn, ring, strikeAt } from './bosses.js';
import { box, part, PAT } from './models.js';
import { ANIMS } from './anim.js';
import { Kaiju } from './kaiju.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ------------------------------------------------------------------ model (16 px = 1 block before scaling)
const HIDE = '#262a44', HIDE2 = '#5a62a0', DARK = '#171930', BELLY = '#aca6cc', BELLY2 = '#6a6290', CRY = '#4c3a9a', CRY2 = '#9a86ec', CLAW = '#d9d6ea', CLAW2 = '#a8a2c4', SKIN = '#5a2a8a', SKIN2 = '#2e1450', TOOTH = '#f4f0ff', EYE = '#ffe75a';
const S = PAT.scales, BIG = 5.5; // size of its scales in px
const both = (f) => [...f(-1), ...f(1)];
const X = (s, x, w) => (s < 0 ? -x - w : x);
const WAVE = []; // every crystal box with its place in line: 0 at the tail tip, 1 at the crown
// one crystal in the shape of a lightning bolt, standing on y
function bolt(k, x, y, z, h, w) {
  const b = [box([x - w / 2, y, z - w * 0.8], [w, h * 0.42, w * 1.5], CRY, PAT.ice, CRY2), box([x - w * 0.4, y + h * 0.34, z - w * 0.05], [w * 0.8, h * 0.4, w * 1.15], CRY, PAT.ice, CRY2), box([x - w * 0.28, y + h * 0.66, z - w * 0.5], [w * 0.56, h * 0.42, w * 0.85], CRY2, PAT.ice, CLAW)];
  for (const q of b) WAVE.push({ b: q, k, c: q.c });
  return b;
}
const claws = (list, y, z, l, w = 3) => list.flatMap(x => [box([x - w / 2, y, z - l * 0.6], [w, w, l * 0.7], CLAW, PAT.rock, CLAW2), box([x - w * 0.32, y - w * 0.25, z - l], [w * 0.64, w * 0.7, l * 0.5], CLAW, PAT.rock, CLAW2)]);

function leg(s) {
  const n = s < 0 ? 'L' : 'R', x = s * 17;
  return [
    part('leg' + n, null, [x, 60, 6], [box([-12, -30, -15], [24, 40, 31], HIDE, S, HIDE2, BIG), box([X(s, 10.6, 2), -22, -10], [2, 26, 20], HIDE2, S, HIDE, BIG), box([-8, -28, -17.5], [16, 13, 5], DARK, PAT.rock, HIDE)], { rest: [0.3, 0, 0] }),
    part('shin' + n, 'leg' + n, [x, 34, 0], [box([-8.5, -26, -7], [17, 30, 17], HIDE, S, HIDE2, BIG), box([-6, -24, -9], [12, 22, 3], DARK, PAT.rock, HIDE)], { rest: [-0.52, 0, 0] }),
    part('foot' + n, 'shin' + n, [x, 9, 2], [box([-11, -9, -19], [22, 10, 30], HIDE, S, HIDE2, BIG), box([-9, -1, -14], [18, 3, 16], DARK, PAT.rock, HIDE), ...claws([-7.5, 0, 7.5], -9, -18, 11, 4.2), box([-2, -9, 10], [4, 4, 7], CLAW, PAT.rock, CLAW2)], { rest: [0.22, 0, 0] }),
  ];
}
function arm(s) {
  const n = s < 0 ? 'L' : 'R', x = s * 27;
  return [
    part('arm' + n, 'torso', [x, 103, -10], [box([-7, -24, -7], [14, 30, 14], HIDE, S, HIDE2, BIG), box([-8.5, 0, -8.5], [17, 9, 17], DARK, PAT.rock, HIDE), ...bolt(0.62, 0, 8, 0, 12, 5)], { rest: [0.35, 0, s * 0.14] }),
    part('fore' + n, 'arm' + n, [x, 81, -10], [box([-6, -22, -6], [12, 25, 12], HIDE, S, HIDE2, BIG), box([X(s, 5, 2), -18, -4], [2, 16, 8], DARK, PAT.rock, HIDE), box([-7, -29, -6.5], [14, 9, 13], HIDE2, S, HIDE, BIG),
      ...[-4.6, 0, 4.6].flatMap(q => [box([q - 1.5, -38, -5.5], [3, 10, 3.6], CLAW, PAT.rock, CLAW2), box([q - 0.9, -43, -6.6], [1.8, 6, 2.4], CLAW, PAT.rock, CLAW2)]), box([X(-s, 5, 3), -34, 2], [3, 9, 3], CLAW, PAT.rock, CLAW2)], { rest: [0.95, 0, 0] }),
  ];
}
function frill(s) { // a fan of skin on five crystal ribs, folded back along the neck until it charges
  const n = s < 0 ? 'L' : 'R', at = (x, w) => (s < 0 ? -x - w : x), out = [];
  for (const [i, [y, len, h]] of [[17, 21, 7], [10, 28, 8], [2, 32, 8.4], [-6, 29, 8.2], [-14, 21, 8]].entries()) {
    out.push(box([at(0, len), y - h / 2, -0.6], [len, h, 1.2], SKIN, PAT.leather, SKIN2));
    const rib = box([at(0, len + 3), y - 0.8, -1.1], [len + 3, 1.7, 2.2], CRY, PAT.ice, CRY2); WAVE.push({ b: rib, k: 0.93 + i * 0.01, c: rib.c }); out.push(rib);
  }
  return part('frill' + n, 'neck', [s * 11, 118, -6], out, { rest: [0, s * -1.32, 0] });
}
const back = (n, k, s, y, z, h, w, lean) => part(n, 'torso', [s * 9, y, z], bolt(k, 0, -4, 0, h, w), { rest: [lean, s * 0.34, s * -0.3] });
const parts = [
  part('hips', null, [0, 58, 6], [box([-18, -14, -14], [36, 30, 32], HIDE, S, HIDE2, BIG), box([-13, -13, -16], [26, 28, 4], BELLY, PAT.stripes, BELLY2, -7)]),
  part('torso', 'hips', [0, 70, 4], [
    box([-20, -4, -17], [40, 24, 34], HIDE, S, HIDE2, BIG), box([-23, 17, -21], [46, 25, 38], HIDE, S, HIDE2, BIG), box([-17, 38, -17], [34, 8, 30], HIDE, S, HIDE2, BIG),
    box([-15, -5, -19.5], [30, 23, 4], BELLY, PAT.stripes, BELLY2, -7), box([-17, 17, -23.6], [34, 23, 4], BELLY, PAT.stripes, BELLY2, -7),
    ...both(s => [box([X(s, 21, 5), 22, -16], [5, 17, 27], DARK, PAT.rock, HIDE), box([X(s, 19.4, 2), -2, -9], [2, 16, 18], HIDE2, S, HIDE, BIG)]),
  ], { rest: [-0.2, 0, 0] }),
  back('sp1L', 0.52, -1, 74, 21, 22, 8, 1.05), back('sp1R', 0.52, 1, 74, 21, 22, 8, 1.05), back('sp2L', 0.62, -1, 90, 20, 34, 11, 0.85), back('sp2R', 0.62, 1, 90, 20, 34, 11, 0.85), back('sp3L', 0.72, -1, 108, 14, 29, 10, 0.55), back('sp3R', 0.72, 1, 108, 14, 29, 10, 0.55),
  part('neck', 'torso', [0, 110, -6], [box([-13, -5, -13], [26, 24, 27], HIDE, S, HIDE2, BIG), box([-9, -5, -15], [18, 22, 4], BELLY, PAT.stripes, BELLY2, -6), ...bolt(0.82, -5, 14, 11, 17, 6), ...bolt(0.82, 5, 14, 11, 17, 6)], { rest: [-0.12, 0, 0] }),
  part('head', 'neck', [0, 125, -11], [
    box([-12.5, -5, -15], [25, 17, 27], HIDE, S, HIDE2, BIG), box([-13.5, -4, -6], [27, 9, 13], HIDE2, S, HIDE, BIG), box([-9, -4, -36], [18, 10, 23], HIDE, S, HIDE2, BIG), box([-6, 5, -34], [12, 4, 22], HIDE2, S, HIDE, BIG), box([-7.5, 3.4, -37], [15, 4, 6], HIDE2, S, HIDE, BIG),
    ...both(s => [box([X(s, 2.4, 3), 5, -37.8], [3, 1.6, 2], '#0a0812', PAT.flat), box([X(s, 11.9, 1), 3.4, -13.4], [1, 3.6, 6.4], EYE, PAT.glow), box([X(s, 12.1, 1), 3.2, -10.8], [1, 4, 1.1], '#0a0812', PAT.flat),
      box([X(s, 8.6, 5.4), 7, -17], [5.4, 4.4, 15], DARK, PAT.rock, HIDE), box([X(s, 6, 6), 3.2, -15.7], [5, 3.4, 1], EYE, PAT.glow),
      ...[-34, -29, -24, -19].map((z, i) => box([X(s, 7, 1.8), -8 + (i & 1) * 1.4, z], [1.8, 5 - (i & 1) * 1.2, 2.4], TOOTH, PAT.flat))]),
    box([-4.8, -7.4, -35.6], [2, 4, 1.8], TOOTH, PAT.flat), box([2.8, -7.4, -35.6], [2, 4, 1.8], TOOTH, PAT.flat), box([-8, -4.6, -34], [16, 1.4, 28], '#4a1238', PAT.flat),
  ], { rest: [0.34, 0, 0] }),
  part('crownL', 'head', [-8, 135, -6], bolt(1, 0, -1, 0, 22, 6.4), { rest: [1.0, -0.2, 0.34] }), part('crownR', 'head', [8, 135, -6], bolt(1, 0, -1, 0, 22, 6.4), { rest: [1.0, 0.2, -0.34] }), part('crownM', 'head', [0, 136, -16], bolt(0.97, 0, -1, 0, 15, 5), { rest: [0.8, 0, 0] }),
  part('jaw', 'head', [0, 121, -15], [box([-8.4, -6, -29], [16.8, 6, 31], HIDE, S, HIDE2, BIG), box([-10.5, -6, -6], [21, 8, 11], HIDE, S, HIDE2, BIG), box([-6, -7.4, -26], [12, 2, 26], BELLY, PAT.stripes, BELLY2, -5), box([-6.4, -0.6, -25], [12.8, 1.4, 25], '#7a1e58', PAT.flat),
    ...both(s => [-27, -21.6, -16.2, -10.8].map((z, i) => box([X(s, 6.4, 1.7), -0.6, z], [1.7, 4.4 - (i & 1) * 1.4, 2.2], TOOTH, PAT.flat))), box([-3.6, -0.6, -28.4], [1.8, 3.6, 1.6], TOOTH, PAT.flat), box([1.8, -0.6, -28.4], [1.8, 3.6, 1.6], TOOTH, PAT.flat)], { rest: [-0.03, 0, 0] }),
  part('throat', 'jaw', [0, 122, -18], [box([-5, 0, -10], [10, 5, 10], '#b98cff', PAT.glow)]),
  frill(-1), frill(1), ...arm(-1), ...arm(1), ...leg(-1), ...leg(1),
];
{
  let z = 22, from = 'hips', w = 30;
  for (let i = 1; i <= 7; i++) { // the tail: seven joints, ending in a fork of crystal
    const L = 23 - i * 0.8, k = 0.46 - i * 0.065, h = w * 0.86;
    parts.push(part('tail' + i, from, [0, 54, z], [box([-w / 2, -h / 2, -3], [w, h, L + 3], HIDE, S, HIDE2, BIG), box([-w * 0.34, -h / 2 - 1, -2], [w * 0.68, 2, L], BELLY, PAT.stripes, BELLY2, -6), ...(i < 7 ? [...bolt(k, -w * 0.2, h / 2 - 2, L * 0.28, 19 - i * 1.9, 7.6 - i * 0.7), ...bolt(k - 0.03, w * 0.2, h / 2 - 2, L * 0.74, 17 - i * 1.7, 7 - i * 0.66)] : [])], { rest: [[0.42, 0.14, 0.02, -0.2, -0.2, -0.12, -0.04][i - 1], 0, 0] }));
    from = 'tail' + i; z += L; w = Math.max(6, w - 4);
  }
  for (const s of [-1, 1]) parts.push(part('fork' + (s < 0 ? 'L' : 'R'), 'tail7', [s * 1.5, 54, z - 3], bolt(0, 0, -1, 0, 24, 5.4), { rest: [1.35, 0, s * -0.42] }));
}
export const STORMJAW = { anim: 'stormjaw', height: 146, parts, index: {} };
parts.forEach((p, i) => { STORMJAW.index[p.name] = i; });
for (const p of parts) p.pi = p.parent ? STORMJAW.index[p.parent] : -1;

const SCALE = 3;
MOBS.stormjaw = Object.assign({}, MOBS.cow, BOSS_BASE, {
  id: 'stormjaw', name: 'Stormjaw, the Thunder King', hp: 2200, speed: 4, runSpeed: 5, size: [10, 25], model: STORMJAW, scale: SCALE, giant: true, barRange: 170, bleed: 'storm', fireImmune: true,
  drops: [['storm_heart', 1, 1], ['diamond', 10, 16], ['emerald', 16, 24], ['gold_ingot', 16, 24], ['rocket', 8, 12], ['rifle_rounds', 48, 64]],
  sounds: { hurt: null, death: null }, wake: 60, xp: 600, title: 'Stormjaw', subtitle: 'The Thunder King has woken',
  kaiju: { roar: 'storm_roar', call: 'storm_call', hurt: 'storm_hurt', tall: 25, wide: 8, stride: 3, gait: 0.3, foot: 7, rageSpeed: 5.4, sink: 31, light: [0.72, 0.5, 1],
    rage: 'Stormjaw is enraged!', leave: 'Stormjaw walks off into the storm.', busy: 'A giant already walks the land!', where: 'Beat the drum under open sky.', omen: 'The sky turns black…', horn: 'thunder_drum' },
});

function set(m, P, name, rx = 0, ry = 0, rz = 0, tx = 0, ty = 0, tz = 0) {
  const i = m.model.index[name]; if (i === undefined) return;
  const p = P[i]; p[0] += rx; p[1] += ry; p[2] += rz; p[3] += tx; p[4] += ty; p[5] += tz;
}
// angles here follow the matrices: +x leans the top back and swings a hanging limb forward
ANIMS.stormjaw = (m, P, t) => {
  const a = m.walkPhase * 0.3, w = m.walkAmt, sn = Math.sin(a), breath = Math.sin(t * 0.9);
  const bite = m.slamPose || 0, rear = m.rearing || 0, jaw = m.jawOpen || 0, brace = m.brace || 0, dt = Math.min(0.1, Math.max(0, t - (m._at ?? t))); m._at = t;
  const open = m._frill = (m._frill || 0) + (Math.max(m.charge || 0, m.beam ? 1 : 0, jaw > 0.7 ? jaw * 0.85 : 0) - (m._frill || 0)) * Math.min(1, dt * 7);
  const lunge = Math.max(0, bite), wind = Math.max(0, -bite);
  const bob = Math.abs(Math.cos(a)) * 3 * w - lunge * 15 - brace * 3;
  for (const n of ['hips', 'legL', 'legR']) set(m, P, n, 0, 0, 0, 0, n === 'hips' ? bob : 0, 0);
  for (const [n, ph] of [['L', 0], ['R', Math.PI]]) {
    const s = Math.sin(a + ph), up = Math.max(0, Math.cos(a + ph)) * w, lift = n === 'R' ? rear * 0.9 : 0;
    set(m, P, 'leg' + n, s * 0.42 * w + lunge * 0.42 + lift * 0.9 - (n === 'L' ? rear * 0.05 : 0), 0, 0, 0, up * 5 + lift * 5);
    set(m, P, 'shin' + n, -up * 0.6 - lunge * 0.62 - lift * 0.9); set(m, P, 'foot' + n, -s * 0.24 * w + up * 0.3 + lunge * 0.2 + lift * 0.1);
  }
  set(m, P, 'hips', -lunge * 0.42 + rear * 0.12, sn * 0.05 * w, sn * 0.03 * w);
  set(m, P, 'torso', breath * 0.012 - lunge * 0.72 + wind * 0.32 + rear * 0.16 + brace * 0.1, -sn * 0.09 * w, -sn * 0.03 * w);
  set(m, P, 'neck', breath * 0.015 - lunge * 0.2 + wind * 0.2 + rear * 0.12 - brace * 0.16, (m.headYaw || 0) * 0.3);
  set(m, P, 'head', -(m.headPitch || 0) * 0.35 + lunge * 0.5 - brace * 0.12 + rear * 0.18 + Math.sin(t * 0.8) * 0.02, (m.headYaw || 0) * 0.4);
  set(m, P, 'jaw', -jaw * 0.62 - Math.max(0, Math.sin(t * 0.7)) * 0.05);
  set(m, P, 'frillL', 0, -open * 1.24 + breath * 0.02, 0); set(m, P, 'frillR', 0, open * 1.24 - breath * 0.02, 0);
  for (const [n, k] of [['L', -1], ['R', 1]]) {
    set(m, P, 'arm' + n, Math.sin(t * 0.8 + k) * 0.05 - sn * 0.2 * w * k + rear * 0.5 + lunge * 0.5 - brace * 0.45, 0, k * (rear * 0.35 + brace * 0.3 + open * 0.12));
    set(m, P, 'fore' + n, Math.sin(t * 1.1 + k * 2) * 0.06 + rear * 0.3 - brace * 0.3);
  }
  const spin = m.spin || 0, lash = spin > 0.02 && spin < 6.2 ? 1 : 0; m._lash = (m._lash || 0) + (lash - (m._lash || 0)) * Math.min(1, dt * 6);
  for (let i = 1; i <= 7; i++) set(m, P, 'tail' + i, breath * 0.012 + rear * 0.03 + lunge * 0.05 - m._lash * [0.2, 0.05, 0, -0.02, -0.02, 0, 0][i - 1], Math.sin(t * 0.8 - i * 0.55) * (0.05 + i * 0.012) + sn * 0.06 * w - m._lash * 0.13);
};

// ------------------------------------------------------------------ behaviour
class Stormjaw extends Kaiju {
  constructor(game, kind, x, y, z, opts) {
    super(game, kind, x, y, z, opts);
    this.spin = 0; this.gulp = 0;
    const w = game.weather; if (w && !w.locked && w.state !== 'storm') { w.set('storm', 900); this.brought = true; } // the storm walks with it
  }
  gone() { const w = this.game.weather; if (this.brought && w && !w.locked && w.state === 'storm') w.set('cloudy', 160); this.brought = false; }
  endPoses() { super.endPoses(); this.spin = 0; }
  preferDist() { return 13; }
  mouth() {
    if (this._m && this.age - this._mAt < 0.5) return this._m;
    const [fx, fz] = this.forward(); return [this.x + fx * 9.5, this.y + 23, this.z + fz * 9.5];
  }
  // the glow in its throat can only be hit while it gathers a charge
  weakPoint() { if (!(this.charge > 0.05) || this.beam || this.deathT >= 0 || this.riseT > 0 || this.leaveT > 0) return null; const l = this.mouth(); return { x: l[0], y: l[1], z: l[2], r: 2.3 }; }
  weakHit(dmg) {
    const g = this.game, l = this.mouth();
    if (!(this.charge > 0.05) || this.beam) return;
    g.particles.sparkle(l[0], l[1], l[2], [0.8, 0.6, 1], 6);
    this.gulp += dmg;
    if (this.gulp < 70 || this.stunT > 0) return;
    this.gulp = 0; this.act = null; this.endPoses(); this.stunT = 6;
    g.explode(l[0], l[1], l[2], 4, { breakBlocks: false, source: this, owner: null });
    strikeAt(g, l[0], l[1], l[2]);
    super.hurt(160, { type: 'explosion' });
    g.audio.play('storm_hurt', this, 0.9); g.ui.subtitle('', 'The blast goes off in its own mouth!', 2.4);
    g.camShake = Math.max(g.camShake || 0, 0.6);
  }
  aura(dt) {
    const P = this.game.particles;
    if (Math.random() < dt * (this.enraged ? 16 : 7)) { const a = rnd(0, 6.283), r = rnd(3, 6); P.add({ x: this.x + Math.cos(a) * r, y: this.y + rnd(6, 24), z: this.z + Math.sin(a) * r, vx: rnd(-5, 5), vy: rnd(-3, 5), vz: rnd(-5, 5), size: rnd(0.06, 0.16), r: 0.8, g: 0.65, b: 1, a: 1, a0: 1, fade: true, layer: -2, life: rnd(0.15, 0.4), emis: 6, add: true }); }
  }

  attacks() {
    const g = this.game, p = g.player, P = g.particles;
    const ground = (x, z) => this.solidTop(x, z, p.y) ?? p.y;
    // a bolt from the clouds onto a marked circle
    const smite = (b, x, z, wait) => { const y = ground(x, z); warn(g, x, y, z, 3.2, wait, [0.75, 0.55, 1], () => { if (b.dead || b.deathT >= 0) return; aoe(g, x, y, z, 3.4, 9, b, { up: 7, knock: 6, fire: true }); b.crater(x, y - 0.5, z, 1); }, { bolt: 1 }); };
    return [
      { name: 'bite', w: 6, dur: 2.3, cd: 1.1, when: (b, d) => d < 21,
        start: (b) => {
          const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz) || 1, r = clamp(d, 9, 15);
          b.biteAt = [b.x + dx / d * r, 0, b.z + dz / d * r]; b.biteAt[1] = b.solidTop(b.biteAt[0], b.biteAt[2], b.y) ?? b.y;
          warn(g, b.biteAt[0], b.biteAt[1], b.biteAt[2], 5, 1.15, [1, 0.45, 0.6]); g.audio.play('storm_call', b, 1.15);
        },
        tick: (b, dt, t) => {
          if (t < 0.9) b.faceTarget(dt, 2.4);
          b.slamPose = t < 0.9 ? -Math.min(1, t * 1.5) : t < 1.2 ? -1 + (t - 0.9) / 0.3 * 2 : t < 1.5 ? 1 : Math.max(0, 1 - (t - 1.5) * 1.5);
          b.jawOpen = t < 1.15 ? Math.min(1, t * 1.6) : Math.max(0, 1 - (t - 1.15) * 9);
          if (t >= 1.17 && !b._hit) {
            b._hit = true; const [x, y, z] = b.biteAt;
            aoe(g, x, y, z, 5, 14, b, { up: 10, knock: 10 }); b.crater(x, y - 0.5, z, 2); b.crush(x, z, 4);
            g.audio.play('kaiju_slam', { x, y, z }); g.camShake = Math.max(g.camShake || 0, 0.6 * Math.max(0.2, 1 - Math.hypot(p.x - x, p.z - z) / 50));
            for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; P.add({ x, y: y + 0.3, z, vx: Math.cos(a) * 11, vy: rnd(0.5, 4), vz: Math.sin(a) * 11, size: 0.6, size0: 0.6, grow: 2, r: 0.68, g: 0.62, b: 0.54, a: 0.6, a0: 0.6, fade: true, layer: -1, life: 1, drag: 3, light: 0.9 }); }
          }
        },
        end: (b) => { b._hit = false; b.slamPose = 0; b.jawOpen = 0; } },
      { name: 'tail', w: 5, dur: 2.6, cd: 1.2, when: (b, d) => d > 6 && d < 27,
        start: (b) => { b.swept = new Set(); g.audio.play('storm_call', b, 0.8); warn(g, b.x, b.y, b.z, 25, 1, [1, 0.6, 0.45]); },
        tick: (b, dt, t) => {
          if (t < 1) { b.brace = t; return; }
          b.brace = Math.max(0, 1 - (t - 1) * 2);
          const k = clamp((t - 1) / 1.15, 0, 1); b.spin = k * k * (3 - 2 * k) * Math.PI * 2;
          if (!b._hit) { b._hit = true; g.audio.play('swing', b, 0.35); g.audio.play('kaiju_wave', b, 1.3); }
          if (k <= 0.04 || k >= 0.97) { if (k >= 1) b.spin = 0; return; }
          // the tail points backwards from where it faces; hit whoever it passes
          const at = b.yaw + b.spin + Math.PI, dx = -Math.sin(at), dz = -Math.cos(at);
          const hit = (q) => {
            if (b.swept.has(q)) return;
            const x = q.x - b.x, z = q.z - b.z, along = x * dx + z * dz, off = Math.abs(x * dz - z * dx);
            if (along < 5 || along > 26 || off > 4.5 || q.y > b.y + 6.5 || q.y < b.y - 4) return;
            b.swept.add(q); return true;
          };
          const smack = (q) => { if (hit(q) && q.damage(12, 'mob', false, b)) { q.knockX = dz * 6 + dx * 13; q.knockZ = -dx * 6 + dz * 13; q.vy = Math.max(q.vy, 10); } };
          if (g.net) g.net.eachPlayer(smack); else smack(p);
          for (const e of g.entities.list) if (e !== b && e.type === 'mob' && !e.isBoss && !e.dead && e.hurt && hit(e)) e.hurt(14, { entity: b, dir: [dx, 0, dz] });
          b.sweepT = (b.sweepT || 0) - dt;
          if (b.sweepT <= 0) { b.sweepT = 0.09; for (const r of [11, 17, 23]) b.crush(b.x + dx * r, b.z + dz * r, 3, 90); g.camShake = Math.max(g.camShake || 0, 0.25); }
          for (let i = 0; i < 5; i++) { const r = rnd(9, 25); P.add({ x: b.x + dx * r, y: b.y + 0.4, z: b.z + dz * r, vx: dz * 5, vy: rnd(1, 4), vz: -dx * 5, size: 0.55, size0: 0.55, grow: 2, r: 0.66, g: 0.62, b: 0.56, a: 0.55, a0: 0.55, fade: true, layer: -1, life: 1, drag: 2.5, light: 0.9 }); }
        },
        end: (b) => { b._hit = false; b.spin = 0; b.brace = 0; } },
      { name: 'thunder breath', w: 6, dur: 6.4, cd: 2, when: (b, d) => d > 11 && d < 85,
        start: (b) => { b.gulp = 0; g.audio.play('storm_charge', b); if (!b._told) { b._told = true; g.ui.subtitle('', 'Its throat is glowing. Shoot it now!', 2.4); } },
        tick: (b, dt, t) => {
          const l = b.mouth();
          if (t < 2.7) {
            b.faceTarget(dt, 2.2); b.charge = Math.min(1, t / 2.5); b.brace = -0.6 * Math.min(1, t); b.jawOpen = 0.25 + 0.4 * b.charge;
            for (let i = 0; i < 3; i++) { const a = rnd(0, 6.283), e = rnd(-1, 1), r = rnd(3, 6), c = Math.sqrt(1 - e * e); P.add({ x: l[0] + Math.cos(a) * c * r, y: l[1] + e * r, z: l[2] + Math.sin(a) * c * r, vx: -Math.cos(a) * c * r * 2.4, vy: -e * r * 2.4, vz: -Math.sin(a) * c * r * 2.4, size: 0.16, r: 0.8, g: 0.6, b: 1, a: 1, a0: 1, fade: true, layer: -2, life: 0.4, emis: 5, add: true, drag: 0 }); }
            return;
          }
          if (t < 6) {
            if (!b.beam) { const [fx, fz] = b.forward(); b.beam = { x: b.x + fx * 17, y: b.y, z: b.z + fz * 17, hx: 0, hy: 0, hz: 0, tick: 0, burn: 0 }; g.audio.play('storm_beam', b); g.camShake = 0.55; }
            b.charge = 1; b.brace = 1; b.jawOpen = 1;
            b.sweepBeam(dt, l, { speed: b.enraged ? 8.4 : 6.8, dmg: 6, r: 1.7, col: [0.75, 0.6, 1] });
            g.camShake = Math.max(g.camShake || 0, 0.14);
          } else if (b.beam) {
            const m = b.beam; b.beam = null; b.charge = 0; b.jawOpen = 0.2;
            if (m.hx) g.explode(m.hx, m.hy, m.hz, 3.2, { source: b, owner: null });
          }
          if (t >= 6) b.brace = Math.max(0, 1 - (t - 6) * 2.5);
        },
        end: (b) => { b.beam = null; b.charge = 0; b.brace = 0; b.jawOpen = 0; } },
      { name: 'lightning', w: 5, dur: 3.2, cd: 1.5, when: (b, d) => d > 7 && d < 95,
        start: (b) => { b.shots = 0; g.audio.play('storm_roar', b, 1.2); },
        tick: (b, dt, t) => {
          b.rearing = t < 0.6 ? t : Math.max(0, 0.6 - Math.max(0, t - 2.4)); b.jawOpen = b.rearing * 1.6;
          const want = Math.min(b.enraged ? 10 : 6, Math.floor(Math.max(0, t - 0.5) * (b.enraged ? 6 : 4)));
          while (b.shots < want) { const lead = b.shots % 3 ? 10 : 0; smite(b, p.x + p.vx * 0.8 + rnd(-lead, lead), p.z + p.vz * 0.8 + rnd(-lead, lead), 1.25); b.shots++; }
        },
        end: (b) => { b.rearing = 0; b.jawOpen = 0; } },
      { name: 'overload', w: 4, dur: 3.4, cd: 2.2, when: (b, d) => b.enraged && d < 50,
        start: (b) => { g.audio.play('storm_charge', b, 1.35); warn(g, b.x, b.y, b.z, 11, 1.9, [0.8, 0.6, 1]); },
        tick: (b, dt, t) => {
          b.rearing = Math.min(0.5, t * 0.4); b.jawOpen = Math.min(0.6, t * 0.4); b._pulse = Math.min(1, t / 1.8);
          if (t >= 1.95 && !b._hit) {
            b._hit = true; b._pulse = 0;
            aoe(g, b.x, b.y, b.z, 11, 12, b, { up: 11, knock: 13 }); g.audio.play('kaiju_slam', b); g.audio.play('storm_zap', b, 0.6); g.camShake = 0.8;
            ring(g, b, b.x, b.y, b.z, 9, 48, 2.4, 9, [0.75, 0.55, 1], { emis: 3 });
            for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + rnd(0, 0.6); smite(b, b.x + Math.cos(a) * 16, b.z + Math.sin(a) * 16, 0.5 + i * 0.12); }
          }
          if (t > 2.4) { b.rearing = Math.max(0, 0.5 - (t - 2.4)); b.jawOpen = b.rearing; }
        },
        end: (b) => { b._hit = false; b._pulse = 0; b.rearing = 0; b.jawOpen = 0; } },
      this.stomp(10),
    ];
  }

  // ---------------------------------------------------------------- render
  render(er, F) {
    const c = this.deathT >= 0 ? 0 : this.charge || 0, t = this.age, dark = this.stunT > 0 || this.deathT > 1, rage = this.enraged ? 1 : 0;
    // light runs up the crystals from tail to crown; between attacks only a flicker travels along them
    for (const q of WAVE) {
      const run = (t * (0.35 + rage * 0.5) - q.k * 0.9) % 1, near = run < 0 ? run + 1 : run;
      const lit = dark ? 0 : this.beam ? 0.85 + 0.15 * Math.sin(t * 50 + q.k * 20) : Math.max(clamp((c * 1.25 - q.k) * 6, 0, 1), near < 0.1 + rage * 0.1 ? 0.55 : 0, (this._pulse || 0) * (0.6 + 0.4 * Math.sin(t * 30)));
      q.b.p = lit > 0.3 ? PAT.glow : PAT.ice;
      q.b.c = lit > 0.3 ? [0.5 + lit * 0.42, 0.25 + lit * 0.6, 1] : dark ? [q.c[0] * 0.5, q.c[1] * 0.5, q.c[2] * 0.5] : q.c;
    }
    const thr = this.model.parts[this.model.index.throat].boxes[0], s0 = thr.s, o0 = thr.o, g = Math.max(c, this.beam ? 1 : 0);
    thr.s = g > 0.02 ? [4 + 8 * g, 2 + 4 * g, 6 + 8 * g] : [0.01, 0.01, 0.01]; thr.o = [-thr.s[0] / 2, 0, -thr.s[2]]; // swells as it charges
    const yaw = this.yaw, sp = this.spin || 0; let d = sp - (this._spin || 0); if (d < -3) d += Math.PI * 2; // (guests get the angle in steps, so ease between them)
    const dt = Math.min(0.1, Math.max(0, t - (this._spAt || t))); this._spAt = t;
    this._spin = sp === 0 && Math.abs(d) < 0.05 ? 0 : ((this._spin || 0) + d * Math.min(1, dt * 22)) % (Math.PI * 2);
    this.yaw = yaw + this._spin;
    this.drawBody(er, F);
    this.yaw = yaw; thr.s = s0; thr.o = o0;
    for (const q of WAVE) { q.b.p = PAT.ice; q.b.c = q.c; }
    const M = this._mats[this.model.index.head], v = [0, 119, -46];
    this._m = [0, 1, 2].map(i => M[i] * v[0] + M[4 + i] * v[1] + M[8 + i] * v[2] + M[12 + i] + F.camPos[i]); this._mAt = this.age;
    this.drawBeam(er, F, this._m, [0.95, 0.9, 1], [0.6, 0.35, 1], 1.7);
  }
}
MOB_CLASSES.stormjaw = Stormjaw;
