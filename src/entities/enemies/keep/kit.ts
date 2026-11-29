import type { Drone } from '../Drone';

/**
 * What Chapter 10's knights know beyond the drone world, filled in by the
 * chapter's systems (`KeepSystems`): how Ben looks to a guard right now (his
 * form's visibility, hidden or not), torchlight, line of sight, the alarm in
 * each ward, dead torches to relight, and the castle waking after the vault.
 * Outside Chapter 10 it stays inert and the knights fight as plain enemies.
 */
export interface KeepEnv {
  /** In Chapter 10 (the stealth rules apply). */
  active: boolean;
  /** Ben can't be seen right now (still in a hiding spot, or rooted as a shrub). */
  hidden: boolean;
  /** How visible Ben's form is right now (FORM_VISIBILITY, a blur, a rolling ball). */
  visibility: number;
  /** Lit by a torch at (x, y). */
  torchlitAt: ((x: number, y: number) => boolean) | null;
  /** Nothing solid between two points (a guard can't see through walls). */
  clear: ((x0: number, y0: number, x1: number, y1: number) => boolean) | null;
  /** The alarm is ringing in the ward at world x. */
  alarmAt: ((x: number) => boolean) | null;
  /** A guard who saw Ben raises the alarm in his ward. */
  raiseAlarm: ((d: Drone) => void) | null;
  /** The nearest dead torch within `range` of (x, y) no one is already relighting, or null. */
  deadTorch: ((x: number, y: number, range: number) => { id: string; x: number; y: number } | null) | null;
  /** A guard relights a torch. */
  relight: ((id: string) => void) | null;
  /** A knight went down: quietly (a takedown) or not (the systems leave him lying there a moment). */
  onDown: ((d: Drone, takedown: boolean) => void) | null;
  /** A word over a knight's head (CLANK!, CRACK!). */
  pop: ((x: number, y: number, text: string, color: number) => void) | null;
  /** A shieldbearer's shield, torn away or broken, falls at (x, y). */
  dropShield: ((x: number, y: number, facing: 1 | -1) => void) | null;
  /** The last noise (a fight, a breaking thing): where and when (game ms). */
  noise: { x: number; y: number; at: number };
  /** The whole castle is awake (after the vault): every knight hunts, the sentinels march. */
  awake: boolean;
  /** Every knight alive (the systems draw their lantern cones and meters). */
  readonly guards: Set<Drone>;
}

export const keepEnv: KeepEnv = {
  active: false,
  hidden: false,
  visibility: 1,
  torchlitAt: null,
  clear: null,
  alarmAt: null,
  raiseAlarm: null,
  deadTorch: null,
  relight: null,
  onDown: null,
  pop: null,
  dropShield: null,
  noise: { x: 0, y: 0, at: -Infinity },
  awake: false,
  guards: new Set(),
};

/** Back to the start (a level ending, or a new one starting). */
export function resetKeepEnv(): void {
  keepEnv.active = false;
  keepEnv.hidden = false;
  keepEnv.visibility = 1;
  keepEnv.torchlitAt = null;
  keepEnv.clear = null;
  keepEnv.alarmAt = null;
  keepEnv.raiseAlarm = null;
  keepEnv.deadTorch = null;
  keepEnv.relight = null;
  keepEnv.onDown = null;
  keepEnv.pop = null;
  keepEnv.dropShield = null;
  keepEnv.noise.at = -Infinity;
  keepEnv.awake = false;
  keepEnv.guards.clear();
}
