import { IRONCROWN, type IroncrownMove } from '../../../config/ironcrown';

/** IRONCROWN's stages: 0 THE CHALLENGE, 1 THE FORGE, 2 STARFALL. */
export type IroncrownStage = 0 | 1 | 2;

/** The stage for a share of his health. */
export function stageFor(ratio: number): IroncrownStage {
  if (ratio <= IRONCROWN.stageAt[2]) return 2;
  if (ratio <= IRONCROWN.stageAt[1]) return 1;
  return 0;
}

/** His health at the start of a stage (a retry from its hidden checkpoint): rounded down so it starts inside the stage. */
export function stageStartHp(stage: IroncrownStage): number {
  return Math.floor(IRONCROWN.maxHp * IRONCROWN.stageAt[stage]);
}

/** How a hit lands on him. */
export interface HitOn {
  /** He holds his shield (not torn away, not fused). */
  shielded: boolean;
  /** The hit comes from where he faces. */
  front: boolean;
  /** A heavy hit (a smash, a roll, a thrown thing, a heavy blow): it breaks his guard. */
  heavy: boolean;
  /** Bramble's snag: it tears the shield away. */
  snag: boolean;
  /** His guard is broken right now. */
  staggered: boolean;
  /** Fused with the core and it's open after a STARFALL. */
  coreOpen: boolean;
}

/** What a hit does: how much of it gets through, and whether it breaks his guard or tears his shield away. */
export function resolveHit(h: HitOn): { multiplier: number; guardBreak: boolean; disarm: boolean } {
  const M = IRONCROWN.multiplier;
  if (h.coreOpen) return { multiplier: M.core, guardBreak: false, disarm: false };
  if (h.staggered) return { multiplier: M.staggered, guardBreak: false, disarm: false };
  if (h.shielded && h.front) {
    if (h.snag) return { multiplier: M.blocked, guardBreak: false, disarm: true };
    if (h.heavy) return { multiplier: M.blocked, guardBreak: true, disarm: false };
    return { multiplier: M.blocked, guardBreak: false, disarm: false };
  }
  return { multiplier: h.front ? M.front : M.behind, guardBreak: false, disarm: false };
}

/** His next move in a stage, by how many he's made so far. */
export function moveAt(stage: IroncrownStage, n: number): IroncrownMove {
  const list = stage === 0 ? IRONCROWN.challenge : stage === 1 ? IRONCROWN.forgeMoves : IRONCROWN.starfallMoves;
  return list[((n % list.length) + list.length) % list.length];
}

/** The forge's channels flare in order along the floor, starting from the one nearest Ben. */
export function channelOrder(channels: readonly number[], benTile: number): number[] {
  const idx = channels.map((x, i) => ({ i, d: Math.abs(x + 1 - benTile) })).sort((a, b) => a.d - b.d);
  return idx.map((c) => c.i);
}

/** The ending's cues, in the order its lines send them (chapter10.ts). */
export const ENDING_CUES = ['glass', 'beam', 'count'] as const;
