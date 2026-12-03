/** Level data is authored in tile units. (0,0) is the top-left tile. */

export type SolidMaterial = 'ground' | 'rock';

export interface SolidRect {
  material: SolidMaterial;
  x: number;
  /** First solid row (the walkable surface). */
  top: number;
  w: number;
  /** Rows of solid material. Defaults to filling to the bottom of the level. */
  h?: number;
}

/** Carves empty space out of solids (tunnels, alcoves). Applied after solids. */
export interface CarveRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlatformSpan {
  x: number;
  y: number;
  w: number;
}

/**
 * Water, Dr. Animo's glowing mutagen (both runnable by XLR8), a tar pit (too
 * sticky to run on), or a subway track bed with a live third rail (a pit of
 * sparks nobody runs across).
 */
export type LiquidKind = 'water' | 'mutagen' | 'tar' | 'rail';

export interface WaterSpan {
  x: number;
  w: number;
  surface: number;
  depth: number;
  kind?: LiquidKind;
}

/** Flying enemies (Vilgax's drones, Dr. Animo's mutant bats, Kevin's sparks, Sixsix's trackers): they use the Drone body. */
export type DroneKind = 'scout' | 'striker' | 'gunner' | 'armored' | 'hornet' | 'bat' | 'spark' | 'tracker';
/** Dr. Animo's ground mutants: they walk, climb and leap. */
export type MutantKind = 'rat' | 'roach' | 'lurker' | 'brute';
/** Machines that walk or roll (Chapter 4): the arcade's animatronic mascots and the subway's track-bots (Kevin overcharges some: voltbots). */
export type RobotKind = 'mascot' | 'trackbot' | 'voltbot';
/** The bounty hunters' ground gear (Chapter 5): Kraab's crab-bots and Tetrax's crystal sentries. */
export type GearKind = 'crabbot' | 'sentry';
/**
 * Hex and Charmcaster's magic (Chapter 6): Charmcaster's rolling rocklings and stone golems,
 * the palace's enchanted armor, Hex's illusions (ground), stone gargoyles and bewitched kites (flying).
 */
export type MagicKind = 'rockling' | 'golem' | 'armor' | 'illusion' | 'gargoyle' | 'kite';
export type EnemyKind = DroneKind | MutantKind | RobotKind | GearKind | MagicKind | DeepKind | CircusKind | VesperKind | KeepKind | LanternKind | FleetKind;
export type Density = 'sparse' | 'normal' | 'frequent';
export type FormFilter = 'any' | 'human' | 'alien';

