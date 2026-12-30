// Sample synthesizer: renders rich one-shot sounds into plain Float32Arrays, once, so the game only has to play a
// buffer afterwards. Layered gunfire and blasts, creature voices from a small throat model (buzzing vocal folds +
// breath through moving formants), and per-material crunches. No browser APIs in here, so it can be tested in Node.
// Laptop speakers have no deep bass, so everything "heavy" is driven hard enough to grow audible upper harmonics.

const TAU = Math.PI * 2;
const HI = 32000, LO = 22050;

function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

class Biquad {
  constructor(type, f, q, sr) { this.type = type; this.sr = sr; this.z1 = 0; this.z2 = 0; this.set(f, q); }
  set(f, q) {
    const w = TAU * Math.min(f, this.sr * 0.46) / this.sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    if (this.type === 'lp') { this.b1 = (1 - c) / a0; this.b0 = this.b2 = this.b1 / 2; }
    else if (this.type === 'hp') { this.b1 = -(1 + c) / a0; this.b0 = this.b2 = -this.b1 / 2; }
    else { this.b0 = al / a0; this.b1 = 0; this.b2 = -al / a0; }
    this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0;
  }
  run(x) { const y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; }
}

// smooth curve through [time, value] points
function curve(pts) {
  if (typeof pts === 'number') return () => pts;
  let i = 0;
  return (t) => {
    if (t <= pts[0][0]) return pts[0][1];
    while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
    const a = pts[i], b = pts[i + 1];
    if (t >= b[0]) return b[1];
    const k = (t - a[0]) / (b[0] - a[0]);
    return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k);
  };
}

// ---------------------------------------------------------------- building blocks (all add into `o`)
const make = (dur, sr) => { const o = new Float32Array(Math.ceil(dur * sr)); o.sr = sr; return o; };
function burst(o, R, t0, { type = 'bp', f = 1000, fEnd, sweep = 0.05, q = 0.7, att = 0.0008, dec = 0.05, g = 1 }) {
  const sr = o.sr, i0 = Math.floor(t0 * sr), n = Math.min(o.length - i0, Math.ceil((att + dec * 7) * sr)), B = new Biquad(type, f, q, sr);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    if (fEnd && (i & 31) === 0) B.set(fEnd + (f - fEnd) * Math.exp(-t / sweep), q);
    const e = t < att ? t / att : Math.exp(-(t - att) / dec);
    o[i0 + i] += B.run(R() * 2 - 1) * e * g;
  }
}
function thump(o, t0, f0, f1, sweep, dec, g, att = 0.002) {
  const sr = o.sr, i0 = Math.floor(t0 * sr), n = Math.min(o.length - i0, Math.ceil(dec * 7 * sr));
  let p = 0;
  for (let i = 0; i < n; i++) { const t = i / sr; p += (f1 + (f0 - f1) * Math.exp(-t / sweep)) / sr; o[i0 + i] += Math.sin(p * TAU) * Math.min(1, t / att) * Math.exp(-t / dec) * g; }
}
function modes(o, t0, list, g = 1) { for (const [f, dec, a] of list) thump(o, t0, f, f, 1, dec, a * g, 0.0004); }
// a swell of filtered noise that rises and falls (whooshes, rustles, water)
function sweepNoise(o, R, t0, dur, freq, amp, { type = 'bp', q = 0.8, g = 1 } = {}) {
  const sr = o.sr, i0 = Math.floor(t0 * sr), n = Math.min(o.length - i0, Math.floor(dur * sr)), F = curve(freq), A = curve(amp), B = new Biquad(type, 500, q, sr);
  let a = 0;
  for (let i = 0; i < n; i++) { if ((i & 31) === 0) { B.set(F(i / sr), q); a = A(i / sr); } o[i0 + i] += B.run(R() * 2 - 1) * a * g; }
}
// crumbling debris: many tiny knocks thinning out over time
function rubble(o, R, t0, dur, n, f0, f1, g) { for (let i = 0; i < n; i++) { const k = R() ** 1.7; burst(o, R, t0 + k * dur, { f: f0 + R() * (f1 - f0), q: 2.5, dec: 0.006 + R() * 0.02, g: g * (0.3 + R() * 0.7) * (1 - k * 0.75) }); } }
function clack(o, R, t0, g = 1, low = 240) {
  burst(o, R, t0, { type: 'hp', f: 1800, dec: 0.004, g: 0.8 * g });
  modes(o, t0, [[1720, 0.016, 0.3], [2870, 0.02, 0.24], [4310, 0.014, 0.18], [6050, 0.01, 0.1], [low, 0.022, 0.55]], g);
}
// quieter, darker copies arriving late: hills and walls answering back
function echoes(o, list) {
  const src = o.slice();
  for (const [t, g, f] of list) { const d = Math.floor(t * o.sr), B = new Biquad('lp', f, 0.7, o.sr); for (let i = d; i < o.length; i++) o[i] += B.run(src[i - d]) * g; }
}
// lean: how much of the bass to trade away for punch that small speakers can actually play
function finish(o, drive = 1, fadeOut = 0.04, lean = 0) {
  const B = new Biquad('hp', 32, 0.7, o.sr), n = o.length, nf = Math.floor(fadeOut * o.sr), a = 1 - Math.exp(-TAU * 190 / o.sr);
  let pk = 1e-6, l1 = 0, l2 = 0;
  if (lean) for (let i = 0; i < n; i++) { l1 += (o[i] - l1) * a; o[i] -= l1 * lean; }
  for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(o[i]));
  const k = drive / pk; pk = 1e-6;
  for (let i = 0; i < n; i++) { let v = B.run(Math.tanh(o[i] * k)); if (lean) { l2 += (v - l2) * a; v -= l2 * lean; } if (n - i < nf) v *= (n - i) / nf; o[i] = v; pk = Math.max(pk, Math.abs(v)); }
  for (let i = 0; i < n; i++) o[i] *= 0.92 / pk;
  return o;
}

