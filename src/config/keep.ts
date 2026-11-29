/**
 * Chapter 10's numbers (Ravenspire Keep, the Iron Vigil's castle): stealth
 * (sight, suspicion, hiding, the alarm, takedowns), torches, and the knights.
 * Times ms, speeds px/s, distances px unless a name says tiles.
 */

/** How a guard sees: a cone of lantern light ahead of him. */
export const KEEP_SIGHT = {
  /** The cone's reach (px) and half-angle (radians). */
  range: 150,
  halfAngle: 0.42,
  /** Within this much of him he senses Ben behind him too (a footstep, a breath). */
  closeRange: 22,
  /** Seen at full exposure, the meter fills in this long at the cone's tip, and this long right up close. */
  fillFarMs: 1600,
  fillNearMs: 420,
  /** Leaving his sight, the meter drains at this rate (full to empty, ms). */
  drainMs: 2600,
  /** Half full: he stops and looks (HUH?). */
  suspicious: 0.5,
  /** In a torch's light Ben is seen faster; in shadow, slower. */
  torchlit: 1.5,
  shadow: 0.55,
  /** An arbalist on a wall walk sees down along his bolt line this far (px). */
  arbalistRange: 190,
  /** A seeker light (the vault's sweeping beams): its reach and half-angle; it fills fast and ignores hiding spots. */
  seeker: { range: 120, halfAngle: 0.16, fillMs: 380 },
} as const;

/**
 * How visible each form is (multiplies how fast a guard's meter fills). Human Ben is 1. Heatblast glows; Four Arms is
 * huge; Grey Matter is tiny; XLR8 at full speed is a blur; a rolling ball is loud.
 */
export const FORM_VISIBILITY: Readonly<Record<string, number>> = {
  ben: 1,
  heatblast: 2,
  fourarms: 1.5,
  xlr8: 1,
  wildmutt: 0.9,
  stinkfly: 1.1,
  upgrade: 0.8,
  diamondhead: 1.3,
  ghostfreak: 0.6,
  greymatter: 0.35,
  ripjaws: 1.2,
  ricochet: 1.3,
  bramble: 0.8,
};

/** Extra visibility rules beyond the form. */
export const VISIBILITY_RULES = {
  /** XLR8 moving faster than this is a blur: his visibility is this. */
  blurSpeed: 220,
  blur: 0.45,
  /** Rolling (Ricochet curled up) is loud. */
  rolling: 1.6,
} as const;

/** The alarm: what it does to a ward of the keep. */
export const KEEP_ALARM = {
  /** Reinforcements that march in from the far door (by difficulty: easy, normal, hard). */
  reinforcements: [1, 2, 3] as const,
  /** They arrive this long after the bell. */
  reinforceMs: 1400,
  /** The bell tolls this often while the alarm is on. */
  bellEveryMs: 1600,
  /** After the last alerted foe goes down, ALL CLEAR waits this long. */
  clearMs: 700,
  /** Everyone in the ward this close (px) hears the alarm and comes. */
  hearRange: 360,
  /** A fight this close to a guard who hasn't seen Ben (a hit landing) makes him suspicious. */
  noiseRange: 110,
  noise: 0.35,
} as const;

/**
 * Distractions: a shot, a seed bomb or a thrown thing landing makes a noise. A calm guard who hears it walks over to
 * look (WHAT WAS THAT?), his lantern turned away from wherever Ben really is.
 */
export const KEEP_DISTRACT = {
  /** A guard this close to where it landed (px across, and up or down) hears it. */
  range: 160,
  vertical: 72,
  /** It makes him this suspicious (a "?", never the "!"). */
  suspicion: 0.3,
  /** One noise per this long (a stream of shots doesn't yank him about). */
  cooldownMs: 900,
  /** The ring that shows how far it carried. */
  ringColor: 0xe8e0c0,
  ringMs: 420,
} as const;

/** A noise is heard this long after it's made (ms). */
export const KEEP_NOISE_MS = 600;

/** Max and Gwen's chatter on the radio as Ben sneaks: the first line this long into a calm stretch, then every so often. */
export const KEEP_RADIO = {
  firstMs: 9000,
  everyMs: [24000, 38000] as const,
  /** Not while a knight is this close (px). */
  quietRange: 200,
  lineMs: 3000,
} as const;

/** Silent takedowns. */
export const TAKEDOWN = {
  /** A hit counts as "from behind" when Ben is on the guard's back side by at least this much (px). */
  behind: 2,
  /** Up to this suspicion the guard still hasn't really seen Ben. */
  maxSuspicion: 0.5,
  hitStopMs: 110,
  /** The camera punches in a touch. */
  zoom: 0.04,
  zoomMs: 220,
  /** The score bonus for each. */
  score: 25,
} as const;

