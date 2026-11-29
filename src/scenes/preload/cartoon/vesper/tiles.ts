import Phaser from 'phaser';
import { TILE } from '../../../../config/constants';
import { FRAME, TILESET_FRAME_COUNT } from '../../../../levels/tiles';
import { INK, LINE, mix, Paint, shadeOf } from '../paint';

/**
 * Mount Vesper's HD tiles (Chapter 9), in the same 24-frame layout as every
 * tileset, painted four times: the hill (rain-soaked grass over dark earth,
 * wet stone for rock, branches for ledges), the house (floorboards over
 * plaster and lath, banister rails for ledges), the cave and cellar (rock and
 * packed earth, timber planks), and the observatory (tiled floor over brass
 * riveted walls, iron gratings). Padded cells, edges extruded.
 */

export const VESPER_TILES_KEY = 'hd-tiles-vesper';
export const VESPER_TILE_PAD = 2;
export type VesperSet = 'hill' | 'house' | 'cave' | 'observatory';
const SETS: readonly VesperSet[] = ['hill', 'house', 'cave', 'observatory'];
/** The first frame of each set. */
export const VESPER_SET_OFFSET: Readonly<Record<VesperSet, number>> = { hill: 0, house: TILESET_FRAME_COUNT, cave: TILESET_FRAME_COUNT * 2, observatory: TILESET_FRAME_COUNT * 3 };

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

const HILL = { grass: 0x3a6a4a, grassLight: 0x6aa87a, grassDark: 0x1e3a2a, earth: 0x2a2228, earthDark: 0x1a1418, stone: 0x4a5068, stoneLight: 0x7a8098, stoneDark: 0x2a2e40 } as const;
const HOUSE = { board: 0x8a5a3a, boardLight: 0xc08a5a, boardDark: 0x4e3020, plaster: 0x4a4048, plasterDark: 0x2e2830, lath: 0x5a4436 } as const;
const CAVE = { rock: 0x3a4052, rockLight: 0x5e667e, rockDark: 0x22263a, earth: 0x4a3a30, plank: 0x7a5a3a } as const;
const OBS = { tileA: 0xd8d4c8, tileB: 0x3a3e54, trim: 0xc89a3a, trimLight: 0xf2d27a, wall: 0x2e3248, wallDark: 0x1e2236, rivet: 0x8a90a8 } as const;

function hillTile(p: Paint, edge: Edge, frame: number): void {
  if (isRock(frame)) {
    // Wet stone: rounded blocks with a sheen.
    p.fill(p.rrect(0, 0, T, T, 0), HILL.stoneDark);
    for (const [x, y, w, h] of [[0.5, 0.5, 9, 7], [9.5, 0.5, 6, 7], [0.5, 8, 5, 7.5], [5.5, 8, 10, 7.5]] as const) {
      p.fill(p.rrect(x, y, w, h, 1.6), { linear: [0, y, 0, y + h], stops: [[0, HILL.stoneLight], [0.35, HILL.stone], [1, HILL.stoneDark]] });
      p.line([x + 1.4, y + 1, x + w - 2, y + 1], 0.35, 0xffffff, false, 0.3);
    }
  } else {
    p.fill(p.rrect(0, 0, T, T, 0), { linear: [0, 0, 0, T], stops: [[0, HILL.earth], [1, HILL.earthDark]] });
    if (!interiorOf(edge) || frame === FRAME.DIRT_VAR) {
      for (const [x, y] of [[3, 6], [11, 10], [7, 13]] as const) p.fill(p.ellipse(x, y, 1.6, 1), HILL.stoneDark, 0.8);
      p.line([2, 9, 5, 11, 4, 14], 0.5, 0x3a2a20, true, 0.7);
    }
  }
  if (edge.top) {
    // Rain-soaked grass, the blades bowed by the weather; puddle glints.
    const capH = 4.4;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, HILL.grassLight], [0.4, HILL.grass], [1, HILL.grassDark]] });
    for (let x = 0.8; x < T; x += 2.2) p.line([x, 0.6, x + 0.8, -1.4 - ((x * 7) % 3) * 0.5], 0.7, HILL.grassLight, false, 0.9);
    if (frame === FRAME.GRASS_TOP_VAR) p.fill(p.ellipse(10, 2.4, 2.6, 0.6), 0xa8c8f0, 0.5);
    p.line([0, 0.35, T, 0.35], LINE * 1.1, INK, false);
    p.line([0, capH, T, capH], 0.6, HILL.grassDark, false, 0.9);
  }
  edges(p, edge, isRock(frame) ? HILL.stoneDark : HILL.earth);
}

