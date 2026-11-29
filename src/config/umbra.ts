/**
 * UMBRA, Chapter 9's boss (an original villain): a living eclipse that rode
 * in the watch inside the ghost DNA. One bar, three stages, each a hidden
 * checkpoint. Times ms, speeds px/s, sizes px. Tells are the same length on
 * every difficulty; rests and punish windows follow the difficulty (`pace`).
 */
export const UMBRA = {
  name: 'UMBRA',
  subtitle: 'THE SHADOW IN THE WATCH',
  maxHp: 150,
  /** The stages start below these shares of his health. */
  stageAt: [1, 0.66, 0.33] as const,
  /** His rig is drawn at this scale (about three times Ben's height). */
  scale: 1.55,
  /** His body box (he floats, its bottom a little over the floor). */
  body: { width: 40, height: 96 },
  hover: 14,
  contactDamage: 1,
  /** Where he drifts while idle: this far off Ben, never closer to a wall than `wallGap`. */
  keepOff: 120,
  driftSpeed: 70,
  wallGap: 40,
  restMs: [1100, 1700] as const,
  /** Damage he takes: in the dark, lit, spent after the scream, thrown out of a possessed thing, from under the slit (his shard). */
  multiplier: { dark: 0.25, lit: 1, spent: 1.5, dazed: 2, shard: 2 },

  /** Stage 1: NIGHTFALL. The moves he took from the ghost DNA. */
  lash: { tellMs: 700, reach: 9 * 16, height: 26, hitMs: 260, recoverMs: 420, damage: 1 },
  rush: { tellMs: 650, speed: 520, damage: 1, recoverMs: 360 },
  scream: { tellMs: 950, radius: 150, growMs: 450, damage: 1, spentMs: 1900 },
  vanish: { fadeMs: 450, hiddenMs: [1800, 2600] as const, glintEveryMs: 700, creepSpeed: 60 },
  /** The order he picks his moves in (repeats); a scream needs room to be read, so it's never twice in a row. */
  nightfall: ['lash', 'rush', 'lash', 'scream', 'vanish', 'rush', 'lash', 'scream'] as const,

  /** Stage 2: POSSESSION. He dives into the dome's furniture; hit the one his eye glints in to throw him out. */
  possession: {
    /** Damage the thing he's in takes before he's thrown out (any hit counts its damage). */
    propHp: 22,
    diveMs: 700,
    dazedMs: 2200,
    /** Between a possessed thing's attacks. */
    actEveryMs: [1500, 2200] as const,
    /** The telescope's tube sweeps an arc across the floor (a red sweep first). */
    sweep: { tellMs: 900, ms: 700, damage: 1, length: 9 * 16 },
    /** The orrery flings three planets on red arcs. */
    planets: { tellMs: 800, count: 3, speed: 230, gravity: 600, damage: 1 },
    /** A bookcase topples forward (a red zone in front first). */
    topple: { tellMs: 900, width: 6 * 16, height: 56, ms: 400, damage: 1, standMs: 1800 },
    /** Shades join at the stage's start and each time he dives, up to `maxShades` at once. */
    maxShades: 3,
    /** He gives up and dives into another after this long in one. */
    stayMs: 7000,
  },

  /** Stage 3: FIRST LIGHT. Dawn: open the dome and turn the sun on him. */
  firstLight: {
    /** The crank: how much each hit opens the slit (a smash more, Upgrade's zap the most), and how fast it closes when he covers it. */
    perHit: 0.14,
    perSmash: 0.28,
    perTech: 0.45,
    crankGapMs: 220,
    /** The sunbeam down through the slit: its width at full open, and the burn it does him (per second) while he's in it. */
    beamWidth: 70,
    beamBurnDps: 16,
    /** The mirror throws a ray along the floor the way it's hit: how long, how tall, its damage. */
    rayMs: 1400,
    rayHeight: 46,
    rayDps: 46,
    rayReadyMs: 900,
    /** He rises to cover the slit (the tell: he climbs, the dome dims), stays, then drops; the slit closes this much. */
    coverTellMs: 1100,
    coverMs: 3200,
    coverClose: 0.3,
    coverEveryMs: [7000, 9500] as const,
    /** The order of his moves between covers. */
    moves: ['lash', 'rush', 'lash', 'vanish'] as const,
  },

  /** The intro and the stage changes. */
  introMs: 1400,
  transitionMs: 1500,
  dyingMs: 2400,
  /** The ending: Max walks in from the dome's door this fast. */
  maxWalk: 80,
} as const;

export type UmbraMove = 'lash' | 'rush' | 'scream' | 'vanish';