export type EntitySpawn =
  | { type: 'drone'; kind: DroneKind; x: number; y: number }
  /** A ground mutant standing on row `y` (`ceiling`: a roach clinging to the ceiling above it). */
  | { type: 'mutant'; kind: MutantKind; x: number; y: number; ceiling?: boolean }
  /** A walking or rolling machine standing on row `y`. */
  | { type: 'robot'; kind: RobotKind; x: number; y: number }
  /** A hunter's crab-bot or crystal sentry standing on row `y`. */
  | { type: 'gear'; kind: GearKind; x: number; y: number }
  /** Chapter 6's magic: ground ones stand on row `y`, gargoyles perch on it, kites hover in it. */
  | { type: 'magic'; kind: MagicKind; x: number; y: number }
  | { type: 'barricade'; id: string; x: number; y: number; w: number; h: number }
  /**
   * `label` names the speedrun split. A `hidden` checkpoint has no post: a set
   * piece reaches it (mid-chase), and a restart there hands back to that set piece.
   */
  | { type: 'checkpoint'; id: string; x: number; y: number; density: Density; label: string; hidden?: boolean }
  /** A health pickup: a Mr. Smoothy cup, or (Karachi) a cup of chai or a glass of fresh juice from a street stall. */
  | { type: 'smoothy'; x: number; y: number; look?: 'chai' | 'juice' }
  /**
   * `requires` hides the card until that alien is on the dial (a reason to replay chapters).
   * `reward`: it only appears when a set piece pays it out (the SUMO SLAMMERS high score).
   */
  | { type: 'card'; id: string; x: number; y: number; requires?: string; reward?: string }
  /** One tile wide, `h` tall, starting at row `y`. Only a smash hit (Four Arms) breaks it. `rebuildMs` (Training) makes it reform. */
  /** `opened`: what breaking it announces, when it isn't a secret vault (a lock on the way, say). */
  | { type: 'crackedWall'; id: string; x: number; y: number; h: number; requires: string; rebuildMs?: number; opened?: { title: string; subtitle: string; line: string } }
  /** A boulder strong aliens can lift and throw. `y` is the surface it rests on. */
  | { type: 'boulder'; x: number; y: number }
  /** Training dummy: takes any hit, shows damage numbers, never breaks. */
  | { type: 'dummy'; x: number; y: number }
  | { type: 'jammer'; x: number; y: number; fieldFrom: number; gateX: number; gateTop: number }
  | { type: 'pod'; x: number; y: number }
  /**
   * `floor`: the arena's floor row (default 24). `kind` picks the boss. `stages`: hidden checkpoints
   * the boss reaches at each later stage; a retry from one starts the fight there.
   */
  | { type: 'boss'; x: number; y: number; arenaFrom: number; arenaTo: number; triggerX: number; kind?: BossKind; floor?: number; stages?: string[] }
  /** Drones that fly in from off-screen once Ben passes `triggerX` (each spawn's x is where it heads). */
  | { type: 'wave'; id: string; triggerX: number; from: 'left' | 'right' | 'above'; spawns: Array<{ kind: EnemyKind; x: number; y: number }> }
  /**
   * A secret passage that looks like the wall around it: solid until a form
   * that senses (Wildmutt) comes close, then it shows its outline and opens.
   */
  | { type: 'hiddenDoor'; id: string; x: number; y: number; w: number; h: number }
  /** A skylight pane: only a heavy enough smash (a high meteor drop) breaks it. */
  | { type: 'glassFloor'; id: string; x: number; y: number; w: number }
  /** Mutant vines: like a barricade, only fire gets through. */
  | { type: 'vines'; id: string; x: number; y: number; w: number; h: number }
  /**
   * A secret only a later alien can reach (a card out of every current alien's
   * reach). Standing in the zone shows that alien's locked silhouette and the
   * chapter it unlocks in.
   */
  | { type: 'alienHint'; id: string; alien: string; x: number; y: number; w: number; h: number; line: string }
  /**
   * Machines Upgrade merges into (Chapter 4 on). A security shutter only he
   * opens, filling `w` x `h` tiles from (x, y).
   */
  | { type: 'techDoor'; id: string; x: number; y: number; w: number; h: number }
  /** A laser turret standing on row `y` (or hanging under it: `ceiling`). Hostile ones shoot Ben; dormant ones wait for Upgrade. */
  | { type: 'turret'; id: string; x: number; y: number; hostile: boolean; ceiling?: boolean; facing?: 1 | -1 }
  /** A dead lift pad `w` tiles wide sitting on row `y`'s floor (its top is row y - 1); merged, it rises until its top is row `toY`. */
  | { type: 'lift'; id: string; x: number; y: number; w: number; toY: number }
  /**
   * A maintenance cart (3 tiles) on a rail along surface row `y`, starting at
   * tile `x`; merged, Upgrade drives it as far as `toX`. A `barrier` at the
   * far end only a speeding cart breaks; `exit` is where Ben ends up (reachability).
   */
  | { type: 'cart'; id: string; x: number; y: number; toX: number; barrier?: { x: number; y: number; h: number }; exit: { x: number; y: number } }
  /** An arcade cabinet standing on row `y`: merged, its screen blasts GAME OVER at whatever's in front. */
  | { type: 'cabinet'; id: string; x: number; y: number; frame?: number; flip?: boolean }
  /** The SUMO SLAMMERS cabinet: merged, it plays the high-score mini-game (pays out `reward`). */
  | { type: 'sumo'; id: string; x: number; y: number; reward: string }
  /** Subway trains roar along the track bed between `fromX` and `toX` (tiles) at row `y` (their wheels), every `everyMs`. */
  | { type: 'trains'; id: string; fromX: number; toX: number; y: number; everyMs: number; firstMs: number }
  /**
   * Chapter 5 on. A wall only Ghostfreak walks through (phased): `w` x `h`
   * tiles from (x, y), drawn as iron bars, stone or a boarded door.
   */
  /** A wall only Ghostfreak walks through. `hidden`: no art of its own (the level's decor shows what it is). */
  | { type: 'phaseWall'; id: string; x: number; y: number; w: number; h: number; look: 'bars' | 'stone' | 'boards' | 'hidden' }
  /** A crate of dynamite standing on row `y`: fire sets it off, and the blast clears the cracked rock in `breaks` (tiles). */
  | { type: 'dynamite'; id: string; x: number; y: number; breaks?: { x: number; y: number; w: number; h: number } }
  /** Rocks fall on tiles x..x+w from the ceiling row `ceiling` while Ben is near. */
  | { type: 'rockfall'; id: string; x: number; w: number; ceiling: number }
  /** A security laser emitter in tile (x, y), firing `dir`. */
  | { type: 'laser'; id: string; x: number; y: number; dir: 'left' | 'right' | 'up' | 'down' }
  /** A crystal receiver in tile (x, y), `w` tiles wide (a seam), default 1: a bounced beam lights it and opens `gate` (and switches off the emitter `kills`). */
  | { type: 'receiver'; id: string; x: number; y: number; w?: number; gate: string; kills?: string }
  /** A crystal gate filling `w` x `h` tiles from (x, y) until its receiver lights. */
  | { type: 'crystalGate'; id: string; x: number; y: number; w: number; h: number }
  /**
   * Chapter 6: one of Hex's illusions laid over the level, `w` x `h` tiles from (x, y). A `wall`
   * looks solid but isn't; a `floor` is a real ledge nobody can see. Gwen's REVEAL (or anything
   * that senses, like Wildmutt) shows the truth while it's near.
   */
  | { type: 'illusion'; id: string; x: number; y: number; w: number; h: number; look: 'wall' | 'floor' }
  /** A local (Chapter 6) who says a line or two when Ben comes close: Rauf the chai-wala, Rafiq, Zain. */
  | { type: 'local'; who: LocalId; x: number; y: number; flip?: boolean }
  | { type: 'decor'; kind: DecorKind; x: number; y: number; flip?: boolean; frame?: number }
  // ---- Act 3 (Chapter 7): the Plumber base's water and systems.
  /**
   * A body of water filling tiles `x`..`x+w`, rows `top`..`bottom` (exclusive), its surface at row
   * `level` (fractions allowed). Every form swims in it. Pumps, valves and story beats move the level.
   * `sea`: the open sea outside the hull (drawn lighter, with no surface in sight).
   */
  | { type: 'tank'; id: string; x: number; w: number; top: number; bottom: number; level: number; sea?: boolean }
  /** A jet of water (a burst pipe) in tiles x..x+w, rows y..y+h, pushing swimmers at (vx, vy) px/s while it's under water. `intake`: it sucks, and its grate at the far end bites. */
  | { type: 'current'; id: string; x: number; y: number; w: number; h: number; vx: number; vy: number; intake?: boolean; pulse?: { onMs: number; offMs: number } }
  /** Air trapped under the ceiling, tiles x..x+w, rows y..y+h: breath refills there. */
  | { type: 'airPocket'; x: number; y: number; w: number; h: number }
  /** A vent on the floor (feet on row `y`) streaming bubbles up its column: breath refills in the stream. */
  | { type: 'bubbleVent'; x: number; y: number }
  /**
   * A pump console standing on row `y`. Any hit (or Upgrade merging) runs it: every tank goes to the
   * next set of levels in `sets` (it cycles). `label` names it on its screen.
   */
  | { type: 'pump'; id: string; x: number; y: number; label: string; sets: ReadonlyArray<ReadonlyArray<{ tank: string; level: number }>> }
  /** A pressure door filling column `x`, rows `y`..`y+h`: open only while the tanks either side are level (within a tile). Its gauge shows the difference. */
  | { type: 'pressureDoor'; id: string; x: number; y: number; h: number; left: string; right: string }
  /** A valve wheel standing on row `y`: turned (any hit), tanks `a` and `b` share their water until they're level. */
  | { type: 'valve'; id: string; x: number; y: number; a: string; b: string }
  /** A base hatch filling column `x`, rows `y`..`y+h`: solid while shut. The story opens and shuts it (`open`: it starts open). */
  | { type: 'hatch'; id: string; x: number; y: number; h: number; open?: boolean }
  /** A dead base console standing on row `y`: hitting it wakes `wakes` (a section's lights and doors). */
  | { type: 'baseConsole'; id: string; x: number; y: number; wakes: string }
  /** The Plumber base's creatures and machines: walkers stand on row `y`, swimmers and sentries are in it. */
  | { type: 'deep'; kind: DeepKind; x: number; y: number }
  // ---- Act 3 (Chapter 8): Cacklejack's circus and its funhouse.
  /** The circus's acts and traps: walkers and boxes stand on row `y`, balloon hounds float in it. A `reflection` waits inside the mirror at x. */
  | { type: 'circus'; kind: CircusKind; x: number; y: number }
  /** A trampoline two tiles wide on floor row `y` (its left tile at x): anyone landing on it is thrown up at `power` px/s (a curled ball higher). */
  | { type: 'bouncePad'; id: string; x: number; y: number; power: number }
  /** A pinball bumper centred in tile (x, y): it kicks whatever touches it away (DING). */
  | { type: 'bumper'; id: string; x: number; y: number }
  /**
   * A launch ramp on floor row `y` at tile x, facing `dir`: a rolling ball that hits it fast enough is
   * thrown up and on (`to`: where it comes down, for reachability). Anyone else steps over it.
   */
  | { type: 'kicker'; id: string; x: number; y: number; dir: 1 | -1; to: { x: number; y: number } }
  /** A loop-de-loop standing on floor row `y`, centred on column x, radius `r` tiles: a ball rolling through its foot fast enough goes round it. */
  | { type: 'loop'; id: string; x: number; y: number; r: number }
  /**
   * An angled mirror in tile (x, y): a rolling ball that touches it is fired off at a right angle (`turn`) at a set
   * speed; to everyone else it's a solid block. `to`: where the ball ends up (reachability).
   */
  | { type: 'deflector'; id: string; x: number; y: number; turn: 'up' | 'down' | 'left' | 'right'; speed: number; to?: { x: number; y: number } }
  /**
   * A mirror panel in the maze, one tile wide, rows y..y+h: `real` is glass (solid; it shows Ben's reflection),
   * `lie` shows a reflection that moves wrong and is really an opening, `door` lights up pink when Ben comes near and opens.
   */
  | { type: 'mirror'; id: string; x: number; y: number; h: number; kind: 'real' | 'lie' | 'door' }
  /** The midway's high striker on floor row `y`: a smash on its pad sends the puck up; ring the bell and it pays out `reward`. */
  | { type: 'striker'; id: string; x: number; y: number; reward: string }
  /**
   * A seal only a rolling ball breaks (shell plates over a chute), `w` x `h` tiles from (x, y). `requires`: it is
   * only there (cut into the rock) once that alien is on the dial; until then the rock stays whole.
   */
  | { type: 'rollGate'; id: string; x: number; y: number; w: number; h: number; requires?: string }
  /** Chapter 9's enemies: UMBRA's shades, the gloom crows, possessed rocking chairs and orreries. Walkers stand on row y; shades and crows hang in it. */
  | { type: 'vesper'; kind: VesperKind; x: number; y: number }
  /**
   * Chapter 9's lamps (light against UMBRA's shades): standing on row `y`, lit by any hit (fire from range).
   * `powered` lamps come on with the generator instead.
   */
  | { type: 'lamp'; id: string; x: number; y: number; look: LampLook; powered?: boolean }
  /** A spot the storm keeps hitting (Chapter 9's lone pine): a crackle at `top`, then a bolt down to row `floor` at column `x`. */
  | { type: 'strikeRod'; id: string; x: number; top: number; floor: number }
  /** The observatory's generator under the hill (Chapter 9), standing on row `y`: its starter takes hits until it runs. */
  | { type: 'generator'; id: string; x: number; y: number }
  /**
   * A grapple point Bramble's vine catches (an iron ring, a chain, a bough), centred on tile (x, y). With
   * `requires` it's only there once that alien is on the dial (older chapters' waiting secrets).
   */
  | { type: 'grapple'; id: string; x: number; y: number; look?: 'ring' | 'chain' | 'branch'; requires?: string }
  /**
   * Chapter 10's knights (the Iron Vigil), standing on row y. `facing`: which way a guard looks at first; `patrol`:
   * how far (tiles) he walks each way from his post (0: he stands his post).
   */
  | { type: 'keep'; kind: KeepKind; x: number; y: number; facing?: 1 | -1; patrol?: number }
  /** Chapter 11: one of the Lantern's machines, standing on row y (a lamplighter can face where the level says). */
  | { type: 'lantern'; kind: LanternKind; x: number; y: number; facing?: 1 | -1 }
  /** Chapter 12: one of the fleet's machines, standing on row y (a trooper faces where the level says); a seeker hovers in row y. */
  | { type: 'fleet'; kind: FleetKind; x: number; y: number; facing?: 1 | -1 }
  /** Chapter 11: THE LEAP's launch tube. Standing in it fires Ben along an arc to land at (toX, toY) (tiles, feet). */
  | { type: 'launcher'; id: string; x: number; y: number; toX: number; toY: number }
  /** A torch (Chapter 10): on a wall bracket at row y, or on a post standing on row y. Any hit snuffs it; guards relight it. */
  | { type: 'torch'; id: string; x: number; y: number; look: 'wall' | 'post' }
  /** Somewhere to hide (Chapter 10): standing still in it, guards can't see Ben. `w` tiles wide from x, its foot on row y. */
  | { type: 'hideSpot'; id: string; x: number; y: number; w: number; look: 'hay' | 'tapestry' | 'barrels' | 'rocks' | 'shrubs' }
  /**
   * A ward of the keep (Chapter 10): the stretch an alarm rings in (tiles `from`-`to`). Its `gates` (portcullises, a column
   * `h` rows tall from row y) slam while the alarm is on.
   */
  | { type: 'ward'; id: string; from: number; to: number; label: string; gates: ReadonlyArray<{ x: number; y: number; h: number }> }
  /** A seeker light in the vault (Chapter 10): mounted at (x, y), its beam sweeps the floor from tile `from` to `to` and back every `periodMs`. */
  | { type: 'seeker'; id: string; x: number; y: number; from: number; to: number; periodMs: number };

