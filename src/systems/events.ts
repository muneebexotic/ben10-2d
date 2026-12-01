import type { DrinkLook } from '../entities/props/Pickup';
import type { OmnitrixState, RevertReason } from './Omnitrix';
import type { TouchMode } from './SaveSystem';
import type { SplitResult } from './Splits';
import type { RunStats } from './RunStats';
import type { TrainingOptions } from './TrainingState';
import type { EnemyKind } from '../levels/types';
import type { DifficultyId } from '../config/difficulty';
import type { SpellId } from '../config/gwen';

export interface OmnitrixTick {
  state: OmnitrixState;
  acquired: boolean;
  selectedId: string | null;
  activeId: string | null;
  timeRatio: number;
  timeRemainingMs: number;
  cooldownProgress: number;
  warning: boolean;
  jammed: boolean;
  /** Aliens on the dial, in order. */
  unlocked: readonly string[];
  /** Pressing transform now would swap to the selected alien. */
  canSwap: boolean;
  /** The alien timer is frozen (Training). */
  frozen: boolean;
  /** After a misfire: the next swap is the half-price fix. */
  fixOwed: boolean;
  /** Aliens on the dial whose DNA was stolen (unusable for now). */
  blocked: readonly string[];
  /** Of those, the ones lost for good (Chapter 9 on: the ghost alien's DNA). */
  lost: readonly string[];
  /** The alien timer runs this many times faster right now (Ripjaws on dry land), 1 normally. */
  drain: number;
}

/** Breath under water (Act 3): what's left, 0..1, while the head is under or refilling; null when there's nothing to show. */
export interface BreathTick {
  ratio: number;
  /** Under water right now (the ring drains), or refilling at the surface. */
  under: boolean;
}

export interface BannerPayload {
  title: string;
  subtitle?: string;
  color?: number;
  durationMs?: number;
  style?: 'slam' | 'soft' | 'boss';
}