// ---------------------------------------------------------------- creature voices
function voice(R, v) {
  const sr = v.sr || LO, o = make(v.dur, sr), f0 = curve(v.f0), env = curve(v.env);
  const F = v.formants.map(([f, q, g]) => ({ at: curve(f), q, g, b: new Biquad('bp', 500, q, sr) }));
  const { rough = 0, roughHz = 28, breath = 0.1, jitter = 0.012, sub = 0, drive = 1.6, vib = null, dry = 0.06, detune = 1.006 } = v;
  let p1 = R(), p2 = R(), p3 = R(), rp = 0, jit = 0, jt = 0, f = 0, e = 0;
  const saw = (p, d) => { p -= Math.floor(p); let y = 2 * p - 1; if (p < d) { const t = p / d; y -= t + t - t * t - 1; } else if (p > 1 - d) { const t = (p - 1) / d; y -= t * t + t + t + 1; } return y; };
  for (let i = 0; i < o.length; i++) {
    const t = i / sr;
    if ((i & 31) === 0) { f = f0(t); e = env(t); for (const x of F) x.b.set(x.at(t), x.q); if ((i & 255) === 0) jt = R() * 2 - 1; }
    jit += (jt - jit) * 0.006;
    const w = f * (1 + jit * jitter * 4 + (vib ? Math.sin(TAU * vib[0] * t) * vib[1] : 0)) / sr;
    p1 += w; p2 += w * detune; p3 += w * 0.5; rp += roughHz * (1 + jit * 1.6) / sr;
    const am = 1 - rough * (0.5 - 0.5 * Math.cos(TAU * rp));
    const x = ((saw(p1, w) * 0.6 + saw(p2, w * detune) * 0.45 + (sub ? saw(p3, w * 0.5) * sub : 0)) * am + (R() * 2 - 1) * breath * (0.45 + 0.55 * am)) * e;
    let y = x * dry;
    for (const b of F) y += b.b.run(x) * b.g;
    o[i] = y;
  }
  return finish(o, drive);
}
// n short syllables, for clucks, barks and laughs
const pulses = (n, gap, len) => { const p = [[0, 0]]; for (let i = 0; i < n; i++) p.push([i * gap + len * 0.18, 1], [i * gap + len, 0], [(i + 1) * gap, 0]); return p; };

