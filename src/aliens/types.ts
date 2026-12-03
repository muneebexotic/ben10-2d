import type { MotorStats } from '../systems/PlatformerMotor';
import type { Controls } from '../systems/InputMap';
import type { BurstKind } from '../systems/Fx';
import type { SfxName, SoundRecipe } from '../systems/audio/Sfx';
import type { MusicLayerSpec } from '../systems/audio/Music';
import type { Hit, HitKind, Rect } from '../entities/types';
import type { ProjectileKind } from '../entities/Projectiles';
import type { AnimDef, AssetDef } from '../scenes/preload/assetTypes';
import type { Capabilities } from '../levels/reachability';
import type { SwimStats } from '../config/swim';

/**
 * What an ability can see and do. Abilities never touch Phaser directly, so a
 * new alien is just a config object plus these functions.
 */
export interface PlayerHandle {
  readonly x: number;
  /** Feet position. */
  readonly y: number;
  readonly centerY: number;
  readonly facing: 1 | -1;
  readonly vx: number;
  readonly vy: number;
  readonly grounded: boolean;
  /** Standing on a water surface (only possible while the form can run on water). */
  readonly onWater: boolean;
  /** In the water and swimming (Act 3's tanks; Ripjaws in any water). */
  readonly swimming: boolean;
  /** Body under water at all (swimming, or a heavy form walking the bottom). */
  readonly submerged: boolean;
  /** Pressed against a wall on that side this frame (the last physics step stopped it there). */
  readonly blockedLeft: boolean;
  readonly blockedRight: boolean;
  setVelocity(vx: number, vy: number): void;
  setVelocityX(vx: number): void;
  setVelocityY(vy: number): void;
  setFacing(dir: 1 | -1): void;
  /** Upward launch that is not a ground jump (rocket jump). */
  launch(vy: number, cuttable: boolean): void;
  squash(scaleX: number, scaleY: number): void;
  setInvulnerable(ms: number): void;
  /** Visual tint pulse on the sprite (e.g. glowing while charging). */
  glow(color: number, amount: number): void;
  /** Leaves a fading, tinted copy of the current sprite frame behind (speed afterimages). */
  afterimage(color: number, alpha: number, lifeMs: number): void;
  /**
   * Holds the body at a spot with no momentum (a form inside a machine rides
   * along with it). Unlike a respawn it doesn't move the last safe spot.
   */
  ride(x: number, feetY: number): void;
  /** Hides the sprite (a form poured inside a machine). Cutscenes hide it separately. */
  setHidden(hidden: boolean): void;
  /** Plays the form's animation faster or slower (a ball spinning with its speed). 1 is normal; a new form resets it. */
  setAnimRate(scale: number): void;
}

/** A projectile an ability fires. `kind` picks the look; `hitKind` decides what it can damage. */
export interface ShotSpec {
  kind: ProjectileKind;
  speed: number;
  damage: number;
  lifetimeMs: number;
  radius: number;
  knockback: number;
  hitKind: HitKind;
  /** Pulls the shot down (lobbed goo). */
  gravity?: number;
  /** Gums up whatever it hits for this long. */
  slowMs?: number;
  /** Sticks where it lands and bursts a beat later; bursts at once on a target (Bramble's seed bombs). */
  fuse?: { ms: number; radius: number; damage: number; knockback: number; stunMs: number; kind: HitKind; color: number };
  /** Passes through targets, hitting each once. */
  pierce?: boolean;
  /** Turns back after this long and can hit everything again on the way home (ZENITH's ring). */
  returnMs?: number;
}

/** A shockwave that runs along the ground, hitting each target once. */
export interface WaveSpec {
  speed: number;
  lifeMs: number;
  damage: number;
  knockback: number;
  stunMs?: number;
  color: number;
}

/** Something an alien is holding over its head (a stunned drone, a boulder). */
export interface HeldObject {
  readonly height: number;
  /** Moves the object with its carrier every frame. */
  carry(x: number, bottomY: number, facing: 1 | -1): void;
}

