// Behaviour and animation for the creatures in wildModels.js. Their numbers live in defs.js like everyone else's.
import { Mob, MOB_CLASSES } from './mobs.js';
import { ANIMS, set } from './anim.js';
import { PEOPLE, crewModel } from './wildModels.js';
import { IS_LIQUID } from '../world/blocks.js';

// ---------------------------------------------------------------- animation
ANIMS.elephant = (m, P, t) => {
  ANIMS.beast(m, P, t);
  const id = m.mid || 0, a = m.attackAnim || 0, wu = m.windAnim || 0, up = Math.max(a, wu) + Math.pow(Math.max(0, Math.sin(t * 0.21 + id)), 18) * 0.8;
  const flap = Math.sin(t * (m._alert > 0.3 ? 5 : 1.5) + id) * 0.22 + 0.15 + (m._alert || 0) * 0.5;
  set(m, P, 'earL', 0, flap); set(m, P, 'earR', 0, -flap);
  const sw = Math.sin(t * 0.9 + id) * 0.12, g = m.grazeT > 0 ? 0.35 : 0;
  set(m, P, 'trunk', -up * 0.9 - g, sw); set(m, P, 'trunk2', -up * 0.8 + 0.12 + Math.sin(t * 1.1 + id) * 0.08, sw); set(m, P, 'trunk3', -up * 0.7 - 0.25 + g * 2 + Math.sin(t * 1.4 + id) * 0.14, sw);
};
ANIMS.crab = (m, P, t) => {
  for (let i = 0; i < 3; i++) for (const [n, s] of [['L', -1], ['R', 1]]) {
    const ph = m.walkPhase * 2.4 + i * 2.1 + (s > 0 ? Math.PI : 0);
    set(m, P, 'leg' + n + i, 0, (i - 1) * -0.22 * s, s * (0.12 + Math.max(0, Math.sin(ph)) * 0.35 * m.walkAmt));
  }
  const up = Math.max(m.attackAnim || 0, m.windAnim || 0, m.angryT > 0 ? 0.5 : 0), snip = Math.pow(Math.max(0, Math.sin(t * 2.3 + (m.mid || 0))), 6) * 0.5 + up * Math.abs(Math.sin(t * 14)) * 0.6;
  for (const [n, s] of [['L', -1], ['R', 1]]) { set(m, P, 'claw' + n, -0.25 - up * 0.7 + Math.sin(t * 1.7 + s) * 0.06, -s * (0.35 - up * 0.2)); set(m, P, 'nip' + n, 0, s * snip); }
  set(m, P, 'body', 0, 0, Math.sin(m.walkPhase * 2.4) * 0.05 * m.walkAmt, 0, Math.sin(t * 2) * 0.12);
};
ANIMS.turtle = (m, P, t) => {
  const swim = m.liquid && m.liquid.inWater, s = Math.sin(swim ? t * 3 : m.walkPhase * 0.9) * (swim ? 1 : m.walkAmt);
  for (const [n, k] of [['L', -1], ['R', 1]]) {
    set(m, P, 'legF' + n, 0, -k * (0.25 + s * (swim ? 0.15 : 0.45)), -k * (swim ? s * 0.6 : 0.12)); set(m, P, 'legB' + n, 0, -k * (-0.5 - s * 0.3), -k * 0.1);
  }
  set(m, P, 'head', (m.sleeping ? 0.3 : m.headPitch * 0.5) + Math.sin(t * 0.8 + (m.mid || 0)) * 0.06, m.headYaw * 0.6, 0, 0, 0, m.sleeping ? 3.4 : 0);
  set(m, P, 'body', swim ? Math.sin(t * 3) * 0.05 : 0, 0, swim ? 0 : s * 0.05);
};
ANIMS.shark = (m, P, t) => {
  const spd = Math.min(1.4, Math.hypot(m.vx, m.vz) / 4), w = Math.sin(t * (2.4 + spd * 4) + (m.mid || 0)), a = Math.max(m.windAnim || 0, m.attackAnim || 0);
  set(m, P, 'body', m.flop ? 0 : -(m.vy || 0) * 0.04, w * 0.06, m.flop ? 1.4 : 0); set(m, P, 'head', -a * 0.22, -w * 0.1); set(m, P, 'jaw', 0.08 + a * 0.75);
  set(m, P, 'tail', 0, w * 0.32); set(m, P, 'tail2', 0, Math.sin(t * (2.4 + spd * 4) + (m.mid || 0) - 0.8) * 0.5);
  set(m, P, 'finL', 0, 0, Math.sin(t * 1.1) * 0.08); set(m, P, 'finR', 0, 0, -Math.sin(t * 1.1) * 0.08);
};
ANIMS.flutter = (m, P, t) => {
  const f = Math.sin(t * 13 + (m.mid || 0)) * 0.95 + 0.25;
  set(m, P, 'wingR', 0, 0, f); set(m, P, 'wingL', 0, 0, -f); set(m, P, 'body', -0.12, 0, 0, 0, -Math.sin(t * 13 + (m.mid || 0)) * 0.5);
};
ANIMS.archer = (m, P, t) => {
  ANIMS.biped(m, P, t);
  if (m.aiming) set(m, P, 'body', 0, 0.18 + (m.attackAnim || 0) * 0.12);
};
ANIMS.raider = (m, P, t) => {
  ANIMS.person(m, P, t);
  if (m.aiming) { set(m, P, 'armR', -1.35, 0.1); set(m, P, 'armL', -1.25, -0.45); set(m, P, 'foreL', -0.3 - (m.attackAnim || 0) * 0.5); set(m, P, 'foreR', 0.25); }
  else if (m.target) { set(m, P, 'armR', -0.75); set(m, P, 'foreR', -0.35); }
};

