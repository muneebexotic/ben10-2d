import type { EntitySpawn, LevelData, PlatformSpan, SolidRect } from './types';

/**
 * Chapter 10: The Iron Vigil (GAME_DESIGN.md, Act 4), in the HD cartoon look.
 * One night at low tide: Ravenspire Keep on its sea stack, the Iron Vigil's
 * castle, built over a starship that fell four hundred years ago.
 *
 *   0-24    the cliff road (the cold open: THE JOB)
 *   24-82   the causeway: squires with lanterns, rocks to hide behind, the rock pool under the slab
 *   82-150  the sea wall (a climb of ledges, the wall walk) and the bailey: hay carts, torches, the watchtower
 *   150-208 the cloister garden: the reliquary (Bramble), rings on the arches, the high arch
 *   208-284 the great hall: the feast table, banners, chandeliers, the minstrels' gallery, sentinels
 *   284-332 the vault in the wreck: seeker lights, the relic case, the Starglass (the alarm)
 *   332-372 the escape up the wreck's spine
 *   372-418 the Starforge (IRONCROWN): its molten channels, chains overhead
 */

const W = 420;
const H = 46;

type Mat = 0 | 1 | 2;
const EMPTY: Mat = 0;
const GROUND: Mat = 1;
const ROCK: Mat = 2;
const grid: Mat[][] = Array.from({ length: H }, () => new Array<Mat>(W).fill(ROCK));
const platforms: PlatformSpan[] = [];

function fill(x: number, y: number, w: number, h: number, m: Mat): void {
  for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) grid[yy][xx] = m;
}

function carve(x: number, y: number, w: number, h: number): void {
  fill(x, y, w, h, EMPTY);
}

/** Masonry put back inside a room (a wall, a tower, a ledge). */
function wall(x: number, top: number, w: number, h: number): void {
  fill(x, top, w, h, ROCK);
}

/** A floor or a step (grass, flagstones or the hull's deck on top). */
function floor(x: number, top: number, w: number, h: number): void {
  fill(x, top, w, h, GROUND);
}

/** Open sky down to row `top`, ground under it. */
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

/** Where the moon's open sky is (the road, the causeway, the bailey, the cloister's garden); the rest is under a roof. */
export const KEEP_OUTDOORS: ReadonlyArray<{ from: number; to: number }> = [
  { from: 0, to: 150 },
  { from: 166, to: 193 },
];

/** Under the open sky at tile x (within `margin` tiles of it). A plain loop: it's asked every frame. */
export function keepOutdoorsAt(tx: number, margin = 0): boolean {
  for (let i = 0; i < KEEP_OUTDOORS.length; i++) {
    const o = KEEP_OUTDOORS[i];
    if (tx >= o.from - margin && tx < o.to + margin) return true;
  }
  return false;
}

/** Which of the chapter's tile sets each stretch uses (the HD tiles: the shore's wet rock, the keep's stone, the hall's flagstones, the wreck's hull). */
export const KEEP_SETS: ReadonlyArray<{ from: number; to: number; set: 'shore' | 'stone' | 'hall' | 'hull' }> = [
  { from: 0, to: 82, set: 'shore' },
  { from: 82, to: 208, set: 'stone' },
  { from: 208, to: 284, set: 'hall' },
  { from: 284, to: 420, set: 'hull' },
];

// ---- The cliff road (row 32), and the path down to the causeway in short steps.
hill(0, 32, 16);
hill(16, 33, 2);
hill(18, 34, 2);
hill(20, 35, 2);
hill(22, 36, 2);

// ---- The causeway (row 38) at low tide. The rock pool under its slab (a one-way stone ledge over the water).
hill(24, 38, 58);
carve(42, 38, 9, 5);
platforms.push({ x: 42, y: 38, w: 9 });

// ---- The sea wall (x 82-86, its top on row 20) and a climb of ledges up its face.
carve(82, 0, 5, 20);
platforms.push({ x: 78, y: 35, w: 4 }, { x: 79, y: 32, w: 3 }, { x: 78, y: 29, w: 4 }, { x: 79, y: 26, w: 3 }, { x: 78, y: 23, w: 4 });

