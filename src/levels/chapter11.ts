import type { EntitySpawn, LevelData, PlatformSpan, SolidRect, WaterSpan } from './types';
import { CH11_OUTRO } from '../scenes/level/lantern/lines';

/**
 * Chapter 11: Self-Destruct (GAME_DESIGN.md, Act 4), played in 3D: the lane is
 * the same tiles and physics as every chapter, and a three.js world is drawn
 * around it (src/three/, scenes/level/lantern/). THE LANTERN: a hollow world
 * of brass and glass round a captive star, where the watch was made.
 *
 *   0-14    the dock on the shell's outside, where the skiff berths (THE CROSSING lands here)
 *   14-92   THE SHELL: hull plates over open space, the first machines, the first pulses
 *   92-100  the gate: a doorway through the shell, into the light
 *   100-230 THE INNER WALL: gear towers, the coolant pool, the bellows, the vent, the furnaces, the crane
 *   230-252 THE LEAP: the launch tube fires Ben across the hollow world toward the star
 *   252-320 THE HEART: three rooms on the orrery's rings; every pulse rolls the dial
 *   320-370 LONGWATCH's ring
 */

const W = 372;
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

/** A block of hull or machinery put back (a tower, a blister, a wall). */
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

/** Where the gate is: left of it the shell's outside (space), right of it the Lantern's inside (tiles). */
export const LANTERN_GATE_X = 96;

/** The Heart's rooms (tiles): their gates shut when Ben comes in and open when the room's machines are down. */
export const HEART_ROOMS: ReadonlyArray<{ id: string; from: number; to: number; gateL: number; gateR: number; floor: number }> = [
  { id: 'room-a', from: 254, to: 275, gateL: 254, gateR: 275, floor: 38 },
  { id: 'room-b', from: 276, to: 297, gateL: 276, gateR: 297, floor: 38 },
  { id: 'room-c', from: 298, to: 318, gateL: 298, gateR: 318, floor: 38 },
];

// ---- The dock and THE SHELL (floor row 36, open space above).
hill(0, 36, 96);
// A raised plate to climb, then down again.
floor(18, 33, 7, 3);
// The hull blister: a cracked plate on its near face hides a card (a smash opens it); a plate in front to climb over.
wall(42, 30, 9, 6);
carve(42, 33, 7, 3);
platforms.push({ x: 39, y: 33, w: 2 });
// A breach in the plating (a shallow pit with a ledge to climb out).
carve(54, 36, 4, 6);
platforms.push({ x: 55, y: 39, w: 2 });
// The lamplighter's post.
wall(66, 31, 4, 5);
platforms.push({ x: 63, y: 33, w: 3 });
// Stepping plates toward the gate.
floor(78, 34, 4, 2);

// ---- The gate: the shell is thick here; a doorway goes through it and steps down inside.
wall(92, 0, 8, 30);
carve(96, 30, 4, 6);
floor(92, 36, 8, H - 36);
hill(100, 38, 130);
floor(98, 37, 2, 1);

// ---- THE INNER WALL (floor row 38).
// Gear tower: ledges up its near side, its top, ledges down the far side.
wall(110, 26, 3, 12);
platforms.push({ x: 107, y: 35, w: 3 }, { x: 108, y: 32, w: 2 }, { x: 107, y: 29, w: 3 }, { x: 113, y: 30, w: 3 }, { x: 114, y: 34, w: 3 });
// The coolant pool under a grate (drop through with Down + Jump; any form swims, Ripjaws is quickest).
carve(120, 38, 12, 6);
platforms.push({ x: 120, y: 38, w: 12 });
water.push({ x: 120, w: 12, surface: 38, depth: 6 });
// The bellows' rise.
floor(140, 35, 7, 3);
// The vent wall: one tile high at the floor (Grey Matter), ledges over the top for everyone else.
wall(150, 30, 3, 8);
carve(150, 37, 3, 1);
platforms.push({ x: 147, y: 35, w: 2 }, { x: 148, y: 32, w: 2 }, { x: 153, y: 33, w: 2 });
// The furnace gantry.
platforms.push({ x: 166, y: 33, w: 6 });
// The furnace pit: stepping plates over it, a ring high above (the card up there).
carve(182, 38, 11, 6);
platforms.push({ x: 184, y: 38, w: 2 }, { x: 188, y: 38, w: 2 });
// A high ledge over the furnaces (the card's), a fling from the ring away.
platforms.push({ x: 189, y: 27, w: 3 });
// The crane's housing: Upgrade's shutter into it (a card inside); steps over the top.
wall(203, 30, 7, 8);
carve(203, 35, 6, 3);
platforms.push({ x: 199, y: 35, w: 2 }, { x: 200, y: 32, w: 2 }, { x: 210, y: 34, w: 2 });
// The lamplighter's ledge before the tube.
platforms.push({ x: 222, y: 34, w: 4 });

