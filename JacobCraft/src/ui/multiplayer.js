// Playing together: finding a game, opening your own world to friends, and swapping codes with a computer on the same Wi-Fi.
import { el } from './ui.js';
import { cleanName } from './customize.js';
import { LocalNet, RoomNet, rid, rtcAnswer, rtcInvite } from '../net/links.js';
import { ClientSession, HostSession, MAX_PLAYERS, PROTO } from '../net/session.js';

const HOW = { local: 'on this computer', wifi: 'same Wi-Fi', room: 'on this game page' };

// the shared game page blocks direct connections, so Wi-Fi codes are only offered in the one-file game
const hosted = () => !!(globalThis.claude && globalThis.claude.use);

export class Multiplayer {
  constructor(app) {
    this.app = app; this.local = null; this.room = null; this.view = null; this.invites = [];
    let id = ''; try { id = localStorage.getItem('jc_gid') || ''; } catch (e) { /* storage off */ }
    if (!/^[a-z0-9]{6,20}$/.test(id)) { id = rid(12); try { localStorage.setItem('jc_gid', id); } catch (e) { /* only for this visit */ } }
    this.gid = id;
  }
  get session() { return this.app.game.net; }
  // the ways of finding games start up the first time they are needed
  start() {
    if (this.started) return; this.started = true;
    this.local = new LocalNet(); this.local.onGames = () => this.changed();
    RoomNet.open().then(r => { this.room = r; if (!r) return; r.onGames = () => this.changed(); if (this.session && this.session.host) this.openRoom(); this.changed(); });
  }
  games() { const ok = (g) => g.info && typeof g.info === 'object'; return [...(this.local && this.local.ok ? this.local.games.values() : []), ...(this.room && this.room.ok ? this.room.games.values() : [])].filter(ok); }
  changed() { if (this.view && this.view.isConnected) this.view.refresh(); else this.view = null; }
  me() { const S = this.app.settings; return { gid: this.gid, name: cleanName(S.playerName), look: S.look }; }

  // ---------------------------------------------------------------- hosting
  host() {
    if (this.session) return;
    this.start();
    const g = this.app.game, S = this.app.settings;
    const s = new HostSession(g, this.app, { pvp: S.mpPvp, cheats: S.mpCheats });
    this.info = () => ({ name: String(g.meta.name || 'World').slice(0, 40), by: cleanName(S.playerName), n: 1 + s.peers.size, max: MAX_PLAYERS, v: PROTO });
    this.local.host(this.info, (l) => s.join(l));
    if (this.room) this.openRoom();
    g.ui.chat('Your world is open. Friends can join from Multiplayer on the title screen.', '#ffe070');
  }
  openRoom() { const s = this.session; if (s && s.host) this.room.host(this.info, (l) => s.join(l)).catch(e => console.warn('could not open the game on this page', e)); }
  // stop sharing the world, and save what the guests were carrying first
  async stop(why) {
    const s = this.session; if (!s || !s.host) return;
    if (this.local) this.local.stopHosting(); if (this.room) this.room.stopHosting();
    for (const i of this.invites.splice(0)) i.cancel();
    await s.farewell(why);
  }

  // ---------------------------------------------------------------- joining
  async join(how) {
    const app = this.app; app.menus.loading('Joining the game…');
    let link; try { link = await how(); } catch (e) { app.menus.message('Could not join', e.message, () => this.title()); return; }
    app.joinWorld(new ClientSession(app.game, app, link), this.me());
  }
  joinGame(g) { this.join(() => (g.how === 'room' ? this.room : this.local).join(g.id)); }

  // ---------------------------------------------------------------- screens
  dialog(title) {
    const m = this.app.mode === 'game' ? this.overGame() : this.app.menus.base(false), d = el('div', 'dialog mp', m);
    el('h2', '', d).textContent = title;
    return d;
  }
  overGame() { const M = this.app.menus; M.clear(); const m = M.el = el('div', '', M.root); m.id = 'menu'; m.style.background = 'rgba(0,0,0,0.45)'; return m; }
  btn(p, label, fn, cls = 'btn') { const b = el('button', cls, p); b.textContent = label; b.onclick = () => { this.app.audio.init(); this.app.audio.play('click'); fn(b); }; return b; }
  field(i) { const I = this.app.input; i.onfocus = () => { I.textFocus = true; }; i.onblur = () => { I.textFocus = false; }; i.addEventListener('keydown', (e) => e.stopPropagation()); return i; }
  leaveField() { this.app.input.textFocus = false; }

