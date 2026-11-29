/**
 * Chapter 9's story timing and staging (Mount Vesper). Times ms, speeds px/s,
 * positions tiles (they match `levels/chapter9.ts`).
 */
export const CH9_BEATS = {
  /** Gwen keeps up with Ben at this pace (her drawn run stays planted: config/cartoon/gait.ts). */
  gwenFollow: 120,
  /** The cold open: the family walks up the road, the lines play, the watch spins up, the bolt hits it. */
  road: {
    walkMs: 2600,
    /** The dial spinning on its own before the bolt. */
    spinMs: 1600,
    /** From the bolt to UMBRA standing at full height. */
    tearMs: 1500,
    /** UMBRA's scale (his rig is drawn about Ben's size at 1). */
    umbraScale: 1.6,
    /** How fast he drifts off up the hill, and how high over it. */
    flySpeed: 170,
    flyRise: 60,
    /** The observatory's windows go dark one by one after he's gone. */
    darkMs: 900,
  },
  /**
   * GRANDPA?: Max possessed in the parlour. He floats furniture up and throws it at Ben (a red arc first), lunges
   * (arms out, a red lane), and now and then snuffs a lit lamp (it flickers red first). Every lamp lit loosens
   * UMBRA's grip (he staggers); all three and UMBRA is burned out of him.
   */
  parlour: {
    /** Max's walk while possessed, and his lunge. */
    walkSpeed: 34,
    lungeSpeed: 220,
    lungeTellMs: 700,
    lungeMs: 520,
    lungeDamage: 1,
    /** A thrown piece of furniture: the tell (it floats up), its speed and arc. */
    throwTellMs: 800,
    throwSpeed: 200,
    throwGravity: 520,
    throwDamage: 1,
    /** Between his moves (scaled by the difficulty's pace). */
    restMs: [900, 1500] as const,
    /** He snuffs a lit lamp this often (while at least one is lit and not all three). */
    snuffEveryMs: [6500, 9000] as const,
    snuffTellMs: 1100,
    /** A lamp lit: he staggers this long. */
    staggerMs: 1100,
    /** Gwen's reveal pins the shadow on him this long. */
    pinMs: 1400,
    /** Ben's hits do nothing to him (NOT GRANDPA!), shown at most this often. */
    notGrandpaMs: 900,
    /** Out of him: UMBRA's shadow tears free and sinks through the floor. */
    exorciseMs: 1800,
  },
  /** Max on the radio once the generator runs. */
  power: { lineDelayMs: 900 },
} as const;
