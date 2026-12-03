import type { AnimDef, AssetDef } from '../../assetTypes';
import { BREACHER_CARTOON, LENS_CARTOON, SEEKER_CARTOON, TROOPER_CARTOON } from '../../../../config/cartoon/fleet';

/**
 * Chapter 12's fleet only ever appears in HD: each machine's game sheet is a
 * blank frame strip carrying its animations for the game to drive, and its
 * cartoon rig draws it (HdMirror).
 */
export const FLEET_TEX = {
  trooper: TROOPER_CARTOON.sheets[0].texture,
  seeker: SEEKER_CARTOON.sheets[0].texture,
  breacher: BREACHER_CARTOON.sheets[0].texture,
  lens: LENS_CARTOON.sheets[0].texture,
} as const;

const blank = (key: string, frame: { w: number; h: number }, frames: number): AssetDef => ({ key, frameWidth: frame.w, frameHeight: frame.h, frames, draw: () => undefined });

const anim = (texture: string, kind: string, name: string, frames: readonly number[], frameRate: number, repeat = -1): AnimDef => ({ key: `${kind}-${name}`, texture, frames, frameRate, repeat });

export const FLEET_ASSETS: readonly AssetDef[] = [
  blank(FLEET_TEX.trooper, TROOPER_CARTOON.sheets[0].frame, 14),
  blank(FLEET_TEX.seeker, SEEKER_CARTOON.sheets[0].frame, 8),
  blank(FLEET_TEX.breacher, BREACHER_CARTOON.sheets[0].frame, 8),
  blank(FLEET_TEX.lens, LENS_CARTOON.sheets[0].frame, 8),
];

const Tr = FLEET_TEX.trooper;
const Se = FLEET_TEX.seeker;
const Br = FLEET_TEX.breacher;
const Le = FLEET_TEX.lens;

export const FLEET_ANIMS: readonly AnimDef[] = [
  // Every enemy plays its idle as it spawns: the rigs alias it to their resting clip.
  anim(Tr, 'trooper', 'idle', [0, 1], 3),
  anim(Tr, 'trooper', 'walk', [2, 3, 4, 5], 6),
  anim(Tr, 'trooper', 'aim', [6, 7], 4),
  anim(Tr, 'trooper', 'fire', [8], 1),
  anim(Tr, 'trooper', 'bashTell', [9, 10], 6),
  anim(Tr, 'trooper', 'bash', [11], 1),
  anim(Tr, 'trooper', 'dazed', [12, 13], 3),
  anim(Se, 'seeker', 'idle', [0, 1, 2], 4),
  anim(Se, 'seeker', 'tell', [3, 4], 6),
  anim(Se, 'seeker', 'fire', [5], 1),
  anim(Se, 'seeker', 'dazed', [6, 7], 4),
  anim(Br, 'breacher', 'idle', [0, 1, 2], 3),
  anim(Br, 'breacher', 'fall', [3], 1),
  anim(Br, 'breacher', 'open', [4, 5], 3),
  anim(Br, 'breacher', 'dazed', [6, 7], 4),
  anim(Le, 'lens', 'idle', [0, 1, 2], 2),
  anim(Le, 'lens', 'tell', [3, 4], 6),
  anim(Le, 'lens', 'vent', [5], 1),
  anim(Le, 'lens', 'dazed', [6, 7], 2),
];
