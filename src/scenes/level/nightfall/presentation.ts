import type Phaser from 'phaser';
import { CH7_HD } from '../../../config/chapter7';
import { HdMirror } from '../../../systems/hd/HdMirror';
import { cameraZoom } from '../../../systems/CameraZoom';
import { registerHdSkin, usePresentation } from '../../../systems/hd/Presentation';
import { ALL_ANIMS } from '../../preload/catalog';
import { castMirrorSpecsOf, castRig, makeCastArtOf } from '../../preload/cartoon/cast';
import { makeRigPortrait } from '../../preload/cartoon/portrait';
import { HD_PORTRAITS } from '../../preload/cartoon/portraitKeys';
import { makeHdFont } from '../../preload/cartoon/font';
import { makeIroncrownGear } from '../../preload/cartoon/keep/keepArt';
import { makeNightfallArt } from '../../preload/cartoon/fleet/nightfallArt';
import type { AnimDef } from '../../preload/assetTypes';
import { makeThousandPortrait } from '../lantern/presentation';
import { plumberArtRes } from '../plumber/presentation';

/**
 * The rigs Chapter 12 paints: its own cast (IRONCROWN, the fleet) and the original aliens on the dial. Every
 * design here is the game's own.
 *
 * SLOT (owner): the HD look for Ben, his family and the show's aliens (their shared rigs, and the cutouts in
 * `chapters/ch12.ts`) is the owner's to opt in here; until then they keep the game's base sprites in this chapter.
 */
export const CH12_CAST: readonly string[] = ['ricochet', 'bramble', 'ironcrown', 'trooper', 'seeker', 'breacher', 'lens'];

/**
 * Chapter 12 opens its level in the HD look like Chapters 10 and 11 (the render scale up, the HD font, the camera's
 * HD zoom), with its own cast drawn by their rigs. The world around the lane is three.js (NightfallWorld).
 */
export function enterNightfall(scene: Phaser.Scene, anims: readonly AnimDef[]): HdMirror {
  const res = plumberArtRes(scene.game);
  makeCastArtOf(scene, res, CH12_CAST);
  makeIroncrownGear(scene, res);
  makeNightfallArt(scene, res);
  makeRigPortrait(scene, HD_PORTRAITS.ironcrown, castRig('ironcrown'), { clip: 'talk', t: 0.25, cx: 0, cy: -46, scale: 1.05, bg: 0x141826, glow: 0x4ae8d8 }, res);
  makeThousandPortrait(scene, HD_PORTRAITS.thousand, res);
  registerHdSkin({ textures: [], font: makeHdFont(scene, res) });
  usePresentation(scene, true);
  scene.cameras.main.setRoundPixels(false);
  cameraZoom.base = CH7_HD.zoom;
  scene.cameras.main.setZoom(CH7_HD.zoom);
  const mirror = new HdMirror(scene);
  for (const { texture, spec } of castMirrorSpecsOf(CH12_CAST, [...ALL_ANIMS, ...anims])) mirror.register(texture, spec);
  return mirror;
}