export interface CombatApi {
  /** Instant melee hitbox. Returns how many targets were hit. */
  melee(area: Rect, hit: Hit): number;
  /**
   * Melee that hits each target at most once under `key` (a pounce raking
   * through a pack). Returns how many new targets were hit; `forget` resets it.
   */
  meleeOnce(area: Rect, hit: Hit, key: object): number;
  forget(key: object): void;
  /** Knocks enemy projectiles inside `area` back the way they came. Returns how many. */
  parry(area: Rect, facing: 1 | -1, speedMultiplier: number, damage: number): number;
  /**
   * Turns enemy projectiles inside `area` around and sends them off along `angleRad` (a tilted crystal shield),
   * nudged toward an enemy inside `assistConeRad` when one is given. Returns how many.
   */
  deflect(area: Rect, angleRad: number, speedMultiplier: number, damage: number, assistConeRad?: number, assistRange?: number): number;
  shoot(spec: ShotSpec, x: number, y: number, angleRad: number): void;
  /** Nudges an aim angle toward the best enemy inside a cone, so fire feels powerful without pixel-perfect aim. */
  aimAssist(x: number, y: number, angleRad: number, coneRad: number, range: number): number;
  /** Radial blast. Also destroys enemy projectiles when `clearsProjectiles`. */
  blast(x: number, y: number, radius: number, hit: Hit, clearsProjectiles: boolean): number;
  /** Tags every target inside `area` under `key` without hurting it yet. Returns how many were newly tagged. */
  mark(area: Rect, key: object): number;
  /** Centres of the live targets tagged under `key` (for effects before the strike). */
  markedPoints(key: object): Array<{ x: number; y: number }>;
  /** Hits every target tagged under `key` at once, then forgets them. `onEach` gets each target's centre. */
  strikeMarked(key: object, hit: Hit, onEach?: (x: number, y: number) => void): number;
  /** Sends a shockwave along the ground from (x, feetY) in direction `dir`. */
  groundWave(x: number, feetY: number, dir: 1 | -1, spec: WaveSpec, hitKind: HitKind): void;
  /** Picks up the nearest liftable thing inside `area` (stunned drones, boulders), or returns null. */
  lift(area: Rect): HeldObject | null;
  /** Throws a held object. It flies until it hits terrain or a target, then hits everything within `splash`. */
  hurl(obj: HeldObject, x: number, y: number, vx: number, vy: number, hit: Hit, splash: number): void;
  /**
   * A lingering stink cloud: every tick it hits whatever is inside with `hit`
   * (and keeps enemies too queasy to attack). Fire touching it sets it off.
   */
  gas(x: number, y: number, radius: number, lifeMs: number, hit: Hit): void;
  /**
   * Takes over the first machine enemy inside `area` (Upgrade): it gets `hit`
   * with `hack` set, overloads and blows up. Returns its centre, or null when
   * there was no machine to take.
   */
  hack(area: Rect, hit: Hit): { x: number; y: number } | null;
  /**
   * ANALYZE (Grey Matter): marks the enemy inside `area` closest to (fromX, fromY)
   * with a weak point for `weakMs`: every hit on it does extra damage until then.
   * Returns its centre, or null when there was nothing to analyse.
   */
  analyze(area: Rect, weakMs: number, fromX: number, fromY: number): { x: number; y: number } | null;
  /** A weak point on every enemy within `radius` of (x, y). Returns how many. */
  analyzeAround(x: number, y: number, radius: number, weakMs: number): number;
}