/** Chapter 10's knights: the guards, the shieldbearers, the arbalists on the walls, the empty armour in the alcoves (all original). */
export type KeepKind = 'squire' | 'shieldbearer' | 'arbalist' | 'sentinel';

/** Chapter 11's machines (the Lantern's own): tinkers, lamplighters, bellows and anvils. */
export type LanternKind = 'tinker' | 'lamplighter' | 'bellows' | 'anvil';

/**
 * Chapter 12's fleet (original designs): troopers (the owner's robot), seekers (little hovering wedges), breachers
 * (boarding pods that open on troopers) and siphon lenses (they drink the star's light, then vent it).
 */
export type FleetKind = 'trooper' | 'seeker' | 'breacher' | 'lens';

/** Chapter 9's lamps: a trail lantern on a post, a house lamp, a cave work light, the observatory's brass lamps. */
export type LampLook = 'trail' | 'house' | 'cave' | 'brass';

/** Chapter 9's enemies: UMBRA's shades, the gloom crows, possessed rocking chairs and orreries (all original). */
export type VesperKind = 'shade' | 'crow' | 'rocker' | 'orrery';

/** Chapter 8's enemies: Cacklejack's grinners, jack-in-the-boxes, balloon hounds and stilt walkers, and the maze's reflections. */
export type CircusKind = 'grinner' | 'jackbox' | 'hound' | 'stilts' | 'reflection';

