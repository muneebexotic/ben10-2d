import { CROW_CARTOON, ORRERY_CARTOON, ROCKER_CARTOON, SHADE_CARTOON } from '../../../../../config/cartoon/vesper';
import { INK, LINE, mix, shadeOf, type Paint } from '../../paint';
import { TAU, wave, type Pose, type RigDef } from '../../rig';

/**
 * Chapter 9's enemies as HD rigs (original designs, painted in code): UMBRA's
 * shades, the gloom crows, the possessed rocking chairs and orreries.
 */

const S = SHADE_CARTOON.colors;
const C = CROW_CARTOON.colors;
const R = ROCKER_CARTOON.colors;
const O = ORRERY_CARTOON.colors;

// ---------------------------------------------------------------- The shade

export function shadeRig(): RigDef {
  const body = (p: Paint) => {
    // A hooded teardrop of shadow, its hem torn into smoke.
    const shape = p.smooth([-7, 0, -9, -11, -8.4, -23, -5, -31, 0, -34, 5, -31, 8.4, -23, 9, -11, 7, 0, 4, -3, 1.4, 1, -2, -3.4]);
    p.shape(shape, { fill: { radial: [0, -22, 2, 0, -16, 20], stops: [[0, S.bodyLight], [0.65, S.body], [1, 0x07050f]] }, ink: LINE * 0.9, inkColor: 0x05030a, light: S.edge, lightAlpha: 0.5, lightDepth: 1 });
    // The hood's opening: a darker hollow the eyes sit in.
    p.fill(p.ellipse(0, -26, 4.6, 3.6), 0x05030a, 0.85);
  };
  const eyes = (p: Paint, v: string) => {
    if (v === 'shut') {
      for (const s of [-1, 1]) p.line([s * 3.6, -26, s * 1.4, -25.6], 0.7, S.eye, false, 0.6);
      return;
    }
    const c = v === 'tell' ? S.eyeTell : S.eye;
    for (const s of [-1, 1]) {
      p.glow(s * 2.4, -26.2, 3.4, c, v === 'tell' ? 0.9 : 0.5);
      p.fill(p.ellipse(s * 2.4, -26.2, 1.1, v === 'tell' ? 1.4 : 0.9), 0xffffff);
    }
  };
  const arm = (p: Paint) => {
    p.shape(p.capsule(0, 0, 1.6, 0, 11, 1), { fill: S.body, ink: LINE * 0.7, inkColor: 0x05030a });
    // Three long hooked fingers.
    for (const dx of [-1.6, 0, 1.6]) p.line([dx * 0.4, 11, dx, 15, dx * 1.6 + 0.8, 17.4], 0.9, 0x05030a, true).line([dx * 0.4, 11, dx, 15, dx * 1.6 + 0.8, 17.4], 0.45, S.edge, true, 0.8);
  };
  const tail = (p: Paint, v: string) => {
    const k = v === 'a' ? 0 : v === 'b' ? 1 : 2;
    for (let i = 0; i < 4; i++) {
      const x = -6 + i * 4 + Math.sin(k * 2 + i) * 1.4;
      p.fill(p.smooth([x - 2, 0, x, 4 + ((i + k) % 3) * 2, x + 2, 0]), S.body, 0.75);
    }
  };
  const drift = (t: number, p: Pose) => {
    const s = wave(t);
    p.move('body', 0, s * 1.4).set('body', s * 3).set('armF', 18 + s * 12).set('armB', -14 - s * 10);
  };
  return {
    id: 'shade',
    parts: [
      { id: 'body', w: 22, h: 40, px: 11, py: 36, draw: body },
      { id: 'eyes', w: 12, h: 8, px: 6, py: 30, variants: ['calm', 'tell', 'shut'], draw: eyes },
      { id: 'arm', w: 10, h: 21, px: 5, py: 2, draw: arm },
      { id: 'tail', w: 18, h: 10, px: 9, py: 2, variants: ['a', 'b', 'c'], draw: tail },
    ],
    bones: [
      { id: 'body', x: 0, y: -4, part: 'body', z: 20, dir: 1 },
      { id: 'tail', parent: 'body', x: 0, y: -1, part: 'tail', z: 18, dir: 1, cycle: { variants: ['a', 'b', 'c'], fps: 9 } },
      { id: 'eyes', parent: 'body', x: 1, y: 0, part: 'eyes', z: 26, dir: 1 },
      { id: 'armB', parent: 'body', x: -5, y: -24, part: 'arm', z: 10, dir: -1 },
      { id: 'armF', parent: 'body', x: 5, y: -24, part: 'arm', z: 30, dir: -1 },
    ],
    fallback: 'drift',
    alias: { idle: 'drift' },
    bounds: { left: -16, right: 18, top: -42, bottom: 6 },
    clips: {
      drift: { ms: 1400, loop: true, pose: drift },
      tell: { ms: 600, loop: false, pose: (t, p) => {
        // Rearing up, claws drawn back behind its head, eyes red.
        p.move('body', 0, -3 * t).set('body', -12 * t).set('armF', 150 * t + 10).set('armB', 120 * t).show('eyes', 'tell').size('body', 1, 1 + 0.08 * t);
      } },
      claw: { ms: 320, loop: false, pose: (t, p) => {
        p.set('body', 14).move('body', 2, 0).set('armF', 160 - t * 230).set('armB', 120 - t * 190).show('eyes', 'tell');
      } },
      burn: { ms: 400, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU * 3);
        p.size('body', 0.9 + s * 0.04, 0.86).move('body', s * 0.8, 2).set('armF', 60).set('armB', -50).show('eyes', 'shut');
      } },
      hurt: { ms: 300, loop: false, pose: (_t, p) => {
        p.set('body', -16).move('body', -2, 0).set('armF', -40).set('armB', -60).show('eyes', 'shut');
      } },
    },
  };
}

