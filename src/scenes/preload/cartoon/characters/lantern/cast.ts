import { ANVIL_CARTOON, BELLOWS_CARTOON, LAMPLIGHTER_CARTOON, TINKER_CARTOON } from '../../../../../config/cartoon/lantern';
import { INK, LINE, type Paint } from '../../paint';
import { TAU, wave, type RigDef } from '../../rig';

/**
 * Chapter 11's machines as HD rigs (original designs, painted in code): the
 * Lantern's tinkers, lamplighters, bellows and anvils. Brass and teal; every
 * lens turns red for the tell.
 */

const T = TINKER_CARTOON.colors;
const L = LAMPLIGHTER_CARTOON.colors;
const B = BELLOWS_CARTOON.colors;
const A = ANVIL_CARTOON.colors;

/** A round lens: teal, red for the tell, crossed out when dazed. */
function lens(p: Paint, x: number, y: number, r: number, v: string, calm: number, tell: number): void {
  p.shape(p.circle(x, y, r + 0.9), { fill: INK, ink: false });
  if (v === 'dazed') {
    p.line([x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6], 0.6, calm).line([x - r * 0.6, y + r * 0.6, x + r * 0.6, y - r * 0.6], 0.6, calm);
    return;
  }
  const c = v === 'tell' ? tell : calm;
  p.glow(x, y, r * 2.4, c, v === 'tell' ? 0.9 : 0.5);
  p.shape(p.circle(x, y, r), { fill: { radial: [x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r], stops: [[0, 0xffffff], [0.5, c], [1, c]] }, ink: false });
  p.sparkle(x - r * 0.35, y - r * 0.35, r * 0.35);
}

// ---------------------------------------------------------------- The tinker

export function tinkerRig(): RigDef {
  const body = (p: Paint) => {
    const dome = p.smooth([-8, 0, -8, -5, -5, -9.5, 0, -11, 5, -9.5, 8, -5, 8, 0]);
    p.shape(dome, { fill: { linear: [0, -11, 0, 0], stops: [[0, T.brassLight], [0.5, T.brass], [1, T.brassDark]] }, ink: LINE, shade: T.brassDark, shadeDepth: 1.2, gloss: { x: -3, y: -8, rx: 2.6, ry: 1.2, alpha: 0.6 } });
    p.shape(p.rrect(-8.4, -3, 16.8, 3, 1), { fill: T.band, ink: LINE * 0.7 });
    for (const x of [-5, 0, 5]) p.fill(p.circle(x, -1.5, 0.6), T.brassLight);
  };
  const eye = (p: Paint, v: string) => lens(p, 0, 0, 2.6, v, T.lens, T.lensTell);
  const leg = (p: Paint) => {
    // Thigh up and out, shin down to a point.
    p.line([0, 0, 4, -3, 7, 5], 1.6, INK).line([0, 0, 4, -3, 7, 5], 0.9, T.leg);
    p.fill(p.circle(4, -3, 0.9), T.brass);
  };
  const arm = (p: Paint) => {
    p.line([0, 0, 4, 1], 1.1, INK).line([0, 0, 4, 1], 0.6, T.brassDark);
    p.shape(p.poly([4, -0.6, 6.6, -1.8, 7.4, -0.4, 6, 0.6, 7.4, 1.6, 6.6, 2.8, 4, 1.8]), { fill: 0x9aa0a8, ink: LINE * 0.5 });
  };
  return {
    id: 'tinker',
    parts: [
      { id: 'body', w: 20, h: 14, px: 10, py: 12, draw: body },
      { id: 'eye', w: 10, h: 10, px: 5, py: 5, variants: ['calm', 'tell', 'dazed'], draw: eye },
      { id: 'leg', w: 12, h: 12, px: 2, py: 5, draw: leg },
      { id: 'arm', w: 10, h: 7, px: 1, py: 3, draw: arm },
    ],
    bones: [
      { id: 'body', x: 0, y: -6, part: 'body', z: 20, dir: 1 },
      { id: 'eye', parent: 'body', x: 2.5, y: -5.5, part: 'eye', z: 26, dir: 1 },
      { id: 'legB1', parent: 'body', x: -3, y: -1, part: 'leg', z: 10, dir: 1 },
      { id: 'legB2', parent: 'body', x: 3, y: -1, part: 'leg', z: 11, dir: 1 },
      { id: 'legF1', parent: 'body', x: -4, y: 0, part: 'leg', z: 30, dir: 1 },
      { id: 'legF2', parent: 'body', x: 4, y: 0, part: 'leg', z: 31, dir: 1 },
      { id: 'arm', parent: 'body', x: 6, y: -3, part: 'arm', z: 28, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -16, right: 16, top: -22, bottom: 2 },
    clips: {
      idle: { ms: 900, loop: true, pose: (t, p) => {
        p.move('body', 0, wave(t) * 0.6).set('legF1', 150 + wave(t) * 6).set('legF2', 20 - wave(t) * 6).set('legB1', 160 - wave(t) * 5).set('legB2', 30 + wave(t) * 5).set('arm', wave(t) * 10);
      } },
      run: { ms: 280, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        p.move('body', 0, -Math.abs(s) * 1.2).set('legF1', 150 + s * 22).set('legF2', 20 - s * 22).set('legB1', 160 - s * 20).set('legB2', 30 + s * 20).set('arm', -20);
      } },
      crouch: { ms: 500, loop: true, pose: (t, p) => {
        p.move('body', Math.sin(t * TAU * 6) * 0.4, 3).set('legF1', 120).set('legF2', 50).set('legB1', 130).set('legB2', 60).show('eye', 'tell').set('arm', -40);
      } },
      hop: { ms: 400, loop: true, pose: (_t, p) => {
        p.set('body', -12).set('legF1', 200).set('legF2', -20).set('legB1', 200).set('legB2', -10).show('eye', 'tell').set('arm', 30);
      } },
      dazed: { ms: 600, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU * 2);
        p.set('body', 180).move('body', 0, -6).set('legF1', 150 + s * 30).set('legF2', 20 - s * 30).set('legB1', 160 + s * 25).set('legB2', 30 - s * 25).show('eye', 'dazed');
      } },
      hurt: { ms: 260, loop: false, pose: (_t, p) => {
        p.set('body', -14).move('body', -1, 0).show('eye', 'dazed');
      } },
    },
  };
}

