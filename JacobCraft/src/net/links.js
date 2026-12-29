// Ways for two copies of the game to talk, all with the same shape, so the rest of the game never cares which one it is:
//   LocalNet  other tabs and windows of this browser on this computer (BroadcastChannel); games show up by themselves
//   Rtc       another computer on the same Wi-Fi (WebRTC, straight from one to the other); the two swap short text codes
//   RoomNet   people who have the shared game page open (only where that page offers it)
// A Link has send(msg) (always arrives, in order), fast(msg) (may be dropped, for things that are replaced soon anyway),
// start(onmsg, onclose) and close(). Messages are plain JSON. Nothing here trusts what comes in: see session.js.

export const rid = (n = 10) => { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const v of a) s += 'abcdefghijkmnpqrstuvwxyz23456789'[v & 31]; return s; };

// A steady heartbeat that keeps going while the tab is in the background (browsers slow ordinary timers there).
export const beat = {
  fns: new Set(), w: null,
  on(fn) {
    this.fns.add(fn);
    if (!this.w) {
      const go = () => { for (const f of [...this.fns]) try { f(); } catch (e) { console.error(e); } };
      try {
        const url = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' }));
        const w = new Worker(url); w.onmessage = go; w.onerror = () => { w.terminate(); const t = setInterval(go, 50); this.w = { terminate: () => clearInterval(t) }; };
        this.w = w;
      } catch (e) { const t = setInterval(go, 50); this.w = { terminate: () => clearInterval(t) }; }
    }
    return () => { this.fns.delete(fn); if (!this.fns.size && this.w) { this.w.terminate(); this.w = null; } };
  },
};

class Link {
  constructor(kind) { this.kind = kind; this.up = true; this.q = []; this.rate = 1; this.last = performance.now(); }
  start(onmsg, onclose) { this.onmsg = onmsg; this.onclose = onclose; const q = this.q; this.q = null; for (const m of q) onmsg(m); if (!this.up) onclose(this.why); }
  _in(m) { this.last = performance.now(); if (!this.up) return; if (this.q) this.q.push(m); else this.onmsg(m); }
  _down(why) { if (!this.up) return; this.up = false; this.why = why; this._end && this._end(); if (this.onclose) this.onclose(why); }
  fast(m) { this.send(m); }
  close() { this._down('closed'); }
}

// ------------------------------------------------------------------------------------------------ this computer
const CHANNEL = 'jacobcraft-lan', QUIET = 25000;
export class LocalNet {
  constructor() {
    this.ok = typeof BroadcastChannel === 'function';
    if (!this.ok) return;
    this.id = rid(); this.links = new Map(); this.games = new Map(); this.t = 0;
    this.bc = new BroadcastChannel(CHANNEL);
    this.bc.onmessage = (e) => this._in(e.data);
    this.off = beat.on(() => this._beat());
    this.bye = () => { this.stopHosting(); for (const l of [...this.links.values()]) l.close(); };
    addEventListener('pagehide', this.bye);
  }
  _post(m) { try { this.bc.postMessage(Object.assign({ from: this.id }, m)); } catch (e) { /* closed */ } }
  _beat() {
    const now = performance.now();
    if (now - this.t < 1000) return;
    this.t = now;
    if (this.info) this._announce();
    for (const [k, g] of this.games) if (now - g.seen > 4000) { this.games.delete(k); this.onGames && this.onGames(); }
    for (const l of this.links.values()) { this._post({ k: 'ping', to: l.peer }); if (now - l.last > QUIET) l._down('lost'); }
  }
  _announce() { this._post({ k: 'game', g: this.info() }); }
  _in(m) {
    if (!m || typeof m !== 'object' || m.from === this.id || (m.to && m.to !== this.id)) return;
    const l = this.links.get(m.from);
    if (l) l.last = performance.now();
    if (m.k === 'who') { if (this.info) this._announce(); }
    else if (m.k === 'game') { this.games.set(m.from, { id: m.from, info: m.g, seen: performance.now(), how: 'local' }); this.onGames && this.onGames(); }
    else if (m.k === 'gone') { if (this.games.delete(m.from)) this.onGames && this.onGames(); }
    else if (m.k === 'dial') { if (this.info) { const n = this._link(m.from); this._post({ k: 'ok', to: m.from }); this.onlink(n); } }
    else if (m.k === 'ok') { const w = this.waiting; if (w && w.id === m.from) { this.waiting = null; w.res(this._link(m.from)); } }
    else if (m.k === 'm') { if (l) l._in(m.d); }
    else if (m.k === 'bye') { if (l) l._down('closed'); }
  }
  _link(peer) {
    const old = this.links.get(peer); if (old) old._down('replaced');
    const l = new Link('local'); l.peer = peer;
    l.send = (d) => { if (l.up) this._post({ k: 'm', to: peer, d }); };
    l._end = () => { this.links.delete(peer); this._post({ k: 'bye', to: peer }); };
    this.links.set(peer, l);
    return l;
  }
  host(info, onlink) { if (!this.ok) return; this.info = info; this.onlink = onlink; this._announce(); }
  stopHosting() { if (this.info) { this.info = null; this._post({ k: 'gone' }); } }
  look() { if (this.ok) this._post({ k: 'who' }); }
  join(id) {
    return new Promise((res, rej) => {
      const w = this.waiting = { id, res: (l) => { clearTimeout(t); res(l); } };
      const t = setTimeout(() => { if (this.waiting === w) { this.waiting = null; rej(new Error('That game did not answer. Is it still open?')); } }, 6000);
      this._post({ k: 'dial', to: id });
    });
  }
}

