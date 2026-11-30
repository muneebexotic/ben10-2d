import type { SolidMaterial, SolidRect } from '../levels/types';

/** A block of solid level, in tiles (x, top row, width, rows). */
export interface TerrainBlock {
  material: SolidMaterial;
  x: number;
  top: number;
  w: number;
  h: number;
}

/**
 * The level's solid runs merged into as few blocks as possible, for the 3D
 * terrain (one box each). A level's solids are mostly one-row runs; runs with
 * the same span and material on consecutive rows become one block.
 */
export function mergeSolids(solids: readonly SolidRect[], levelHeight: number): TerrainBlock[] {
  const open = new Map<string, TerrainBlock>();
  const out: TerrainBlock[] = [];
  const rows = [...solids].sort((a, b) => a.top - b.top || a.x - b.x);
  for (const s of rows) {
    const h = s.h ?? levelHeight - s.top;
    if (h <= 0 || s.w <= 0) continue;
    const key = `${s.material}|${s.x}|${s.w}`;
    const prev = open.get(key);
    if (prev && prev.top + prev.h === s.top) {
      prev.h += h;
      continue;
    }
    const block: TerrainBlock = { material: s.material, x: s.x, top: s.top, w: s.w, h };
    open.set(key, block);
    out.push(block);
  }
  return out;
}

/** Blocks that cover a cell more than once (a sanity check for tests). */
export function cellsCovered(blocks: readonly TerrainBlock[]): Map<string, number> {
  const seen = new Map<string, number>();
  for (const b of blocks)
    for (let y = b.top; y < b.top + b.h; y++)
      for (let x = b.x; x < b.x + b.w; x++) {
        const k = `${x},${y}`;
        seen.set(k, (seen.get(k) ?? 0) + 1);
      }
  return seen;
}
