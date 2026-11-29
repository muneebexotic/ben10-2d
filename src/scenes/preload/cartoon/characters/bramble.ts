import { BRAMBLE_CARTOON } from '../../../../config/cartoon/bramble';
import { INK, LINE, type Paint } from '../paint';
import { TAU, wave, type PartSpec, type Pose, type RigDef } from '../rig';

const C = BRAMBLE_CARTOON.colors;

/**
 * Bramble's HD rig (an original alien, painted in code): a braided-bark trunk
 * with moss on its shoulders and berries on its back, a pinecone head with two
 * amber eyes, long two-piece vine arms with thorns, short root legs, and a
 * separate shrub for when he roots (the body hides, the shrub shows).
 */

/** The trunk: braided bark strands, moss over the shoulders, the Omnitrix in a knot. Pivot at the hips. */
function trunk(p: Paint): void {
  // The berry clusters behind his back.
  for (const [x, y, r] of [[-7.5, -13, 2.2], [-9.4, -9.6, 2], [-7, -7.4, 2.1], [-9.6, -5.2, 1.8], [-8, -16.2, 1.7]] as const) {
    p.shape(p.circle(x, y, r), { fill: { radial: [x - r * 0.4, y - r * 0.4, 0.2, x, y, r], stops: [[0, C.berryLight], [0.45, C.berry], [1, C.berryShade]] }, ink: LINE * 0.8 });
    p.fill(p.circle(x - r * 0.35, y - r * 0.4, r * 0.25), 0xffffff, 0.7);
  }
  const body = p.smooth([-6, 0, -7.4, -8, -6, -15, -1, -18, 4.6, -16.4, 6.6, -9, 5.6, -1, 0, 1.4]);
  p.shape(body, { fill: { linear: [0, -18, 0, 1], stops: [[0, C.barkLight], [0.5, C.bark], [1, C.barkShade]] }, shade: C.barkDeep, shadeDepth: 1.6 });
  p.within(body, () => {
    // Braided strands winding down the trunk.
    for (const x0 of [-5.4, -2, 1.4, 4.6]) p.line([x0, -19, x0 + 1.6, -12, x0 - 0.6, -6, x0 + 1, 1], LINE * 0.9, C.barkDeep, true, 0.7);
    for (const x0 of [-3.6, -0.2, 3]) p.line([x0, -18, x0 + 1.2, -12, x0 - 0.4, -6], LINE * 0.6, C.barkLight, true, 0.5);
  });
  // Moss over the shoulders, a few sprigs.
  const moss = p.smooth([-7, -14, -5, -19, 0, -20.6, 5, -19, 7.2, -15, 3, -14.6, -2, -15.4]);
  p.shape(moss, { fill: { linear: [0, -21, 0, -14], stops: [[0, C.mossLight], [1, C.moss]] }, shade: C.mossShade, shadeDepth: 0.9 });
  for (const [x, y] of [[-4, -20], [1.6, -21], [5.4, -19.4]] as const) p.line([x, y, x + 0.6, y - 1.8], LINE * 0.7, C.mossLight, true);
  // The Omnitrix in a knot of bark on his chest.
  p.fill(p.circle(3.4, -9, 2.6), C.barkDeep);
  p.fill(p.circle(3.4, -9, 1.9), INK);
  p.fill(p.circle(3.4, -9, 1.4), C.omnitrix);
  p.fill(p.circle(3, -9.5, 0.45), 0xffffff, 0.8);
}

