import { IRONCROWN_CARTOON } from '../../../../../config/cartoon/keep';
import { LINE, type Paint } from '../../paint';
import { TAU, wave, type Pose, type RigDef } from '../../rig';
import { sigil } from '../../keep/keepArt';

const C = IRONCROWN_CARTOON.colors;

/** Fused with the core (STARFALL): every clip shows the split, glowing breastplate (the fight sets it). */
export const ironcrownLook = { fused: false };

/**
 * IRONCROWN's HD rig (an original villain, painted in code): the Grand
 * Marshal of the Iron Vigil. Blackened plate with gold trim, broad pauldrons,
 * a helm with a jagged crown forged into it and a teal visor slit, a cape of
 * chain lined in red, and the Starcleaver (a greatsword with a teal edge) in
 * his near hand. His kite shield is drawn by the fight (it can be torn away).
 * Fused with the core (STARFALL) his breastplate splits with teal light.
 */

/** The cape behind him (pivot at the shoulders). */
function cape(p: Paint, v: string): void {
  const k = v === 'b' ? 1.4 : v === 'c' ? -1 : 0;
  const shape = p.smooth([-8, 0, -11, 14, -13 + k, 28, -6, 31 + k, 2, 29, 8, 30 - k, 10, 16, 8, 0]);
  p.shape(shape, { fill: { linear: [0, 0, 0, 31], stops: [[0, C.steelShade], [1, C.steelDeep]] }, ink: LINE });
  p.within(shape, () => {
    // Rings of mail, the red lining showing at the hem.
    for (let y = 3; y < 30; y += 3) p.line([-12, y, 10, y + 0.6], 0.4, C.steel, false, 0.5);
    p.fill(p.rrect(-14, 26 + k * 0.5, 26, 6, 0), C.red, 0.85);
  });
}

/** The trunk: a breastplate with gold trim and the sigil; split by teal light when fused. Pivot at the hips. */
function trunk(p: Paint, v: string): void {
  const fused = v === 'fused';
  p.shape(p.rrect(-8.4, -5, 16.8, 8, 2), { fill: C.steelShade, ink: LINE });
  for (let x = -7; x <= 7; x += 3.4) p.line([x, -4, x, 2.6], 0.5, C.steelDeep, false, 0.8);
  const chest = p.smooth([-8.6, -3, -10, -13, -8.4, -22, 0, -24.6, 8.4, -22, 10, -13, 8.6, -3]);
  p.shape(chest, { fill: { linear: [-10, -24, 10, 0], stops: [[0, C.steelLight], [0.45, C.steel], [1, C.steelDeep]] }, shade: C.steelDeep, shadeDepth: 1.8, gloss: { x: -3.4, y: -17, rx: 2, ry: 4, alpha: 0.35 } });
  p.within(chest, () => {
    p.line([0, -24, 0, -3], 0.8, C.steelDeep, false, 0.6);
    p.stroke(p.smooth([-8, -4, -9.2, -13, -7.8, -21, 0, -23.4, 7.8, -21, 9.2, -13, 8, -4]), C.gold, 0.7, 0.8);
  });
  if (fused) {
    p.glow(0, -13, 16, C.teal, 0.7);
    for (const [x0, y0, x1, y1] of [[0, -13, -6, -21], [0, -13, 7, -19], [0, -13, -7, -5], [0, -13, 6, -4]] as const) p.line([x0, y0, (x0 + x1) / 2 + 1, (y0 + y1) / 2, x1, y1], 0.9, C.teal, false, 0.95);
    p.shape(p.circle(0, -13, 4.4), { fill: { radial: [-1, -14, 0.4, 0, -13, 4.4], stops: [[0, 0xffffff], [0.5, 0xb8fff4], [1, C.teal]] }, ink: LINE * 0.8 });
  } else {
    sigil(p, 0, -13, 5, C.gold, 0xf2e8c8);
  }
  p.shape(p.rrect(-9, -4.4, 18, 2.2, 0.6), { fill: C.leather, ink: LINE * 0.6 });
  p.shape(p.rrect(-1.6, -4.8, 3.2, 3, 0.6), { fill: C.gold, ink: LINE * 0.5 });
}