// ---------------------------------------------------------------- The lamplighter

export function lamplighterRig(): RigDef {
  const cabinet = (p: Paint) => {
    const box = p.rrect(-5, -16, 10, 16, 2);
    p.shape(box, { fill: { linear: [-5, 0, 5, 0], stops: [[0, L.cabinet], [1, 0x22343e]] }, ink: LINE, light: L.brassLight, lightAlpha: 0.35 });
    p.shape(p.rrect(-5.6, -17.6, 11.2, 3, 1), { fill: L.brass, ink: LINE * 0.7 });
    p.shape(p.rrect(-5.6, -1.4, 11.2, 2.4, 1), { fill: L.brassDark, ink: LINE * 0.7 });
    for (const y of [-11, -6]) p.line([-3.4, y, 3.4, y], 0.6, 0x1a2a30);
  };
  const eye = (p: Paint, v: string) => lens(p, 0, 0, 1.6, v === 'tell' || v === 'hot' ? 'tell' : v, L.eye, L.lampTell);
  const leg = (p: Paint) => {
    p.line([0, 0, 0, 22], 1.8, INK).line([0, 0, 0, 22], 1, L.brassDark);
    p.shape(p.rrect(-2, 21, 4, 1.6, 0.6), { fill: L.brass, ink: LINE * 0.5 });
  };
  const pole = (p: Paint) => {
    p.line([0, 0, 0, -20], 1.5, INK).line([0, 0, 0, -20], 0.8, L.brass);
    p.line([0, -20, 4, -22], 1.2, INK).line([0, -20, 4, -22], 0.6, L.brass);
  };
  const lamp = (p: Paint, v: string) => {
    const c = v === 'tell' ? L.lampTell : v === 'hot' ? L.lampHot : v === 'dazed' ? 0x8a6a3a : L.lamp;
    p.glow(0, 4, v === 'hot' ? 14 : 9, c, v === 'dazed' ? 0.2 : 0.85);
    p.shape(p.poly([-3, 0, 3, 0, 4, 3, 3, 8, -3, 8, -4, 3]), { fill: { radial: [0, 4, 0.5, 0, 4, 5], stops: [[0, 0xffffff], [1, c]] }, ink: LINE * 0.8 });
    p.shape(p.poly([-4, 0, 4, 0, 2, -2.4, -2, -2.4]), { fill: L.brass, ink: LINE * 0.6 });
    p.line([-3, 8, 3, 8], 1.2, L.brassDark);
  };
  return {
    id: 'lamplighter',
    parts: [
      { id: 'cabinet', w: 14, h: 22, px: 7, py: 19, draw: cabinet },
      { id: 'eye', w: 8, h: 8, px: 4, py: 4, variants: ['calm', 'tell', 'hot', 'dazed'], draw: eye },
      { id: 'leg', w: 8, h: 26, px: 4, py: 1, draw: leg },
      { id: 'pole', w: 10, h: 26, px: 2, py: 23, draw: pole },
      { id: 'lamp', w: 14, h: 16, px: 7, py: 4, variants: ['calm', 'tell', 'hot', 'dazed'], draw: lamp },
    ],
    bones: [
      { id: 'cabinet', x: 0, y: -24, part: 'cabinet', z: 20, dir: 1 },
      { id: 'eye', parent: 'cabinet', x: 1.6, y: -12, part: 'eye', z: 22, dir: 1 },
      { id: 'legB', parent: 'cabinet', x: -2, y: 0, part: 'leg', z: 10, dir: -1 },
      { id: 'legF', parent: 'cabinet', x: 2, y: 0, part: 'leg', z: 24, dir: -1 },
      { id: 'pole', parent: 'cabinet', x: 3, y: -14, part: 'pole', z: 26, dir: 1 },
      { id: 'lamp', parent: 'pole', x: 4, y: -22, part: 'lamp', z: 27, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -16, right: 22, top: -66, bottom: 2 },
    clips: {
      idle: { ms: 2200, loop: true, pose: (t, p) => {
        p.set('cabinet', wave(t) * 2).set('pole', 10 + wave(t, 0.3) * 6).set('lamp', -10 - wave(t, 0.5) * 8);
      } },
      walk: { ms: 700, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        p.set('legF', s * 14).set('legB', -s * 14).move('cabinet', 0, -Math.abs(s)).set('pole', 14).set('lamp', -14);
      } },
      aim: { ms: 600, loop: true, pose: (t, p) => {
        p.set('cabinet', 6).set('pole', 64 + Math.sin(t * TAU * 3) * 1.5).set('lamp', -64).show('lamp', 'tell').show('eye', 'tell');
      } },
      fire: { ms: 300, loop: true, pose: (t, p) => {
        p.set('cabinet', -2).move('cabinet', -1 - Math.sin(t * TAU) * 0.6, 0).set('pole', 66).set('lamp', -66).show('lamp', 'hot').show('eye', 'hot');
      } },
      dazed: { ms: 900, loop: true, pose: (t, p) => {
        p.set('cabinet', -16 + wave(t) * 3).set('pole', -30).set('lamp', 40).show('lamp', 'dazed').show('eye', 'dazed');
      } },
      hurt: { ms: 260, loop: false, pose: (_t, p) => {
        p.set('cabinet', -10).set('pole', -10).show('eye', 'dazed');
      } },
    },
  };
}

