// Worker launcher with fallbacks. Some hosts (sandboxed iframes, locked-down Chromebooks) refuse module
// workers or never start them, which used to leave the world empty. Each worker answers a ping first;
// until it does, messages are buffered. If it errors or stays silent, the next strategy is tried:
//   1. module worker from its URL   2. module worker from a blob that imports that URL   3. main thread
// In the one-file build the workers' code is inside the page (EMBEDDED), so 1 is a blob made from that text and 2 the same
// text as a data: address.
const EMBEDDED = globalThis.__JC_WORKERS || null;
const SOURCES = {
  gen: { url: EMBEDDED ? null : new URL('./genWorker.js', import.meta.url), core: () => import('./genCore.js').then(m => m.createGenHandler) },
  mesh: { url: EMBEDDED ? null : new URL('./meshWorker.js', import.meta.url), core: () => import('./meshCore.js').then(m => m.createMeshHandler) },
  sound: { url: EMBEDDED ? null : new URL('./soundWorker.js', import.meta.url), core: () => import('./soundCore.js').then(m => m.createSoundHandler) },
};
const STRATEGIES = ['url', 'blob', 'inline'];
const PING_TIMEOUT = 12000;
let firstGood = 0; // index of the first strategy not yet known to fail on this page

export function workerMode() { return STRATEGIES[firstGood]; }

// Runs a worker's handler on the main thread, a few messages per task so the page stays responsive.
class InlineWorker {
  constructor(kind, onmessage, onerror) {
    this.queue = [];
    this.dead = false;
    this.running = false;
    this.ready = SOURCES[kind].core().then(create => {
      this.handle = create((d) => { if (!this.dead) onmessage({ data: d }); });
    }, onerror);
  }
  postMessage(d) {
    this.queue.push(d);
    if (!this.running) { this.running = true; setTimeout(() => this._run(), 0); }
  }
  async _run() {
    await this.ready;
    const t0 = performance.now();
    while (!this.dead && this.handle && this.queue.length && performance.now() - t0 < 12) this.handle(this.queue.shift());
    if (!this.dead && this.queue.length) setTimeout(() => this._run(), 0);
    else this.running = false;
  }
  terminate() { this.dead = true; this.queue.length = 0; }
}

export class AutoWorker {
  constructor(kind) {
    this.kind = kind;
    this.onmessage = null;
    this.onerror = null;
    this.buffer = [];   // [data, transfer] posted before the worker proved alive
    this.alive = false;
    this.dead = false;
    this._start(firstGood);
  }

  _start(si) {
    this.si = si;
    const how = STRATEGIES[si];
    if (how === 'inline') {
      this.w = new InlineWorker(this.kind, (e) => this.onmessage && this.onmessage(e), (err) => this._report(err));
      this._alive();
      return;
    }
    let w;
    try {
      const src = SOURCES[this.kind].url;
      if (EMBEDDED) w = new Worker(how === 'url' ? URL.createObjectURL(new Blob([EMBEDDED[this.kind]], { type: 'text/javascript' })) : 'data:text/javascript;charset=utf-8,' + encodeURIComponent(EMBEDDED[this.kind]));
      else if (how === 'url') w = new Worker(src, { type: 'module' });
      else w = new Worker(URL.createObjectURL(new Blob([`import ${JSON.stringify(src.href)};`], { type: 'text/javascript' })), { type: 'module' });
    } catch (err) {
      this._fail(si, err);
      return;
    }
    this.w = w;
    w.onmessage = (e) => {
      if (!this.alive) { if (e.data && e.data.type === 'pong') this._alive(); return; }
      this.onmessage && this.onmessage(e);
    };
    w.onerror = (e) => {
      if (!this.alive) { e.preventDefault && e.preventDefault(); this._fail(si, e.message || 'failed to load'); }
      else this._report(e);
    };
    w.postMessage({ type: 'ping' });
    this.timer = setTimeout(() => { if (!this.alive && this.si === si) this._fail(si, 'no reply'); }, PING_TIMEOUT);
  }

  _fail(si, why) {
    if (this.dead || this.si !== si) return;
    clearTimeout(this.timer);
    if (this.w) this.w.terminate();
    this.w = null;
    console.warn(`${this.kind} worker (${STRATEGIES[si]}) unavailable: ${why}; trying ${STRATEGIES[si + 1]}`);
    if (firstGood <= si) firstGood = si + 1;
    this._start(si + 1);
  }

  _alive() {
    clearTimeout(this.timer);
    this.alive = true;
    const buf = this.buffer;
    this.buffer = [];
    for (const [d, t] of buf) this.w.postMessage(d, t);
  }

  _report(err) {
    if (this.onerror) this.onerror(err);
    else console.error(`${this.kind} worker error`, err);
  }

  postMessage(d, transfer) {
    if (this.dead) return;
    if (this.alive) this.w.postMessage(d, transfer);
    else this.buffer.push([d, transfer]);
  }

  terminate() {
    this.dead = true;
    clearTimeout(this.timer);
    this.buffer.length = 0;
    if (this.w) this.w.terminate();
  }
}