/** The crowned helm: a closed helm, a jagged crown of five points forged on, a teal visor (red on the tell). */
function head(p: Paint, v: string): void {
  const shell = p.smooth([-5.6, 2, -6.4, -6, -4.6, -11.4, 1.6, -12.6, 6.4, -9.8, 7, 2]);
  p.shape(shell, { fill: { linear: [-6, 0, 7, 0], stops: [[0, C.steelLight], [0.5, C.steel], [1, C.steelDeep]] }, ink: LINE, gloss: { x: -2, y: -7.6, rx: 1.2, ry: 2.4, alpha: 0.4 } });
  const slit = v === 'tell' ? 0xff4a4a : C.teal;
  p.glow(3.4, -4.6, 6, slit, 0.6);
  p.fill(p.rrect(-1.4, -5.4, 8.4, 1.6, 0.6), slit);
  p.line([1.6, -3.4, 1.6, 1.6], 0.7, C.steelDeep);
  for (const x of [3.4, 5]) p.fill(p.circle(x, -1, 0.45), C.steelDeep);
  // The crown: a band of gold with five jagged points.
  const crown = p.poly([-6.2, -10, -6.4, -15.4, -4, -12.4, -2, -17.6, 0.6, -13, 3, -18.6, 4.8, -13, 6.6, -16.4, 7.2, -10]);
  p.shape(crown, { fill: { linear: [0, -18, 0, -10], stops: [[0, 0xfff2b0], [0.5, C.gold], [1, 0xa8822a]] }, ink: LINE * 0.9 });
  p.fill(p.circle(0.4, -11.4, 1), C.red);
  p.fill(p.circle(-0.1, -11.8, 0.3), 0xffffff, 0.7);
}

function pauldron(p: Paint, far: boolean): void {
  const s = p.smooth([-5, 2, -5.4, -3, -1.6, -5.4, 4.4, -4.6, 6, 0, 4.6, 3.4]);
  p.shape(s, { fill: far ? C.steelShade : { linear: [-5, -5, 6, 3], stops: [[0, C.steelLight], [1, C.steel]] }, ink: LINE, gloss: far ? undefined : { x: 0, y: -2.6, rx: 2, ry: 0.9, alpha: 0.45 } });
  p.line([-4.4, 1.4, 4.4, 2.6], 0.7, C.gold, false, far ? 0.4 : 0.8);
}

function upperArm(p: Paint, far: boolean): void {
  p.shape(p.capsule(0, 0, 2.6, 0, 8.4, 2.3), { fill: far ? C.steelShade : C.steel, ink: LINE * 0.9 });
  p.shape(p.circle(0, 8.4, 2.4), { fill: far ? C.steelDeep : C.steelLight, ink: LINE * 0.7 });
}

function foreArm(p: Paint, far: boolean): void {
  p.shape(p.capsule(0, 0, 2.3, 0, 8, 2.1), { fill: far ? C.steelShade : C.steel, ink: LINE * 0.9 });
  p.shape(p.rrect(-2.8, 7, 5.6, 4.6, 1.4), { fill: far ? C.steelDeep : C.steelShade, ink: LINE * 0.8 });
  p.line([-2.4, 3.4, 2.4, 3.4], 0.6, C.gold, false, far ? 0.4 : 0.8);
}

function leg(p: Paint, far: boolean): void {
  p.shape(p.capsule(0, 0, 3, 0.2, 7.4, 2.6), { fill: far ? C.steelShade : C.steel, ink: LINE * 0.9 });
  p.shape(p.ellipse(0.4, 7.4, 2.6, 2), { fill: far ? C.steelDeep : C.steelLight, ink: LINE * 0.7 });
  p.shape(p.capsule(0.4, 7.4, 2.6, 0.6, 13.6, 2.2), { fill: far ? C.steelShade : C.steel, ink: LINE * 0.9 });
  const boot = p.smooth([-3, 16.4, -2.8, 13, 2.4, 12.8, 6, 14.6, 6.4, 16.6]);
  p.shape(boot, { fill: far ? C.steelDeep : C.steelShade, ink: LINE * 0.9 });
}

