import type { EntitySpawn, LevelData, PlatformSpan, SolidRect } from './types';

/**
 * Chapter 9: Umbra (GAME_DESIGN.md, Act 3), in the HD cartoon look. A
 * thunderstorm on Mount Vesper an hour before dawn: the coast road where
 * the Rustbucket breaks down, the hill path up through the pines, the old
 * caretaker's house, the root cellar and the cave under the hill (the
 * observatory's generator), the observatory's instrument hall and its dome.
 *
 *   0-38    the coast road (the cold open: the watch tears open, DNA LOST)
 *   38-112  the hill path: lamps, shades, gloom crows, the lightning pine, the weather station
 *   112-178 the caretaker's house: the hall and its stairs (the attic crawlspace), the parlour (GRANDPA?)
 *   178-252 the root cellar (its hidden nook) and the cave: the flooded pool, the old ghost wall, the generator
 *   252-326 the observatory's hall: a climb of galleries, orreries, the display case, the high gallery
 *   326-342 the antechamber, 342-387 the dome (UMBRA): its slit, the great telescope, the mirror, the crank
 */

const W = 400;
const H = 50;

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

/** A block of wall put back inside a room. */
function wall(x: number, top: number, w: number, h: number): void {
  fill(x, top, w, h, ROCK);
}

/** A floor, a step or a ledge (grass, boards or tiles on top). */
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

/** Where the storm's open sky is (the road and the hill); the rest is indoors or underground. */
export const VESPER_OUTDOORS: ReadonlyArray<{ from: number; to: number }> = [{ from: 0, to: 112 }];

/** Under the open sky at tile x (within `margin` tiles of it). A plain loop: it's asked every frame. */
export function outdoorsAt(tx: number, margin = 0): boolean {
  for (let i = 0; i < VESPER_OUTDOORS.length; i++) {
    const o = VESPER_OUTDOORS[i];
    if (tx >= o.from - margin && tx < o.to + margin) return true;
  }
  return false;
}

/** Which of the chapter's tile sets each stretch uses (the HD tiles: wet hillside, the house's boards, cave rock, the observatory's tiles). */
export const VESPER_SETS: ReadonlyArray<{ from: number; to: number; set: 'hill' | 'house' | 'cave' | 'observatory' }> = [
  { from: 0, to: 112, set: 'hill' },
  { from: 112, to: 178, set: 'house' },
  { from: 178, to: 251, set: 'cave' },
  { from: 251, to: 400, set: 'observatory' },
];

// ---- The coast road and the hill path (outdoors). The road on row 40, then the path climbs in short steps.
hill(0, 40, 38);
hill(38, 38, 8);
hill(46, 36, 10);
// A dip under a fallen pine (the log is a ledge across it), and a step out of it.
hill(56, 39, 6);
hill(62, 37, 2);
platforms.push({ x: 55, y: 36, w: 7 });
// The lightning pine's stretch, its branches climbing to the card at its crown.
hill(64, 34, 12);
platforms.push({ x: 69, y: 30, w: 3 }, { x: 72, y: 26, w: 3 }, { x: 69, y: 22, w: 3 });
// The weather station's ruin: its roof is a ledge.
hill(76, 32, 12);
platforms.push({ x: 78, y: 28, w: 6 });
hill(88, 30, 12);
// The porch: its roof over the front door.
hill(100, 28, 12);
platforms.push({ x: 103, y: 23, w: 7 });

// ---- The caretaker's house (floor row 28, ceiling row 16). Its front wall at 112 with the door, the back room at 176.
carve(112, 22, 1, 6);
carve(113, 16, 65, 12);
floor(112, 28, 66, 22);
// The stairs up to the landing.
platforms.push({ x: 119, y: 25, w: 4 }, { x: 125, y: 22, w: 14 });
// The attic: a block over the hall's end, a crawlspace a tile high from the landing into a cubby with the card.
wall(139, 16, 11, 7);
carve(139, 21, 7, 1);
carve(146, 18, 3, 4);
// The parlour (150-176): the mantel and a bookcase top to dodge onto.
platforms.push({ x: 156, y: 24, w: 3 }, { x: 167, y: 24, w: 3 });
// The back room's floor has the cellar stairs in it (a drop with ledges to climb back).
carve(176, 28, 4, 3);