// ---------------------------------------------------------------- The bellows

export function bellowsRig(): RigDef {
  const pleats = (p: Paint) => {
    const shape = p.smooth([-10, -9, -6, -12, 0, -13, 6, -12, 10, -9, 10, 9, 6, 12, 0, 13, -6, 12, -10, 9]);
    p.shape(shape, { fill: { radial: [-2, -4, 2, 0, 0, 14], stops: [[0, B.leatherLight], [1, B.leather]] }, ink: LINE, shade: 0x4a1a12, shadeDepth: 1.6 });
    for (const x of [-6, -2, 2, 6]) p.line([x, -11.5, x + 1, 0, x, 11.5], 0.7, 0x4a1a12, true, 0.8);
  };
  const plate = (p: Paint, v: string) => {
    p.shape(p.rrect(-2.4, -13, 4.8, 26, 1.6), { fill: { linear: [-2, 0, 2, 0], stops: [[0, 0xffd88a], [1, B.brassDark]] }, ink: LINE });
    if (v !== 'back') lens(p, 0.6, -6, 1.8, v, B.eye, B.eyeTell);
  };
  const nozzle = (p: Paint) => {
    p.shape(p.poly([0, -4, 10, -2.4, 13, -4.6, 13, 4.6, 10, 2.4, 0, 4]), { fill: { linear: [0, -4, 0, 4], stops: [[0, 0xe8c080], [1, B.nozzle]] }, ink: LINE });
    p.fill(p.ellipse(13, 0, 1.2, 4.2), 0x2a1a10);
  };
  const leg = (p: Paint) => {
    p.shape(p.rrect(-2, 0, 4, 5, 1), { fill: B.brassDark, ink: LINE * 0.7 });
    p.shape(p.rrect(-3, 4.4, 6, 2, 0.8), { fill: B.brass, ink: LINE * 0.6 });
  };
  return {
    id: 'bellows',
    parts: [
      { id: 'pleats', w: 26, h: 30, px: 13, py: 15, draw: pleats },
      { id: 'front', w: 10, h: 30, px: 5, py: 15, variants: ['calm', 'tell', 'dazed'], draw: plate },
      { id: 'back', w: 10, h: 30, px: 5, py: 15, variants: ['back'], draw: plate },
      { id: 'nozzle', w: 18, h: 12, px: 1, py: 6, draw: nozzle },
      { id: 'leg', w: 8, h: 9, px: 4, py: 1, draw: leg },
    ],
    bones: [
      { id: 'pleats', x: 0, y: -14, part: 'pleats', z: 20, dir: 1 },
      { id: 'back', parent: 'pleats', x: -11, y: 0, part: 'back', z: 18, dir: 1 },
      { id: 'front', parent: 'pleats', x: 11, y: 0, part: 'front', z: 22, dir: 1 },
      { id: 'nozzle', parent: 'front', x: 2, y: 3, part: 'nozzle', z: 24, dir: 1 },
      { id: 'legB', parent: 'pleats', x: -7, y: 7, part: 'leg', z: 12, dir: -1 },
      { id: 'legF', parent: 'pleats', x: 7, y: 7, part: 'leg', z: 26, dir: -1 },
    ],
    fallback: 'idle',
    bounds: { left: -18, right: 30, top: -32, bottom: 2 },
    clips: {
      idle: { ms: 1800, loop: true, pose: (t, p) => {
        const b = 1 + wave(t) * 0.05;
        p.size('pleats', b, 1).move('front', (b - 1) * 11, 0).move('back', -(b - 1) * 11, 0);
      } },
      inhale: { ms: 850, loop: false, pose: (t, p) => {
        const b = 1 + t * 0.45;
        p.size('pleats', b, 1 + t * 0.08).move('front', (b - 1) * 11, 0).move('back', -(b - 1) * 11, 0).show('front', 'tell').move('pleats', 0, -t);
      } },
      blow: { ms: 220, loop: true, pose: (t, p) => {
        const b = 0.72 + Math.sin(t * TAU) * 0.04;
        p.size('pleats', b, 0.96).move('front', (b - 1) * 11, 0).move('back', -(b - 1) * 11, 0).show('front', 'tell').set('nozzle', Math.sin(t * TAU * 2) * 3);
      } },
      dazed: { ms: 1000, loop: true, pose: (t, p) => {
        p.size('pleats', 0.8, 0.9).move('front', -2, 0).move('back', 2, 0).show('front', 'dazed').set('pleats', wave(t) * 5).set('nozzle', 30);
      } },
      hurt: { ms: 260, loop: false, pose: (_t, p) => {
        p.size('pleats', 0.9, 1.05).set('pleats', -8).show('front', 'dazed');
      } },
    },
  };
}

