import { LONGWATCH, type LongwatchMove } from '../../../config/longwatch';

/** LONGWATCH's stages: 0 THE WATCHMAN, 1 THE TURNING, 2 LIGHTS OUT. */
export type LongwatchStage = 0 | 1 | 2;

export function stageFor(ratio: number): LongwatchStage {
  if (ratio <= LONGWATCH.stageAt[2]) return 2;
  if (ratio <= LONGWATCH.stageAt[1]) return 1;
  return 0;
}

/** His health at the start of a stage (a retry from its hidden checkpoint): rounded down so it starts inside it. */
export function stageStartHp(stage: LongwatchStage): number {
  return Math.floor(LONGWATCH.maxHp * LONGWATCH.stageAt[stage]);
}

export function moveAt(stage: LongwatchStage, n: number): LongwatchMove {
  const list = stage === 0 ? LONGWATCH.moves.watchman : stage === 1 ? LONGWATCH.moves.turning : LONGWATCH.moves.lightsOut;
  return list[((n % list.length) + list.length) % list.length];
}

/** How much of a hit gets through: the lamp takes it full (more when overheated), his coat turns most of it. */
export function hitMultiplier(onLamp: boolean, overheated: boolean, heavy: boolean): number {
  const M = LONGWATCH.multiplier;
  if (onLamp) return overheated ? M.overheated : M.lamp;
  return heavy ? M.heavy : M.coat;
}