/** Chapter 7's enemies: the base's security sentries (wardens), Deepmaw's fishbowl crew, zapper eels, jelly mines, gnasher swarms. */
export type DeepKind = 'warden' | 'grunt' | 'eel' | 'jelly' | 'gnasher';

export type DecorKind =
  | 'rv'
  | 'tent'
  | 'campfire'
  | 'sign'
  | 'log'
  | 'rock'
  | 'bush'
  | 'stump'
  | 'wreck'
  | 'crater'
  | 'debris'
  | 'fire'
  // Road Trip (desert highway).
  | 'cactus'
  | 'cactusSmall'
  | 'diner'
  | 'gasPump'
  | 'smoothyStand'
  | 'billboard'
  | 'roadSign'
  | 'mileMarker'
  | 'bridgeEnd'
  | 'girder'
  | 'guardrail'
  | 'tumbleweed'
  | 'skull'
  | 'barrel'
  | 'carWreck'
  | 'poleSign'
  | 'garage'
  | 'shed'
  | 'neon'
  | 'haulerWreck'
  | 'fence'
  // Dr. Animo (the museum at night and his lab).
  | 'lampPost'
  | 'museumFacade'
  | 'trex'
  | 'mammoth'
  | 'whale'
  | 'pterosaur'
  | 'displayCase'
  | 'stuffedBear'
  | 'banner'
  | 'painting'
  | 'velvetRope'
  | 'bench'
  | 'exitSign'
  | 'tarSign'
  | 'meteorite'
  | 'mutagenTank'
  | 'cage'
  | 'labConsole'
  | 'pipes'
  | 'staffDoor'
  | 'columns'
  // Kevin 11 (downtown, the GAME ZONE arcade, subway Line 11, the substation).
  | 'storefront'
  | 'arcadeFront'
  | 'streetLamp'
  | 'powerPole'
  | 'newsstand'
  | 'hydrant'
  | 'trashCan'
  | 'neonSign'
  | 'prizeCounter'
  | 'ticketMachine'
  | 'clawMachine'
  | 'skeeBall'
  | 'bandStage'
  | 'breakerBox'
  | 'poster'
  | 'laserBarrier'
  | 'uvLight'
  | 'stationSign'
  | 'subwayMap'
  | 'pillar'
  | 'turnstile'
  | 'tunnelLight'
  | 'cables'
  | 'transformer'
  | 'generator'
  | 'warningSign'
  | 'securityLaser'
  | 'sealedDoor'
  | 'catwalkRail'
  // Bounty Hunters (Silver Spur and the Diamond Deep).
  | 'townGate'
  | 'saloon'
  | 'shopFront'
  | 'wanted'
  | 'hitchingPost'
  | 'wagonWheel'
  | 'crates'
  | 'lanternPost'
  | 'coffin'
  | 'waterTower'
  | 'hotelSign'
  | 'barCounter'
  | 'piano'
  | 'mouseHole'
  | 'jailFurniture'
  | 'headframe'
  | 'minePortal'
  | 'mineRails'
  | 'timbers'
  | 'hangingLantern'
  | 'crystalCluster'
  | 'crystalSpire'
  | 'dynamiteSign'
  | 'prospector'
  | 'oreCart'
  | 'netGenerator'
  // Karachi (Chapter 6): the port, the seafront fair, the pink palace, its library and cellars, the clock tower.
  | 'chaiDhaba'
  | 'kebabCart'
  | 'juiceStall'
  | 'balloonSeller'
  | 'camel'
  | 'horse'
  | 'ferrisWheel'
  | 'ferrisHub'
  | 'hexTent'
  | 'exhibitTent'
  | 'truckBus'
  | 'rickshaw'
  | 'chingchi'
  | 'shopSign'
  | 'fairLights'
  | 'promenadeRail'
  | 'kiteSeller'
  | 'palaceGate'
  | 'palaceFront'
  | 'jharokha'
  | 'archway'
  | 'chandelier'
  | 'armorStand'
  | 'carpet'
  | 'bookshelf'
  | 'readingLamp'
  | 'globe'
  | 'paintedCeiling'
  | 'cellarArch'
  | 'runeCircle'
  | 'wardCage'
  | 'tunnelLamp'
  | 'pipesOld'
  | 'gears'
  | 'clockFace'
  | 'pendulum'
  | 'crowWire';

