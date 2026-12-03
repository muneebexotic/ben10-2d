import type { EntitySpawn, LevelData, NightfallPlan, PlatformSpan, SolidRect, WaterSpan } from './types';
import { CH12_OUTRO_ALL } from '../scenes/level/nightfall/lines';

/**
 * Chapter 12: Nightfall (GAME_DESIGN.md, Act 4, the finale), played in 3D on
 * Chapter 11's lane: the same tiles and physics, a three.js world drawn round
 * it. The Lantern under siege, its gate the other way round from Chapter 11's
 * (inside on the left), the hangar on the shell, THE RUN to the flagship, and
 * NIGHTFALL itself (original designs, as is everything new here).
 *
 *   0-142   THE SIEGE: the inner wall under attack, pods streaking down the sky (the cold open plays at its start)
 *   142-150 the gate, out through the shell
 *   150-197 THE HANGAR: the skiff at its berth, IRONCROWN steps out of its hold
 *   197-206 open space (THE RUN's ride carries Ben across)
 *   206-326 NIGHTFALL: the flagship's corridors, its power doors, the siphon lenses, the reactor
 *   326-376 the reactor hall: NIGHTFALL's fight (THE SIPHON, THE FALL, ZENITH)
 */

const W = 378;
const H = 46;

type Mat = 0 | 1 | 2;
const EMPTY: Mat = 0;
const GROUND: Mat = 1;
const ROCK: Mat = 2;
const grid: Mat[][] = Array.from({ length: H }, () => new Array<Mat>(W).fill(ROCK));
const platforms: PlatformSpan[] = [];
const water: WaterSpan[] = [];

function fill(x: number, y: number, w: number, h: number, m: Mat): void {
  for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) grid[yy][xx] = m;
}

function carve(x: number, y: number, w: number, h: number): void {
  fill(x, y, w, h, EMPTY);
}

/** A block of plating or machinery put back (a toppled tower, a housing, the flagship's ceiling). */
function wall(x: number, top: number, w: number, h: number): void {
  fill(x, top, w, h, ROCK);
}

/** A floor or a step: walkable plating on top. */
function floor(x: number, top: number, w: number, h: number): void {
  fill(x, top, w, h, GROUND);
}

/** Open space down to row `top`, plating under it. */
function hill(x: number, top: number, w: number): void {
  carve(x, 0, w, top);
  floor(x, top, w, H - top);
}

function runs(): SolidRect[] {
  const out: SolidRect[] = [];
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      const m = grid[y][x];
      if (m === EMPTY) {
        x++;
        continue;
      }
      let end = x;
      while (end < W && grid[y][end] === m) end++;
      out.push({ material: m === GROUND ? 'ground' : 'rock', x, top: y, w: end - x, h: 1 });
      x = end;
    }
  }
  return out;
}

/** The gate through the shell: inside the Lantern left of it, the shell's outside right of it. */
export const NIGHTFALL_GATE_X = 146;
/** Where the flagship's inside starts (tiles). */
export const NIGHTFALL_SHIP_X = 206;
/** The reactor hall (NIGHTFALL's fight). */
export const NIGHTFALL_ARENA = { from: 330, to: 374, floor: 38 } as const;

/** NIGHTFALL's power doors: IRONCROWN forces each one (a column of plating from the ceiling to the floor). */
export const POWER_DOORS: NightfallPlan['doors'] = [
  { id: 'door-bay', x: 222, floor: 38 },
  { id: 'door-spine', x: 276, floor: 38 },
];
/** The flagship's corridors are this many rows tall (the ceiling's underside is row 26). */
/** The flagship's ceiling row (its power doors hang from it). */
export const SHIP_CEILING = 26;

// ---- THE SIEGE (floor row 38): the inner wall, plating torn up by the pods.
hill(0, 38, 142);
// Rubble to climb.
floor(20, 36, 5, 2);
// The toppled gear tower: a cracked face on its near end hides a card (a smash opens it); ledges up and over.
wall(34, 31, 10, 7);
carve(34, 35, 8, 3);
platforms.push({ x: 30, y: 35, w: 3 }, { x: 31, y: 32, w: 2 });
// A crater a pod punched through the plating (shallow: anyone climbs out).
carve(62, 38, 6, 3);
// Raised plating, the troopers' first line.
floor(78, 35, 8, 3);
platforms.push({ x: 75, y: 36, w: 2 });
// The gun ledges.
platforms.push({ x: 104, y: 34, w: 4 }, { x: 112, y: 32, w: 3 }, { x: 101, y: 36, w: 2 });
// A step up to the gate.
floor(138, 37, 4, 1);

// ---- The gate: the shell is thick here; a doorway goes out through it, floor row 36.
wall(142, 0, 8, 31);
floor(142, 36, 8, H - 36);
carve(142, 31, 8, 5);

// ---- THE HANGAR (floor row 36): the dock on the shell's outside.
hill(150, 36, 47);
// The cargo lift's housing: Upgrade's shutter into it (a card inside); steps over the top.
wall(176, 30, 6, 6);
carve(176, 33, 5, 3);
platforms.push({ x: 172, y: 33, w: 3 }, { x: 182, y: 33, w: 2 });
// Crates on the pad.
floor(188, 34, 3, 2);

