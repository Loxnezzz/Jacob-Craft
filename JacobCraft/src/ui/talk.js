// The talking window for the people who live in the landmarks: a moving portrait, words that type themselves out,
// questions to ask, a job to do for them and their little shop.
import { el } from './ui.js';
import { escapeHtml } from './menus.js';
import { ITEMS, I } from '../game/items.js';
import { NPCS, npcTitle, npcAnswer, npcHello } from '../mobs/npcs.js';
import { paintModel } from '../gfx/portrait.js';
import { box, PAT } from '../mobs/models.js';

const tone = (h) => box([0, 0, 0], [1, 1, 1], h).c, WHITE = tone('#f4f2ea'), DARK = tone('#1c1a20');

// eyes are drawn by the graphics card in the world; the painted portrait gets simple ones made of boxes
function portraitParts(model) {
  return model._portrait || (model._portrait = model.parts.map(p => Object.assign({}, p, {
    boxes: p.boxes.flatMap(b => b.asleep ? [] : b.p !== PAT.eye ? [b] : [
      Object.assign({}, b, { c: WHITE, c2: WHITE, p: PAT.flat, pa: 0 }),
      Object.assign({}, b, { o: [b.o[0] + b.s[0] / 2 - 0.5, b.o[1] + 0.35, b.o[2] - 0.06], s: [1, 1.35, 0.1], c: b.c, c2: b.c, p: PAT.flat, pa: 0 }),
      Object.assign({}, b, { o: [b.o[0] + b.s[0] / 2 - 0.22, b.o[1] + 0.75, b.o[2] - 0.1], s: [0.5, 0.65, 0.1], c: DARK, c2: DARK, p: PAT.flat, pa: 0 }),
    ]),
  })));
}