// ------------------------------------------------------------------------------------------------ same Wi-Fi
// A normal WebRTC handshake is a page of text. Only a few facts in it matter, so those are packed into a short code and
// the rest is rebuilt on the other side.
const STUN = [{ urls: 'stun:stun.l.google.com:19302' }];
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export { b64, unb64 };
const hexBytes = (h) => h.match(/../g).map(x => parseInt(x, 16));
const sum = (a) => { let h = 7; for (const v of a) h = (h * 31 + v) & 0xffff; return [h >> 8, h & 255]; };

export function packCode(sdp, reply) {
  const get = (k) => { const m = new RegExp('^a=' + k + ':(.*)$', 'm').exec(sdp); return m ? m[1].trim() : ''; };
  const uf = get('ice-ufrag'), pw = get('ice-pwd'), fp = get('fingerprint').replace(/^sha-256 /i, '').replace(/:/g, '');
  const cands = [];
  for (const m of sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gim)) {
    const addr = m[1], port = +m[2], sr = m[3] === 'srflx' ? 1 : 0, P = [port >> 8, port & 255];
    if (/\.local$/i.test(addr)) { const h = addr.replace(/\.local$/i, '').replace(/-/g, ''); if (/^[0-9a-f]{32}$/i.test(h)) cands.push([0, ...hexBytes(h), ...P]); }
    else if (/^\d+\.\d+\.\d+\.\d+$/.test(addr)) cands.push([sr ? 3 : 1, ...addr.split('.').map(Number), ...P]);
    else if (addr.includes(':')) {
      const [a, b] = addr.split('::'), A = a ? a.split(':') : [], C = b !== undefined && b ? b.split(':') : [];
      const g = b === undefined ? A : [...A, ...new Array(8 - A.length - C.length).fill('0'), ...C];
      if (g.length === 8) cands.push([sr ? 4 : 2, ...g.flatMap(x => { const v = parseInt(x, 16) || 0; return [v >> 8, v & 255]; }), ...P]);
    }
  }
  if (!uf || !pw || fp.length !== 64 || !cands.length) throw new Error('This browser would not open a connection. The network may be blocking it.');
  const enc = (s) => [s.length, ...[...s].map(c => c.charCodeAt(0))];
  const use = cands.slice(0, 5), body = [reply ? 2 : 1, ...enc(uf), ...enc(pw), ...hexBytes(fp), use.length, ...use.flat()];
  return 'JC' + b64(new Uint8Array([...sum(body), ...body])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unpackCode(text, wantReply) {
  const bad = (m) => new Error(m);
  const t = String(text || '').replace(/\s+/g, '');
  if (!t) throw bad('Paste the code first.');
  const m = /JC([A-Za-z0-9_-]{60,600})/.exec(t);
  if (!m) throw bad('That does not look like a Jacob Craft code. Copy all of it, from the JC at the start to the very end.');
  let a; try { a = unb64(m[1].replace(/-/g, '+').replace(/_/g, '/')); } catch (e) { throw bad('Part of that code is missing. Copy all of it and try again.'); }
  const body = a.subarray(2), s = sum(body);
  if (s[0] !== a[0] || s[1] !== a[1]) throw bad('Part of that code is missing. Copy all of it and try again.');
  if ((body[0] === 2) !== !!wantReply) throw bad(wantReply ? 'That is an invite code. This box needs the reply code your friend got back.' : 'That is a reply code. This box needs the invite code from the friend who is hosting.');
  let o = 1;
  const str = () => { const n = body[o++], r = String.fromCharCode(...body.subarray(o, o + n)); o += n; if (!/^[A-Za-z0-9+/]+$/.test(r)) throw bad('That code is damaged.'); return r; };
  const uf = str(), pw = str();
  const fp = [...body.subarray(o, o + 32)].map(v => v.toString(16).padStart(2, '0').toUpperCase()).join(':'); o += 32;
  const n = body[o++], lines = [];
  for (let i = 0; i < n && i < 5; i++) {
    const k = body[o++], len = k === 0 || k === 2 || k === 4 ? 16 : 4, b = [...body.subarray(o, o + len)]; o += len;
    const port = body[o] << 8 | body[o + 1]; o += 2;
    const hx = b.map(v => v.toString(16).padStart(2, '0')).join('');
    const addr = k === 0 ? `${hx.slice(0, 8)}-${hx.slice(8, 12)}-${hx.slice(12, 16)}-${hx.slice(16, 20)}-${hx.slice(20)}.local` : len === 4 ? b.join('.') : hx.match(/.{4}/g).join(':');
    lines.push(k >= 3 ? `a=candidate:${i + 1} 1 udp ${1686052607 - i} ${addr} ${port} typ srflx raddr 0.0.0.0 rport 0` : `a=candidate:${i + 1} 1 udp ${2122260223 - i} ${addr} ${port} typ host`);
  }
  return ['v=0', 'o=- 4611731400430051336 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
    ...lines, `a=ice-ufrag:${uf}`, `a=ice-pwd:${pw}`, `a=fingerprint:sha-256 ${fp}`, `a=setup:${wantReply ? 'active' : 'actpass'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ''].join('\r\n');
}

const PIECE = 15000;
class RtcPeer {
  constructor(internet) {
    if (typeof RTCPeerConnection !== 'function') throw new Error('This browser or page does not allow Wi-Fi connections. Open the one-file version of the game instead.');
    const pc = this.pc = new RTCPeerConnection({ iceServers: internet ? STUN : [] });
    const r = this.r = pc.createDataChannel('r', { negotiated: true, id: 1 }), u = this.u = pc.createDataChannel('u', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 });
    const l = this.link = new Link('wifi');
    l.up = false;
    let part = '', lostAt = 0;
    l.send = (m) => { if (!l.up) return; const s = JSON.stringify(m); try { if (s.length <= PIECE) r.send('0' + s); else for (let i = 0; i < s.length; i += PIECE) r.send((i + PIECE >= s.length ? '2' : '1') + s.slice(i, i + PIECE)); } catch (e) { l._down('lost'); } };
    l.fast = (m) => { if (!l.up || u.readyState !== 'open') return; if (u.bufferedAmount > 200000) return; const s = JSON.stringify(m); if (s.length > PIECE) l.send(m); else try { u.send('0' + s); } catch (e) { /* dropped */ } };
    const read = (s) => { let m; try { m = JSON.parse(s); } catch (e) { return; } if (Array.isArray(m) && m[0] === 'bye') l._down('closed'); else l._in(m); };
    r.onmessage = (e) => { const s = String(e.data), k = s[0]; if (k === '0') read(s.slice(1)); else { part += s.slice(1); if (part.length > 4e6) part = ''; if (k === '2') { const p = part; part = ''; read(p); } } };
    u.onmessage = (e) => read(String(e.data).slice(1));
    const off = beat.on(() => { if (l.up && lostAt && performance.now() - lostAt > 12000) l._down('lost'); });
    // a closed tab should not leave its player standing there until the connection times out
    const bye = () => { try { r.send('0["bye"]'); pc.close(); } catch (e) { /* not open */ } };
    addEventListener('pagehide', bye);
    l._end = () => { off(); removeEventListener('pagehide', bye); setTimeout(() => pc.close(), 300); };
    r.onclose = () => l._down('closed');
    this.opened = new Promise((res, rej) => {
      r.onopen = () => { l.up = true; l.last = performance.now(); res(l); };
      this.fail = rej;
      pc.onconnectionstatechange = () => {
        const s = pc.connectionState;
        lostAt = s === 'disconnected' ? performance.now() : 0;
        if (s === 'failed' || s === 'closed') { rej(new Error('The two computers could not reach each other. Check that both are on the same Wi-Fi. Some school and guest networks block this on purpose.')); l._down('lost'); }
      };
    });
    this.opened.catch(() => {});
  }
  async code(reply, wait) {
    const pc = this.pc;
    if (pc.iceGatheringState !== 'complete') await new Promise(res => { const t = setTimeout(res, wait); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); });
    return packCode(pc.localDescription.sdp, reply);
  }
  cancel() { this.fail(new Error('Cancelled.')); try { this.pc.close(); } catch (e) { /* already closed */ } }
}
// the host makes an invite code, then hands over the friend's reply
export async function rtcInvite(internet) {
  const p = new RtcPeer(internet);
  await p.pc.setLocalDescription(await p.pc.createOffer());
  const code = await p.code(false, internet ? 4000 : 2000);
  return { code, cancel: () => p.cancel(), accept: async (reply) => { await p.pc.setRemoteDescription({ type: 'answer', sdp: unpackCode(reply, true) }); return p.opened; } };
}
// the friend turns the invite code into a reply code, and is connected once the host has pasted it
export async function rtcAnswer(invite, internet) {
  const sdp = unpackCode(invite, false), p = new RtcPeer(internet);
  await p.pc.setRemoteDescription({ type: 'offer', sdp });
  await p.pc.setLocalDescription(await p.pc.createAnswer());
  return { code: await p.code(true, internet ? 4000 : 2000), opened: p.opened, cancel: () => p.cancel() };
}

// ------------------------------------------------------------------------------------------------ the shared game page
// That page's room is a noticeboard: every message goes to everyone in it, some get lost, each is at most 4 KB, and only
// about 40 a second are allowed. So big messages are cut up, numbered and sent again until the other side says it has them.
const FRAME = 3300, bytes = (s) => new TextEncoder().encode(s).length;
export class RoomNet {
  static async open() {
    if (!globalThis.claude || !globalThis.claude.use) return null;
    let room = null;
    try { room = await globalThis.claude.use('room'); } catch (e) { return null; }
    return room ? new RoomNet(room) : null;
  }
  constructor(room) {
    this.room = room; this.ok = true; this.games = new Map(); this.links = new Map(); this.tokens = 40; this.lastT = performance.now(); this.turn = 0;
    room.onPeers(({ peers }) => {
      this.games.clear();
      for (const p of peers) { const g = p.presence && p.presence.game; if (g && typeof g === 'object' && !p.sameTab && typeof g.id === 'string') this.games.set(p.peer, { id: p.peer, info: g, how: 'room' }); if (p.sameTab) this.me = p.peer; }
      this.onGames && this.onGames();
    }, () => { this.ok = false; this.games.clear(); });
  }
  async _enter(id) {
    if (!/^[a-z0-9]{4,30}$/.test(id)) throw new Error('That game cannot be joined.');
    this.sub = await this.room.join('jc-' + id);
    this.sub.on('jc', (m) => this._in(m), () => { for (const l of [...this.links.values()]) l._down('lost'); });
    this.off = beat.on(() => this._beat());
    addEventListener('pagehide', this.bye = () => { for (const l of [...this.links.values()]) l.close(); });
  }
  _leave() { if (this.off) this.off(); this.off = null; if (this.sub) this.sub.leave().catch(() => {}); this.sub = null; }
  _emit(d) { this.tokens--; this.sub.emit('jc', d).catch(() => {}); }
  async host(info, onlink) { this.gid = rid(12); await this._enter(this.gid); this.info = info; this.onlink = onlink; this._say(); }
  _say() { if (this.info) this.room.presence({ game: Object.assign({ id: this.gid }, this.info()) }).catch(() => {}); }
  stopHosting() { if (this.info) { this.info = null; this.room.presence({ game: null }).catch(() => {}); setTimeout(() => this._leave(), 600); } }
  look() { this.onGames && this.onGames(); }
  async join(peer) {
    const g = this.games.get(peer); if (!g) throw new Error('That game is not there any more.');
    await this._enter(g.info.id);
    return new Promise((res, rej) => {
      let n = 0; const dial = setInterval(() => { if (++n > 10) { clearInterval(dial); this.waiting = null; this._leave(); rej(new Error('That game did not answer. Try again in a moment.')); } else this._emit({ k: 'dial', to: peer }); }, 900);
      this._emit({ k: 'dial', to: peer });
      this.waiting = { id: peer, res: () => { clearInterval(dial); const l = this._link(peer); l.guest = true; res(l); } };
    });
  }
  _link(peer) {
    const l = new Link('room'); l.peer = peer; l.rate = 0.45;
    Object.assign(l, { seq: 0, ack: 0, got: 0, out: [], part: '', late: new Map(), fastQ: [], ackDue: false });
    l.send = (m) => { if (!l.up) return; let s = JSON.stringify(m); while (s) { let n = Math.min(s.length, FRAME); while (bytes(JSON.stringify(s.slice(0, n))) > 3700) n = Math.floor(n * 0.7); const last = n >= s.length; l.out.push({ n: ++l.seq, d: s.slice(0, n), e: last ? 1 : 0, t: 0 }); s = s.slice(n); } };
    l.fast = (m) => { if (!l.up) return; if (bytes(JSON.stringify(m)) > 3800) { l.send(m); return; } l.fastQ.push(m); if (l.fastQ.length > 4) l.fastQ.shift(); };
    l._end = () => { this.links.delete(peer); if (this.sub) this._emit({ k: 'bye', to: peer }); if (l.guest) setTimeout(() => this._leave(), 400); };
    this.links.set(peer, l);
    return l;
  }
  _beat() {
    const now = performance.now();
    this.tokens = Math.min(50, this.tokens + (now - this.lastT) / 1000 * 32); this.lastT = now;
    if (this.info && now - (this.saidT || 0) > 5000) { this.saidT = now; this._say(); }
    if (!this.sub || !this.sub.connected()) return;
    const all = [...this.links.values()];
    for (const l of all) if (now - l.last > QUIET) l._down('lost');
    for (const l of all) { while (l.fastQ.length && this.tokens > 4) this._emit({ k: 'f', to: l.peer, d: l.fastQ.shift() }); }
    // big things take turns, so one friend loading the world does not starve another
    for (let go = true; go && this.tokens > 1;) {
      go = false;
      for (let i = 0; i < all.length && this.tokens > 1; i++) {
        const l = all[(i + this.turn) % all.length], f = l.out.slice(0, 24).find(f => !f.t || now - f.t > 1400);
        if (f) { f.t = now; this._emit({ k: 'm', to: l.peer, n: f.n, e: f.e, d: f.d, a: l.got }); l.ackDue = false; l.ackT = now; go = true; }
      }
      this.turn++;
    }
    for (const l of all) if ((l.ackDue && now - (l.ackT || 0) > 120) || now - (l.ackT || 0) > 3000) { if (this.tokens < 1) break; this._emit({ k: 'a', to: l.peer, a: l.got }); l.ackDue = false; l.ackT = now; }
  }
  _in(msg) {
    const m = msg.data;
    if (msg.sameTab || !m || typeof m !== 'object' || m.to !== this._me()) return;
    let l = this.links.get(msg.peer);
    if (m.k === 'dial') { if (this.info && !l) { l = this._link(msg.peer); this._emit({ k: 'ok', to: msg.peer }); this.onlink(l); } else if (l) this._emit({ k: 'ok', to: msg.peer }); return; }
    if (m.k === 'ok') { const w = this.waiting; if (w && w.id === msg.peer) { this.waiting = null; w.res(); } return; }
    if (!l) return;
    l.last = performance.now();
    if (m.k === 'bye') { l._down('closed'); return; }
    if (m.k === 'f') { l._in(m.d); return; }
    if (typeof m.a === 'number' && m.a > l.ack) { l.ack = m.a; while (l.out.length && l.out[0].n <= m.a) l.out.shift(); }
    if (m.k !== 'm' || typeof m.n !== 'number' || typeof m.d !== 'string') return;
    l.ackDue = true;
    if (m.n <= l.got || m.n > l.got + 200) return;
    l.late.set(m.n, m);
    while (l.late.has(l.got + 1)) {
      const f = l.late.get(++l.got); l.late.delete(l.got);
      l.part += f.d; if (l.part.length > 4e6) l.part = '';
      if (f.e) { const s = l.part; l.part = ''; let d; try { d = JSON.parse(s); } catch (e) { continue; } l._in(d); }
    }
  }
  _me() { if (!this.me) for (const p of this.room.peers()) if (p.sameTab) this.me = p.peer; return this.me; }
}
