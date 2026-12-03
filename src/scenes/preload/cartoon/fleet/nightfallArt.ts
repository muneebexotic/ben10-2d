import type Phaser from 'phaser';
import { makeHdImage, makeHdSheet } from '../hdTexture';
import { INK, LINE, type Paint } from '../paint';

/** NIGHTFALL's parts on the lane (original designs): the siphon core, a clamp arm, an engine heart, the colossus's core and its cannon arm. */
export const NF_ART = {
  core: 'hd-nf-core',
  clamp: 'hd-nf-clamp',
  heart: 'hd-nf-heart',
  chest: 'hd-nf-chest',
  cannon: 'hd-nf-cannon',
} as const;

const HULL = { dark: 0x110f1c, mid: 0x221e34, light: 0x3a3658 };
const SEAM = 0xff3048;
const CORE = { hot: 0xffffff, mid: 0xff8a9a, edge: 0xff3048 };

/**
 * The siphon core hanging in the reactor hall: a hexagonal housing, three shutters over a red-white core (frames:
 * 0-3 shutters open). Origin at its centre.
 */
function core(p: Paint, open: number): void {
  const hex = p.poly([-38, -10, -24, -34, 24, -34, 38, -10, 30, 26, -30, 26]);
  p.shape(hex, { fill: HULL.mid, shade: HULL.dark, shadeDepth: 0.7, ink: LINE });
  // The intake funnel above it, up into the ceiling.
  p.shape(p.poly([-14, -34, -8, -60, 8, -60, 14, -34]), { fill: HULL.dark, ink: LINE * 0.8 });
  const eye = p.circle(0, -4, 17);
  p.glow(0, -4, 34, CORE.edge, 0.5 + open * 0.12);
  p.fill(eye, { radial: [0, -4, 1, 0, -4, 17], stops: [[0, CORE.hot], [0.45, CORE.mid], [1, CORE.edge]] });
  p.within(eye, () => {
    for (let i = 0; i < 3; i++) {
      if (i < open) continue;
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      const s = p.poly([0, -4, Math.cos(a - 1.1) * 24, -4 + Math.sin(a - 1.1) * 24, Math.cos(a + 1.1) * 24, -4 + Math.sin(a + 1.1) * 24]);
      p.shape(s, { fill: HULL.light, shade: HULL.dark, shadeDepth: 0.5, ink: LINE * 0.6 });
    }
  });
  p.stroke(eye, INK, LINE);
  for (const x of [-30, 30]) p.line([x, -8, x * 0.8, 20], 1.2, SEAM);
  p.line([-22, 22, 22, 22], 1.2, SEAM);
}

/** A clamp arm from the ceiling: segmented, a red joint light, a two-fingered claw. Origin at its top. */
function clamp(p: Paint): void {
  p.shape(p.rrect(-7, 0, 14, 70, 3), { fill: HULL.mid, shade: HULL.dark, shadeDepth: 0.6, ink: LINE });
  for (const y of [16, 34, 52]) p.line([-7, y, 7, y], 0.8, INK);
  const joint = p.circle(0, 74, 9);
  p.shape(joint, { fill: HULL.light, ink: LINE });
  p.glow(0, 74, 14, SEAM, 0.8);
  p.fill(p.circle(0, 74, 4), SEAM);
  for (const s of [-1, 1]) {
    const claw = p.poly([s * 4, 80, s * 18, 92, s * 16, 118, s * 8, 112, s * 9, 96, 0, 88]);
    p.shape(claw, { fill: HULL.mid, shade: HULL.dark, shadeDepth: 0.5, ink: LINE });
  }
}

/** An engine heart in NIGHTFALL's back plating: a ringed vent, shut (a grille) or open (white-hot). Origin at its base. */
function heart(p: Paint, open: number): void {
  p.shape(p.rrect(-30, -30, 60, 30, [10, 10, 2, 2]), { fill: HULL.mid, shade: HULL.dark, shadeDepth: 0.6, ink: LINE });
  const vent = p.ellipse(0, -16, 20, 10);
  if (open) {
    p.glow(0, -18, 40, 0xff8a3a, 0.8);
    p.fill(vent, { radial: [0, -16, 1, 0, -16, 20], stops: [[0, 0xffffff], [0.5, 0xffc070], [1, 0xff5a3a]] });
  } else {
    p.fill(vent, 0x2a0e14);
    p.within(vent, () => {
      for (let x = -18; x <= 18; x += 5) p.line([x, -26, x, -6], 1.2, HULL.light);
    });
    p.glow(0, -16, 18, SEAM, 0.35);
  }
  p.stroke(vent, INK, LINE);
  p.line([-26, -3, 26, -3], 1, SEAM);
}

/** The colossus's chest: a ribbed frame round its stolen-light core (shut: armoured over; open: bared). Origin at its centre. */
function chest(p: Paint, open: number): void {
  const frame = p.poly([-46, -40, 46, -40, 56, 0, 40, 44, -40, 44, -56, 0]);
  p.shape(frame, { fill: HULL.mid, shade: HULL.dark, shadeDepth: 0.7, ink: LINE });
  const glass = p.circle(0, 0, 26);
  p.glow(0, 0, 60, open ? 0xffd88a : SEAM, open ? 0.9 : 0.4);
  p.fill(glass, open ? { radial: [0, 0, 1, 0, 0, 26], stops: [[0, 0xffffff], [0.5, 0xffe2a0], [1, 0xffa040]] } : 0x2a0e14);
  if (!open) {
    p.within(glass, () => {
      for (const a of [-0.6, 0, 0.6]) p.line([-30, a * 30 - 10, 30, a * 30 + 10], 5, HULL.light);
    });
  }
  p.stroke(glass, INK, LINE);
  for (const s of [-1, 1]) for (const y of [-26, -8, 10, 28]) p.line([s * 34, y, s * 50, y + 4], 1.4, INK);
  p.line([-36, 38, 36, 38], 1.2, SEAM);
}

/** The cannon arm: a long barrel in plates, its muzzle glowing red. Origin at the shoulder. */
function cannon(p: Paint): void {
  p.shape(p.rrect(0, -12, 120, 24, 6), { fill: HULL.mid, shade: HULL.dark, shadeDepth: 0.6, ink: LINE });
  for (const x of [26, 52, 78]) p.line([x, -12, x, 12], 1, INK);
  p.shape(p.rrect(112, -16, 18, 32, 4), { fill: HULL.light, ink: LINE });
  p.glow(130, 0, 18, SEAM, 0.9);
  p.fill(p.circle(130, 0, 6), CORE.mid);
  p.line([6, 8, 108, 8], 1, SEAM);
}

export function makeNightfallArt(scene: Phaser.Scene, res: number): void {
  makeHdSheet(scene, NF_ART.core, 80, 96, 4, res, core, { x: 40, y: 62 });
  makeHdImage(scene, NF_ART.clamp, 40, 122, res, clamp, { x: 20, y: 0 });
  makeHdSheet(scene, NF_ART.heart, 64, 34, 2, res, heart, { x: 32, y: 33 });
  makeHdSheet(scene, NF_ART.chest, 116, 92, 2, res, chest, { x: 58, y: 46 });
  makeHdImage(scene, NF_ART.cannon, 140, 36, res, cannon, { x: 0, y: 18 });
}
