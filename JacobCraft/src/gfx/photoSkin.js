// Skins from pictures. A real skin file is a 64x64 sheet and is copied exactly (skin.js). Anything else is treated as a
// picture OF a character: the figure is found on its background, its front is read off square by square, and the back, the
// sides and the top are filled in to match.
import { skinLayout, skinFromImage, paintSkin, normalizeLook } from './skin.js';

const MAX = 420;
const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
const mul = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
const hash = (x, y) => { let n = Math.imul(x * 374761393 + y * 668265263, 1274126177); n ^= n >>> 13; return ((Math.imul(n, 1103515245) >>> 8) & 1023) / 1023; };
const hex = (c) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

// the most common colour of a list, averaged over everything close to it
function common(list) {
  if (!list.length) return null;
  const bins = new Map();
  for (const c of list) { const k = (c[0] >> 5) * 64 + (c[1] >> 5) * 8 + (c[2] >> 5); let b = bins.get(k); if (!b) bins.set(k, b = [0, 0, 0, 0]); b[0] += c[0]; b[1] += c[1]; b[2] += c[2]; b[3]++; }
  const b = [...bins.values()].sort((p, q) => q[3] - p[3])[0];
  return [b[0] / b[3], b[1] / b[3], b[2] / b[3]];
}

// Is this picture a skin sheet? The corner of a sheet is never used, and the sides of the head, the body and the legs always are.
function isSheet(img, W, H) {
  if (!(W === H || W === H * 2) || W < 64 || W % 64) return false;
  if (W === 64) return true;
  const k = W / 64, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, at = (u, v) => { const i = (Math.floor((v + 0.5) * k) * W + Math.floor((u + 0.5) * k)) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; };
  const bg = at(0, 0), used = (q) => (bg[3] < 128 ? q[3] >= 128 : q[3] >= 128 && dist(q, bg) > 12);
  for (const [u, v] of [[1, 1], [6, 6], [58, 1], [1, 6], [61, 6]]) if (used(at(u, v))) return false;
  let n = 0, all = 0;
  for (const [u, v, w, h] of [[0, 8, 32, 8], [8, 0, 16, 8], [16, 20, 24, 12], [0, 20, 16, 12]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { all++; if (used(at(u + i, v + j))) n++; }
  return n > all * 0.9;
}

// Look at a picture and work out what it is: { sheet } for a skin file, otherwise where the character stands in it.
export function studyPicture(img) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  if (!W || !H) throw new Error('That file is not a picture the game can read.');
  if (isSheet(img, W, H)) return { sheet: skinFromImage(img) };
  if (Math.max(W, H) < 32) throw new Error('That picture is too small to see the character.');
  const k = Math.min(1, MAX / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = canvas.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = k < 1; x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, n = w * h, fig = new Uint8Array(n).fill(1), col = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  const pic = { canvas, d, w, h, fig, slim: false, face: false, back: null };

  // a square picture made of 8 by 8 flat squares is just the face, filling the whole picture
  if (w / h > 0.9 && w / h < 1.1) {
    let odd = 0, seen = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const at = (u, v) => col(Math.floor((r + v) * h / 8) * w + Math.floor((c + u) * w / 8)), m = at(0.5, 0.5); for (const [u, v] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { odd += dist(at(u, v), m); seen++; } }
    const cells = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) cells.push(col(Math.floor((r + 0.5) * h / 8) * w + Math.floor((c + 0.5) * w / 8)));
    const mean = [0, 1, 2].map(k => cells.reduce((s, q) => s + q[k], 0) / 64), spread = cells.reduce((s, q) => s + dist(q, mean), 0) / 64;
    if (odd / seen < 14 && spread > 30 && d.length && !d.some((v, i) => i % 4 === 3 && v < 100)) { pic.fig = null; pic.face = true; pic.box = { x: 0, y: 0, w, h }; return pic; }
  }
  // the background: whatever colours fill the edge of the picture, spread inwards from there
  const edge = []; for (let i = 0; i < w; i++) edge.push(i, (h - 1) * w + i); for (let j = 1; j < h - 1; j++) edge.push(j * w, j * w + w - 1);
  const clear = (i) => d[i * 4 + 3] < 100, seen = edge.filter(i => !clear(i)).map(col), backs = [];
  let rest = seen;
  while (backs.length < 4 && rest.length > edge.length * 0.1) { const c = common(rest); backs.push(c); rest = rest.filter(q => dist(q, c) > 50); }
  const stack = [], near = (c) => backs.some(b => dist(b, c) < 66);
  for (const i of edge) if (fig[i] && (clear(i) || near(col(i)))) { fig[i] = 0; stack.push(i); }
  while (stack.length) {
    const i = stack.pop(), X = i % w, was = clear(i) ? null : col(i);
    for (const q of [X > 0 ? i - 1 : -1, X < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (q < 0 || q >= n || !fig[q]) continue;
      if (clear(q) || (was && dist(col(q), was) < 26 && near(col(q)))) { fig[q] = 0; stack.push(q); }
    }
  }
  for (let i = 0; i < n; i++) if (clear(i)) fig[i] = 0;

  // the figures that are left, biggest first
  const mark = new Int32Array(n), list = [];
  for (let s = 0; s < n; s++) if (fig[s] && !mark[s]) {
    const b = { x0: w, y0: h, x1: 0, y1: 0, n: 0, id: list.length + 1 }; stack.push(s); mark[s] = b.id;
    while (stack.length) {
      const i = stack.pop(), X = i % w, Y = (i / w) | 0; b.n++; b.x0 = Math.min(b.x0, X); b.x1 = Math.max(b.x1, X); b.y0 = Math.min(b.y0, Y); b.y1 = Math.max(b.y1, Y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = X + dx, ny = Y + dy, q = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && ny < h && fig[q] && !mark[q]) { mark[q] = b.id; stack.push(q); } }
    }
    list.push(b);
  }
  list.sort((a, b) => b.n - a.n);
  const rect = (b) => ({ x: b.x0, y: b.y0, w: b.x1 - b.x0 + 1, h: b.y1 - b.y0 + 1 }), top = list[0];
  if (!top || top.n < n * 0.015 || top.n > n * 0.985) { const bh = h * 0.96, bw = Math.min(w, bh / 2); pic.fig = null; pic.box = { x: (w - bw) / 2, y: h * 0.02, w: bw, h: bh }; if (w / h > 0.8 && w / h < 1.25) { pic.face = true; pic.box = { x: 0, y: 0, w, h }; } return pic; }
  const r = rect(top), a = r.w / r.h;
  // front and back side by side: the left one is the front
  const twin = list[1] && list[1].n > top.n * 0.7 ? rect(list[1]) : null;
  if (twin && a > 0.36 && a < 0.62 && Math.abs(twin.h - r.h) < r.h * 0.1 && Math.abs(twin.w - r.w) < r.w * 0.15) { const [f, b] = r.x < twin.x ? [r, twin] : [twin, r]; pic.box = f; pic.back = b; pic.slim = f.w / f.h < 0.47; return pic; }
  if (a > 0.78 && a < 1.3) { pic.face = true; pic.box = r; return pic; }
  pic.slim = a > 0.4 && a < 0.47;
  if (a >= 0.4 && a <= 0.6) pic.box = r;
  else { const bw = r.h / 2; pic.box = { x: r.x + (r.w - bw) / 2, y: r.y, w: bw, h: r.h }; }                 // holding something, or arms held out
  return pic;
}

// read a block of squares off the picture; squares where the background shows are filled from their neighbours
function readGrid(pic, box, cols, rows) {
  const { d, w, h, fig } = pic, out = [], cw = box.w / cols, ch = box.h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const got = [];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      const X = Math.floor(box.x + (c + 0.22 + i * 0.14) * cw), Y = Math.floor(box.y + (r + 0.22 + j * 0.14) * ch), q = Y * w + X;
      if (X >= 0 && Y >= 0 && X < w && Y < h && (fig ? fig[q] : d[q * 4 + 3] >= 100)) got.push([d[q * 4], d[q * 4 + 1], d[q * 4 + 2]]);
    }
    if (got.length < 11) { out.push(null); continue; }
    out.push([0, 1, 2].map(k => got.map(v => v[k]).sort((a, b) => a - b)[got.length >> 1]));
  }
  return out;
}
function patch(grid, cols, x0, y0, w, h) {
  const q = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) q.push(grid[(y0 + y) * cols + x0 + x]);
  const full = q.filter(Boolean); if (full.length < q.length * 0.25) return null;
  return q.map((c, i) => c || q.map((e, k) => [e, Math.abs(k % w - i % w) + Math.abs(((k / w) | 0) - ((i / w) | 0))]).filter(e => e[0]).sort((a, b) => a[1] - b[1])[0][0]);
}