/** The takedown cam: three frames read off the screen round a takedown, played back in the pause menu. */
export const TAKEDOWN_CAM = {
  /** When each frame is taken after the takedown (real ms): the hit, a beat later, him lying there. */
  atMs: [0, 170, 560] as const,
  /**
   * The SNEAK frame: taken as Ben gets into takedown position (this close behind a guard who hasn't seen him, px
   * across and up or down), at most every `everyMs`, and again every `refreshMs` while he lurks there; used if the
   * takedown follows within `freshMs`.
   */
  pre: { range: 46, dy: 24, everyMs: 700, freshMs: 3000, refreshMs: 1500 },
  /** The window round the spot (game px, 16:9). */
  view: { w: 208, h: 117 },
  textureKey: 'takedown-cam',
} as const;

/** Hiding: hay carts, tapestries, barrels. */
export const KEEP_HIDE = {
  /** Standing still in one this long, Ben is hidden. */
  settleMs: 250,
  /** Moving faster than this, he isn't. */
  stillSpeed: 30,
  /** How see-through he's drawn while hidden. */
  alpha: 0.45,
} as const;

/** Torches on the walls: light (guards see Ben faster in it). Any hit snuffs one; a guard who notices relights it. */
export const KEEP_TORCH = {
  radius: 64,
  color: 0xffa84a,
  intensity: 0.95,
  hitW: 14,
  hitH: 26,
  /** A guard notices a dead torch within this far, walks over and relights it after this long there. */
  noticeRange: 140,
  relightMs: 1600,
  /** Heatblast's fire relights one. */
} as const;

/** The SHADOW RUN: the causeway to the Starglass with no alarm (its line under the run timer). */
export const SHADOW_RUN = {
  color: 0x9aff9a,
  doneColor: 0xffd84a,
  bannerMs: 2200,
} as const;

/** The UNSEEN bonus per ward crossed without an alarm (score). */
export const KEEP_UNSEEN = { score: 100 } as const;

/** Squires: the guards. Patrol with a lantern; a buckler blocks light hits from the front. */
export const SQUIRE = {
  hp: 16,
  body: { width: 16, height: 26 },
  walkSpeed: 34,
  chaseSpeed: 92,
  /** Patrol: walk this far each way from home (px), wait this long at each end. */
  patrol: 64,
  turnWaitMs: [900, 1700] as const,
  /** Investigating: walk to the spot, look about this long. */
  lookMs: 1600,
  /** The lunge: blade raised with a glint (the tell), then a thrust. */
  reach: 34,
  tellMs: 520,
  lungeMs: 260,
  lungeSpeed: 260,
  damage: 1,
  contactDamage: 1,
  restMs: [900, 1500] as const,
  /** The buckler: light hits from the front do this much (CLANK!). Heavy ones break his guard. */
  guard: 0.2,
  guardBreakMs: 1100,
} as const;

/** Shieldbearers: tower shields that stop everything from the front, shots included. */
export const SHIELDBEARER = {
  hp: 26,
  body: { width: 20, height: 30 },
  walkSpeed: 26,
  chaseSpeed: 58,
  patrol: 40,
  turnWaitMs: [1200, 2200] as const,
  lookMs: 1800,
  /** The charge: shield planted (the tell), then across the floor on a red lane. */
  tellMs: 700,
  chargeMs: 900,
  chargeSpeed: 230,
  chargeRange: 170,
  damage: 2,
  contactDamage: 1,
  restMs: [1400, 2200] as const,
  /** Hits from the front: nothing (CLANG!), heavy ones crack it; three cracks and it's gone. Snagged away: gone. */
  shieldHp: 3,
  /** Turns round to face Ben at this rate (he's slow). */
  turnMs: 520,
  /** A charge into a wall leaves him dazed. */
  dazedMs: 1200,
} as const;

/** Arbalists: crossbows on the wall walks. A red line where the bolt will fly, then the bolt. */
export const ARBALIST = {
  hp: 12,
  body: { width: 16, height: 26 },
  aimMs: 900,
  boltSpeed: 330,
  boltDamage: 1,
  reloadMs: [1600, 2400] as const,
  range: 220,
  contactDamage: 1,
} as const;

/** Sentinels: empty star-metal armour in alcoves. Dormant until an alarm (or a hit); then slow, heavy, a halberd sweep. */
export const SENTINEL = {
  hp: 30,
  body: { width: 20, height: 34 },
  walkSpeed: 34,
  reach: 46,
  tellMs: 760,
  sweepMs: 340,
  damage: 2,
  contactDamage: 1,
  restMs: [1300, 2000] as const,
  /** Waking takes this long (it shudders, its visor lights). */
  wakeMs: 900,
  /** Light hits do this much (it's star-metal); smashes and tech do full. */
  armour: 0.5,
} as const;