/** The Starcleaver: a two-handed greatsword, the grip at the pivot, the blade along +x with a teal edge. */
function blade(p: Paint, v: string): void {
  p.shape(p.rrect(-7, -1.3, 8, 2.6, 0.8), { fill: C.leather, ink: LINE * 0.6 });
  p.shape(p.circle(-7.6, 0, 1.8), { fill: C.gold, ink: LINE * 0.6 });
  p.shape(p.rrect(0.4, -5, 2.4, 10, 0.8), { fill: C.gold, ink: LINE * 0.7 });
  const glow = v === 'glow' || v === 'tell';
  if (glow) p.glow(18, 0, 18, v === 'tell' ? 0xff6a5a : C.teal, 0.6);
  const sword = p.poly([2.8, -2.2, 30, -1.8, 35, 0, 30, 1.8, 2.8, 2.2]);
  p.shape(sword, { fill: { linear: [0, -2, 0, 2], stops: [[0, C.steelLight], [0.5, C.steel], [1, C.steelShade]] }, ink: LINE * 0.8 });
  p.line([3.6, -1.6, 30, -1.4, 34, 0], 0.7, glow ? 0xffffff : C.teal, false, 0.95);
  p.line([5, 0, 28, 0], 0.4, C.steelDeep, false, 0.8);
}

function parts() {
  return [
    { id: 'cape', w: 30, h: 36, px: 14, py: 2, variants: ['a', 'b', 'c'], draw: (p: Paint, v: string) => cape(p, v) },
    { id: 'trunk', w: 24, h: 32, px: 12, py: 27, variants: ['plain', 'fused'], draw: (p: Paint, v: string) => trunk(p, v) },
    { id: 'head', w: 18, h: 24, px: 8, py: 19, variants: ['calm', 'tell'], draw: (p: Paint, v: string) => head(p, v) },
    { id: 'pauldronF', w: 14, h: 12, px: 6, py: 6, draw: (p: Paint) => pauldron(p, false) },
    { id: 'pauldronB', w: 14, h: 12, px: 6, py: 6, draw: (p: Paint) => pauldron(p, true) },
    { id: 'upperF', w: 8, h: 14, px: 3, py: 3, draw: (p: Paint) => upperArm(p, false) },
    { id: 'upperB', w: 8, h: 14, px: 3, py: 3, draw: (p: Paint) => upperArm(p, true) },
    { id: 'foreF', w: 8, h: 15, px: 3, py: 3, draw: (p: Paint) => foreArm(p, false) },
    { id: 'foreB', w: 8, h: 15, px: 3, py: 3, draw: (p: Paint) => foreArm(p, true) },
    { id: 'legF', w: 12, h: 20, px: 4, py: 2, draw: (p: Paint) => leg(p, false) },
    { id: 'legB', w: 12, h: 20, px: 4, py: 2, draw: (p: Paint) => leg(p, true) },
    { id: 'blade', w: 46, h: 14, px: 10, py: 7, variants: ['plain', 'glow', 'tell'], draw: (p: Paint, v: string) => blade(p, v) },
  ];
}

/** The sword held level ahead when the arm points ahead. */
const LEVEL = -90;

function arms(p: Pose, f: number, fe: number, b: number, be: number, sword = LEVEL + 40): void {
  p.set('armF', f).set('elbowF', fe).set('armB', b).set('elbowB', be).set('blade', sword);
}

function rest(p: Pose, t: number): void {
  const b = wave(t);
  p.move('body', 0, -b * 0.4).set('legF', 4).set('legB', -4);
  // Both hands on the hilt, the point grounded before him.
  arms(p, 30 + b * 2, 20, 38, 16, LEVEL + 150);
  p.set('cape', 2 + b * 2);
}

function stride(p: Pose, t: number, gait = 20): void {
  const s = wave(t);
  p.move('body', 0, -Math.abs(Math.cos(t * TAU)) * 1.2).set('body', 4);
  p.set('legF', s * gait).set('legB', -s * gait).set('cape', 8 + s * 4);
  arms(p, 20 - s * 10, 30, 24 + s * 10, 30, LEVEL + 60);
}

export function ironcrownRig(): RigDef {
  const rig = ironcrownDef();
  // Every clip shows the fused breastplate once he's taken the core.
  const clips: Record<string, RigDef['clips'][string]> = {};
  for (const [name, c] of Object.entries(rig.clips)) {
    clips[name] = {
      ...c,
      pose: (t, p) => {
        c.pose(t, p);
        if (ironcrownLook.fused) p.show('body', 'fused');
      },
    };
  }
  return { ...rig, clips };
}