export interface FxApi {
  burst(kind: BurstKind, x: number, y: number, count: number): void;
  trail(kind: BurstKind, x: number, y: number, count?: number): void;
  /** For trails emitted every frame: `count` per 60 Hz frame, the same per second at any refresh rate. */
  stream(kind: BurstKind, x: number, y: number, count?: number): void;
  ring(x: number, y: number, color: number, radius: number, durationMs: number): void;
  flash(x: number, y: number, color: number, radius: number, durationMs: number): void;
  rays(x: number, y: number, color: number, radius: number, durationMs: number): void;
  light(x: number, y: number, radius: number, color: number, durationMs: number): void;
  frameLight(x: number, y: number, radius: number, color: number, intensity?: number): void;
  shake(intensity: number, durationMs?: number): void;
  hitStop(ms: number): void;
  slowMo(scale: number, durationMs: number, recoverMs?: number): void;
  /** Floating world-space text (e.g. "TOO SLOW!"). */
  popText(x: number, y: number, text: string, color: number): void;
  /** A thin streak that shoots away from (x, y) in direction `dir`: speed lines. */
  speedLine(x: number, y: number, dir: 1 | -1, color: number): void;
  /** A straight beam from (x0, y0) to (x1, y1) that flares and fades (lasers). */
  beam(x0: number, y0: number, x1: number, y1: number, color: number, width: number, ms: number): void;
  /** A rope drawn for this frame only (Bramble's vine): call it every frame it should show. */
  rope(x0: number, y0: number, x1: number, y1: number, color: number, width: number): void;
  /** A crack decal on the ground that fades out. `size` 0..1. */
  crack(x: number, feetY: number, size: number): void;
  /** Crystal spikes burst out of the ground across `radius` either side of `x`, then crumble. */
  spikes(x: number, feetY: number, radius: number, color: number): void;
  /**
   * The picture glitches for a moment (Ghostfreak arriving): the world camera
   * tears and jitters. Reduce Flashing turns it into a gentle shimmer.
   */
  glitch(ms: number): void;
  /**
   * Freezes the world into a comic panel for `ms` (XLR8's multi-cut): speed
   * lines at (x, y), a slash across every target and an "X5 CUT!" caption.
   */
  comicFreeze(count: number, x: number, y: number, dir: 1 | -1, color: number, targets: ReadonlyArray<{ x: number; y: number }>, ms: number): void;
}

/**
 * A machine a form has merged into (Upgrade): a turret, an arcade cabinet, a
 * security shutter, a lift, a rail cart. The form rides at its anchor, hidden,
 * and drives it while it holds on.
 */
export interface MachineHandle {
  readonly kind: string;
  /** Where the merged form's feet are (it follows a moving machine). */
  readonly anchorX: number;
  readonly anchorY: number;
  /** Still holding the form. False once the machine is done with it (a door that opened, a broken turret): the form pops out. */
  readonly holding: boolean;
  /** Drives the machine with the player's controls, every frame while it holds. */
  control(controls: Controls, dtMs: number): void;
  /** The form leaves (it ejected, reverted or went down). */
  release(): void;
  /** The form pops straight up out of it instead of hopping forward (a cart over a live rail is the only floor around). */
  readonly popInPlace?: boolean;
}

/** Read-only level queries for abilities that react to terrain. */
export interface WorldApi {
  isSolid(x: number, y: number): boolean;
  /** World y of the first surface at or below (x, y). */
  groundBelow(x: number, y: number): number;
  /** Merges into a machine whose merge zone overlaps `area` (Upgrade), or returns null if there's none. */
  merge(area: Rect, facing: 1 | -1): MachineHandle | null;
  /**
   * Grows a crystal platform (Diamondhead): a one-way ledge `width` px wide
   * whose top is at `topY`, centred on `x`. It flickers for `warnMs` before
   * it shatters at `lifeMs`. Returns its id, or null when there's no room.
   */
  growPlatform(x: number, topY: number, width: number, lifeMs: number, warnMs: number): number | null;
  /** Shatters a platform grown earlier (the oldest goes when a third grows). */
  breakPlatform(id: number): void;
  /** Lets a platform go (Diamondhead changed form): it flickers its warning, then shatters, so nobody drops through it at once. */
  letGoPlatform(id: number): void;
  /**
   * The grapple point Bramble's vine would catch from (x, y): the nearest within `reach` px, ahead (in `facing`)
   * or overhead and above the hand, or null when there's none.
   */
  grapple(x: number, y: number, reach: number, facing: 1 | -1): { x: number; y: number } | null;
}

