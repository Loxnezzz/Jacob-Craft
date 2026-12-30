// The moving picture behind the menus. It is a short film of the game, recorded ahead of time (tools/film.md says how), so
// the title screen costs next to nothing: no world is built and nothing is drawn until you press Play.
const packed = () => globalThis.__JC_TITLE;                                                                // the one-file build carries both inside itself

export class Backdrop {
  constructor() {
    const d = this.el = document.createElement('div'); d.id = 'backdrop'; d.hidden = true;
    const p = packed(); this.still = new Image(); this.still.alt = ''; this.still.src = p ? p.still : 'assets/title.jpg'; d.append(this.still);
    document.body.insertBefore(d, document.getElementById('ui'));
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
  }
  // moving: false shows just the still picture (while a world loads, the computer has better things to do)
  show(moving = true) {
    this.el.hidden = false;
    if (moving && !this.calm.matches) this.play(); else if (this.film) this.film.pause();
  }
  hide() {
    this.el.hidden = true;
    if (this.film) { this.film.pause(); this.film.removeAttribute('src'); this.film.load(); this.film.remove(); this.film = null; }
    if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
  }
  play() {
    if (this.film) { this.film.play().catch(() => {}); return; }
    const v = this.film = document.createElement('video'), p = packed(); v.muted = v.loop = v.playsInline = true; v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true');
    // if one way of handing the film over is not allowed here, try the next; the still picture stays if none is
    const ways = p ? [() => (this.url = URL.createObjectURL(new Blob([Uint8Array.from(atob(p.film), c => c.charCodeAt(0))], { type: 'video/webm' }))), () => 'data:video/webm;base64,' + p.film] : [() => 'assets/title.webm'];
    const next = () => { const w = ways.shift(); if (!w || this.film !== v) return; v.src = w(); v.play().catch(() => {}); };
    v.addEventListener('error', next); v.addEventListener('playing', () => v.classList.add('on'));
    this.el.append(v); next();
  }
}
