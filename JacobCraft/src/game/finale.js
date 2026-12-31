// The end of the story, from Jacob's first version of the game: the Worldheart Keystone wakes the old altar, five lights answer,
// the credits roll, and a dragon egg is left behind that really hatches.
import { Entity } from './entities.js';
import { B, BLOCKS } from '../world/blocks.js';
import { I } from './items.js';
import { createMob } from '../mobs/mobs.js';
import { PAT } from '../mobs/models.js';
import { mat4 } from '../core/math.js';
import { BLESSINGS } from './milestones.js';
import { ENDING, GOALS } from './story.js';

export const BEASTS = [
  { kind: 'woolly_mammoth', name: 'Woolly Mammoth', col: [0.95, 0.88, 0.74] },
  { kind: 'forest_warden', name: 'Forest Warden', col: [0.36, 0.86, 0.44] },
  { kind: 'desert_titan', name: 'Desert Titan', col: [1, 0.72, 0.26] },
  { kind: 'frost_wyrm', name: 'Frost Wyrm', col: [0.56, 0.84, 1] },
  { kind: 'volcanic_behemoth', name: 'Volcanic Behemoth', col: [1, 0.42, 0.16] },
];

// ---------------------------------------------------------------- the egg: it only warms up while somebody keeps it company
export class DragonEgg extends Entity {
  constructor(game, x, y, z, hatch = 60) {
    super(game, x, y, z);
    this.type = 'dragon_egg'; this.persistent = true; this.hw = 0.3; this.h = 0.8; this.hatch = hatch;
  }
  update(dt) {
    const g = this.game;
    this.age += dt;
    const near = g.net && g.net.nearDist ? g.net.nearDist(this.x, null, this.z) : Math.hypot(g.player.x - this.x, g.player.z - this.z);
    if (near < 24) this.hatch -= dt;
    this.twinkle(dt);
    if (this.hatch > 0) return;
    this.dead = true;
    const d = createMob(g, 'dragon', this.x, this.y + 0.1, this.z, { baby: true, tamed: true, persistent: true, data: { tamed: true, trust: 6, roost: [this.x, this.y, this.z], flying: false } });
    d.tamed = true; d.owner = 'player'; d.trust = 6; d.growT = 480; d.flying = false; d.grow(0);
    g.entities.add(d);
    this.pop(); g.onHatched && g.onHatched();
    if (g.net && g.net.near) g.net.near(['hatched', this.x, this.y, this.z], this.x, this.y, this.z, 40);
  }
  pop() { popEgg(this.game, this.x, this.y, this.z); }
  twinkle(dt) {
    const g = this.game;
    if (Math.random() < dt * (this.hatch < 10 ? 10 : 2)) g.particles.sparkle(this.x + (Math.random() - 0.5) * 0.6, this.y + 0.4 + Math.random() * 0.5, this.z + (Math.random() - 0.5) * 0.6, [0.8, 0.5, 1], 1);
    if (this.hatch < 10 && Math.random() < dt * 1.5) g.audio.blockSound(B.bone_block, 'hit', this.x, this.y, this.z);
  }
  render(er, F) {
    const cam = F.camPos, k = this.hatch < 10 ? (10 - this.hatch) / 10 : 0;
    const wob = Math.sin(this.age * (6 + k * 18)) * (0.03 + k * 0.18) * (Math.sin(this.age * 1.3) > 0 || k > 0 ? 1 : 0.2);
    const l = this.game.world.getLight(Math.floor(this.x), Math.floor(this.y + 0.5), Math.floor(this.z)), light = [(l >> 4) / 15, (l & 15) / 15, 0, 0.25];
    for (const [w, y0, h] of [[6, 0, 3], [8, 3, 4], [7, 7, 3], [5, 10, 2], [3, 12, 1]]) {
      const M = mat4.create();
      mat4.translate(M, M, this.x - cam[0], this.y - cam[1], this.z - cam[2]);
      mat4.rotateZ(M, M, wob); mat4.rotateX(M, M, wob * 0.6);
      mat4.scale(M, M, 1 / 16, 1 / 16, 1 / 16); mat4.translate(M, M, -w / 2, y0, -w / 2); mat4.scale(M, M, w, h, w);
      er.pushBox(M, [0.42, 0.16, 0.6], PAT.spots, [0.85, 0.6, 1], 0.5, w, h, w, 11, light);
    }
  }
  serialize() { return { t: 'dragon_egg', x: this.x, y: this.y, z: this.z, hatch: Math.max(0, Math.round(this.hatch)) }; }
}
export function popEgg(g, x, y, z) {
  g.particles.poof(x, y + 0.5, z, 24);
  for (let i = 0; i < 30; i++) g.particles.sparkle(x, y + Math.random() * 1.5, z, [1, 0.8, 0.4], 1);
  g.audio.play('legendary');
  g.ui.toast('A dragon has hatched!', 'It grows up in a few minutes. Dragonfruit Treats make it happy.');
}