const VOICES = {
  moo: () => ({ dur: 1.5, f0: [[0, 118], [0.4, 152], [0.95, 140], [1.45, 98]], env: [[0, 0], [0.16, 0.8], [0.7, 1], [1.45, 0]], formants: [[[[0, 260], [0.45, 560], [1.4, 330]], 5, 1], [[[0, 700], [0.5, 1050], [1.4, 760]], 6, 0.6], [2300, 5, 0.25]], breath: 0.06, sub: 0.25 }),
  oink: () => ({ dur: 0.44, f0: [[0, 150], [0.1, 105], [0.21, 165], [0.4, 100]], env: pulses(2, 0.21, 0.17), formants: [[620, 4, 0.9], [1350, 5, 0.9], [2700, 5, 0.4]], rough: 0.75, roughHz: 46, breath: 0.45, drive: 2.4 }),
  baa: () => ({ dur: 0.95, f0: [[0, 300], [0.12, 340], [0.9, 270]], env: [[0, 0], [0.06, 1], [0.6, 0.85], [0.92, 0]], formants: [[760, 5, 1], [1650, 6, 0.8], [2900, 6, 0.4]], rough: 0.72, roughHz: 9.5, breath: 0.07, jitter: 0.02 }),
  cluck: () => ({ dur: 0.44, sr: HI, f0: [[0, 520], [0.05, 860], [0.13, 560], [0.18, 900], [0.27, 560], [0.32, 1150], [0.42, 640]], env: pulses(3, 0.135, 0.08), formants: [[1250, 5, 1], [2700, 6, 0.7], [4200, 5, 0.3]], breath: 0.18, drive: 1.8 }),
  neigh: () => ({ dur: 1.35, f0: [[0, 620], [0.2, 1150], [0.55, 980], [1.3, 380]], env: [[0, 0], [0.08, 1], [0.7, 0.8], [1.32, 0]], formants: [[1050, 4, 1], [2150, 5, 0.8], [3300, 5, 0.4]], rough: 0.6, roughHz: 13, vib: [13, 0.045], breath: 0.22 }),
  bark: () => ({ dur: 0.24, f0: [[0, 230], [0.05, 470], [0.2, 210]], env: [[0, 0], [0.018, 1], [0.1, 0.7], [0.22, 0]], formants: [[[[0, 520], [0.06, 950], [0.2, 600]], 3, 1], [1650, 4, 0.7], [2900, 4, 0.35]], rough: 0.4, roughHz: 60, breath: 0.4, drive: 2.6 }),
  howl: () => ({ dur: 2.8, f0: [[0, 260], [0.55, 545], [1.7, 520], [2.7, 330]], env: [[0, 0], [0.4, 0.9], [1.8, 1], [2.75, 0]], formants: [[[[0, 380], [0.6, 640], [2.7, 420]], 6, 1], [1150, 7, 0.28]], breath: 0.05, vib: [5.2, 0.008], detune: 1.002, dry: 0.02, drive: 1 }),
  meow: () => ({ dur: 0.75, f0: [[0, 470], [0.22, 790], [0.7, 480]], env: [[0, 0], [0.09, 0.8], [0.4, 1], [0.72, 0]], formants: [[[[0, 520], [0.28, 1250], [0.7, 640]], 5, 1], [[[0, 2300], [0.28, 2050], [0.7, 1500]], 7, 0.55], [3500, 6, 0.25]], breath: 0.05, drive: 1.3 }),
  croak: () => ({ dur: 0.42, f0: [[0, 118], [0.4, 92]], env: pulses(2, 0.21, 0.17), formants: [[540, 6, 1], [1350, 7, 0.7]], rough: 0.95, roughHz: 34, breath: 0.12, drive: 2 }),
  growl: () => ({ dur: 1.35, f0: [[0, 58], [0.3, 78], [1.3, 52]], env: [[0, 0], [0.18, 0.9], [0.8, 1], [1.32, 0]], formants: [[[[0, 300], [0.5, 460], [1.3, 280]], 3.5, 1], [980, 4, 0.7], [2100, 3, 0.4]], rough: 0.85, roughHz: 27, breath: 0.6, sub: 0.35, drive: 3 }),
  shriek: () => ({ dur: 0.85, sr: HI, f0: [[0, 760], [0.12, 1480], [0.45, 1250], [0.82, 640]], env: [[0, 0], [0.03, 1], [0.5, 0.8], [0.83, 0]], formants: [[1700, 3, 1], [3100, 4, 0.9], [4700, 4, 0.4]], rough: 0.75, roughHz: 62, breath: 0.45, drive: 2.8 }),
  trumpet: () => ({ dur: 1.7, f0: [[0, 190], [0.2, 430], [0.9, 500], [1.65, 260]], env: [[0, 0], [0.08, 0.9], [0.9, 1], [1.66, 0]], formants: [[720, 3, 1], [1550, 4, 0.9], [2900, 4, 0.55]], rough: 0.4, roughHz: 38, breath: 0.25, sub: 0.5, drive: 3 }),
  creak: () => ({ dur: 1.15, f0: [[0, 24], [0.45, 62], [0.8, 38], [1.1, 19]], env: [[0, 0], [0.12, 0.8], [0.7, 1], [1.12, 0]], formants: [[340, 9, 1], [820, 11, 0.9], [1720, 12, 0.6], [2900, 9, 0.25]], breath: 0.12, jitter: 0.09, drive: 1.6 }),
  hurt: () => ({ dur: 0.28, f0: [[0, 330], [0.05, 560], [0.26, 260]], env: [[0, 0], [0.015, 1], [0.12, 0.7], [0.27, 0]], formants: [[880, 3, 1], [1900, 4, 0.7], [3100, 4, 0.3]], rough: 0.35, roughHz: 70, breath: 0.3, drive: 2.2 }),
  death: () => ({ dur: 0.85, f0: [[0, 420], [0.1, 520], [0.8, 95]], env: [[0, 0], [0.02, 1], [0.35, 0.7], [0.82, 0]], formants: [[[[0, 900], [0.8, 420]], 3, 1], [[[0, 1900], [0.8, 1100]], 4, 0.6]], rough: 0.5, roughHz: 31, breath: 0.35, drive: 2.2 }),
  groan: () => ({ dur: 1.7, f0: [[0, 82], [0.5, 118], [1.05, 96], [1.65, 68]], env: [[0, 0], [0.3, 0.85], [1.1, 1], [1.66, 0]], formants: [[[[0, 380], [0.6, 680], [1.6, 360]], 5, 1], [[[0, 1100], [0.7, 1000], [1.6, 820]], 6, 0.6], [2350, 5, 0.3]], rough: 0.5, roughHz: 23, breath: 0.35, sub: 0.3, drive: 2.2 }),
  groan_hurt: () => ({ dur: 0.42, f0: [[0, 145], [0.07, 215], [0.4, 105]], env: [[0, 0], [0.02, 1], [0.2, 0.8], [0.4, 0]], formants: [[720, 3.5, 1], [1250, 4, 0.7], [2500, 4, 0.35]], rough: 0.65, roughHz: 34, breath: 0.45, sub: 0.3, drive: 2.8 }),
  groan_death: () => ({ dur: 1.7, f0: [[0, 170], [0.2, 195], [1.65, 42]], env: [[0, 0], [0.04, 1], [0.8, 0.75], [1.66, 0]], formants: [[[[0, 760], [1.6, 300]], 4, 1], [[[0, 1300], [1.6, 760]], 5, 0.6], [2400, 4, 0.25]], rough: 0.7, roughHz: 21, breath: 0.45, sub: 0.3, drive: 2.6 }),
  hmm: () => ({ dur: 0.72, f0: [[0, 128], [0.18, 162], [0.36, 126], [0.5, 150], [0.7, 112]], env: [[0, 0], [0.07, 1], [0.3, 0.45], [0.42, 0.95], [0.7, 0]], formants: [[290, 5, 1], [1050, 7, 0.4], [2250, 7, 0.22]], breath: 0.04, drive: 1.3 }),
  cackle: () => ({ dur: 0.82, f0: [[0, 330], [0.12, 520], [0.4, 440], [0.8, 290]], env: pulses(6, 0.132, 0.1), formants: [[1050, 4, 1], [2300, 5, 0.8], [3500, 5, 0.3]], rough: 0.45, roughHz: 55, breath: 0.4, drive: 2.4 }),
  windup: () => ({ dur: 0.36, f0: [[0, 105], [0.32, 205]], env: [[0, 0], [0.12, 0.7], [0.28, 1], [0.35, 0]], formants: [[560, 4, 1], [1300, 4, 0.6]], rough: 0.6, roughHz: 32, breath: 0.35, drive: 2.2 }),
  // people
  player_hurt: () => ({ dur: 0.26, f0: [[0, 205], [0.04, 235], [0.24, 135]], env: [[0, 0], [0.012, 1], [0.1, 0.7], [0.25, 0]], formants: [[[[0, 640], [0.24, 430]], 5, 1], [1150, 6, 0.6], [2500, 6, 0.3]], breath: 0.22, rough: 0.2, roughHz: 52, drive: 1.8 }),
  player_death: () => ({ dur: 1.05, f0: [[0, 215], [0.15, 235], [1, 82]], env: [[0, 0], [0.02, 1], [0.4, 0.75], [1.02, 0]], formants: [[[[0, 700], [1, 360]], 5, 1], [[[0, 1200], [1, 860]], 6, 0.6], [2450, 6, 0.25]], breath: 0.2, rough: 0.3, roughHz: 38, drive: 1.8 }),
  // bosses
  roar: () => ({ dur: 2.3, f0: [[0, 66], [0.25, 128], [0.9, 112], [2.25, 44]], env: [[0, 0], [0.09, 1], [1.2, 0.9], [2.26, 0]], formants: [[[[0, 320], [0.35, 760], [2.2, 300]], 2.6, 1], [[[0, 1000], [0.35, 1500], [2.2, 900]], 3, 0.8], [2700, 3, 0.45]], rough: 0.8, roughHz: 31, breath: 0.75, sub: 0.6, drive: 3.6 }),
  // Stormjaw: a reptile's screech torn through sheet metal
  storm_call: () => ({ dur: 1.9, f0: [[0, 96], [0.2, 190], [0.7, 150], [1.1, 205], [1.85, 70]], env: [[0, 0], [0.1, 1], [0.8, 0.8], [1.1, 1], [1.86, 0]], formants: [[[[0, 420], [0.4, 980], [1.8, 360]], 3, 1], [[[0, 1500], [0.4, 2400], [1.8, 1200]], 4, 0.9], [3600, 3, 0.4]], rough: 0.85, roughHz: 34, breath: 0.6, sub: 0.7, drive: 3.6, detune: 1.017 }),
  storm_hurt: () => ({ dur: 1.5, f0: [[0, 210], [0.12, 430], [0.5, 330], [1.45, 95]], env: [[0, 0], [0.03, 1], [0.6, 0.85], [1.46, 0]], formants: [[[[0, 700], [0.2, 1500], [1.4, 520]], 3, 1], [[[0, 2100], [0.2, 3200], [1.4, 1500]], 4, 0.9]], rough: 0.8, roughHz: 41, breath: 0.6, sub: 0.6, drive: 3.8, detune: 1.02 }),
  // Reefmaw: whale song dragged through a foghorn
  kaiju_roar: () => ({ dur: 4.4, f0: [[0, 52], [0.6, 98], [1.4, 84], [2.1, 118], [2.9, 92], [4.3, 40]], env: [[0, 0], [0.3, 0.8], [1.9, 1], [3, 0.85], [4.36, 0]], formants: [[[[0, 210], [0.8, 520], [1.5, 330], [2.2, 760], [4.2, 230]], 3, 1], [[[0, 820], [0.8, 1250], [2.2, 1700], [4.2, 760]], 4, 0.8], [2700, 3, 0.35]], rough: 0.7, roughHz: 19, breath: 0.5, sub: 0.9, drive: 4, detune: 1.013 }),
  kaiju_call: () => ({ dur: 2.1, f0: [[0, 74], [0.5, 150], [1.1, 104], [2.05, 58]], env: [[0, 0], [0.25, 0.85], [1.1, 1], [2.06, 0]], formants: [[[[0, 240], [0.6, 640], [2, 260]], 4, 1], [[[0, 900], [0.6, 1450], [2, 820]], 5, 0.7]], rough: 0.5, roughHz: 15, breath: 0.3, sub: 0.7, drive: 2.8, detune: 1.011 }),
  kaiju_hurt: () => ({ dur: 1.7, f0: [[0, 120], [0.18, 260], [0.6, 205], [1.65, 70]], env: [[0, 0], [0.05, 1], [0.7, 0.85], [1.66, 0]], formants: [[[[0, 420], [0.25, 980], [1.6, 380]], 3, 1], [[[0, 1300], [0.25, 2100], [1.6, 1000]], 4, 0.8]], rough: 0.75, roughHz: 26, breath: 0.5, sub: 0.7, drive: 3.4, detune: 1.012 }),
  tide_horn: () => ({ dur: 3.4, f0: [[0, 168], [0.25, 175], [1.3, 175], [1.5, 233], [3.3, 231]], env: [[0, 0], [0.22, 0.9], [1.25, 1], [1.4, 0.75], [1.6, 1], [2.8, 0.9], [3.36, 0]], formants: [[[[0, 380], [0.5, 620], [3.3, 540]], 2.4, 1], [1250, 3, 0.6], [2300, 3, 0.25]], vib: [4.8, 0.007], breath: 0.13, rough: 0.12, roughHz: 7, drive: 2, detune: 1.004 }),
};