export function openTalk(game, v, tradeRows) {
  const ui = game.ui, p = game.player, D = v.data, R = NPCS[D.role], pitch = 0.9 + (D.look % 40) / 100 + (D.gender ? 0.25 : 0);
  v.talking = true; game.onMet && game.onMet(D.role);
  game.audio.mob('hmm', v, pitch);
  ui.openScreen('villager', (root) => {
    const panel = el('div', 'panel talk', root), top = el('div', 'talk-top', panel);
    const left = el('div', 'talk-face', top), cv = el('canvas', '', left); cv.width = 168; cv.height = 184;
    const right = el('div', 'talk-main', top);
    el('div', 'talk-name', right, `${escapeHtml(v.name)}<span>${escapeHtml(npcTitle(D.role, D.gender))}</span>`);
    const words = el('div', 'talk-words', right), asks = el('div', 'talk-asks', right), job = el('div', 'talk-job', panel), shop = el('div', '', panel);

    // the words appear a few letters at a time, the mouth and hands follow
    let text = '', shown = 0, blip = 0;
    const say = (s) => { text = s; shown = 0; blip = 0; words.textContent = ''; };
    words.onmousedown = () => { shown = text.length; words.textContent = text; };
    const parts = portraitParts(v.model), POSE = {};
    let t0 = performance.now(), drawn = -1;
    const frame = () => {
      if (!cv.isConnected) return;
      requestAnimationFrame(frame);
      const now = performance.now(), dt = Math.min(0.1, (now - t0) / 1000); t0 = now;
      const busy = shown < text.length;
      if (busy) {
        shown = Math.min(text.length, shown + dt * 48); words.textContent = text.slice(0, Math.floor(shown));
        if ((blip -= dt) <= 0) { blip = 0.42 + Math.random() * 0.25; game.audio.mob('hmm', v, pitch * (0.92 + Math.random() * 0.2)); }
      }
      const step = Math.floor(now / (busy ? 90 : 220)); if (step === drawn) return; drawn = step;
      const t = now / 1000, k = busy ? 1 : 0.25;
      POSE.head = [Math.sin(t * 7) * 0.06 * k, Math.sin(t * 1.1) * 0.12, Math.sin(t * 2.3) * 0.05 * k];
      POSE.armR = [busy ? 0.5 + Math.sin(t * 5) * 0.25 : 0.1, 0, 0.12]; POSE.armL = [0.08 + (busy ? Math.sin(t * 4) * 0.12 : 0), 0, -0.1]; POSE.foreR = [busy ? 0.7 : 0.12, 0, 0]; POSE.foreL = [0.15, 0, 0];
      paintModel(cv, parts, (pt) => POSE[pt.name] || pt.rest || null, { yaw: 0.38, pitch: -0.06, midY: 25.5, span: 19.5, ss: 1.5, time: t });
    };
    requestAnimationFrame(frame);

    const asked = new Set();
    const showAsks = () => {
      asks.innerHTML = '';
      R.ask.forEach(([q, a], i) => { const b = el('button', 'btn small' + (asked.has(i) ? ' seen' : ''), asks, escapeHtml(q)); b.onclick = () => { asked.add(i); game.audio.play('click'); say(npcAnswer(v, a)); showAsks(); }; });
      const s = el('button', 'btn small shop', asks, shop.childNodes.length ? 'Close shop' : 'Show me your things');
      s.onclick = () => { game.audio.play('click'); if (shop.childNodes.length) shop.innerHTML = ''; else openShop(); showAsks(); };
      const bye = el('button', 'btn small', asks, 'Goodbye'); bye.onclick = () => ui.closeScreen();
    };
    const openShop = () => {
      shop.innerHTML = '';
      const half = R.half && (D.quest || 0) >= R.quests.length;
      tradeRows(game, v, el('div', 'trade-list', shop), half ? R.trades.map(([c, g]) => [c.map(([n, k]) => [n, Math.max(1, Math.ceil(k / 2))]), g]) : R.trades);
      el('div', '', shop).style.height = '8px'; ui.playerSlots(shop);
    };

    // the job
    const showJob = () => {
      const q = R.quests[D.quest || 0];
      job.classList.toggle('hidden', !q); if (!q) return;
      const left2 = q.clear ? v.foesLeft(q.clear) : 0, can = q.clear ? left2 === 0 : q.need.every(([n, c]) => p.inventory.count(I[n]) >= c);
      job.innerHTML = `<div class="ask"><b>!</b> ${escapeHtml(q.ask)}</div>`;
      const row = el('div', 'row', job);
      if (q.clear) el('span', 'left' + (can ? ' ok' : ''), row, can ? 'All gone!' : `${left2} ${escapeHtml(left2 === 1 ? q.clear.name.slice(0, -1) : q.clear.name)} left`);
      else for (const [n, c] of q.need) { const have = Math.min(c, p.inventory.count(I[n])); ui.renderStackInto(el('div', 'slot', row), { id: I[n], count: 1 }); el('span', 'left' + (have >= c ? ' ok' : ''), row, `${have}/${c} ${escapeHtml(ITEMS[I[n]].label)}`); }
      el('span', 'arrow', row, '➜');
      for (const [n, c] of q.reward) { const s = el('div', 'slot', row); s.title = ITEMS[I[n]].label; ui.renderStackInto(s, { id: I[n], count: c }); }
      const b = el('button', 'btn small primary', row, q.clear ? 'We did it!' : 'Hand over'); b.disabled = !can;
      b.onclick = () => {
        if (q.need) for (const [n, c] of q.need) p.inventory.remove(I[n], c);
        for (const [n, c] of q.reward) game.giveItem(I[n], c);
        D.quest = (D.quest || 0) + 1; p.xp += 10; game.onJobDone && game.onJobDone();
        game.audio.play('levelup'); game.particles.hearts(v.x, v.y + 1.8, v.z);
        ui.toast('Job done!', escapeHtml(q.reward.map(([n, c]) => (c > 1 ? c + ' ' : '') + ITEMS[I[n]].label).join(', ')));
        say(q.done); showJob(); if (shop.childNodes.length) openShop();
      };
    };
    say(D.grudge > 2 ? 'I am not sure I want to talk to somebody who hits me.' : !R.quests[D.quest || 0] ? R.after : npcHello(D.role));
    showAsks(); showJob();
  });
  ui._talkingVillager = v;
}