// ---------------------------------------------------------------- five beams and one pillar of light
class Ritual extends Entity {
  constructor(game, x, y, z, onDone) { super(game, x + 0.5, y + 1, z + 0.5); this.type = 'ritual'; this.t = 0; this.onDone = onDone; this.fired = new Set(); }
  pts() { return BEASTS.map((b, i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return [this.x + Math.cos(a) * 3.2, this.z + Math.sin(a) * 3.2, b.col]; }); }
  update(dt) {
    const g = this.game, A = g.audio, pts = this.pts(), t = this.t += dt;
    const tone = (o) => { if (A.ctx) A.tone(Object.assign({ dest: A.mus, verb: true }, o)); };
    BEASTS.forEach((b, i) => {
      if (t < 0.8 + i * 1.1 || this.fired.has(i)) return;
      this.fired.add(i);
      const [px, pz, c] = pts[i];
      tone({ f: [220, 261.6, 329.6, 392, 523.3][i], dur: 3.5, gain: 0.12, wave: 'triangle', attack: 0.05 });
      for (let k = 0; k < 24; k++) g.particles.sparkle(px, this.y + Math.random() * 3, pz, c, 1);
      g.ui.actionText(BLESSINGS[b.kind].name, 1.2);
    });
    if (t > 1 && t < 8.5) for (const [px, pz, c] of pts) if (Math.random() < dt * 14) {
      g.particles.add({ x: px, y: this.y + 0.5 + Math.random() * 2, z: pz, vx: (this.x - px) * 0.6, vy: 1.2 + Math.random(), vz: (this.z - pz) * 0.6, size: 0.09, r: c[0], g: c[1], b: c[2], a: 1, a0: 1, fade: true, layer: -2, life: 1.4, emis: 4, add: true });
    }
    if (t >= 7 && !this.fired.has('pillar')) { this.fired.add('pillar'); for (const f of [130.8, 196, 261.6, 392]) tone({ f, dur: 6, gain: 0.1, attack: 0.4 }); A.play('legendary'); }
    if (t >= 8.6 && !this.fired.has('flash')) {
      this.fired.add('flash');
      if (g.settings.flashes !== false) g.weather.flash = 1.2;
      g.camShake = 0.5; A.play('explode');
      for (let k = 0; k < 80; k++) { const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 9; g.particles.add({ x: this.x, y: this.y + 1, z: this.z, vx: Math.cos(a) * s, vy: (Math.random() - 0.2) * 9, vz: Math.sin(a) * s, size: 0.14, r: 1, g: 0.92, b: 0.7, a: 1, a0: 1, fade: true, layer: -2, life: 1.6, emis: 5, add: true }); }
    }
    if (t >= 10.2) { this.dead = true; this.onDone(); }
  }
  render(er, F) {
    const cam = F.camPos, t = this.t;
    const beam = (x, z, c, w, h, e) => { const M = mat4.create(); mat4.translate(M, M, x - w / 2 - cam[0], this.y - 1 - cam[1], z - w / 2 - cam[2]); mat4.scale(M, M, w, h, w); er.pushBox(M, c, PAT.glow, c, 0, 1, 1, 1, 0, [1, 1, 0, e]); };
    this.pts().forEach(([px, pz, c], i) => { const at = 0.8 + i * 1.1; if (t < at || t > 8.7) return; const k = Math.min(1, (t - at) / 0.4); beam(px, pz, c, 0.12, 30 * k, 3.5); beam(px, pz, c, 0.35, 6 * k, 1.2); });
    if (t >= 7) { const k = Math.min(1, (t - 7) / 1.4); beam(this.x, this.z, [1, 0.95, 0.8], 0.25 + k * 0.9, 120 * k, 5); }
  }
}