/** The pinecone head: overlapping scales, a sprig on the crown, two amber eyes under a bark brow. */
function head(p: Paint, variant: string): void {
  const skull = p.smooth([-4.6, 1.6, -5.4, -3.6, -3, -8.4, 1, -9.6, 4.6, -7, 6, -2, 4.6, 2.4, 0, 3.4]);
  p.shape(skull, { fill: { linear: [0, -9.6, 0, 3.4], stops: [[0, C.coneShade], [0.5, C.cone], [1, C.coneLight]] }, shade: C.coneShade, shadeDepth: 1 });
  p.within(skull, () => {
    // Rows of scales, each a little arc with a lit edge.
    for (let row = 0; row < 4; row++) {
      const y = -7.6 + row * 2.6;
      for (let k = 0; k < 4; k++) {
        const x = -4.4 + k * 2.6 + (row % 2) * 1.3;
        p.line([x - 1.2, y, x, y + 1.2, x + 1.2, y], LINE * 0.7, C.coneShade, true);
        p.line([x - 0.9, y + 0.4, x, y + 1.1], LINE * 0.4, C.coneLight, true, 0.7);
      }
    }
  });
  // A sprig on the crown.
  p.line([0.6, -9.4, 0.2, -12, 1.4, -13.2], LINE * 0.9, C.vineShade, true);
  p.fill(p.ellipse(2.4, -12.6, 1.6, 0.8, -0.5), C.mossLight);
  p.fill(p.ellipse(-0.8, -11.6, 1.3, 0.7, 0.6), C.moss);
  // The bark brow.
  p.shape(p.smooth([-0.6, -3.4, 2, -5, 5.6, -4.4, 5.8, -3, 1.6, -2.8]), { fill: C.barkShade, ink: LINE * 0.7 });
  if (variant === 'blink') {
    p.line([0.8, -1.6, 2.6, -1.2], LINE * 0.8, INK, true).line([3.8, -1.4, 5.2, -1.2], LINE * 0.8, INK, true);
  } else if (variant === 'hurt') {
    p.line([0.8, -2.4, 2.6, -0.8], LINE * 0.8, INK).line([0.8, -0.8, 2.6, -2.4], LINE * 0.8, INK);
    p.line([3.8, -2.2, 5.2, -0.8], LINE * 0.8, INK);
  } else {
    // Glowing amber almonds with dark slit pupils, set deep under the brow (no whites: a creature's eyes).
    for (const [x, rx] of [[2, 1.3], [4.8, 0.95]] as const) {
      const eye = p.ellipse(x, -1.5, rx, 0.95, -0.15);
      p.glow(x, -1.5, 3, C.eye, 0.35);
      p.shape(eye, { fill: { radial: [x - 0.3, -1.8, 0.1, x, -1.5, rx], stops: [[0, 0xfff2b0], [0.6, C.eye], [1, 0xd8901a]] }, ink: LINE * 0.7 });
      p.fill(p.ellipse(x + 0.35, -1.5, 0.28, 0.8), INK);
    }
  }
  // A small mouth like a crack in the bark.
  p.line([2, 1.2, 3.4, 1.6, 4.8, 1], LINE * 0.6, INK, true);
}

/** A short root leg ending in splayed root toes. Pivot at the hip, hanging down. */
function leg(p: Paint, far: boolean): void {
  const bark = far ? C.barkShade : C.bark;
  p.shape(p.capsule(0, 0, 2.4, 0.4, 6.6, 2), { fill: bark, shade: far ? C.barkDeep : C.barkShade, shadeDepth: 0.9 });
  const foot = p.smooth([-3, 8.4, -2.6, 6.6, 1, 6.2, 4.4, 7.4, 5.2, 8.6]);
  p.shape(foot, { fill: far ? C.barkDeep : C.barkShade, ink: LINE * 0.8 });
  for (const [x0, x1] of [[-2.6, -4.2], [4.6, 6.2]] as const) p.line([x0, 8.2, x1, 8.8], LINE * 0.9, far ? C.barkDeep : C.barkShade, true);
}

