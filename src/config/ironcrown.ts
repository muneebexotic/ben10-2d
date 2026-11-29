/**
 * IRONCROWN, Chapter 10's boss (an original villain): the Grand Marshal of the
 * Iron Vigil, in blackened plate with a crown forged into his helm, a kite
 * shield and the Starcleaver. One bar, three stages, each a hidden checkpoint.
 * Times ms, speeds px/s, sizes px. Tells are the same length on every
 * difficulty; rests and punish windows follow the difficulty (`pace`).
 */
export const IRONCROWN = {
  name: 'IRONCROWN',
  subtitle: 'GRAND MARSHAL OF THE IRON VIGIL',
  maxHp: 160,
  /** The stages start below these shares of his health. */
  stageAt: [1, 0.6, 0.25] as const,
  /** His rig is drawn at this scale (about twice Ben's height). */
  scale: 1.5,
  /** Fused with the core (STARFALL) he's bigger. */
  fusedScale: 1.75,
  body: { width: 34, height: 74 },
  contactDamage: 1,
  walkSpeed: 54,
  /** He keeps about this far off Ben between moves. */
  keepOff: 90,
  wallGap: 36,
  restMs: [900, 1500] as const,
  /** Damage he takes: blocked by the shield (front, light), from behind, staggered (guard broken), core open. */
  multiplier: { blocked: 0, front: 1, behind: 1.3, staggered: 1.6, core: 2 },
  /** A heavy hit on the shield breaks his guard: he staggers this long. */
  guardBreakMs: 1500,
  /** Snagged away, his shield lands this far off and he walks to fetch it (it takes this long to pick up). */
  disarm: { throwDist: 150, pickupMs: 700 },

  /** Stage 1: THE CHALLENGE. */
  thrust: { tellMs: 650, speed: 420, distance: 150, height: 22, damage: 1, recoverMs: 520 },
  overhead: { tellMs: 800, airMs: 620, radius: 46, damage: 2, recoverMs: 700, wave: { speed: 260, lifeMs: 700, damage: 1 } },
  charge: { tellMs: 720, speed: 300, damage: 1, dazedMs: 1300 },
  challenge: ['thrust', 'overhead', 'thrust', 'charge', 'overhead', 'thrust', 'charge'] as const,

  /** Stage 2: THE FORGE. */
  forge: {
    /** The molten channels in the floor: how many, how long they glow first, how long they burn. */
    channels: 4,
    channelW: 3,
    glowMs: 1100,
    burnMs: 900,
    channelDamage: 1,
    /** A channel flares this often (one after another along the floor). */
    everyMs: [2200, 3000] as const,
    /** Sentinels march in (at most this many at once), one every this long. */
    maxSentinels: 2,
    sentinelEveryMs: 9000,
    /** Star arcs: a teal wave thrown along the floor. */
    arc: { tellMs: 600, speed: 300, lifeMs: 1700, damage: 1 },
  },
  forgeMoves: ['arc', 'thrust', 'overhead', 'arc', 'charge', 'thrust'] as const,

  /** Stage 3: STARFALL. Fused with the core: no shield, bigger, faster. */
  starfall: {
    tellMs: 800,
    airMs: 760,
    radius: 60,
    damage: 2,
    /** After he lands his core is open this long (double damage). */
    openMs: 1800,
    wave: { speed: 320, lifeMs: 800, damage: 1 },
    /** The Starcleaver thrown like a boomerang: its arc out and back. */
    blade: { tellMs: 700, reach: 260, speed: 360, damage: 1, height: 26 },
  },
  starfallMoves: ['starfall', 'blade', 'thrust', 'starfall', 'blade', 'overhead'] as const,
  walkFused: 72,

  /** The intro, the stage changes and the end. */
  introMs: 1400,
  transitionMs: 1500,
  dyingMs: 2200,
} as const;

export type IroncrownMove = 'thrust' | 'overhead' | 'charge' | 'arc' | 'starfall' | 'blade';
