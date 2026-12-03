/**
 * NIGHTFALL, Chapter 12's boss (an original design): the fleet's black flagship. One bar, three stages, each a
 * hidden checkpoint (`stages` on its spawn). Tells are the same length on every difficulty; rests and punish
 * windows follow it (`pace`).
 */
export const NIGHTFALL_BOSS = {
  name: 'NIGHTFALL',
  subtitle: 'THE FLEET\'S FLAGSHIP',
  maxHp: 240,
  /** Health ratio where stages 2 and 3 start. */
  stageAt: [1, 0.6, 0.25] as const,
  introMs: 1400,
  transitionMs: 2600,
  dyingMs: 3200,
  restMs: [900, 1400] as const,
  /** A hit on armour still shows (and does this much). */
  armour: 0.15,

  /**
   * 1. THE SIPHON: the core hangs over the hall's middle, its shutters shut; each siphon lens broken opens one
   * (the core takes `perShutter` more for each). Its clamp arms slam where Ben stands and stay planted for a
   * moment (their joints are weak points); its beam sweeps the floor at ankle height (jump it, or get behind
   * IRONCROWN's shield). Troopers drop in.
   */
  siphon: {
    coreY: 150,
    coreBox: { w: 56, h: 52 },
    perShutter: 0.3,
    lenses: [{ dx: -260, y: 120 }, { dx: 0, y: 230 }, { dx: 260, y: 120 }] as ReadonlyArray<{ dx: number; y: number }>,
    clamp: { tellMs: 900, slamMs: 160, plantedMs: 1500, zoneW: 56, damage: 2, joint: { w: 24, h: 24 }, jointMultiplier: 1, liftMs: 400, armOffset: 90 },
    sweep: { tellMs: 1000, ms: 1500, height: 14, damage: 2, lift: 10 },
    addsEvery: 9000,
    maxAdds: 2,
    moves: ['clamp', 'sweep', 'clamp', 'clamp', 'sweep'] as const,
  },

  /**
   * 2. THE FALL: torn loose, the hall falls away; the fight is on NIGHTFALL's back. Three engine hearts in its
   * plating vent (a red column, then a jet of flame) and stay open after (the weak point). Its hand SWATS across
   * the back at ankle height from one side (jump it). Fighters (seekers) strafe.
   */
  fall: {
    hearts: [-0.36, 0, 0.36] as readonly number[],
    heartBox: { w: 52, h: 26 },
    vent: { tellMs: 900, ms: 900, openMs: 2200, width: 40, height: 150, damage: 2 },
    swat: { tellMs: 1000, ms: 1100, height: 22, damage: 2, lift: 8 },
    heartMultiplier: 1.2,
    addsEvery: 7000,
    maxAdds: 2,
    moves: ['vent', 'swat', 'vent', 'vent', 'swat'] as const,
  },

  /**
   * 3. ZENITH: Ben lands as ZENITH, face to face with the colossus (the chest sits at a giant's reach: a NOVA
   * standing or a SUNFIST lands on it). CANNON (a red lane at ZENITH's chest height: jump it),
   * STOMP (a red zone, then a shockwave each way), SIPHON (a beam grabs him: mash to pull free; the chest opens
   * after), fighter swarms. The chest is the weak point while open.
   */
  zenith: {
    chest: { dx: 150, y: 80, w: 80, h: 70 },
    cannon: { tellMs: 1000, ms: 700, y: 70, height: 24, damage: 2 },
    stomp: { tellMs: 1000, zoneW: 120, damage: 3, waveH: 26, waveSpeed: 330, waveDamage: 2 },
    /**
     * The tether drags Ben toward the chest (`pull` px/s); its grab point (what he hits to tear free) rides just in
     * front of him, toward the chest, at ZENITH's chest height, so every punch on it lands.
     */
    siphon: { tellMs: 900, holdMs: 3600, mashes: 8, damage: 1, everyMs: 900, pull: 70, grab: { ahead: 30, atY: 52 } },
    openMs: 2600,
    chestMultiplier: 1,
    addsEvery: 8000,
    maxAdds: 3,
    moves: ['cannon', 'stomp', 'cannon', 'siphon', 'stomp', 'cannon'] as const,
  },

  /** The camera pulls back further each stage (scale of the HD arena zoom). */
  zoom: [1, 0.85, 0.7] as const,
  contactDamage: 1,
} as const;

export type NightfallMove = (typeof NIGHTFALL_BOSS.siphon.moves)[number] | (typeof NIGHTFALL_BOSS.fall.moves)[number] | (typeof NIGHTFALL_BOSS.zenith.moves)[number];
