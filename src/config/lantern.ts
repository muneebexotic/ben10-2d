/**
 * Chapter 11, the Lantern: the 3D world's numbers (tiles, colours, timings).
 * The machines, the pulse and the boss have their own blocks below.
 */

/** The world around the lane (scenes/level/lantern/world/). */
export const LANTERN_WORLD = {
  /** The terrain's blocks reach from just in front of the lane to this far behind it. */
  terrainFront: 0.45,
  terrainBack: 7,
  /** World units per texture repeat on the plating. */
  plateScale: 4,
  /** Outside: the shell's hull curves away under the dock into space. */
  hull: { radius: 520, color: 0x3a4a70, seam: 0x2a3554, glow: 0xffc86a },
  /** Inside: the hollow world's land curves up in front and overhead (a cylinder along the lane). */
  land: { radius: 420, centerZ: -150, drop: 34, base: 0x8a6a3e, plate: 0xc8975a, teal: 0x4ab8a8, lights: 0xffeab0, haze: 0xf8e2b8 },
  /** The captive star, ahead in the Heart. */
  star: { x: 340, radius: 16, core: 0xfff6dc, glow: 0xffd27a, halo: 150 },
  /** The orrery's rings round the star (radius, tilt in degrees, turn speed in degrees a second). */
  rings: [
    { radius: 42, tube: 1.4, tilt: 18, speed: 4 },
    { radius: 64, tube: 1.8, tilt: -26, speed: -2.6 },
    { radius: 92, tube: 2.2, tilt: 8, speed: 1.4 },
  ] as ReadonlyArray<{ radius: number; tube: number; tilt: number; speed: number }>,
  /** Gear towers standing on the land behind the lane. */
  towers: { count: 40, minH: 30, maxH: 110, spread: 600 },
  /** Pylons that hold the lane's gantry up over the hollow (every this many tiles, down to the land). */
  pylonEvery: 18,
  /** Fog (inside only): a warm haze toward the star. */
  fog: { near: 60, far: 760 },
  /** Space outside. */
  space: { color: 0x05060f, stars: 1400, nebula: 0x3a2a6a },
  /** Palettes for the plating (top, front, side) outside and inside. */
  plating: {
    shell: { top: 0xc4d2f4, front: 0x6c7cae, side: 0x52608e },
    inner: { top: 0xd8a868, front: 0xa8743a, side: 0x7a5228 },
    heart: { top: 0xe0b878, front: 0xb0844a, side: 0x845c30 },
  },
  /** The eye's resting place outside, inside, and in the Heart (tiles: dist, lift, side). */
  eyes: {
    shell: { dist: 30, lift: 4, side: 0 },
    inner: { dist: 30, lift: 3.5, side: 0 },
    heart: { dist: 34, lift: 2, side: 0 },
    /** The gate's reveal: pulled far back and low, so the frame looks up at the land curving into the sky. */
    reveal: { dist: 120, lift: -40, side: 8 },
  },
  /** How fast the eye eases to a new place (per second, exponential). */
  eyeEase: 1.6,
  /**
   * The skiff at its berth on the dock: its size, how far right of the dock's mark and behind the lane it stands
   * (tiles), its turn toward the
   * eye (radians: the nose comes round so the windscreen shows), its paint's brightness under the shell's light,
   * the ink line's width and the engines' idle glow (0-1).
   */
  skiff: { scale: 0.78, nudge: 1, back: 4.3, yaw: 0.2, tone: 0.85, outline: 0.07, idle: 0.3 },
} as const;

/** The watch's pulse (the chapter's mechanic): every beat it tells every machine in the Lantern where Ben is. */
export const LANTERN_PULSE = {
  /** Time between pulses at the start of the chapter, and the quickest it gets (THE HEART), ms. */
  everyMs: 6800,
  fastestMs: 3600,
  /** The rising whine and the ring filling round the dial before a pulse, ms. */
  warnMs: 1100,
  /** How long the red light takes to fade, ms. */
  fadeMs: 700,
  /** How far a pulse carries (px): machines this close turn toward where Ben stood. */
  heardPx: 360,
  /** How long a machine keeps heading for a pulse it heard, ms. */
  chaseMs: 5200,
  /** The first pulse waits this long after the dock (the story's line comes first), ms. */
  firstMs: 3800,
} as const;

