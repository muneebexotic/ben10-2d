import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LANTERN_WORLD } from '../../../../config/lantern';
import type { LevelData } from '../../../../levels/types';
import { mergeSolids } from '../../../../three/terrain';

export type Palette = { top: number; front: number; side: number };

/** Which plating a stretch of the level uses (tiles): the shell outside, the inner wall, the Heart. */
export function platingAt(x: number, gateX: number, heartX: number): Palette {
  const P = LANTERN_WORLD.plating;
  // The shell is thick: its wall round the doorway (a few tiles past the gate's line) is still the outside's plating.
  return x < gateX + 4 ? P.shell : x < heartX ? P.inner : P.heart;
}

/** Tiny per-block variation so neighbouring plates don't read as one sheet. */
function vary(color: THREE.Color, seed: number): THREE.Color {
  const k = 0.9 + (((seed * 2654435761) >>> 0) % 1000) / 1000 * 0.18;
  return color.multiplyScalar(k);
}

/**
 * One box per block of solid level (front face just in front of the lane, the
 * back far behind it) and a thin slab per one-way platform, merged into one
 * geometry: the lane's ground in 3D. Colours ride on the vertices (top, front
 * and side shades of each stretch's plating), and UVs are laid in world space
 * so the plate texture runs on across blocks.
 */
export function buildTerrain(level: LevelData, gateX: number, heartX: number): THREE.BufferGeometry {
  return buildTerrainWith(level, (x) => platingAt(x, gateX, heartX));
}

/** The same, with each stretch's plating chosen by `paletteAt` (tiles): Chapter 12 has its own stretches. */
export function buildTerrainWith(level: LevelData, paletteAt: (x: number) => Palette): THREE.BufferGeometry {
  const W = LANTERN_WORLD;
  const parts: THREE.BufferGeometry[] = [];
  const col = new THREE.Color();
  const add = (x: number, top: number, w: number, h: number, front: number, back: number, seed: number) => {
    const g = new THREE.BoxGeometry(w, h, front + back);
    g.translate(x + w / 2, -(top + h / 2), (front - back) / 2);
    const pal = paletteAt(x + w / 2);
    const pos = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    const colors = new Float32Array(pos.count * 3);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < pos.count; i++) {
      const ny = nor.getY(i);
      const nz = nor.getZ(i);
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const face = ny > 0.5 ? pal.top : Math.abs(nz) > 0.5 ? pal.front : pal.side;
      vary(col.setHex(face), seed);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
      const s = W.plateScale;
      if (Math.abs(ny) > 0.5) uv.setXY(i, px / s, pz / s);
      else if (Math.abs(nz) > 0.5) uv.setXY(i, px / s, py / s);
      else uv.setXY(i, pz / s, py / s);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(g);
  };
  let seed = 1;
  for (const b of mergeSolids(level.solids, level.height)) add(b.x, b.top, b.w, b.h, W.terrainFront, W.terrainBack, seed++);
  for (const p of level.platforms) add(p.x, p.y, p.w, 0.4, W.terrainFront, W.terrainBack * 0.5, seed++);
  const merged = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  return merged ?? new THREE.BufferGeometry();
}