/** Chapter 6's locals: Rauf the chai-wala, Rafiq the rickshaw driver, Zain (the fan). */
export type LocalId = 'rauf' | 'rafiq' | 'zain';

export interface PromptZone {
  id: string;
  x: number;
  w: number;
  text: string;
  /** Shown instead of `text` while transformed. */
  alienText?: string;
  /** Shown instead of `text` while human. */
  humanText?: string;
  /** Shown while human with the Omnitrix ready to use. */
  readyText?: string;
  /** Shown instead while Ben is a particular alien (by id). */
  formText?: Partial<Record<string, string>>;
}

export type AmbientKind =
  | 'camp' | 'forest' | 'ravine' | 'crash' | 'sim' | 'sunset' | 'dusk' | 'night' | 'neon' | 'street' | 'museum' | 'gallery' | 'blackout' | 'atrium' | 'lab'
  | 'downtown' | 'arcade' | 'lair' | 'subway' | 'tunnel' | 'substation'
  | 'ghosttown' | 'saloon' | 'jail' | 'hotel' | 'minehead' | 'mine' | 'cavern' | 'shaft'
  | 'seafront' | 'palace' | 'library' | 'cellar' | 'oldTunnel' | 'clockwork' | 'towerTop'
  | 'jetty' | 'descent' | 'docking' | 'flooded' | 'reactor' | 'blackout7' | 'opensea' | 'pumphall' | 'containment' | 'moonpool'
  | 'boardwalk' | 'midway' | 'funhouse' | 'mirrors' | 'backstage' | 'bigtop'
  | 'coastroad' | 'hillpath' | 'house' | 'parlour' | 'rootcellar' | 'cave' | 'observatory' | 'dome'
  | 'cliff' | 'causeway' | 'bailey' | 'cloister' | 'hall' | 'vault' | 'spine' | 'forge'
  | 'shell' | 'inner' | 'void' | 'heart' | 'ring';

export interface AmbientZone {
  x: number;
  ambient: AmbientKind;
  /** Only at or below this row (a cavern under an open yard). Default: every row. */
  fromRow?: number;
}

/** Visual set: the night forest, the Omnitrix's training simulation, the desert highway at sundown, the museum at night, downtown and under it, or a ghost town and its mine. */
export type LevelTheme = 'forest' | 'sim' | 'highway' | 'museum' | 'city' | 'western' | 'karachi' | 'plumber' | 'circus' | 'observatory' | 'keep' | 'lantern' | 'nightfall';

export type BossKind = 'hunter' | 'roadbreaker' | 'frog' | 'kevin' | 'hunters' | 'hex' | 'deepmaw' | 'cacklejack' | 'umbra' | 'ironcrown' | 'longwatch' | 'nightfall';

/** Interior back walls (museum halls and lab; the arcade, the laser tag arena, the subway, its tunnels and the substation; Silver Spur's saloon, jail and hotel, the mine, its crystal cavern and shafts). */
export type InteriorWall =
  | 'hall' | 'lab' | 'arcade' | 'lair' | 'subway' | 'tunnel' | 'substation' | 'saloon' | 'jail' | 'hotel' | 'mine' | 'cavern' | 'shaft'
  | 'palace' | 'library' | 'cellar' | 'oldTunnel' | 'clockwork';

/** A strip of asphalt drawn over the ground (row `y` is the road surface). */
export interface RoadSpan {
  x: number;
  w: number;
  y: number;
}

/** Highway sky: time of day (0 golden hour, 0.5 dusk, 1 night) by position. */
export interface SkyKey {
  x: number;
  t: number;
}

/**
 * Where a chapter's story moments happen. Each one is optional; the level
 * builds the set pieces it has. Positions are in tiles.
 */
