import Phaser from 'phaser';
import { TILE } from '../../../../config/constants';
import { FRAME, TILESET_FRAME_COUNT } from '../../../../levels/tiles';
import { INK, LINE, Paint, shadeOf } from '../paint';

/**
 * Ravenspire Keep's HD tiles (Chapter 10), in the same 24-frame layout as every
 * tileset, painted four times: the shore (wet black rock, weed and barnacles
 * at the top, a stone slab for ledges), the keep's masonry (ashlar blocks,
 * moss on the tops, timber ledges), the great hall's flagstones over dressed
 * stone (oak ledges), and the wreck under the keep (alien hull plating with
 * teal seams, gratings for ledges). Padded cells, edges extruded.
 */

export const KEEP_TILES_KEY = 'hd-tiles-keep';
export const KEEP_TILE_PAD = 2;
export type KeepSet = 'shore' | 'stone' | 'hall' | 'hull';
const SETS: readonly KeepSet[] = ['shore', 'stone', 'hall', 'hull'];
/** The first frame of each set. */
export const KEEP_SET_OFFSET: Readonly<Record<KeepSet, number>> = { shore: 0, stone: TILESET_FRAME_COUNT, hall: TILESET_FRAME_COUNT * 2, hull: TILESET_FRAME_COUNT * 3 };

const T = TILE;

type Edge = { top: boolean; left: boolean; right: boolean; bottom: boolean };
const E = (top: boolean, left: boolean, right: boolean, bottom: boolean): Edge => ({ top, left, right, bottom });

function edgesOf(frame: number): Edge | 'platform' {
  switch (frame) {
    case FRAME.GRASS_TOP:
    case FRAME.GRASS_TOP_VAR:
    case FRAME.ROCK_TOP:
      return E(true, false, false, false);
    case FRAME.GRASS_TOP_L:
    case FRAME.ROCK_TOP_L:
      return E(true, true, false, false);
    case FRAME.GRASS_TOP_R:
    case FRAME.ROCK_TOP_R:
      return E(true, false, true, false);
    case FRAME.GRASS_TOP_S:
    case FRAME.ROCK_TOP_S:
      return E(true, true, true, false);
    case FRAME.DIRT_L:
    case FRAME.ROCK_L:
      return E(false, true, false, false);
    case FRAME.DIRT_R:
    case FRAME.ROCK_R:
      return E(false, false, true, false);
    case FRAME.DIRT_BOTTOM:
    case FRAME.ROCK_BOTTOM:
      return E(false, false, false, true);
    case FRAME.PLATFORM_L:
    case FRAME.PLATFORM_M:
    case FRAME.PLATFORM_R:
    case FRAME.PLATFORM_S:
      return 'platform';
    default:
      return E(false, false, false, false);
  }
}

const isRock = (frame: number) => (frame >= FRAME.ROCK_TOP && frame <= FRAME.ROCK_BOTTOM) || frame === FRAME.ROCK_VAR;
const interiorOf = (e: Edge) => !e.top && !e.left && !e.right && !e.bottom;

const SHORE = { rock: 0x2e3446, rockLight: 0x56607e, rockDark: 0x181c2a, weed: 0x2e5a32, weedLight: 0x5a8a4a, barnacle: 0xc8c4b0, slab: 0x6a6a7a } as const;
const STONE = { block: 0x5c5a72, blockLight: 0x8a88a2, blockDark: 0x34324a, mortar: 0x23212f, moss: 0x4a7a3a, mossLight: 0x7aa85a } as const;
const HALL = { flag: 0x7a7488, flagLight: 0xa8a2b6, flagDark: 0x4a4458, wall: 0x46405a, wallDark: 0x2a2638, runner: 0x8a1e2e } as const;
const HULL = { plate: 0x2e3a48, plateLight: 0x56687a, plateDark: 0x161c26, seam: 0x4ae8d8 } as const;

/** The shore: wet black rock with rounded faces; weed and barnacles along the tops. */
function shoreTile(p: Paint, edge: Edge, frame: number): void {
  p.fill(p.rrect(0, 0, T, T, 0), SHORE.rockDark);
  for (const [x, y, w, h] of [[0.5, 0.5, 8, 7], [8.5, 0.5, 7, 7], [0.5, 8, 6, 7.5], [6.5, 8, 9, 7.5]] as const) {
    p.fill(p.rrect(x, y, w, h, 2), { linear: [0, y, 0, y + h], stops: [[0, isRock(frame) ? SHORE.rockLight : SHORE.rock], [1, SHORE.rockDark]] });
    p.line([x + 1.4, y + 1, x + w - 2, y + 1], 0.35, 0xc8d8ff, false, 0.25);
  }
  if (edge.top) {
    const capH = 4;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, SHORE.weedLight], [1, SHORE.weed]] });
    for (let x = 1; x < T; x += 2.4) p.line([x, 1, x - 0.6, capH + 1.4 + ((x * 5) % 2)], 0.6, SHORE.weed, false, 0.9);
    for (const x of [3, 9, 13]) p.fill(p.circle(x, capH + 0.6, 0.7), SHORE.barnacle, 0.8);
    if (frame === FRAME.GRASS_TOP_VAR) p.fill(p.ellipse(8, 1.6, 2.4, 0.6), 0xd8e8ff, 0.5);
    p.line([0, 0.35, T, 0.35], LINE * 1.1, INK, false);
  }
  edges(p, edge, SHORE.rockDark);
}