function ironcrownDef(): RigDef {
  return {
    id: 'ironcrown',
    parts: parts(),
    bones: [
      { id: 'body', x: 0, y: -16, part: 'trunk', z: 20, dir: 1 },
      { id: 'cape', parent: 'body', x: -1, y: -22, part: 'cape', z: 2, dir: -1, cycle: { variants: ['a', 'b', 'c'], fps: 6 } },
      { id: 'legB', parent: 'body', x: -3, y: -1, part: 'legB', z: 6, dir: -1 },
      { id: 'legF', parent: 'body', x: 3, y: -0.6, part: 'legF', z: 30, dir: -1 },
      { id: 'armB', parent: 'body', x: -5, y: -20, part: 'upperB', z: 8, dir: -1 },
      { id: 'elbowB', parent: 'armB', x: 0, y: 8.4, part: 'foreB', z: 9, dir: -1 },
      { id: 'pauldronB', parent: 'body', x: -5, y: -21, part: 'pauldronB', z: 10, dir: 1 },
      { id: 'head', parent: 'body', x: 0.6, y: -24, part: 'head', z: 26, dir: 1 },
      { id: 'armF', parent: 'body', x: 5, y: -20, part: 'upperF', z: 40, dir: -1 },
      { id: 'elbowF', parent: 'armF', x: 0, y: 8.4, part: 'foreF', z: 41, dir: -1 },
      { id: 'blade', parent: 'elbowF', x: 0, y: 9.4, part: 'blade', z: 43, dir: -1 },
      { id: 'pauldronF', parent: 'body', x: 5, y: -21, part: 'pauldronF', z: 44, dir: 1 },
    ],
    fallback: 'idle',
    alias: { hurt: 'stagger' },
    bounds: { left: -26, right: 46, top: -66, bottom: 2 },
    clips: {
      idle: { ms: 2200, loop: true, pose: (t, p) => rest(p, t) },
      walk: { ms: 1000, loop: true, pose: (t, p) => stride(p, t) },
      talk: {
        ms: 1600,
        loop: true,
        pose: (t, p) => {
          rest(p, t);
          // The near hand off the hilt, gauntlet raised as he speaks.
          p.set('armF', 70 + wave(t) * 8).set('elbowF', 50).set('blade', LEVEL + 150).set('head', wave(t) * 2);
        },
      },
      thrustTell: {
        ms: 650,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 1.6);
          p.set('body', -8 * k).set('legF', 20).set('legB', -22).show('head', 'tell').show('blade', 'tell');
          arms(p, -30 * k + 30, 80 * k, 40, 40, LEVEL + 10);
        },
      },
      thrust: {
        ms: 320,
        loop: false,
        pose: (t, p) => {
          const k = Math.sin(Math.min(1, t * 1.8) * Math.PI * 0.5);
          p.set('body', 18 * k).set('legF', 34 * k).set('legB', -28 * k).show('blade', 'glow');
          arms(p, 90 * k, 0, 70 * k, 20, LEVEL);
        },
      },
      leap: {
        ms: 500,
        loop: true,
        pose: (t, p) => {
          p.set('legF', 40).set('legB', -10).set('cape', 30).show('head', 'tell').show('blade', 'tell');
          arms(p, 170, -10, 160, -10, LEVEL + 90);
          p.set('body', -6 + wave(t) * 2);
        },
      },
      slam: {
        ms: 360,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 2.4);
          p.set('body', 22 * k).move('body', 0, 3 * k).set('legF', 40 * k).set('legB', -36 * k).show('blade', 'glow');
          arms(p, 170 - 110 * k, -10 + 10 * k, 160 - 100 * k, 0, LEVEL + 90 - 60 * k);
        },
      },
      chargeTell: {
        ms: 720,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 1.6);
          p.set('body', 18 * k).move('body', 0, 2 * k).set('legF', 26).set('legB', -30).show('head', 'tell');
          arms(p, 10, 30, 80, 10, LEVEL + 70);
        },
      },
      charge: {
        ms: 420,
        loop: true,
        pose: (t, p) => {
          stride(p, t, 34);
          p.set('body', 20).set('armB', 84).set('elbowB', 8).show('head', 'tell').set('cape', 26);
        },
      },
      block: {
        ms: 600,
        loop: true,
        pose: (t, p) => {
          rest(p, t);
          arms(p, 20, 30, 74, 10, LEVEL + 60);
          p.set('body', -4);
        },
      },
      stagger: {
        ms: 500,
        loop: false,
        pose: (t, p) => {
          p.set('body', -18 + Math.sin(t * TAU * 2) * 5).set('head', -12).set('legF', 18).set('legB', -6).set('cape', -10);
          arms(p, -30, 40, -40, 30, LEVEL + 110);
        },
      },
      pickup: {
        ms: 700,
        loop: false,
        pose: (t, p) => {
          const k = Math.sin(Math.min(1, t * 1.4) * Math.PI);
          p.set('body', 40 * k).move('body', 0, 4 * k).set('legF', 30 * k).set('legB', -20 * k);
          arms(p, 20, 30, 40 + 60 * k, 10, LEVEL + 60);
        },
      },
      arcTell: {
        ms: 600,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 1.6);
          p.set('body', -10 * k).show('blade', 'tell').show('head', 'tell').set('legF', 16).set('legB', -18);
          arms(p, -60 * k + 20, 20, 30, 30, LEVEL + 140);
        },
      },
      arc: {
        ms: 340,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 1.8);
          p.set('body', 14 * k).show('blade', 'glow').set('legF', 26 * k).set('legB', -24);
          arms(p, -40 + 150 * k, 20 - 20 * k, 30, 30, LEVEL + 140 - 130 * k);
        },
      },
      plant: {
        ms: 1200,
        loop: false,
        pose: (t, p) => {
          // Both hands on the hilt, raised, then driven down.
          const up = t < 0.5;
          const k = up ? t / 0.5 : (t - 0.5) / 0.5;
          p.set('legF', 24).set('legB', -24).show('blade', 'glow');
          if (up) arms(p, 160 * k, -10, 150 * k, -10, LEVEL + 180);
          else arms(p, 160 - 120 * k, -10 + 30 * k, 150 - 110 * k, -10 + 30 * k, LEVEL + 180);
          p.set('body', up ? -8 * k : -8 + 26 * k);
        },
      },
      fuse: {
        ms: 1400,
        loop: false,
        pose: (t, p) => {
          // Arms flung wide as the core floods into him.
          const k = Math.min(1, t * 1.4);
          p.set('body', -10 * k).set('head', -14 * k).show('body', t > 0.5 ? 'fused' : 'plain').set('cape', 40 * k);
          arms(p, 110 * k, -10, 110 * k, -10, LEVEL + 60);
          p.move('body', Math.sin(t * TAU * 8) * (1 - t) * 0.8, 0);
        },
      },
      starfallTell: {
        ms: 800,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 1.5);
          p.move('body', 0, 4 * k).set('body', 14 * k).set('legF', 50 * k).set('legB', -44 * k).show('body', 'fused').show('head', 'tell');
          arms(p, -20, 60, -10, 60, LEVEL + 40);
        },
      },
      starfall: {
        ms: 500,
        loop: true,
        pose: (t, p) => {
          p.show('body', 'fused').set('legF', 30).set('legB', -8).set('cape', 50 + wave(t) * 6);
          arms(p, 160, -20, 150, -20, LEVEL + 100);
        },
      },
      throwTell: {
        ms: 700,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 1.6);
          p.set('body', -12 * k).show('blade', 'tell').show('head', 'tell').set('legF', 18).set('legB', -20);
          arms(p, 170 * k, -40 * k, 40, 30, LEVEL + 120);
        },
      },
      throw: {
        ms: 360,
        loop: false,
        pose: (t, p) => {
          const k = Math.min(1, t * 2);
          p.set('body', 16 * k).set('legF', 30 * k).set('legB', -24).hidden('blade');
          arms(p, 170 - 100 * k, -40 + 40 * k, 40, 30);
        },
      },
      catch: {
        ms: 300,
        loop: false,
        pose: (t, p) => {
          p.set('body', -6 * (1 - t));
          arms(p, 100 - 60 * t, 0, 40, 30, LEVEL + 20);
        },
      },
      defeat: {
        ms: 1200,
        loop: false,
        pose: (t, p) => {
          // Down on one knee, leaning on the Starcleaver.
          const k = Math.min(1, t * 1.4);
          p.move('body', 0, 7 * k).set('body', 10 * k).set('legF', 70 * k).set('legB', -80 * k).set('head', 14 * k);
          arms(p, 40, 20, 30, 20, LEVEL + 160);
        },
      },
    },
  };
}