// ---- THE LEAP: the tube's platform runs to the edge, then the void to the Heart (the tube's catch-net puts a fall back).
hill(230, 38, 2);
carve(232, 0, 20, H - 1);

// ---- THE HEART (floor row 38): three rooms on the rings.
hill(252, 38, 120);
// Room A: a gap in the ring (shallow enough to jump out of), a high ledge.
carve(262, 38, 4, 3);
platforms.push({ x: 267, y: 34, w: 4 }, { x: 258, y: 34, w: 3 });
// Room B: a step too high for a plain jump (a plate up to it), a bellows on top.
wall(286, 33, 10, 5);
platforms.push({ x: 283, y: 35, w: 2 });
// Room C: two lamplighters on ledges, plates up to each so any form can reach them.
platforms.push({ x: 302, y: 33, w: 4 }, { x: 311, y: 33, w: 4 }, { x: 299, y: 36, w: 2 }, { x: 315, y: 36, w: 2 });
// The end wall.
wall(370, 0, 2, H);

const entities: EntitySpawn[] = [
  // ---- THE CROSSING (the ride lands at the dock; a death in it retries the ride) and THE SHELL
  { type: 'checkpoint', id: 'cp-crossing', x: 8, y: 36, density: 'sparse', label: 'THE CROSSING', hidden: true },
  { type: 'checkpoint', id: 'cp-shell', x: 12, y: 36, density: 'sparse', label: 'THE SHELL' },
  { type: 'lantern', kind: 'tinker', x: 28, y: 36 },
  { type: 'lantern', kind: 'tinker', x: 31, y: 36 },
  { type: 'crackedWall', id: 'ch11-hull-plate', x: 42, y: 33, h: 3, requires: 'fourarms' },
  { type: 'card', id: 'ch11-card-hull', x: 46, y: 35 },
  { type: 'lantern', kind: 'lamplighter', x: 67, y: 31, facing: -1 },
  { type: 'lantern', kind: 'tinker', x: 60, y: 36 },
  { type: 'lantern', kind: 'tinker', x: 62, y: 36 },
  { type: 'checkpoint', id: 'cp-gate', x: 74, y: 36, density: 'normal', label: 'THE GATE' },
  { type: 'smoothy', x: 76, y: 36 },
  { type: 'lantern', kind: 'anvil', x: 86, y: 36, facing: -1 },

  // ---- THE INNER WALL
  { type: 'checkpoint', id: 'cp-inner', x: 103, y: 38, density: 'sparse', label: 'THE INNER WALL' },
  { type: 'lantern', kind: 'tinker', x: 106, y: 38 },
  { type: 'lantern', kind: 'tinker', x: 117, y: 38 },
  { type: 'card', id: 'ch11-card-coolant', x: 126, y: 43 },
  { type: 'lantern', kind: 'bellows', x: 136, y: 38, facing: -1 },
  { type: 'lantern', kind: 'bellows', x: 145, y: 35, facing: -1 },
  { type: 'card', id: 'ch11-card-vent', x: 151, y: 37 },
  { type: 'lantern', kind: 'tinker', x: 157, y: 38 },
  { type: 'checkpoint', id: 'cp-furnaces', x: 161, y: 38, density: 'normal', label: 'THE FURNACES' },
  { type: 'smoothy', x: 163, y: 38 },
  { type: 'lantern', kind: 'lamplighter', x: 169, y: 33, facing: -1 },
  { type: 'lantern', kind: 'anvil', x: 176, y: 38, facing: -1 },
  { type: 'grapple', id: 'ring-furnace', x: 186, y: 27, look: 'chain' },
  { type: 'card', id: 'ch11-card-ring', x: 190, y: 26 },
  { type: 'lantern', kind: 'tinker', x: 196, y: 38 },
  { type: 'techDoor', id: 'ch11-crane', x: 203, y: 35, w: 1, h: 3 },
  { type: 'card', id: 'ch11-card-crane', x: 206, y: 37 },
  { type: 'lantern', kind: 'tinker', x: 215, y: 38 },
  { type: 'lantern', kind: 'tinker', x: 218, y: 38 },
  { type: 'lantern', kind: 'lamplighter', x: 224, y: 34, facing: -1 },
  { type: 'lantern', kind: 'anvil', x: 227, y: 38, facing: -1 },

  // ---- THE LEAP
  { type: 'launcher', id: 'leap', x: 229, y: 38, toX: 255, toY: 38 },
  { type: 'card', id: 'ch11-card-leap', x: 242, y: 13 },

  // ---- THE HEART (its rooms' machines arrive when Ben walks in: the Heart's own set piece)
  { type: 'checkpoint', id: 'cp-heart', x: 256, y: 38, density: 'sparse', label: 'THE HEART' },

  // ---- LONGWATCH
  { type: 'checkpoint', id: 'cp-longwatch', x: 321, y: 38, density: 'sparse', label: 'LONGWATCH' },
  { type: 'smoothy', x: 319, y: 38 },
  { type: 'boss', kind: 'longwatch', x: 358, y: 38, arenaFrom: 324, arenaTo: 368, triggerX: 327, floor: 38, stages: ['cp-turning', 'cp-lightsout'] },
  { type: 'checkpoint', id: 'cp-turning', x: 325, y: 38, density: 'sparse', label: 'THE TURNING', hidden: true },
  { type: 'checkpoint', id: 'cp-lightsout', x: 326, y: 38, density: 'sparse', label: 'LIGHTS OUT', hidden: true },
];