// ---- Open space between the hangar and the flagship's bay (THE RUN flies over it).
carve(197, 0, 9, H - 1);

// ---- NIGHTFALL (floor row 38, the ceiling's underside row 26).
hill(206, 38, 124);
wall(206, 0, 124, SHIP_CEILING);
// The power doors: plating from ceiling to floor until IRONCROWN forces them (the story clears them).
for (const d of POWER_DOORS) wall(d.x, SHIP_CEILING, 1, d.floor - SHIP_CEILING);
// The duct: a vent one tile high at the floor (Grey Matter), ledges over the housing for everyone else.
wall(236, 30, 3, 8);
carve(236, 37, 3, 1);
platforms.push({ x: 233, y: 35, w: 2 }, { x: 234, y: 32, w: 2 }, { x: 239, y: 33, w: 2 });
// The SHIELD VAULT's ledge: high under the ceiling, nothing to climb (IRONCROWN's shield throws Ben up; fliers fly).
platforms.push({ x: 250, y: 28, w: 3 });
// Bulkhead steps.
floor(258, 36, 4, 2);
// The reactor room: the ceiling opens high, a pit with stepping plates, a ring over it (the card's ledge up there).
carve(277, 14, 26, SHIP_CEILING - 14);
carve(284, 38, 10, 6);
platforms.push({ x: 285, y: 38, w: 2 }, { x: 290, y: 38, w: 2 });
platforms.push({ x: 296, y: 27, w: 3 });
// The cracked bulkhead (Ricochet rolls through it at speed; a card behind), ledges over the top.
wall(306, 29, 7, 9);
carve(306, 34, 6, 4);
platforms.push({ x: 302, y: 35, w: 3 }, { x: 303, y: 32, w: 2 }, { x: 313, y: 33, w: 2 });

// ---- The reactor hall: no ceiling (the hall is huge), the arena's floor.
hill(326, 38, 50);
wall(376, 0, 2, H);

const entities: EntitySpawn[] = [
  // ---- THE SIEGE (the cold open plays at the start on a fresh run)
  { type: 'checkpoint', id: 'cp-siege', x: 10, y: 38, density: 'sparse', label: 'THE SIEGE' },
  { type: 'fleet', kind: 'trooper', x: 26, y: 38, facing: -1 },
  { type: 'fleet', kind: 'seeker', x: 30, y: 31 },
  { type: 'crackedWall', id: 'ch12-tower', x: 34, y: 35, h: 3, requires: 'fourarms' },
  { type: 'card', id: 'ch12-card-tower', x: 39, y: 37 },
  { type: 'fleet', kind: 'breacher', x: 54, y: 38 },
  { type: 'fleet', kind: 'trooper', x: 72, y: 38, facing: -1 },
  { type: 'fleet', kind: 'trooper', x: 82, y: 35, facing: -1 },
  { type: 'smoothy', x: 90, y: 38 },
  { type: 'checkpoint', id: 'cp-gates', x: 94, y: 38, density: 'normal', label: 'THE GATES' },
  { type: 'fleet', kind: 'seeker', x: 100, y: 30 },
  { type: 'fleet', kind: 'seeker', x: 104, y: 29 },
  { type: 'fleet', kind: 'trooper', x: 106, y: 34, facing: -1 },
  { type: 'fleet', kind: 'trooper', x: 113, y: 32, facing: -1 },
  { type: 'fleet', kind: 'breacher', x: 122, y: 38 },
  { type: 'fleet', kind: 'trooper', x: 132, y: 38, facing: -1 },

  // ---- THE HANGAR (IRONCROWN steps out of the skiff's hold; from here he fights at Ben's side)
  { type: 'checkpoint', id: 'cp-hangar', x: 152, y: 36, density: 'sparse', label: 'THE HANGAR' },
  { type: 'fleet', kind: 'breacher', x: 168, y: 36 },
  { type: 'techDoor', id: 'ch12-lift', x: 176, y: 33, w: 1, h: 3 },
  { type: 'card', id: 'ch12-card-lift', x: 179, y: 35 },
  { type: 'fleet', kind: 'trooper', x: 186, y: 36, facing: -1 },
  { type: 'fleet', kind: 'trooper', x: 189, y: 34, facing: -1 },
  { type: 'fleet', kind: 'seeker', x: 192, y: 29 },

  // ---- THE RUN (the ride; a death in it retries the ride). Its card is paid out by the ride's hidden route.
  { type: 'checkpoint', id: 'cp-run', x: 194, y: 36, density: 'sparse', label: 'THE RUN', hidden: true },
  // THE RUN's gold ring pays it: it drops onto the bay's deck, just past the landing.
  { type: 'card', id: 'ch12-card-run', x: 214, y: 38, reward: 'ch12-run' },

  // ---- NIGHTFALL
  { type: 'checkpoint', id: 'cp-nightfall', x: 210, y: 38, density: 'sparse', label: 'NIGHTFALL' },
  { type: 'fleet', kind: 'trooper', x: 218, y: 38, facing: -1 },
  { type: 'fleet', kind: 'lens', x: 228, y: 30 },
  { type: 'fleet', kind: 'trooper', x: 231, y: 38, facing: -1 },
  { type: 'card', id: 'ch12-card-duct', x: 237, y: 37 },
  { type: 'fleet', kind: 'seeker', x: 244, y: 31 },
  { type: 'card', id: 'ch12-card-vault', x: 251, y: 27 },
  { type: 'fleet', kind: 'trooper', x: 254, y: 38, facing: -1 },
  { type: 'checkpoint', id: 'cp-spine', x: 264, y: 38, density: 'normal', label: 'THE SPINE' },
  { type: 'smoothy', x: 266, y: 38 },
  { type: 'fleet', kind: 'lens', x: 270, y: 30 },
  { type: 'fleet', kind: 'breacher', x: 280, y: 38 },
  { type: 'grapple', id: 'ring-reactor', x: 290, y: 27, look: 'ring' },
  { type: 'card', id: 'ch12-card-reactor', x: 297, y: 26 },
  { type: 'fleet', kind: 'lens', x: 298, y: 30 },
  { type: 'fleet', kind: 'trooper', x: 300, y: 38, facing: -1 },
  { type: 'crackedWall', id: 'ch12-bulkhead', x: 306, y: 34, h: 4, requires: 'ricochet' },
  { type: 'card', id: 'ch12-card-bulkhead', x: 309, y: 37 },
  { type: 'fleet', kind: 'trooper', x: 318, y: 38, facing: -1 },
  { type: 'fleet', kind: 'seeker', x: 321, y: 31 },

  // ---- NIGHTFALL's fight (its stages are hidden checkpoints)
  { type: 'checkpoint', id: 'cp-siphon', x: 327, y: 38, density: 'sparse', label: 'THE SIPHON' },
  { type: 'smoothy', x: 325, y: 38 },
  { type: 'boss', kind: 'nightfall', x: 362, y: 38, arenaFrom: NIGHTFALL_ARENA.from, arenaTo: NIGHTFALL_ARENA.to, triggerX: 333, floor: NIGHTFALL_ARENA.floor, stages: ['cp-fall', 'cp-zenith'] },
  { type: 'checkpoint', id: 'cp-fall', x: 328, y: 38, density: 'sparse', label: 'THE FALL', hidden: true },
  { type: 'checkpoint', id: 'cp-zenith', x: 329, y: 38, density: 'sparse', label: 'ZENITH', hidden: true },
];

