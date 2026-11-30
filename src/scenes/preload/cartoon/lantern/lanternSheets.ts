import type { AnimDef, AssetDef } from '../../assetTypes';
import { ANVIL_CARTOON, BELLOWS_CARTOON, LAMPLIGHTER_CARTOON, TINKER_CARTOON } from '../../../../config/cartoon/lantern';

/**
 * Chapter 11's machines only ever appear in HD: each one's game sheet is a
 * blank frame strip that carries its animations (names, frames, timing) for
 * the game to drive, and its cartoon rig draws it (HdMirror).
 */
export const LANTERN_TEX = {
  tinker: TINKER_CARTOON.sheets[0].texture,
  lamplighter: LAMPLIGHTER_CARTOON.sheets[0].texture,
  bellows: BELLOWS_CARTOON.sheets[0].texture,
  anvil: ANVIL_CARTOON.sheets[0].texture,
} as const;

const blank = (key: string, frame: { w: number; h: number }, frames: number): AssetDef => ({ key, frameWidth: frame.w, frameHeight: frame.h, frames, draw: () => undefined });

const anim = (texture: string, kind: string, name: string, frames: readonly number[], frameRate: number, repeat = -1): AnimDef => ({ key: `${kind}-${name}`, texture, frames, frameRate, repeat });

export const LANTERN_ASSETS: readonly AssetDef[] = [
  blank(LANTERN_TEX.tinker, TINKER_CARTOON.sheets[0].frame, 10),
  blank(LANTERN_TEX.lamplighter, LAMPLIGHTER_CARTOON.sheets[0].frame, 10),
  blank(LANTERN_TEX.bellows, BELLOWS_CARTOON.sheets[0].frame, 10),
  blank(LANTERN_TEX.anvil, ANVIL_CARTOON.sheets[0].frame, 12),
];

const Ti = LANTERN_TEX.tinker;
const La = LANTERN_TEX.lamplighter;
const Be = LANTERN_TEX.bellows;
const An = LANTERN_TEX.anvil;

export const LANTERN_ANIMS: readonly AnimDef[] = [
  // Every enemy plays its idle as it spawns: the rigs alias it to their resting clip.
  anim(Ti, 'tinker', 'idle', [0, 1, 2], 4),
  anim(Ti, 'tinker', 'run', [3, 4], 8),
  anim(Ti, 'tinker', 'crouch', [5, 6], 6),
  anim(Ti, 'tinker', 'hop', [7], 1),
  anim(Ti, 'tinker', 'dazed', [8, 9], 4),
  anim(La, 'lamplighter', 'idle', [0, 1, 2], 2),
  anim(La, 'lamplighter', 'walk', [3, 4], 4),
  anim(La, 'lamplighter', 'aim', [5, 6], 4),
  anim(La, 'lamplighter', 'fire', [7], 1),
  anim(La, 'lamplighter', 'dazed', [8, 9], 2),
  anim(Be, 'bellows', 'idle', [0, 1, 2], 2),
  anim(Be, 'bellows', 'inhale', [3, 4, 5], 4, 0),
  anim(Be, 'bellows', 'blow', [6, 7], 8),
  anim(Be, 'bellows', 'dazed', [8, 9], 2),
  anim(An, 'anvil', 'idle', [0, 1, 2], 2),
  anim(An, 'anvil', 'walk', [3, 4, 5, 6], 5),
  anim(An, 'anvil', 'raise', [7, 8], 2, 0),
  anim(An, 'anvil', 'slam', [9], 1),
  anim(An, 'anvil', 'dazed', [10, 11], 2),
];
