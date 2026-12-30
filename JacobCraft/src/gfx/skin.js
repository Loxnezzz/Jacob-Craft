// Player skins. A "look" is the small object of choices made in the character customizer; paintSkin() turns it into a
// classic 64x64 pixel skin (or uses a skin file the player loaded), and lookBoxes() adds the 3D extras: hats, big hair,
// capes, wings. The same look drives the third-person body, the first-person arm, the inventory portrait and what other
// players see in multiplayer.
import { box, PAT } from '../mobs/models.js';

// ---------------------------------------------------------------- choices
export const SKIN_TONES = ['#ffe0c8', '#f6cfae', '#e8b98f', '#dba57e', '#c68a5e', '#a86d45', '#87532f', '#643a20', '#46281a', '#8fbf6a', '#7fb4d8', '#b79ad8', '#c9ccd2'];
export const HAIR_COLORS = ['#17120f', '#3a2418', '#6b4428', '#96602f', '#c98f45', '#e8c86a', '#f3e7c0', '#b3431f', '#d8d8dc', '#8a8f98', '#3c7bd6', '#38b06a', '#d24a8e', '#8a4fd0'];
export const EYE_COLORS = ['#5c8f3c', '#3a6aa8', '#6b4428', '#2b1d14', '#7a8a94', '#4cb8c0', '#9a5cc8', '#c83a3a', '#e0a030'];
export const CLOTH_COLORS = ['#35639f', '#b03a3a', '#3b8a4a', '#d0a030', '#7a4fb0', '#e07b2e', '#2ba3a8', '#d45c95', '#ece4d2', '#8d939c', '#4a4f5a', '#1e2026', '#6e4526'];