// box: where the character stands, { x, y, w, h } in the studied picture. Returns { data, url, slim }.
export function skinFromPicture(pic, box = pic.box, { slim = pic.slim, face = pic.face, look = null } = {}) {
  const L = skinLayout(slim), aw = slim ? 3 : 4, cols = 8 + aw * 2, G = face ? readGrid(pic, box, 8, 8) : readGrid(pic, box, cols, 32);
  const head = face ? patch(G, 8, 0, 0, 8, 8) : patch(G, cols, aw, 0, 8, 8);
  if (!head && pic.fig) return skinFromPicture(Object.assign({}, pic, { fig: null }), box, { slim, face, look });          // the background was mistaken for the character
  if (!head) throw new Error('The game could not find a character there. Line the outline up with it.');
  const hair = common(head.slice(0, 16)), mid = [26, 27, 28, 29, 33, 34, 35, 36, 37, 38, 42, 43, 44, 45, 50, 51, 52, 53].map(i => head[i]), other = mid.filter(c => dist(c, hair) > 90 && c[0] + c[1] + c[2] > 90);
  const skin = common(other.length > 3 ? other : mid), hairy = dist(hair, skin) > 60;
  const D = new Uint8ClampedArray(64 * 64 * 4);
  if (face) D.set(paintSkin(normalizeLook(Object.assign({}, look, { file: null, slim, skin: hex(skin), hairColor: hex(hair), top: 'tee', marks: 'none' }))));
  const put = (part, f, fn) => {
    const [u, v, w, h, dp] = L[part], R = f === 'front' ? [u + dp, v + dp, w, h] : f === 'right' ? [u, v + dp, dp, h] : f === 'left' ? [u + dp + w, v + dp, dp, h] : f === 'back' ? [u + 2 * dp + w, v + dp, w, h] : f === 'top' ? [u + dp, v, w, dp] : [u + dp + w, v, w, dp];
    for (let y = 0; y < R[3]; y++) for (let x = 0; x < R[2]; x++) { const c = fn(x, y); if (!c) continue; const i = ((R[1] + y) * 64 + R[0] + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; }
  };
  const grain = (c, x, y, k = 0.1) => mul(c, 1 + (hash(x * 3 + 1, y * 5 + 2) - 0.5) * k);
  // ---- head
  if (face) for (let i = 0; i < 4 * 64 * 16; i += 4) if ((i / 4) % 64 >= 32) D[i + 3] = 0;                     // no painted hair over the copied one
  put('head', 'front', (x, y) => head[y * 8 + x]);
  const edgeLen = (x) => { let n = 0; while (n < 8 && dist(head[n * 8 + x], hair) < 70) n++; return n; };
  for (const [f, col] of [['right', 0], ['left', 7]]) put('head', f, (x, y) => {
    const back = f === 'right' ? 7 - x : x, e = head[y * 8 + col];                                             // steps back from the face
    if (!hairy) return grain(e, x, y, 0.06);
    const len = Math.max(edgeLen(col), Math.min(7, 3 + back * 0.7)) + (hash(x, col) > 0.6 ? 1 : 0);
    return y < len ? grain(hair, x, y, 0.2) : back === 0 ? e : grain(skin, x, y, 0.05);
  });
  const long = hairy && edgeLen(0) >= 7 && edgeLen(7) >= 7;
  if (!pic.back || face) put('head', 'back', (x, y) => (hairy ? (y < (long ? 8 : 6 + (hash(x, 9) > 0.5 ? 1 : 0)) ? grain(hair, x, y, 0.2) : grain(skin, x, y, 0.05)) : grain(common(head.slice(y * 8, y * 8 + 8)), x, y, 0.06)));
  put('head', 'top', (x, y) => grain(hairy ? hair : head[x], x, y, 0.2)); put('head', 'bottom', (x, y) => mul(grain(skin, x, y, 0.05), 0.85));
  // ---- the rest of the body
  if (!face) {
    const rear = pic.back ? readGrid(pic, pic.back, cols, 32) : null;
    if (rear) { const q = patch(rear, cols, aw, 0, 8, 8); if (q) put('head', 'back', (x, y) => q[y * 8 + x]); }
    const parts = { body: [aw, 8, 8], armR: [0, 8, aw], armL: [aw + 8, 8, aw], legR: [aw, 20, 4], legL: [aw + 4, 20, 4] }, got = {};
    for (const k in parts) got[k] = patch(G, cols, parts[k][0], parts[k][1], parts[k][2], 12);
    got.body = got.body || Array.from({ length: 96 }, () => skin);
    got.armR = got.armR || got.armL || Array.from({ length: aw * 12 }, (_, i) => got.body[((i / aw) | 0) * 8]); got.armL = got.armL || got.armR;
    got.legR = got.legR || got.legL || Array.from({ length: 48 }, () => got.body[92]); got.legL = got.legL || got.legR;
    for (const k in parts) {
      const w = parts[k][2], q = got[k], at = (x, y) => q[y * w + x], row = (y) => common(q.slice(y * w, y * w + w));
      const b = rear && patch(rear, cols, k === 'armR' ? aw + 8 : k === 'armL' ? 0 : k === 'legR' ? aw + 4 : k === 'legL' ? aw : aw, parts[k][1], w, 12);
      put(k, 'front', at);
      put(k, 'right', (x, y) => grain(at(0, y), x, y, 0.07)); put(k, 'left', (x, y) => grain(at(w - 1, y), x, y, 0.07));
      put(k, 'back', b ? (x, y) => b[y * w + x] : (x, y) => grain(k === 'body' ? row(y) : at(w - 1 - x, y), x, y, 0.07));
      put(k, 'top', (x, y) => grain(row(0), x, y, 0.07)); put(k, 'bottom', (x, y) => mul(grain(row(11), x, y, 0.07), 0.8));
    }
  }
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  c.getContext('2d').putImageData(new ImageData(D, 64, 64), 0, 0);
  return { data: D, url: c.toDataURL('image/png'), slim };
}

// a dropped, pasted or picked file, as an image
export function openPicture(file) {
  return new Promise((ok, no) => {
    const bad = () => no(new Error('That file is not a picture the game can read. Try a PNG or JPG.'));
    if (!file || !/^image\//.test(file.type || 'image/')) { bad(); return; }
    if (file.size > 24e6) { no(new Error('That picture is too big. Try a smaller one.')); return; }
    const rd = new FileReader(); rd.onerror = bad;
    rd.onload = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = rd.result; };
    rd.readAsDataURL(file);
  });
}