// ---------------------------------------------------------------- The anvil

export function anvilRig(): RigDef {
  const body = (p: Paint) => {
    // An anvil on its side for a torso: the horn forward, the heel back.
    const shape = p.poly([-11, -2, -12, -16, -9, -20, 6, -20, 15, -17, 9, -14, 8, -6, 11, -2]);
    p.shape(shape, { fill: { linear: [0, -20, 0, -2], stops: [[0, A.ironLight], [0.5, A.iron], [1, A.ironDark]] }, ink: LINE * 1.1, light: 0xffffff, lightAlpha: 0.25 });
  };
  const plate = (p: Paint, v: string) => {
    // The brass face plate: the armour that takes front hits.
    p.shape(p.rrect(-5, -7, 10, 14, 2.2), { fill: { linear: [-5, -7, 5, 7], stops: [[0, A.plateLight], [1, A.plate]] }, ink: LINE, gloss: { x: -2, y: -4, rx: 1.6, ry: 2.4, alpha: 0.5 } });
    for (const [x, y] of [[-3.4, -5.4], [3.4, -5.4], [-3.4, 5.4], [3.4, 5.4]]) p.fill(p.circle(x, y, 0.6), A.ironDark);
    lens(p, 0, -1, 2, v, A.eye, A.eyeTell);
    if (v === 'dazed') p.line([-4, 3, -1, 1, 2, 4], 0.7, A.ironDark);
  };
  const leg = (p: Paint) => {
    p.shape(p.rrect(-3.4, 0, 6.8, 9, 1.6), { fill: A.iron, ink: LINE });
    p.shape(p.rrect(-4.6, 8, 9.2, 3, 1), { fill: A.ironDark, ink: LINE * 0.8 });
  };
  const arm = (p: Paint) => {
    p.line([0, 0, 0, 9], 2.6, INK).line([0, 0, 0, 9], 1.8, A.iron);
  };
  const hammer = (p: Paint) => {
    p.line([0, 0, 0, 13], 1.8, INK).line([0, 0, 0, 13], 1.1, 0x8a6a3a);
    p.shape(p.rrect(-7, 11, 14, 7, 1.4), { fill: { linear: [0, 11, 0, 18], stops: [[0, 0x8a8e9a], [1, A.hammer]] }, ink: LINE, light: 0xffffff, lightAlpha: 0.3 });
    p.shape(p.rrect(-7.6, 13, 2, 3, 0.4), { fill: A.plate, ink: false });
    p.shape(p.rrect(5.6, 13, 2, 3, 0.4), { fill: A.plate, ink: false });
  };
  return {
    id: 'anvil',
    parts: [
      { id: 'body', w: 32, h: 24, px: 14, py: 22, draw: body },
      { id: 'plate', w: 14, h: 18, px: 7, py: 9, variants: ['calm', 'tell', 'dazed'], draw: plate },
      { id: 'leg', w: 12, h: 14, px: 6, py: 1, draw: leg },
      { id: 'arm', w: 8, h: 12, px: 4, py: 1, draw: arm },
      { id: 'hammer', w: 18, h: 22, px: 9, py: 1, draw: hammer },
    ],
    bones: [
      { id: 'body', x: 0, y: -12, part: 'body', z: 20, dir: 1 },
      { id: 'plate', parent: 'body', x: 5, y: -10, part: 'plate', z: 24, dir: 1 },
      { id: 'legB', parent: 'body', x: -6, y: -2, part: 'leg', z: 10, dir: -1 },
      { id: 'legF', parent: 'body', x: 4, y: -2, part: 'leg', z: 26, dir: -1 },
      { id: 'arm', parent: 'body', x: -4, y: -16, part: 'arm', z: 28, dir: -1 },
      { id: 'hammer', parent: 'arm', x: 0, y: 8, part: 'hammer', z: 29, dir: -1 },
    ],
    fallback: 'idle',
    bounds: { left: -24, right: 24, top: -48, bottom: 2 },
    clips: {
      idle: { ms: 2000, loop: true, pose: (t, p) => {
        p.move('body', 0, wave(t) * 0.5).set('arm', -150).set('hammer', 30 + wave(t) * 3);
      } },
      walk: { ms: 900, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        p.set('legF', s * 16).set('legB', -s * 16).move('body', 0, -Math.abs(s) * 1.4).set('body', s * 2).set('arm', -150).set('hammer', 30);
      } },
      raise: { ms: 1000, loop: false, pose: (t, p) => {
        p.set('arm', -150 - t * 40).set('hammer', 30 + t * 30).set('body', -6 * t).show('plate', 'tell').move('body', Math.sin(t * TAU * 8) * 0.3 * t, 0);
      } },
      slam: { ms: 360, loop: false, pose: (t, p) => {
        const k = Math.min(1, t * 3);
        p.set('arm', -190 + k * 200).set('hammer', 60 - k * 60).set('body', 10 * k).move('body', 2 * k, 2 * k).show('plate', 'tell');
      } },
      dazed: { ms: 900, loop: true, pose: (t, p) => {
        p.set('body', -12 + wave(t) * 4).set('arm', -40).set('hammer', 20).show('plate', 'dazed');
      } },
      hurt: { ms: 260, loop: false, pose: (_t, p) => {
        p.set('body', -8).move('body', -2, 0);
      } },
    },
  };
}