/** The upper vine arm: a thick twisted vine with a thorn. Pivot at the shoulder, hanging down. */
function upperArm(p: Paint, far: boolean): void {
  const vine = far ? C.vineShade : C.vine;
  p.shape(p.capsule(0, 0, 1.8, 0, 7.4, 1.5), { fill: vine, shade: C.vineShade, shadeDepth: 0.7 });
  p.line([-0.6, 1, 0.8, 4, -0.4, 7], LINE * 0.5, C.mossLight, true, far ? 0.25 : 0.5);
  p.fill(p.poly([1.4, 3.4, 3.2, 3.8, 1.4, 4.6]), C.thorn).stroke(p.poly([1.4, 3.4, 3.2, 3.8, 1.4, 4.6]), INK, LINE * 0.5);
}

/** The forearm vine and its three leafy fingers. Pivot at the elbow, hanging down. */
function foreArm(p: Paint, far: boolean): void {
  const vine = far ? C.vineShade : C.vine;
  p.shape(p.capsule(0, 0, 1.5, 0, 7, 1.2), { fill: vine, shade: C.vineShade, shadeDepth: 0.6 });
  p.fill(p.poly([-1.2, 2.6, -3, 3, -1.2, 3.8]), C.thorn).stroke(p.poly([-1.2, 2.6, -3, 3, -1.2, 3.8]), INK, LINE * 0.5);
  for (const [a, l] of [[-0.6, 3.2], [0, 3.6], [0.6, 3.2]] as const) {
    const tip = [Math.sin(a) * l, 7 + Math.cos(a) * l] as const;
    const leaf = p.ellipse((tip[0]) * 0.7, 7 + (tip[1] - 7) * 0.7, 1, 2.1, -a);
    p.shape(leaf, { fill: far ? C.moss : C.mossLight, ink: LINE * 0.6 });
  }
}

/** Rooted: a round shrub with berries and his eyes peeking out (blink variant). Pivot at its base. */
function shrub(p: Paint, variant: string): void {
  const bush = p.smooth([-12, 0, -13, -6, -9, -12, -3, -15, 3, -14.6, 9, -12, 12.6, -6, 12, 0]);
  p.shape(bush, { fill: { radial: [-3, -11, 1, 0, -6, 15], stops: [[0, C.mossLight], [0.55, C.moss], [1, C.mossShade]] }, shade: C.mossShade, shadeDepth: 1.6 });
  p.within(bush, () => {
    for (const [x, y, r] of [[-8, -7, 3.4], [-2, -11, 3.6], [5, -10, 3.4], [9, -5, 3], [-4, -3, 3], [3, -4, 3.2]] as const) {
      p.fill(p.circle(x, y, r), C.mossLight, 0.35);
      p.line([x - r * 0.6, y + r * 0.2, x, y - r * 0.5, x + r * 0.6, y + r * 0.2], LINE * 0.6, C.mossShade, true, 0.6);
    }
  });
  for (const [x, y] of [[-6, -9], [6, -7], [1, -3]] as const) {
    p.shape(p.circle(x, y, 1.5), { fill: C.berry, ink: LINE * 0.6 });
    p.fill(p.circle(x - 0.5, y - 0.5, 0.45), 0xffffff, 0.7);
  }
  if (variant !== 'blink') {
    p.fill(p.ellipse(-0.8, -7.4, 0.9, 1), C.eye).fill(p.ellipse(2.2, -7.4, 0.8, 1), C.eye);
    p.fill(p.circle(-0.5, -7.3, 0.35), INK).fill(p.circle(2.4, -7.3, 0.35), INK);
  }
  // Roots splayed at its base.
  for (const [x0, x1] of [[-10, -14], [10, 14], [-3, -5], [4, 6]] as const) p.line([x0, -0.4, x1, 0.6], LINE * 1.2, C.barkShade, true);
}