export const CHAPTER_12: LevelData = {
  id: 'ch12',
  chapter: 12,
  name: 'NIGHTFALL',
  theme: 'nightfall',
  look: 'hd',
  parTimeMs: 780_000,
  width: W,
  height: H,
  playerStart: { x: 8, y: 38 },
  podTriggerX: -1,
  solids: runs(),
  carves: [],
  platforms,
  water,
  entities,
  prompts: [
    { id: 'ch12-rally', x: 16, w: 5, text: 'THE LANTERN IS ON YOUR SIDE NOW. EVERY PULSE STUNS THE FLEET' },
    { id: 'ch12-tower', x: 28, w: 3, text: 'A TOPPLED TOWER. SOMETHING BIG COULD SMASH IT OPEN', formText: { fourarms: 'SMASH IT OPEN' } },
    { id: 'ch12-breacher', x: 48, w: 3, text: 'A RED CIRCLE: A POD IS COMING DOWN. SMASH IT BEFORE IT OPENS' },
    { id: 'ch12-lift', x: 171, w: 3, text: 'A CARGO LIFT. SOMETHING TECHY COULD WORK IT', formText: { upgrade: 'MERGE WITH THE LIFT' } },
    { id: 'ch12-duct', x: 232, w: 2, text: 'A DUCT AT THE FLOOR. SOMETHING TINY COULD FIT', formText: { greymatter: 'IN YOU GO' } },
    { id: 'ch12-vault', x: 246, w: 3, text: 'JUMP ON IRONCROWN\'S SHIELD: HE THROWS YOU UP' },
    { id: 'ch12-bulkhead', x: 300, w: 3, text: 'A CRACKED BULKHEAD. HIT IT AT SPEED', formText: { ricochet: 'ROLL INTO IT AT SPEED' } },
  ],
  ambience: [
    { x: 0, ambient: 'inner' },
    { x: 146, ambient: 'shell' },
    { x: 206, ambient: 'spine' },
    { x: 326, ambient: 'reactor' },
  ],
  introSpawns: [],
  wilds: [],
  story: {
    nightfall: {
      gate: { x: NIGHTFALL_GATE_X, triggerX: 147, floor: 36 },
      hangar: { skiffX: 160, triggerX: 158, floor: 36 },
      run: { x: 194, landX: 210, floor: 38 },
      shipX: NIGHTFALL_SHIP_X,
      doors: POWER_DOORS,
    },
    // The ending (GAME_DESIGN.md, Chapter 12, beat 7).
    outro: [...CH12_OUTRO_ALL],
  },
};