export interface AbilityContext {
  readonly controls: Controls;
  readonly player: PlayerHandle;
  readonly combat: CombatApi;
  readonly fx: FxApi;
  readonly world: WorldApi;
  /** Plays a shared effect by name, or one of the alien's own sound recipes. */
  readonly sfx: (sound: SfxName | SoundRecipe, volume?: number, pitch?: number) => void;
  /** Gameplay time in ms (pauses with hit-stop). */
  readonly now: number;
  /** Controls are ignored during cutscenes or stun. */
  readonly inputEnabled: boolean;
  /** Tells the level an ability was used (tutorial prompts, stats). Any string; tips complete on them. */
  notify(action: AbilityAction): void;
}

/** Ability names reported to the level ('punch', 'fireball', 'dash'...). Open-ended so new aliens add their own. */
export type AbilityAction = string;

/** Per-form runtime state (cooldowns, charge). One instance per transformation. */
export interface FormAbilities {
  update(ctx: AbilityContext, dtMs: number): void;
  /** Jump pressed in mid-air. Return true if consumed. */
  tryAirJump?(ctx: AbilityContext): boolean;
  onEnter?(ctx: AbilityContext): void;
  onExit?(ctx: AbilityContext): void;
  /** The level is ending: stop held sounds and other resources, with no gameplay effects. */
  dispose?(): void;
  /** `impact` is 0..1: landing speed as a fraction of the max fall speed. */
  onLand?(ctx: AbilityContext, impact: number): void;
  /** Each footstep while running on the ground. */
  onStep?(ctx: AbilityContext): void;
  /** A hit was avoided because the form was invulnerable (dodge, dash). */
  onDodge?(ctx: AbilityContext, source: 'shot' | 'contact'): void;
  /**
   * The Omnitrix swapped into this form mid-transformation: its entrance move.
   * Swapping is meant to be an attack, so every alien arrives with one.
   */
  onSwapIn?(ctx: AbilityContext): void;
  speedMultiplier?(): number;
  locksMovement?(): boolean;
  /** Up is aiming the form right now (Diamondhead tilting his shield): W and the Up arrow don't jump (Space still does). */
  upAims?(): boolean;
  isInvulnerable?(): boolean;
  /** Animation suffix to play instead of the movement animation, or null. */
  animOverride?(): string | null;
  /** Max fall speed right now (glides, hovers, plunges), or null for the default. */
  maxFallSpeed?(ctx: AbilityContext): number | null;
  /** True while the form is fast enough to run across water. */
  canRunOnWater?(ctx: AbilityContext): boolean;
  /**
   * Gravity for this frame as a multiple of normal, replacing the jump curve
   * (0 while flying under power or clinging to a wall), or null for the default.
   */
  gravityScale?(ctx: AbilityContext): number | null;
  /** How far the form can sense hidden things right now (px), 0 for none. */
  senseRadius?(): number;
  /** Intangible right now (Ghostfreak phasing): through phase walls, enemies and shots. */
  phased?(): boolean;
  /** Enemies can't see the form right now (Ghostfreak holding still while phased): they lose track. */
  cloaked?(): boolean;
  /** Sprite opacity right now, 0..1 (a ghost fading out). Missing: fully visible. */
  fade?(): number;
  /**
   * An enemy shot of `kind` touched the form: return true to swallow it
   * without harm (Diamondhead feeds on crystal shards).
   */
  absorbShot?(ctx: AbilityContext, kind: string): boolean;
  /**
   * A reflecting face (Diamondhead's tilted shield): its centre, the angle it
   * sends things off along, and its half length. Laser beams bounce off it.
   */
  mirror?(): { x: number; y: number; angle: number; halfLength: number } | null;
  /** A gauge shown by the form (flight stamina): 0..1 and its colour, or null when there's nothing to show. */
  meter?(): { value: number; color: number } | null;
  /** Curled into a ball and rolling (Ricochet): bumpers, kickers, loops and ball gates react to it. */
  rolling?(): boolean;
}

