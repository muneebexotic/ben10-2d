/**
 * Chapter 9's numbers (Mount Vesper): the storm, the lamps, the lightning
 * pine, the generator and the chapter's enemies. Times ms, speeds px/s,
 * distances px unless a name says tiles.
 */

/** The storm: lightning that lights the whole world for a heartbeat (Reduce Flashing softens the flash, not the light). */
export const VESPER_STORM = {
  /** A bolt every this long outdoors (a random time in the range), and through the windows indoors. */
  everyMs: [5200, 8200] as const,
  indoorEveryMs: [8000, 12000] as const,
  /** How long the world stays lit after a strike, and how bright (indoors the windows let in less). */
  litMs: 520,
  indoorLight: 0.65,
  /** The thunder comes this long after the flash. */
  thunderMs: 420,
  /** The bolt shows in the sky this long. */
  boltShowMs: 220,
  /** The camera flash (through Accessibility). */
  flashMs: 140,
  flashAlpha: 0.35,
  rainAlpha: 0.55,
  /** The rain sheets fall and slide this fast (px per ms, screen space). */
  rainFall: 0.9,
  rainSlide: 0.22,
} as const;

/** The chapter's lamps: what lights them, how far their light reaches. */
export const VESPER_LAMPS = {
  /** A lit lamp lights this far (px), and a shade won't come closer than its burn radius. */
  radius: 76,
  burnRadius: 60,
  /** Hit box round a lamp (its switch or its glass). */
  hitW: 16,
  hitH: 40,
  /** Light colour and intensity on the lightmap. */
  color: 0xffd88a,
  intensity: 1,
  /** A lamp UMBRA snuffs (Max in the parlour) takes this long to go dark. */
  snuffMs: 900,
} as const;

/** How lit a spot is from each source (0..1, the biggest wins). */
export const VESPER_LIGHT = {
  /** Heatblast is a walking lamp: this far round him, and his fireballs light this far round them. */
  heatblastRadius: 72,
  fireballRadius: 34,
  /** Gwen's reveal makes shades solid inside her circle. */
  reveal: 1,
} as const;

/** The lightning pine: a crackle at its crown (the tell), then a bolt down the trunk. */
export const VESPER_PINE = {
  everyMs: [6500, 9000] as const,
  tellMs: 1000,
  boltMs: 260,
  /** The bolt's column round the trunk (px each side) and its damage. */
  halfWidth: 14,
  damage: 1,
} as const;

/** The generator under the hill: hits on its starter until it runs. */
export const VESPER_GENERATOR = {
  /** Pulls it takes (a smash counts as `smashPulls`; Upgrade's zap starts it at once). */
  pulls: 4,
  smashPulls: 2,
  /** A pull only counts once per swing. */
  pullGapMs: 280,
  hitW: 40,
  hitH: 40,
  /** The lamps come on up the line one after another, this far apart. */
  lampStepMs: 260,
} as const;

/** The flooded pool's water. */
export const VESPER_POOL = { fillSpeed: 30 } as const;

/** Shades: living shadows, only solid in light. */
export const SHADE = {
  hp: 26,
  body: { width: 16, height: 30 },
  /** Drifting toward Ben, and how close it gets before it rears up to claw. */
  driftSpeed: 54,
  litSpeed: 26,
  notice: 220,
  reach: 30,
  tellMs: 600,
  clawMs: 320,
  clawDamage: 1,
  /** The claw's box in front of it. */
  clawW: 30,
  clawH: 26,
  restMs: [900, 1500] as const,
  contactDamage: 1,
  /** Damage it takes lit (x1) and burning in a lamp's circle. */
  burnDps: 30,
  /** It hovers this high over the floor. */
  hover: 4,
  /** How long it flees from a lamp's circle it drifted into. */
  fleeMs: 700,
} as const;

/** Gloom crows: they perch, rear and dive along a line. */
export const CROW = {
  hp: 14,
  body: { width: 14, height: 12 },
  notice: 210,
  rearMs: 520,
  diveSpeed: 300,
  diveMs: 900,
  diveDamage: 1,
  climbSpeed: 120,
  restMs: [1300, 2200] as const,
  contactDamage: 1,
} as const;

/** Rockers: possessed rocking chairs that charge. */
export const ROCKER = {
  hp: 44,
  body: { width: 24, height: 22 },
  notice: 180,
  windupMs: 700,
  chargeSpeed: 210,
  chargeMs: 1300,
  dazedMs: 1400,
  /** Hit from behind while dazed or winding: double. */
  backMultiplier: 2,
  restMs: [1100, 1700] as const,
  contactDamage: 1,
  chargeDamage: 1,
} as const;

/** Orreries: possessed brass models of the planets that fling them. */
export const ORRERY = {
  hp: 36,
  body: { width: 24, height: 30 },
  notice: 250,
  spinMs: 800,
  /** The planet: thrown on an arc, bouncing. */
  planetSpeed: 220,
  planetGravity: 600,
  planetDamage: 1,
  planetLifeMs: 2400,
  restMs: [1400, 2100] as const,
  contactDamage: 1,
} as const;
