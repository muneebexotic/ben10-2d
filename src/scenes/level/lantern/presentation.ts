import type Phaser from 'phaser';
import { CH7_HD } from '../../../config/chapter7';
import { HdMirror } from '../../../systems/hd/HdMirror';
import { cameraZoom } from '../../../systems/CameraZoom';
import { registerHdSkin, usePresentation } from '../../../systems/hd/Presentation';
import { ALL_ANIMS } from '../../preload/catalog';
import { castMirrorSpecs, makeCastArt } from '../../preload/cartoon/cast';
import { makeHdFont } from '../../preload/cartoon/font';
import { makeHudIcons } from '../../preload/cartoon/plumber/hudIcons';
import { makeHudProps } from '../../preload/cartoon/plumber/hudProps';
import { makeFamilyPortraits } from '../../preload/cartoon/plumber/familyPortraits';
import { plumberArtRes } from '../plumber/presentation';
import type { AnimDef } from '../../preload/assetTypes';

/** Texels per game pixel for Chapter 11's 2D art: the same HD resolution as every HD chapter. */
export function lanternArtRes(game: Phaser.Game): number {
  return plumberArtRes(game);
}

/**
 * Chapter 11 opens its level in the HD look, as Act 3 and Chapter 10 do: the
 * cast's rigs (the Lantern's machines painted only now), the HUD's HD twins, the
 * render scale up, every character drawn by its rig. The world around the lane
 * is three.js (LanternWorld); everything on the lane stays Phaser's.
 */
export function enterLantern(scene: Phaser.Scene, anims: readonly AnimDef[]): HdMirror {
  const res = lanternArtRes(scene.game);
  makeCastArt(scene, res, 11);
  const twins = [...makeHudIcons(scene, res), ...makeHudProps(scene, res), ...makeFamilyPortraits(scene, res)];
  registerHdSkin({ textures: twins, font: makeHdFont(scene, res) });
  usePresentation(scene, true);
  scene.cameras.main.setRoundPixels(false);
  cameraZoom.base = CH7_HD.zoom;
  scene.cameras.main.setZoom(CH7_HD.zoom);
  const mirror = new HdMirror(scene);
  for (const { texture, spec } of castMirrorSpecs([...ALL_ANIMS, ...anims])) mirror.register(texture, spec);
  return mirror;
}
