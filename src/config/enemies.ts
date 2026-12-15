export const DRONE_SHARED = {
  /** Drones sleep until the camera gets this close, and never fire from off-screen. */
  wakeDistance: 420,
  /** A hit something shrugs off (a shade in the dark) shows its word at most this often. */
  immunePopMs: 650,
  /** Grace period after a drone notices Ben before it may attack. */
  wakeDelayMs: [1100, 1700] as const,
  /** Drones never chase farther than this from where they spawned. */
  leash: 260,
  onScreenMargin: 10,
  contactDamage: 1,
  hitFlashMs: 80,
  hurtKnockback: 150,
  knockbackDecay: 6,
  /** Knocked-down drones fall like this, take extra damage and reboot after a short delay. */
  downedGravity: 900,
  downedMaxFall: 420,
  downedDamageMultiplier: 1.25,
  recoverDelayMs: 700,
  /** Ghostfreak's scream: a frightened enemy flees this fast and can't hurt anyone until it calms down. */
  fearFleeSpeed: 120,
  /** It needs a moment after calming down before it attacks again. */
  fearRecoverMs: 600,
} as const;

export const SCOUT = {
  hp: 2,
  moveSpeed: 72,
  hoverOffsetX: 112,
  hoverOffsetY: -70,
  aggroRange: 320,
  fireIntervalMs: [1700, 2500] as const,
  telegraphMs: 650,
  aimLockMs: 190,
  laserSpeed: 210,
  laserDamage: 1,
  recoil: 60,
  bobAmplitude: 4,
  bobSpeed: 3.2,
  hurtStunMs: 260,
  body: { width: 16, height: 12 },
} as const;

export const STRIKER = {
  hp: 3,
  patrolSpeed: 84,
  altitude: 118,
  triggerRange: 150,
  lockMs: 620,
  lockFreezeMs: 210,
  diveSpeed: 390,
  stuckMs: 900,
  riseSpeed: 120,
  cooldownMs: 1300,
  hurtStunMs: 200,
  body: { width: 16, height: 14 },
} as const;

export const GUNNER = {
  hp: 5,
  moveSpeed: 48,
  keepDistance: 150,
  hoverOffsetY: -72,
  aggroRange: 330,
  fireIntervalMs: [2300, 3000] as const,
  telegraphMs: 820,
  aimLockMs: 220,
  spreadDeg: 17,
  shots: 3,
  laserSpeed: 185,
  laserDamage: 1,
  recoil: 40,
  hurtStunMs: 160,
  body: { width: 22, height: 16 },
} as const;

/**
 * Armored Drone: a slow hovering tank. Everything except smash hits glances
 * off its plating; smash damage breaks the armour open, knocks it down and
 * leaves the core exposed to everything for a few seconds (swap and burst it).
 */
export const ARMORED = {
  hp: 16,
  body: { width: 26, height: 22 },
  moveSpeed: 40,
  /** Hovers low enough for punches to connect. */
  hoverOffsetY: -24,
  keepDistance: 96,
  aggroRange: 320,
  chipMultiplier: 0.15,
  armorHp: 6,
  exposedMs: 3600,
  exposedMultiplier: 1.4,
  /** Breaking the armour knocks it out of the air for this long. */
  breakStunMs: 1800,
  fireIntervalMs: [2400, 3200] as const,
  telegraphMs: 950,
  aimLockMs: 260,
  shellFlightMs: 950,
  shellGravity: 260,
  shellDamage: 2,
  shellRadius: 5,
  ramRange: 130,
  ramTelegraphMs: 720,
  /** It shakes in place while it revs up for the ram, from half of `px` to all of it as the rev builds. */
  ramRevShake: { px: 1.5, hz: 14 },
  ramSpeed: 300,
  ramMs: 620,
  ramDamage: 2,
  recoverMs: 650,
  /** "ARMOR!" pops at most this often when chip hits glance off. */
  tinkTextEveryMs: 1400,
} as const;

/**
 * Hornet: a tiny, twitchy interceptor. It kites Ben, sidesteps fireballs and
 * darts through him; XLR8's instant strikes and dash catch it best.
 */
export const HORNET = {
  hp: 3,
  body: { width: 14, height: 10 },
  /** Kites at this distance; faster than Heatblast and Four Arms, slower than XLR8 at full tilt. */
  keepDistance: 110,
  moveSpeed: 200,
  /** Closer than this and it bolts for open air. */
  fleeRange: 80,
  fleeDistance: 170,
  wobble: 24,
  /** The wing buzz while it kites: sways up to `x` px across and `y` px up and down (brainKit's `buzzSpeed`). */
  buzz: { x: 1.4, y: 0.8, hzX: 9, hzY: 11.5 },
  /** Hovers around head height, dipping into strike range. */
  hoverOffsetY: -26,
  aggroRange: 300,
  attackIntervalMs: [1250, 1900] as const,
  telegraphMs: 430,
  aimLockMs: 130,
  dashSpeed: 520,
  dashMs: 520,
  recoverMs: 480,
  dashDamage: 1,
  needles: { count: 3, spreadDeg: 11, speed: 270, damage: 1, radius: 2 },
  evade: { radius: 52, cooldownMs: 380, impulse: 280, textEveryMs: 1600 },
  hurtStunMs: 120,
} as const;

export const LASER = {
  lifetimeMs: 2600,
  radius: 3,
} as const;

/** Ambush waves (drones flying in from off screen when Ben passes a trigger). */
export const WAVES = {
  /** They need a moment to arrive before attacking; each one after the first waits a little longer. */
  firstAttackMs: 1300,
  staggerMs: 350,
} as const;
