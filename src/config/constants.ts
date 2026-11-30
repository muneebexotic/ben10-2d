/**
 * The base frame every screen is laid out on. The scale mode (EXPAND) keeps
 * the height and widens the view on wide phones (up to GAME_MAX_WIDTH, about
 * 2.4:1) so they show more level instead of side bars.
 */
export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;
export const GAME_MAX_WIDTH = 864;
export const TILE = 16;

/** World physics. */
export const PHYSICS = {
  gravity: 1150,
  maxFrameMs: 34,
  worldBottomPadding: 240,
  /**
   * Arcade picks which side of a static body Ben is on from where a step leaves
   * him, so a step that sinks him past its middle pops him out of the far side.
   * Ben never moves more than this in one physics step (px); faster moves on a
   * long frame are split. Keep it under half of (thinnest wall + Ben's width).
   */
  maxStepX: 12,
  maxStepY: 15,
  maxSubsteps: 4,
  /** Invisible laser-wall bodies are this thick (px), grown away from the side Ben is kept on. */
  barrierWidth: 32,
} as const;

/** Draw order. Anything above `lightmap` is emissive (ignores darkness). */
export const DEPTH = {
  sky: -100,
  stars: -95,
  moon: -94,
  mountains: -90,
  pinesFar: -85,
  fog: -82,
  pinesMid: -80,
  decorBack: -10,
  water: -5,
  terrain: 0,
  decor: 5,
  props: 10,
  pickups: 15,
  enemies: 20,
  boss: 22,
  player: 30,
  foreground: 35,
  lightmap: 50,
  emissive: 60,
  projectiles: 62,
  fx: 64,
  fxTop: 70,
  worldUi: 80,
  /** Ben's quips: in front of other world labels (the dummy's DPS, damage pops) so a joke never reads through them. */
  speech: 81,
} as const;

export const CAMERA = {
  lerpX: 0.14,
  lerpY: 0.1,
  deadzoneWidth: 48,
  deadzoneHeight: 56,
  lookAhead: 42,
  lookAheadLerp: 0.04,
  verticalOffset: 62,
  /** Boss arena framing: camera centre this far above the floor. Touch frames higher to keep the floor clear of thumbs. */
  arenaLockAbove: 112,
  arenaLockAboveTouch: 84,
  transformZoom: 1.32,
  transformZoomMs: 520,
} as const;

