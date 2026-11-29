import type { AnimDef, AssetDef } from '../../assetTypes';
import { ARBALIST_CARTOON, SENTINEL_CARTOON, SHIELDBEARER_CARTOON, SQUIRE_CARTOON } from '../../../../config/cartoon/keep';

/**
 * Chapter 10's knights only ever appear in HD: each one's game sheet is a blank
 * frame strip that carries its animations (names, frames, timing) for the game
 * to drive, and its cartoon rig draws it (HdMirror).
 */
export const KEEP_TEX = {
  squire: SQUIRE_CARTOON.sheets[0].texture,
  shieldbearer: SHIELDBEARER_CARTOON.sheets[0].texture,
  arbalist: ARBALIST_CARTOON.sheets[0].texture,
  sentinel: SENTINEL_CARTOON.sheets[0].texture,
} as const;

const blank = (key: string, frame: { w: number; h: number }, frames: number): AssetDef => ({ key, frameWidth: frame.w, frameHeight: frame.h, frames, draw: () => undefined });

/** Animations for one sheet, each given its own run of frames: [name, frame count, fps, repeat]. */
function anims(texture: string, kind: string, list: ReadonlyArray<readonly [string, number, number, number]>): { anims: AnimDef[]; frames: number } {
  const out: AnimDef[] = [];
  let at = 0;
  for (const [name, n, fps, repeat] of list) {
    out.push({ key: `${kind}-${name}`, texture, frames: Array.from({ length: n }, (_, i) => at + i), frameRate: fps, repeat });
    at += n;
  }
  return { anims: out, frames: at };
}

const SQ = anims(KEEP_TEX.squire, 'squire', [
  ['idle', 3, 2, -1], ['walk', 4, 5, -1], ['run', 4, 8, -1], ['look', 2, 2, -1], ['alert', 2, 6, 0], ['tell', 2, 4, 0],
  ['lunge', 2, 8, 0], ['block', 1, 2, -1], ['stagger', 2, 5, 0], ['ko', 2, 3, 0],
]);
const SB = anims(KEEP_TEX.shieldbearer, 'shieldbearer', [
  ['idle', 3, 2, -1], ['walk', 4, 4, -1], ['plant', 2, 3, 0], ['charge', 4, 9, -1], ['dazed', 2, 3, -1], ['block', 1, 2, -1], ['stagger', 2, 5, 0],
  ['bareIdle', 3, 2, -1], ['bareWalk', 4, 5, -1], ['bareTell', 2, 4, 0], ['bareSwing', 2, 7, 0], ['ko', 2, 3, 0],
]);
const AR = anims(KEEP_TEX.arbalist, 'arbalist', [['idle', 3, 2, -1], ['aim', 2, 3, -1], ['shoot', 2, 8, 0], ['reload', 3, 4, -1], ['stagger', 2, 5, 0], ['ko', 2, 3, 0]]);
const SE = anims(KEEP_TEX.sentinel, 'sentinel', [
  ['dormant', 1, 1, -1], ['idle', 3, 2, -1], ['wake', 3, 4, 0], ['walk', 4, 4, -1], ['tell', 2, 3, 0], ['sweep', 2, 7, 0], ['stagger', 2, 5, 0], ['ko', 3, 4, 0],
]);

export const KEEP_ASSETS: readonly AssetDef[] = [
  blank(KEEP_TEX.squire, SQUIRE_CARTOON.sheets[0].frame, SQ.frames),
  blank(KEEP_TEX.shieldbearer, SHIELDBEARER_CARTOON.sheets[0].frame, SB.frames),
  blank(KEEP_TEX.arbalist, ARBALIST_CARTOON.sheets[0].frame, AR.frames),
  blank(KEEP_TEX.sentinel, SENTINEL_CARTOON.sheets[0].frame, SE.frames),
];

export const KEEP_ANIMS: readonly AnimDef[] = [...SQ.anims, ...SB.anims, ...AR.anims, ...SE.anims];
