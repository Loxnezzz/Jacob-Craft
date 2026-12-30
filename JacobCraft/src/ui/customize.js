// The character customizer: a big live preview you can spin, and tabs of choices. Every change shows at once and is kept
// when you press Done; Cancel puts the old character back.
import { el } from './ui.js';
import { paintHuman, normalizeLook } from '../gfx/human.js';
import { OPTIONS, PRESETS, SKIN_TONES, HAIR_COLORS, EYE_COLORS, CLOTH_COLORS, randomLook } from '../gfx/skin.js';
import { studyPicture, skinFromPicture, openPicture } from '../gfx/photoSkin.js';

// tab: [name, rows]; a row is [kind, key, label, choices]
const C = (key, label) => ['choice', key, label, OPTIONS[key]], P = (key, label, colors) => ['color', key, label, colors];
const TABS = [
  ['Skins', [['presets']]],
  ['Face', [P('skin', 'Skin', SKIN_TONES), P('eyes', 'Eye colour', EYE_COLORS), C('eyeStyle', 'Eyes'), C('brows', 'Eyebrows'), C('mouth', 'Mouth'), C('beard', 'Beard'), C('marks', 'Extras')]],
  ['Hair', [C('hair', 'Hairstyle'), P('hairColor', 'Hair colour', HAIR_COLORS)]],
  ['Clothes', [C('top', 'Top'), P('topColor', 'Main colour', CLOTH_COLORS), P('topColor2', 'Second colour', CLOTH_COLORS), C('emblem', 'Picture on it'), C('legs', 'Bottoms'), P('legColor', 'Bottoms colour', CLOTH_COLORS), P('shoes', 'Shoes', CLOTH_COLORS), ['choice', 'slim', 'Arms', [[false, 'Classic'], [true, 'Slim']]]]],
  ['Hats & Glasses', [C('hat', 'Hat'), P('hatColor', 'Hat colour', CLOTH_COLORS), C('glasses', 'Glasses'), P('glassesColor', 'Glasses colour', CLOTH_COLORS)]],
  ['Back', [C('back', 'On your back'), P('backColor', 'Colour', CLOTH_COLORS)]],
  ['Minecraft Skin', [['file']]],
];