export const LIGHTING = {
  /** Lightmap is rendered at 1/scale resolution and stretched; lights are soft so this is invisible. */
  scale: 2,
  margin: 96,
  ambientForest: 0x707ab4,
  ambientCamp: 0x7c86bc,
  ambientRavine: 0x6882b6,
  ambientCrash: 0x86668e,
  ambientAlarm: 0x8a3444,
  /** Omnitrix Training: a bright, cool simulation. */
  ambientSim: 0xa8bcb8,
  /** Road Trip: golden hour, dusk over the river, night on the highway, the truck stop's neon. */
  ambientSunset: 0xffdcc0,
  ambientDusk: 0xc49ab4,
  ambientNight: 0x7078b0,
  ambientNeon: 0x8a6c9e,
  /** Dr. Animo: the street at night, the museum's moonlit halls, the dark galleries, the blackout, the glass atrium, the lab. */
  ambientStreet: 0x6c76ac,
  ambientMuseum: 0x8c88ac,
  ambientGallery: 0x76708e,
  ambientBlackout: 0x1a1828,
  ambientAtrium: 0x8a9cc4,
  ambientLab: 0x5e8076,
  // Kevin 11: dusk downtown, the arcade's neon, the laser tag dark, the subway and its tunnels, the substation.
  ambientDowntown: 0xb48aa8,
  ambientArcade: 0x8a78b4,
  ambientLair: 0x4a3c7a,
  ambientSubway: 0x8a92a0,
  ambientTunnel: 0x3e4658,
  ambientSubstation: 0x5a6078,
  // Silver Spur under a full moon, and the Diamond Deep under it.
  ambientGhostTown: 0x7c84c4,
  ambientSaloon: 0x8a7468,
  ambientJail: 0x4c4a64,
  ambientHotel: 0x4a3e5c,
  ambientMineHead: 0x6a6c9c,
  ambientMine: 0x3a3442,
  ambientCavern: 0x4a6a96,
  ambientShaft: 0x30303e,
  // Karachi: a warm seafront night, the palace's lamplit halls, the moonlit library, cellars, the tunnel, the clockwork, the open tower top.
  ambientSeafront: 0x8a7ab8,
  ambientPalace: 0x8a6a8a,
  ambientLibrary: 0x5a6290,
  ambientCellar: 0x3a3048,
  ambientOldTunnel: 0x343040,
  ambientClockwork: 0x5a4a50,
  ambientTowerTop: 0x7a76b4,
  // The Plumber base (Chapter 7, HD): the harbour at night, the dark descent, the base's halls by section, the red blackout, the open sea, the moon pool.
  ambientJetty: 0x7a76b4,
  ambientDescent: 0x5a78b0,
  ambientDocking: 0x9aa8c8,
  ambientFlooded: 0x6a86a8,
  ambientReactor: 0x8a90b8,
  ambientBlackout7: 0x6a3a4a,
  ambientOpenSea: 0x7aa0c8,
  ambientPumpHall: 0x8a9ab8,
  ambientContainment: 0x7a86a8,
  ambientMoonPool: 0x5a7298,
  // Chapter 8: night on the boardwalk under coloured bulbs, the funhouse, the mirror maze, backstage, the big top.
  ambientBoardwalk: 0x8e8ab8,
  ambientMidway: 0x9a8ab0,
  ambientFunhouse: 0x9a7aa8,
  ambientMirrors: 0x8a98c0,
  ambientBackstage: 0x6e6c98,
  ambientBigTop: 0xa8907e,
  // Chapter 9: a storm on Mount Vesper an hour before dawn (dark: light is the chapter's weapon), the caretaker's house,
  // its parlour, the root cellar, the cave under the hill, the observatory's hall and its dome.
  ambientCoastRoad: 0x767ca8,
  ambientHillPath: 0x6c74a0,
  ambientHouse: 0x766a8e,
  ambientParlour: 0x7a6e8a,
  ambientRootCellar: 0x625e7e,
  ambientCave: 0x56607e,
  ambientObservatory: 0x747aa0,
  ambientDome: 0x6e74a0,
  // Chapter 10: moonlight over Ravenspire Keep (dark enough that torchlight matters), its halls, the wreck's teal glow, the forge.
  ambientCliff: 0x7880b0,
  ambientCauseway: 0x6a78a8,
  ambientBailey: 0x6c74a2,
  ambientCloister: 0x6a7ca0,
  ambientHall: 0x6e6888,
  ambientVault: 0x4e7488,
  ambientSpine: 0x56708a,
  ambientForge: 0x8a6a6a,
  // Chapter 11, the Lantern: cold starlight on the shell's outside; inside, the captive star's warm light everywhere.
  ambientShell: 0x8a94c4,
  ambientInner: 0xeadcc4,
  ambientVoid: 0xe0d4bc,
  ambientHeart: 0xf2e2c2,
  ambientRing: 0xe4d2b2,
  ambientBlendMs: 900,
} as const;

export const FX = {
  hitStopLightMs: 45,
  hitStopHeavyMs: 90,
  hitStopKillMs: 70,
  shakeLight: 0.004,
  shakeMedium: 0.008,
  shakeHeavy: 0.016,
  squashLand: { x: 1.3, y: 0.72 },
  stretchJump: { x: 0.74, y: 1.28 },
  squashRecover: 14,
  /** Ground cracks (Four Arms): how many can exist and how long they stay. */
  maxCracks: 10,
  crackLingerMs: 2200,
} as const;

export const COMBO = {
  windowMs: 2200,
  showAt: 3,
  /**
   * Tag team: each new form that joins a live combo refunds this much alien
   * time (half a swap's cost), so swapping mid-combo is rewarded, not taxed.
   */
  tagRefundMs: 1500,
} as const;
