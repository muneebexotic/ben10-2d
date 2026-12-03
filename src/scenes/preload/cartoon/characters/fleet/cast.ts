import { BREACHER_CARTOON, LENS_CARTOON, SEEKER_CARTOON, TROOPER_CARTOON } from '../../../../../config/cartoon/fleet';
import { INK, LINE, type Paint } from '../../paint';
import { TAU, wave, type RigDef } from '../../rig';

/**
 * Chapter 12's fleet as HD rigs (original designs, painted in code): the
 * owner's trooper, the seekers, the breacher pods and the siphon lenses.
 * Limbs are drawn hanging down (+y) from their joint; a negative angle swings
 * one forward for a rig facing right.
 */

const T = TROOPER_CARTOON.colors;
const S = SEEKER_CARTOON.colors;
const B = BREACHER_CARTOON.colors;
const L = LENS_CARTOON.colors;

/** A red light: dim, burning (the tell) or out. */
function redLight(p: Paint, path: Path2D, v: string, cx: number, cy: number, r: number): void {
  const c = v === 'tell' || v === 'fire' ? T.redHot : v === 'dazed' ? T.redDim : T.red;
  if (v !== 'dazed') p.glow(cx, cy, r, T.red, v === 'tell' || v === 'fire' ? 0.95 : 0.55);
  p.shape(path, { fill: c, ink: false });
}

const plate = (light = T.plateLight, mid = T.plate, dark = T.plateDark) => ({ linear: [0, -10, 0, 10] as const, stops: [[0, light], [0.55, mid], [1, dark]] as const });

// ---------------------------------------------------------------- The trooper (the owner's robot)

