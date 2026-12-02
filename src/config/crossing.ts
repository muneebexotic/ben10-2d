/**
 * THE CROSSING (Chapter 11's opening ride): the Vigil's skiff from Ravenspire
 * to the Lantern, seen from behind. Distances are world units (the skiff is
 * about 12 long); the skiff steers inside a box ahead of the camera.
 */
export const CROSSING = {
  /** Forward speed (units a second) and the course's length: about a minute. */
  speed: 44,
  length: 2650,
  /** Where each stretch starts (units): the sky over the sea, the debris, the Lantern's guns, the gate. */
  stretches: { sky: 0, debris: 640, guns: 1680, gate: 2420 },
  /** The box the skiff steers in (half-width, half-height) and how fast it answers the stick. */
  box: { x: 7, y: 4 },
  steer: 9,
  steerEase: 7,
  /** Rocks: a wave every this many units, each leaving a clear gap at least this wide. */
  rockEvery: 46,
  rockGap: 4.4,
  rockRadius: [1.2, 2.6] as const,
  /** Rings to fly through (score, a little health back every few). */
  ringEvery: 120,
  ringRadius: 2.4,
  /** Wardens: guard drones over the Lantern; each marks where its shot will land (a red ring), then fires. */
  wardenEvery: 110,
  tellMs: 950,
  shotRadius: 1.8,
  wardenHp: 2,
  /** Ben's ride attack: a bolt ahead (reach in units, how wide it catches, cooldown ms). */
  bolt: { reach: 70, width: 2.2, everyMs: 260 },
  /** The ride special: a burst of guard that plows through anything for a moment (ms), then a wait. */
  guard: { ms: 1100, everyMs: 4500 },
  /** After a hit: no more hits for this long (ms). */
  hurtMs: 1300,
  damage: 1,
  /** Rings that give back a heart. */
  ringsPerHeal: 5,
  /**
   * The skiff seen from behind: its size (its wings just clear a ring, and the hull and pods stay near the hit
   * circle), its paint's brightness under the dawn light, the ink line's width, and when its legs fold away during
   * the lift-off (from and to, as parts of the lift).
   */
  skiff: { scale: 0.4, tone: 0.6, outline: 0.09, gearUp: [0.1, 0.55] as const },
} as const;