  title() {
    this.start(); this.local.look();
    const app = this.app, S = app.settings, d = this.dialog('Multiplayer');
    const lab = el('label', 'mpName', d); el('span', '', lab, 'Your name');
    const name = this.field(el('input', '', lab)); name.type = 'text'; name.maxLength = 16; name.value = S.playerName || 'Jacob';
    name.onchange = () => { S.playerName = name.value = cleanName(name.value); app.saveSettings(); };
    el('p', 'mpHead', d, 'Games you can join');
    const list = this.view = el('div', 'wlist', d);
    let was = null;
    list.refresh = () => {
      const games = this.games(), key = JSON.stringify(games.map(g => [g.id, g.info])); if (key === was) return; was = key;
      list.textContent = '';
      if (!games.length) { el('p', '', list, 'Looking for games… When a friend opens their world, it shows up here.'); return; }
      for (const g of games) {
        const i = g.info, row = el('div', 'w', list), t = el('div', '', row), full = i.n >= i.max, old = i.v !== PROTO;
        t.style.flex = '1'; el('div', 'nm', t).textContent = String(i.name || 'World').slice(0, 40);
        el('div', 'meta', t).textContent = `${String(i.by || 'Somebody').slice(0, 16)}'s world, ${HOW[g.how]}, ${+i.n || 1} of ${+i.max || MAX_PLAYERS} players`;
        const b = this.btn(row, full ? 'Full' : old ? 'Other version' : 'Join', () => { name.onchange(); this.leaveField(); this.joinGame(g); }); b.disabled = full || old;
      }
    };
    list.refresh();
    el('p', '', d, '<b>Same computer:</b> open the game in another tab or window and it finds your world by itself.<br>' + (hosted() ? '<b>Another computer:</b> a friend you share this page with sees your world here too. Same Wi-Fi codes need the one-file version of the game.' : '<b>Same Wi-Fi:</b> the friend who hosts sends you an invite code.'));
    const b = el('div', 'btns', d);
    if (!hosted()) this.btn(b, 'Join With a Code', () => { name.onchange(); this.leaveField(); this.enterCode(); });
    this.btn(b, 'Host One of My Worlds', () => { name.onchange(); this.leaveField(); app.hostNext = true; app.menus.worlds(); });
    this.btn(b, 'Back', () => { this.leaveField(); app.menus.title(); });
  }

  codeBox(p, value) {
    const t = this.field(el('textarea', 'mpCode', p)); t.spellcheck = false; t.rows = 4;
    if (value !== undefined) {
      t.value = value; t.readOnly = true; t.onclick = () => t.select();
      const b = this.btn(p, 'Copy Code', () => { t.select(); const done = () => { b.textContent = 'Copied!'; setTimeout(() => { b.textContent = 'Copy Code'; }, 1500); }, old = () => { if (document.execCommand('copy')) done(); }; if (navigator.clipboard) navigator.clipboard.writeText(value).then(done, old); else old(); });
    }
    return t;
  }
  internet(p, get, set) {
    const lab = el('label', 'mpCheck', p), c = el('input', '', lab); c.type = 'checkbox'; c.checked = get();
    el('span', '', lab, 'We are not on the same Wi-Fi. (Asks a Google server for your internet address, and puts that address in the code.)');
    c.onchange = () => set(c.checked);
  }

  // the friend's side of a code: paste the invite, send back the reply
  enterCode() {
    const d = this.dialog('Join With a Code'); let net = !!this.wide, peer = null, gone = false;
    const quit = () => { gone = true; if (peer) peer.cancel(); this.leaveField(); this.title(); };
    el('p', '', d, 'Ask the friend who is hosting for an invite code (Pause menu, then Play With Friends), and paste it here.');
    const box = this.codeBox(d); box.placeholder = 'JC…';
    this.internet(d, () => net, (v) => { this.wide = net = v; });
    const note = el('p', 'mpNote', d), b = el('div', 'btns', d);
    this.btn(b, 'Next', async (go) => {
      go.disabled = true; note.textContent = 'Making your reply code…';
      try { peer = await rtcAnswer(box.value, net); } catch (e) { note.textContent = e.message; go.disabled = false; return; }
      if (gone) { peer.cancel(); return; }
      this.leaveField();
      const f = this.dialog('Send Back This Reply');
      el('p', '', f, 'Send this reply code to your friend. Once they paste it into their game, you join by yourself. Keep this page open.');
      this.codeBox(f, peer.code);
      const wait = el('p', 'mpNote', f, 'Waiting for your friend…'), c = el('div', 'btns', f); this.btn(c, 'Cancel', quit);
      peer.opened.then((link) => { if (!gone) { this.leaveField(); this.join(async () => link); } }, (e) => { if (!gone) wait.textContent = e.message; });
    });
    this.btn(b, 'Back', quit);
  }