/** How a form moves and reacts, beyond its motor stats. */
export interface FormFeel {
  stepMs: number;
  stepVolume: number;
  jumpPitch: number;
  /** Scales hurt knockback and stun: heavy aliens barely flinch. */
  knockbackScale: number;
  stunScale: number;
  /** Scales gravity for this form (heavier aliens fall harder). */
  gravityScale: number;
  /** Glowing forms (made of fire) render above the night lightmap. */
  emissive: boolean;
  /**
   * The form doesn't see like Ben does (Wildmutt has no eyes): the world's
   * light is scaled by `ambientScale` while it is out, and it carries a
   * soft light of its own, so whatever it senses stands out.
   */
  vision?: { ambientScale: number; light: { radius: number; color: number; intensity: number } };
}

/** How the alien's name slams onto the screen when it transforms. */
export type SlamStyle = 'blaze' | 'blur' | 'quake' | 'howl' | 'buzz' | 'glitch' | 'shatter' | 'haunt' | 'equation' | 'splash' | 'bounce' | 'sprout' | 'constellation' | 'plain';

export interface FormTheme {
  /** Main colour: name slam, transform ring, shield bar, dial while active. */
  color: number;
  light: number;
  dark: number;
  /** Signature particles (transform burst, swap-in). */
  burst: BurstKind;
  /** HUD label for the alien shield bar. */
  shieldLabel: string;
  slam: SlamStyle;
}

export interface FormTip {
  id: string;
  /** Uses control tokens ({J}, {K}, {UP}...). */
  text: string;
  ms: number;
  priority: number;
  /** The tip clears for good once this ability was used `count` times. */
  doneAfter?: { action: AbilityAction; count: number };
}

export interface FormTips {
  /** Shown the first time Ben becomes this alien in a run. */
  intro?: FormTip;
  /** Shown after a few kills in this form. */
  advanced?: FormTip & { afterKills: number };
}

/**
 * How a rival who copies Ben's forms (Kevin) fights as this one:
 * 'fire' aimed volleys, 'slam' leap slams, 'dash' streaks across the floor,
 * 'pounce' pounces on a marked spot, 'flyer' hovers and rains shots,
 * 'beam' fires a floor-skimming beam, 'bolt' plain energy volleys.
 */
export type CopyStyle = 'fire' | 'slam' | 'dash' | 'pounce' | 'flyer' | 'beam' | 'bolt';

export interface FormCopy {
  style: CopyStyle;
  /** Animation (after the prefix) for the wind-up, the strike, and (flyers) staying airborne. */
  tell: string;
  attack: string;
  air?: string;
  /** What Kevin shouts the first time he sees Ben turn into it (his buddy days). */
  cheer: string;
}