export const OPTIONS = {
  eyeStyle: [['normal', 'Normal'], ['big', 'Big'], ['sleepy', 'Sleepy'], ['angry', 'Fierce'], ['happy', 'Happy'], ['robot', 'Glowing']],
  brows: [['normal', 'Normal'], ['thick', 'Thick'], ['none', 'None']],
  mouth: [['smile', 'Smile'], ['flat', 'Serious'], ['grin', 'Big Grin'], ['open', 'Surprised'], ['fangs', 'Fangs'], ['none', 'None']],
  beard: [['none', 'None'], ['stubble', 'Stubble'], ['mustache', 'Moustache'], ['goatee', 'Goatee'], ['full', 'Full Beard']],
  marks: [['none', 'None'], ['freckles', 'Freckles'], ['blush', 'Blush'], ['scar', 'Scar'], ['paint', 'War Paint'], ['mask', 'Bandit Mask'], ['bandana', 'Bandana']],
  hair: [['messy', 'Messy'], ['short', 'Short'], ['buzz', 'Buzz Cut'], ['spiky', 'Spiky'], ['swoop', 'Side Swoop'], ['curly', 'Curly'], ['afro', 'Afro'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['bun', 'Bun'], ['braids', 'Braids'], ['mohawk', 'Mohawk'], ['bald', 'Bald']],
  top: [['jacket', 'Open Jacket'], ['tee', 'T-Shirt'], ['long', 'Long Sleeve'], ['hoodie', 'Hoodie'], ['stripes', 'Striped'], ['flannel', 'Flannel'], ['varsity', 'Varsity'], ['suit', 'Suit & Tie'], ['overalls', 'Overalls'], ['ninja', 'Ninja'], ['astronaut', 'Astronaut'], ['robot', 'Robot'], ['tank', 'Tank Top'], ['onesie', 'Onesie'], ['dress', 'Dress'], ['knight', 'Knight'], ['coat', 'Long Coat'], ['vest', 'Vest'], ['puffer', 'Puffer Jacket']],
  emblem: [['none', 'None'], ['star', 'Star'], ['heart', 'Heart'], ['bolt', 'Lightning'], ['skull', 'Skull'], ['smile', 'Smiley'], ['j', 'Letter J'], ['flame', 'Flame'], ['wave', 'Wave'], ['number', 'Number 7']],
  legs: [['jeans', 'Jeans'], ['shorts', 'Shorts'], ['track', 'Track Pants'], ['cargo', 'Cargo'], ['ripped', 'Ripped Jeans'], ['armor', 'Plated']],
  hat: [['none', 'None'], ['cap', 'Cap'], ['backcap', 'Backwards Cap'], ['beanie', 'Beanie'], ['headphones', 'Headphones'], ['crown', 'Crown'], ['tophat', 'Top Hat'], ['cowboy', 'Cowboy Hat'], ['wizard', 'Wizard Hat'], ['viking', 'Viking Helmet'], ['cat', 'Cat Ears'], ['bunny', 'Bunny Ears'], ['party', 'Party Hat'], ['santa', 'Winter Hat'], ['horns', 'Horns'], ['halo', 'Halo'], ['propeller', 'Propeller Cap'], ['hood', 'Hood'], ['frog', 'Frog Hood'], ['panda', 'Panda Hood'], ['shark', 'Shark Hood'], ['dino', 'Dino Hood'], ['fox', 'Fox Hood'], ['chick', 'Chick Hood'], ['chef', 'Chef Hat'], ['pirate', 'Pirate Hat'], ['helm', 'Knight Helmet'], ['flowers', 'Flower Crown'], ['pumpkin', 'Pumpkin Head']],
  glasses: [['none', 'None'], ['round', 'Round'], ['square', 'Square'], ['shades', 'Shades'], ['goggles', 'Goggles'], ['visor', 'Visor'], ['eyepatch', 'Eyepatch']],
  back: [['none', 'None'], ['cape', 'Cape'], ['backpack', 'Backpack'], ['wings', 'Feather Wings'], ['dragon', 'Dragon Wings'], ['jetpack', 'Jetpack'], ['shell', 'Turtle Shell'], ['katanas', 'Twin Blades']],
};

export const DEFAULT_LOOK = {
  skin: '#dba57e', eyes: '#5c8f3c', eyeStyle: 'normal', brows: 'normal', mouth: 'smile', beard: 'none', marks: 'freckles',
  hair: 'messy', hairColor: '#6b4428', top: 'jacket', topColor: '#35639f', topColor2: '#ece4d2', emblem: 'none',
  legs: 'jeans', legColor: '#39404f', shoes: '#6e4526', hat: 'none', hatColor: '#b03a3a', glasses: 'none', glassesColor: '#1e2026',
  back: 'none', backColor: '#b03a3a', slim: false, file: null,
};

export const PRESETS = [
  ['Jacob', {}],
  ['Skater', { hair: 'swoop', hairColor: '#e8c86a', eyes: '#3a6aa8', top: 'hoodie', topColor: '#d45c95', topColor2: '#f3e7c0', emblem: 'bolt', legs: 'ripped', legColor: '#3a5a86', shoes: '#ece4d2', hat: 'backcap', hatColor: '#1e2026', marks: 'none', mouth: 'grin' }],
  ['Astronaut', { hair: 'short', hairColor: '#17120f', skin: '#87532f', eyes: '#2b1d14', top: 'astronaut', topColor: '#ece4d2', topColor2: '#e07b2e', legs: 'track', legColor: '#d8d8dc', shoes: '#8d939c', back: 'jetpack', backColor: '#8d939c', marks: 'none' }],
  ['Ninja', { hair: 'ponytail', hairColor: '#17120f', skin: '#f6cfae', eyes: '#6b4428', eyeStyle: 'angry', top: 'ninja', topColor: '#1e2026', topColor2: '#b03a3a', legs: 'cargo', legColor: '#1e2026', shoes: '#1e2026', marks: 'bandana', back: 'katanas', backColor: '#b03a3a', mouth: 'flat' }],
  ['Frog hoodie', { hair: 'long', hairColor: '#6b4428', skin: '#f6cfae', eyes: '#5c8f3c', eyeStyle: 'big', top: 'hoodie', topColor: '#5fae4a', topColor2: '#e8f0b8', legs: 'shorts', legColor: '#35639f', shoes: '#ece4d2', hat: 'frog', hatColor: '#5fae4a', marks: 'blush', slim: true }],
  ['Knight', { hair: 'short', hairColor: '#96602f', skin: '#e8b98f', eyes: '#3a6aa8', top: 'knight', topColor: '#a4abb6', topColor2: '#b03a3a', legs: 'armor', legColor: '#8d939c', shoes: '#6a7078', hat: 'helm', hatColor: '#b03a3a', marks: 'none', mouth: 'flat', back: 'cape', backColor: '#b03a3a' }],
  ['Royal', { hair: 'long', hairColor: '#b3431f', skin: '#ffe0c8', eyes: '#4cb8c0', top: 'dress', topColor: '#7a4fb0', topColor2: '#d0a030', legs: 'track', legColor: '#46285e', shoes: '#d0a030', hat: 'crown', hatColor: '#d0a030', back: 'cape', backColor: '#7a4fb0', marks: 'blush', slim: true }],
  ['Panda', { hair: 'curly', hairColor: '#17120f', skin: '#643a20', eyes: '#2b1d14', eyeStyle: 'big', top: 'onesie', topColor: '#1e2026', topColor2: '#f3f1ea', legs: 'track', legColor: '#1e2026', shoes: '#1e2026', hat: 'panda', hatColor: '#f3f1ea', marks: 'none' }],
  ['Pirate', { hair: 'long', hairColor: '#17120f', skin: '#c68a5e', eyes: '#6b4428', top: 'vest', topColor: '#7a2020', topColor2: '#d0a030', legs: 'ripped', legColor: '#4a4f5a', shoes: '#1e2026', hat: 'pirate', hatColor: '#1e2026', glasses: 'eyepatch', beard: 'full', marks: 'none', mouth: 'grin' }],
  ['Farmer', { hair: 'braids', hairColor: '#c98f45', skin: '#e8b98f', top: 'overalls', topColor: '#b03a3a', topColor2: '#3a5a86', legs: 'jeans', legColor: '#3a5a86', shoes: '#6e4526', hat: 'cowboy', hatColor: '#c98f45' }],
  ['Robot', { skin: '#8d939c', hair: 'bald', eyes: '#4cb8c0', eyeStyle: 'robot', brows: 'none', mouth: 'none', marks: 'none', top: 'robot', topColor: '#8d939c', topColor2: '#e07b2e', legs: 'armor', legColor: '#6a7078', shoes: '#4a4f5a', hat: 'headphones', hatColor: '#e07b2e' }],
  ['Shark onesie', { hair: 'messy', hairColor: '#3c7bd6', skin: '#dba57e', eyes: '#3a6aa8', eyeStyle: 'happy', top: 'onesie', topColor: '#5a86a8', topColor2: '#eef2f4', legs: 'track', legColor: '#5a86a8', shoes: '#49708e', hat: 'shark', hatColor: '#5a86a8', marks: 'none', mouth: 'grin' }],
  ['Wizard', { hair: 'long', hairColor: '#d8d8dc', skin: '#f6cfae', eyes: '#9a5cc8', beard: 'full', brows: 'thick', top: 'coat', topColor: '#3a3fa0', topColor2: '#d0a030', legs: 'track', legColor: '#2a2d70', shoes: '#6e4526', hat: 'wizard', hatColor: '#3a3fa0', marks: 'none' }],
  ['Dragon kid', { skin: '#8fbf6a', hair: 'mohawk', hairColor: '#38b06a', eyes: '#e0a030', eyeStyle: 'angry', mouth: 'fangs', top: 'varsity', topColor: '#1e2026', topColor2: '#38b06a', emblem: 'flame', legs: 'cargo', legColor: '#2a303d', shoes: '#b03a3a', hat: 'horns', hatColor: '#ece4d2', back: 'dragon', backColor: '#38b06a', marks: 'none' }],
  ['Gamer', { hair: 'messy', hairColor: '#17120f', skin: '#a86d45', eyes: '#38b06a', top: 'hoodie', topColor: '#1e2026', topColor2: '#38e07a', emblem: 'number', legs: 'track', legColor: '#1e2026', shoes: '#38b06a', hat: 'headphones', hatColor: '#38b06a', marks: 'none' }],
  ['Fox', { hair: 'bun', hairColor: '#b3431f', skin: '#ffe0c8', eyes: '#6b4428', eyeStyle: 'big', top: 'onesie', topColor: '#d8752e', topColor2: '#f6ead8', legs: 'track', legColor: '#d8752e', shoes: '#3a2418', hat: 'fox', hatColor: '#d8752e', marks: 'freckles', slim: true }],
  ['Superhero', { hair: 'swoop', hairColor: '#17120f', skin: '#c68a5e', eyes: '#3a6aa8', eyeStyle: 'angry', top: 'long', topColor: '#1f5fc0', topColor2: '#e8b820', emblem: 'bolt', legs: 'track', legColor: '#1f5fc0', shoes: '#d83030', marks: 'mask', back: 'cape', backColor: '#d83030', mouth: 'smile' }],
  ['Chef', { hair: 'short', hairColor: '#3a2418', skin: '#e8b98f', eyes: '#6b4428', beard: 'mustache', top: 'coat', topColor: '#f3f1ea', topColor2: '#d83030', legs: 'track', legColor: '#4a4f5a', shoes: '#1e2026', hat: 'chef', hatColor: '#f3f1ea', marks: 'blush' }],
  ['Dino', { hair: 'buzz', hairColor: '#6b4428', skin: '#87532f', eyes: '#2b1d14', eyeStyle: 'happy', top: 'onesie', topColor: '#3b9a5a', topColor2: '#f0dc88', legs: 'track', legColor: '#3b9a5a', shoes: '#2c7a44', hat: 'dino', hatColor: '#3b9a5a', marks: 'none', mouth: 'grin' }],
  ['Rock star', { hair: 'mohawk', hairColor: '#d24a8e', skin: '#ffe0c8', eyes: '#3a6aa8', top: 'jacket', topColor: '#1e2026', topColor2: '#d45c95', emblem: 'skull', legs: 'ripped', legColor: '#2a303d', shoes: '#b03a3a', glasses: 'shades', marks: 'none', mouth: 'flat' }],
  ['Garden', { hair: 'long', hairColor: '#e8c86a', skin: '#f6cfae', eyes: '#5c8f3c', top: 'dress', topColor: '#f3a8c0', topColor2: '#f6f2e4', legs: 'track', legColor: '#f3a8c0', shoes: '#b8708c', hat: 'flowers', hatColor: '#f07a9a', marks: 'blush', slim: true }],
  ['Explorer', { hair: 'ponytail', hairColor: '#3a2418', skin: '#a86d45', eyes: '#6b4428', top: 'vest', topColor: '#7a6a3c', topColor2: '#c8a860', legs: 'cargo', legColor: '#8a7a50', shoes: '#6e4526', hat: 'cowboy', hatColor: '#8a6a3c', back: 'backpack', backColor: '#5a6a3a', marks: 'none', slim: true }],
  ['Spook', { skin: '#b79ad8', hair: 'spiky', hairColor: '#17120f', eyes: '#e0a030', eyeStyle: 'robot', mouth: 'fangs', brows: 'none', top: 'coat', topColor: '#1e2026', topColor2: '#7a4fb0', legs: 'ripped', legColor: '#2a2430', shoes: '#1e2026', hat: 'pumpkin', hatColor: '#e07b2e', marks: 'none' }],
  ['Snow day', { hair: 'braids', hairColor: '#17120f', skin: '#c68a5e', eyes: '#2b1d14', top: 'puffer', topColor: '#4cb0d8', topColor2: '#f3f1ea', legs: 'track', legColor: '#35506e', shoes: '#ece4d2', hat: 'beanie', hatColor: '#d45c95', marks: 'blush', slim: true }],
  ['Zombie', { skin: '#8fbf6a', hair: 'bald', eyes: '#1e2026', eyeStyle: 'sleepy', mouth: 'open', brows: 'none', top: 'tee', topColor: '#3c8c96', topColor2: '#2a5a60', legs: 'ripped', legColor: '#45408a', shoes: '#4a4f5a', marks: 'scar' }],
  ['Angel', { hair: 'curly', hairColor: '#f3e7c0', skin: '#643a20', eyes: '#e0a030', top: 'dress', topColor: '#f3f1ea', topColor2: '#d0a030', legs: 'track', legColor: '#ece4d2', shoes: '#d0a030', hat: 'halo', hatColor: '#d0a030', back: 'wings', backColor: '#f6f4ee', marks: 'none', slim: true }],
  ['Viking', { hair: 'braids', hairColor: '#c98f45', skin: '#f6cfae', eyes: '#3a6aa8', beard: 'full', brows: 'thick', top: 'vest', topColor: '#6e4526', topColor2: '#8d939c', legs: 'cargo', legColor: '#5a4a34', shoes: '#3a2418', hat: 'viking', hatColor: '#8d939c', marks: 'none', mouth: 'flat' }],
  ['Diver', { hair: 'short', hairColor: '#96602f', skin: '#dba57e', eyes: '#4cb8c0', top: 'long', topColor: '#1e2a38', topColor2: '#2ba3a8', emblem: 'wave', legs: 'track', legColor: '#1e2a38', shoes: '#e0a030', glasses: 'goggles', glassesColor: '#2ba3a8', back: 'jetpack', backColor: '#e0a030', marks: 'none' }],
  ['Chick', { hair: 'swoop', hairColor: '#c98f45', skin: '#ffe0c8', eyes: '#2b1d14', eyeStyle: 'big', top: 'onesie', topColor: '#f4cf48', topColor2: '#fff2c0', legs: 'track', legColor: '#f4cf48', shoes: '#e88a2a', hat: 'chick', hatColor: '#f4cf48', marks: 'blush', mouth: 'open' }],
  ['Agent', { hair: 'afro', hairColor: '#17120f', skin: '#643a20', eyes: '#2b1d14', top: 'suit', topColor: '#1e2026', topColor2: '#b03a3a', legs: 'track', legColor: '#1e2026', shoes: '#1e2026', glasses: 'shades', glassesColor: '#1e2026', marks: 'none', mouth: 'flat' }],
  ['Cat', { hair: 'short', hairColor: '#8a4fd0', skin: '#f6cfae', eyes: '#9a5cc8', eyeStyle: 'happy', top: 'stripes', topColor: '#1e2026', topColor2: '#8a4fd0', legs: 'ripped', legColor: '#1e2026', shoes: '#8a4fd0', hat: 'cat', hatColor: '#1e2026', marks: 'blush', slim: true }],
  ['Lumberjack', { hair: 'short', hairColor: '#6b4428', skin: '#dba57e', eyes: '#5c8f3c', beard: 'full', brows: 'thick', top: 'flannel', topColor: '#b03a3a', topColor2: '#1e2026', legs: 'jeans', legColor: '#35506e', shoes: '#6e4526', hat: 'beanie', hatColor: '#35506e', marks: 'none' }],
];

const HEX = /^#[0-9a-f]{6}$/i;
// anything that is not a known choice falls back to the default (looks also arrive from other players)
export function normalizeLook(q) {
  const o = Object.assign({}, DEFAULT_LOOK);
  if (!q || typeof q !== 'object') return o;
  for (const k in DEFAULT_LOOK) {
    const v = q[k];
    if (OPTIONS[k]) { if (OPTIONS[k].some(c => c[0] === v)) o[k] = v; }
    else if (k === 'slim') o.slim = !!v;
    else if (k === 'file') o.file = typeof v === 'string' && v.length < 40000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null;
    else if (typeof v === 'string' && HEX.test(v)) o[k] = v.toLowerCase();
  }
  return o;
}
export function randomLook(rng = Math.random) {
  const pick = (a) => a[Math.floor(rng() * a.length)], o = {};
  for (const k in OPTIONS) o[k] = pick(OPTIONS[k])[0];
  for (const [k, l] of [['skin', SKIN_TONES.slice(0, 9)], ['eyes', EYE_COLORS], ['hairColor', HAIR_COLORS], ['topColor', CLOTH_COLORS], ['topColor2', CLOTH_COLORS], ['legColor', CLOTH_COLORS], ['shoes', CLOTH_COLORS], ['hatColor', CLOTH_COLORS], ['glassesColor', CLOTH_COLORS], ['backColor', CLOTH_COLORS]]) o[k] = pick(l);
  // most people are not wearing everything at once
  if (rng() < 0.45) o.hat = 'none'; if (rng() < 0.6) o.glasses = 'none'; if (rng() < 0.5) o.back = 'none'; if (rng() < 0.6) o.beard = 'none'; if (rng() < 0.5) o.marks = 'none';
  if (o.eyeStyle === 'robot' && rng() < 0.8) o.eyeStyle = 'normal';
  if (o.mouth === 'none') o.mouth = 'smile';
  return normalizeLook(o);
}

// ---------------------------------------------------------------- 64x64 layout: [u, v, width, height, depth]
export function skinLayout(slim) {
  const a = slim ? 3 : 4;
  return {
    head: [0, 0, 8, 8, 8], hat: [32, 0, 8, 8, 8], body: [16, 16, 8, 12, 4], jacket: [16, 32, 8, 12, 4],
    armR: [40, 16, a, 12, 4], sleeveR: [40, 32, a, 12, 4], armL: [32, 48, a, 12, 4], sleeveL: [48, 48, a, 12, 4],
    legR: [0, 16, 4, 12, 4], pantR: [0, 32, 4, 12, 4], legL: [16, 48, 4, 12, 4], pantL: [0, 48, 4, 12, 4],
  };
}
const faceRect = ([u, v, w, h, d], f) => f === 'front' ? [u + d, v + d, w, h] : f === 'right' ? [u, v + d, d, h] : f === 'left' ? [u + d + w, v + d, d, h]
  : f === 'back' ? [u + 2 * d + w, v + d, w, h] : f === 'top' ? [u + d, v, w, d] : [u + d + w, v, w, d];
const SIDES = ['front', 'right', 'back', 'left'];

const rgb = (h) => { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
const hash = (x, y) => { let n = Math.imul(x * 374761393 + y * 668265263, 1274126177); n ^= n >>> 13; n = Math.imul(n, 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

class Painter {
  constructor(slim) { this.L = skinLayout(slim); this.d = new Uint8ClampedArray(64 * 64 * 4); }
  // x from the left and y from the top of a face, exactly as it looks when you face that side
  px(part, face, x, y, c, vary = 0.09) {
    const [u, v, w, h] = faceRect(this.L[part], face);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const X = u + x, Y = v + y, i = (Y * 64 + X) * 4, k = 1 + (hash(X, Y) - 0.5) * vary;
    this.d[i] = c[0] * k; this.d[i + 1] = c[1] * k; this.d[i + 2] = c[2] * k; this.d[i + 3] = 255;
  }
  rect(part, face, x0, y0, x1, y1, c, vary) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.px(part, face, x, y, c, vary); }
  // a band running right round a part, slightly shaded at the sides and the back
  band(part, y0, y1, c, vary) {
    const [, , w, , d] = this.L[part];
    for (const f of SIDES) this.rect(part, f, 0, y0, (f === 'front' || f === 'back' ? w : d) - 1, y1, f === 'front' ? c : mul(c, f === 'back' ? 0.95 : 0.9), vary);
  }
  cap(part, face, c, vary) { const [, , w, h] = faceRect(this.L[part], face); this.rect(part, face, 0, 0, w - 1, h - 1, c, vary); }
  all(part, c, vary) { this.band(part, 0, this.L[part][3] - 1, c, vary); this.cap(part, 'top', mul(c, 1.05), vary); this.cap(part, 'bottom', mul(c, 0.72), vary); }
  // rows of letters painted on a face: each letter is a key of `pal`, a space leaves the pixel alone
  art(part, face, x, y, rows, pal, vary = 0.05) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) this.px(part, face, x + i, y + j, pal[r[i]], vary); }); }
}