// ---- The bailey (floor row 38, open sky), with the wall walk along the sea wall's inside (row 20).
carve(87, 0, 61, 38);
floor(87, 38, 61, H - 38);
wall(87, 20, 11, 1);
// Steps down off the wall walk.
platforms.push({ x: 98, y: 24, w: 3 }, { x: 95, y: 28, w: 3 }, { x: 98, y: 32, w: 3 }, { x: 95, y: 35, w: 3 });
// The watchtower (its top on row 21) over an archway the bailey's floor runs through, and its ledges up the near side.
wall(112, 21, 4, 17);
carve(112, 32, 4, 6);
platforms.push({ x: 108, y: 35, w: 3 }, { x: 109, y: 32, w: 3 }, { x: 108, y: 29, w: 3 }, { x: 109, y: 26, w: 3 }, { x: 108, y: 23, w: 3 });
// The inner wall and its gate into the cloister (rows 32-37).
wall(148, 0, 4, 38);
carve(148, 32, 4, 6);
carve(148, 0, 4, 14);

// ---- The cloister (floor row 38): arcades under a roof either side, the garden open to the sky in the middle.
carve(152, 20, 54, 18);
carve(166, 0, 27, 20);
// The high arch's ledge, up in the open air over the garden.
platforms.push({ x: 186, y: 19, w: 3 });
// Out the far side into the great hall.
carve(206, 32, 2, 6);

// ---- The great hall (floor row 38, ceiling row 20).
carve(208, 20, 76, 18);
// The feast table (stand on it), the minstrels' gallery along the back and the steps up to it.
platforms.push({ x: 216, y: 35, w: 12 });
wall(244, 28, 18, 1);
platforms.push({ x: 240, y: 32, w: 3 }, { x: 262, y: 32, w: 3 });
// The chandelier card's ledge, high under the roof.
platforms.push({ x: 254, y: 22, w: 3 });
// The trapdoor under the banner (a hidden door in the floor: solid until it opens) and the nook under it.
carve(266, 38, 2, 1);
carve(265, 39, 5, 2);
// The kitchen's mouse hole: a hole in the floor a tile wide, a tunnel a tile high, a cubby at its end.
carve(226, 38, 1, 1);
carve(226, 39, 6, 1);
carve(232, 39, 3, 2);

// ---- The vault (floor row 42): down steps into the wreck, the hull's ribs over it.
carve(284, 32, 2, 6);
carve(286, 24, 44, 18);
floor(286, 38, 2, 4);
floor(288, 39, 2, 3);
floor(290, 40, 2, 2);
floor(292, 41, 2, 1);
// The relic case: a strongroom under the floor, behind a hatch only Upgrade's shutter opens.
carve(302, 42, 3, 1);
carve(301, 43, 5, 2);

// ---- The escape up the wreck's spine (floor row 42, rising in steps to the forge's row 38).
carve(332, 16, 40, 26);
floor(346, 40, 26, 2);
floor(356, 38, 16, 2);
platforms.push({ x: 341, y: 36, w: 4 }, { x: 350, y: 33, w: 4 });

// ---- The Starforge (floor row 38): an antechamber, then a 40-tile arena under a high roof.
carve(372, 8, 46, 30);
// Balconies on both sides.
platforms.push({ x: 377, y: 30, w: 4 }, { x: 410, y: 30, w: 4 });

