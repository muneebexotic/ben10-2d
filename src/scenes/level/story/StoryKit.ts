import type Phaser from 'phaser';
import type { DamageOutcome, Player } from '../../../entities/Player';
import type { Damageable, Hazard } from '../../../entities/types';
import type { Projectiles } from '../../../entities/Projectiles';
import type { Drone, DroneWorld } from '../../../entities/enemies/Drone';
import type { BrainOpts } from '../../../entities/enemies/brains';
import type { Machine } from '../../../entities/tech/Machine';
import type { Telegraphs } from '../../../entities/enemies/Telegraphs';
import type { EnemyKind, LevelData } from '../../../levels/types';
import type { Fx } from '../../../systems/Fx';
import type { Controls } from '../../../systems/InputMap';
import type { Lighting } from '../../../systems/Lighting';
import type { TimeController } from '../../../systems/TimeController';
import type { TrackName } from '../../../systems/audio/Music';
import type { SpeechBubble } from '../../../ui/SpeechBubble';
import type { CameraRig } from '../CameraRig';
import type { Combat } from '../Combat';
import type { HighwayBackdrop } from '../HighwayBackdrop';
import type { HazardSystem } from '../Hazards';
import type { LevelWorld } from '../LevelWorld';
import type { OmnitrixController } from '../OmnitrixController';
import type { Tutorial } from '../Tutorial';
import type { Dialogue } from './Dialogue';
import type { GwenCompanion } from '../family/GwenCompanion';
import type { WaterProvider } from '../Swimming';
import type { RunStats } from '../../../systems/RunStats';
import type { ShadowBest } from '../../../systems/SaveSystem';

/**
 * A chapter's scripted moment (the opening drive, an alien unlocking, the
 * Rustbucket chase). The level updates it every frame and reads its flags.
 */
export interface SetPiece {
  update(dtMs: number, realDtMs: number, controls: Controls): void;
  /** Holds the run timer (and opens no pause menu: the pause button skips instead). */
  readonly cinematic: boolean;
  /** The watch has to behave: no misfires while this is true. */
  readonly storyLock: boolean;
  destroy(): void;
}

/** Everything a set piece may touch. Built by the level; set pieces never reach into LevelScene. */
export interface StoryKit {
  scene: Phaser.Scene;
  level: LevelData;
  world: LevelWorld;
  player: Player;
  fx: Fx;
  lighting: Lighting;
  time: TimeController;
  telegraph: Telegraphs;
  projectiles: Projectiles;
  combat: Combat;
  camera: CameraRig;
  speech: SpeechBubble;
  dialogue: Dialogue;
  tutorial: Tutorial;
  omni: OmnitrixController;
  droneWorld: DroneWorld;
  backdrop: HighwayBackdrop | null;
  /** Game time (pauses with hit-stop). */
  now(): number;
  /** The checkpoint this attempt started at (null: a fresh start). */
  readonly startCheckpoint: string | null;
  /** This attempt is a retry or a continue (the run's stats came along): skip what was already seen. */
  readonly continuing: boolean;
  /** Puts an alien on the dial for good: the file saves it, the HUD shows it. */
  unlockAlien(id: string): void;
  /** On the dial right now. */
  hasAlien(id: string): boolean;
  /** The level's intro drones fly in (Chapter 2's opening hands control over with them). */
  spawnIntroDrones(): void;
  /** A drone that joins the fight now. `roam`: free of its spawn leash (it follows the action). */
  spawnDrone(kind: EnemyKind, x: number, y: number, opts?: { roam?: boolean; delayMs?: number; brain?: BrainOpts }): Drone;
  /** Lights a (hidden) checkpoint: split, save point, banner. */
  reachCheckpoint(id: string): void;
  playMusic(track: TrackName): void;
  /** The HUD (and touch controls) show or hide; the Omnitrix dial with it. */
  setHud(visible: boolean): void;
  setLetterbox(visible: boolean): void;
  /** Ben fell somewhere he can't be (off the Rustbucket): hurt and put back at `x`, `feetY`. */
  rescue(x: number, feetY: number): void;
  /** A smoothie drops in from (x, y) and bounces onto the ground below. */
  dropSmoothy(x: number, y: number): void;
  /** Report damage a set piece dealt Ben directly (combo break, HUD, death). */
  onPlayerHurt(outcome: DamageOutcome): void;
  /** An enemy that isn't a drone went down (a convoy truck): stats, improvise bonus, tips. */
  onEnemyKilled(): void;
  /** An attack lands at game time `at` (a perfect transform window); cancel when it won't. */
  threat(key: object, at: number): void;
  cancelThreat(key: object): void;
  /** The lights are out between these world x positions (null: back on). */
  setDarkness(zone: { fromX: number; toX: number } | null): void;
  /** Solid tiles in this rect (tiles) crumble away for good (a collapsing floor). */
  collapse(rect: { x: number; y: number; w: number; h: number }): void;
  /** Empty tiles in this rect (tiles) turn solid for good (a cage's bars slamming down). */
  seal(rect: { x: number; y: number; w: number; h: number }): void;
  /** A machine from the level data by id (a door, a turret), if the level has machines. */
  machine(id: string): Machine | undefined;
  /** Lamps, signs and screens between these x positions (px) go dark for good. */
  powerOff(fromX: number, toX: number): void;
  /** The subway's trains run (or stop: the third rail is dead). */
  setTrains(running: boolean): void;
  /** The closest live enemy within `range` of (x, y), or null. */
  nearestEnemy(x: number, y: number, range: number): { x: number; y: number } | null;
  /** Missiles, blasts, rockfalls (Chapter 5's hunters use them). */
  hazards: HazardSystem | null;
  /** A chapter's own water (Act 3's tanks): every form swims in it (null: none). */
  setWater(provider: WaterProvider | null): void;
  /** A chapter achievement a set piece decides (CLUTCH MISFIRE). */
  achievement(id: string): void;
  /** A set piece's own thing to hit (a hunter, a net generator): Combat knows about it from now on, and hurts Ben with it if it's a hazard. */
  addTarget(t: Damageable, hazard?: Hazard): void;
  /** A whisper in the corner of the screen (the thing in the watch). */
  whisper(text: string): void;
  /** Another scene draws the world for a while (THE DEEP DIVE): the level's camera, lightmap and scenery stop drawing. */
  setWorldHidden(hidden: boolean): void;
  /** A set piece's prize card drops out at (x, y) (the dive's card, the high score). */
  payReward(reward: string, x: number, y: number): void;
  /** Gwen at Ben's side (Chapter 6, or a replay with her spells on), or null. */
  gwen: GwenCompanion | null;
  /** This run's stats, live (Chapter 10 counts its alarms and takedowns in them, so they survive a checkpoint restart). */
  runStats(): RunStats;
  /** A SHADOW RUN finished (Chapter 10): kept if it's the file's fastest on this difficulty. The previous best, or null. */
  recordShadowRun(ms: number, takedowns: number): ShadowBest | null;
}