const EMBLEM = {
  star: ['  y  ', 'yyyyy', ' yyy ', ' y y '], heart: ['r r', 'rrr', ' r '].map(s => ' ' + s), bolt: ['  y', ' yy', 'yy ', ' y '].map(s => ' ' + s),
  skull: ['www', 'kwk', 'www', 'w w'].map(s => ' ' + s), smile: ['yyyy', 'kyyk', 'yyyy', 'ykky'], j: [' ww', '  w', 'w w', ' w '].map(s => ' ' + s),
  flame: ['  o ', ' oy ', 'oyyo', ' yy '], wave: ['  bb', ' b  ', 'bb b', 'bbbb'], number: ['www', '  w', ' w ', ' w '].map(s => ' ' + s),
};

export function paintSkin(look) {
  const o = normalizeLook(look), P = new Painter(o.slim);
  const sk = rgb(o.skin), skD = mul(sk, 0.86), skDD = mul(sk, 0.68), hr = rgb(o.hairColor), hrD = mul(hr, 0.76), hrL = mix(hr, [255, 240, 210], 0.16);
  const aw = P.L.armR[2];

  // ---- bare body
  P.all('head', sk, 0.05); P.cap('head', 'bottom', skD);
  P.all('body', sk, 0.05);
  for (const s of ['R', 'L']) { P.all('arm' + s, sk, 0.05); P.all('leg' + s, sk, 0.05); P.band('arm' + s, 11, 11, skD); }
  P.rect('head', 'front', 0, 7, 7, 7, skD, 0.04);
  for (const f of ['right', 'left']) P.rect('head', f, 3, 4, 4, 5, skD, 0.03);                         // ears

  // ---- face
  const ey = rgb(o.eyes), W = [246, 246, 246], K = [26, 20, 18], brow = mul(hr, 0.7);
  const E = (x, y, c) => P.px('head', 'front', x, y, c, 0.02);
  switch (o.eyeStyle) {
    case 'big': for (const y of [3, 4]) { E(1, y, W); E(2, y, y === 3 ? mul(ey, 1.15) : mul(ey, 0.8)); E(5, y, y === 3 ? mul(ey, 1.15) : mul(ey, 0.8)); E(6, y, W); } break;
    case 'sleepy': E(1, 4, skDD); E(2, 4, mul(ey, 0.7)); E(5, 4, mul(ey, 0.7)); E(6, 4, skDD); break;
    case 'happy': E(1, 4, K); E(2, 3, K); E(5, 3, K); E(6, 4, K); break;
    case 'robot': for (const x of [1, 2, 5, 6]) E(x, 4, mix(ey, [255, 255, 255], x === 2 || x === 5 ? 0.55 : 0.2)); for (const x of [0, 3, 4, 7]) E(x, 4, K); break;
    default: E(1, 4, W); E(2, 4, ey); E(5, 4, ey); E(6, 4, W);
  }
  const by = o.eyeStyle === 'big' || o.eyeStyle === 'happy' ? 2 : 3;
  if (o.brows !== 'none' && o.eyeStyle !== 'robot') {
    const bc = mix(brow, sk, o.brows === 'thick' ? 0 : 0.35);
    E(1, by, bc); E(2, by, bc); E(5, by, bc); E(6, by, bc);
    if (o.brows === 'thick') { E(0, by, bc); E(7, by, bc); }
    if (o.eyeStyle === 'angry') { E(1, by, skD); E(6, by, skD); E(3, by, bc); E(4, by, bc); E(0, by - 1, bc); E(7, by - 1, bc); }
  }
  E(3, 5, skD); E(4, 5, skD);
  const lip = mix(skDD, [150, 40, 40], 0.4);
  if (o.mouth === 'smile') { const c = mix(sk, lip, 0.45); E(2, 6, c); E(3, 6, lip); E(4, 6, lip); E(5, 6, c); }
  else if (o.mouth === 'flat') { E(3, 6, lip); E(4, 6, lip); }
  else if (o.mouth === 'grin') { E(2, 6, W); E(3, 6, W); E(4, 6, W); E(5, 6, W); E(1, 6, lip); E(6, 6, lip); for (const x of [2, 3, 4, 5]) E(x, 7, lip); }
  else if (o.mouth === 'open') { E(3, 6, K); E(4, 6, K); E(3, 7, [170, 60, 60]); E(4, 7, [170, 60, 60]); }
  else if (o.mouth === 'fangs') { for (const x of [2, 3, 4, 5]) E(x, 6, K); E(2, 7, W); E(5, 7, W); }
  const bd = mul(hr, 0.86);
  if (o.beard === 'stubble') { for (let x = 0; x < 8; x++) { E(x, 7, mix(sk, brow, 0.32)); if (x < 2 || x > 5) E(x, 6, mix(sk, brow, 0.25)); } }
  else if (o.beard === 'mustache') { for (const x of [2, 3, 4, 5]) P.px('hat', 'front', x, 5, bd); P.px('hat', 'front', 1, 6, bd); P.px('hat', 'front', 6, 6, bd); }
  else if (o.beard === 'goatee') { for (const x of [2, 3, 4, 5]) E(x, 5, bd); E(2, 6, bd); E(5, 6, bd); for (const x of [2, 3, 4, 5]) { E(x, 7, bd); P.px('hat', 'front', x, 7, bd); } }
  else if (o.beard === 'full') {
    for (const x of [0, 1, 2, 3, 4, 5, 6, 7]) { if (x !== 3 && x !== 4) E(x, 5, bd); if (x !== 3 && x !== 4) E(x, 6, bd); E(x, 7, bd); P.px('hat', 'front', x, 7, bd); }
    P.px('hat', 'front', 0, 6, bd); P.px('hat', 'front', 7, 6, bd); E(3, 6, lip); E(4, 6, lip);
    for (const f of ['right', 'left']) for (let x = f === 'right' ? 4 : 0; x <= (f === 'right' ? 7 : 3); x++) for (const y of [5, 6, 7]) P.px('head', f, x, y, mul(bd, 0.92));
    P.cap('head', 'bottom', mul(bd, 0.8));
  }
  if (o.marks === 'freckles') { const f = mix(sk, [120, 60, 30], 0.32); E(1, 5, f); E(6, 5, f); E(0, 6, f); E(7, 6, f); }
  else if (o.marks === 'blush') { const f = mix(sk, [235, 80, 90], 0.4); E(0, 5, f); E(1, 5, f); E(6, 5, f); E(7, 5, f); }
  else if (o.marks === 'scar') { const f = mix(sk, [140, 40, 40], 0.55); E(6, 2, f); E(6, 3, f); E(6, 5, f); E(5, 6, f); }
  else if (o.marks === 'paint') { const f = rgb(o.topColor); for (const x of [0, 1, 6, 7]) { E(x, 5, f); } E(1, 6, W); E(6, 6, W); }
  else if (o.marks === 'mask') { const m = [28, 28, 34]; for (const y of [3, 4]) { for (let x = 0; x < 8; x++) if (!(y === 4 && (x === 1 || x === 2 || x === 5 || x === 6))) E(x, y, m); for (const f of ['right', 'left', 'back']) P.rect('head', f, 0, y, 7, y, m); } }
  else if (o.marks === 'bandana') { const m = rgb(o.topColor2); for (let y = 5; y < 8; y++) { P.rect('hat', 'front', 0, y, 7, y, mul(m, y === 6 ? 0.9 : 1)); for (const f of ['right', 'left', 'back']) P.rect('hat', f, 0, y, 7, y, mul(m, 0.88)); } }

  // ---- hair: how many rows of hair hang down each column, for the front, the two sides (front edge first) and the back
  const H = {
    messy: { f: [3, 2, 2, 1, 2, 1, 2, 3], s: [3, 3, 4, 4, 5, 5, 6, 6], b: [6, 7, 6, 6, 7, 6, 7, 6], up: 1 },
    short: { f: [2, 2, 1, 1, 1, 1, 2, 2], s: [3, 3, 3, 4, 4, 5, 5, 5], b: [5, 5, 5, 5, 5, 5, 5, 5], up: 1 },
    buzz: { f: [1, 1, 1, 1, 1, 1, 1, 1], s: [2, 2, 3, 3, 4, 4, 4, 4], b: [4, 4, 4, 4, 4, 4, 4, 4], thin: 0.35 },
    spiky: { f: [2, 1, 2, 1, 1, 2, 1, 2], s: [3, 3, 4, 3, 4, 4, 5, 5], b: [5, 6, 5, 6, 5, 6, 5, 6], up: 1 },
    swoop: { f: [1, 1, 2, 2, 3, 3, 4, 4], s: [4, 4, 4, 5, 5, 5, 6, 6], b: [6, 6, 6, 6, 6, 6, 6, 6], up: 1 },
    curly: { f: [3, 2, 3, 2, 2, 3, 2, 3], s: [5, 5, 5, 6, 6, 6, 7, 7], b: [7, 7, 7, 7, 7, 7, 7, 7], up: 1 },
    afro: { f: [2, 2, 2, 2, 2, 2, 2, 2], s: [4, 4, 5, 5, 6, 6, 7, 7], b: [7, 7, 7, 7, 7, 7, 7, 7] },
    long: { f: [4, 2, 1, 1, 1, 1, 2, 4], s: [8, 8, 8, 8, 8, 8, 8, 8], b: [8, 8, 8, 8, 8, 8, 8, 8], up: 1, down: 5 },
    ponytail: { f: [3, 2, 1, 1, 1, 2, 2, 3], s: [5, 4, 4, 4, 5, 5, 5, 5], b: [6, 6, 6, 6, 6, 6, 6, 6], up: 1 },
    bun: { f: [3, 2, 2, 1, 1, 1, 2, 3], s: [5, 4, 4, 4, 5, 5, 5, 5], b: [6, 6, 6, 6, 6, 6, 6, 6], up: 1 },
    braids: { f: [3, 2, 1, 1, 1, 1, 2, 3], s: [6, 6, 5, 5, 6, 6, 7, 7], b: [7, 7, 7, 6, 6, 7, 7, 7], up: 1 },
    mohawk: { f: [0, 0, 0, 1, 1, 0, 0, 0], s: [1, 1, 1, 1, 1, 1, 1, 1], b: [0, 0, 0, 7, 7, 0, 0, 0], thin: 0.72, strip: true },
  }[o.hair];
  if (H) {
    const col = (x, y, top) => { const r = hash(x * 7 + 3, 91); return H.thin ? mix(hr, sk, H.thin) : y === top ? hrD : r > 0.7 ? hrL : r < 0.3 ? hrD : hr; };
    const put = (part, face, n, x, extra = 0) => { for (let y = 0; y < Math.min(8, n + extra); y++) P.px(part, face, x, y, col(x, y, n - 1)); };
    for (let x = 0; x < 8; x++) {
      put('head', 'front', H.f[x], x); put('head', 'back', H.b[x], x);
      put('head', 'right', H.s[7 - x], x); put('head', 'left', H.s[x], x);
      if (H.up) { put('hat', 'front', Math.max(1, H.f[x] - (x % 2)), x); put('hat', 'back', H.b[x] - (x % 2), x); put('hat', 'right', H.s[7 - x] - (x % 2), x); put('hat', 'left', H.s[x] - (x % 2), x); }
      for (let y = 0; y < 8; y++) if (!H.strip || x === 3 || x === 4) { P.px('head', 'top', x, y, H.thin && !H.strip ? mix(hr, sk, H.thin) : hash(x, y + 40) > 0.6 ? hrL : hr); if (H.up) P.px('hat', 'top', x, y, hash(x, y + 50) > 0.55 ? hrL : hr); }
    }
    if (H.strip) for (let y = 0; y < 8; y++) for (const x of [0, 1, 2, 5, 6, 7]) P.px('head', 'top', x, y, mix(hr, sk, 0.8));
    // ears stay visible under short hair
    if (H.down) for (let y = 0; y < H.down; y++) for (let x = 0; x < 8; x++) if (y < H.down - (x % 3 === 1 ? 1 : 0)) P.px('jacket', 'back', x, y, col(x, y, H.down - 1));
  }

  // ---- legs and shoes
  const lg = rgb(o.legColor), lgD = mul(lg, 0.84), lgL = mix(lg, [255, 255, 255], 0.14), sh = rgb(o.shoes), shD = mul(sh, 0.68), shL = mix(sh, [255, 255, 255], lum(sh) > 150 ? 0.4 : 0.22);
  for (const s of ['R', 'L']) {
    const L = 'leg' + s, len = o.legs === 'shorts' ? 5 : 11;
    P.band(L, 0, len - 1, lg); P.cap(L, 'top', lg);
    P.band(L, 0, 0, lgD);
    const out = s === 'R' ? 'right' : 'left';
    if (o.legs === 'jeans' || o.legs === 'ripped') { for (let y = 1; y < len; y++) P.px(L, out, 1, y, y % 2 ? lgL : lg); P.rect(L, 'front', 1, 5, 2, 6, lgL); P.px(L, 'back', 1, 1, lgL); P.px(L, 'back', 2, 1, lgL); }
    if (o.legs === 'ripped') { P.rect(L, 'front', 0, 5, 2, 5, sk); P.rect(L, 'front', 1, 6, 3, 6, mul(sk, 0.93)); P.px(L, 'front', 3, 3, [230, 230, 235]); }
    if (o.legs === 'track') for (let y = 0; y < len; y++) { P.px(L, out, 1, y, [240, 240, 244]); P.px(L, out, 2, y, [240, 240, 244]); }
    if (o.legs === 'cargo') { P.rect(L, out, 0, 3, 2, 6, lgD); P.rect(L, out, 0, 3, 2, 3, lgL); for (let y = 1; y < 10; y += 4) P.px(L, 'front', 1, y, lgD); }
    if (o.legs === 'armor') { P.rect(L, 'front', 0, 4, 3, 6, lgL); P.band(L, 7, 7, lgD); P.band(L, 3, 3, lgD); P.px(L, 'front', 1, 5, rgb(o.topColor2)); P.px(L, 'front', 2, 5, rgb(o.topColor2)); }
    if (o.legs === 'shorts') { P.band(L, 4, 4, lgD); P.band(L, 7, 8, [236, 236, 240]); }
    P.band(L, 9, 11, sh); P.band(L, 11, 11, shD); P.cap(L, 'bottom', shD);
    P.rect(L, 'front', 1, 9, 2, 9, shL); P.rect(L, 'front', 1, 10, 2, 10, mul(sh, 1.12)); P.band(L, 8, 8, o.legs === 'shorts' ? [236, 236, 240] : lgD);
  }

  // ---- tops
  const a = rgb(o.topColor), aD = mul(a, 0.82), aL = mix(a, [255, 255, 255], 0.16), b = rgb(o.topColor2), bD = mul(b, 0.84), belt = [74, 48, 30], buckle = [214, 172, 72];
  const arms = (fn) => { for (const s of ['R', 'L']) fn('arm' + s, 'sleeve' + s, s === 'R' ? 'right' : 'left'); };
  const sleeve = (n, c = a, cuff = null) => arms((A) => { P.band(A, 0, n - 1, c); P.cap(A, 'top', mul(c, 1.04)); if (cuff) P.band(A, n - 1, n - 1, cuff); });
  const torso = (c) => { P.band('body', 0, 11, c); P.cap('body', 'top', c); P.cap('body', 'bottom', mul(c, 0.8)); };
  const neck = (d = 1) => { P.rect('body', 'front', 3, 0, 4, d - 1, skD); };
  const withBelt = () => { P.band('body', 11, 11, belt); P.rect('body', 'front', 3, 11, 4, 11, buckle, 0.02); };
  switch (o.top) {
    case 'tee': torso(a); sleeve(4, a, aD); neck(); P.band('body', 10, 10, aD); withBelt(); break;
    case 'tank': torso(a); neck(2); P.rect('body', 'front', 0, 0, 0, 1, sk); P.rect('body', 'front', 7, 0, 7, 1, sk); P.rect('body', 'back', 0, 0, 1, 1, sk); P.rect('body', 'back', 6, 0, 7, 1, sk); P.rect('body', 'front', 0, 9, 7, 9, b); withBelt(); break;
    case 'long': torso(a); sleeve(10, a, b); neck(); P.rect('body', 'front', 2, 0, 2, 0, b); P.rect('body', 'front', 5, 0, 5, 0, b); withBelt(); break;
    case 'stripes': torso(a); sleeve(10, a, aD); for (const y of [1, 3, 5, 7, 9]) P.band('body', y, y, b); arms((A) => { for (const y of [1, 3, 5, 7]) P.band(A, y, y, b); }); neck(); withBelt(); break;
    case 'flannel': torso(a); sleeve(10, a, aD);
      for (const f of SIDES) for (let y = 0; y < 11; y++) for (let x = 0; x < 8; x++) { const g = (x % 3 === 1 ? 1 : 0) + (y % 3 === 1 ? 1 : 0); if (g) P.px('body', f, x, y, mix(a, b, g * 0.36)); }
      arms((A) => { for (const f of SIDES) for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) { const g = (x % 3 === 1 ? 1 : 0) + (y % 3 === 1 ? 1 : 0); if (g) P.px(A, f, x, y, mix(a, b, g * 0.36)); } });
      neck(); for (let y = 2; y < 11; y += 2) P.px('body', 'front', 4, y, [235, 228, 210]); withBelt(); break;
    case 'jacket': case 'varsity': {
      torso(a); const v = o.top === 'varsity';
      sleeve(10, v ? b : a, v ? aD : b); P.rect('body', 'front', 2, 0, 5, 10, v ? [238, 236, 230] : b); neck(2);
      for (let y = 0; y < 11; y++) { P.px('body', 'front', 2, y, aD); P.px('body', 'front', 5, y, aD); P.px('jacket', 'front', 1, y, a); P.px('jacket', 'front', 6, y, a); P.px('jacket', 'front', 0, y, a); P.px('jacket', 'front', 7, y, a); }
      P.rect('jacket', 'front', 0, 7, 1, 8, aD); P.rect('jacket', 'front', 6, 7, 7, 8, aD);
      for (const f of ['right', 'left']) P.rect('jacket', f, 0, 0, 3, 10, mul(a, 0.9)); P.rect('jacket', 'back', 0, 0, 7, 10, mul(a, 0.95));
      if (v) { P.rect('jacket', 'front', 0, 10, 1, 10, b); P.rect('jacket', 'front', 6, 10, 7, 10, b); for (const f of ['right', 'left', 'back']) P.rect('jacket', f, 0, 10, 7, 10, b); }
      else { P.rect('jacket', 'back', 1, 0, 6, 2, aD); P.rect('jacket', 'back', 2, 0, 5, 0, bD); }
      arms((A, S) => { P.band(S, 8, 9, v ? aD : a); P.band(S, 9, 9, v ? b : bD); }); withBelt(); break;
    }
    case 'hoodie':
      torso(a); sleeve(11, a, aD); P.rect('body', 'front', 1, 7, 6, 10, aD); P.rect('body', 'front', 2, 7, 5, 7, aL); P.band('body', 11, 11, aD);
      P.rect('jacket', 'front', 1, 0, 6, 0, aL); P.px('jacket', 'front', 1, 1, a); P.px('jacket', 'front', 6, 1, a); P.px('body', 'front', 3, 0, skD); P.px('body', 'front', 4, 0, skD);
      for (const y of [1, 2, 3]) { P.px('jacket', 'front', 2, y, b); P.px('jacket', 'front', 5, y, b); }
      P.rect('jacket', 'back', 1, 0, 6, 3, aD); P.rect('jacket', 'back', 2, 1, 5, 2, mul(a, 0.66)); for (const f of ['right', 'left']) P.rect('jacket', f, 0, 0, 3, 1, aL); break;
    case 'suit': {
      torso(a); sleeve(11, a, [240, 240, 244]);
      P.art('body', 'front', 2, 0, ['wkkw', 'wttw', ' tt ', ' tt ', ' tt ', ' t  '], { w: [242, 242, 246], k: b, t: b });
      for (const [x, y] of [[1, 0], [1, 1], [2, 2], [2, 3], [6, 0], [6, 1], [5, 2], [5, 3]]) P.px('body', 'front', x, y, aL);
      P.px('body', 'front', 4, 7, buckle); P.px('body', 'front', 4, 9, buckle); P.px('body', 'front', 1, 3, b); P.band('body', 11, 11, aD); break;
    }
    case 'overalls':
      torso(a); sleeve(5, a, aD); neck();
      P.rect('body', 'front', 1, 4, 6, 11, b); P.rect('body', 'front', 1, 0, 1, 4, bD); P.rect('body', 'front', 6, 0, 6, 4, bD); P.px('body', 'front', 1, 4, buckle); P.px('body', 'front', 6, 4, buckle); P.rect('body', 'front', 2, 6, 5, 7, bD);
      for (const f of ['right', 'left']) P.rect('body', f, 0, 7, 3, 11, mul(b, 0.9)); P.rect('body', 'back', 0, 6, 7, 11, mul(b, 0.95)); P.rect('body', 'back', 1, 0, 1, 6, bD); P.rect('body', 'back', 6, 0, 6, 6, bD); break;
    case 'ninja':
      torso(a); sleeve(11, a, null); for (let k = 0; k < 7; k++) { P.px('body', 'front', k + 1, k, aL); P.px('body', 'front', 7 - k, k, aL); } neck();
      P.band('body', 9, 10, b); P.rect('body', 'front', 2, 11, 3, 11, bD); arms((A) => { P.band(A, 7, 10, aD); for (const y of [7, 9]) P.band(A, y, y, b); });
      for (const s of ['R', 'L']) { P.band('leg' + s, 6, 8, aD); P.band('leg' + s, 7, 7, b); } break;
    case 'astronaut':
      torso(a); sleeve(10, a, b); arms((A) => { P.band(A, 10, 11, [70, 74, 84]); P.band(A, 4, 4, aD); }); P.band('body', 0, 0, b);
      P.rect('body', 'front', 2, 3, 5, 7, [70, 76, 88]); P.art('body', 'front', 2, 4, ['rgby', '    ', 'wwww'], { r: [230, 70, 60], g: [90, 210, 110], b: [80, 150, 240], y: [240, 200, 80], w: [190, 200, 212] });
      P.band('body', 9, 9, b); P.px('jacket', 'front', 1, 1, [60, 90, 190]); P.px('jacket', 'front', 6, 1, b); break;
    case 'robot':
      torso(a); sleeve(12, a, null); P.rect('body', 'front', 1, 1, 6, 8, aD); P.rect('body', 'front', 2, 2, 5, 5, [30, 36, 44]);
      P.art('body', 'front', 2, 2, ['  g ', ' gg ', 'g  g', '    '], { g: mix(rgb(o.eyes), [255, 255, 255], 0.35) }); for (const [x, y] of [[1, 1], [6, 1], [1, 8], [6, 8]]) P.px('body', 'front', x, y, [210, 214, 222]);
      P.rect('body', 'front', 2, 7, 5, 7, b); P.band('body', 10, 10, [60, 64, 72]); arms((A) => { P.band(A, 5, 6, [60, 64, 72]); P.band(A, 3, 3, b); P.band(A, 10, 11, mul(a, 0.7)); }); break;
    case 'onesie':
      torso(a); sleeve(11, a, aD); P.rect('body', 'front', 2, 1, 5, 11, b); P.rect('body', 'front', 1, 4, 6, 10, b); for (const y of [2, 5, 8]) P.px('body', 'front', 4, y, bD);
      for (const s of ['R', 'L']) { P.band('leg' + s, 0, 10, a); P.band('leg' + s, 8, 8, aD); P.band('leg' + s, 9, 11, aD); P.rect('leg' + s, 'front', 1, 11, 2, 11, aL); } break;
    case 'dress':
      torso(a); sleeve(3, a, aL); neck(2); P.rect('body', 'front', 2, 0, 2, 1, aL); P.rect('body', 'front', 5, 0, 5, 1, aL); P.band('body', 6, 6, b); P.px('body', 'front', 3, 6, bD); P.px('body', 'front', 4, 6, bD);
      for (const s of ['R', 'L']) { P.band('leg' + s, 0, 8, sk); P.band('leg' + s, 0, 6, aD); P.band('pant' + s, 0, 6, a); P.band('pant' + s, 6, 6, b); for (const f of SIDES) for (const x of [1, 3]) for (let y = 1; y < 6; y++) P.px('pant' + s, f, x, y, aD); } break;
    case 'knight':
      torso(a); sleeve(12, aD, null); P.band('body', 0, 0, aL); P.rect('body', 'front', 2, 1, 5, 9, b); P.rect('body', 'front', 3, 2, 4, 6, buckle); P.rect('body', 'front', 2, 3, 5, 4, buckle);
      P.rect('body', 'front', 1, 1, 1, 9, aL); P.rect('body', 'front', 6, 1, 6, 9, aL); for (const y of [3, 6, 9]) for (const f of ['right', 'left', 'back']) P.rect('body', f, 0, y, 7, y, aD); withBelt();
      arms((A, S) => { P.band(S, 0, 3, a); P.band(S, 3, 3, aL); P.band(A, 7, 7, aL); P.band(S, 8, 11, a); P.band(S, 8, 8, aL); }); break;
    case 'coat':
      torso([238, 236, 230]); sleeve(11, a, b); P.rect('body', 'front', 3, 0, 4, 0, skD); P.rect('body', 'front', 3, 1, 4, 10, mix([238, 236, 230], b, 0.18)); P.band('body', 9, 9, b);
      P.rect('jacket', 'front', 0, 0, 2, 11, a); P.rect('jacket', 'front', 5, 0, 7, 11, a); P.rect('jacket', 'front', 2, 0, 2, 11, b); P.rect('jacket', 'front', 5, 0, 5, 11, b); for (const f of ['right', 'left']) P.rect('jacket', f, 0, 0, 3, 11, mul(a, 0.92)); P.rect('jacket', 'back', 0, 0, 7, 11, mul(a, 0.95)); P.rect('jacket', 'back', 1, 0, 6, 0, b);
      for (const s of ['R', 'L']) { for (const f of ['right', 'left', 'back']) P.rect('pant' + s, f, 0, 0, 3, 6, mul(a, 0.92)); P.rect('pant' + s, 'front', s === 'R' ? 0 : 2, 0, s === 'R' ? 1 : 3, 6, a); for (const f of ['right', 'left', 'back']) P.rect('pant' + s, f, 0, 6, 3, 6, b); P.rect('pant' + s, 'front', s === 'R' ? 0 : 2, 6, s === 'R' ? 1 : 3, 6, b); } break;
    case 'vest': {
      const shirt = [236, 230, 214]; torso(shirt); sleeve(9, shirt, mul(shirt, 0.84)); neck(3); P.rect('body', 'front', 2, 1, 2, 1, mul(shirt, 0.86));
      P.rect('jacket', 'front', 0, 0, 1, 10, a); P.rect('jacket', 'front', 6, 0, 7, 10, a); P.rect('jacket', 'front', 1, 0, 1, 10, b); P.rect('jacket', 'front', 6, 0, 6, 10, b); for (const f of ['right', 'left']) P.rect('jacket', f, 0, 1, 3, 10, mul(a, 0.9)); P.rect('jacket', 'back', 0, 0, 7, 10, mul(a, 0.95)); P.rect('jacket', 'front', 0, 6, 0, 7, aD); P.rect('jacket', 'front', 7, 6, 7, 7, aD);
      arms((A, S) => { P.band(S, 7, 8, shirt); }); withBelt(); break;
    }
    case 'puffer':
      torso(a); sleeve(11, a, b); for (const k of ['body', 'armR', 'armL']) for (const y of [2, 5, 8]) P.band(k, y, y, aD); for (const y of [0, 3, 6, 9]) P.band('jacket', y, y + 1, y % 2 ? a : aL); arms((A, S) => { for (const y of [0, 3, 6]) P.band(S, y, y + 1, a); P.band(S, 9, 10, b); });
      P.rect('jacket', 'front', 3, 0, 4, 10, aD); P.band('jacket', 0, 0, b); P.band('body', 11, 11, aD); break;
  }
  if (o.emblem !== 'none' && EMBLEM[o.emblem] && !['suit', 'robot', 'astronaut', 'overalls', 'onesie', 'dress', 'knight', 'coat', 'vest'].includes(o.top)) {
    const pal = { y: [250, 208, 70], r: [226, 62, 72], w: [244, 244, 248], k: [28, 26, 30], o: [236, 110, 40], b: [90, 180, 240] };
    const back = o.top === 'jacket' || o.top === 'varsity' || o.top === 'hoodie';                       // jackets wear it on the back too
    P.art('body', 'front', 2 - (o.emblem === 'star' ? 1 : 0), back ? 3 : 3, EMBLEM[o.emblem], pal);
    if (back) P.art('jacket', 'back', 1, 4, EMBLEM[o.emblem], pal);
  }

  // ---- glasses that sit flat on the face
  const g = rgb(o.glassesColor), G = (x, y, c) => P.px('hat', 'front', x, y, c, 0.03), arm = (y) => { for (const f of ['right', 'left']) P.rect('hat', f, 0, y, 7, y, mul(g, 0.9)); };
  if (o.glasses === 'round' || o.glasses === 'square') { for (const x of [0, 3, 4, 7]) G(x, 4, g); if (o.glasses === 'square') for (const x of [0, 1, 2, 3, 4, 5, 6, 7]) G(x, 3, g); else { for (const x of [1, 2, 5, 6]) G(x, 3, g); } for (const x of [1, 2, 5, 6]) G(x, 5, g); arm(3); }
  else if (o.glasses === 'shades') { for (const x of [0, 1, 2, 3, 4, 5, 6, 7]) G(x, 3, g); for (const x of [0, 1, 2, 5, 6, 7]) G(x, 4, x === 1 || x === 6 ? mix(g, [255, 255, 255], 0.3) : mul(g, 0.75)); arm(3); }
  else if (o.glasses === 'visor') { for (let x = 0; x < 8; x++) { G(x, 3, mix(g, [255, 255, 255], 0.25)); G(x, 4, x === 2 || x === 3 ? mix(g, [255, 255, 255], 0.6) : g); } arm(3); arm(4); }
  else if (o.glasses === 'eyepatch') { G(5, 4, g); G(6, 4, g); G(5, 3, g); G(6, 3, g); G(6, 5, g); for (const [x, y] of [[4, 2], [3, 2], [2, 1], [1, 1], [0, 0], [7, 3]]) G(x, y, g); }
  return P.d;
}