/** The keep: ashlar blocks with dark mortar, moss creeping over the tops. */
function stoneTile(p: Paint, edge: Edge, frame: number): void {
  p.fill(p.rrect(0, 0, T, T, 0), STONE.mortar);
  const off = frame % 2 ? 4 : 0;
  for (const [x, y, w, h] of [[-8 + off, 0.5, 15, 7], [7.5 + off, 0.5, 15, 7], [0.5, 8, 7, 7.5], [8, 8, 7.5, 7.5]] as const) {
    p.fill(p.rrect(x, y, w, h, 0.8), { linear: [0, y, 0, y + h], stops: [[0, STONE.blockLight], [0.3, STONE.block], [1, STONE.blockDark]] });
  }
  if (isRock(frame) || interiorOf(edge)) p.fill(p.rrect(0, 0, T, T, 0), 0x000000, interiorOf(edge) ? 0.12 : 0);
  if (edge.top) {
    const capH = 3.6;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, STONE.blockLight], [1, STONE.block]] });
    if (!isRock(frame)) {
      for (const x of [2, 7, 12]) p.fill(p.ellipse(x + (frame % 3), 0.6, 2.6, 1.4), STONE.moss, 0.9);
      p.fill(p.ellipse(5, 0.2, 1.4, 0.8), STONE.mossLight, 0.8);
    }
    p.line([0, 0.35, T, 0.35], LINE * 1.15, INK, false);
    p.line([0, capH, T, capH], 0.5, STONE.mortar, false, 0.9);
  }
  edges(p, edge, STONE.blockDark);
}

/** The great hall: flagstones on top (a red runner down the middle of the floor), dressed stone under. */
function hallTile(p: Paint, edge: Edge, frame: number): void {
  p.fill(p.rrect(0, 0, T, T, 0), { linear: [0, 0, 0, T], stops: [[0, HALL.wall], [1, HALL.wallDark]] });
  if (!interiorOf(edge) || isRock(frame)) {
    p.line([0, 8, T, 8], 0.5, HALL.wallDark, false, 0.8);
    p.line([8, 0, 8, 8], 0.5, HALL.wallDark, false, 0.8);
  }
  if (edge.top) {
    const capH = 4.6;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, HALL.flagLight], [0.4, HALL.flag], [1, HALL.flagDark]] });
    p.line([frame === FRAME.GRASS_TOP_VAR ? 4 : 11, 0, frame === FRAME.GRASS_TOP_VAR ? 4 : 11, capH], 0.6, HALL.flagDark, false, 0.9);
    if (!isRock(frame)) p.fill(p.rrect(0, 0.8, T, 1.8, 0), HALL.runner, 0.8);
    p.fill(p.rrect(0, capH, T, 1.4, 0), 0x140e18, 0.6);
    p.line([0, 0.35, T, 0.35], LINE * 1.15, INK, false);
  }
  edges(p, edge, HALL.wallDark);
}

/** The wreck: alien hull plating in curved plates, teal seams that glow. */
function hullTile(p: Paint, edge: Edge, frame: number): void {
  p.fill(p.rrect(0, 0, T, T, 0), { linear: [0, 0, T, 0], stops: [[0, HULL.plateDark], [0.5, HULL.plate], [1, HULL.plateDark]] });
  if (!interiorOf(edge) || isRock(frame) || frame === FRAME.DIRT_VAR) {
    p.line([2, 0, 3, 8, 2, 16], 0.6, HULL.seam, true, 0.45);
    p.fill(p.circle(12, 4, 0.7), HULL.plateLight, 0.8);
    p.fill(p.circle(12, 12, 0.7), HULL.plateLight, 0.8);
  }
  if (edge.top) {
    const capH = 4.2;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, HULL.plateLight], [1, HULL.plate]] });
    p.fill(p.rrect(0, capH - 0.8, T, 0.8, 0), HULL.seam, 0.8);
    p.line([0, 0.35, T, 0.35], LINE * 1.15, INK, false);
  }
  edges(p, edge, HULL.plateDark);
}