function parts(): PartSpec[] {
  return [
    { id: 'trunk', w: 24, h: 26, px: 12, py: 22, draw: (p) => trunk(p) },
    { id: 'head', w: 16, h: 20, px: 6, py: 14, variants: ['open', 'blink', 'hurt'], draw: (p, v) => head(p, v) },
    { id: 'legF', w: 14, h: 12, px: 5, py: 2, draw: (p) => leg(p, false) },
    { id: 'legB', w: 14, h: 12, px: 5, py: 2, draw: (p) => leg(p, true) },
    { id: 'upperF', w: 8, h: 11, px: 3, py: 2, draw: (p) => upperArm(p, false) },
    { id: 'upperB', w: 8, h: 11, px: 3, py: 2, draw: (p) => upperArm(p, true) },
    { id: 'foreF', w: 9, h: 14, px: 4, py: 2, draw: (p) => foreArm(p, false) },
    { id: 'foreB', w: 9, h: 14, px: 4, py: 2, draw: (p) => foreArm(p, true) },
    { id: 'shrub', w: 30, h: 18, px: 15, py: 16, variants: ['open', 'blink'], draw: (p, v) => shrub(p, v) },
  ];
}

const BODY = ['body', 'head', 'legF', 'legB', 'armF', 'armB', 'elbowF', 'elbowB'] as const;

function rooted(p: Pose, on: boolean): void {
  for (const b of BODY) p.hidden(b, on);
  p.hidden('shrub', !on);
  // The pinecone a touch smaller than it's painted, so the trunk reads as the body.
  if (!on) p.size('head', 0.88);
}

/** Both vine arms: shoulder and elbow angles (positive swings forward). */
function arms(p: Pose, f: number, fe: number, b: number, be: number): void {
  p.set('armF', f).set('elbowF', fe).set('armB', b).set('elbowB', be);
}

