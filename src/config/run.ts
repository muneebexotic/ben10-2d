import type { RideRules } from '../scenes/level/lantern/crossing/rules';

/**
 * THE RUN (Chapter 12): a Lantern dropship out of the hangar, across the void
 * and into NIGHTFALL's bay, seen from behind. The same ride rules as THE
 * CROSSING (crossing/rules.ts), its own numbers: faster and shorter, hull
 * fragments for rocks, the fleet's fighters for wardens, and one gold ring
 * (the prize) high in a corner of the swarm that pays the hidden card.
 * Distances are world units (the dropship is about 5 long).
 */
export const THE_RUN = {
  speed: 54,
  length: 2350,
  /** The hangar's mouth, then the wreck field, the fighter swarm, the flagship's bay. */
  stretches: { debris: 300, guns: 1150, gate: 2080 },
  box: { x: 7, y: 4 },
  steer: 9.5,
  steerEase: 7,
  /** Hull fragments: a wave every this many units, each with a clear gap at least this wide. */
  rockEvery: 40,
  rockGap: 4.6,
  rockRadius: [1.3, 2.8] as const,
  ringEvery: 110,
  ringRadius: 2.4,
  /** Fighters: each marks where its shot lands (a red ring), a tell ahead. Quicker than THE CROSSING's wardens. */
  wardenEvery: 90,
  tellMs: 880,
  shotRadius: 1.8,
  wardenHp: 2,
  bolt: { reach: 70, width: 2.2, everyMs: 260 },
  guard: { ms: 1100, everyMs: 4500 },
  hurtMs: 1300,
  damage: 1,
  ringsPerHeal: 5,
  /** The gold ring: deep in the swarm, high in the left corner (x and y as parts of the box). */
  prize: { z: 1720, x: -0.92, y: 0.88 },
} as const satisfies RideRules;

/** How THE RUN looks: the take-off, the dropship, the siphon stream, the flagship ahead. */
export const THE_RUN_VIEW = {
  /** The take-off (ms): the dropship drops out of the hangar's mouth before the stick takes over (at `steerAt` of it). */
  launchMs: 2200,
  steerAt: 0.6,
  /** The dropship's size, the brightness of its paint, the ink line. */
  dropship: { scale: 0.85, tone: 0.75 },
  /** The flagship: its length, how far ahead it starts and where it ends (units ahead of the ship at the gate). */
  flagship: { length: 900, startAhead: 2600, endAhead: 260, rise: 90 },
  /**
   * The stolen light streaming from the flagship's bow back to the Lantern behind: the ship hangs this far off the
   * lane (right, up) so its stream runs beside it, never round it, and the beam's girth (a part of the model's).
   */
  stream: { x: 40, y: 22, width: 0.25 },
  /** How far ahead the course is drawn (units). */
  drawAhead: 1100,
  /** The prize's look: gold, and its slow turn. */
  prize: { color: 0xffd27a, spin: 0.004 },
  /** The ending: the bay's doors fill the view, then a flash to the deck (ms). */
  dockMs: 600,
} as const;
