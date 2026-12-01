import type Phaser from 'phaser';
import { CH7_HD } from '../../../config/chapter7';
import { HdMirror } from '../../../systems/hd/HdMirror';
import { cameraZoom } from '../../../systems/CameraZoom';
import { registerHdSkin, usePresentation } from '../../../systems/hd/Presentation';
import { ALL_ANIMS } from '../../preload/catalog';
import { castMirrorSpecs, castRig, makeCastArt } from '../../preload/cartoon/cast';
import { makeRigPortrait } from '../../preload/cartoon/portrait';
import { HD_PORTRAITS } from '../../preload/cartoon/portraitKeys';
import { makeHdImage } from '../../preload/cartoon/hdTexture';
import { INK, LINE } from '../../preload/cartoon/paint';
import { PORTRAIT } from '../../preload/portraits';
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
  makeRigPortrait(scene, HD_PORTRAITS.longwatch, castRig('longwatch'), { clip: 'talk', t: 0.3, cx: 0, cy: -60, scale: 0.85, bg: 0x2a1e14, glow: 0xffe2a0 }, res);
  makeThousandPortrait(scene, HD_PORTRAITS.thousand, res);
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

/**
 * THE THOUSAND's portrait (the watch's makers, an original design): a swarm of tiny lights in the dark that gathers
 * into the suggestion of a face, two brighter clusters for eyes, a soft arc of light for a mouth.
 */
export function makeThousandPortrait(scene: Phaser.Scene, key: string, res: number): void {
  const { w, h } = PORTRAIT;
  makeHdImage(scene, key, w, h, res, (p) => {
    const panel = p.rrect(0.5, 0.5, w - 1, h - 1, 4);
    p.fill(panel, 0x0e0c1a);
    p.within(panel, () => {
      p.glow(w / 2, h * 0.45, w * 0.55, 0xffd27a, 0.25);
      let seed = 29;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      // The swarm: denser round the face's outline, eyes and mouth.
      for (let i = 0; i < 260; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 0.55 + rnd() * 0.45;
        let x = w / 2 + Math.cos(a) * (w * 0.32) * r;
        let y = h * 0.46 + Math.sin(a) * (h * 0.36) * r;
        const pick = rnd();
        if (pick < 0.16) {
          x = w * 0.37 + (rnd() - 0.5) * 5;
          y = h * 0.4 + (rnd() - 0.5) * 4;
        } else if (pick < 0.32) {
          x = w * 0.63 + (rnd() - 0.5) * 5;
          y = h * 0.4 + (rnd() - 0.5) * 4;
        } else if (pick < 0.44) {
          const t = rnd();
          x = w * (0.38 + t * 0.24);
          y = h * 0.62 + Math.sin(t * Math.PI) * 4 + (rnd() - 0.5) * 1.5;
        }
        const s = 0.25 + rnd() * 0.55;
        p.glow(x, y, s * 3, rnd() < 0.3 ? 0xffffff : 0xffe2a0, 0.5);
        p.fill(p.circle(x, y, s), 0xfffbe8);
      }
    });
    p.stroke(panel, INK, LINE * 0.8);
  });
}