export function brambleRig(): RigDef {
  return {
    id: 'bramble',
    parts: parts(),
    bones: [
      { id: 'body', x: 0, y: -8, part: 'trunk', z: 20, dir: 1 },
      { id: 'legB', parent: 'body', x: -2.6, y: 0, part: 'legB', z: 6, dir: -1 },
      { id: 'legF', parent: 'body', x: 2.2, y: 0.4, part: 'legF', z: 30, dir: -1 },
      { id: 'armB', parent: 'body', x: -2, y: -15, part: 'upperB', z: 8, dir: -1 },
      { id: 'elbowB', parent: 'armB', x: 0, y: 7, part: 'foreB', z: 9, dir: -1 },
      { id: 'head', parent: 'body', x: 0.6, y: -18.6, part: 'head', z: 26, dir: 1, blink: true },
      { id: 'armF', parent: 'body', x: 3, y: -14.6, part: 'upperF', z: 40, dir: -1 },
      { id: 'elbowF', parent: 'armF', x: 0, y: 7, part: 'foreF', z: 41, dir: -1 },
      { id: 'shrub', x: 0, y: 0, part: 'shrub', z: 50, dir: 1, blink: true },
    ],
    fallback: 'idle',
    alias: { tread: 'idle', drown: 'hurt', watch: 'idle', swim: 'run' },
    bounds: { left: -16, right: 20, top: -34, bottom: 2 },
    clips: {
      idle: {
        ms: 1800,
        loop: true,
        pose: (t, p) => {
          rooted(p, false);
          const b = wave(t);
          p.set('body', b * 2).set('head', -b * 3);
          arms(p, 8 + b * 4, 10 - b * 4, -6 - b * 3, 12);
          p.set('legF', 5).set('legB', -5);
        },
      },
      run: {
        ms: 520,
        loop: true,
        pose: (t, p) => {
          rooted(p, false);
          const s = wave(t);
          p.move('body', 0, -Math.abs(Math.cos(t * TAU)) * 1.6).set('body', 6);
          p.set('legF', s * 30).set('legB', -s * 30);
          arms(p, -s * 34 - 10, 30, s * 34 - 10, 30);
          p.set('head', -4);
        },
      },
      jump: {
        ms: 300,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          p.set('legF', 34).set('legB', -14).set('head', -6);
          arms(p, 150 + t * 10, -20, 130, -10);
        },
      },
      fall: {
        ms: 600,
        loop: true,
        pose: (t, p) => {
          rooted(p, false);
          const w = wave(t);
          p.set('legF', 16).set('legB', -16).set('head', 4);
          arms(p, 80 + w * 8, 20, 70 - w * 8, 20);
        },
      },
      land: {
        ms: 220,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          const k = 1 - t;
          p.size('body', 1 + k * 0.12, 1 - k * 0.14).move('body', 0, k * 1.6);
          arms(p, 30, 20, 20, 20);
          p.set('legF', 14).set('legB', -14);
        },
      },
      lashA: {
        ms: 190,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          // Wound back, then cracked forward straight as a whip.
          const k = Math.min(1, t * 2.2);
          p.set('body', 6 + 6 * k).set('head', -4);
          arms(p, -40 + 135 * k, 60 - 60 * k, -14, 20);
          p.set('legF', 16 * k).set('legB', -12);
        },
      },
      lashB: {
        ms: 190,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          const k = Math.min(1, t * 2.2);
          p.set('body', 6 + 6 * k).set('head', -4);
          arms(p, -10, 30, -40 + 135 * k, 60 - 60 * k);
          p.front('armB', 45).front('elbowB', 46);
          p.set('legB', 14 * k).set('legF', -10);
        },
      },
      snag: {
        ms: 260,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          // Overhead, a crack forward, then yanked back hard.
          if (t < 0.35) {
            const k = t / 0.35;
            p.set('body', -6 * k);
            arms(p, 170 * k, -30 * k, 20, 10);
          } else if (t < 0.6) {
            const k = (t - 0.35) / 0.25;
            p.set('body', -6 + 18 * k);
            arms(p, 170 - 80 * k, -30 + 30 * k, 20, 10);
          } else {
            const k = (t - 0.6) / 0.4;
            p.set('body', 12 - 20 * k).move('body', -1.5 * k, 0);
            arms(p, 90 - 70 * k, 60 * k, 10, 20);
          }
          p.set('legF', 18).set('legB', -16).set('head', -6);
        },
      },
      throw: {
        ms: 220,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          // Plucks a berry from his back and lobs it up and over.
          const k = Math.min(1, t * 1.6);
          p.set('body', -4 + 10 * k);
          arms(p, -60 + 200 * k, 40 - 40 * k, -10, 20);
          p.set('head', -8 * k);
        },
      },
      swing: {
        ms: 900,
        loop: true,
        pose: (t, p) => {
          rooted(p, false);
          const w = wave(t);
          // Hanging off the near arm, straight up; legs trailing the swing.
          arms(p, 178, 2, 60 + w * 10, 20);
          p.set('body', -6 + w * 4).set('legF', 20 + w * 14).set('legB', -4 + w * 14).set('head', -10);
        },
      },
      root: {
        ms: 2400,
        loop: true,
        pose: (t, p) => {
          rooted(p, true);
          // The shrub breathes, a leaf's-width sway.
          const w = wave(t);
          p.size('shrub', 1 + w * 0.015, 1 - w * 0.015).set('shrub', w * 1.2);
        },
      },
      hurt: {
        ms: 300,
        loop: false,
        pose: (_t, p) => {
          rooted(p, false);
          p.set('body', -14).set('head', -12).show('head', 'hurt');
          arms(p, -40, 30, -50, 30);
          p.set('legF', 20).set('legB', 8);
        },
      },
      defeat: {
        ms: 600,
        loop: false,
        pose: (t, p) => {
          rooted(p, false);
          // Wilting over backwards.
          const k = Math.min(1, t * 2);
          p.set('body', -80 * k).move('body', -4 * t, 6 * t).show('head', 'hurt');
          arms(p, 60, 40, 50, 40);
          p.set('legF', 40 * k).set('legB', 30 * k);
        },
      },
    },
  };
}