export function trooperRig(): RigDef {
  const head = (p: Paint, v: string) => {
    // A smooth helmet, the crown swept back; the face plate flat in front; a round ear disc.
    const helm = p.smooth([-5.2, 1.2, -5.6, -4, -3.8, -8.4, 0.6, -9.6, 4.4, -8, 5.6, -4, 5.4, 0.6, 3.6, 2.6, -2.4, 2.8]);
    p.shape(helm, { fill: { linear: [0, -10, 0, 3], stops: [[0, T.plateLight], [0.5, T.plate], [1, T.plateDark]] }, ink: LINE, shade: T.plateDark, shadeDepth: 1.1, gloss: { x: -1.2, y: -7.6, rx: 2.4, ry: 0.9, alpha: 0.45 } });
    // Indigo crest down the crown.
    p.shape(p.smooth([-4.6, -5.2, -2.6, -8.6, 1.4, -9.4, 3.6, -8.2, 0.4, -7.6, -2.4, -6.2]), { fill: T.armor, ink: LINE * 0.5 });
    // The face plate and its visor slit.
    p.shape(p.poly([2.2, -4.8, 5.8, -4.8, 5.6, 1.2, 3.4, 2.6, 2.2, 1.6]), { fill: 0x1e1e26, ink: LINE * 0.6 });
    redLight(p, p.rrect(2.4, -3.6, 3.6, 1.3, 0.5), v, 4.4, -3, 5);
    if (v === 'dazed') p.line([2.6, -1, 5.4, -1], 0.4, T.redDim);
    // The ear disc.
    p.shape(p.circle(-1.4, -2.4, 2.1), { fill: T.plateDark, ink: LINE * 0.6 });
    p.shape(p.circle(-1.4, -2.4, 1.1), { fill: T.plate, ink: false });
  };
  const torso = (p: Paint, v: string) => {
    // Broad chest tapering to a narrow waist.
    const chest = p.smooth([-5.4, -16.4, 0, -17.6, 6.2, -16, 6.4, -10, 4, -4.8, 2.6, 0, -2.6, 0, -4, -5, -6, -10.6]);
    p.shape(chest, { fill: plate(), ink: LINE, shade: T.plateDark, shadeDepth: 1.3, light: T.plateLight, lightAlpha: 0.3 });
    // The black midriff and a hexagonal chest plate.
    p.shape(p.poly([-3.4, -5.6, 3.6, -5.6, 2.4, 0, -2.4, 0]), { fill: T.joint, ink: LINE * 0.5 });
    p.shape(p.poly([-3.6, -9.4, 3.8, -9.4, 5, -7.4, 3.2, -5.8, -3, -5.8, -4.6, -7.4]), { fill: T.plateDark, ink: LINE * 0.5 });
    // The red chevron vent on the near side of the chest.
    redLight(p, p.poly([1.6, -14.2, 4.6, -14.2, 5.2, -12.6, 4.4, -12.6, 4, -13.4, 1.6, -13.4]), v, 3.4, -13.4, 6);
    redLight(p, p.poly([-3.8, -14.2, -1.2, -14.2, -1.2, -13.4, -3.2, -13.4, -3.6, -12.6, -4.4, -12.6]), v, -2.4, -13.4, 5);
  };
  const pelvis = (p: Paint) => {
    p.shape(p.poly([-4.4, -1.6, 4.4, -1.6, 3.6, 2.4, 1.2, 5.2, -1.2, 5.2, -3.6, 2.4]), { fill: { linear: [0, -2, 0, 5], stops: [[0, T.armorLight], [1, T.armorDark]] }, ink: LINE, shade: T.armorDark });
  };
  const pad = (p: Paint) => {
    // An angular indigo pauldron.
    p.shape(p.poly([-4.4, -1.6, 1.6, -3.6, 5.6, -1, 5, 3.4, 1.4, 5.4, -3.8, 3.6]), { fill: { linear: [0, -4, 0, 5], stops: [[0, T.armorLight], [0.6, T.armor], [1, T.armorDark]] }, ink: LINE, shade: T.armorDark, gloss: { x: 0.6, y: -1.6, rx: 2, ry: 0.7, alpha: 0.4 } });
  };
  const upper = (p: Paint) => {
    p.shape(p.capsule(0, 0, 2.2, 0, 8.4, 1.9), { fill: T.plate, ink: LINE, shade: T.plateDark });
    p.shape(p.circle(0, 9, 1.6), { fill: T.joint, ink: LINE * 0.5 });
  };
  const fist = (p: Paint) => {
    // Forearm with an indigo guard, a mechanical hand.
    p.shape(p.smooth([-2.2, 0, 2.2, 0, 2.6, 6, 1.6, 8.4, -1.6, 8.4, -2.4, 6]), { fill: { linear: [-2, 0, 2, 0], stops: [[0, T.armorLight], [1, T.armorDark]] }, ink: LINE, shade: T.armorDark });
    p.shape(p.rrect(-1.8, 8.4, 3.6, 3.6, 1), { fill: T.joint, ink: LINE * 0.6 });
    p.line([-1, 11.6, -1.2, 13], 0.7, T.plate).line([0.4, 12, 0.4, 13.4], 0.7, T.plate).line([1.6, 11.6, 1.8, 12.8], 0.7, T.plate);
  };
  const cannon = (p: Paint, v: string) => {
    // The arm cannon: an indigo housing round the forearm, two red strips, a black barrel.
    p.shape(p.smooth([-3.2, -0.4, 3.2, -0.4, 3.8, 9, 3, 12.4, -3, 12.4, -3.6, 9]), { fill: { linear: [-3, 0, 3, 0], stops: [[0, T.armorLight], [0.5, T.armor], [1, T.armorDark]] }, ink: LINE, shade: T.armorDark, gloss: { x: -1.4, y: 3, rx: 0.7, ry: 2.6, alpha: 0.35 } });
    redLight(p, p.rrect(-1.8, 3, 1, 6.6, 0.4), v, -1.3, 6.3, 4);
    redLight(p, p.rrect(0.6, 3, 1, 6.6, 0.4), v, 1.1, 6.3, 4);
    p.shape(p.rrect(-2.2, 12, 4.4, 3.4, 0.8), { fill: T.joint, ink: LINE * 0.7 });
    p.shape(p.circle(0, 15.2, 1.2), { fill: v === 'fire' ? T.redHot : 0x000000, ink: false });
    if (v === 'fire') {
      p.glow(0, 17, 9, T.red, 1);
      p.shape(p.star(0, 17.4, 4.6, 1.8, 6), { fill: T.redHot, ink: false });
    }
  };
  const thigh = (p: Paint) => {
    p.shape(p.capsule(0, 0, 2.6, 0, 9.4, 2.1), { fill: T.joint, ink: LINE });
    p.shape(p.poly([-2.8, 1, 3, 0.4, 3.4, 6.6, 1.6, 8.6, -2.6, 7.4]), { fill: { linear: [0, 0, 0, 9], stops: [[0, T.armorLight], [1, T.armorDark]] }, ink: LINE * 0.8, shade: T.armorDark });
  };
  const shin = (p: Paint) => {
    p.shape(p.capsule(0, 0, 2.2, 0, 9.6, 2), { fill: T.plate, ink: LINE, shade: T.plateDark });
    p.shape(p.poly([0.4, 0.6, 3.4, 1.4, 3.2, 6.6, 0.6, 8]), { fill: T.armor, ink: LINE * 0.7, shade: T.armorDark });
  };
  const foot = (p: Paint) => {
    // Chunky foot, an indigo toe cap.
    p.shape(p.poly([-3.4, -0.6, 2.4, -1.4, 6.4, 1.4, 7, 4, -4, 4, -4.4, 1.6]), { fill: plate(T.plateLight, T.plate, T.plateDark), ink: LINE, shade: T.plateDark });
    p.shape(p.poly([2.6, -0.6, 6.4, 1.6, 7, 4, 3.4, 4, 2.4, 1.4]), { fill: T.armor, ink: LINE * 0.6 });
    p.line([-4, 4, 7, 4], 1, T.joint);
  };
  return {
    id: 'trooper',
    parts: [
      { id: 'head', w: 14, h: 15, px: 7, py: 11, variants: ['calm', 'tell', 'dazed'], draw: head },
      { id: 'torso', w: 16, h: 20, px: 8, py: 18.6, variants: ['calm', 'tell', 'dazed'], draw: torso },
      { id: 'pelvis', w: 11, h: 9, px: 5.5, py: 2.6, draw: pelvis },
      { id: 'pad', w: 13, h: 12, px: 5.4, py: 4.6, draw: pad },
      { id: 'upper', w: 7, h: 13, px: 3.5, py: 2.6, draw: upper },
      { id: 'fist', w: 8, h: 16, px: 3.5, py: 1.2, draw: fist },
      { id: 'cannon', w: 12, h: 26, px: 4.8, py: 1.4, variants: ['calm', 'tell', 'fire', 'dazed'], draw: cannon },
      { id: 'thigh', w: 9, h: 14, px: 3.6, py: 3, draw: thigh },
      { id: 'shin', w: 9, h: 13, px: 3, py: 2.4, draw: shin },
      { id: 'foot', w: 13, h: 8, px: 5, py: 2, draw: foot },
    ],
    bones: [
      { id: 'pelvis', x: 0, y: -21, part: 'pelvis', z: 20, dir: 1 },
      { id: 'thighB', parent: 'pelvis', x: -1.6, y: 1.4, part: 'thigh', z: 8, dir: 1 },
      { id: 'shinB', parent: 'thighB', x: 0, y: 9.4, part: 'shin', z: 7, dir: 1 },
      { id: 'footB', parent: 'shinB', x: 0, y: 9.4, part: 'foot', z: 6, dir: 1 },
      { id: 'thighF', parent: 'pelvis', x: 1.4, y: 1.4, part: 'thigh', z: 32, dir: 1 },
      { id: 'shinF', parent: 'thighF', x: 0, y: 9.4, part: 'shin', z: 31, dir: 1 },
      { id: 'footF', parent: 'shinF', x: 0, y: 9.4, part: 'foot', z: 30, dir: 1 },
      { id: 'torso', parent: 'pelvis', x: 0, y: -1.2, part: 'torso', z: 22, dir: 1 },
      { id: 'head', parent: 'torso', x: 0.6, y: -16.6, part: 'head', z: 26, dir: 1 },
      { id: 'armB', parent: 'torso', x: -1.6, y: -14.4, part: 'upper', z: 4, dir: 1 },
      { id: 'foreB', parent: 'armB', x: 0, y: 9, part: 'fist', z: 3, dir: 1 },
      { id: 'padB', parent: 'torso', x: -1.8, y: -15, part: 'pad', z: 5, dir: 1 },
      { id: 'armF', parent: 'torso', x: 1.2, y: -14.2, part: 'upper', z: 40, dir: 1 },
      { id: 'gun', parent: 'armF', x: 0, y: 9, part: 'cannon', z: 41, dir: 1 },
      { id: 'padF', parent: 'torso', x: 1.4, y: -15, part: 'pad', z: 42, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -20, right: 24, top: -50, bottom: 3 },
    clips: {
      idle: { ms: 1400, loop: true, pose: (t, p) => {
        const b = wave(t);
        p.move('pelvis', 0, b * 0.4).set('torso', 2 + b).set('head', -2 - b)
          .set('thighF', -8).set('shinF', 8).set('footF', 0).set('thighB', 8).set('shinB', 4).set('footB', -12)
          .set('armF', -16).set('gun', -14).set('armB', 10 + b * 2).set('foreB', -10);
      } },
      walk: { ms: 760, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        const c = Math.cos(t * TAU);
        p.move('pelvis', 0, -Math.abs(c) * 1.2).set('torso', 4).set('head', -4)
          .set('thighF', -s * 26).set('shinF', Math.max(0, s) * 30 + 6).set('footF', -Math.max(0, -s) * 10)
          .set('thighB', s * 26).set('shinB', Math.max(0, -s) * 30 + 6).set('footB', -Math.max(0, s) * 10)
          .set('armF', -22 + s * 8).set('gun', -18).set('armB', s * 22).set('foreB', -14);
      } },
      aim: { ms: 600, loop: true, pose: (t, p) => {
        const k = Math.sin(t * TAU * 3) * 0.6;
        p.set('torso', -2).set('head', 2).show('head', 'tell').show('torso', 'tell')
          .set('thighF', -18).set('shinF', 14).set('footF', 4).set('thighB', 18).set('shinB', 6).set('footB', -22)
          .set('armF', -88 + k).set('gun', 2).show('gun', 'tell').set('armB', -30).set('foreB', -40);
      } },
      fire: { ms: 160, loop: true, pose: (t, p) => {
        const r = 1 - t;
        p.set('torso', -6 * r - 1).set('head', 3).show('head', 'tell').show('torso', 'tell').move('pelvis', -r * 0.8, 0)
          .set('thighF', -18).set('shinF', 14).set('footF', 4).set('thighB', 20).set('shinB', 6).set('footB', -24)
          .set('armF', -78 - 6 * (1 - r)).set('gun', -4 * r).show('gun', 'fire').set('armB', -30).set('foreB', -40);
      } },
      bashTell: { ms: 500, loop: true, pose: (t, p) => {
        const q = Math.sin(t * TAU * 4) * 0.5;
        p.set('torso', 12 + q).set('head', -8).show('head', 'tell').show('torso', 'tell').move('pelvis', -1.4, 0.8)
          .set('thighF', -26).set('shinF', 34).set('footF', -6).set('thighB', 26).set('shinB', 16).set('footB', -26)
          .set('armF', 30).set('gun', -50).set('armB', 40).set('foreB', -60);
      } },
      bash: { ms: 300, loop: true, pose: (_t, p) => {
        p.set('torso', -24).set('head', 14).show('head', 'tell').move('pelvis', 1.6, 0.6)
          .set('thighF', -40).set('shinF', 30).set('footF', 8).set('thighB', 34).set('shinB', 12).set('footB', -30)
          .set('armF', -40).set('gun', -60).set('armB', 30).set('foreB', -50).front('padF', 44);
      } },
      dazed: { ms: 900, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        p.move('pelvis', 0, 2.4).set('torso', 18 + s * 4).set('head', 16 - s * 6).show('head', 'dazed').show('torso', 'dazed')
          .set('thighF', -30).set('shinF', 50).set('footF', -16).set('thighB', 10).set('shinB', 40).set('footB', -40)
          .set('armF', 20 + s * 6).set('gun', 8).show('gun', 'dazed').set('armB', 24 - s * 6).set('foreB', 0);
      } },
      hurt: { ms: 260, loop: false, pose: (_t, p) => {
        p.set('torso', 16).set('head', 12).show('head', 'dazed').move('pelvis', -1.4, 0.6)
          .set('thighF', -6).set('shinF', 12).set('thighB', 18).set('shinB', 10).set('footB', -16)
          .set('armF', 24).set('gun', -10).set('armB', 36).set('foreB', -10);
      } },
    },
  };
}