/** Every cross-scene message. Payload types are enforced by EventBus. */
export interface GameEvents {
  'player:health': { hp: number; max: number; delta: number };
  'player:formHealth': { hp: number; max: number; visible: boolean; delta: number; formId: string };
  'player:died': undefined;
  'omnitrix:acquired': undefined;
  'omnitrix:tick': OmnitrixTick;
  'swim:breath': BreathTick | null;
  'omnitrix:dial': { selectedId: string; index: number; count: number; direction: 1 | -1 };
  'omnitrix:warning': { secondsLeft: number };
  'omnitrix:ready': undefined;
  'omnitrix:denied': { reason: 'cooldown' | 'jammed' | 'busy' | 'lowTime' | 'stolen' | 'lost' | 'cramped' };
  /** Kevin absorbed an alien's DNA (its dial slot goes dark), or it came back. */
  'omnitrix:stolen': { alienId: string; stolen: boolean };
  /** Kevin's copy meter: every alien he has data on, its copy level (0-3), and the one he's copying now. */
  'boss:copies': { list: ReadonlyArray<{ id: string; level: number }>; current: string | null };
  /** `swap`: changed alien mid-transformation instead of transforming from human. `fix`: the half-price swap owed after a misfire. */
  'alien:transformed': { alienId: string; name: string; wrong: boolean; first: boolean; swap: boolean; fix?: boolean };
  /** The record-scratch moment of a misfire: Ben wanted one alien and got another. */
  'alien:misfire': { wantedId: string; gotId: string; swap: boolean; line: string };
  /** An achievement was just unlocked (the HUD shows a toast). */
  'achievement:unlocked': { id: string };
  /** A KO as the misfired alien: rolling with it paid out. */
  'omnitrix:improvised': { bonusMs: number; alienId: string };
  /** A swap entrance move hit something. */
  'alien:swapStrike': { alienId: string; hits: number };
  'alien:reverted': { alienId: string; reason: RevertReason };
  'omnitrix:perfect': { bonusMs: number; count: number };
  /** Past its time, the alien is holding on for `ms` more (Ghostfreak). */
  'omnitrix:hesitating': { alienId: string; ms: number };
  /** The forced misfire's fix swap is held back: `ms` left (0 when it's free again). */
  'omnitrix:fixHeld': { ms: number };
  'combo:update': { count: number; best: number; forms: readonly string[] };
  /** A new form joined a live combo (2 or more forms in it). */
  'combo:tag': { forms: readonly string[]; refundMs: number };
  'combo:drop': { count: number };
  /** A thrown enemy bowled over `hits` others. */
  'hud:strike': { hits: number };
  /** A line under the run timer for a challenge running this run (SHADOW RUN), or null to clear it. `lost` flashes it red and fades it. */
  'hud:runTag': { text: string | null; color?: number; lost?: boolean };
  /** XLR8's dash cut `count` enemies at once: a comic-panel freeze. `x`/`y` are screen coordinates of XLR8. */
  /** A new alien's DNA lands in the Omnitrix: the scanning card, its reveal, then it clears. */
  'hud:unlock': { alienId: string; stage: 'scan' | 'reveal' | 'hide' };
  'hud:comicPanel': { count: number; x: number; y: number; dir: 1 | -1; color: number; ms: number };
  /** `reachableCards`: cards that exist this run; the rest of `totalCards` wait behind a later alien. */
  'stats:update': { timeMs: number; enemiesDefeated: number; cards: number; totalCards: number; reachableCards: number };
  'card:collected': { id: string; found: number; total: number };
  /** The level pauses for a find: a new card (with the album and chapter counts), or a file's first drink of a kind. The HUD answers with `reveal:done`. */
  'card:reveal': { id: string; found: number; total: number; album: number; albumTotal: number };
  'drink:reveal': { look: DrinkLook; heal: number };
  'reveal:done': undefined;
  /** A full-screen card over the paused level: the touch controls step aside (a tap anywhere closes it). */
  'hud:modal': { open: boolean };
  /** Gwen's spells for the HUD and the touch button: which she knows, how charged (0-1), whether she's here to cast. */
  'gwen:state': { present: boolean; known: readonly SpellId[]; charge: readonly number[] };
  'gwen:cast': { spell: SpellId };
  /** Gwen learned a spell (Chapter 6): the HUD shows how to cast it. */
  'gwen:learned': { spell: SpellId };
  'hud:split': SplitResult;
  'hud:prompt': { id: string; text: string; priority?: number };
  'hud:promptClear': { id: string };
  'hud:banner': BannerPayload;
  'hud:letterbox': { visible: boolean };
  /** `mood`: the face the portrait shows, where the chapter drew one (Chapter 7's family). */
  'hud:dialog': { speaker: string; text: string; color: number; voicePitch?: number; skip?: boolean; portrait?: string; mood?: string };
  'hud:dialogClear': undefined;
  /** A picture under the dialogue box while a line plays (a texture key), or null to take it away (Chapter 7's surface camera). */
  'hud:still': { key: string | null };
  /** The line being typed shows in full at once (the player pressed to read on). */
  'hud:dialogFill': undefined;
  /** A line with a cue started: the set piece on screen acts on it (Chapter 8's ending drops Max's cage on his line). */
  'story:cue': { cue: string };
  /** A whisper in the corner of the screen (Ghostfreak). */
  'hud:whisper': { text: string; color: number };
  /** The watch's self-destruct countdown under the dial (Chapter 11): null hides it; `warn` fills the ring (0-1) before a pulse. */
  'hud:countdown': { text: string | null; warn: number; pulse: boolean };
  'hud:visible': { visible: boolean; omnitrix?: boolean };
  /** Control prompts held back while a full-screen overlay (a puzzle, the tower) has the screen. */
  'hud:promptMute': { muted: boolean };
  'hud:omnitrixSymbol': { color: number; big: boolean };
  'boss:show': { name: string; subtitle: string };
  'boss:health': { ratio: number; phase: number };
  'boss:hide': undefined;
  'level:complete': { stats: RunStats };
  /** The player quit a level from the pause menu: save where Continue picks up. */
  'level:quit': undefined;
  'hud:reset': undefined;
  /** The HUD scene finished creating and wants the current state. */
  'hud:ready': undefined;
  'audio:muted': { muted: boolean };
  /** The page was hidden or the phone turned to portrait: open the pause menu if a level is playing. */
  'system:pause': undefined;
  'input:mode': { kind: 'keyboard' | 'touch' };
  'settings:changed': { reduceFlashing: boolean; shake: number; touchControls: TouchMode };
  /** The active file's difficulty changed (Settings). Gameplay applies it live. */
  'difficulty:changed': { id: DifficultyId };
  /** Training menu: spawn one enemy, clear them all, or change the sandbox switches. */
  'training:spawn': { kind: EnemyKind };
  'training:clear': undefined;
  'training:options': TrainingOptions;
  /** The SUMO SLAMMERS mini-game ended (story reacts: Kevin's pride, or his gloating). */
  'arcade:result': { won: boolean };
}

export type GameEventName = keyof GameEvents;