// ---------------------------------------------------------------- crews: pirates and bandits come in several looks
class Raider extends Mob {
  pickVariant() { return Math.floor(Math.random() * PEOPLE[this.kind].length); }
  setModel() { this.model = crewModel(this.kind, this.variant); }
}
MOB_CLASSES.pirate = MOB_CLASSES.bandit = Raider;

// ---------------------------------------------------------------- crabs walk sideways
class Crab extends Mob {
  render(er, F) {
    const y = this.bodyYaw, z = this.yaw, k = Math.PI / 2 * Math.min(1, this.walkAmt * 1.6) * (this.target ? 0.5 : 1);
    this.bodyYaw = y + k; this.yaw = z + k; super.render(er, F); this.bodyYaw = y; this.yaw = z;
  }
}
MOB_CLASSES.crab = Crab;

// ---------------------------------------------------------------- butterflies by day, glowmoths by night: they potter about flowers
class Flutterer extends Mob {
  brainBat(dt) {
    const g = this.game;
    this.stateT -= dt;
    if (this.stateT <= 0 || !this.goal) {
      this.stateT = 0.8 + Math.random() * 1.8;
      const gy = g.surfaceAt(this.x, this.z);
      this.goal = [this.x + (Math.random() - 0.5) * 7, this.z + (Math.random() - 0.5) * 7, gy + 0.8 + Math.random() * 2.4];
      if (!this.persistent && (this.kind === 'butterfly') !== !!g.isDay && Math.random() < 0.3) this.dead = true; // the other shift takes over
    }
    const dx = this.goal[0] - this.x, dz = this.goal[1] - this.z, l = Math.hypot(dx, dz) || 1;
    this.mx = dx / l; this.mz = dz / l; this.wantSpeed = this.def.speed;
    this.vy += ((this.goal[2] - this.y) * 2.5 + Math.sin(this.age * 5 + this.mid) * 3) * dt;
  }
}
MOB_CLASSES.butterfly = MOB_CLASSES.glowmoth = Flutterer;

// ---------------------------------------------------------------- sharks circle in deep water and go for swimmers
class Shark extends Mob {
  brainHostile(dt) {
    const g = this.game, p = g.player;
    if (!this.liquid.inWater) return;
    this.seeT -= dt;
    if (this.seeT <= 0) {
      this.seeT = 0.5;
      const swims = (e) => e && !e.dead && !(e.deathT >= 0) && !e.creative && IS_LIQUID[g.world.getBlock(Math.floor(e.x), Math.floor(e.y + 0.4), Math.floor(e.z))] === 1 && this.distTo(e.x, e.y, e.z) < 26;
      if (!swims(this.target)) this.target = null;
      if (!this.target && g.difficulty !== 'peaceful') { if (g.net && g.net.eachPlayer) g.net.eachPlayer(q => { if (!this.target && swims(q)) this.target = q; }); else if (swims(p)) this.target = p; }
    }
    const t = this.target;
    if (!t) { this.windT = 0; this.windAnim = 0; this.brainFish(dt); this.wantSpeed *= 0.6; return; }
    const dx = t.x - this.x, dy = t.y + 0.5 - (this.y + this.h * 0.4), dz = t.z - this.z, flat = Math.hypot(dx, dz) || 1, d = Math.hypot(flat, dy);
    // rush, bite, then swing past and come round again
    if (this.passT > 0) { this.passT -= dt; const a = this.passA; this.mx = Math.sin(a); this.mz = Math.cos(a); this.wantSpeed = this.def.runSpeed; this.passA += dt * 0.9; }
    else {
      this.mx = dx / flat; this.mz = dz / flat; this.wantSpeed = d < 9 ? this.def.runSpeed : this.def.speed * 1.4;
      this.windAnim = d < 4 ? Math.min(1, (this.windAnim || 0) + dt * 4) : 0;
      if (d < 2.3 && this.attackCD <= 0) {
        this.attackCD = this.def.attack.cd; this.attackAnim = 1; this.windAnim = 0; this.passT = 1.6; this.passA = Math.atan2(this.mx, this.mz) + (Math.random() - 0.5) * 0.8;
        g.audio.mob('growl', this, 1.3);
        if (t.damage) { if (t.damage(this.def.attack.dmg, 'mob', false, this)) { t.knockX = dx / flat * 5; t.knockZ = dz / flat * 5; } } else if (t.hurt) t.hurt(this.def.attack.dmg, { entity: this, type: 'mob' });
      }
    }
    const up = IS_LIQUID[g.world.getBlock(Math.floor(this.x), Math.floor(this.y + 1.3), Math.floor(this.z))] === 1;
    this.vy += (up || dy < 0 ? dy * 3 : -1) * dt;
  }
}
MOB_CLASSES.shark = Shark;