// ---- The root cellar (floor row 38) and the cave under it (floor row 45)
carve(176, 31, 24, 7);
platforms.push({ x: 176, y: 31, w: 2 }, { x: 178, y: 34, w: 2 });
// The hidden nook behind the wine racks (a hidden door at 200).
carve(200, 34, 4, 4);
// The crack down into the cave.
carve(193, 38, 3, 1);
carve(184, 39, 67, 6);
floor(184, 45, 67, 5);
// The flooded pool: four rows deep, the card on its bottom.
carve(212, 45, 11, 4);
// The old ghost wall: a pocket in the cave roof, shell plates in its floor (a ball bounces up through them).
carve(228, 35, 8, 3);
// The generator's door into the observatory: shut until it runs.
wall(250, 39, 1, 6);

// ---- The observatory's hall (floor row 45): galleries climbing to the dome's door at row 31
carve(251, 14, 75, 31);
floor(251, 45, 75, 5);
platforms.push({ x: 258, y: 42, w: 6 }, { x: 266, y: 39, w: 6 }, { x: 274, y: 36, w: 6 }, { x: 282, y: 33, w: 6 });
// The top gallery: a floor over the hall's far end that runs on into the dome.
floor(290, 31, 36, 1);
// The display case under it (Upgrade's shutter at 314).
wall(314, 39, 12, 1);
// The high gallery, way up (a grapple point for later).
platforms.push({ x: 255, y: 18, w: 6 });

// ---- The antechamber (326-342) and the dome (342-387), floor row 31: a round room no wider than the screen at the
// fight's zoom (the camera holds the whole arena), its slit open to the sky at the top.
floor(326, 31, 74, 19);
carve(326, 23, 16, 8);
carve(342, 6, 45, 25);
// The dome's curve: the corners filled back in, step by step.
for (const [rows, inset] of [[[6, 7, 8], 12], [[9, 10, 11], 7], [[12, 13], 4], [[14, 15], 2]] as const) {
  for (const y of rows) {
    wall(342, y, inset, 1);
    wall(387 - inset, y, inset, 1);
  }
}
carve(362, 0, 5, 6);
// Balconies on both sides, and the telescope's catwalk overhead.
platforms.push({ x: 344, y: 25, w: 5 }, { x: 381, y: 25, w: 5 }, { x: 359, y: 19, w: 11 });