export interface StoryPlan {
  /** Opening cinematic: the Rustbucket on the highway, then it pulls in at `parkX`. */
  roadIntro?: { parkX: number; parkY: number };
  /**
   * The new-DNA moment for an alien, when Ben passes `x` (skipped once the file
   * has it). A `scripted` one is started by another set piece (the chase);
   * its `x` still decides whether a restart is past it.
   */
  unlocks?: Array<{ alien: string; x: number; line: string; scripted?: boolean }>;
  /**
   * The Rustbucket chase: Ben boards the RV at `boardX` (its roof), the chase
   * runs on the road at `arenaX` (centre), and afterwards play picks up at `endX` (the next checkpoint; the RV parks just behind it).
   */
  chase?: { boardX: number; boardY: number; arenaX: number; roadY: number; endX: number; endY: number; checkpoint: string };
  /** Lines after the boss falls. */
  /**
   * `still`: a picture under the dialogue box while that line plays (a texture key the chapter makes); `mood`: the speaker's face;
   * `pose`: the speaker's drawing in the world; `cue`: sent as `story:cue` when the line starts (the boss's ending acts on it).
   */
  outro?: Array<{ who: string; text: string; ms: number; still?: string; mood?: 'neutral' | 'happy' | 'angry' | 'shocked' | 'hurt' | 'talk'; pose?: string; cue?: string }>;
  /** Chapter 3's opening: the Rustbucket parked outside the museum at night (`x`, `y`: where it stands). */
  museumIntro?: { x: number; y: number };
  /**
   * The villain's entrance: Ben walking past `triggerX` stops the action, and
   * Dr. Animo makes his speech from (x, y), unleashes his mutants and leaves
   * toward `exitX`.
   */
  villainIntro?: { triggerX: number; x: number; y: number; exitX: number; spawns: Array<{ kind: EnemyKind; x: number; y: number }> };
  /**
   * The lights go out across `fromX`-`toX` once Ben passes `triggerX`; the
   * chapter's scripted unlock for `alien` happens in the dark.
   */
  blackout?: { triggerX: number; fromX: number; toX: number; alien: string };
  /**
   * The floor at the atrium's edge gives way (`collapse`, solid tiles that
   * crumble) as Ben passes `triggerX`; the villain escapes across to (toX, toY);
   * the chapter's scripted unlock for `alien` follows.
   */
  atrium?: { triggerX: number; collapse: { x: number; y: number; w: number; h: number }; toX: number; toY: number; alien: string };
  /** The chapter closes act `actEnd`: after its results, on the first clear, the cliffhanger and ACT COMPLETE (ActEndScene). */
  actEnd?: number;
  /** Chapter 4's opening: the Rustbucket parked on Main Street at dusk (`x`, `y`: where it stands), the arcade at `arcadeX`. */
  cityIntro?: { x: number; y: number; arcadeX: number };
  /**
   * Kevin: Ben meets him at `meetX` (he stands at `kevinX`), he juices the
   * arcade's breaker at `breakerX` (waking `spawns`), then follows Ben as a
   * buddy until `untilX`.
   */
  kevin?: { meetX: number; kevinX: number; breakerX: number; spawns: Array<{ kind: EnemyKind; x: number; y: number }>; untilX: number };
  /**
   * The laser tag arena locks down when Ben passes `triggerX`: glass walls at
   * `fromX` and `toX` (tiles), the hostile turrets inside go live, and the
   * chapter's scripted unlock for `alien` happens. Kevin watches from `kevinX`.
   */
  lair?: { triggerX: number; fromX: number; toX: number; floor: number; kevinX: number; alien: string };
  /** Kevin drains the third rail when Ben passes `triggerX`: the station's lights die bank by bank between `fromX` and `toX`. */
  drain?: { triggerX: number; fromX: number; toX: number };
  /**
   * The turn: past `triggerX` the room between `fromX` and `toX` seals, Kevin
   * absorbs Ben's alien and fights with it; beaten, he runs for `exitX`.
   */
  absorb?: { triggerX: number; fromX: number; toX: number; floor: number; kevinX: number; exitX: number };
  /** After the turn: Kevin runs ahead between these tiles, throwing sparks back at Ben. */
  hunt?: { fromX: number; toX: number; floor: number };
  /** Chapter 5: the bounty hunters' set pieces. */
  bounty?: BountyPlan;
  /** Chapter 6: Karachi's set pieces. */
  magic?: MagicPlan;
  /** Chapter 7: the Plumber base's set pieces. */
  plumber?: PlumberPlan;
  /** Chapter 8: the circus's set pieces. */
  circus?: CircusPlan;
  /** Chapter 9: Mount Vesper's set pieces. */
  vesper?: VesperPlan;
  /** Chapter 10: Ravenspire Keep's set pieces. */
  keep?: KeepPlan;
  /** Chapter 11, the Lantern. */
  lantern?: LanternPlan;
  /** Chapter 12, the siege and NIGHTFALL. */
  nightfall?: NightfallPlan;
}

/** Chapter 10's set pieces, in the order they play. Positions are tiles. */
export interface KeepPlan {
  /** THE JOB: the Rustbucket parked on the cliff road at `rvX` (row `floor`); Ben starts at `benX`; the boat pulls away below. */
  job: { rvX: number; benX: number; floor: number; boatX: number; seaRow: number };
  /**
   * The reliquary: walking past `triggerX` springs the trap. The cloister's `gates` slam, `knights` (tiles) close in, the
   * watch scans the seed in the reliquary at `x` (row `floor`) and Bramble bursts out. The search walks `searchFrom`-`searchTo`.
   */
  reliquary: { triggerX: number; x: number; floor: number; gates: ReadonlyArray<{ x: number; y: number; h: number }>; knights: readonly number[]; searchFrom: number; searchTo: number };
  /** The vault: the Starglass on its pedestal at `glassX` (row `floor`). Taking it shuts `seal` behind Ben and opens `breach` ahead. */
  vault: { glassX: number; floor: number; seal: { x: number; y: number; h: number }; breach: { x: number; y: number; w: number; h: number } };
  /** The Starforge: the arena's floor row, the forge's middle, its molten channels (tile x of each) and the chains (grapple rings). */
  forge: { floor: number; forgeX: number; channels: readonly number[] };
}

