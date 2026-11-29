/**
 * Chapter 10's story timing and staging (Ravenspire Keep). Times ms, speeds
 * px/s, positions tiles (they match `levels/chapter10.ts`).
 */
export const CH10_BEATS = {
  /** The cold open: THE JOB. The heist board, then the split. */
  job: {
    /** Each step of the plan lights up on the board this long. */
    stepMs: 1500,
    /** The boat with Max and Gwen pulls away this fast. */
    boatSpeed: 60,
  },
  /** The reliquary: Ben is caught in the cloister, the portcullises slam, three knights close in, the watch scans the seed. */
  reliquary: {
    /** From the trap springing to the knights stepping in. */
    trapMs: 900,
    /** The scan's beam, then the transformation. */
    scanMs: 1300,
    /** The search after the fight: a patrol walks the garden while Bramble stands rooted. */
    searchWalk: 30,
  },
  /** The vault: lifting the Starglass seals the vault and wakes the castle. */
  vault: {
    /** The bells toll this many times. */
    bells: 3,
    bellGapMs: 520,
    /** The vault's door slams this long after the grab, and the breach blows this long after. */
    sealMs: 500,
    breachMs: 1700,
  },
} as const;