function houseTile(p: Paint, edge: Edge, frame: number): void {
  // Plaster over lath (rock or not: the house's walls and floors are one build).
  p.fill(p.rrect(0, 0, T, T, 0), { linear: [0, 0, 0, T], stops: [[0, HOUSE.plaster], [1, HOUSE.plasterDark]] });
  if (!interiorOf(edge) || isRock(frame)) {
    for (const y of [4, 9, 14]) p.line([0, y, T, y + 0.6], 0.5, HOUSE.lath, false, 0.5);
    if (isRock(frame)) p.line([3, 2, 6, 5, 5, 8], 0.4, shadeOf(HOUSE.plaster, 0.4), false, 0.7);
  }
  if (edge.top) {
    const capH = 5;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, HOUSE.boardLight], [0.35, HOUSE.board], [1, HOUSE.boardDark]] });
    p.line([frame === FRAME.GRASS_TOP_VAR ? 5 : 10, 0, frame === FRAME.GRASS_TOP_VAR ? 5 : 10, capH], 0.6, HOUSE.boardDark, false, 0.9);
    p.line([1, 1.6, 7, 1.4], 0.35, HOUSE.boardDark, false, 0.5);
    p.fill(p.rrect(0, capH, T, 1.6, 0), 0x1a1018, 0.7);
    p.line([0, 0.35, T, 0.35], LINE * 1.15, INK, false);
  }
  edges(p, edge, HOUSE.plasterDark);
}

function caveTile(p: Paint, edge: Edge, frame: number): void {
  p.fill(p.rrect(0, 0, T, T, 0), { linear: [0, 0, 0, T], stops: [[0, CAVE.rock], [1, CAVE.rockDark]] });
  if (!interiorOf(edge) || frame === FRAME.DIRT_VAR || frame === FRAME.ROCK_VAR) {
    p.fill(p.poly([1, 3, 6, 1, 9, 5, 4, 8]), CAVE.rockLight, 0.35);
    p.fill(p.poly([9, 9, 14, 8, 15, 13, 10, 15]), CAVE.rockLight, 0.25);
    p.line([6, 1, 7, 6, 11, 8], 0.4, CAVE.rockDark, false, 0.8);
  }
  if (edge.top) {
    // Packed earth with pebbles (rock gets a bare rocky lip instead).
    const capH = 3.6;
    p.fill(p.rrect(0, 0, T, capH, 0), { linear: [0, 0, 0, capH], stops: [[0, isRock(frame) ? CAVE.rockLight : mix(CAVE.earth, 0xffffff, 0.15)], [1, isRock(frame) ? CAVE.rock : CAVE.earth]] });
    for (const x of [3, 9, 13]) p.fill(p.ellipse(x, 1.8, 1, 0.6), CAVE.rockLight, 0.8);
    p.line([0, 0.35, T, 0.35], LINE * 1.1, INK, false);
  }
  edges(p, edge, CAVE.rockDark);
}