/** Chapter 9's set pieces, in the order they play. Positions are tiles. */
export interface VesperPlan {
  /**
   * The cold open on the coast road: the Rustbucket broken down at `rvX`, the family walking from `startX` to `stopX`
   * on row `floor`; the watch tears open there, and UMBRA flies off up the hill toward `exitX`.
   */
  road: { rvX: number; startX: number; stopX: number; floor: number; exitX: number };
  /**
   * GRANDPA?: the parlour's doors (columns `fromX` and `toX`, rows `top`..`floor`-1) slam as Ben passes `triggerX`;
   * Max is at `maxX`; lighting every one of `lamps` drives UMBRA out of him.
   */
  parlour: { triggerX: number; fromX: number; toX: number; top: number; floor: number; maxX: number; lamps: readonly string[] };
  /** The generator (`id`): running, it opens `gate` (tiles) and lights its `powered` lamps. */
  generator: { id: string; gate: { x: number; y: number; w: number; h: number } };
  /** The dome: its floor, the slit's middle column, the crank, the big mirror, the telescope, the orrery and the bookcase he can wear. */
  dome: { floor: number; slitX: number; crankX: number; mirrorX: number; telescopeX: number; orreryX: number; bookcaseX: number };
}

/** Chapter 8's set pieces, in the order they play. Positions are tiles. */
export interface CircusPlan {
  /** The cold open on the boardwalk: the family walks in from `startX` to `stopX` on row `floor`. */
  boardwalk: { startX: number; stopX: number; floor: number };
  /**
   * Cacklejack's show on his stage at `stageX` (row `stageFloor`) once Ben passes `triggerX`; IRONJAW carries Max off toward `exitX`.
   * Kevin watches from the crowd at `kevinX` until it's over.
   */
  show: { triggerX: number; stageX: number; stageFloor: number; floor: number; maxX: number; exitX: number; kevinX: number };
  /** In the funhouse THE TANGLE pulls Gwen into a mirror at `mirrorX` as Ben passes `triggerX`. */
  gwenTaken: { triggerX: number; mirrorX: number; floor: number };
  /**
   * The spinning barrel: walls at `fromX` and `toX` (rows `top`..`floor`-1) slam shut once Ben passes `triggerX`,
   * the spiked walls close in, and `alien` smashes out through the far wall.
   */
  barrel: { triggerX: number; fromX: number; toX: number; top: number; floor: number; alien: string };
  /** The maze's heart: Gwen in the mirror at `mirrorX` on row `floor`; freed, the wall at `exit` opens. */
  heart: { mirrorX: number; floor: number; exit: { x: number; y: number; w: number; h: number } };
  /** Max's cage hangs over the ring at `cageX`, its bottom on row `cageY`. */
  bigTop: { cageX: number; cageY: number; floor: number };
}

/** Chapter 7's set pieces, in the order they play. Positions are tiles. */
export interface PlumberPlan {
  /** The capsule docks at `capsuleX` on row `floor`: the descent hands over to play there. `hatch` keeps the bay shut until the base wakes. */
  dock: { capsuleX: number; floor: number; hatch: string };
  /** The docking ring: Max's reveal past `revealX`, his locker at `lockerX`, the sentries' lockdown past `lockdownX`, the split at the hub (`hubX`, its hatch `hubHatch`). */
  ring: { revealX: number; lockerX: number; lockdownX: number; hubX: number; hubHatch: string; floor: number };
  /** Kevin glimpsed through a porthole at `windowX` as Ben passes `triggerX`. */
  glimpse: { triggerX: number; windowX: number; floor: number };
  /**
   * The reactor: Kevin drains it once Ben passes `triggerX` (he stands at `kevinX`), the hatches seal,
   * tank `tank` floods to row `floodTo`, Ben runs out of air, and `alien` smashes the glass (`glass`, tiles) into the open sea.
   */
  reactor: { triggerX: number; kevinX: number; floor: number; hatches: readonly string[]; tank: string; floodTo: number; glass: { x: number; y: number; w: number; h: number }; alien: string };
  /** The pump hall's consoles, in order, and the tanks they leave level for its doors. */
  pumps: readonly string[];
  /** Containment: Max catches up at `maxX`; Cell 7 (empty) at `cellX`. */
  containment: { maxX: number; cellX: number; floor: number };
  /** The moon pool's tank and its level at each of Deepmaw's stages. */
  moonPool: { tank: string; levels: readonly [number, number, number]; boothX: number };
}

/** Chapter 6's set pieces, in the order they play. Positions are tiles. */
export interface MagicPlan {
  /** The cold open (the port, then the fair): the Rustbucket parks at `rvX`, Hex's tent stands at `tentX`, all on row `floor`. */
  coldOpen: { rvX: number; tentX: number; floor: number };
  /** The pink palace's gate at `gateX` (its bars fill rows `top`..`floor`-1): the Rustbucket rams it when Ben gets to `triggerX`. */
  gate: { triggerX: number; gateX: number; top: number; floor: number };
  /** Where Gwen learns each spell (Ben walking past `x`), and the checkpoint just before. */
  lessons: Array<{ spell: 'shield' | 'stun' | 'reveal'; x: number; floor: number }>;
  /** Charmcaster's warded cage: Ben walks into it at `triggerX`; its bars stand at `fromX` and `toX`; `alien` walks out between them. */
  cage: { triggerX: number; fromX: number; toX: number; floor: number; charmX: number; alien: string };
  /** Max in the tunnel: he catches up at `x` and holds the rocklings back with a fire extinguisher. */
  max: { x: number; floor: number };
  /** The Spell Engine: Grey Matter crawls into the clock through the vent at `ventX` (row `floor`); `checkpoint` is the room's. */
  engine: { ventX: number; floor: number; checkpoint: string };
  /** THE TOWER WRAP starts at `x` (row `floor`) and ends on the tower top, where play picks up at (`endX`, `endY`). */
  tower: { x: number; floor: number; endX: number; endY: number; checkpoint: string };
}