// ---------------------------------------------------------------- guns, blasts, tools, impacts
function gun(R, { dur = 0.75, crack = 1, body = 0.045, f = 5200, fEnd = 420, low = 150, lowEnd = 58, boom = 0.07, tail = 0.2, mech = 0.35, drive = 3.4, ring = 0 }) {
  const o = make(dur, HI);
  burst(o, R, 0, { type: 'hp', f: 2100, dec: 0.004, g: 1.5 * crack });
  burst(o, R, 0, { type: 'lp', f, fEnd, sweep: 0.028, dec: body, g: 1.7 });
  burst(o, R, 0.002, { f: 950 + R() * 160, q: 1.1, dec: body * 0.8, g: 1.1 });
  thump(o, 0, low, lowEnd, 0.022, boom, 1.35);
  burst(o, R, 0.012, { type: 'lp', f: 1500, fEnd: 330, sweep: 0.12, att: 0.02, dec: tail * 0.55, g: 0.42 });
  if (mech) { clack(o, R, 0.034 + R() * 0.006, mech * 0.4, 520); clack(o, R, 0.061 + R() * 0.008, mech * 0.3, 640); }
  if (ring) modes(o, 0.001, [[1480, 0.09, 0.2], [2210, 0.07, 0.16], [3320, 0.05, 0.1]], ring);
  echoes(o, [[0.085, 0.2, 1700], [0.151, 0.14, 1100], [0.243, 0.1, 750]]);
  return finish(o, drive, 0.04, 0.62);
}
function blast(R, { dur = 3, crack = 1, body = 0.3, f = 3200, sub = 90, drive = 4, debris = 34, roll = 0.5 }) {
  const o = make(dur, HI);
  burst(o, R, 0, { type: 'hp', f: 1500, dec: 0.009, g: 1.4 * crack });
  burst(o, R, 0, { type: 'lp', f, fEnd: 170, sweep: 0.11, dec: body, g: 2.3 });
  burst(o, R, 0.01, { f: 420, fEnd: 210, sweep: 0.2, q: 0.8, dec: body * 1.3, g: 1.7 });
  thump(o, 0, sub, 30, 0.11, body * 1.3, 1.9, 0.004);
  // the fireball rolling over itself
  const lump = curve([[0, 0], [0.08, 1], [0.3, 0.55], [0.5, 0.85], [0.8, 0.4], [1.1, 0.55], [1.7, 0.2], [dur, 0]]);
  const B = new Biquad('lp', 340, 0.7, HI);
  for (let i = 0; i < o.length; i++) { const t = i / HI; if ((i & 63) === 0) B.set(120 + 420 * Math.exp(-t / 0.5), 0.7); o[i] += B.run(R() * 2 - 1) * lump(t) * roll * 3; }
  rubble(o, R, 0.22, dur * 0.6, debris, 500, 3200, 0.24);
  echoes(o, [[0.19, 0.16, 900], [0.37, 0.12, 600]]);
  return finish(o, drive, 0.3, 0.6);
}

