// Places blocks for a building in its own rotated coordinates, clipped to the chunk being generated.
import { BLOCKS } from './blocks.js';

// ---------------------------------------------------------------- builder with rotation
// local: x right, z into the building, front (door) at z = 0 facing -z.  rot rotates facing by +rot.
export class SB {
  constructor(ctx, ox, oy, oz, rot) { this.ctx = ctx; this.ox = ox; this.oy = oy; this.oz = oz; this.rot = rot & 3; }
  w(x, z) {
    switch (this.rot) {
      case 0: return [this.ox + x, this.oz + z];
      case 1: return [this.ox - z, this.oz + x];
      case 2: return [this.ox - x, this.oz - z];
      default: return [this.ox + z, this.oz - x];
    }
  }
  inChunk(x, z) { const [wx, wz] = this.w(x, z); return wx >= this.ctx.x0 && wx < this.ctx.x0 + 16 && wz >= this.ctx.z0 && wz < this.ctx.z0 + 16; }
  rotMeta(id, meta) {
    const b = BLOCKS[id];
    const r = this.rot;
    if (!r) return meta;
    const s = b.shape;
    if (s === 4 || s === 6 || s === 9 || b.oriented || b.interact === 'crafting') return (meta & ~3) | (((meta & 3) + r) & 3);
    if (s === 10) return meta === 4 ? 4 : (meta + r) & 3;
    if (s === 7) return meta >= 1 && meta <= 4 ? 1 + ((meta - 1 + r) & 3) : meta;
    if (b.log && (r & 1) && (meta === 1 || meta === 2)) return meta === 1 ? 2 : 1;
    return meta;
  }
  set(x, y, z, id, meta = 0) {
    const [wx, wz] = this.w(x, z);
    this.ctx.force(wx, this.oy + y, wz, id, this.rotMeta(id, meta));
  }
  setIfAir(x, y, z, id, meta = 0) {
    const [wx, wz] = this.w(x, z);
    const cur = this.ctx.get(wx, this.oy + y, wz);
    if (cur === 0 || (cur > 0 && BLOCKS[cur].replaceable)) this.ctx.force(wx, this.oy + y, wz, id, this.rotMeta(id, meta));
  }
  fill(x0, y0, z0, x1, y1, z1, id, meta = 0) {
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, y, z, id, meta);
  }
  // foundation: fill from y-1 down to terrain
  foundation(gen, x0, z0, x1, z1, id) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const [wx, wz] = this.w(x, z);
      if (wx < this.ctx.x0 || wx >= this.ctx.x0 + 16 || wz < this.ctx.z0 || wz >= this.ctx.z0 + 16) continue;
      let y = this.oy - 1;
      while (y > 1) {
        const cur = this.ctx.get(wx, y, wz);
        if (cur > 0 && BLOCKS[cur].solid && !BLOCKS[cur].name.endsWith('_leaves') && !BLOCKS[cur].name.endsWith('_log')) break;
        this.ctx.force(wx, y, wz, id, 0);
        y--;
        if (this.oy - y > 24) break;
      }
    }
  }
}