function observatoryTile(p: Paint, edge: Edge, frame: number): void {
  p.fill(p.rrect(0, 0, T, T, 0), { linear: [0, 0, 0, T], stops: [[0, OBS.wall], [1, OBS.wallDark]] });
  if (!interiorOf(edge) || isRock(frame)) {
    p.stroke(p.rrect(1, 1, T - 2, T - 2, 1), 0x3e4260, 0.6);
    for (const [x, y] of [[3, 3], [T - 3, 3], [3, T - 3], [T - 3, T - 3]] as const) p.fill(p.circle(x, y, 0.7), OBS.rivet, 0.8);
  }
  if (edge.top) {
    // Black and white tiles, a brass trim under them.
    const capH = 4.2;
    for (let x = 0; x < 4; x++) p.fill(p.rrect(x * 4, 0, 4, 3, 0), x % 2 ? OBS.tileB : OBS.tileA);
    p.fill(p.rrect(0, 0, T, 0.9, 0), 0xffffff, 0.2);
    p.fill(p.rrect(0, 3, T, 1.4, 0), OBS.trim);
    p.line([0, 3.3, T, 3.3], 0.35, OBS.trimLight, false, 0.8);
    p.line([0, 0.35, T, 0.35], LINE * 1.15, INK, false);
    p.line([0, capH + 0.4, T, capH + 0.4], 0.6, INK, false, 0.8);
  }
  edges(p, edge, OBS.wallDark);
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

/** A one-way ledge: a pine branch on the hill, a banister rail in the house, timber in the cave, an iron grating in the observatory. */
function platformTile(p: Paint, frame: number, set: VesperSet): void {
  const left = frame === FRAME.PLATFORM_L || frame === FRAME.PLATFORM_S;
  const right = frame === FRAME.PLATFORM_R || frame === FRAME.PLATFORM_S;
  const x0 = left ? 1 : 0;
  const x1 = right ? T - 1 : T;
  const bar = p.rrect(x0, 0.5, x1 - x0, 4, left || right ? 1.6 : 0);
  if (set === 'hill') {
    p.shape(bar, { fill: { linear: [0, 0.5, 0, 4.5], stops: [[0, 0x7a5a3e], [1, 0x3a2418]] }, ink: LINE });
    // Needles hanging off the branch.
    for (let x = x0 + 1; x < x1 - 1; x += 2.4) p.line([x, 4, x - 0.8, 7 + ((x * 5) % 2)], 0.6, 0x2a4a3a, false, 0.9);
    p.line([x0, 1.4, x1, 1.4], 0.4, 0xffffff, false, 0.25);
    return;
  }
  if (set === 'observatory') {
    p.shape(bar, { fill: 0x3a3e54, ink: LINE });
    p.within(bar, () => {
      for (let x = -2; x < T + 2; x += 3) p.line([x, 0.5, x + 2, 4.5], 0.5, 0x6a7090, false, 0.9);
    });
    p.line([x0, 0.9, x1, 0.9], 0.5, OBS.trimLight, false, 0.6);
    return;
  }
  const wood = set === 'house' ? { a: HOUSE.boardLight, b: HOUSE.boardDark } : { a: 0xa88a62, b: 0x4a3420 };
  p.shape(bar, { fill: { linear: [0, 0.5, 0, 4.5], stops: [[0, wood.a], [1, wood.b]] }, ink: LINE });
  p.line([0, 1.4, T, 1.4], 0.4, 0xffffff, false, 0.35);
  if (set === 'house') {
    // Spindles under the banister.
    for (const x of [x0 + 3, x1 - 3]) {
      if ((x === x0 + 3 && !left) || (x === x1 - 3 && !right)) continue;
      p.fill(p.rrect(x - 0.8, 4.5, 1.6, 4, 0.4), wood.b);
    }
  }
}

function paintFrame(p: Paint, i: number): void {
  const set = SETS[Math.floor(i / TILESET_FRAME_COUNT)];
  const f = i % TILESET_FRAME_COUNT;
  const edge = edgesOf(f);
  if (edge === 'platform') platformTile(p, f, set);
  else if (set === 'hill') hillTile(p, edge, f);
  else if (set === 'house') houseTile(p, edge, f);
  else if (set === 'cave') caveTile(p, edge, f);
  else observatoryTile(p, edge, f);
}

/** Paints the tileset (all four sets, one row of padded cells each), once. */
export function makeVesperTiles(scene: Phaser.Scene, res: number): string {
  if (scene.textures.exists(VESPER_TILES_KEY)) return VESPER_TILES_KEY;
  const size = T * res;
  const cell = size + VESPER_TILE_PAD * 2;
  const perRow = TILESET_FRAME_COUNT;
  const count = perRow * SETS.length;
  const tex = scene.textures.createCanvas(VESPER_TILES_KEY, perRow * cell, SETS.length * cell);
  if (!tex) return VESPER_TILES_KEY;
  const ctx = tex.getContext();
  const src = tex.getSourceImage() as HTMLCanvasElement;
  const P = VESPER_TILE_PAD;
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
  return VESPER_TILES_KEY;
}
