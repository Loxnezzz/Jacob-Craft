// Chunk meshing message handler, shared by meshWorker.js and the main-thread fallback in spawn.js.
import { meshChunk } from '../world/mesher.js';

export function createMeshHandler(post) {
  return (m) => {
    let r;
    try {
      r = meshChunk(m.pb, m.pm, m.pl, m.pt, m.fast);
    } catch (err) {
      // report instead of dying silently so the chunk can be retried and the bug is visible
      post({ key: m.key, ver: m.ver, error: String(err && err.stack || err) });
      return;
    }
    post({ key: m.key, ver: m.ver, opaque: r.opaque, opaqueCount: r.opaqueCount, trans: r.trans, transCount: r.transCount, secO: r.secO, dirO: r.dirO, secT: r.secT, conn: r.conn, skyLo: r.skyLo, minY: r.minY, maxY: r.maxY },
      [r.opaque, r.trans]);
  };
}