export function installFinale(game, journal) {
  const ui = game.ui, el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  // the Keystone and the egg are used on blocks; true: dealt with
  game.useSpecial = (t, held, it) => {
    const p = game.player;
    if (it.name === 'worldheart_keystone') {
      if (!t || t.type !== 'block' || t.id !== B.runic_altar) { ui.actionText('Use the Keystone on a Runic Altar'); return true; }
      const left = BEASTS.filter(b => !(p.blessings || []).includes(b.kind));
      if (left.length) { ui.toast('The Keystone is cold', 'Still to free: ' + left.map(b => b.name).join(', ') + '.'); game.audio.play('click'); return true; }
      if (ending) return true;
      game.interaction.consumeHeld(); begin(t.x, t.y, t.z);
      return true;
    }
    if (it.name === 'dragon_egg') {
      if (!t || t.type !== 'block' || t.face !== 2) { ui.actionText('Put the egg on top of a block'); return true; }
      const id = game.world.getBlock(t.x, t.y + 1, t.z), soft = id && (BLOCKS[id].replaceable || (!BLOCKS[id].solid && BLOCKS[id].hardness === 0));
      if (id && !soft) { ui.actionText('Not enough room for the egg'); return true; }
      if (id) game.interaction.breakAt(t.x, t.y + 1, t.z, !p.creative);
      game.entities.add(new DragonEgg(game, t.x + 0.5, t.y + 1, t.z + 0.5));
      game.interaction.consumeHeld(); game.audio.blockSound(B.bone_block, 'place', t.x, t.y + 1, t.z);
      ui.chat('The egg is warm. Stay close and it will hatch.', '#d8b0ff');
      return true;
    }
    return false;
  };
  game.restoreSpecial = ((prev) => (d) => {
    if (d.t === 'dragon_egg') { const e = new DragonEgg(game, d.x, d.y, d.z, Number.isFinite(d.hatch) ? Math.min(60, d.hatch) : 60); game.entities.add(e); return e; }
    return prev ? prev(d) : undefined;
  })(game.restoreSpecial);

  let ending = null;
  const hush = (x, z, r) => { if (game.net && game.net.client) return; for (const e of game.entities.list) if (e.type === 'mob' && e.def && e.def.type === 'hostile' && !e.isBoss && Math.hypot(e.x - x, e.z - z) < r) { game.particles.poof(e.x, e.y + 0.5, e.z, 6); e.dead = true; } };
  function begin(x, y, z) {
    const p = game.player;
    ending = { x, y, z, phase: 'ritual', player: p };
    hush(x, z, 48); p.invuln = 1e6;
    if (p.riding && p.riding.dismount) p.riding.dismount();
    // step back so the whole ring of light is in view: dry, open ground only
    let dx = p.x - (x + 0.5), dz = p.z - (z + 0.5); const l = Math.hypot(dx, dz);
    if (l < 0.5) { dx = Math.sin(p.yaw); dz = Math.cos(p.yaw); } else { dx /= l; dz /= l; }
    for (const r of [9, 8, 7, 6, 5]) {
      const nx = x + 0.5 + dx * r, nz = z + 0.5 + dz * r, gy = Math.floor(game.mobs.groundAt(nx, nz)), W = game.world, fx = Math.floor(nx), fz = Math.floor(nz), under = W.getBlock(fx, gy - 1, fz);
      if (gy > 0 && Math.abs(gy - y) < 5 && !W.getBlock(fx, gy, fz) && !W.getBlock(fx, gy + 1, fz) && under && BLOCKS[under].solid) { p.x = nx; p.z = nz; p.y = gy; p.vx = p.vy = p.vz = 0; break; }
    }
    document.body.classList.add('cine'); game.cineT = 12;
    ui.subtitle('The Worldheart', 'Five hearts answer the Keystone', 5);
    game.entities.add(new Ritual(game, x, y, z, credits));
    ui.openScreen('ritual', (root) => { root.classList.add('clear'); el('div', 'skip', root, 'Esc: skip'); });
    ui.container = { onClose: () => { if (ending && ending.phase === 'ritual') setTimeout(credits, 0); } };
    game.input.unlock();
  }

  function credits() {
    if (!ending || ending.phase !== 'ritual' || game.player !== ending.player) return;
    ending.phase = 'credits';
    for (const e of game.entities.list) if (e.type === 'ritual') e.dead = true;
    journal.flag('ending');
    const J = journal.J, p = game.player, S = J.stats;
    ui.openScreen('ending', (root) => {
      const wrap = el('div', 'endingWrap', root), roll = el('div', 'endingRoll', wrap);
      el('h1', '', roll, 'THE WORLDHEART');
      for (const line of ENDING) el('p', line ? '' : 'gap', roll, line);
      el('div', 'sep', roll); el('h2', '', roll, 'JACOB CRAFT');
      for (const [a, b] of [['A game by', 'Jacob'], ['World, creatures, music and sound', 'Made in code, one block at a time'], ['Starring', `${game.settings.playerName || 'Jacob'}, the villagers who sold you bread, five very large animals and one dragon`]]) { el('p', 'role', roll, a); el('p', 'name', roll, b); }
      el('div', 'sep', roll); el('h2', '', roll, 'YOUR JOURNEY');
      const st = el('div', 'endStats', roll), row = (k, v) => { const r = el('div', '', st); el('span', '', r, k); el('b', '', r, v); };
      row('Days', fmt((game.day || 0) + 1)); row('Time played', `${Math.floor(S.time / 3600)}h ${Math.floor(S.time / 60) % 60}m`); row('Distance', (S.dist / 1000).toFixed(1) + ' km');
      row('Lands visited', fmt(Object.keys(J.biomes).length)); row('People met', fmt(Object.keys(J.people).length)); row('Creatures met', fmt(Object.keys(J.creatures).length));
      row('Blocks mined', fmt(S.mined)); row('Blocks placed', fmt(S.placed)); row('Foods tasted', fmt(Object.keys(J.foods).length)); row('Times knocked out', fmt(S.deaths));
      row('Great beasts freed', `${BEASTS.filter(b => (p.blessings || []).includes(b.kind)).length} / 5`); row('Journal goals', `${journal.done()} / ${GOALS.length}`);
      el('div', 'sep', roll); el('p', 'thanks', roll, 'Thank you for playing.'); el('p', '', roll, 'The world goes on. Something is waiting for you at the altar.');
      el('button', 'btn', roll, 'Keep exploring').onclick = () => ui.closeScreen();
      wrap.addEventListener('wheel', (e) => { ending && (ending.scroll = Math.max(0, ending.scroll + e.deltaY)); });
      ending.roll = roll; ending.wrap = wrap; ending.scroll = 0;
    });
    ui.container = { onClose: after };
    game.input.unlock(); ending.musicT = 0; ending.beat = 0;
  }

  // the dawn after: a new morning, clear skies and a present
  function after() {
    if (!ending || ending.phase !== 'credits') return;
    const e = ending, p = game.player; ending = null;
    document.body.classList.remove('cine'); game.cineT = 0;
    if (!p || p !== e.player) return;
    p.invuln = 1; p.health = p.maxHealth; p.food = 20;
    hush(p.x, p.z, 64);
    if (!(game.net && game.net.client)) { if (game.dayTime > 0.26) game.day = (game.day || 0) + 1; game.dayTime = 0.26; game.weather.set('clear', 600); }
    game.dropBossLoot(e.x + 0.5, e.y + 1, e.z + 0.5, I.dragon_egg, 1);
    game.audio.play('legendary');
    ui.toast('A new morning', 'You woke the Worldheart. It left you a Dragon Egg.');
    if (game.saveWorld) game.saveWorld(true);
  }

  // the camera during the ritual, the rolling credits and their music box
  const hud = ui.updateHUD.bind(ui);
  ui.updateHUD = (dt) => {
    hud(dt);
    if (!ending) return;
    const p = game.player;
    if (!p || p !== ending.player) { ending = null; document.body.classList.remove('cine'); return; }
    if (ending.phase === 'ritual') {
      p.air = p.maxAir || 300; p.fireTime = 0; p.fallDist = 0; p.health = Math.max(p.health, p.maxHealth * 0.5);
      const dx = ending.x + 0.5 - p.x, dz = ending.z + 0.5 - p.z, tp = Math.atan2(ending.y + 4 - (p.y + 1.62), Math.hypot(dx, dz));
      let d = Math.atan2(-dx, -dz) - p.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      p.yaw += d * Math.min(1, dt * 2); p.pitch += (tp - p.pitch) * Math.min(1, dt * 2);
    } else {
      const roll = ending.roll; if (!roll) return;
      ending.scroll = Math.min(ending.scroll + dt * 30, roll.offsetHeight);
      roll.style.transform = `translateY(${-ending.scroll}px)`;
      const A = game.audio; ending.musicT -= dt;
      if (A.ctx && ending.musicT <= 0) {
        ending.musicT = 0.55;
        const n = ending.beat++, ch = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]][Math.floor(n / 8) % 4];
        A.tone({ f: ch[n % 3] * (n % 8 >= 4 ? 2 : 1), dur: 1.6, gain: 0.05, wave: 'triangle', attack: 0.01, dest: A.mus, verb: true });
        if (n % 8 === 0) A.tone({ f: ch[0] / 2, dur: 4.4, gain: 0.05, attack: 0.3, dest: A.mus, verb: true });
      }
    }
  };
}