const MAX_SKINS = 16;
// file: a picture that was dropped on the title screen, worn straight away
export function openCustomizer(menus, back, file = null) {
  const app = menus.app, S = app.settings, before = S.look, beforeName = S.playerName, beforeSkins = S.mySkins;
  S.mySkins = (Array.isArray(S.mySkins) ? S.mySkins : []).filter(q => q && normalizeLook({ file: q.url }).file).slice(0, MAX_SKINS);
  let fit = null;                                                                                         // the picture being lined up, and the skin made from it
  let look = normalizeLook(S.look), tab = menus._lookTab || 0, spin = 0.45, auto = true, tilt = -0.08, walk = false;
  const m = menus.base(false), d = el('div', 'dialog wide custom', m);
  el('h2', '', d, 'Your Character');
  const cols = el('div', 'cz', d), left = el('div', 'czLeft', cols), right = el('div', 'czRight', cols);
  const stage = el('div', 'czStage', left), cv = el('canvas', '', stage); cv.width = 230; cv.height = 320;
  el('span', 'czHint', stage, 'drag to turn');
  const nameRow = el('label', 'czName', left, 'Name'), name = el('input', '', nameRow);
  name.type = 'text'; name.maxLength = 16; name.value = S.playerName || 'Jacob';
  name.addEventListener('focus', () => { app.input.textFocus = true; }); name.addEventListener('blur', () => { app.input.textFocus = false; });
  name.addEventListener('keydown', (e) => e.stopPropagation());
  const quick = el('div', 'btns', left);
  const button = (parent, label, fn, cls = 'btn small') => { const b = el('button', cls, parent, label); b.onclick = () => { app.audio.play('click'); fn(b); }; return b; };
  button(quick, 'Surprise Me', () => { set(randomLook()); });
  button(quick, 'Walk', (b) => { walk = !walk; b.textContent = walk ? 'Stand' : 'Walk'; });

  const tabs = el('div', 'tabs', right), body = el('div', 'czBody', right), note = el('p', 'czNote', right);
  function set(patch) { look = normalizeLook(Object.assign({}, look, patch)); S.look = look; body.querySelectorAll('[data-k]').forEach(mark); }
  const mark = (b) => { const v = look[b.dataset.k]; b.classList.toggle('on', String(v) === b.dataset.v); if (b.type === 'color') { b.value = v; b.parentElement.classList.toggle('on', ![...b.closest('.czRow').querySelectorAll('button')].some(q => q.dataset.v === v)); } };

  const rows = {
    choice(key, label, list) {
      const r = el('div', 'czRow', body); el('b', '', r, label);
      const g = el('div', 'czChips', r);
      for (const [v, t] of list) { const b = button(g, t, () => set({ [key]: v }), 'czChip'); b.dataset.k = key; b.dataset.v = String(v); }
    },
    color(key, label, list) {
      const r = el('div', 'czRow', body); el('b', '', r, label);
      const g = el('div', 'czChips', r);
      for (const v of list) { const b = button(g, '', () => set({ [key]: v }), 'czSwatch'); b.style.background = v; b.dataset.k = key; b.dataset.v = v; b.title = v; b.setAttribute('aria-label', label + ' ' + v); }
      const w = el('label', 'czSwatch any', g); w.title = 'Any colour';
      const inp = el('input', '', w); inp.type = 'color'; inp.dataset.k = key; inp.setAttribute('aria-label', label + ': any colour');
      inp.oninput = () => set({ [key]: inp.value });
    },
    presets() {
      const g = el('div', 'czPresets', body);
      const add = (label, q, gone) => {
        const cell = el('div', 'czCell', g), b = button(cell, '', () => { look = normalizeLook(q); set({}); }, 'czPreset'), c = el('canvas', '', b); c.width = 76; c.height = 104; b.setAttribute('aria-label', label);
        const n = normalizeLook(q), draw = () => paintHuman(c, n, [], { yaw: 0.45, ss: 2, midY: 17, span: 44 });
        draw(); if (n.file) setTimeout(draw, 120);                                                        // skin files take a moment to open
        if (gone) { const x = button(cell, '×', gone, 'czGone'); x.title = 'Remove this skin'; x.setAttribute('aria-label', 'Remove this skin'); }
      };
      const plus = button(g, '<b>+</b><span>Add a Minecraft skin</span>', () => show(TABS.length - 1), 'czPreset czAdd'); plus.type = 'button';
      for (const q of S.mySkins) add('Your skin', wearing(q), () => { S.mySkins = S.mySkins.filter(p => p !== q); if (look.file === q.url) set({ file: null }); show(0); });
      for (const [label, q] of PRESETS) add(label, q);
    },
    file() {
      const z = el('div', 'czDrop' + (fit ? ' small' : ''), body);
      el('b', '', z, fit ? 'Drop another picture here' : 'Drop your Minecraft skin here');
      if (!fit) el('p', '', z, 'A <u>skin file</u> (the flat 64×64 picture) is copied exactly. A <u>normal picture</u> of your skin works too: the game copies the front, then fills in the back and sides.');
      const r = el('div', 'btns', z), pick = el('input', '', z); pick.type = 'file'; pick.accept = 'image/*'; pick.hidden = true;
      button(r, 'Choose a Picture', () => pick.click());
      if (look.file) button(r, 'Take Skin Off', () => { fit = null; set({ file: null }); show(tab); note.textContent = 'Back to your own design.'; });
      pick.onchange = () => { const f = pick.files && pick.files[0]; pick.value = ''; if (f) take(f); };
      if (fit) fitter(body);
    },
  };
  const wearing = (q) => ({ file: q.url, slim: !!q.slim });
  // keep a skin in the player's own list, in place of an earlier try at the same picture
  function keep(q) {
    const e = { url: q.url, slim: !!q.slim }, old = fit && fit.kept ? S.mySkins.indexOf(fit.kept) : -1;
    if (old >= 0) S.mySkins = S.mySkins.map((p, i) => (i === old ? e : p)); else S.mySkins = [e, ...S.mySkins.filter(p => p.url !== e.url)].slice(0, MAX_SKINS);
    if (fit) fit.kept = e;
    look = normalizeLook(wearing(e)); set({});
  }
  async function take(f) {
    note.textContent = 'Reading the picture…';
    try {
      const pic = studyPicture(await openPicture(f)); fit = null;
      if (!cv.isConnected) return;
      if (pic.sheet) { keep({ url: pic.sheet.url, slim: pic.sheet.slim }); show(TABS.length - 1); note.textContent = look.file ? 'Your skin is on! It is saved under Skins. Hats and back items still work on top of it.' : 'That skin is too big to save.'; return; }
      fit = { pic, box: Object.assign({}, pic.box), slim: pic.slim, face: pic.face, kept: null };
      show(TABS.length - 1); convert();
    } catch (e) { note.textContent = e.message; }
  }
  function convert() {
    try { keep(skinFromPicture(fit.pic, fit.box, { slim: fit.slim, face: fit.face, look: before })); note.textContent = 'If it looks wrong, drag the outline until it fits your character.'; } catch (e) { note.textContent = e.message; }
  }
  // the picture with an outline of the body to line up: drag it to move, drag a corner to stretch it
  function fitter(parent) {
    const { pic } = fit, k = Math.min(1, 300 / pic.h, 330 / pic.w), W = Math.round(pic.w * k), H = Math.round(pic.h * k);
    const wrap = el('div', 'czFit', parent), c = el('canvas', '', wrap), side = el('div', 'czFitSide', wrap), x = c.getContext('2d'); c.width = W; c.height = H;
    const draw = () => {
      const { box: b, face, slim } = fit, X = b.x * k, Y = b.y * k, w = b.w * k, h = b.h * k, aw = slim ? 3 : 4, u = w / (face ? 8 : 8 + aw * 2), v = h / (face ? 8 : 32);
      x.clearRect(0, 0, W, H); x.drawImage(pic.canvas, 0, 0, W, H); x.fillStyle = 'rgba(8,12,24,0.35)'; x.beginPath(); x.rect(0, 0, W, H); x.rect(X, Y, w, h); x.fill('evenodd');
      const line = (a, e, p, q) => { for (const [col, t] of [['#000', 4], ['#ffe070', 2]]) { x.strokeStyle = col; x.lineWidth = t; x.strokeRect(X + a * u, Y + e * v, p * u, q * v); } };
      if (face) line(0, 0, 8, 8); else { line(aw, 0, 8, 8); line(aw, 8, 8, 12); line(0, 8, aw, 12); line(aw + 8, 8, aw, 12); line(aw, 20, 4, 12); line(aw + 4, 20, 4, 12); }
      for (const [px, py] of [[X, Y], [X + w, Y], [X, Y + h], [X + w, Y + h]]) { x.fillStyle = '#000'; x.fillRect(px - 7, py - 7, 14, 14); x.fillStyle = '#fff'; x.fillRect(px - 5, py - 5, 10, 10); }
    };
    const spot = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W / k, (e.clientY - r.top) / r.height * H / k]; };
    let hold = null;
    c.addEventListener('pointerdown', (e) => {
      const [px, py] = spot(e), b = fit.box, near = 16 / k; hold = { px, py, b: Object.assign({}, b), sx: Math.abs(px - b.x) < near ? -1 : Math.abs(px - b.x - b.w) < near ? 1 : 0, sy: Math.abs(py - b.y) < near ? -1 : Math.abs(py - b.y - b.h) < near ? 1 : 0 };
      if (!hold.sx || !hold.sy) hold.sx = hold.sy = 0;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', (e) => {
      if (!hold) return;
      const [px, py] = spot(e), dx = px - hold.px, dy = py - hold.py, q = hold.b, b = fit.box, least = fit.face ? 12 : 16;
      if (!hold.sx) { b.x = Math.max(-q.w / 2, Math.min(pic.w - q.w / 2, q.x + dx)); b.y = Math.max(-q.h / 2, Math.min(pic.h - q.h / 2, q.y + dy)); }
      else { b.w = Math.max(least, q.w + dx * hold.sx); b.h = Math.max(least, q.h + dy * hold.sy); if (hold.sx < 0) b.x = q.x + q.w - b.w; if (hold.sy < 0) b.y = q.y + q.h - b.h; }
      draw();
    });
    const drop = () => { if (hold) { hold = null; convert(); } };
    c.addEventListener('pointerup', drop); c.addEventListener('pointercancel', drop);
    const choice = (label, key, list) => { el('b', '', side, label); const g = el('div', 'czChips', side); const bs = list.map(([v, t]) => { const b = button(g, t, () => { if (fit[key] === v) return; fit[key] = v; if (key === 'face') { const q = fit.box; fit.box = v ? { x: q.x + q.w * 0.25, y: q.y, w: q.w / 2, h: q.h / 4 } : { x: q.x - q.w / 2, y: q.y, w: q.w * 2, h: q.h * 4 }; } bs.forEach((p, i) => p.classList.toggle('on', list[i][0] === fit[key])); draw(); convert(); }, 'czChip' + (fit[key] === v ? ' on' : '')); return b; }); };
    choice('What it shows', 'face', [[false, 'Whole body'], [true, 'Just the face']]); choice('Arms', 'slim', [[false, 'Classic'], [true, 'Slim']]);
    el('p', '', side, 'Drag the outline to move it. Drag a white corner to resize it.');
    draw();
  }
  const show = (i) => {
    tab = menus._lookTab = i; body.innerHTML = ''; body.scrollTop = 0; note.textContent = '';
    [...tabs.children].forEach((t, k) => t.classList.toggle('on', k === i));
    for (const [kind, ...rest] of TABS[i][1]) rows[kind](...rest);
    if (look.file && i > 0 && i < 4) note.textContent = 'You are wearing a Minecraft skin, so these only show once you take it off.';
    body.querySelectorAll('[data-k]').forEach(mark);
  };
  TABS.forEach(([t], i) => button(tabs, t, () => show(i), 'tab'));
  show(Math.min(tab, TABS.length - 1));

  // pictures can be dropped anywhere on this screen, or pasted
  const from = (dt) => { const f = [...(dt.files || [])].find(q => /^image\//.test(q.type)) || [...(dt.files || [])][0]; if (f) take(f); else if ([...(dt.types || [])].some(t => /uri|html/.test(t))) { show(TABS.length - 1); note.textContent = 'That was a link, not a picture. Save the picture to your computer first (right click, Save image), then drop the file here.'; } };
  let over = 0;
  m.addEventListener('dragenter', () => { over++; m.classList.add('dropping'); }); m.addEventListener('dragleave', () => { if (--over <= 0) { over = 0; m.classList.remove('dropping'); } });
  m.addEventListener('dragover', (e) => e.preventDefault());
  m.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); over = 0; m.classList.remove('dropping'); from(e.dataTransfer); });
  const paste = (e) => { if (!cv.isConnected) { window.removeEventListener('paste', paste); return; } const f = e.clipboardData && [...e.clipboardData.files].find(q => /^image\//.test(q.type)); if (f) { e.preventDefault(); take(f); } };
  window.addEventListener('paste', paste);
  if (file) take(file);

  // spin by dragging
  let drag = null;
  stage.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, spin, tilt]; auto = false; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (drag) { spin = drag[2] - (e.clientX - drag[0]) * 0.012; tilt = Math.max(-0.7, Math.min(0.5, drag[3] - (e.clientY - drag[1]) * 0.006)); } });
  stage.addEventListener('pointerup', () => { drag = null; });
  let last = 0;
  const frame = (t) => {
    if (!cv.isConnected) return;
    requestAnimationFrame(frame);
    if (t - last < 40) return;
    if (auto) spin = 0.45 + Math.sin(t / 1600) * 0.5;
    last = t;
    paintHuman(cv, look, [], { yaw: spin, pitch: tilt, walk, midY: 18, span: 46 });
  };
  requestAnimationFrame(frame);

  const btns = el('div', 'btns', d);
  button(btns, 'Done', () => { S.look = look; S.playerName = cleanName(name.value); app.input.textFocus = false; app.saveSettings(); if (app.game.onLookChanged) app.game.onLookChanged(); back(); }, 'btn primary');
  button(btns, 'Cancel', () => { S.look = before; S.playerName = beforeName; S.mySkins = beforeSkins; app.input.textFocus = false; back(); }, 'btn');
}

