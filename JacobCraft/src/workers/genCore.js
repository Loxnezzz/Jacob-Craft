// Terrain generation message handler, shared by genWorker.js and the main-thread fallback in spawn.js.
import { WorldGen, computeLocalLight, computeHeightmap } from '../world/worldgen.js';

export function createGenHandler(post) {
  let gen = null;

  function handle(m) {
    if (m.type === 'init') {
      gen = new WorldGen(m.seed, m.ver);
      return;
    }
    if (m.type === 'gen') {
      const r = gen.generate(m.cx, m.cz);
      post({ type: 'chunk', cx: m.cx, cz: m.cz, blocks: r.blocks, meta: r.meta, light: r.light, biomes: r.biomes, tints: r.tints, heightmap: r.heightmap, structures: r.structures },
        [r.blocks.buffer, r.meta.buffer, r.light.buffer, r.biomes.buffer, r.tints.buffer, r.heightmap.buffer]);
      return;
    }
    if (m.type === 'restore') {
      // saved chunk: regenerate biome/tint data, keep saved blocks, recompute light
      const r = gen.generate(m.cx, m.cz);
      if (!(m.v >= 2)) gen.renewVillage(m.cx, m.cz, r, m.blocks, m.meta);
      const light = computeLocalLight(m.blocks);
      const heightmap = computeHeightmap(m.blocks);
      post({ type: 'chunk', cx: m.cx, cz: m.cz, blocks: m.blocks, meta: m.meta, light, biomes: r.biomes, tints: r.tints, heightmap, structures: [], restored: true },
        [m.blocks.buffer, m.meta.buffer, light.buffer, r.biomes.buffer, r.tints.buffer, heightmap.buffer]);
    }
  }

  return (m) => {
    try { handle(m); } catch (err) {
      post({ type: 'error', cx: m.cx, cz: m.cz, error: String(err && err.stack || err) });
    }
  };
}
