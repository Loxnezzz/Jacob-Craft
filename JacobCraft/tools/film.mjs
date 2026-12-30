// Records one scene of the title film, frame by frame. See film.md.
//   node tools/film.mjs <scene> <seconds> <folder for the pictures> [probe]
// It needs Playwright, and the game being served at the address in JC_URL (python -m http.server does that).
import { createRequire } from 'module'; import { mkdirSync, writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const [name, secs, dir, probe] = process.argv.slice(2), W = 1280, H = 720, FPS = 24, RD = +(process.env.RD || 9), T0 = Date.now();
// seed, what to look at, the camera from a to b as [angle, distance, height, height looked at], time of day
const S = {
  castle: { seed: '7', at: [487, 77, 271], a: [1.2, 66, 24, 7], b: [1.62, 54, 17, 9], time: 0.345 },
  pagoda: { seed: '7', at: [-181, 83, 52], a: [2.2, 34, 15, 9], b: [2.65, 28, 11, 10], time: 0.36 },
  ship: { seed: '7', at: [-486, 63, -333], a: [0.9, 44, 9, 9], b: [1.3, 38, 13, 9], time: 0.268 },
  island: { seed: '42', at: [25, 132, 218], a: [1.15, 40, 9, 0], b: [1.6, 33, 12, 1], time: 0.35, dragon: true, col: +(process.env.COL ?? 0), turn: Math.PI },
  storm: { seed: '7', at: [-276, 73, -43], a: [-0.12, 47, 6, 12], b: [0.1, 43, 5, 13], time: 0.72, giant: true },
}[name];
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await b.newPage({ viewport: { width: W, height: H } }), errs = []; page.on('pageerror', e => errs.push(e.message)); page.setDefaultTimeout(120000);
await page.addInitScript((rd) => {
  const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { return o.call(this, t, t === 'webgl2' ? { ...a, preserveDrawingBuffer: true } : a); };
  try { localStorage.setItem('jc_settings', JSON.stringify({ renderDistance: rd, perfSet: 1, autoPerf: false })); } catch (e) { /* the defaults will do */ }
}, RD);
await page.goto(process.env.JC_URL || 'http://127.0.0.1:8123/'); await page.waitForFunction(() => window.jc && jc.mode === 'menu');
await page.evaluate((s) => { jc.audio.init(); jc.createWorld('Film', s, 'creative'); }, S.seed); await page.waitForFunction(() => jc.mode === 'game' && jc.game.state === 'playing');
// stop the clock: from here on the game only moves when step() says so, however slow the computer is
await page.evaluate(async () => {
  const g = jc.game; g.debugActive = true; jc.frame = () => {}; window.mobs = await import('/src/mobs/mobs.js');
  window.step = (sec, fps) => { for (let i = 0, n = Math.round(sec * fps); i < n; i++) { g.update(1 / fps); jc.input.endFrame(); } };
  window.draw = () => { jc.ui.updateHUD(1 / 60); g.render(1 / 60); };
});
const N = Math.round(secs * FPS); mkdirSync(dir, { recursive: true });
const shot = async (file) => writeFileSync(file, Buffer.from((await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'))).split(',')[1], 'base64'));
await page.evaluate(({ S }) => {
  const g = jc.game, p = g.player; g.spawnInCreative = false; jc.ui.hud.style.display = 'none'; g.hands.draw = () => {}; g.dayTime = S.time; if (g.weather.set) g.weather.set('clear');
  const ease = (t) => t; window.cam = (t) => { const e = ease(t), m = S.a.map((v, i) => v + (S.b[i] - v) * e), x = S.at[0] + 0.5 + Math.sin(m[0]) * m[1], z = S.at[2] + 0.5 + Math.cos(m[0]) * m[1], y = S.at[1] + m[2]; const dx = S.at[0] + 0.5 - x, dz = S.at[2] + 0.5 - z, dy = S.at[1] + m[3] - y; Object.assign(p, { flying: true, vx: 0, vy: 0, vz: 0, x, y: y - 1.62, z, px: x, py: y - 1.62, pz: z, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }); g.dayTime = S.time;
    if (S.giant) { if (!window.K || K.dead) { window.K = mobs.createMob(g, 'stormjaw', S.at[0], S.at[1], S.at[2] - 16, {}); K.persistent = true; K.update = function (dt) { this.age = (this.age || 0) + dt; this.walkAmt = 1; this.walkPhase = (this.walkPhase || 0) + dt * 2.2; }; K.riseT = 0; K.roarT = 0; g.entities.add(K); }
      const a = 0.5, kx = S.at[0] - 19 + 4 * t, kz = S.at[2] - 8 + 13 * t; Object.assign(K, { x: kx, z: kz, y: g.mobs.groundAt ? g.mobs.groundAt(kx, kz) : S.at[1], vx: 0, vz: 0, vy: 0, onGround: true, charge: Math.max(0, Math.min(1, (t - 0.45) * 2.2)), jawOpen: Math.max(0, Math.min(0.8, (t - 0.45) * 2)), brace: -Math.max(0, Math.min(0.5, (t - 0.45) * 1.2)) }); K.px = K.x; K.py = K.y; K.pz = K.z; K.yaw = K.bodyYaw = Math.atan2(-5, -13); }
    if (S.dragon) { if (!window.D || D.dead) { window.D = mobs.createMob(g, 'dragon', S.at[0], S.at[1] + 10, S.at[2], { variant: 0 }); D.col = S.col; D.setModel(); D.persistent = true; g.entities.add(D); }
      const a = m[0] + 0.25, rx = Math.cos(a), rz = -Math.sin(a), tx = Math.sin(a), tz = Math.cos(a), s = -26 + 56 * t, q = 24 - 16 * t, up = 9 + Math.sin(t * 4) * 2.2; const nx = S.at[0] + rx * s + tx * q, nz = S.at[2] + rz * s + tz * q, ny = S.at[1] + up;
      const vx = rx * 62 - tx * 9, vz = rz * 62 - tz * 9; Object.assign(D, { x: nx, y: ny, z: nz, px: nx, py: ny, pz: nz, vx: vx / 6, vz: vz / 6, vy: Math.cos(t * 4) * 1.4, flying: true, onGround: false, target: null }); D.yaw = D.bodyYaw = Math.atan2(vx, vz) + (S.turn || 0); if ('pyaw' in D) D.pyaw = D.yaw; } };
}, { S });
const t1 = Date.now(); while (Date.now() - t1 < 45000) { const left = await page.evaluate((RD) => { cam(0.5); step(0.1, 20); cam(0.5); const w = jc.game.world, p = jc.game.player; let miss = 0; for (let dx = -RD + 1; dx < RD; dx++) for (let dz = -RD + 1; dz < RD; dz++) { if (dx * dx + dz * dz > (RD - 1) ** 2) continue; const c = w.chunks.get(((p.x >> 4) + dx) + ',' + ((p.z >> 4) + dz)); if (!c || !c.mesh) miss++; } return miss; }, RD); if (!left) break; await page.waitForTimeout(40); }
// let the light, the haze and the camera's exposure settle before the first picture
await page.evaluate(() => { cam(0); for (let i = 0; i < 160; i++) { step(0.05, 20); cam(0); } for (let i = 0; i < 12; i++) { jc.game.render(0.5); } });
console.log(name, 'loaded in', ((Date.now() - T0) / 1000).toFixed(0) + 's');
const list = probe ? (process.env.AT ? process.env.AT.split(',').map(Number) : [0, Math.floor(N / 2), N - 1]) : [...Array(N).keys()]; const t2 = Date.now();
for (const i of list) { await page.evaluate(([i, N, F]) => { cam(i / (N - 1)); step(1 / F, F); cam(i / (N - 1)); draw(); }, [i, N, FPS]); await shot(`${dir}/${probe ? 'p' : 'f'}${String(probe ? list.indexOf(i) : i).padStart(4, '0')}.png`); }
console.log(name, list.length, 'frames', ((Date.now() - t2) / list.length).toFixed(0) + 'ms each', errs.slice(0, 3).join(' | ') || 'no errors'); await b.close();