// ---------------------------------------------------------------- skin files
const cv64 = () => Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
// Turn a loaded picture into 64x64 pixels. Old 64x32 skins have one arm and one leg, which are mirrored for the other side.
export function skinFromImage(img) {
  const c = cv64(), x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = false;
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  if (!(W === H || W === H * 2) || W < 64 || W > 1024 || W % 64) throw new Error('A skin picture must be 64×64 pixels.');
  x.drawImage(img, 0, 0, W, H, 0, 0, 64, W === H ? 64 : 32);
  if (W === H * 2) {
    const S = skinLayout(false);
    for (const [from, to] of [['armR', 'armL'], ['legR', 'legL']]) for (const [ff, tf] of [['front', 'front'], ['back', 'back'], ['right', 'left'], ['left', 'right'], ['top', 'top'], ['bottom', 'bottom']]) {
      const [a, b, w, h] = faceRect(S[from], ff), [p, q] = faceRect(S[to], tf);
      x.save(); x.translate(p + w, q); x.scale(-1, 1); x.drawImage(c, a, b, w, h, 0, 0, w, h); x.restore();
    }
  }
  const id = x.getImageData(0, 0, 64, 64), solid = skinLayout(false);
  // the inner layer is never see-through
  for (const k of ['head', 'body', 'armR', 'armL', 'legR', 'legL']) for (const f of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const [u, v, w, h] = faceRect(solid[k], f); for (let j = v; j < v + h; j++) for (let i = u; i < u + w; i++) id.data[(j * 64 + i) * 4 + 3] = 255; }
  x.putImageData(id, 0, 0);
  return { data: id.data, url: c.toDataURL('image/png') };
}
export function loadSkinUrl(url) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => { try { res(skinFromImage(i)); } catch (e) { rej(e); } }; i.onerror = () => rej(new Error('That file is not a picture the game can read.')); i.src = url; }); }