// ---------------------------------------------------------------- The gloom crow

export function crowRig(): RigDef {
  const body = (p: Paint) => {
    const b = p.smooth([-8, -2, -6, -9, 1, -11, 7, -7, 8, -2, 2, 1]);
    p.shape(b, { fill: { linear: [0, -11, 0, 1], stops: [[0, C.bodyLight], [1, C.body]] }, ink: LINE, light: 0x6a6a9a, lightAlpha: 0.4 });
    // The tail fan.
    p.shape(p.poly([-7, -4, -14, -2, -13, 1, -7, -1]), { fill: C.body, ink: LINE * 0.8 });
  };
  const head = (p: Paint, v: string) => {
    p.shape(p.circle(0, 0, 3.6), { fill: C.body, ink: LINE * 0.8, light: 0x6a6a9a, lightAlpha: 0.4 });
    const open = v === 'caw';
    p.shape(p.poly([2.6, -1.2, 8, open ? -1.6 : 0, 2.6, 0.4]), { fill: C.beak, ink: LINE * 0.6 });
    if (open) p.shape(p.poly([2.6, 0.6, 7.4, 2.4, 2.6, 1.4]), { fill: C.beak, ink: LINE * 0.6 });
    p.glow(1, -0.8, 2.4, v === 'caw' ? 0xff3a4a : C.eye, 0.7);
    p.fill(p.circle(1, -0.8, 0.8), v === 'caw' ? 0xff6a6a : 0xffffff);
  };
  const wing = (p: Paint, v: string) => {
    // Wings of smoke: feathers that blur into wisps at their tips.
    const k = v === 'b' ? 1 : 0;
    const w = p.smooth([0, 0, 4, -3, 12, -2 - k, 16, 1 + k, 10, 3, 2, 3]);
    p.shape(w, { fill: { linear: [0, 0, 16, 0], stops: [[0, C.body], [0.7, C.smoke], [1, C.smoke, 0.2]] }, ink: LINE * 0.7 });
    for (let i = 0; i < 3; i++) p.fill(p.circle(13 + i * 2, 1 + Math.sin(i + k) * 1.4, 1.6 - i * 0.4), C.smoke, 0.5 - i * 0.12);
  };
  const leg = (p: Paint) => {
    p.line([0, 0, 0, 4], 0.7, INK).line([0, 4, 2, 5], 0.6, INK).line([0, 4, -1.6, 5], 0.6, INK);
  };
  return {
    id: 'crow',
    parts: [
      { id: 'body', w: 26, h: 16, px: 15, py: 12, draw: body },
      { id: 'head', w: 14, h: 10, px: 4, py: 5, variants: ['calm', 'caw'], draw: head },
      { id: 'wing', w: 20, h: 10, px: 1, py: 5, variants: ['a', 'b'], draw: wing },
      { id: 'leg', w: 6, h: 7, px: 2, py: 1, draw: leg },
    ],
    bones: [
      { id: 'body', x: 0, y: -5, part: 'body', z: 20, dir: 1 },
      { id: 'legB', parent: 'body', x: -1, y: 0, part: 'leg', z: 8, dir: 1 },
      { id: 'legF', parent: 'body', x: 2, y: 0, part: 'leg', z: 24, dir: 1 },
      { id: 'wingB', parent: 'body', x: -2, y: -7, part: 'wing', z: 10, dir: -1, cycle: { variants: ['a', 'b'], fps: 6 } },
      { id: 'head', parent: 'body', x: 5, y: -9, part: 'head', z: 30, dir: 1 },
      { id: 'wingF', parent: 'body', x: -1, y: -6, part: 'wing', z: 28, dir: -1, cycle: { variants: ['a', 'b'], fps: 6 } },
    ],
    fallback: 'perch',
    alias: { idle: 'perch' },
    bounds: { left: -18, right: 16, top: -24, bottom: 2 },
    clips: {
      perch: { ms: 1600, loop: true, pose: (t, p) => {
        const twitch = Math.sin(t * TAU * 2) > 0.85 ? 18 : 0;
        p.set('wingF', 170).set('wingB', 175).set('head', twitch).set('body', wave(t) * 2);
      } },
      rear: { ms: 520, loop: false, pose: (t, p) => {
        p.set('wingF', 170 - t * 120).set('wingB', 175 - t * 110).set('body', -18 * t).set('head', -20 * t).show('head', 'caw').move('body', 0, -2 * t);
      } },
      dive: { ms: 300, loop: true, pose: (_t, p) => {
        p.set('wingF', 160).set('wingB', 165).set('body', 26).set('head', 10).show('head', 'caw').hidden('legF').hidden('legB');
      } },
      fly: { ms: 300, loop: true, pose: (t, p) => {
        const s = wave(t);
        p.set('wingF', 90 + s * 60).set('wingB', 95 + s * 60).set('body', -6).hidden('legF').hidden('legB');
      } },
      hurt: { ms: 300, loop: false, pose: (_t, p) => {
        p.set('wingF', 40).set('wingB', 60).set('body', -30).show('head', 'caw');
      } },
    },
  };
}

