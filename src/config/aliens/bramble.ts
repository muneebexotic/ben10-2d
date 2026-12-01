import type { FormFeel } from '../../aliens/types';
import type { MotorStats } from '../../systems/PlatformerMotor';

/**
 * Bramble (Chapter 10, an original alien): a stocky plant creature of braided
 * bark and moss, a pinecone-plated head, long thorny vine arms and violet
 * seed-bomb berries on his back. A long-reach whip, lobbed seed bombs, a vine
 * that swings from grapple rings, and roots that turn him into a shrub.
 */
export const BRAMBLE_MOTOR: MotorStats = {
  // Springy on his root-toed feet: a touch slower than Ben, a good jump.
  runSpeed: 112,
  accelGround: 1100,
  decelGround: 1500,
  accelAir: 760,
  decelAir: 520,
  // Four rows onto a ledge (his Capabilities' jumpUp: 380 fell 4 px short).
  jumpVelocity: 394,
  coyoteMs: 95,
  jumpBufferMs: 130,
  jumpCutMultiplier: 0.5,
};

export const BRAMBLE_FEEL: FormFeel = {
  stepMs: 270,
  stepVolume: 0.45,
  jumpPitch: 0.85,
  knockbackScale: 0.6,
  stunScale: 0.7,
  gravityScale: 1,
  emissive: false,
};

export const BRAMBLE = {
  maxFormHealth: 6,
  /** J: THORN LASH, a long whip (hold for a chain); every third is a SNAG that yanks light foes in and tears shields away. */
  lash: {
    damage: 1.6,
    snagDamage: 2.4,
    chain: 3,
    intervalMs: 230,
    /** The whip's reach ahead of him (px) and its height. */
    reach: 46,
    height: 16,
    knockback: 120,
    /** The snag pulls what it hooks toward him (negative knockback) and stuns it briefly. */
    snagPull: -220,
    snagStunMs: 350,
    hitStopMs: 35,
    snagHitStopMs: 70,
    animMs: 190,
    snagAnimMs: 260,
    snagRecover: 1.5,
    /** Up held: the lash cracks overhead instead (an arc up and ahead). */
    upReach: 36,
    upHeight: 34,
  },
  /** K: SEED BOMB, a berry lobbed in an arc that sticks and bursts into thorns. */
  seed: {
    speed: 250,
    /** Launch angle above the horizon (Up held: steeper). */
    angle: 0.62,
    upAngle: 1.12,
    gravity: 620,
    lifeMs: 2600,
    radius: 4,
    cooldownMs: 520,
    /** At most this many seeds in flight or stuck at once. */
    maxLive: 3,
    fuseMs: 520,
    burstRadius: 30,
    damage: 3,
    knockback: 200,
    /** ROOTED: caught in the thorns this long. */
    stunMs: 650,
    color: 0xb06aff,
  },
  /** Jump in mid-air: VINE SWING from the nearest grapple ring in reach. */
  swing: {
    reach: 120,
    /** The ring must be at least this far above his hand (px). */
    minAbove: 8,
    /** ...and no more than this far behind him. */
    behind: 24,
    /** His hand, above his feet (where the vine leaves from). */
    handY: 22,
    /** Pendulum gravity (px/s^2) and how hard left/right pumps the swing (px/s^2 along it). */
    gravity: 900,
    pump: 520,
    /** Tangential speed cap (px/s). */
    maxSpeed: 340,
    /** The rope pulls in to at most this long and at least this short. */
    maxLength: 104,
    minLength: 40,
    /** Up/Down climbs or lowers the vine (px/s). */
    climb: 70,
    /** Letting go: his speed along the swing times this, plus a hop. */
    fling: 1.12,
    flingHop: 150,
    /** He lets go on his own after this long (no hanging forever). */
    maxMs: 6000,
    /** Jump pressed again within this long after catching does nothing (no instant drop by a double tap). */
    graceMs: 140,
    /** The vine's colour. */
    color: 0x4a8a32,
  },
  /** Down, standing still: ROOT, a shrub nothing sees. Attacking out of it is an AMBUSH. */
  root: {
    /** Down held this long, standing still, before he roots (no rooting by brushing Down mid-run). */
    holdMs: 220,
    /** The ambush lash hits this much harder. */
    ambushMultiplier: 3,
    /** Leaving the shrub by moving takes this long (he pulls his roots up). */
    unrootMs: 160,
  },
  /** Swap-in: brambles burst out of the floor round him. */
  swapIn: { radius: 56, damage: 2, knockback: 160, stunMs: 700 },
  /** A soft green glow round him (moss and the Omnitrix). */
  light: { radius: 40, color: 0x8ae86a, intensity: 0.35 },
} as const;