// The player standing beside a menu, with the button that opens the customizer underneath. They look at the pointer, turn
// when dragged, and take a dropped skin.
export function characterStand(menus, m, back) {
  const app = menus.app, box = el('div', 'standing', m), name = el('div', 'standName', box); name.textContent = cleanName(app.settings.playerName);
  const cv = el('canvas', '', box); cv.width = 240; cv.height = 360; cv.title = 'Drag to turn';
  const open = (f) => { app.audio.init(); app.audio.play('click'); openCustomizer(menus, back, f || null); };
  el('button', 'btn', box, 'Customize Character').onclick = () => open();
  let yaw = 0.35, drag = null, px = 0, py = 0, last = -1e9, moved = 0;
  cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, yaw]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointerup', () => { drag = null; });
  m.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left - r.width / 2) / 500; py = (e.clientY - r.top - r.height * 0.2) / 500; moved = performance.now(); if (drag) yaw = drag[1] - (e.clientX - drag[0]) * 0.012; });
  m.addEventListener('dragover', (e) => e.preventDefault());
  m.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); const f = [...e.dataTransfer.files].find(q => /^image\//.test(q.type)); if (f) open(f); });
  const look = normalizeLook(app.settings.look);
  const frame = (t) => {
    if (!cv.isConnected) return;
    requestAnimationFrame(frame);
    if (t - last < (drag || t - moved < 400 ? 50 : 100) || !cv.offsetParent) return;
    last = t; const turned = Math.abs(((yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) < 1.3;
    paintHuman(cv, look, [], { yaw, pitch: -0.06, midY: 17.5, span: 42, lookX: turned ? Math.max(-0.7, Math.min(0.7, px)) : 0, lookY: turned ? Math.max(-0.4, Math.min(0.4, py)) : 0 });
  };
  requestAnimationFrame(frame);
  return box;
}

// names travel to other players, so keep them short and plain
export function cleanName(s) { return String(s || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16) || 'Jacob'; }