const FX = {
  rifle: (R) => gun(R, { drive: 3.6, low: 158 + R() * 14, f: 5000 + R() * 700 }),
  rifle_reef: (R) => { const o = gun(R, { drive: 3.2, low: 190, f: 6200, body: 0.036, ring: 1.1, mech: 0.25 }); sweepNoise(o, R, 0.01, 0.3, [[0, 3800], [0.3, 900]], [[0, 0.5], [0.3, 0]], { q: 3, g: 0.35 }); return finish(o, 1.2); },
  gunshot: (R) => gun(R, { dur: 1.3, body: 0.085, f: 4200, fEnd: 260, low: 125, lowEnd: 42, boom: 0.15, tail: 0.5, mech: 0, drive: 4 }),
  blunderbuss: (R) => { const o = gun(R, { dur: 1.7, body: 0.13, f: 3300, fEnd: 200, low: 105, lowEnd: 34, boom: 0.24, tail: 0.75, mech: 0, drive: 5 }); rubble(o, R, 0.05, 0.4, 14, 1800, 4200, 0.1); return finish(o, 1.2); },
  explode: (R) => blast(R, {}),
  rocket_launch: (R) => {
    const o = make(1.5, HI);
    thump(o, 0, 170, 52, 0.04, 0.12, 1.4); burst(o, R, 0, { type: 'lp', f: 3800, fEnd: 500, sweep: 0.05, dec: 0.09, g: 1.8 }); burst(o, R, 0, { type: 'hp', f: 1500, dec: 0.02, g: 0.8 });
    sweepNoise(o, R, 0.03, 1.45, [[0, 500], [0.12, 2600], [0.5, 1700], [1.45, 420]], [[0, 0.4], [0.1, 1], [0.45, 0.6], [1.45, 0]], { q: 0.7, g: 1.7 });
    sweepNoise(o, R, 0.03, 1.2, [[0, 6000], [1.2, 2500]], [[0, 0.7], [0.3, 0.3], [1.2, 0]], { type: 'hp', q: 0.7, g: 0.4 });
    return finish(o, 2.8, 0.2);
  },
  rocket_fly: (R) => { const o = make(0.34, LO); sweepNoise(o, R, 0, 0.34, 820, [[0, 0], [0.17, 1], [0.34, 0]], { q: 0.9 }); sweepNoise(o, R, 0, 0.34, 2600, [[0, 0], [0.17, 0.5], [0.34, 0]], { q: 1.5 }); return finish(o, 1.6); },
  mag_out: (R) => { const o = make(0.3, HI); clack(o, R, 0, 0.8, 380); sweepNoise(o, R, 0.03, 0.17, [[0, 2300], [0.17, 1500]], [[0, 0.1], [0.05, 0.8], [0.17, 0]], { q: 2.5, g: 0.5 }); burst(o, R, 0.19, { type: 'lp', f: 900, dec: 0.02, g: 0.4 }); return finish(o, 1.4); },
  mag_in: (R) => { const o = make(0.32, HI); sweepNoise(o, R, 0, 0.1, [[0, 1500], [0.1, 2500]], [[0, 0], [0.08, 0.8], [0.1, 0]], { q: 2.5, g: 0.45 }); clack(o, R, 0.1, 1.2, 210); burst(o, R, 0.1, { type: 'lp', f: 1300, dec: 0.022, g: 1 }); clack(o, R, 0.135, 0.4, 420); return finish(o, 1.8); },
  gun_bolt: (R) => { const o = make(0.36, HI); clack(o, R, 0, 0.8, 330); sweepNoise(o, R, 0.01, 0.1, 2700, [[0, 0.6], [0.1, 0.1]], { q: 3, g: 0.4 }); clack(o, R, 0.125, 1.25, 250); return finish(o, 1.7); },
  gun_draw: (R) => { const o = make(0.3, HI); sweepNoise(o, R, 0, 0.2, [[0, 1200], [0.2, 2200]], [[0, 0], [0.08, 0.7], [0.2, 0]], { q: 0.8, g: 0.8 }); clack(o, R, 0.14, 0.5, 420); return finish(o, 1.2); },
  dry_fire: (R) => { const o = make(0.12, HI); clack(o, R, 0, 1, 700); return finish(o, 1.1); },
  rocket_load: (R) => { const o = make(0.6, HI); sweepNoise(o, R, 0, 0.3, [[0, 700], [0.3, 1500]], [[0, 0], [0.12, 0.8], [0.3, 0.2]], { q: 1.6, g: 0.8 }); thump(o, 0.29, 230, 110, 0.03, 0.06, 1.1); clack(o, R, 0.29, 1, 190); clack(o, R, 0.38, 0.45, 400); return finish(o, 1.8); },
  ricochet: (R) => { const o = make(0.5, HI), f = 2100 + R() * 1500; burst(o, R, 0, { f: 2800, q: 1.5, dec: 0.008, g: 1.2 }); thump(o, 0.002, f, f * 0.42, 0.24, 0.11, 0.5); thump(o, 0.002, f * 1.51, f * 0.63, 0.24, 0.08, 0.25); return finish(o, 1.3); },
  mark_hit: () => { const o = make(0.07, HI); modes(o, 0, [[1850, 0.009, 1], [3700, 0.005, 0.4]]); return finish(o, 1); },
  mark_crit: () => { const o = make(0.34, HI); modes(o, 0, [[2350, 0.012, 1], [2637, 0.07, 0.6], [5274, 0.04, 0.22]]); modes(o, 0.045, [[3520, 0.075, 0.55], [7040, 0.03, 0.12]]); return finish(o, 1); },
  mark_kill: (R) => { const o = make(0.45, HI); thump(o, 0, 330, 150, 0.03, 0.045, 1); burst(o, R, 0, { f: 1700, q: 1, dec: 0.01, g: 0.7 }); modes(o, 0.05, [[1760, 0.09, 0.4], [2637, 0.075, 0.3]]); return finish(o, 1.4); },
  // melee and bodies
  hit: (R) => { const o = make(0.22, HI); thump(o, 0, 210 + R() * 40, 70, 0.018, 0.045, 1.2); burst(o, R, 0, { type: 'lp', f: 2600, fEnd: 500, sweep: 0.02, dec: 0.022, g: 1.4 }); burst(o, R, 0.004, { f: 820, q: 1.4, dec: 0.028, g: 0.8 }); return finish(o, 2.4, 0.04, 0.4); },
  hit_blunt: (R) => { const o = make(0.32, HI); thump(o, 0, 170, 52, 0.03, 0.075, 1.5); burst(o, R, 0, { type: 'lp', f: 1500, fEnd: 300, sweep: 0.03, dec: 0.045, g: 1.6 }); rubble(o, R, 0.012, 0.06, 5, 700, 1800, 0.5); return finish(o, 3, 0.04, 0.45); },
  hit_blade: (R) => { const o = make(0.32, HI); sweepNoise(o, R, 0, 0.09, [[0, 5200], [0.09, 1900]], [[0, 1], [0.09, 0]], { q: 1.2, g: 1.3 }); thump(o, 0.004, 190, 80, 0.02, 0.035, 0.7); modes(o, 0, [[2730, 0.05, 0.13], [4170, 0.04, 0.1], [5890, 0.03, 0.07]]); return finish(o, 1.8); },
  hit_pierce: (R) => { const o = make(0.16, HI); burst(o, R, 0, { f: 1900 + R() * 500, q: 1.3, dec: 0.012, g: 1.4 }); thump(o, 0, 290, 120, 0.014, 0.024, 0.9); return finish(o, 1.9); },
  crit: (R) => { const o = make(0.4, HI); burst(o, R, 0, { type: 'hp', f: 2300, dec: 0.018, g: 1 }); thump(o, 0, 260, 80, 0.02, 0.05, 1); modes(o, 0.003, [[1975, 0.1, 0.2], [2960, 0.08, 0.16], [4430, 0.05, 0.1]]); return finish(o, 2); },
  mace_smash: (R) => { const o = make(1, HI); thump(o, 0, 130, 38, 0.05, 0.2, 1.7); burst(o, R, 0, { type: 'lp', f: 2400, fEnd: 240, sweep: 0.06, dec: 0.12, g: 2 }); rubble(o, R, 0.03, 0.55, 18, 500, 2600, 0.4); return finish(o, 3.6, 0.04, 0.5); },
  swing: (R) => { const o = make(0.24, HI), f = 1500 + R() * 700; sweepNoise(o, R, 0, 0.24, [[0, 500], [0.11, f], [0.24, 600]], [[0, 0], [0.1, 1], [0.24, 0]], { q: 1.3 }); return finish(o, 1); },
  bow: (R) => {
    // a plucked string, damped quickly, with the arrow's hiss
    const o = make(0.42, HI), n = Math.floor(HI / (128 + R() * 10)), d = new Float32Array(n);
    for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
    for (let i = 0, k = 0, l = 0; i < o.length; i++) { const v = d[k]; l = (v + d[(k + 1) % n]) * 0.488; d[k] = l; o[i] = v * 0.7 * Math.exp(-i / HI / 0.11); k = (k + 1) % n; }
    thump(o, 0, 240, 95, 0.02, 0.05, 0.8); sweepNoise(o, R, 0.01, 0.25, [[0, 3600], [0.25, 1100]], [[0, 0], [0.03, 1], [0.25, 0]], { q: 0.9, g: 0.75 });
    return finish(o, 1.7);
  },
  arrow_hit: (R) => { const o = make(0.3, HI); burst(o, R, 0, { f: 1300, q: 1.2, dec: 0.01, g: 1.2 }); modes(o, 0, [[230, 0.05, 0.8], [510, 0.035, 0.5], [890, 0.02, 0.3]]); thump(o, 0.004, 96, 96, 1, 0.07, 0.3); return finish(o, 1.6); },
  // doors and chests
  door_open: (R) => { const o = voice(R, { sr: HI, dur: 0.4, f0: [[0, 38], [0.2, 92], [0.38, 60]], env: [[0, 0], [0.05, 0.7], [0.25, 1], [0.38, 0]], formants: [[480, 9, 1], [1150, 10, 0.7], [2300, 9, 0.3]], jitter: 0.07, breath: 0.1, drive: 1.2 }); o.sr = HI; for (let i = 0; i < o.length; i++) o[i] *= 0.45; clack(o, R, 0, 0.5, 260); return finish(o, 1.3); },
  door_close: (R) => { const o = make(0.42, HI); burst(o, R, 0, { type: 'lp', f: 2200, fEnd: 400, sweep: 0.03, dec: 0.035, g: 1.3 }); modes(o, 0, [[118, 0.07, 1.1], [205, 0.055, 0.8], [430, 0.03, 0.5], [790, 0.02, 0.3]]); clack(o, R, 0.03, 0.4, 520); return finish(o, 2); },
  // nature and giants
  timber: (R) => { const o = make(1.9, HI); for (let i = 0; i < 26; i++) { const t = (i / 26) ** 1.4 * 1.2 + R() * 0.05, g = 0.4 + R() * 0.8; burst(o, R, t, { f: 700 + R() * 1900, q: 1.3, dec: 0.008 + R() * 0.012, g }); modes(o, t, [[170 + R() * 120, 0.05, 0.5], [420 + R() * 260, 0.03, 0.4], [980 + R() * 500, 0.015, 0.25]], g); } sweepNoise(o, R, 0.1, 1.7, [[0, 2600], [1, 3800], [1.7, 1800]], [[0, 0], [0.7, 0.7], [1.7, 0]], { q: 0.6, g: 0.6 }); return finish(o, 2.2, 0.2); },
  kaiju_step: (R) => { const o = make(1.7, HI); thump(o, 0, 92, 30, 0.08, 0.3, 2); burst(o, R, 0, { type: 'lp', f: 900, fEnd: 130, sweep: 0.1, att: 0.006, dec: 0.2, g: 2.6 }); burst(o, R, 0.01, { f: 330, q: 0.9, dec: 0.13, g: 1.4 }); rubble(o, R, 0.08, 1.1, 24, 350, 1700, 0.55); return finish(o, 4, 0.2, 0.62); },
  kaiju_slam: (R) => blast(R, { dur: 2.8, crack: 0.45, body: 0.34, f: 1900, sub: 78, debris: 60, drive: 5 }),
  kaiju_wave: (R) => { const o = make(3, HI); sweepNoise(o, R, 0, 3, [[0, 350], [0.5, 1300], [3, 480]], [[0, 0], [0.35, 1], [1.2, 0.7], [3, 0]], { q: 0.6, g: 1.5 }); sweepNoise(o, R, 0.1, 2.6, [[0, 2600], [2.6, 5000]], [[0, 0], [0.5, 0.7], [2.6, 0]], { type: 'hp', q: 0.7, g: 0.4 }); for (let i = 0; i < 30; i++) thump(o, 0.3 + R() * 2, 400 + R() * 900, 900 + R() * 1200, 0.05, 0.02, 0.12); return finish(o, 1.8, 0.4); },
  kaiju_charge: (R) => {
    const o = make(2.1, HI); let a = 0, b = 0, c = 0; const n = new Biquad('bp', 900, 2, HI);
    for (let i = 0; i < o.length; i++) { const t = i / HI, k = t / 2.05, f = 70 * Math.pow(9, k * k * 0.9 + k * 0.1); a += f / HI; b += f * 1.503 / HI; c += f * 3.01 / HI; if ((i & 63) === 0) n.set(500 + 3800 * k * k, 3); const am = 0.65 + 0.35 * Math.sin(TAU * (6 + 26 * k) * t); o[i] = ((2 * (a % 1) - 1) * 0.5 + Math.sin(b * TAU) * 0.6 + Math.sin(c * TAU + Math.sin(a * TAU) * 2) * 0.35 * k + n.run(R() * 2 - 1) * 1.6 * k) * am * Math.min(1, t * 3) * (0.25 + 0.75 * k); }
    return finish(o, 1.9, 0.05);
  },
  kaiju_beam: (R) => {
    const o = make(3.4, HI); const p = [0, 0, 0, 0], f = [98, 98.9, 147.4, 196.8], n = new Biquad('bp', 1500, 0.8, HI), l = new Biquad('lp', 2600, 0.8, HI);
    for (let i = 0; i < o.length; i++) { const t = i / HI; let s = 0; for (let k = 0; k < 4; k++) { p[k] += f[k] * (1 + 0.012 * Math.sin(TAU * 5.3 * t + k)) / HI; s += 2 * (p[k] % 1) - 1; } if ((i & 63) === 0) n.set(1300 + 700 * Math.sin(t * 9), 0.8); const am = 0.72 + 0.28 * Math.sin(TAU * 31 * t); o[i] = (l.run(s) * 0.5 + n.run(R() * 2 - 1) * 1.5) * am * Math.min(1, t * 30) * Math.min(1, Math.max(0, (3.25 - t) * 5)); }
    burst(o, R, 0, { type: 'lp', f: 4000, fEnd: 500, sweep: 0.08, dec: 0.15, g: 3 }); rubble(o, R, 0.1, 3, 40, 1500, 4500, 0.5);
    return finish(o, 2.4, 0.1);
  },
  storm_roar: (R) => {
    const o = voice(R, { sr: HI, dur: 4.8, f0: [[0, 58], [0.35, 118], [0.7, 260], [1.5, 225], [1.9, 300], [2.7, 170], [3.5, 96], [4.7, 44]], env: [[0, 0], [0.12, 0.8], [0.7, 1], [2.6, 0.95], [3.6, 0.6], [4.76, 0]], formants: [[[[0, 240], [0.7, 820], [1.9, 980], [4.6, 260]], 2.6, 1], [[[0, 800], [0.7, 1650], [2, 1900], [4.6, 780]], 3.4, 0.6], [2900, 3, 0.22]], rough: 0.8, roughHz: 33, breath: 0.32, sub: 1, drive: 4.2, detune: 1.019 });
    o.sr = HI; roll(o, R, 0.1, 4.6, 520, 1.5); return finish(o, 2.6, 0.3);
  },
  storm_charge: (R) => { // crystals cracking into life one after another, faster and higher
    const o = make(2.8, HI);
    for (let i = 0; i < 26; i++) { const k = i / 25, t = 2.5 * Math.pow(k, 0.72), f = 320 + 1500 * k; modes(o, t, [[f, 0.12, 0.7], [f * 1.51, 0.08, 0.5], [f * 2.76, 0.05, 0.35]], 0.3 + 0.6 * k); burst(o, R, t, { type: 'hp', f: 2600, dec: 0.012, g: 0.7 + k }); }
    let a = 0; const n = new Biquad('bp', 900, 3, HI);
    for (let i = 0; i < o.length; i++) { const t = i / HI, k = t / 2.75, f = 48 * Math.pow(7, k * k); a += f / HI; if ((i & 63) === 0) n.set(700 + 4200 * k * k, 3); const buzz = Math.sin(TAU * 60 * t) > 0.2 ? 1 : 0.35; o[i] += ((2 * (a % 1) - 1) * 0.55 + n.run(R() * 2 - 1) * 1.8 * k * buzz) * Math.min(1, t * 3) * (0.2 + 0.8 * k); }
    return finish(o, 2, 0.05);
  },
  storm_beam: (R) => { // mains hum gone wild, with arcs spitting off it
    const o = make(3.6, HI); const p = [0, 0, 0], f = [60, 120.7, 241], n = new Biquad('hp', 2400, 0.7, HI), m = new Biquad('bp', 900, 0.9, HI);
    for (let i = 0; i < o.length; i++) { const t = i / HI; let s = 0; for (let k = 0; k < 3; k++) { p[k] += f[k] * (1 + 0.02 * Math.sin(TAU * 7.1 * t + k * 2)) / HI; s += p[k] % 1 < 0.42 ? 1 : -1; } const z = R() * 2 - 1, gate = Math.sin(TAU * 60 * t) > -0.1 ? 1 : 0.3; if ((i & 63) === 0) m.set(800 + 500 * Math.sin(t * 13) + 300 * Math.sin(t * 31), 0.9); o[i] = (m.run(s) * 1.1 + n.run(z) * 0.9 * gate) * Math.min(1, t * 40) * Math.min(1, Math.max(0, (3.5 - t) * 6)); }
    for (let i = 0; i < 40; i++) burst(o, R, 0.05 + R() * 3.2, { type: 'hp', f: 1800 + R() * 3000, dec: 0.006 + R() * 0.02, g: 1 + R() * 1.6 });
    burst(o, R, 0, { type: 'lp', f: 5200, fEnd: 400, sweep: 0.09, dec: 0.2, g: 3 }); return finish(o, 2.6, 0.1);
  },
  storm_zap: (R) => { const o = make(1.6, HI); for (const [t, g] of [[0, 1], [0.03, 0.7], [0.075, 0.85], [0.14, 0.5]]) burst(o, R, t + R() * 0.01, { type: 'hp', f: 1700, dec: 0.022, g: g * 1.6 }); burst(o, R, 0, { type: 'lp', f: 4200, fEnd: 260, sweep: 0.1, dec: 0.18, g: 2 }); thump(o, 0, 130, 38, 0.1, 0.3, 1.4); roll(o, R, 0.1, 1.45, 700, 1.4); return finish(o, 3, 0.3, 0.3); },
  thunder_drum: (R) => { const o = make(3.6, HI); for (const [t, g] of [[0, 1], [0.42, 0.75], [0.7, 0.85], [0.98, 1.2]]) { thump(o, t, 128, 46, 0.12, 0.55, 1.7 * g); modes(o, t, [[92, 0.4, 0.8], [147, 0.25, 0.5], [211, 0.16, 0.3]], g); burst(o, R, t, { type: 'lp', f: 1500, fEnd: 240, sweep: 0.05, dec: 0.07, g: 1.4 * g }); } roll(o, R, 1.1, 2.5, 480, 1.8); return finish(o, 2.2, 0.4); },
  mortar: (R) => { const o = make(0.55, HI); thump(o, 0, 330, 95, 0.05, 0.1, 1.5); burst(o, R, 0, { type: 'lp', f: 1500, fEnd: 280, sweep: 0.05, dec: 0.07, g: 1.5 }); sweepNoise(o, R, 0.04, 0.5, [[0, 700], [0.5, 1800]], [[0, 0], [0.1, 0.6], [0.5, 0]], { q: 1.2, g: 0.5 }); return finish(o, 2.6); },
  // one close strike and one far roll; the engine mixes them by distance
  thunder_near: (R) => { const o = make(5.5, HI); for (const [t, g] of [[0, 1], [0.05, 0.8], [0.13, 0.9], [0.27, 0.6], [0.4, 0.45]]) { burst(o, R, t + R() * 0.02, { type: 'hp', f: 1300, dec: 0.03, g: g * 1.4 }); burst(o, R, t, { type: 'lp', f: 3400, fEnd: 240, sweep: 0.12, dec: 0.3, g: g * 1.8 }); } thump(o, 0, 100, 32, 0.2, 0.7, 1.6); roll(o, R, 0.2, 5.2, 640, 2.8); return finish(o, 3.4, 0.6, 0.5); },
  thunder_far: (R) => { const o = make(7, LO); roll(o, R, 0, 7, 380, 3); return finish(o, 2.4, 1); },
};
function roll(o, R, t0, dur, f, g) {
  const pts = [[0, 0]]; let t = 0.15; while (t < dur - 0.6) { pts.push([t, (0.35 + R() * 0.65) * (1 - t / dur)]); t += 0.12 + R() * 0.5; } pts.push([dur, 0]);
  const F = pts.map(([a, b]) => [a, f * (0.25 + b * 0.9)]);
  sweepNoise(o, R, t0, dur, F, pts, { type: 'lp', q: 0.7, g });
  sweepNoise(o, R, t0, dur, F, pts, { type: 'lp', q: 0.7, g: g * 0.7 });
}

