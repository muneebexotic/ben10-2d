import type { FormFeel } from '../../aliens/types';
import type { MotorStats } from '../../systems/PlatformerMotor';

/**
 * ZENITH (Chapter 12's last stage, an original alien): the giants who built the Lantern's shell, kept by the
 * Thousand. Big and heavy: slow on the ground, a high, floaty jump (it has to clear a cannon lane at its chest).
 */
export const ZENITH_MOTOR: MotorStats = {
  runSpeed: 104,
  accelGround: 900,
  decelGround: 1400,
  accelAir: 620,
  decelAir: 420,
  jumpVelocity: 470,
  coyoteMs: 110,
  jumpBufferMs: 140,
  jumpCutMultiplier: 0.55,
};

export const ZENITH_FEEL: FormFeel = {
  stepMs: 360,
  stepVolume: 0.7,
  jumpPitch: 0.6,
  knockbackScale: 0.3,
  stunScale: 0.4,
  gravityScale: 0.92,
  emissive: true,
};

export const ZENITH = {
  maxFormHealth: 14,
  /** Drawn half again as big as its sheet: a giant beside Ben (and IRONCROWN). Heights below are for this size. */
  scale: 1.5,
  /** Its body (px). */
  body: { width: 36, height: 84 },
  /**
   * J: SUNFIST, a three-punch combo (hold J to keep it going): a jab, a cross, then a lunging haymaker that shoves
   * and breaks what a smash breaks. The combo resets if J rests longer than `comboMs`.
   */
  sunfist: {
    damage: [2.4, 2.4, 4.2] as const,
    knockback: [120, 120, 300] as const,
    hitStopMs: [35, 35, 90] as const,
    /** Pitch of each punch's sound. */
    pitch: [1, 1.1, 0.8] as const,
    /** The fist's box ahead of the chest (px) and its height; the third reaches further. */
    reach: 52,
    lastReach: 66,
    height: 44,
    /** How high above the feet the box's middle sits. */
    atY: 52,
    intervalMs: 260,
    comboMs: 520,
    animMs: 200,
    /** The haymaker's lunge (px/s). */
    lunge: 150,
  },
  /** K tapped: ORBIT, a ring of light flung off its halo. It flies out, turns, and hits again on the way back. */
  orbit: { speed: 380, outMs: 420, lifeMs: 900, damage: 2.2, radius: 10, knockback: 140, cooldownMs: 900, animMs: 220, atY: 70 },
  /**
   * K held: NOVA. Past `minMs` the core charges (full at `chargeMs`); releasing fires a beam out of the chest
   * (`length` px, stopped by walls). Damage runs from `minDamage` to `damage` with the charge.
   */
  nova: {
    minMs: 260,
    chargeMs: 1100,
    length: 420,
    height: 30,
    atY: 46,
    damage: 9,
    minDamage: 3,
    knockback: 320,
    hitStopMs: 120,
    beamMs: 320,
    animMs: 300,
    /** Charging slows it to this. */
    chargeSpeed: 0.35,
    humEveryMs: 180,
    /** Walls checked along the beam every this many px. */
    step: 8,
  },
  /** Swapping in: the core flares, a ring of light bursts round it. */
  swapIn: { radius: 64, damage: 3, knockback: 220 },
  /** Its own light: the core and the halo. */
  light: { radius: 90, color: 0xffd27a, intensity: 0.8, haloY: 84 },
  /** A landing this hard (0..1 of max fall) thuds. */
  heavyLanding: 0.55,
} as const;
