/**
 * Chapter 12, Nightfall: the siege of the Lantern and the flagship NIGHTFALL
 * (original designs). The world's numbers, the fleet's machines, IRONCROWN at
 * Ben's side, the rally pulse and the story's clock. THE RUN and the boss have
 * their own blocks below.
 */

/** The world around the lane (scenes/level/nightfall/world/). */
export const NIGHTFALL_WORLD = {
  /** Inside the Lantern under siege: the star dims as the siphon drinks it (0: Chapter 11's light, 1: half dark). */
  dimming: 0.55,
  /** The fleet hanging in the hollow between the shell and the star: ships, their spread (tiles), their drift (tiles/s). */
  fleet: { ships: 90, spread: 420, drift: 1.4 },
  /** Boarding pods streaking down the curved sky (a streak every this many ms on average, its length in tiles). */
  pods: { everyMs: 1400, length: 22, speed: 90 },
  /** The flagship seen from the shell and the hangar: its size (tiles), where it hangs (tiles: x, height, depth). */
  ship: { length: 260, x: 330, y: 70, z: -340 },
  /** Inside NIGHTFALL: plate colours, the red seams, the stolen light through the spine's windows. */
  interior: { plate: 0x1c1a2c, plateLight: 0x3a3658, seam: 0xff3048, light: 0xffd88a, haze: 0x0c0a16, windowsEvery: 14 },
  /**
   * Palettes for the lane's plating (top, front, side) in the flagship. The front is what fills the screen under
   * Ben's feet: dark enough for the fleet's red to stand out, light enough to read as a floor (it was near black).
   */
  plating: { ship: { top: 0x7c76a4, front: 0x4a4470, side: 0x3a3458 } },
  /** The flagship's light from below (the hemisphere's ground colour). */
  shipGround: 0x3a3054,
  /** The eye's resting place in the siege, at the hangar, inside the flagship and in the boss's stages. */
  eyes: {
    siege: { dist: 30, lift: 3, side: 0 },
    hangar: { dist: 30, lift: 4, side: 0 },
    ship: { dist: 28, lift: 2, side: 0 },
    siphon: { dist: 40, lift: 3, side: 0 },
    fall: { dist: 52, lift: -4, side: 0 },
    zenith: { dist: 64, lift: -10, side: 0 },
  },
} as const;

/**
 * The rally pulse: Chapter 11's pulse turned round. The Lantern is on Ben's side now; every beat it lances the
 * fleet's machines in earshot (a stun), and the warning ring still fills round the dial.
 */
export const RALLY = {
  /** Time between pulses (ms) by stretch (tiles from). */
  every: [
    { from: 0, ms: 7200 },
    { from: 150, ms: 8200 },
    { from: 204, ms: 9000 },
  ] as ReadonlyArray<{ from: number; ms: number }>,
  warnMs: 1100,
  fadeMs: 700,
  /** How far it carries (px) and how long it stuns a machine (ms). */
  reachPx: 300,
  stunMs: 1600,
  /** A hit on a stunned machine does this much more. */
  stunnedMultiplier: 1.5,
  firstMs: 4200,
} as const;

/** The Thousand's hour (story seconds): it counts down to 00:00:01 and stops there (story time, never a fail timer). */
export const CH12_STORY = {
  hour: 3600,
  /** Story seconds per real second, by stretch (tiles from). */
  rate: [
    { from: 0, rate: 6 },
    { from: 150, rate: 8 },
    { from: 204, rate: 9 },
    { from: 330, rate: 4 },
  ] as ReadonlyArray<{ from: number; rate: number }>,
  /** Where a restart picks the hour up (tiles from, story seconds left). */
  at: [
    { from: 0, left: 3600 },
    { from: 60, left: 3000 },
    { from: 150, left: 2400 },
    { from: 204, left: 1500 },
    { from: 270, left: 900 },
    { from: 330, left: 420 },
  ] as ReadonlyArray<{ from: number; left: number }>,
  floor: 1,
  /** The cold open's pull-up from the Heart to the sky full of ships. */
  openEye: { dist: 90, lift: -30, side: 0 },
} as const;

/**
 * TROOPERS (the owner's robot): dark grey and indigo plate, a red visor slit, red chest vents, an arm cannon on the
 * right forearm with red lights, chunky feet. In squads: a red line from the cannon, then a three-shot burst; up close
 * a shoulder bash after a short red wedge.
 */
export const TROOPER = {
  hp: 28,
  body: { width: 18, height: 34 },
  speed: 52,
  notice: 300,
  /** It keeps about this far from Ben to shoot (px). */
  standOff: 150,
  aimMs: 820,
  burst: { shots: 3, gapMs: 150, speed: 330, damage: 1 },
  /** Where the cannon sits above the feet (px). */
  muzzleY: 20,
  bash: { reach: 34, tellMs: 520, ms: 300, speed: 240, damage: 1, push: 220 },
  restMs: [1300, 2000] as const,
  contactDamage: 1,
} as const;

/** SEEKERS: the fleet's little hovering wedges, in threes. A red ring where each shot will land, then the shot. */
export const SEEKER = {
  hp: 12,
  body: { width: 18, height: 12 },
  hoverY: 70,
  hoverX: 90,
  speed: 90,
  notice: 340,
  tellMs: 760,
  ringR: 14,
  shotSpeed: 300,
  damage: 1,
  restMs: [1500, 2400] as const,
  contactDamage: 1,
} as const;

