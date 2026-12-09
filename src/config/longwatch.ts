/**
 * LONGWATCH (Chapter 11's boss, an original character): the Lantern's brass
 * watchman, a lighthouse lamp for a head. One bar, three stages, each a hidden
 * checkpoint after the first.
 */

export type LongwatchMove = 'sweep' | 'slam' | 'stride' | 'lunge';

export const LONGWATCH = {
  name: 'LONGWATCH',
  subtitle: 'WATCHMAN OF THE LANTERN',
  maxHp: 170,
  /** Stage thresholds (share of health left): THE TURNING, LIGHTS OUT. */
  stageAt: [1, 0.6, 0.25] as readonly number[],
  /** The rig drawn this much bigger than its game size. */
  scale: 2.1,
  body: { width: 44, height: 120 },
  /** The lamp (his head): where it sits above his feet, its size. */
  lamp: { y: 132, width: 30, height: 30 },
  contactDamage: 1,
  /** His coat of plates turns most of a hit; the lamp takes them full, and more when it's overheated. */
  multiplier: { coat: 0.4, lamp: 1.3, overheated: 3, heavy: 0.8 },
  introMs: 1400,
  transitionMs: 2200,
  dyingMs: 2600,
  restMs: [900, 1400] as const,
  stride: { speed: 46, ms: 1300 },
  /** LAMP SWEEP: the lamp tips down (a red line along the floor, ankle height), then the beam sweeps across. */
  sweep: { tellMs: 1000, ms: 1100, height: 22, damage: 1, reach: 420 },
  /** KEY SLAM: the key rises (a red zone in front, red lines along the floor), then the slam and a shockwave. */
  slam: { tellMs: 950, ms: 420, zoneW: 90, damage: 2, waveReach: 220, waveH: 16, waveDamage: 1 },
  /** LUNGE (stages 2 and 3): a red lane across the floor, then he charges along it. */
  lunge: { tellMs: 900, speed: 340, ms: 1200, damage: 2 },
  /** After this many sweeps the lamp overheats: white-hot and open for a while. */
  overheatAfter: 3,
  overheatMs: 3200,
  /**
   * THE TURNING: the ring rolls under Ben, one way then the other, carrying him `drift` px/s while he stands on it
   * (on top of his own feet: against it he walks slower, with it faster), and tinkers drop in.
   */
  turning: { drift: 52, flipMs: 7000, addsEvery: 9000, maxAdds: 3 },
  /** The move lists per stage, in order (they loop). */
  moves: {
    watchman: ['sweep', 'stride', 'slam', 'sweep', 'slam', 'stride'] as readonly LongwatchMove[],
    turning: ['sweep', 'slam', 'lunge', 'sweep', 'stride', 'slam'] as readonly LongwatchMove[],
    lightsOut: ['lunge', 'sweep', 'slam', 'lunge', 'slam', 'sweep'] as readonly LongwatchMove[],
  },
} as const;