  // pause menu, "Play With Friends"
  hosting() {
    const app = this.app, S = app.settings, s = this.session, back = () => app.menus.pause();
    const d = this.dialog('Play With Friends');
    if (!s) {
      el('p', '', d, 'Open this world so friends can join you. It stays saved here with you, and it closes when you leave.');
      this.rules(d);
      const b = el('div', 'btns', d);
      this.btn(b, 'Open This World', () => { this.host(); this.hosting(); }); this.btn(b, 'Back', back);
      return;
    }
    const list = this.view = el('div', 'wlist', d);
    list.refresh = () => {
      list.textContent = '';
      const row = (name, meta, kick) => { const r = el('div', 'w', list), t = el('div', '', r); t.style.flex = '1'; el('div', 'nm', t).textContent = name; el('div', 'meta', t).textContent = meta; if (kick) this.btn(r, 'Remove', kick); };
      row(cleanName(S.playerName), s.host ? 'You, hosting' : 'You');
      for (const p of s.players.values()) row(p.name, s.host ? 'Playing ' + (p.peer ? HOW[p.peer.link.kind] || '' : '') : p.pid === 'h' ? 'Hosting' : 'Playing', s.host ? () => s.kick(p.pid) : null);
      if (s.host && !s.players.size) el('p', '', list, 'Nobody has joined yet.');
    };
    list.refresh();
    if (s.host) {
      el('p', '', d, '<b>Same computer:</b> open the game in another tab or window, then Multiplayer, then Join.<br>' + (hosted() ? '<b>Another computer:</b> share this page with your friend, then they do the same.' : '<b>Same Wi-Fi:</b> press Invite a Friend.'));
      this.rules(d);
    }
    const b = el('div', 'btns', d);
    if (s.host) { if (!hosted()) this.btn(b, 'Invite a Friend', () => this.invite()); this.btn(b, 'Close to Friends', () => { this.stop('The host closed the world.').then(() => this.hosting()); }); }
    this.btn(b, 'Back', back);
  }
  rules(d) {
    const S = this.app.settings, box = el('div', 'mpRules', d);
    const tick = (label, k, field, dflt) => { const l = el('label', 'mpCheck', box), c = el('input', '', l); c.type = 'checkbox'; c.checked = S[k] ?? dflt; el('span', '', l, label); c.onchange = () => { S[k] = c.checked; this.app.saveSettings(); const s = this.session; if (s && s.host) s.rules({ [field]: c.checked }); }; };
    tick('Players can hurt each other', 'mpPvp', 'pvp', false);
    tick('Friends can use commands like /give', 'mpCheats', 'cheats', true);
  }

  // the host's side of a code: show the invite, paste the reply
  async invite() {
    const d = this.dialog('Invite a Friend'); let gone = false, inv = null;
    const drop = () => { if (inv) { inv.cancel(); this.invites = this.invites.filter(i => i !== inv); inv = null; } };
    const back = () => { gone = true; drop(); this.leaveField(); this.hosting(); };
    el('p', '', d, '<b>1.</b> Send this invite code to your friend. They choose Multiplayer, then Join With a Code.');
    const one = el('div', 'mpStep', d); el('p', 'mpNote', one, 'Making a code…');
    this.internet(d, () => !!this.wide, (v) => { this.wide = v; drop(); make(); });
    el('p', '', d, '<b>2.</b> Paste the reply code they send back.');
    const reply = this.codeBox(d); reply.placeholder = 'JC…'; reply.rows = 3;
    const note = el('p', 'mpNote', d), b = el('div', 'btns', d), s = this.session;
    const make = async () => {
      let i; try { i = await rtcInvite(this.wide); } catch (e) { one.textContent = ''; el('p', 'mpNote', one).textContent = e.message; return; }
      if (gone || inv) { i.cancel(); return; }
      inv = i; this.invites.push(i); one.textContent = ''; this.codeBox(one, i.code);
    };
    this.btn(b, 'Connect', async (go) => {
      if (!inv) return;
      go.disabled = true; note.textContent = 'Connecting…';
      const mine = inv;
      try {
        const link = await Promise.race([mine.accept(reply.value), new Promise((res, rej) => { setTimeout(() => rej(new Error('No answer from the other computer. Check that both are on the same Wi-Fi. Some school and guest networks block this on purpose.')), 20000); })]);
        this.invites = this.invites.filter(i => i !== mine); inv = null;
        s.join(link); if (!gone) { gone = true; this.leaveField(); this.hosting(); }
      } catch (e) { if (gone) return; note.textContent = e.message; go.disabled = false; if (mine.used || !/code|Paste/i.test(e.message)) { drop(); make(); note.textContent += ' Here is a fresh invite code to try again.'; } }
    });
    this.btn(b, 'Back', back);
    make();
  }
}
