// The character customizer: a big live preview you can spin, and tabs of choices. Every change shows at once and is kept
// when you press Done; Cancel puts the old character back.
import { el } from './ui.js';
import { paintHuman, normalizeLook } from '../gfx/human.js';
import { OPTIONS, PRESETS, SKIN_TONES, HAIR_COLORS, EYE_COLORS, CLOTH_COLORS, randomLook, skinFromImage } from '../gfx/skin.js';

// tab: [name, rows]; a row is [kind, key, label, choices]
const C = (key, label) => ['choice', key, label, OPTIONS[key]], P = (key, label, colors) => ['color', key, label, colors];
const TABS = [
  ['Styles', [['presets']]],
  ['Face', [P('skin', 'Skin', SKIN_TONES), P('eyes', 'Eye colour', EYE_COLORS), C('eyeStyle', 'Eyes'), C('brows', 'Eyebrows'), C('mouth', 'Mouth'), C('beard', 'Beard'), C('marks', 'Extras')]],
  ['Hair', [C('hair', 'Hairstyle'), P('hairColor', 'Hair colour', HAIR_COLORS)]],
  ['Clothes', [C('top', 'Top'), P('topColor', 'Main colour', CLOTH_COLORS), P('topColor2', 'Second colour', CLOTH_COLORS), C('emblem', 'Picture on it'), C('legs', 'Bottoms'), P('legColor', 'Bottoms colour', CLOTH_COLORS), P('shoes', 'Shoes', CLOTH_COLORS), ['choice', 'slim', 'Arms', [[false, 'Classic'], [true, 'Slim']]]]],
  ['Hats & Glasses', [C('hat', 'Hat'), P('hatColor', 'Hat colour', CLOTH_COLORS), C('glasses', 'Glasses'), P('glassesColor', 'Glasses colour', CLOTH_COLORS)]],
  ['Back', [C('back', 'On your back'), P('backColor', 'Colour', CLOTH_COLORS)]],
  ['Skin File', [['file']]],
];

export function openCustomizer(menus, back) {
  const app = menus.app, S = app.settings, before = S.look, beforeName = S.playerName;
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
      for (const [label, q] of PRESETS) {
        const b = button(g, '', () => { look = normalizeLook(q); set({}); }, 'czPreset'), c = el('canvas', '', b); c.width = 76; c.height = 104; el('span', '', b, label);
        paintHuman(c, normalizeLook(q), [], { yaw: 0.45, ss: 2 });
      }
    },
    file() {
      el('p', '', body, 'Got a skin picture from a skin website or one you drew? Pick the 64×64 PNG file and wear it here.');
      const r = el('div', 'btns', body), pick = el('input', '', body); pick.type = 'file'; pick.accept = 'image/png'; pick.hidden = true;
      button(r, 'Choose Skin File', () => pick.click());
      button(r, 'Remove Skin File', () => { set({ file: null }); note.textContent = 'Back to your own design.'; });
      pick.onchange = () => {
        const f = pick.files && pick.files[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = () => { const img = new Image(); img.onload = () => { try { const q = skinFromImage(img); set({ file: q.url }); note.textContent = look.file ? 'Skin loaded. Hats and back items still work on top of it.' : 'That skin picture is too big to save.'; } catch (e) { note.textContent = e.message; } }; img.onerror = () => { note.textContent = 'That file is not a picture the game can read.'; }; img.src = rd.result; };
        rd.readAsDataURL(f); pick.value = '';
      };
    },
  };
  const show = (i) => {
    tab = menus._lookTab = i; body.innerHTML = ''; body.scrollTop = 0; note.textContent = '';
    [...tabs.children].forEach((t, k) => t.classList.toggle('on', k === i));
    for (const [kind, ...rest] of TABS[i][1]) rows[kind](...rest);
    if (look.file && i > 0 && i < 4) note.textContent = 'You are wearing a skin file, so these only show once you remove it.';
    body.querySelectorAll('[data-k]').forEach(mark);
  };
  TABS.forEach(([t], i) => button(tabs, t, () => show(i), 'tab'));
  show(Math.min(tab, TABS.length - 1));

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
  button(btns, 'Cancel', () => { S.look = before; S.playerName = beforeName; app.input.textFocus = false; back(); }, 'btn');
}

// names travel to other players, so keep them short and plain
export function cleanName(s) { return String(s || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16) || 'Jacob'; }