const entities: EntitySpawn[] = [
  // ---- The hill path
  { type: 'checkpoint', id: 'cp-hill', x: 39, y: 38, density: 'sparse', label: 'THE HILL PATH' },
  { type: 'smoothy', x: 43, y: 38 },
  { type: 'lamp', id: 'lamp-h1', x: 49, y: 36, look: 'trail' },
  { type: 'vesper', kind: 'shade', x: 53, y: 36 },
  { type: 'vesper', kind: 'shade', x: 58, y: 39 },
  { type: 'vesper', kind: 'shade', x: 61, y: 39 },
  { type: 'lamp', id: 'lamp-h2', x: 65, y: 34, look: 'trail' },
  { type: 'strikeRod', id: 'pine', x: 70, top: 14, floor: 34 },
  { type: 'card', id: 'ch9-card-pine', x: 70, y: 22 },
  { type: 'vesper', kind: 'crow', x: 74, y: 25 },
  { type: 'vesper', kind: 'shade', x: 80, y: 32 },
  { type: 'vesper', kind: 'crow', x: 81, y: 27 },
  { type: 'lamp', id: 'lamp-h3', x: 86, y: 32, look: 'trail' },
  { type: 'vesper', kind: 'shade', x: 91, y: 30 },
  { type: 'lamp', id: 'lamp-h4', x: 95, y: 30, look: 'trail' },
  { type: 'vesper', kind: 'crow', x: 98, y: 24 },
  { type: 'smoothy', x: 102, y: 28 },
  { type: 'lamp', id: 'lamp-h5', x: 108, y: 28, look: 'trail' },

  // ---- The caretaker's house
  { type: 'checkpoint', id: 'cp-house', x: 114, y: 28, density: 'normal', label: 'THE HOUSE' },
  { type: 'lamp', id: 'lamp-hall1', x: 117, y: 28, look: 'house' },
  { type: 'vesper', kind: 'rocker', x: 124, y: 28 },
  { type: 'vesper', kind: 'shade', x: 130, y: 28 },
  { type: 'lamp', id: 'lamp-hall2', x: 133, y: 28, look: 'house' },
  { type: 'vesper', kind: 'rocker', x: 141, y: 28 },
  { type: 'card', id: 'ch9-card-attic', x: 147, y: 22 },
  { type: 'checkpoint', id: 'cp-parlour', x: 147, y: 28, density: 'sparse', label: 'THE PARLOUR' },
  { type: 'lamp', id: 'lamp-p1', x: 153, y: 28, look: 'house' },
  { type: 'lamp', id: 'lamp-p2', x: 160, y: 28, look: 'house' },
  { type: 'lamp', id: 'lamp-p3', x: 173, y: 28, look: 'house' },

  // ---- The root cellar and the cave
  { type: 'smoothy', x: 182, y: 38 },
  { type: 'lamp', id: 'lamp-c1', x: 185, y: 38, look: 'cave' },
  { type: 'vesper', kind: 'shade', x: 189, y: 38 },
  { type: 'hiddenDoor', id: 'ch9-racks', x: 200, y: 34, w: 1, h: 4 },
  { type: 'card', id: 'ch9-card-cellar', x: 202, y: 38 },
  { type: 'checkpoint', id: 'cp-cave', x: 196, y: 45, density: 'normal', label: 'THE CAVE' },
  { type: 'lamp', id: 'lamp-c2', x: 205, y: 45, look: 'cave' },
  { type: 'vesper', kind: 'shade', x: 209, y: 45 },
  { type: 'tank', id: 'pool', x: 212, w: 11, top: 45, bottom: 49, level: 45 },
  { type: 'card', id: 'ch9-card-pool', x: 217, y: 49 },
  { type: 'vesper', kind: 'shade', x: 225, y: 45 },
  { type: 'lamp', id: 'lamp-c3', x: 227, y: 45, look: 'cave' },
  { type: 'rollGate', id: 'ch9-ghostwall', x: 230, y: 38, w: 3, h: 1 },
  { type: 'card', id: 'ch9-card-ghost', x: 234, y: 38 },
  { type: 'vesper', kind: 'shade', x: 237, y: 45 },
  { type: 'lamp', id: 'lamp-c4', x: 240, y: 45, look: 'cave' },
  { type: 'generator', id: 'generator', x: 245, y: 45 },
  { type: 'smoothy', x: 248, y: 45 },

  // ---- The observatory
  { type: 'checkpoint', id: 'cp-observatory', x: 253, y: 45, density: 'sparse', label: 'THE OBSERVATORY' },
  { type: 'lamp', id: 'lamp-o1', x: 256, y: 45, look: 'brass', powered: true },
  { type: 'vesper', kind: 'orrery', x: 261, y: 42 },
  { type: 'vesper', kind: 'shade', x: 270, y: 45 },
  { type: 'lamp', id: 'lamp-o2', x: 279, y: 45, look: 'brass', powered: true },
  { type: 'vesper', kind: 'orrery', x: 285, y: 33 },
  { type: 'vesper', kind: 'crow', x: 277, y: 30 },
  { type: 'vesper', kind: 'rocker', x: 296, y: 45 },
  { type: 'vesper', kind: 'shade', x: 304, y: 45 },
  { type: 'lamp', id: 'lamp-o3', x: 306, y: 45, look: 'brass', powered: true },
  { type: 'techDoor', id: 'case-shutter', x: 314, y: 40, w: 1, h: 5 },
  { type: 'card', id: 'ch9-card-case', x: 320, y: 45 },
  { type: 'card', id: 'ch9-card-gallery', x: 258, y: 18, requires: 'bramble' },
  { type: 'grapple', id: 'ch9-ring-1', x: 267, y: 32, look: 'chain', requires: 'bramble' },
  { type: 'grapple', id: 'ch9-ring-2', x: 264, y: 26, look: 'chain', requires: 'bramble' },
  { type: 'grapple', id: 'ch9-ring-3', x: 260, y: 21, look: 'chain', requires: 'bramble' },
  { type: 'alienHint', id: 'ch9-gallery-hint', alien: 'bramble', x: 253, y: 34, w: 10, h: 11, line: 'WAY UP THERE... I\'D NEED A VINE.' },
  { type: 'vesper', kind: 'shade', x: 300, y: 31 },
  { type: 'lamp', id: 'lamp-o4', x: 310, y: 31, look: 'brass', powered: true },
  { type: 'smoothy', x: 322, y: 31 },

  // ---- The dome
  { type: 'checkpoint', id: 'cp-dome', x: 334, y: 31, density: 'sparse', label: 'THE DOME' },
  { type: 'boss', kind: 'umbra', x: 372, y: 29, arenaFrom: 344, arenaTo: 384, triggerX: 346, floor: 31, stages: ['cp-possession', 'cp-firstlight'] },
  { type: 'checkpoint', id: 'cp-possession', x: 345, y: 31, density: 'sparse', label: 'POSSESSION', hidden: true },
  { type: 'checkpoint', id: 'cp-firstlight', x: 346, y: 31, density: 'sparse', label: 'FIRST LIGHT', hidden: true },
];