/** Chapter 5's set pieces, in the order they play. Positions are tiles. */
export interface BountyPlan {
  /** The cold open on Vilgax's ship, then the Rustbucket parked at Silver Spur's gate (`rvX` on row `floor`). */
  coldOpen: { rvX: number; floor: number };
  /** Sixsix drops in for a short blade duel when Ben passes `triggerX`, landing at `x` on row `floor`. */
  duels: Array<{ id: string; triggerX: number; x: number; floor: number }>;
  /**
   * The jail: walking past `triggerX`, Sixsix's net drags Ben into the cell (behind the bars at
   * `barsX`, landing at `cellX`), and `alien` arrives in there. `sixsixX`: where he fires from.
   */
  netTrap: { triggerX: number; cellX: number; barsX: number; floor: number; sixsixX: number; generatorX: number; alien: string };
  /** Kraab hunts the rail tunnels: a burrowing ambush at each spot, then he goes deeper. */
  kraabHunt: { fromX: number; toX: number; ambushes: Array<{ x: number; floor: number }> };
  /** THE DEEP DIVE: the runaway ore cart from (`cartX`, `floor`); Ben lands in the cavern at (`landX`, `landY`), which reaches `checkpoint`. */
  dive: { triggerX: number; cartX: number; floor: number; landX: number; landY: number; checkpoint: string };
  /** The crystal cavern: Kraab charges his cannon from (`kraabX`, `kraabY`), Tetrax blocks the way at `tetraxX`, and `alien` arrives. */
  crystal: { floor: number; kraabX: number; kraabY: number; tetraxX: number; alien: string };
  /** The mine lift (`x`, `w` tiles wide in its shaft) rises from row `bottom` and jams at `stop`: the hunters corner Ben there. */
  lift: { triggerX: number; x: number; w: number; bottom: number; stop: number; checkpoint: string };
  /**
   * THE HUNTERS: Kraab in the chamber (`chamber`, its wall to the shaft `wall` comes down), Sixsix up
   * the lift shaft (`shaft`), Tetrax in the yard on top (`yard`). The cracked crystal pillar at
   * `pillarX`, the water tower at `towerX`.
   */
  hunters: {
    chamber: { from: number; to: number; floor: number };
    wall: { x: number; y: number; w: number; h: number };
    shaft: { x: number; w: number; bottom: number; top: number };
    yard: { from: number; to: number; floor: number };
    pillarX: number;
    towerX: number;
  };

}

export interface LevelData {
  id: string;
  /** Story chapter number, or 0 for levels outside the story (Training). */
  chapter: number;
  name: string;
  theme?: LevelTheme;
  /** Drawn in the HD cartoon look (Act 3) instead of pixel art. */
  look?: 'hd';
  /** Par time for the score (default: SCORING.parTimeMs). */
  parTimeMs?: number;
  width: number;
  height: number;
  playerStart: { x: number; y: number };
  solids: SolidRect[];
  carves: CarveRect[];
  platforms: PlatformSpan[];
  water: WaterSpan[];
  entities: EntitySpawn[];
  prompts: PromptZone[];
  ambience: AmbientZone[];
  /** Story intro: where the pod cutscene starts and the drones that crash it. Unused without a pod. */
  podTriggerX: number;
  introSpawns: Array<{ kind: DroneKind; x: number; y: number }>;
  roads?: RoadSpan[];
  sky?: SkyKey[];
  /**
   * Interiors: the back wall behind each stretch (tiles), outdoors elsewhere. `floor`: the row its
   * panelling sits on (default 30). `top`: the first row it covers (default 0: the whole height).
   */
  interiors?: Array<{ x: number; w: number; wall: InteriorWall; floor?: number; top?: number }>;
  /**
   * Where the shared scatter of grass, bushes, rocks and mushrooms grows (tile x ranges); with it set, nothing grows
   * anywhere else (indoors, underground) and there are no fireflies (a storm, a castle). Default: everywhere.
   */
  wilds?: ReadonlyArray<{ from: number; to: number }>;
  story?: StoryPlan;
}

/**
 * Chapter 11, the Lantern (tiles): where the skiff berths at the dock; the gate through the shell (crossing
 * `triggerX` plays the reveal); THE LEAP's tube; THE HEART's rooms (their gates shut until their machines are down).
 */
export interface LanternPlan {
  dock: { skiffX: number; floor: number };
  gate: { x: number; triggerX: number; floor: number };
  leap: { x: number; floor: number };
  rooms: ReadonlyArray<{ id: string; from: number; to: number; gateL: number; gateR: number; floor: number }>;
}

/**
 * Chapter 12, the siege of the Lantern and NIGHTFALL (tiles). The gate goes the other way from Chapter 11's: inside
 * the Lantern left of `gate.x`, the shell's outside right of it. IRONCROWN steps out of the skiff's hold at the hangar;
 * THE RUN's ride starts at `run.x` and lands in the flagship's bay at `run.landX`; IRONCROWN forces the power `doors`.
 */
export interface NightfallPlan {
  gate: { x: number; triggerX: number; floor: number };
  hangar: { skiffX: number; triggerX: number; floor: number };
  run: { x: number; landX: number; floor: number };
  /** Where the flagship starts (tiles): the inside of NIGHTFALL from here on. */
  shipX: number;
  doors: ReadonlyArray<{ id: string; x: number; floor: number }>;
}