export const CHAPTER_11: LevelData = {
  id: 'ch11',
  chapter: 11,
  name: 'SELF-DESTRUCT',
  theme: 'lantern',
  look: 'hd',
  parTimeMs: 720_000,
  width: W,
  height: H,
  playerStart: { x: 10, y: 36 },
  podTriggerX: -1,
  solids: runs(),
  carves: [],
  platforms,
  water,
  entities,
  prompts: [
    { id: 'ch11-pulse', x: 20, w: 5, text: 'EVERY PULSE TELLS THE MACHINES WHERE YOU ARE. MOVE BETWEEN THEM' },
    { id: 'ch11-plate', x: 38, w: 4, text: 'A CRACKED PLATE. SOMETHING BIG COULD SMASH IT', formText: { fourarms: 'SMASH THE PLATE', ricochet: 'ROLL INTO THE PLATE AT SPEED' } },
    { id: 'ch11-coolant', x: 119, w: 3, text: '{DOWN} + {JUMP}: DROP INTO THE COOLANT' },
    { id: 'ch11-bellows', x: 133, w: 3, text: 'BELLOWS BLOW YOU BACK. HEAVY FORMS DON\'T BUDGE', formText: { bramble: 'ROOT IN AND THE WIND CAN\'T MOVE YOU', fourarms: 'TOO HEAVY TO BLOW AWAY. GO GET IT' } },
    { id: 'ch11-vent', x: 148, w: 2, text: 'A VENT AT THE FLOOR. SOMETHING TINY COULD FIT', formText: { greymatter: 'IN YOU GO' } },
    { id: 'ch11-anvil', x: 172, w: 3, text: 'ANVILS ARE ARMORED IN FRONT. GET BEHIND, OR HIT HARD', formText: { upgrade: 'IT\'S A MACHINE. TAKE IT OVER' } },
    { id: 'ch11-leap', x: 226, w: 3, text: 'STAND IN THE TUBE' },
  ],
  ambience: [
    { x: 0, ambient: 'shell' },
    { x: 96, ambient: 'inner' },
    { x: 232, ambient: 'void' },
    { x: 252, ambient: 'heart' },
    { x: 322, ambient: 'ring' },
  ],
  introSpawns: [],
  wilds: [],
  story: {
    lantern: {
      dock: { skiffX: 5, floor: 36 },
      gate: { x: LANTERN_GATE_X, triggerX: 95, floor: 38 },
      leap: { x: 229, floor: 38 },
      rooms: HEART_ROOMS,
    },
    // The ending (GAME_DESIGN.md, Chapter 11, beat 8): the lamp opens, the Thousand, the star dims, the fleet.
    outro: [...CH11_OUTRO],
  },
};
