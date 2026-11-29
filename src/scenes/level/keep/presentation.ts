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
import { KEEP_ANIMS } from '../../preload/cartoon/keep/keepSheets';
import { makeHudIcons } from '../../preload/cartoon/plumber/hudIcons';
import { makeHudProps } from '../../preload/cartoon/plumber/hudProps';
import { makeFamilyPortraits } from '../../preload/cartoon/plumber/familyPortraits';
import { plumberArtRes } from '../plumber/presentation';

/** Texels per game pixel for Chapter 10's art: the same HD resolution as Act 3 (one rule for every HD chapter). */
export function keepArtRes(game: Phaser.Game): number {
  return plumberArtRes(game);
}

/**
 * Chapter 10 opens its level in the HD look, as Act 3's chapters do: the
 * cast's rigs (the Vigil's knights and IRONCROWN painted only now), the
 * HUD's HD twins, IRONCROWN's and a squire's portraits painted from their
 * rigs, the render scale up and every character drawn by its rig.
 */
export function enterKeep(scene: Phaser.Scene): HdMirror {
  const res = keepArtRes(scene.game);
  makeCastArt(scene, res, 10);
  makeRigPortrait(scene, HD_PORTRAITS.ironcrown, castRig('ironcrown'), { clip: 'talk', t: 0.25, cx: 0, cy: -46, scale: 1.05, bg: 0x141826, glow: 0x4ae8d8 }, res);
  makeRigPortrait(scene, HD_PORTRAITS.squire, castRig('squire'), { clip: 'look', t: 0.3, cx: 0, cy: -24, scale: 1.5, bg: 0x2a1a22, glow: 0xffc86a }, res);
  const twins = [...makeHudIcons(scene, res), ...makeHudProps(scene, res), ...makeFamilyPortraits(scene, res)];
  registerHdSkin({ textures: twins, font: makeHdFont(scene, res) });
  usePresentation(scene, true);
  scene.cameras.main.setRoundPixels(false);
  cameraZoom.base = CH7_HD.zoom;
  scene.cameras.main.setZoom(CH7_HD.zoom);
  const mirror = new HdMirror(scene);
  for (const { texture, spec } of castMirrorSpecs([...ALL_ANIMS, ...KEEP_ANIMS])) mirror.register(texture, spec);
  return mirror;
}