// ---------------------------------------------------------------- The seeker

export function seekerRig(): RigDef {
  const hull = (p: Paint) => {
    // A wedge pointing forward (+x): flat underside, a raked top, a stub tail.
    const w = p.smooth([9, 0.6, 2, -3.6, -6, -4.4, -9, -1.4, -8.4, 2.4, -2, 3.6, 6, 2.6], true, 0.25);
    p.shape(w, { fill: { linear: [0, -5, 0, 4], stops: [[0, S.hullLight], [0.55, S.hull], [1, S.hullDark]] }, ink: LINE, shade: S.hullDark, gloss: { x: -1, y: -2.8, rx: 3, ry: 0.8, alpha: 0.4 } });
    p.line([-5, 0.2, 5, 0.6], 0.5, S.hullDark);
  };
  const fin = (p: Paint) => {
    p.shape(p.poly([0, 0, -5.4, -4.6, -7.6, -4, -3.4, 0.8]), { fill: { linear: [0, -5, 0, 1], stops: [[0, S.finLight], [1, S.fin]] }, ink: LINE * 0.8 });
  };
  const eye = (p: Paint, v: string) => {
    const hot = v === 'tell';
    if (v !== 'dazed') p.glow(0, 0, hot ? 9 : 5, S.eye, hot ? 1 : 0.6);
    p.shape(p.ellipse(0, 0, 2.2, 1.5), { fill: INK, ink: false });
    p.shape(p.ellipse(0.3, 0, 1.6, 1), { fill: v === 'dazed' ? 0x5a1a1a : hot ? S.eyeHot : S.eye, ink: false });
  };
  const thrust = (p: Paint, v: string) => {
    p.glow(0, 0, v === 'hot' ? 8 : 5, S.thrust, v === 'off' ? 0 : 0.85);
    if (v !== 'off') p.shape(p.ellipse(-1, 0, 2.4, 1.2), { fill: 0xffe0c0, ink: false });
  };
  return {
    id: 'seeker',
    parts: [
      { id: 'hull', w: 20, h: 10, px: 10, py: 5, draw: hull },
      { id: 'fin', w: 10, h: 7, px: 8, py: 5.4, draw: fin },
      { id: 'eye', w: 8, h: 6, px: 4, py: 3, variants: ['calm', 'tell', 'dazed'], draw: eye },
      { id: 'thrust', w: 18, h: 18, px: 9, py: 9, variants: ['idle', 'hot', 'off'], draw: thrust },
    ],
    bones: [
      { id: 'hull', x: 0, y: 0, part: 'hull', z: 20, dir: 1 },
      { id: 'thrust', parent: 'hull', x: -9, y: 0.6, part: 'thrust', z: 10, dir: 1 },
      { id: 'finB', parent: 'hull', x: -2, y: -2.6, part: 'fin', z: 12, dir: 1 },
      { id: 'finF', parent: 'hull', x: -1, y: -2.2, part: 'fin', z: 26, dir: 1 },
      { id: 'eye', parent: 'hull', x: 5.6, y: 0.4, part: 'eye', z: 28, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -16, right: 14, top: -10, bottom: 8 },
    clips: {
      idle: { ms: 1000, loop: true, pose: (t, p) => {
        p.move('hull', 0, wave(t) * 0.8).set('hull', wave(t) * 3).set('finB', -6 + wave(t) * 8).set('finF', wave(t) * 8);
      } },
      tell: { ms: 400, loop: true, pose: (t, p) => {
        p.set('hull', 16 + Math.sin(t * TAU * 3)).show('eye', 'tell').show('thrust', 'hot').set('finB', -14).set('finF', -10);
      } },
      fire: { ms: 200, loop: true, pose: (t, p) => {
        p.set('hull', 4 + (1 - t) * 6).move('hull', -(1 - t) * 2, 0).show('eye', 'tell').set('finB', 6).set('finF', 10);
      } },
      dazed: { ms: 500, loop: true, pose: (t, p) => {
        p.set('hull', 40 + Math.sin(t * TAU) * 30).show('eye', 'dazed').show('thrust', 'off').set('finB', 20).set('finF', -20);
      } },
      hurt: { ms: 200, loop: false, pose: (_t, p) => {
        p.set('hull', -24).show('eye', 'dazed');
      } },
    },
  };
}

// ---------------------------------------------------------------- The breacher

export function breacherRig(): RigDef {
  const pod = (p: Paint, v: string) => {
    // An upright capsule, its nose (the hatch) up top; indigo ribs, red seams.
    const body = p.smooth([-10.6, 0, -11.6, -14, -9.6, -26, -5, -32, 5, -32, 9.6, -26, 11.6, -14, 10.6, 0]);
    p.shape(body, { fill: { linear: [-11, 0, 11, 0], stops: [[0, B.hullLight], [0.45, B.hull], [1, B.hullDark]] }, ink: LINE * 1.1, shade: B.hullDark, shadeDepth: 1.6, gloss: { x: -5, y: -20, rx: 1.4, ry: 6, alpha: 0.35 } });
    for (const y of [-9, -19]) p.shape(p.rrect(-11.6, y - 1.6, 23.2, 3.2, 1.2), { fill: B.rib, ink: LINE * 0.6, light: B.ribLight, lightAlpha: 0.4 });
    const hot = v === 'tell';
    for (const x of [-5.4, 5.4]) {
      if (v !== 'dazed') p.glow(x, -14, 7, B.seam, hot ? 0.9 : 0.4);
      p.line([x, -24, x * 1.04, -3], 0.9, v === 'dazed' ? 0x6a1a1a : hot ? B.seamHot : B.seam);
    }
    // Landing claws.
    p.shape(p.poly([-12.4, -2, -15.4, 1, -9.4, 1, -9, -2]), { fill: B.hullDark, ink: LINE * 0.7 });
    p.shape(p.poly([12.4, -2, 15.4, 1, 9.4, 1, 9, -2]), { fill: B.hullDark, ink: LINE * 0.7 });
  };
  const hatch = (p: Paint, v: string) => {
    if (v === 'open') {
      // Blown open: the dark inside, the hatch petals peeled back.
      p.shape(p.ellipse(0, 0, 7.6, 3.2), { fill: B.inside, ink: LINE });
      p.glow(0, 0, 12, B.seam, 0.6);
      for (const s of [-1, 1]) p.shape(p.poly([s * 4, -1, s * 13, -8, s * 12, -3, s * 7, 1.6]), { fill: B.hull, ink: LINE * 0.8, shade: B.hullDark });
      return;
    }
    p.shape(p.smooth([-6, 1, -5, -3.4, 0, -5.2, 5, -3.4, 6, 1]), { fill: { linear: [0, -5, 0, 1], stops: [[0, B.ribLight], [1, B.rib]] }, ink: LINE, shade: B.hullDark });
    p.line([0, -5, 0, 1], 0.6, v === 'tell' ? B.seamHot : B.seam);
  };
  const flame = (p: Paint, v: string) => {
    if (v === 'off') return;
    p.glow(0, -4, 16, 0xff7a3a, 0.9);
    p.shape(p.smooth([-7, 0, -4, -14, 0, -22, 4, -14, 7, 0]), { fill: { linear: [0, -22, 0, 0], stops: [[0, 0xfff0c0], [0.5, 0xffa04a], [1, 0xff4a2a]] }, ink: false }, );
  };
  return {
    id: 'breacher',
    parts: [
      { id: 'pod', w: 34, h: 36, px: 17, py: 33, variants: ['calm', 'tell', 'dazed'], draw: pod },
      { id: 'hatch', w: 30, h: 14, px: 15, py: 9, variants: ['shut', 'tell', 'open'], draw: hatch },
      { id: 'flame', w: 18, h: 26, px: 9, py: 23, variants: ['on', 'off'], draw: flame },
    ],
    bones: [
      { id: 'pod', x: 0, y: 0, part: 'pod', z: 20, dir: 1 },
      { id: 'hatch', parent: 'pod', x: 0, y: -31, part: 'hatch', z: 24, dir: 1 },
      { id: 'flame', parent: 'pod', x: 0, y: -33, part: 'flame', z: 26, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -18, right: 18, top: -58, bottom: 3 },
    clips: {
      idle: { ms: 800, loop: true, pose: (t, p) => {
        p.show('flame', 'off').show('pod', Math.sin(t * TAU) > 0.6 ? 'tell' : 'calm').move('pod', Math.sin(t * TAU * 8) * 0.15, 0);
      } },
      fall: { ms: 200, loop: true, pose: (t, p) => {
        // Falling nose-first: the capsule flipped, the flames round its nose (now at the bottom).
        p.set('pod', 180).move('pod', 0, -32).show('flame', 'on').size('flame', 1, 1 + Math.sin(t * TAU) * 0.12);
      } },
      open: { ms: 600, loop: true, pose: (t, p) => {
        p.show('flame', 'off').show('hatch', 'open').show('pod', 'tell').move('pod', 0, Math.sin(t * TAU) * 0.3);
      } },
      dazed: { ms: 400, loop: true, pose: (t, p) => {
        p.show('flame', 'off').show('pod', 'dazed').set('pod', Math.sin(t * TAU) * 3);
      } },
      hurt: { ms: 200, loop: false, pose: (_t, p) => {
        p.show('flame', 'off').set('pod', -4).show('pod', 'dazed');
      } },
    },
  };
}

// ---------------------------------------------------------------- The siphon lens

export function lensRig(): RigDef {
  const ring = (p: Paint, v: string) => {
    p.shape(p.circle(0, 0, 13), { fill: { radial: [-4, -4, 1, 0, 0, 13], stops: [[0, L.ringLight], [0.7, L.ring], [1, L.ringDark]] }, ink: LINE * 1.1, shade: L.ringDark });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      p.fill(p.circle(Math.cos(a) * 11, Math.sin(a) * 11, 0.9), v === 'tell' || v === 'vent' ? L.red : L.ringLight);
    }
    if (v === 'tell' || v === 'vent') p.glow(0, 0, 22, L.red, v === 'vent' ? 0.5 : 0.8);
  };
  const glass = (p: Paint, v: string) => {
    if (v === 'dazed') {
      p.shape(p.circle(0, 0, 8.6), { fill: 0x2a2620, ink: LINE * 0.6 });
      p.line([-5, -4, 1, 1, -2, 6], 0.5, 0x8a7a5a).line([1, 1, 6, -2], 0.5, 0x8a7a5a);
      return;
    }
    p.glow(0, 0, v === 'vent' ? 22 : 14, L.glass, v === 'vent' ? 1 : 0.7);
    p.shape(p.circle(0, 0, 8.6), { fill: { radial: [-2, -2, 0.5, 0, 0, 8.6], stops: [[0, 0xffffff], [0.4, L.glass], [1, L.glassDeep]] }, ink: LINE * 0.6 });
    // The light spiralling in.
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      p.line([Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a + 1) * 4.6, Math.sin(a + 1) * 4.6, Math.cos(a + 2) * 1.4, Math.sin(a + 2) * 1.4], 0.6, 0xfff6dc, true, 0.8);
    }
    p.sparkle(-3, -3, 1.6);
  };
  const shutter = (p: Paint) => {
    // One shutter blade: a curved indigo wedge covering a third of the glass.
    p.shape(p.smooth([0, 0, 9, -3, 9.6, 2.4, 3, 5.4], true, 0.3), { fill: L.shutter, ink: LINE * 0.6, shade: 0x2a2056 });
  };
  return {
    id: 'lens',
    parts: [
      { id: 'ring', w: 32, h: 32, px: 16, py: 16, variants: ['calm', 'tell', 'vent', 'dazed'], draw: ring },
      { id: 'glass', w: 30, h: 30, px: 15, py: 15, variants: ['calm', 'vent', 'dazed'], draw: glass },
      { id: 'shutter', w: 12, h: 10, px: 1, py: 4, draw: shutter },
    ],
    bones: [
      { id: 'ring', x: 0, y: 0, part: 'ring', z: 20, dir: 1 },
      { id: 'glass', parent: 'ring', x: 0, y: 0, part: 'glass', z: 24, dir: 1 },
      { id: 'sh1', parent: 'ring', x: 0, y: 0, part: 'shutter', z: 28, dir: 1 },
      { id: 'sh2', parent: 'ring', x: 0, y: 0, part: 'shutter', z: 29, dir: 1 },
      { id: 'sh3', parent: 'ring', x: 0, y: 0, part: 'shutter', z: 30, dir: 1 },
    ],
    fallback: 'idle',
    bounds: { left: -18, right: 18, top: -18, bottom: 18 },
    clips: {
      idle: { ms: 2400, loop: true, pose: (t, p) => {
        // Shutters half shut, turning slowly as it drinks.
        const a = t * 360;
        p.set('glass', a * 0.5).set('sh1', a).set('sh2', a + 120).set('sh3', a + 240).move('ring', 0, wave(t) * 0.8);
        p.size('sh1', 0.8).size('sh2', 0.8).size('sh3', 0.8);
      } },
      tell: { ms: 400, loop: true, pose: (t, p) => {
        const a = t * 360 * 2;
        p.show('ring', 'tell').set('sh1', a).set('sh2', a + 120).set('sh3', a + 240).size('sh1', 0.55).size('sh2', 0.55).size('sh3', 0.55);
      } },
      vent: { ms: 300, loop: true, pose: (t, p) => {
        p.show('ring', 'vent').show('glass', 'vent').hidden('sh1').hidden('sh2').hidden('sh3').move('ring', Math.sin(t * TAU * 4) * 0.4, 0);
      } },
      dazed: { ms: 600, loop: true, pose: (t, p) => {
        p.show('ring', 'dazed').show('glass', 'dazed').set('ring', Math.sin(t * TAU) * 14).set('sh1', 10).set('sh2', 140).set('sh3', 250);
      } },
      hurt: { ms: 200, loop: false, pose: (_t, p) => {
        p.set('ring', 10).show('glass', 'dazed');
      } },
    },
  };
}