function edges(p: Paint, edge: Edge, body: number): void {
  if (edge.left) {
    p.fill(p.rrect(0, 0, 2.2, T, 0), shadeOf(body, 0.2), 0.5);
    p.line([0.35, edge.top ? 0.35 : 0, 0.35, T], LINE * 1.15, INK, false);
  }
  if (edge.right) {
    p.fill(p.rrect(T - 3, 0, 3, T, 0), shadeOf(body, 0.35), 0.5);
    p.line([T - 0.35, edge.top ? 0.35 : 0, T - 0.35, T], LINE * 1.15, INK, false);
  }
  if (edge.bottom) {
    p.fill(p.rrect(0, T - 4, T, 4, 0), { linear: [0, T - 4, 0, T], stops: [[0, body, 0], [1, 0x08080e, 0.85]] });
    p.line([0, T - 0.35, T, T - 0.35], LINE * 1.15, INK, false);
  }
}

/** A one-way ledge: a stone slab on the shore, a timber beam in the keep, an oak board in the hall, a grating in the wreck. */
function platformTile(p: Paint, frame: number, set: KeepSet): void {
  const left = frame === FRAME.PLATFORM_L || frame === FRAME.PLATFORM_S;
  const right = frame === FRAME.PLATFORM_R || frame === FRAME.PLATFORM_S;
  const x0 = left ? 1 : 0;
  const x1 = right ? T - 1 : T;
  const bar = p.rrect(x0, 0.5, x1 - x0, 4.4, left || right ? 1.6 : 0);
  if (set === 'hull') {
    p.shape(bar, { fill: 0x3a4858, ink: LINE });
    p.within(bar, () => {
      for (let x = -2; x < T + 2; x += 3) p.line([x, 0.5, x + 2, 4.9], 0.5, 0x6a8090, false, 0.9);
    });
    p.line([x0, 4.4, x1, 4.4], 0.6, HULL.seam, false, 0.7);
    return;
  }
  if (set === 'shore') {
    p.shape(bar, { fill: { linear: [0, 0.5, 0, 5], stops: [[0, 0x8a8a9a], [1, 0x4a4a5a]] }, ink: LINE });
    p.line([x0 + 1, 1.4, x1 - 1, 1.4], 0.4, 0xd8e0ff, false, 0.35);
    return;
  }
  const wood = set === 'hall' ? { a: 0xc09a6a, b: 0x5a3a22 } : { a: 0x9a7a52, b: 0x4a3220 };
  p.shape(bar, { fill: { linear: [0, 0.5, 0, 4.9], stops: [[0, wood.a], [1, wood.b]] }, ink: LINE });
  p.line([0, 1.4, T, 1.4], 0.4, 0xffffff, false, 0.3);
  if (set === 'stone' && (left || right)) p.fill(p.circle(left ? 3 : T - 3, 2.6, 0.8), 0x2a2a34);
}

function paintFrame(p: Paint, i: number): void {
  const set = SETS[Math.floor(i / TILESET_FRAME_COUNT)];
  const f = i % TILESET_FRAME_COUNT;
  const edge = edgesOf(f);
  if (edge === 'platform') platformTile(p, f, set);
  else if (set === 'shore') shoreTile(p, edge, f);
  else if (set === 'stone') stoneTile(p, edge, f);
  else if (set === 'hall') hallTile(p, edge, f);
  else hullTile(p, edge, f);
}

/** Paints the tileset (all four sets, one row of padded cells each), once. */
export function makeKeepTiles(scene: Phaser.Scene, res: number): string {
  if (scene.textures.exists(KEEP_TILES_KEY)) return KEEP_TILES_KEY;
  const size = T * res;
  const cell = size + KEEP_TILE_PAD * 2;
  const perRow = TILESET_FRAME_COUNT;
  const count = perRow * SETS.length;
  const tex = scene.textures.createCanvas(KEEP_TILES_KEY, perRow * cell, SETS.length * cell);
  if (!tex) return KEEP_TILES_KEY;
  const ctx = tex.getContext();
  const src = tex.getSourceImage() as HTMLCanvasElement;
  const P = KEEP_TILE_PAD;
  for (let i = 0; i < count; i++) {
    const ox = (i % perRow) * cell + P;
    const oy = Math.floor(i / perRow) * cell + P;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, size, size);
    ctx.clip();
    paintFrame(new Paint(ctx, res, ox / res, oy / res), i);
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(src, ox, oy, size, 1, ox, oy - P, size, P);
    ctx.drawImage(src, ox, oy + size - 1, size, 1, ox, oy + size, size, P);
    ctx.drawImage(src, ox, oy - P, 1, size + P * 2, ox - P, oy - P, P, size + P * 2);
    ctx.drawImage(src, ox + size - 1, oy - P, 1, size + P * 2, ox + size, oy - P, P, size + P * 2);
  }
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return KEEP_TILES_KEY;
}
