import { NIGHTFALL_BOSS, type NightfallMove } from '../../../config/nightfallBoss';

/** NIGHTFALL's stages: 0 THE SIPHON, 1 THE FALL, 2 ZENITH. */
export type NightfallStage = 0 | 1 | 2;

export function stageFor(ratio: number): NightfallStage {
  if (ratio <= NIGHTFALL_BOSS.stageAt[2]) return 2;
  if (ratio <= NIGHTFALL_BOSS.stageAt[1]) return 1;
  return 0;
}

/** Its health at the start of a stage (a retry from its hidden checkpoint): rounded down so it starts inside it. */
export function stageStartHp(stage: NightfallStage): number {
  return Math.floor(NIGHTFALL_BOSS.maxHp * NIGHTFALL_BOSS.stageAt[stage]);
}

export function moveAt(stage: NightfallStage, n: number): NightfallMove {
  const B = NIGHTFALL_BOSS;
  const list: readonly NightfallMove[] = stage === 0 ? B.siphon.moves : stage === 1 ? B.fall.moves : B.zenith.moves;
  return list[((n % list.length) + list.length) % list.length];
}

/** How much of a hit on the siphon core gets through: armour, plus a share for each shutter the lenses opened. */
export function coreMultiplier(shuttersOpen: number): number {
  const B = NIGHTFALL_BOSS;
  return Math.min(1, B.armour + B.siphon.perShutter * Math.max(0, Math.min(3, shuttersOpen)));
}

/** The lowest health the boss may be knocked to in a stage (the next stage starts there, never skipped past). */
export function stageFloor(stage: NightfallStage): number {
  return stage === 2 ? 0 : stageStartHp((stage + 1) as NightfallStage);
}
