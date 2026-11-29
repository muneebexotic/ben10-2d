import type Phaser from 'phaser';
import { CH7_HD } from '../../../config/chapter7';
import { HdMirror } from '../../../systems/hd/HdMirror';
import { cameraZoom } from '../../../systems/CameraZoom';
import { registerHdSkin, usePresentation } from '../../../systems/hd/Presentation';
import { ALL_ANIMS } from '../../preload/catalog';
import { castMirrorSpecs, castRig, makeCastArt } from '../../preload/cartoon/cast';
import { makeHdFont } from '../../preload/cartoon/font';
import { makeRigPortrait } from '../../preload/cartoon/portrait';
import { HD_PORTRAITS } from '../../preload/cartoon/portraitKeys';
import { VESPER_ANIMS } from '../../preload/cartoon/vesper/vesperSheets';
import { makeHudIcons } from '../../preload/cartoon/plumber/hudIcons';
import { makeHudProps } from '../../preload/cartoon/plumber/hudProps';
import { makeFamilyPortraits } from '../../preload/cartoon/plumber/familyPortraits';
import { plumberArtRes } from '../plumber/presentation';

/** Texels per game pixel for Chapter 9's art: the same HD resolution as Chapters 7 and 8 (one rule for every Act 3 chapter). */
export function vesperArtRes(game: Phaser.Game): number {
  return plumberArtRes(game);
}

/**
 * Chapter 9 opens its level in the HD look, as Chapters 7 and 8 do: the
 * cast's rigs, the HUD's HD twins (the owner's icons and props, the family's
 * portraits), UMBRA's portrait painted from his rig, the render scale up and
 * every character drawn by its rig.
 */
export function enterVesper(scene: Phaser.Scene): HdMirror {
  const res = vesperArtRes(scene.game);
  makeCastArt(scene, res, 9);
  makeRigPortrait(scene, HD_PORTRAITS.umbra, castRig('umbra'), { clip: 'talk', t: 0.25, cx: 2, cy: -62, scale: 0.95, bg: 0x0e0a22, glow: 0xb8a0ff }, res);
  const twins = [...makeHudIcons(scene, res), ...makeHudProps(scene, res), ...makeFamilyPortraits(scene, res)];
  registerHdSkin({ textures: twins, font: makeHdFont(scene, res) });
  usePresentation(scene, true);
  scene.cameras.main.setRoundPixels(false);
  cameraZoom.base = CH7_HD.zoom;
  scene.cameras.main.setZoom(CH7_HD.zoom);
  const mirror = new HdMirror(scene);
  for (const { texture, spec } of castMirrorSpecs([...ALL_ANIMS, ...VESPER_ANIMS])) mirror.register(texture, spec);
  return mirror;
}
