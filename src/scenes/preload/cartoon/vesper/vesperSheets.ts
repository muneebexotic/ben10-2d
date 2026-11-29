import type { AnimDef, AssetDef } from '../../assetTypes';
import { CROW_CARTOON, ORRERY_CARTOON, ROCKER_CARTOON, SHADE_CARTOON } from '../../../../config/cartoon/vesper';

/**
 * Chapter 9's enemies only ever appear in HD: each one's game sheet is a blank
 * frame strip that carries its animations (names, frames, timing) for the game
 * to drive, and its cartoon rig draws it (HdMirror).
 */
export const VESPER_TEX = {
  shade: SHADE_CARTOON.sheets[0].texture,
  crow: CROW_CARTOON.sheets[0].texture,
  rocker: ROCKER_CARTOON.sheets[0].texture,
  orrery: ORRERY_CARTOON.sheets[0].texture,
} as const;

const blank = (key: string, frame: { w: number; h: number }, frames: number): AssetDef => ({ key, frameWidth: frame.w, frameHeight: frame.h, frames, draw: () => undefined });

const anim = (texture: string, kind: string, name: string, frames: readonly number[], frameRate: number, repeat = -1): AnimDef => ({ key: `${kind}-${name}`, texture, frames, frameRate, repeat });

export const VESPER_ASSETS: readonly AssetDef[] = [
  blank(VESPER_TEX.shade, SHADE_CARTOON.sheets[0].frame, 10),
  blank(VESPER_TEX.crow, CROW_CARTOON.sheets[0].frame, 9),
  blank(VESPER_TEX.rocker, ROCKER_CARTOON.sheets[0].frame, 9),
  blank(VESPER_TEX.orrery, ORRERY_CARTOON.sheets[0].frame, 9),
];

const Sh = VESPER_TEX.shade;
const Cr = VESPER_TEX.crow;
const Ro = VESPER_TEX.rocker;
const Or = VESPER_TEX.orrery;

export const VESPER_ANIMS: readonly AnimDef[] = [
  anim(Sh, 'shade', 'drift', [0, 1, 2, 3], 3),
  // Every enemy plays its idle as it spawns (a boss's adds too): the rigs alias it to their resting clip.
  anim(Sh, 'shade', 'idle', [0, 1, 2, 3], 3),
  anim(Sh, 'shade', 'tell', [4, 5], 3, 0),
  anim(Sh, 'shade', 'claw', [6, 7], 6, 0),
  anim(Sh, 'shade', 'burn', [8, 9], 5),
  anim(Cr, 'crow', 'perch', [0, 1, 2], 2),
  anim(Cr, 'crow', 'idle', [0, 1, 2], 2),
  anim(Cr, 'crow', 'rear', [3, 4], 4, 0),
  anim(Cr, 'crow', 'dive', [5, 6], 6),
  anim(Cr, 'crow', 'fly', [7, 8], 6),
  anim(Ro, 'rocker', 'idle', [0, 1, 2], 2),
  anim(Ro, 'rocker', 'windup', [3, 4], 4),
  anim(Ro, 'rocker', 'charge', [5, 6], 8),
  anim(Ro, 'rocker', 'dazed', [7, 8], 3),
  anim(Or, 'orrery', 'idle', [0, 1, 2], 1),
  anim(Or, 'orrery', 'spin', [3, 4], 5),
  anim(Or, 'orrery', 'fling', [5, 6], 6, 0),
  anim(Or, 'orrery', 'broken', [7, 8], 2),
];