const entities: EntitySpawn[] = [
  // ---- The causeway
  { type: 'checkpoint', id: 'cp-causeway', x: 26, y: 38, density: 'sparse', label: 'THE CAUSEWAY' },
  { type: 'ward', id: 'ward-causeway', from: 24, to: 82, label: 'THE CAUSEWAY', gates: [] },
  { type: 'smoothy', x: 29, y: 38 },
  { type: 'hideSpot', id: 'rocks-1', x: 33, y: 38, w: 3, look: 'rocks' },
  { type: 'torch', id: 't-c1', x: 39, y: 38, look: 'post' },
  { type: 'keep', kind: 'squire', x: 42, y: 38, facing: 1, patrol: 3 },
  { type: 'tank', id: 'pool', x: 42, w: 9, top: 39, bottom: 43, level: 39, sea: true },
  { type: 'card', id: 'ch10-card-pool', x: 46, y: 43 },
  { type: 'hideSpot', id: 'rocks-2', x: 53, y: 38, w: 3, look: 'rocks' },
  { type: 'torch', id: 't-c2', x: 58, y: 38, look: 'post' },
  { type: 'keep', kind: 'squire', x: 62, y: 38, facing: -1, patrol: 5 },
  { type: 'hideSpot', id: 'rocks-3', x: 66, y: 38, w: 3, look: 'rocks' },
  { type: 'keep', kind: 'squire', x: 73, y: 38, facing: -1, patrol: 0 },
  { type: 'torch', id: 't-c3', x: 75, y: 38, look: 'post' },

  // ---- The sea wall and the bailey
  { type: 'checkpoint', id: 'cp-bailey', x: 88, y: 20, density: 'normal', label: 'THE BAILEY' },
  { type: 'ward', id: 'ward-bailey', from: 82, to: 150, label: 'THE BAILEY', gates: [{ x: 150, y: 32, h: 6 }] },
  { type: 'keep', kind: 'arbalist', x: 96, y: 20, facing: 1 },
  { type: 'hideSpot', id: 'hay-1', x: 101, y: 38, w: 3, look: 'hay' },
  { type: 'keep', kind: 'squire', x: 106, y: 38, facing: 1, patrol: 5 },
  { type: 'torch', id: 't-b1', x: 108, y: 38, look: 'post' },
  { type: 'card', id: 'ch10-card-tower', x: 113, y: 21 },
  { type: 'grapple', id: 'ring-tower', x: 114, y: 16, look: 'ring' },
  { type: 'smoothy', x: 119, y: 38 },
  { type: 'keep', kind: 'squire', x: 126, y: 38, facing: -1, patrol: 5 },
  { type: 'torch', id: 't-b2', x: 124, y: 38, look: 'post' },
  { type: 'hideSpot', id: 'hay-2', x: 131, y: 38, w: 3, look: 'hay' },
  { type: 'hideSpot', id: 'barrels-1', x: 138, y: 38, w: 2, look: 'barrels' },
  { type: 'torch', id: 't-b3', x: 141, y: 31, look: 'wall' },
  { type: 'keep', kind: 'shieldbearer', x: 145, y: 38, facing: -1, patrol: 0 },

  // ---- The cloister
  { type: 'checkpoint', id: 'cp-cloister', x: 154, y: 38, density: 'sparse', label: 'THE CLOISTER' },
  { type: 'ward', id: 'ward-cloister', from: 152, to: 206, label: 'THE CLOISTER', gates: [{ x: 151, y: 32, h: 6 }, { x: 206, y: 32, h: 6 }] },
  { type: 'torch', id: 't-k1', x: 157, y: 30, look: 'wall' },
  { type: 'hideSpot', id: 'shrubs-1', x: 161, y: 38, w: 2, look: 'shrubs' },
  { type: 'grapple', id: 'ring-arch-1', x: 172, y: 28, look: 'ring' },
  { type: 'grapple', id: 'ring-arch-2', x: 176, y: 23, look: 'ring' },
  { type: 'grapple', id: 'ring-arch-3', x: 182, y: 20, look: 'branch' },
  { type: 'card', id: 'ch10-card-arch', x: 187, y: 19 },
  { type: 'hideSpot', id: 'shrubs-2', x: 190, y: 38, w: 3, look: 'shrubs' },
  { type: 'hideSpot', id: 'shrubs-3', x: 197, y: 38, w: 2, look: 'shrubs' },
  { type: 'torch', id: 't-k2', x: 201, y: 30, look: 'wall' },
  { type: 'smoothy', x: 203, y: 38 },

  // ---- The great hall
  { type: 'checkpoint', id: 'cp-hall', x: 207, y: 38, density: 'normal', label: 'THE GREAT HALL' },
  { type: 'ward', id: 'ward-hall', from: 208, to: 284, label: 'THE GREAT HALL', gates: [{ x: 284, y: 32, h: 6 }] },
  { type: 'torch', id: 't-h1', x: 212, y: 30, look: 'wall' },
  { type: 'hideSpot', id: 'tapestry-1', x: 214, y: 38, w: 2, look: 'tapestry' },
  { type: 'keep', kind: 'squire', x: 222, y: 38, facing: 1, patrol: 6 },
  { type: 'grapple', id: 'ring-chandelier-1', x: 222, y: 25, look: 'chain' },
  { type: 'card', id: 'ch10-card-mousehole', x: 233, y: 41 },
  { type: 'keep', kind: 'sentinel', x: 230, y: 38 },
  { type: 'hideSpot', id: 'tapestry-2', x: 233, y: 38, w: 2, look: 'tapestry' },
  { type: 'grapple', id: 'ring-chandelier-2', x: 236, y: 24, look: 'chain' },
  { type: 'torch', id: 't-h2', x: 237, y: 30, look: 'wall' },
  { type: 'keep', kind: 'arbalist', x: 248, y: 28, facing: -1 },
  { type: 'grapple', id: 'ring-chandelier-3', x: 250, y: 22, look: 'chain' },
  { type: 'card', id: 'ch10-card-chandelier', x: 255, y: 22 },
  { type: 'keep', kind: 'squire', x: 252, y: 38, facing: -1, patrol: 5 },
  { type: 'keep', kind: 'arbalist', x: 259, y: 28, facing: -1 },
  { type: 'keep', kind: 'sentinel', x: 258, y: 38 },
  { type: 'torch', id: 't-h3', x: 262, y: 30, look: 'wall' },
  { type: 'hideSpot', id: 'tapestry-3', x: 265, y: 38, w: 2, look: 'tapestry' },
  { type: 'hiddenDoor', id: 'ch10-trapdoor', x: 266, y: 38, w: 2, h: 1 },
  { type: 'card', id: 'ch10-card-banner', x: 268, y: 41 },
  { type: 'keep', kind: 'shieldbearer', x: 276, y: 38, facing: -1, patrol: 3 },
  { type: 'torch', id: 't-h4', x: 279, y: 30, look: 'wall' },
  { type: 'smoothy', x: 281, y: 38 },

  // ---- The vault
  { type: 'checkpoint', id: 'cp-vault', x: 296, y: 42, density: 'sparse', label: 'THE VAULT' },
  { type: 'ward', id: 'ward-vault', from: 286, to: 330, label: 'THE VAULT', gates: [] },
  { type: 'seeker', id: 'seeker-1', x: 301, y: 25, from: 296, to: 306, periodMs: 4200 },
  { type: 'techDoor', id: 'relic-case', x: 302, y: 42, w: 3, h: 1 },
  { type: 'card', id: 'ch10-card-relic', x: 303, y: 45 },
  { type: 'seeker', id: 'seeker-2', x: 315, y: 25, from: 310, to: 322, periodMs: 3600 },

  // ---- The escape
  { type: 'checkpoint', id: 'cp-escape', x: 334, y: 42, density: 'normal', label: 'THE ESCAPE' },
  { type: 'keep', kind: 'squire', x: 339, y: 42, facing: -1, patrol: 0 },
  { type: 'keep', kind: 'arbalist', x: 342, y: 36, facing: -1 },
  { type: 'keep', kind: 'sentinel', x: 348, y: 40 },
  { type: 'smoothy', x: 353, y: 33 },
  { type: 'keep', kind: 'shieldbearer', x: 361, y: 38, facing: -1, patrol: 0 },
  { type: 'keep', kind: 'squire', x: 366, y: 38, facing: -1, patrol: 0 },

  // ---- The Starforge
  { type: 'checkpoint', id: 'cp-starforge', x: 373, y: 38, density: 'sparse', label: 'THE STARFORGE' },
  { type: 'grapple', id: 'chain-1', x: 384, y: 22, look: 'chain' },
  { type: 'grapple', id: 'chain-2', x: 395, y: 19, look: 'chain' },
  { type: 'grapple', id: 'chain-3', x: 406, y: 22, look: 'chain' },
  { type: 'boss', kind: 'ironcrown', x: 402, y: 36, arenaFrom: 375, arenaTo: 415, triggerX: 377, floor: 38, stages: ['cp-forge', 'cp-starfall'] },
  { type: 'checkpoint', id: 'cp-forge', x: 376, y: 38, density: 'sparse', label: 'THE FORGE', hidden: true },
  { type: 'checkpoint', id: 'cp-starfall', x: 377, y: 38, density: 'sparse', label: 'STARFALL', hidden: true },
];

