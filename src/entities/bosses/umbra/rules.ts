import { UMBRA, type UmbraMove } from '../../../config/umbra';

/** UMBRA's stages: 0 NIGHTFALL, 1 POSSESSION, 2 FIRST LIGHT. */
export type UmbraStage = 0 | 1 | 2;

/** The stage for a share of his health. */
export function stageFor(ratio: number): UmbraStage {
  if (ratio <= UMBRA.stageAt[2]) return 2;
  if (ratio <= UMBRA.stageAt[1]) return 1;
  return 0;
}

/** His health at the start of a stage (a retry from that stage's hidden checkpoint). */
export function stageStartHp(stage: UmbraStage): number {
  // Down, never up: a retry must start inside the stage, not on its edge.
  return Math.floor(UMBRA.maxHp * UMBRA.stageAt[stage]);
}

/** What he's doing when a hit lands, for how much it hurts him. */
export interface HitState {
  /** The spot he's at is lit (a lamp, Heatblast, lightning, Gwen's reveal, the sun). */
  lit: boolean;
  /** Spent after his scream (the punish window). */
  spent: boolean;
  /** Thrown out of a possessed thing, dazed. */
  dazed: boolean;
  /** Spread over the slit, his shard open underneath. */
  covering: boolean;
}

/**
 * The multiplier on a hit: he's only solid in light, so in the dark a hit barely scratches him; his punish windows
 * (spent, dazed, the shard while covering) hurt most. Nothing ever makes him immune: any alien can win.
 */
export function damageMultiplier(s: HitState): number {
  const M = UMBRA.multiplier;
  if (s.covering) return M.shard;
  if (s.dazed) return M.dazed;
  if (s.spent) return M.spent;
  return s.lit ? M.lit : M.dark;
}

/** His next move in a stage, by how many he's made so far (stage 2's moves are the possessed things'). */
export function moveAt(stage: UmbraStage, n: number): UmbraMove {
  const list = stage === 2 ? UMBRA.firstLight.moves : UMBRA.nightfall;
  return list[((n % list.length) + list.length) % list.length];
}

/** How much a hit on the crank opens the slit (0..1 more). */
export function crankStep(kind: string, heavy: boolean): number {
  const F = UMBRA.firstLight;
  if (kind === 'tech') return F.perTech;
  if (kind === 'smash' || heavy) return F.perSmash;
  return F.perHit;
}

/** The way the mirror throws the sun when it's hit from `fromX`: away from whoever hit it. */
export function rayDirection(fromX: number, mirrorX: number): 1 | -1 {
  return fromX <= mirrorX ? 1 : -1;
}

/** The sunbeam's width for how open the slit is (0..1): nothing until it's open a crack. */
export function beamWidth(open: number): number {
  const k = Math.max(0, Math.min(1, (open - 0.1) / 0.9));
  return UMBRA.firstLight.beamWidth * k;
}

/** The ending's cues, in the order its lines send them (chapter9.ts). */
export const ENDING_CUES = ['max', 'red'] as const;