// ---------------------------------------------------------------- materials: footsteps, digging, placing, breaking
// size 0 = footstep / scratch, 1 = place, 2 = break
function material(R, m, size) {
  const o = make([0.2, 0.26, 0.5][size], HI), big = size / 2, n = (a, b) => Math.round(a + (b - a) * big);
  const crunch = (cnt, span, f0, f1, dec, g, q = 1.2) => { for (let i = 0; i < cnt; i++) { const k = i ? R() ** 1.5 : 0; burst(o, R, k * span, { f: f0 + R() * (f1 - f0), q, dec: dec * (0.6 + R() * 0.8), g: g * (1 - k * 0.6) * (0.5 + R() * 0.5) }); } };
  const S = 0.05 + big * 0.2;
  switch (m) {
    case 'stone': crunch(n(4, 16), S, 900, 3300, 0.009, 1); modes(o, 0, [[620 + R() * 120, 0.012, 0.5], [1480 + R() * 200, 0.009, 0.35]]); if (size) thump(o, 0, 210, 90, 0.02, 0.035 + big * 0.02, 1 + big * 0.5); break;
    case 'wood': modes(o, 0, [[165 + R() * 30, 0.035, 1], [365 + R() * 50, 0.028, 0.75], [690 + R() * 80, 0.018, 0.5], [1240, 0.01, 0.3]]); burst(o, R, 0, { f: 1500, q: 0.9, dec: 0.007, g: 0.8 }); if (size === 2) { crunch(9, 0.16, 800, 2600, 0.01, 0.9); modes(o, 0.05, [[240, 0.04, 0.6], [520, 0.025, 0.5]]); } break;
    case 'grass': crunch(n(7, 20), 0.09 + big * 0.18, 2600, 6200, 0.012, 0.8, 0.8); burst(o, R, 0, { type: 'lp', f: 700, dec: 0.025, g: 0.7 + big * 0.5 }); break;
    case 'gravel': crunch(n(10, 34), 0.09 + big * 0.22, 700, 3000, 0.008, 1, 1.6); burst(o, R, 0, { type: 'lp', f: 600, dec: 0.03, g: 0.7 + big * 0.5 }); break;
    case 'sand': sweepNoise(o, R, 0, 0.14 + big * 0.24, [[0, 2300], [0.14 + big * 0.24, 1300]], [[0, 0], [0.02, 1], [0.14 + big * 0.24, 0]], { q: 0.6 }); crunch(n(5, 14), 0.1 + big * 0.18, 2200, 4800, 0.005, 0.5); burst(o, R, 0, { type: 'lp', f: 420, dec: 0.03, g: 0.8 }); break;
    case 'snow': crunch(n(9, 24), 0.1 + big * 0.16, 1100, 2700, 0.011, 1, 2.2); burst(o, R, 0, { type: 'lp', f: 500, dec: 0.035, g: 0.9 }); break;
    case 'glass': if (size === 2) { burst(o, R, 0, { type: 'hp', f: 3000, dec: 0.018, g: 1.2 }); for (let i = 0; i < 26; i++) { const f = 2300 + R() * 6500; thump(o, R() ** 1.6 * 0.3, f, f, 1, 0.015 + R() * 0.05, 0.2 + R() * 0.25, 0.0004); } } else { modes(o, 0, [[2450 + R() * 200, 0.03, 0.6], [4100, 0.025, 0.4], [6300, 0.015, 0.25], [420, 0.012, 0.6]]); } break;
    case 'metal': modes(o, 0, [[395 + R() * 30, 0.09 + big * 0.08, 0.7], [1068, 0.08 + big * 0.06, 0.45], [1890, 0.06, 0.32], [2790, 0.045, 0.22], [4260, 0.03, 0.12]]); burst(o, R, 0, { f: 2600, q: 1, dec: 0.006, g: 1 }); if (size === 2) { modes(o, 0.07, [[560, 0.08, 0.4], [1530, 0.05, 0.25]]); crunch(5, 0.12, 1800, 4200, 0.008, 0.6); } break;
    case 'cloth': sweepNoise(o, R, 0, 0.13 + big * 0.12, [[0, 1500], [0.13 + big * 0.12, 600]], [[0, 0], [0.025, 1], [0.13 + big * 0.12, 0]], { q: 0.6 }); burst(o, R, 0, { type: 'lp', f: 380, dec: 0.03, g: 1.1 }); break;
    default: sweepNoise(o, R, 0, 0.16 + big * 0.14, [[0, 320], [0.08, 1150], [0.16 + big * 0.14, 420]], [[0, 0.3], [0.05, 1], [0.16 + big * 0.14, 0]], { q: 2.6, g: 1.5 }); thump(o, 0, 160, 75, 0.03, 0.05, 0.9); for (let i = 0; i < n(2, 6); i++) thump(o, 0.03 + R() * 0.15, 260 + R() * 200, 700 + R() * 500, 0.02, 0.012, 0.35); // mud
  }
  return finish(o, 1.5, 0.03);
}

export const VOICE_NAMES = Object.keys(VOICES), FX_NAMES = Object.keys(FX);
// name: an effect, 'v:<voice>' or 'm:<material>:<size>'
export function renderSound(name, variant = 0) {
  let h = 7; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const R = rng(h + variant * 977 + 1); for (let i = 0; i < 8; i++) R();
  if (name.startsWith('v:')) { const v = VOICES[name.slice(2)](); const o = voice(R, v); return { data: o, sr: v.sr || LO }; }
  if (name.startsWith('m:')) { const [, m, s] = name.split(':'); return { data: material(R, m, +s), sr: HI }; }
  const o = FX[name](R); return { data: o, sr: o.sr };
}