export const CHAPTER_10: LevelData = {
  id: 'ch10',
  chapter: 10,
  name: 'THE IRON VIGIL',
  theme: 'keep',
  look: 'hd',
  parTimeMs: 760_000,
  width: W,
  height: H,
  playerStart: { x: 9, y: 32 },
  podTriggerX: -1,
  solids: runs(),
  carves: [],
  platforms,
  water: [],
  entities,
  prompts: [
    { id: 'ch10-sight', x: 27, w: 6, text: 'LANTERN LIGHT IS WHERE THEY SEE. STAY OUT OF IT', formText: { heatblast: 'YOU GLOW. THEY WILL SEE YOU A MILE OFF' } },
    { id: 'ch10-hide', x: 32, w: 4, text: 'STAND STILL IN COVER AND THEY CAN\'T SEE YOU' },
    { id: 'ch10-takedown', x: 36, w: 4, text: 'HIT A GUARD FROM BEHIND: TAKEDOWN' },
    { id: 'ch10-pool', x: 42, w: 3, text: '{DOWN} + {JUMP}: DROP INTO THE ROCK POOL' },
    { id: 'ch10-torch', x: 56, w: 3, text: 'HIT A TORCH TO PUT IT OUT. THEY\'LL COME TO RELIGHT IT' },
    { id: 'ch10-wall', x: 76, w: 4, text: 'UP THE SEA WALL. WATCH THE ARBALIST ON THE TOP' },
    { id: 'ch10-shield', x: 140, w: 4, text: 'SHIELDS STOP EVERYTHING FROM THE FRONT. GET BEHIND HIM, OR HIT HARD', formText: { fourarms: 'SMASH THE SHIELD', ricochet: 'ROLL INTO THE SHIELD AT SPEED', bramble: 'EVERY THIRD LASH: SNAG IT AWAY' } },
    { id: 'ch10-root', x: 188, w: 4, text: 'GUARDS PATROL THE GARDEN. HIDE IN THE SHRUBS', formText: { bramble: 'HOLD {DOWN} STANDING STILL: ROOT AMONG THE SHRUBS' } },
    { id: 'ch10-sentinel', x: 226, w: 3, text: 'EMPTY ARMOR. IT WAKES IF THE ALARM GOES', formText: { upgrade: 'EMPTY ARMOR WITH A MACHINE INSIDE. TAKE IT OVER' } },
    { id: 'ch10-seeker', x: 294, w: 4, text: 'SEEKER LIGHTS SEE THROUGH ANY COVER. TIME IT' },
    { id: 'ch10-glass', x: 314, w: 3, text: 'THE STARGLASS. GRAB IT, THEN RUN' },
  ],
  ambience: [
    { x: 0, ambient: 'cliff' },
    { x: 24, ambient: 'causeway' },
    { x: 82, ambient: 'bailey' },
    { x: 150, ambient: 'cloister' },
    { x: 206, ambient: 'hall' },
    { x: 284, ambient: 'vault' },
    { x: 332, ambient: 'spine' },
    { x: 372, ambient: 'forge' },
  ],
  introSpawns: [],
  // Grass, rocks and shrubs grow on the road and the causeway's edges and in the cloister's garden.
  wilds: [
    { from: 0, to: 24 },
    { from: 166, to: 193 },
  ],
  story: {
    keep: {
      job: { rvX: 5, benX: 9, floor: 32, boatX: 30, seaRow: 41 },
      reliquary: { triggerX: 168, x: 179, floor: 38, gates: [{ x: 151, y: 32, h: 6 }, { x: 206, y: 32, h: 6 }], knights: [158, 200, 196], searchFrom: 184, searchTo: 202 },
      vault: { glassX: 318, floor: 42, seal: { x: 285, y: 32, h: 6 }, breach: { x: 330, y: 36, w: 2, h: 6 } },
      forge: { floor: 38, forgeX: 395, channels: [381, 389, 400, 408] },
    },
    unlocks: [{ alien: 'bramble', x: 168, line: 'ROOTS IN. THORNS OUT.', scripted: true }],
    // The ending (GAME_DESIGN.md, Chapter 10, beat 9): dawn at the sea gate, the Starglass shows the way.
    outro: [
      { who: 'ben', text: 'GOT IT. ONE STARGLASS. SLIGHTLY USED.', ms: 2200, mood: 'happy', pose: 'cheer' },
      { who: 'ironcrown', text: 'YOU HAVE NO IDEA WHAT THAT LENS IS FOR, BOY.', ms: 2400, mood: 'angry' },
      { who: 'ben', text: 'FINDING MY WATCH\'S MAKER. AND GETTING THIS THING TO STOP COUNTING.', ms: 2600, mood: 'neutral', pose: 'lookHands', cue: 'glass' },
      { who: 'gwen', text: 'BEN. IT\'S POINTING. UP.', ms: 2000, mood: 'shocked', pose: 'point', cue: 'beam' },
      { who: 'max', text: 'THAT\'S WHERE THE WATCH WAS MADE. ONE STAR, A LONG WAY OFF.', ms: 2600, mood: 'neutral', pose: 'think' },
      { who: 'ironcrown', text: 'THEN WHATEVER MADE IT WILL COME LOOKING FOR IT. FOUR HUNDRED YEARS WE KEPT WATCH FOR THAT DAY.', ms: 3200, mood: 'neutral' },
      // His oath (IDEAS.md, From Chapter 10): the Vigil comes back in Act 4 as reluctant allies.
      { who: 'ironcrown', text: 'ON MY SWORD, BOY: WHEN IT COMES, THE VIGIL STANDS WITH YOU.', ms: 2800, mood: 'neutral' },
      { who: 'ben', text: 'KNIGHTS. ON OUR SIDE. COOL. NOW WE\'VE GOT FORTY-EIGHT HOURS.', ms: 2600, mood: 'happy', pose: 'shrug', cue: 'count' },
    ],
  },
};