// ---------------------------------------------------------------- The rocker

export function rockerRig(): RigDef {
  const chair = (p: Paint) => {
    // Runners, seat, legs, armrests; the tall carved back is its own part (it rocks).
    p.shape(p.smooth([-13, -1, -6, 1.4, 6, 1.4, 13, -1, 12, 0.6, 6, 2.6, -6, 2.6, -12, 0.6]), { fill: R.woodDark, ink: LINE * 0.8 });
    for (const x of [-8, 7]) p.shape(p.rrect(x, -10, 2.4, 10, 0.5), { fill: R.wood, ink: LINE * 0.7 });
    p.shape(p.rrect(-10, -12, 20, 3, 1), { fill: { linear: [0, -12, 0, -9], stops: [[0, R.woodLight], [1, R.wood]] }, ink: LINE * 0.8 });
    p.shape(p.rrect(-9, -14, 16, 3, 1.2), { fill: R.cushion, ink: LINE * 0.6 });
    p.shape(p.rrect(-11, -19, 6, 2, 0.8), { fill: R.wood, ink: LINE * 0.6 });
    p.line([-9, -17, -9, -12], 1.2, R.woodDark);
  };
  const back = (p: Paint, v: string) => {
    const b = p.smooth([-3, 0, -4, -10, -3, -18, 0, -21, 3, -18, 4, -10, 3, 0]);
    p.shape(b, { fill: { linear: [-4, 0, 4, 0], stops: [[0, R.woodLight], [1, R.woodDark]] }, ink: LINE });
    for (const y of [-6, -12]) p.line([-2.6, y, 2.6, y], 0.7, R.woodDark);
    // The carving has eyes in it now.
    const tell = v === 'tell';
    const dazed = v === 'dazed';
    for (const dy of [-16.4]) {
      if (dazed) {
        p.line([-2, dy - 1, 0, dy + 1], 0.6, R.eye).line([-2, dy + 1, 0, dy - 1], 0.6, R.eye);
      } else {
        p.glow(-0.4, dy, 3, tell ? 0xff3a4a : R.eye, 0.8);
        p.fill(p.ellipse(-0.4, dy, 1.6, tell ? 0.6 : 1), tell ? 0xff8a8a : 0xd8ffc8);
      }
    }
  };
  return {
    id: 'rocker',
    parts: [
      { id: 'chair', w: 30, h: 24, px: 15, py: 20, draw: chair },
      { id: 'back', w: 12, h: 24, px: 6, py: 22, variants: ['calm', 'tell', 'dazed'], draw: back },
    ],
    bones: [
      { id: 'chair', x: 0, y: -3, part: 'chair', z: 20, dir: 1 },
      { id: 'back', parent: 'chair', x: -10, y: -11, part: 'back', z: 10, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -16, right: 16, top: -38, bottom: 2 },
    clips: {
      idle: { ms: 1500, loop: true, pose: (t, p) => {
        p.set('chair', wave(t) * 7).set('back', -8);
      } },
      windup: { ms: 700, loop: true, pose: (t, p) => {
        // Rocking faster and harder, tipping right back: the eyes go red.
        p.set('chair', -16 + Math.sin(t * TAU * 3) * 9).set('back', -14).show('back', 'tell');
      } },
      charge: { ms: 260, loop: true, pose: (t, p) => {
        p.set('chair', 18 + Math.sin(t * TAU) * 6).set('back', 6).show('back', 'tell').move('chair', 0, -Math.abs(Math.sin(t * TAU)) * 2);
      } },
      dazed: { ms: 600, loop: true, pose: (t, p) => {
        p.set('chair', -150 + Math.sin(t * TAU) * 6).move('chair', 0, 4).set('back', 0).show('back', 'dazed');
      } },
      hurt: { ms: 300, loop: false, pose: (_t, p) => {
        p.set('chair', -20).show('back', 'dazed');
      } },
    },
  };
}

// ---------------------------------------------------------------- The orrery

export function orreryRig(): RigDef {
  const base = (p: Paint) => {
    for (const [x0, x1] of [[-11, -2], [11, 2]] as const) p.line([x0, 0, x1, -12], 1.6, INK).line([x0, 0, x1, -12], 0.9, O.brassDark);
    p.shape(p.rrect(-2, -20, 4, 9, 1), { fill: { linear: [-2, 0, 2, 0], stops: [[0, O.brassLight], [1, O.brassDark]] }, ink: LINE * 0.7 });
    p.stroke(p.ellipse(0, -20, 12, 3), O.brass, 0.8);
  };
  const sun = (p: Paint) => {
    p.glow(0, 0, 8, O.sun, 0.5);
    p.shape(p.circle(0, 0, 4.6), { fill: { radial: [-1.4, -1.4, 0.5, 0, 0, 4.6], stops: [[0, 0xffffff], [1, O.sun]] }, ink: LINE * 0.8 });
  };
  const arm = (p: Paint, v: string) => {
    // A brass arm out to a planet (variants: a blue one, a red-hot one winding up, none: it's been flung).
    p.line([0, 0, 14, 0], 1.1, INK).line([0, 0, 14, 0], 0.6, O.brassLight);
    if (v === 'gone') return;
    const hot = v === 'hot';
    if (hot) p.glow(15, 0, 6, 0xff3a3a, 0.9);
    p.shape(p.circle(15, 0, hot ? 3.4 : 2.8), { fill: { radial: [14, -1, 0.4, 15, 0, 3], stops: [[0, 0xffffff], [1, hot ? 0xff4a3a : O.planetA]] }, ink: LINE * 0.6 });
  };
  const small = (p: Paint) => {
    p.line([0, 0, 9, 0], 0.9, INK).line([0, 0, 9, 0], 0.5, O.brass);
    p.shape(p.circle(10, 0, 1.8), { fill: O.planetB, ink: LINE * 0.5 });
  };
  return {
    id: 'orrery',
    parts: [
      { id: 'base', w: 26, h: 24, px: 13, py: 22, draw: base },
      { id: 'sun', w: 18, h: 18, px: 9, py: 9, draw: sun },
      { id: 'arm', w: 22, h: 10, px: 2, py: 5, variants: ['cold', 'hot', 'gone'], draw: arm },
      { id: 'small', w: 14, h: 6, px: 2, py: 3, draw: small },
    ],
    bones: [
      { id: 'base', x: 0, y: 0, part: 'base', z: 10, dir: 1 },
      { id: 'sun', parent: 'base', x: 0, y: -23, part: 'sun', z: 20, dir: 1 },
      { id: 'arm', parent: 'sun', x: 0, y: 0, part: 'arm', z: 24, dir: 1 },
      { id: 'small', parent: 'sun', x: 0, y: 0, part: 'small', z: 22, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -20, right: 20, top: -44, bottom: 2 },
    clips: {
      idle: { ms: 3000, loop: true, pose: (t, p) => {
        p.set('arm', t * 360).set('small', -t * 720).size('arm', 1, 0.8);
      } },
      spin: { ms: 400, loop: true, pose: (t, p) => {
        p.set('arm', t * 360 * 2).set('small', -t * 720).show('arm', 'hot').move('base', Math.sin(t * TAU * 4) * 0.6, 0);
      } },
      fling: { ms: 300, loop: false, pose: (t, p) => {
        p.set('arm', -40 + t * 200).set('small', -t * 300).show('arm', 'gone');
      } },
      broken: { ms: 900, loop: true, pose: (t, p) => {
        p.set('arm', 120 + wave(t) * 4).set('small', 200).show('arm', 'gone').set('sun', 14).set('base', 6);
      } },
      hurt: { ms: 300, loop: false, pose: (_t, p) => {
        p.set('base', -8).set('arm', 200).set('small', 40);
      } },
    },
  };
}

/** A darker or lighter shade of the cast's colours (exported for the boss's possessed props). */
export const vesperTone = { shade: (c: number, k: number) => shadeOf(c, k), mix } as const;