/** BREACHERS: a boarding pod. A red circle where it will land, the pod slams down, then it opens on troopers. */
export const BREACHER = {
  hp: 40,
  body: { width: 28, height: 30 },
  /** The red circle on the floor before it lands (ms), and how high above it falls from (px). */
  tellMs: 1100,
  dropPx: 260,
  slamDamage: 2,
  slamHalf: 30,
  /** Shut, it opens after this long (ms) and lets out this many troopers. Smash it first and nothing comes out. */
  openMs: 2600,
  troopers: 2,
  contactDamage: 1,
} as const;

/** SIPHON LENSES: they drink the star's light (the room dims round them), then vent it in a red-swept beam. */
export const LENS = {
  hp: 34,
  body: { width: 24, height: 24 },
  drinkMs: 3200,
  ventTellMs: 950,
  sweepMs: 1200,
  reach: 240,
  beamHalf: 8,
  damage: 1,
  /** Hit while venting (its shutters open): this much more. */
  ventMultiplier: 2,
  contactDamage: 0,
} as const;

/** IRONCROWN at Ben's side (from THE HANGAR on): his blade, his shield, the vault and the TEAM-UP. */
export const ALLY = {
  /** His rig's scale beside Ben (the boss was 1.5); his feet box for the ground checks. */
  scale: 1.1,
  body: { w: 26, h: 56 },
  speed: 150,
  /** He keeps about this far behind Ben (px), and catches up past this. */
  followGap: 44,
  catchUp: 260,
  /** STAR-FORGED: his Starcleaver's swing (reach px, damage, cooldown ms); it takes on Ben's form's power. */
  swing: { reach: 40, damage: 4, cooldownMs: 1100, windMs: 260, knockback: 180, range: 90, alienPower: 1.5 },
  /** SHIELD WALL: a red line aimed at Ben within this range (px): he steps in front with his shield. */
  wall: { range: 160, holdMs: 900, cooldownMs: 2200, fresh: 260, step: 20, box: { w: 16, h: 52 } },
  /**
   * SHIELD VAULT: under a floor 5-11 rows up and up to 3 tiles ahead, he kneels `kneelBack` px short of its edge
   * with his shield up (its face this high, px); Ben dropping onto it is thrown up this fast (px/s, clearing an
   * 11-row ledge by about two tiles) and `push` px/s toward it. He gives up after `window` ms if the ledge is gone,
   * and offers again `every` ms later.
   */
  vault: { launch: 700, push: 90, kneelBack: 28, window: 420, every: 900, catch: { w: 30, h: 20 }, ahead: 3, rows: [5, 11] as const, shieldTop: 26 },
  /** TEAM-UP!: Ben and IRONCROWN both hit the same enemy within this window (ms): a big hit. */
  teamUp: { windowMs: 500, damage: 10, hitStopMs: 110 },
  /** Knocked down (never killed): back up after this long (ms). */
  downMs: 2200,
  /** Shots that hit him from behind before he goes down (from the front, his shield takes them). */
  hitsToDown: 3,
  /** Forcing a power door: how long it takes (ms). Ben guards him meanwhile. */
  forceMs: 5200,
  /** Sparks off the door while he forces it (chance per 60 Hz frame). */
  forceSparks: 0.065,
  /** He leaps over a gap or onto a ledge he can't walk up: the arc peaks this many tiles over the higher end; it takes no less than this long (ms). */
  hopApex: 1.5,
  hopMinMs: 380,
  /** Ledges he walks up (px); deeper drops and gaps he leaps. */
  stepUp: 10,
  dropDown: 40,
  gravity: 1150,
  /** The Starcleaver's star-light and the rally gold. */
  blade: 0x5ff0e0,
  gold: 0xffd27a,
} as const;

/**
 * Inside NIGHTFALL: where the bay's line plays (tiles past the ship's mouth), the first lens's warning (tiles
 * before it), how near a power door Ben comes before IRONCROWN starts on it (tiles), and the wave that comes for
 * his back (troopers and seekers, how far behind the door they come from in tiles, ms between them).
 */
export const CH12_SHIP = {
  bayLineAt: 3,
  lensLineAt: 14,
  doorReach: 8,
  wave: { troopers: 2, seekers: 1, behind: 22, gapMs: 900 },
} as const;

/** THE RUN without the 3D ride (no WebGL 2): the lines, then a fade across to the bay (ms). */
export const CH12_RUN_FADE = { outMs: 500, holdMs: 300, inMs: 500 } as const;

/**
 * ZENITH, lent for NIGHTFALL's last stage: the form's id, and how long Ben may stand human in that stage (his core
 * broke, he reverted) before the watch puts him back in it.
 */
export const CH12_ZENITH = { form: 'zenith', reforceMs: 1500 } as const;

/** The ending: once the hour stops, the star brightens back over `dawnMs` (the world's dim eases to `dimTo`). */
export const CH12_END = { dawnMs: 4000, dimTo: 0.15 } as const;

/** The chapter's achievements' thresholds. */
export const CH12_GOALS = {
  /** OATH KEPT (achievement id `tag-team`). */
  teamUps: 25,
  /** BLACKOUT: every shutter of the siphon core open. */
  shutters: 3,
} as const;
