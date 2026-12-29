// Keeps the game smooth: picks sensible graphics for the computer the first time it runs, then watches the frame rate and
// adjusts how sharp the picture is (and, if that is not enough, how far you can see).

const WEAK_GPU = /swiftshader|llvmpipe|softpipe|basic render|mali|adreno|powervr|videocore|hd graphics|\bgma\b/i;

// 'lite' for Chromebooks and other modest machines, null when the usual default is fine
export function suggestGraphics(gpu) {
  const nav = navigator, cros = /\bCrOS\b/.test(nav.userAgent) || (nav.userAgentData && nav.userAgentData.platform === 'Chrome OS');
  const small = (nav.deviceMemory && nav.deviceMemory <= 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2);
  if (cros || small) return { quality: 'lite', renderDistance: 5 };
  if (WEAK_GPU.test(gpu || '')) return { quality: 'lite', renderDistance: 6 };
  return null;
}

const STEPS = ['ultra', 'high', 'medium', 'low', 'lite'];

export class PerfKeeper {
  constructor(app) { this.app = app; this.reset(); }
  reset() { this.t = 0; this.n = 0; this.slow = 0; this.good = 0; this.ceil = 1; this.ceilT = 0; this.cut = 0; this.full = 0; this.busy = 0; this.app.renderer.dyn = 1; }

  // called once per drawn frame while playing
  frame(dt) {
    const app = this.app, r = app.renderer, S = app.settings, w = app.game.world;
    if (!w || dt >= 0.1 && this.n < 3 || document.hidden) { this.t = 0; this.n = 0; return; }
    if (S.autoPerf === false) { if (r.dyn !== 1 || this.cut) { this.reset(); w.renderDistance = S.renderDistance; } return; }
    this.t += dt; this.n++;
    if (this.t < 0.7) return;
    const fps = this.n / this.t; this.t = 0; this.n = 0;
    this.ceilT -= 0.7;
    if (this.ceilT <= 0) this.ceil = 1;
    if (!r.lite) {
      // the full modes cannot change sharpness on the fly: after a good while of stuttering, step the level down
      this.slow = fps < 25 ? this.slow + 1 : Math.max(0, this.slow - 1);
      if (this.slow < 9) return;
      const i = STEPS.indexOf(S.quality), next = fps < 14 ? 'lite' : STEPS[Math.min(STEPS.length - 1, i + 1)];
      S.quality = next; if (next === 'lite') S.renderDistance = Math.min(S.renderDistance, 6);
      app.applySettings(); this.reset();
      app.ui.toast(({ lite: 'Chromebook', low: 'Fast', medium: 'Fancy', high: 'Shaders' })[next] + ' graphics on', 'Switched to keep the game smooth. You can change it in Settings, Video.');
      return;
    }
    if (r.dyn >= 0.99) this.full = fps;
    this.busy -= 0.7;
    if (fps < 48) { // sharpness first, then distance
      this.good = 0;
      // a softer picture that is no faster means the processor is the slow part, so go back to a sharp one
      if (r.dyn <= 0.56 && this.full && fps < this.full * 1.15) { r.dyn = 1; this.busy = 40; }
      if (r.dyn > 0.55 && this.busy <= 0) { this.ceil = r.dyn - 0.02; this.ceilT = 25; r.dyn = Math.max(0.55, r.dyn - (fps < 32 ? 0.15 : 0.07)); }
      else if (fps < 38 && ++this.slow > 6 && w.renderDistance > 4) { this.slow = 0; this.cut++; w.renderDistance--; }
    } else {
      this.slow = 0;
      if (fps > 56 && ++this.good > 3) {
        this.good = 0;
        if (r.dyn < this.ceil) r.dyn = Math.min(this.ceil, r.dyn + 0.05);
        else if (r.dyn >= 0.99 && this.cut && w.renderDistance < S.renderDistance) { this.cut--; w.renderDistance++; this.good = -20; }
      }
    }
  }
}