export interface FormDefinition {
  id: string;
  name: string;
  kind: 'human' | 'alien';
  /** Chapter in which the Omnitrix unlocks this alien (0 for human Ben). */
  unlockChapter: number;
  texture: string;
  animPrefix: string;
  /** Frame size and the frame row the feet rest on, to align the sprite with the physics body. */
  frame: { w: number; h: number; feetY: number };
  /** Its physics body, if not the shared one (Grey Matter is small enough for vents). */
  body?: { width: number; height: number };
  /** The sprite drawn bigger than its pixel sheet (ZENITH towers). Missing: 1. */
  scale?: number;
  motor: MotorStats;
  feel: FormFeel;
  /** Alien shield health; depleting it forces an early revert. 0 for human. */
  maxFormHealth: number;
  theme: FormTheme;
  hudIcon: string;
  /** Touch button icons for ATTACK and SPECIAL in this form. */
  touchIcons: { attack: string; special: string };
  quips: {
    transform: string[];
    /** The very first transformation of the game. */
    first?: string;
    revert: string[];
    /** Swapping into this alien mid-transformation. */
    swap?: string[];
    /**
     * Ben's reaction when the Omnitrix misfires and gives him THIS alien.
     * `wanted` is keyed by the alien he picked (one or more lines per pair);
     * `any` covers aliens added later that don't have a line yet.
     */
    misfire?: { wanted: Partial<Record<string, string[]>>; any: string[] };
  };
  tips: FormTips;
  /** The new-DNA card when the Omnitrix unlocks this alien in the story. */
  unlock?: { tagline: string; traits: readonly [string, string] };
  /** Move list for the pause screen, with control tokens ("{J} FIREBALL"). */
  moves: string[];
  audio: {
    /** Signature sound layered on the transformation boom. */
    transform?: SoundRecipe;
    /** Hero music layer while this form is active (null: the track's default layer). */
    music: MusicLayerSpec | null;
  };
  /** Textures and animations this form brings. Preload loads them with everything else. */
  art: { assets: AssetDef[]; anims: AnimDef[] };
  /** Coarse movement envelope for level reachability tests. */
  reach: Capabilities;
  /** How Kevin copies it (missing: plain energy volleys in its colour). */
  copy?: FormCopy;
  /**
   * Scales the damage the alien takes by where it came from: shots (lasers,
   * bolts, missiles) or contact (claws, slams, bodies). Missing: 1 for both.
   */
  damageScale?: { shot: number; contact: number };
  /**
   * Something in the watch doesn't want to let go (Ghostfreak): at timeout,
   * with this chance, the alien holds on for a moment longer and whispers.
   */
  hesitate?: FormHesitation;
  /** Lines the alien whispers in the corner of the screen while it's out (Ghostfreak). */
  whispers?: FormWhispers;
  /** How the form rides a mine cart in THE DEEP DIVE (missing: a plain shot in its colour, no special). */
  ride?: FormRide;
  /** How it swims (missing: like human Ben). */
  swim?: SwimStats;
  /** Out of water the Omnitrix runs down this many times faster (Ripjaws). Missing: 1. */
  landDrain?: number;
  createAbilities(): FormAbilities;
}

export interface FormHesitation {
  chance: number;
  minMs: number;
  maxMs: number;
  /** One of these is whispered as it holds on. */
  lines: readonly string[];
}

export interface FormWhispers {
  /** Whispered now and then while the form is out. */
  idle: readonly string[];
  /** Whispered as Ben transforms into it (sometimes). */
  arrive: readonly string[];
  /** Whispered after it lets go. */
  leave: readonly string[];
  /** A whisper every this many ms while it's out (a random point in the range). */
  everyMs: readonly [number, number];
}

/**
 * THE DEEP DIVE's cart: what ATTACK does from the cart ('shot' fires down
 * the lane, 'smash' breaks whatever is right ahead, 'strike' hits quickly
 * right ahead) and what SPECIAL does ('rocket' a big hop, 'brace' ploughs
 * through, 'boost' a burst of speed, 'senses' lights the dark, 'fly' a long
 * hover, 'merge' an armoured cart, 'phase' passes through, 'shield' reflects).
 */
export interface FormRide {
  attack: 'shot' | 'smash' | 'strike';
  special: 'rocket' | 'brace' | 'boost' | 'senses' | 'fly' | 'merge' | 'phase' | 'shield' | null;
  /** Texture of the form seen from behind, riding (frames: 0 idle, 1 attack, 2 duck). */
  back?: string;
  /** Colour of its shots and strikes. */
  color: number;
}