export const CHAPTER_9: LevelData = {
  id: 'ch9',
  chapter: 9,
  name: 'UMBRA',
  theme: 'observatory',
  look: 'hd',
  parTimeMs: 720_000,
  width: W,
  height: H,
  playerStart: { x: 6, y: 40 },
  podTriggerX: -1,
  solids: runs(),
  carves: [],
  platforms,
  water: [],
  entities,
  prompts: [
    { id: 'ch9-dark', x: 40, w: 6, text: 'SHADES ARE ONLY SOLID IN THE LIGHT', formText: { heatblast: "YOU'RE A WALKING LAMP. BURN THEM" } },
    { id: 'ch9-lamp', x: 46, w: 4, text: 'HIT A LAMP TO LIGHT IT. SHADES CAN\'T STAND ITS GLOW' },
    { id: 'ch9-pine', x: 65, w: 4, text: 'LIGHTNING LOVES THAT PINE. WATCH ITS CROWN' },
    { id: 'ch9-rocker', x: 118, w: 4, text: 'ROCKERS CHARGE. JUMP THEM, HIT THEM FROM BEHIND' },
    { id: 'ch9-ghost', x: 226, w: 8, text: 'A WALL I COULD HAVE WALKED THROUGH. ONCE.', formText: { ricochet: 'BOUNCE UP INTO THE SHELL PLATES' } },
    { id: 'ch9-gen', x: 241, w: 4, text: 'THE GENERATOR: HIT THE STARTER TILL IT RUNS', formText: { upgrade: 'ZAP IT: ENGINES LISTEN TO YOU' } },
    { id: 'ch9-orrery', x: 257, w: 4, text: 'ORRERIES FLING THEIR PLANETS. SMASH THEM' },
  ],
  ambience: [
    { x: 0, ambient: 'coastroad' },
    { x: 38, ambient: 'hillpath' },
    { x: 112, ambient: 'house' },
    { x: 150, ambient: 'parlour' },
    { x: 176, ambient: 'rootcellar' },
    { x: 184, ambient: 'cave', fromRow: 39 },
    { x: 251, ambient: 'observatory' },
    { x: 326, ambient: 'dome' },
  ],
  introSpawns: [],
  // Grass and stones grow on the hill only (not on the house's boards, the cave's floor or the observatory's tiles).
  wilds: VESPER_OUTDOORS,
  story: {
    vesper: {
      road: { rvX: 9, startX: 4, stopX: 16, floor: 40, exitX: 70 },
      parlour: { triggerX: 152, fromX: 150, toX: 176, top: 16, floor: 28, maxX: 167, lamps: ['lamp-p1', 'lamp-p2', 'lamp-p3'] },
      generator: { id: 'generator', gate: { x: 250, y: 39, w: 1, h: 6 } },
      dome: { floor: 31, slitX: 364, crankX: 383, mirrorX: 364, telescopeX: 364, orreryX: 350, bookcaseX: 378 },
    },
    actEnd: 3,
    // The ending (GAME_DESIGN.md, Chapter 9, beat 8): sunrise in the dome, UMBRA gone into the floor, the watch turns red.
    outro: [
      { who: 'gwen', text: 'HE WENT INTO THE FLOOR. IS HE... GONE?', ms: 2200, mood: 'shocked', pose: 'point' },
      { who: 'ben', text: 'HE\'S GONE. AND HE TOOK MY GHOST GUY WITH HIM. THE SLOT\'S JUST... DARK.', ms: 2600, mood: 'neutral', pose: 'lookHands' },
      { who: 'max', text: 'SOME THINGS DON\'T COME BACK, BEN. THE WATCH WILL HAVE TO DO WITHOUT HIM. SO WILL YOU.', ms: 2800, mood: 'neutral', pose: 'think', cue: 'max' },
      { who: 'ben', text: '...I NEVER LIKED HIM ANYWAY. HE WAS KIND OF COOL, THOUGH.', ms: 2400, mood: 'neutral', pose: 'shrug' },
      { who: 'gwen', text: 'BEN. WHY IS YOUR WATCH RED?', ms: 2000, mood: 'shocked', pose: 'surprise', cue: 'red' },
      { who: 'ben', text: 'IT\'S... COUNTING? COUNTING DOWN TO WHAT?', ms: 2200, mood: 'shocked', pose: 'lookHands' },
      { who: 'max', text: '...THAT\'S NOT GOOD.', ms: 1800, mood: 'neutral', pose: 'sad' },
    ],
  },
};