/** Tinkers: spider-legged repair bots, in threes. They scuttle to the last pulse, crouch (red eye), then hop. */
export const TINKER = {
  hp: 10,
  body: { width: 16, height: 12 },
  speed: 70,
  /** Heading for a pulse: faster. */
  rushSpeed: 120,
  notice: 150,
  reach: 46,
  crouchMs: 520,
  hopSpeedX: 190,
  hopSpeedY: 260,
  hopMs: 520,
  restMs: [900, 1500] as const,
  contactDamage: 1,
} as const;

/** Lamplighters: a lamp on a pole. A red line where the beam will burn, then the beam. */
export const LAMPLIGHTER = {
  hp: 24,
  body: { width: 16, height: 40 },
  notice: 260,
  aimMs: 900,
  beamMs: 520,
  /** The beam's length (px) and how tall it hits. */
  beamLength: 300,
  beamHalf: 7,
  beamDamage: 1,
  /** Where the lamp sits above the feet (px). */
  lampY: 40,
  restMs: [1500, 2300] as const,
  contactDamage: 1,
} as const;

/** Bellows: swell (red arrows), then a gust that shoves Ben back. Heavy forms and a rooted Bramble don't budge. */
export const BELLOWS = {
  hp: 30,
  body: { width: 26, height: 22 },
  notice: 220,
  inhaleMs: 850,
  blowMs: 1300,
  /** The gust: how far it reaches (px), how tall, and how hard it pushes (px/s). */
  gustLength: 170,
  gustHeight: 40,
  gustPush: 210,
  /** Hit while inhaling: it takes this much more. */
  inhaleMultiplier: 1.6,
  restMs: [1400, 2100] as const,
  contactDamage: 1,
} as const;

/** Anvils: armored in front. The hammer rises, a red zone along the floor, the slam, a shockwave each way. */
export const ANVIL = {
  hp: 52,
  body: { width: 26, height: 30 },
  speed: 34,
  notice: 230,
  reach: 54,
  raiseMs: 1000,
  slamMs: 360,
  /** The slam's zone in front (px) and the shockwave's reach each way along the floor. */
  slamW: 50,
  waveReach: 96,
  waveH: 14,
  slamDamage: 2,
  waveDamage: 1,
  /** Hits on its armored front do this much (heavy hits break through). */
  frontMultiplier: 0.25,
  restMs: [1300, 1900] as const,
  contactDamage: 1,
} as const;

/** The story's numbers (scenes/level/lantern/). Countdown times are story seconds. */
export const CH11_STORY = {
  /** The countdown when the skiff lands (the watch then skips: time runs strange this near the star). */
  countdownArrive: 47 * 3600 + 12 * 60,
  countdownAfterSkip: 31 * 3600,
  /** Story seconds that pass per real second, by stretch (tiles from): the nearer the star, the faster. */
  countdownRate: [
    { from: 0, rate: 60 },
    { from: 96, rate: 150 },
    { from: 252, rate: 900 },
    { from: 320, rate: 40 },
  ] as ReadonlyArray<{ from: number; rate: number }>,
  /** Where a restart picks the countdown up (tiles from, story seconds). */
  countdownAt: [
    { from: 0, left: 31 * 3600 },
    { from: 70, left: 29 * 3600 },
    { from: 100, left: 26 * 3600 },
    { from: 158, left: 21 * 3600 },
    { from: 252, left: 9 * 3600 },
    { from: 320, left: 50 * 60 },
  ] as ReadonlyArray<{ from: number; left: number }>,
  /** It never reaches zero in play (story time, not a fail timer). */
  countdownFloor: 9 * 60 + 59,
  /** The pulse's beat by stretch (tiles from, ms between pulses). */
  pulseEvery: [
    { from: 0, ms: 6800 },
    { from: 96, ms: 5600 },
    { from: 252, ms: 3600 },
    { from: 320, ms: 4400 },
  ] as ReadonlyArray<{ from: number; ms: number }>,
  /** Forms too heavy for a bellows' gust (Bramble rooted is too: he's cloaked). */
  heavyForms: ['fourarms', 'diamondhead'] as readonly string[],
  /** ...and one of them standing in a gust says NOT BUDGING! this often (ms). */
  notBudgingEveryMs: 400,
  /** The gate's reveal: how long the camera holds pulled back (ms) before it eases home, and how far it zooms out. */
  revealMs: 4200,
  revealZoom: 1,
  /** THE LEAP: standing in the tube this long fires it (ms); the arc's peak above the higher end (tiles). */
  leapChargeMs: 450,
  leapApex: 13,
  /** Falling this far under the tube's floor (tiles) is a fall into the hollow: the catch-net puts Ben back. */
  leapCatchRows: 5,
  /** The eye while flying across. */
  leapEye: { dist: 95, lift: -6, side: -10 },
} as const;
