// Sound rendering message handler, shared by soundWorker.js and the main-thread fallback in spawn.js.
import { renderSound } from '../audio/synth.js';

export function createSoundHandler(post) {
  return (m) => {
    try { const s = renderSound(m.name, m.variant); post({ key: m.key, data: s.data, sr: s.sr }, [s.data.buffer]); }
    catch (err) { post({ key: m.key, error: String(err && err.stack || err) }); }
  };
}