// ---------------------------------------------------------------- 3D extras. Boxes are in the part's own space: the head runs
// from y 0 to 8, the body from 0 to 12, x and z are centred, and the face looks towards -z.
const flip = (b) => Object.assign({}, b, { o: [-(b.o[0] + b.s[0]), b.o[1], b.o[2]] });
export const pair = (...bs) => bs.concat(bs.map(flip));
const dark = (h, k) => { const c = mul(rgb(h), k); return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };
const lite = (h, t) => { const c = mix(rgb(h), [255, 255, 255], t); return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };

// helmet: hair and headgear are hidden under it; noHat: hair shows but no hat (crowns); noBack: a cloak covers the back
export function lookBoxes(look, { helmet = false, noHat = false, noBack = false } = {}) {
  const o = noHat && look.hat !== 'none' ? Object.assign({}, look, { hat: 'none' }) : look, out = { head: [], body: [], parts: [] };
  const N = PAT.noise, C = PAT.cloth, M = PAT.metal, h = o.hairColor, h2 = dark(h, 0.72);
  const hc = o.hatColor, hd = dark(hc, 0.72), hl = lite(hc, 0.3);
  if (!helmet) {
    const painted = !!o.file;                                                                          // a loaded skin brings its own hair
    const covered = out.covered = !['none', 'headphones', 'cat', 'bunny', 'horns', 'halo', 'crown', 'flowers'].includes(o.hat);
    if (!painted && o.hair === 'afro' && !covered) out.head.push(box([-5.5, 4.4, -4.9], [11, 6.8, 10.8], h, PAT.wool, h2), box([-5.2, 1.6, -1.6], [10.4, 3.4, 7.4], h, PAT.wool, h2));
    else if (!painted && o.hair === 'afro') out.head.push(...pair(box([4, 1.4, -2.6], [2, 4.4, 7.4], h, PAT.wool, h2)), box([-5, 1.4, 3], [10, 5, 2.6], h, PAT.wool, h2));
    if (!painted && o.hair === 'mohawk' && !covered) out.head.push(box([-1, 7.6, -4.4], [2, 3, 3], h, N, h2), box([-1, 7.6, -1.6], [2, 3.8, 3], h, N, h2), box([-1, 6.8, 1.2], [2, 3.8, 3.4], h, N, h2), box([-1, 3.4, 3.9], [2, 4.2, 1.5], h, N, h2));
    if (!painted && o.hair === 'spiky' && !covered) for (const [x, y, z, w, t] of [[-3.8, 8, -4, 2.2, 2], [-1.2, 8, -3.8, 2.4, 3], [1.6, 8, -4, 2.2, 2.2], [-3.2, 8, -0.8, 2.2, 2.6], [0.4, 8, -0.8, 2.6, 3], [-1.4, 8, 1.8, 2.6, 2.4], [2, 8, 1.4, 2, 2]]) out.head.push(box([x, y, z], [w, t, w], h, N, h2));
    if (!painted && o.hair === 'curly' && !covered) for (const [x, y, z] of [[-4.6, 6.6, -4.8], [-1.6, 7.2, -5], [1.6, 6.6, -4.8], [-4.9, 6.4, -1], [2, 7, -1], [-2, 7.6, 1], [-4.6, 5, 2.4], [1.6, 5.4, 2.6]]) out.head.push(box([x, y, z], [3, 2.6, 3], h, PAT.wool, h2));
    if (!painted && o.hair === 'bun' && !covered) out.head.push(box([-2, 7.6, 0.6], [4, 3.4, 4], h, N, h2), box([-1.6, 7.4, 0.2], [3.2, 0.9, 4.8], '#c8a040', PAT.flat));
    if (!painted && o.hair === 'ponytail') { out.head.push(box([-1.2, 4.6, 4], [2.4, 2.4, 1.4], '#b03a3a', PAT.flat)); out.parts.push({ name: 'tail', parent: 'head', at: [0, 6, 4.9], rest: [-0.25, 0, 0], sway: 0.5, boxes: [box([-1.4, -7, -0.4], [2.8, 7.4, 2], h, N, h2), box([-0.9, -8.6, 0], [1.8, 1.8, 1.4], h2, N, h2)] }); }
    if (!painted && o.hair === 'braids') out.head.push(...pair(box([4, -2.6, -1.2], [1.6, 5, 1.8], h, N, h2), box([4.1, -3.4, -1.1], [1.4, 0.9, 1.6], '#c84a3a', PAT.flat), box([4.2, -4.8, -1], [1.2, 1.5, 1.4], h, N, h2)));
    if (!painted && o.hair === 'swoop' && !covered) out.head.push(box([-4.6, 7.4, -4.9], [7, 1.9, 5], h, N, h2), box([-4.8, 5.4, -4.9], [3, 2.4, 1.4], h, N, h2));

    const ring = (y, t, e, c, p, c2) => [box([-e, y, -e], [2 * e, t, 0.9], c, p, c2), box([-e, y, e - 0.9], [2 * e, t, 0.9], c, p, c2), ...pair(box([e - 0.9, y, -e + 0.9], [0.9, t, 2 * e - 1.8], c, p, c2))];
    const hood = (c, c2, p = C) => [box([-4.8, 7.2, -4.9], [9.6, 1.7, 9.7], c, p, c2), box([-4.8, -0.4, 3.9], [9.6, 7.6, 0.9], c, p, c2), ...pair(box([3.95, -0.4, -4.7], [0.85, 7.6, 8.6], c, p, c2))];
    switch (o.hat) {
      case 'cap': case 'backcap': { const s = o.hat === 'cap' ? 1 : -1; out.head.push(box([-4.6, 5.8, -4.6], [9.2, 3, 9.2], hc, C, hd), box([-0.6, 8.8, -0.6], [1.2, 0.5, 1.2], hl, PAT.flat), box([-3.8, 5.8, s > 0 ? -8 : 4.6], [7.6, 0.8, 3.4], hd, C, hd), box([-1.6, 6.6, s > 0 ? -4.9 : 4.4], [3.2, 1.6, 0.5], hl, PAT.flat)); break; }
      case 'propeller': out.head.push(...pair(box([0, 5.8, -4.6], [4.6, 3, 4.6], hc, C, hd), box([0, 5.8, 0], [4.6, 3, 4.6], hl, C, hc)), box([-3.6, 5.8, -7.4], [7.2, 0.7, 2.9], hd, C, hd), box([-0.4, 8.8, -0.4], [0.8, 1.6, 0.8], '#d8c040', PAT.flat)); out.parts.push({ name: 'prop', parent: 'head', at: [0, 10.4, 0], spin: 9, boxes: [box([-4, 0, -0.6], [8, 0.4, 1.2], '#e04848', PAT.flat)] }); break;
      case 'beanie': out.head.push(box([-4.6, 5.4, -4.6], [9.2, 3.6, 9.2], hc, C, hd), box([-4.9, 4.8, -4.9], [9.8, 2, 9.8], hd, C, hc), box([-1.4, 9, -1.4], [2.8, 2.6, 2.8], hl, PAT.wool, hc)); break;
      case 'headphones': out.head.push(box([-4.8, 8, -0.9], [9.6, 1, 1.8], '#2a2c32', N), ...pair(box([4.1, 4, -0.9], [0.8, 4.4, 1.8], '#2a2c32', N), box([4.2, 1.8, -2], [1.7, 4, 4], hc, M, hd), box([5.9, 2.8, -1], [0.3, 2, 2], hl, PAT.glow, hl, 0, 1.2))); break;
      case 'crown': out.head.push(...ring(6.6, 2, 4.7, '#e8bc28', M, '#b48a12')); for (const x of [-4.7, -0.8, 3.1]) for (const z of [-4.7, 3.1]) out.head.push(box([x, 8.6, z], [1.6, 1.8, 1.6], '#e8bc28', M, '#b48a12')); out.head.push(...pair(box([3.1, 8.6, -0.8], [1.6, 1.8, 1.6], '#e8bc28', M, '#b48a12')), box([-0.7, 7, -5], [1.4, 1.3, 0.5], hc, PAT.glow, hc, 0, 0.5)); break;
      case 'tophat': out.head.push(box([-6.2, 7.6, -6.2], [12.4, 0.9, 12.4], '#1c1c22', C, '#0e0e12'), box([-4.2, 8.5, -4.2], [8.4, 7, 8.4], '#1c1c22', C, '#0e0e12'), box([-4.4, 8.5, -4.4], [8.8, 1.8, 8.8], hc, C, hd)); break;
      case 'cowboy': out.head.push(box([-6.4, 7.2, -7.2], [12.8, 0.8, 14.4], hc, PAT.leather, hd), ...pair(box([6.2, 7.4, -5.8], [1.2, 1.8, 11.6], hc, PAT.leather, hd)), box([-4, 8, -4.2], [8, 3.6, 8.4], hc, PAT.leather, hd), ...pair(box([1.2, 11.6, -3.6], [2.4, 0.9, 7.2], hc, PAT.leather, hd)), box([-4.2, 8, -4.4], [8.4, 1, 8.8], '#4a2e1a', PAT.leather)); break;
      case 'wizard': out.head.push(box([-6.8, 7, -6.8], [13.6, 0.9, 13.6], hc, C, hd), box([-4.4, 7.9, -4.4], [8.8, 3, 8.8], hc, C, hd), box([-4.6, 7.9, -4.6], [9.2, 1.2, 9.2], '#d8b040', C), box([-3.2, 10.9, -3], [6.4, 3, 6.4], hc, C, hd), box([-2, 13.9, -1.4], [4, 2.8, 4.2], hc, C, hd), box([-1, 16.2, 0.4], [2, 2, 3.2], hc, C, hd), box([-1, 9.4, -4.7], [2, 2, 0.4], '#ffe070', PAT.glow, '#ffe070', 0, 0.8)); break;
      case 'viking': out.head.push(box([-4.7, 5.6, -4.7], [9.4, 3.2, 9.4], '#a8adb6', M, '#7a808a'), box([-3.4, 8.8, -3.4], [6.8, 1.2, 6.8], '#a8adb6', M, '#7a808a'), box([-4.9, 5.2, -4.9], [9.8, 1.4, 9.8], '#c8963a', M, '#8a6420'), box([-0.7, 2.6, -5.1], [1.4, 3, 0.7], '#c8963a', M), ...pair(box([4.7, 6.4, -1.2], [2.4, 2.4, 2.4], '#efe6d0', N, '#cbbf9f'), box([6.4, 7.6, -1], [2, 3, 2], '#efe6d0', N, '#cbbf9f'), box([6.8, 10.4, -0.7], [1.3, 2.2, 1.4], '#fffaf0', N, '#e0d6ba'))); break;
      case 'cat': out.head.push(...pair(box([1.6, 8, -1.6], [2.6, 1.4, 1.4], hc, N, hd), box([2, 9.4, -1.6], [1.8, 1.1, 1.4], hc, N, hd), box([2.6, 10.5, -1.6], [0.9, 0.9, 1.4], hc, N, hd), box([2.2, 8.2, -1.8], [1.4, 1.5, 0.3], '#f0a0b0', PAT.flat))); break;
      case 'bunny': out.head.push(...pair(box([0.9, 8, -1], [2.2, 7.6, 1.2], hl, N, hc), box([1.4, 8.6, -1.2], [1.2, 6, 0.3], '#f0a0b0', PAT.flat))); break;
      case 'party': [[3.4, 2.4], [2.6, 2.2], [1.8, 2.2], [1, 2]].reduce((y, [r, t], i) => { out.head.push(box([-r, y, -r], [2 * r, t, 2 * r], i % 2 ? hl : hc, C, hd)); return y + t; }, 8); out.head.push(box([-1.1, 16.6, -1.1], [2.2, 2, 2.2], '#ffe070', PAT.wool, '#f0a030')); break;
      case 'santa': out.head.push(box([-4.9, 5.6, -4.9], [9.8, 2.2, 9.8], '#f4f4f8', PAT.wool, '#d8dce6'), box([-4.3, 7.8, -4.3], [8.6, 2.6, 8.6], hc, C, hd), box([-3, 10.4, -2.4], [6.6, 2.2, 6.4], hc, C, hd), box([1.4, 10.8, -1], [4.4, 1.8, 3.6], hc, C, hd), box([5.2, 8.6, -0.6], [2.6, 2.6, 2.6], '#f4f4f8', PAT.wool, '#d8dce6')); break;
      case 'horns': out.head.push(...pair(box([2.4, 7.6, -3.4], [2, 2, 2], hc, N, hd), box([3.4, 9.2, -3.2], [1.7, 2, 1.7], hc, N, hd), box([3.8, 11, -3.6], [1.1, 1.8, 1.4], lite(hc, 0.5), N, hc))); break;
      case 'hood': out.head.push(...hood(hc, hd), box([-5, -0.6, -4.9], [10, 1.3, 9.8], hd, C, hc)); break;
      case 'frog': out.head.push(...hood(hc, hd), ...pair(box([1.6, 8.4, -4.6], [3, 3, 2.8], hc, C, hd), box([2.1, 9, -4.9], [2, 2, 0.5], '#fbfbf4', PAT.flat), box([2.6, 9.3, -5.1], [1, 1.3, 0.4], '#1a1a20', PAT.flat))); break;
      case 'panda': out.head.push(...hood(hc, hd), ...pair(box([2.8, 8, -1.8], [3, 2.8, 1.8], '#1c1c22', PAT.wool, '#0e0e12'), box([1, 7.4, -5], [1.8, 1.5, 0.4], '#1c1c22', PAT.flat))); break;
      case 'chick': out.head.push(...hood(hc, hd), box([-0.6, 9, -1.4], [1.2, 2, 1], hc, PAT.wool, hd), box([-0.5, 10.4, -0.6], [1, 1.2, 1.6], hc, PAT.wool, hd), box([-1.4, 7.2, -6.2], [2.8, 1.2, 1.6], '#e88a2a', PAT.flat), ...pair(box([2, 7.9, -5], [1, 1, 0.4], '#1a1a20', PAT.flat))); break;
      case 'fox': out.head.push(...hood(hc, hd), ...pair(box([1.8, 8.6, -2.6], [3, 1.6, 1.6], hc, C, hd), box([2.3, 10.2, -2.6], [2, 1.4, 1.6], hc, C, hd), box([2.8, 11.6, -2.6], [1, 1, 1.6], '#2a1c16', PAT.flat), box([2.3, 8.9, -2.8], [1.6, 1.8, 0.3], '#f6ead8', PAT.flat))); break;
      case 'shark': out.head.push(...hood(hc, hd), box([-0.7, 8.8, -1.6], [1.4, 2, 5], hd, C, hc), box([-0.6, 10.6, 0.2], [1.2, 1.8, 3.2], hd, C, hc), ...pair(box([3, 7.6, -5], [1.1, 1, 0.4], '#14161c', PAT.flat), ...[0.1, 1.5, 2.9].map(x => box([x, 6, -5], [1, 1, 0.5], '#fbfbf4', PAT.flat)), box([4.5, 1.4, -1], [0.5, 2.6, 0.5], hd, PAT.flat), box([4.5, 1.4, 0.6], [0.5, 2.6, 0.5], hd, PAT.flat))); break;
      case 'dino': out.head.push(...hood(hc, hd), ...[[-3.4, 2.2], [-0.6, 2.8], [2.2, 2.2]].map(([z, t]) => box([-0.8, 8.8, z], [1.6, t, 2], '#e8a030', C, '#b87818')), box([-0.8, 4.6, 4.7], [1.6, 2.4, 1.8], '#e8a030', C, '#b87818'), box([-0.8, 1.2, 4.7], [1.6, 2.2, 1.4], '#e8a030', C, '#b87818'), ...pair(box([2, 8.7, -4.6], [2, 1.6, 1.8], hc, C, hd), box([2.5, 9, -4.9], [1, 1, 0.4], '#1a1a20', PAT.flat), box([1.3, 6.2, -5], [0.9, 1, 0.4], '#fbfbf4', PAT.flat))); break;
      case 'chef': out.head.push(box([-4.6, 6.4, -4.6], [9.2, 2.8, 9.2], '#e6e4dc', C, '#cfccc2'), box([-5.4, 9.2, -5.4], [10.8, 3.4, 10.8], hc, PAT.wool, hd), box([-4, 12.4, -4], [8, 1.6, 8], hc, PAT.wool, hd)); break;
      case 'pirate': out.head.push(box([-4.6, 6.4, -4.6], [9.2, 2, 9.2], hc, C, hd), box([-6.4, 7, -5.9], [12.8, 3.6, 1.3], hc, C, hd), box([-3.6, 10.6, -5.7], [7.2, 1.4, 1.1], hc, C, hd), box([-6.4, 7, 4.2], [12.8, 2.6, 1.3], hc, C, hd), box([-3.8, 8.4, -4], [7.6, 1.8, 8], hd, C, hc), box([-6.5, 10.1, -6.1], [12.9, 0.7, 0.4], '#d8b040', M), box([-1.2, 8.3, -6.2], [2.4, 1.9, 0.4], '#f2eee0', PAT.flat), box([-0.7, 7.6, -6.2], [1.4, 0.8, 0.4], '#f2eee0', PAT.flat), ...pair(box([0.2, 8.9, -6.35], [0.7, 0.7, 0.3], '#1a1a20', PAT.flat))); break;
      case 'helm': out.head.push(...hood('#a8adb6', '#7a808a', M), box([-4.8, 6, -5], [9.6, 1.2, 0.9], '#c8ccd4', M, '#8a909a'), box([-0.6, 1.6, -5.1], [1.2, 5, 0.7], '#c8ccd4', M, '#8a909a'), ...pair(box([3.4, 0, -5], [1.4, 6, 1], '#8a909a', M, '#6a7078')), box([-0.8, 9, -3.6], [1.6, 2.4, 3], hc, PAT.wool, hd), box([-0.8, 9, -0.6], [1.6, 3, 3], hc, PAT.wool, hd), box([-0.8, 7.6, 2.4], [1.6, 3.4, 3.4], hc, PAT.wool, hd)); break;
      case 'flowers': out.head.push(...ring(6.7, 0.9, 4.8, '#4f8a3a', PAT.moss, '#356628'), ...[[-4.4, -5.2, hc], [-1, -5.4, '#fbf6e8'], [2.4, -5.2, '#f4cf48'], [4.2, -1.4, hc], [-5.6, -1.4, '#a878d8'], [4.2, 2.4, '#fbf6e8'], [-5.6, 2.4, hc], [-1, 4, '#f4cf48']].flatMap(([x, z, c]) => [box([x, 6.4, z], [2, 1.8, 1.4], c, PAT.flat), box([x + 0.6, 6.9, z - 0.2], [0.8, 0.8, 1.8], '#f8d860', PAT.flat)])); break;
      case 'pumpkin': out.head.push(box([-5, -0.6, -5], [10, 9.6, 10], hc, PAT.stripes, hd, 0.4), box([-0.9, 9, -0.9], [1.8, 1.8, 1.8], '#5a7a34', PAT.bark), ...pair(box([1.2, 4.2, -5.2], [2.2, 2, 0.4], '#ffd060', PAT.glow, '#ffd060', 0, 1.1), box([0, 1.2, -5.2], [3.4, 1.2, 0.4], '#ffd060', PAT.glow, '#ffd060', 0, 1.1), box([2.4, 2.2, -5.2], [1.1, 0.9, 0.4], '#ffd060', PAT.glow, '#ffd060', 0, 1.1))); break;
      case 'halo': out.head.push(...ring(11.4, 0.9, 3.8, '#fff0a0', PAT.glow, '#fff0a0').map(q => Object.assign(q, { e: 1.6 }))); break;
    }
    if (o.glasses === 'goggles') out.head.push(box([-4.6, 3, -4.5], [9.2, 0.9, 9], '#3a2a20', PAT.leather), ...pair(box([0.4, 2.4, -5.2], [3.4, 2.6, 1], o.glassesColor, M, dark(o.glassesColor, 0.7)), box([1, 2.9, -5.4], [2.2, 1.6, 0.4], '#7fe0ff', PAT.glow, '#7fe0ff', 0, 0.35)));
  }
  if (!noBack) {
    const bc = o.backColor, b2 = dark(bc, 0.72), bl = lite(bc, 0.35);
    switch (o.back) {
      case 'cape': out.parts.push({ name: 'cape', parent: 'body', at: [0, 11.8, 2.3], rest: [-0.08, 0, 0], sway: 1, boxes: [box([-5, -16, 0], [10, 16, 0.8], bc, C, b2), box([-5.1, -16.4, -0.1], [10.2, 1.2, 1], bl, C, bc), box([-5.2, -1, -0.3], [10.4, 1.4, 1.2], bl, C, bc)] }); break;
      case 'backpack': out.body.push(box([-3.6, 1.2, 2.2], [7.2, 9.4, 3.8], bc, C, b2), box([-3.8, 7.4, 2.1], [7.6, 3.4, 4.2], b2, C, bc), box([-2.4, 2, 6], [4.8, 3.6, 1.2], bl, C, bc), box([-0.7, 6.6, 6.2], [1.4, 1.4, 0.5], '#d8b040', M), ...pair(box([1.6, 2, -2.5], [1.2, 9.6, 0.5], b2, C), box([1.6, 11.4, -2.5], [1.2, 0.8, 5], b2, C), box([3.6, 1.6, 2.8], [1, 3.4, 2.4], bl, C, bc))); break;
      case 'shell': out.body.push(box([-4.8, 0.4, 2.1], [9.6, 11, 1.4], '#e8dcb0', N, '#c8b888'), box([-4.2, 1, 3.3], [8.4, 9.8, 1.6], bc, PAT.scales, b2), box([-3, 2.4, 4.8], [6, 7, 1.3], bc, PAT.scales, b2)); break;
      case 'jetpack': out.body.push(box([-1, 3, 2.2], [2, 6, 1.8], '#3a3e46', M), ...pair(box([0.6, 1.4, 2.4], [3.2, 8.6, 3.2], bc, M, b2), box([1, 10, 2.8], [2.4, 1.6, 2.4], '#e0483a', M), box([1, 0.2, 2.8], [2.4, 1.4, 2.4], '#2c2f36', M), box([1.4, -0.9, 3.2], [1.6, 1.2, 1.6], '#ffb040', PAT.glow, '#ffb040', 0, 1.6), box([1.6, 1, -2.4], [1, 10.4, 0.4], '#3a3e46', C))); break;
      case 'katanas': for (const s of [1, -1]) out.parts.push({ name: 'blade' + s, parent: 'body', at: [0, 6, 3 + s * 0.35], rest: [0, 0, s * 0.72], boxes: [box([-0.7, -8, -0.4], [1.4, 12, 0.9], '#23252b', N, '#141519'), box([-1.2, 4, -0.8], [2.4, 0.6, 1.6], '#d8b040', M), box([-0.6, 4.6, -0.5], [1.2, 4.4, 1], bc, C, b2)] }); break;
      case 'wings': case 'dragon': {
        const dr = o.back === 'dragon';
        for (const s of [1, -1]) {
          const X = (x, w) => s > 0 ? x : -x - w, q = [];
          if (dr) { q.push(box([X(0, 11), 3, 0], [11, 1.2, 1.2], b2, PAT.scales, bc), box([X(10, 1.2), -7, 0], [1.2, 10.6, 1], b2, PAT.scales, bc)); for (const [x, w, y, t] of [[0.6, 3, -5, 8], [3.6, 3.2, -7, 10], [6.8, 3.4, -5.6, 8.6]]) q.push(box([X(x, w), y, 0.3], [w, t, 0.5], bc, N, b2)); for (const x of [3.2, 6.4]) q.push(box([X(x, 0.7), -7.6, 0.1], [0.7, 10.6, 0.8], b2, N)); }
          else for (const [x, w, y, t] of [[0, 2.6, -2, 5], [2.4, 2.6, -4.4, 8.6], [4.8, 2.6, -6.4, 11.6], [7.2, 2.4, -5, 11], [9.4, 1.8, -1.6, 7.6]]) q.push(box([X(x, w), y, (x % 5) * 0.12], [w, t, 0.8], bl, PAT.feathers, bc));
          out.parts.push({ name: 'wing' + (s > 0 ? 'R' : 'L'), parent: 'body', at: [s * 1.2, 8, 2.4], rest: [0, s * -0.5, s * 0.12], flap: s, boxes: q });
        }
        break;
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- finished skins, remembered per look
const done = new Map(), files = new Map();
export function skinData(look) {
  if (look.file) {
    let f = files.get(look.file);
    if (!f) { files.set(look.file, f = { data: null }); loadSkinUrl(look.file).then(q => { f.data = q.data; }, () => { f.data = paintSkin(look); }); }
    if (f.data) return f.data;
  }
  const key = JSON.stringify(look);
  let d = done.get(key);
  if (!d) { if (done.size > 60) done.clear(); done.set(key, d = paintSkin(look)); }
  return d;
}
