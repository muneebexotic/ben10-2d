import { ARBALIST_CARTOON, SENTINEL_CARTOON, SHIELDBEARER_CARTOON, SQUIRE_CARTOON } from '../../../../../config/cartoon/keep';
import { INK, LINE, type Paint } from '../../paint';
import { TAU, wave, type BoneSpec, type ClipDef, type PartSpec, type Pose, type RigDef } from '../../rig';
import { sigil } from '../../keep/keepArt';

/**
 * Chapter 10's knights as HD rigs (original designs, painted in code): the
 * Iron Vigil's squires, shieldbearers, arbalists and sentinels. They share
 * one knight's skeleton (a tabard or plate over a body, a helm, swinging arms
 * with a weapon in the near hand and a shield on the far one) and each has
 * its own kit and clips.
 */

type Colors = typeof SQUIRE_CARTOON.colors;
type Helm = 'kettle' | 'great' | 'coif' | 'visor';
type Body = 'padded' | 'plate' | 'cloak' | 'empty';
type Weapon = 'sword' | 'mace' | 'crossbow' | 'halberd';
type Shield = 'buckler' | 'tower' | 'none';

interface KnightKit {
  id: string;
  c: Colors;
  helm: Helm;
  body: Body;
  weapon: Weapon;
  shield: Shield;
  lantern: boolean;
}

// ---------------------------------------------------------------- Parts

function torso(p: Paint, k: KnightKit): void {
  const { c } = k;
  if (k.body === 'cloak') {
    const cloak = p.smooth([-7, 2, -8.4, -8, -6, -17, 6, -17, 8, -8, 7.4, 2, 0, 3]);
    p.shape(cloak, { fill: { linear: [0, -17, 0, 3], stops: [[0, c.cloth], [1, c.clothShade]] }, shade: c.clothShade, shadeDepth: 1.6 });
    p.fill(p.rrect(-4, -16, 8, 14, 1), c.red, 0.9);
    sigil(p, 0, -10, 3.4, c.gold, 0xf2e8c8);
    return;
  }
  const plate = k.body === 'plate' || k.body === 'empty';
  // Legs' tops hidden under a skirt of mail or a gambeson's hem.
  p.shape(p.rrect(-6.4, -4, 12.8, 6, 1.4), { fill: plate ? c.steelShade : c.cloth, ink: LINE * 0.8 });
  const chest = p.smooth([-6.6, -2, -7.4, -10, -6, -17, 6, -17, 7.4, -10, 6.6, -2]);
  p.shape(chest, { fill: plate ? { linear: [-7, 0, 7, 0], stops: [[0, c.steelLight], [0.5, c.steel], [1, c.steelShade]] } : { linear: [0, -17, 0, -2], stops: [[0, c.cloth], [1, c.clothShade]] }, shade: plate ? c.steelDeep : c.clothShade, shadeDepth: 1.4, gloss: plate ? { x: -2.4, y: -12, rx: 1.6, ry: 3, alpha: 0.4 } : undefined });
  if (k.body === 'empty') {
    // Teal light where the joints are: nothing inside but the wreck's metal.
    p.glow(0, -10, 8, c.teal, 0.35);
    for (const y of [-14, -8, -3]) p.line([-5, y, 5, y], 0.6, c.teal, false, 0.8);
    return;
  }
  // The Vigil's tabard over it: deep red, gold edge, the sigil.
  const tabard = p.poly([-4.6, -16, 4.6, -16, 4, 1, 0, 3, -4, 1]);
  p.shape(tabard, { fill: { linear: [0, -16, 0, 3], stops: [[0, c.redLight], [1, c.red]] }, shade: c.redShade, shadeDepth: 1, ink: LINE * 0.8 });
  p.within(tabard, () => p.stroke(p.poly([-4, -15, 4, -15, 3.4, 0.4, 0, 2.2, -3.4, 0.4]), c.gold, 0.5, 0.8));
  sigil(p, 0, -9, 3.4, c.gold, 0xf2e8c8);
  p.shape(p.rrect(-6.4, -3.6, 12.8, 1.8, 0.4), { fill: c.leather, ink: LINE * 0.5 });
}

function helm(p: Paint, k: KnightKit, v: string): void {
  const { c } = k;
  const tell = v === 'tell';
  if (k.helm === 'coif') {
    // A hooded mail coif: a face in the opening, a cloth hood over it.
    p.shape(p.smooth([-5.4, 1, -6, -6, -3, -10, 2, -10.4, 5.6, -7, 6, 1]), { fill: c.clothShade, ink: LINE });
    p.shape(p.ellipse(1.6, -3.6, 3, 3.4), { fill: c.skin, shade: c.skinShade, shadeDepth: 0.7, ink: LINE * 0.6 });
    p.fill(p.circle(2.8, -4.2, 0.5), INK);
    p.line([1.4, -1.6, 3.4, -1.8], 0.5, INK);
    p.shape(p.smooth([-5.4, -2, -4, -9, 1, -11, 5, -8.6, 6.4, -4, 4, -6, 1, -7.6, -2, -5]), { fill: c.cloth, ink: LINE * 0.8 });
    return;
  }
  if (k.helm === 'kettle') {
    // A kettle helm: a round cap with a wide brim; under it a young face.
    p.shape(p.ellipse(1, -3, 3.6, 4), { fill: c.skin, shade: c.skinShade, shadeDepth: 0.8, ink: LINE * 0.7 });
    p.fill(p.circle(2.6, -3.4, 0.55), INK);
    if (v === 'ko') p.line([1.6, -3.6, 3.4, -3.2], 0.5, INK);
    p.line([1.6, -1.2, 3.4, -1.4], 0.5, INK);
    p.shape(p.smooth([-4.6, -5, -4, -10, 1, -11.6, 5.4, -10, 6, -5]), { fill: { linear: [-4, 0, 6, 0], stops: [[0, c.steelLight], [1, c.steelShade]] }, ink: LINE * 0.9 });
    p.shape(p.ellipse(0.8, -5, 7.6, 1.6), { fill: c.steel, ink: LINE * 0.8 });
    if (tell) p.sparkle(6.6, -5, 2.2, 0xffffff);
    return;
  }
  // A closed helm (a great helm, or the sentinel's visor): a slit lit teal (red on the tell).
  const shell = p.smooth([-4.8, 1.4, -5.4, -6, -3.6, -10.6, 2, -11.4, 5.6, -8.6, 6, 1.4]);
  p.shape(shell, { fill: { linear: [-5, 0, 6, 0], stops: [[0, c.steelLight], [0.5, c.steel], [1, c.steelShade]] }, ink: LINE, gloss: { x: -1.6, y: -7.6, rx: 1.2, ry: 2.2, alpha: 0.45 } });
  const lit = v !== 'dark';
  const slit = tell ? 0xff4a4a : c.teal;
  if (lit) p.glow(3, -5, 5, slit, 0.55);
  p.fill(p.rrect(-1, -5.8, 7, 1.4, 0.6), lit ? slit : 0x0a0a10);
  if (k.helm === 'great') {
    p.line([2, -11.2, 2, -14.6], 1.4, c.red);
    p.fill(p.ellipse(2, -15, 1.6, 2.2), c.red);
  } else {
    // The sentinel's crest: a teal-edged fin.
    p.shape(p.poly([-3, -10.6, 1, -15, 4, -10.8]), { fill: c.steelShade, ink: LINE * 0.6 });
    p.line([-3, -10.6, 1, -15], 0.5, c.teal, false, 0.8);
  }
}

function leg(p: Paint, k: KnightKit, far: boolean): void {
  const { c } = k;
  const plate = k.body === 'plate' || k.body === 'empty';
  const fill = plate ? (far ? c.steelShade : c.steel) : far ? c.clothShade : c.cloth;
  p.shape(p.capsule(0, 0, 2.3, 0.2, 7, 2), { fill, ink: LINE * 0.8 });
  if (plate) p.shape(p.ellipse(0.2, 4, 1.8, 1.4), { fill: far ? c.steelShade : c.steelLight, ink: LINE * 0.6 });
  const boot = p.smooth([-2.4, 9.6, -2.2, 7, 1.6, 6.8, 4.6, 8.4, 4.8, 9.8]);
  p.shape(boot, { fill: plate ? (far ? c.steelDeep : c.steelShade) : far ? 0x3a2418 : c.leather, ink: LINE * 0.8 });
}

function arm(p: Paint, k: KnightKit, far: boolean): void {
  const { c } = k;
  const plate = k.body === 'plate' || k.body === 'empty';
  const fill = plate ? (far ? c.steelShade : c.steel) : k.body === 'cloak' ? (far ? c.clothShade : c.cloth) : far ? c.clothShade : c.cloth;
  p.shape(p.capsule(0, 0, 2, 0, 9, 1.7), { fill, ink: LINE * 0.8 });
  if (plate) p.shape(p.circle(0, 0.6, 2.6), { fill: far ? c.steelShade : c.steelLight, ink: LINE * 0.6 });
  p.shape(p.circle(0, 10, 2), { fill: plate ? c.steelShade : c.leather, ink: LINE * 0.7 });
}

/** The near hand's weapon, drawn from the grip (at the pivot) forward along +x. */
function weapon(p: Paint, k: KnightKit, v: string): void {
  const { c } = k;
  if (k.weapon === 'sword') {
    p.shape(p.rrect(-3, -1, 4, 2, 0.6), { fill: c.leather, ink: LINE * 0.5 });
    p.shape(p.rrect(1, -3, 1.6, 6, 0.4), { fill: c.gold, ink: LINE * 0.5 });
    const blade = p.poly([2.6, -1.1, 15, -0.9, 17.4, 0, 15, 0.9, 2.6, 1.1]);
    p.shape(blade, { fill: { linear: [0, -1, 0, 1], stops: [[0, c.steelLight], [1, c.steel]] }, ink: LINE * 0.6 });
    p.line([4, 0, 15, 0], 0.4, c.teal, false, 0.8);
    if (v === 'glint') p.sparkle(15, -1.4, 3, 0xffffff);
  } else if (k.weapon === 'mace') {
    p.shape(p.rrect(-2, -0.9, 12, 1.8, 0.4), { fill: c.wood, ink: LINE * 0.5 });
    const head = p.circle(12, 0, 3.2);
    p.shape(head, { fill: c.steel, ink: LINE * 0.7 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      p.line([12 + Math.cos(a) * 3, Math.sin(a) * 3, 12 + Math.cos(a) * 4.6, Math.sin(a) * 4.6], 1, c.steelShade);
    }
  } else if (k.weapon === 'halberd') {
    p.shape(p.rrect(-10, -0.8, 34, 1.6, 0.4), { fill: c.wood, ink: LINE * 0.5 });
    const axe = p.smooth([20, -1, 22, -7, 26, -6, 25, 0, 26, 5, 22, 5]);
    p.shape(axe, { fill: { linear: [0, -7, 0, 5], stops: [[0, c.steelLight], [1, c.steelShade]] }, ink: LINE * 0.7 });
    p.line([22, -6, 22, 4.4], 0.5, c.teal, false, 0.9);
    p.shape(p.poly([24, -0.9, 30, 0, 24, 0.9]), { fill: c.steelLight, ink: LINE * 0.5 });
    if (v === 'glint') p.glow(24, 0, 8, 0xff4a4a, 0.5);
  } else {
    // The crossbow: a stock along +x, the bow across its front, a teal bolt laid in it.
    p.shape(p.rrect(-6, -1.4, 18, 2.8, 0.8), { fill: c.wood, ink: LINE * 0.6 });
    const bow = p.smooth([10, -7, 13, 0, 10, 7], false);
    p.stroke(bow, INK, 2.4);
    p.stroke(bow, c.steelShade, 1.2);
    p.line([10, -7, 4, 0, 10, 7], 0.4, 0xe8e0c8);
    if (v !== 'empty') {
      p.line([2, 0, 14, 0], 0.9, c.wood);
      p.fill(p.poly([14, -1.2, 17, 0, 14, 1.2]), c.teal);
      if (v === 'aim') p.glow(16, 0, 6, 0xff4a4a, 0.6);
    }
  }
}

function shield(p: Paint, k: KnightKit): void {
  const { c } = k;
  if (k.shield === 'buckler') {
    p.shape(p.circle(0, 0, 4.4), { fill: { radial: [-1.4, -1.4, 0.5, 0, 0, 4.4], stops: [[0, c.steelLight], [1, c.steelShade]] }, ink: LINE * 0.8 });
    p.shape(p.circle(0, 0, 1.4), { fill: c.gold, ink: LINE * 0.5 });
    return;
  }
  // A tower shield: tall, iron-rimmed, the sigil on red.
  const s = p.rrect(-5.4, -13, 10.8, 26, 2);
  p.shape(s, { fill: { linear: [-5, 0, 5, 0], stops: [[0, c.redLight], [1, c.red]] }, ink: LINE * 1.1, shade: c.redShade, shadeDepth: 1.2 });
  p.stroke(p.rrect(-4.4, -12, 8.8, 24, 1.6), c.steelLight, 1);
  sigil(p, 0, -1, 4.4, c.gold, 0xf2e8c8);
  for (const y of [-10, 10]) p.fill(p.circle(-3.4, y, 0.6), c.steelLight).fill(p.circle(3.4, y, 0.6), c.steelLight);
}

function lanternPart(p: Paint, k: KnightKit, v: string): void {
  const { c } = k;
  p.line([0, 0, 0, 3], 0.6, c.steelShade);
  if (v === 'lit') p.glow(0, 6, 9, c.flame, 0.7);
  p.shape(p.rrect(-2.2, 3, 4.4, 5.6, 1), { fill: v === 'lit' ? c.flame : 0x2a2234, ink: LINE * 0.6 });
  p.line([-2.2, 3, 2.2, 3], 0.8, c.steelShade);
}

// ---------------------------------------------------------------- Skeleton and clips

const H_BODY = -9;

const hasBone = (p: Pose, id: string) => p.info.def.bones.some((b) => b.id === id);

function knightParts(k: KnightKit): PartSpec[] {
  const parts: PartSpec[] = [
    { id: 'torso', w: 20, h: 24, px: 10, py: 20, draw: (p) => torso(p, k) },
    { id: 'helm', w: 16, h: 22, px: 7, py: 16, variants: k.helm === 'visor' ? ['lit', 'dark', 'tell'] : ['calm', 'tell', 'ko'], draw: (p, v) => helm(p, k, v) },
    { id: 'legF', w: 12, h: 13, px: 4, py: 2, draw: (p) => leg(p, k, false) },
    { id: 'legB', w: 12, h: 13, px: 4, py: 2, draw: (p) => leg(p, k, true) },
    { id: 'armF', w: 8, h: 14, px: 3, py: 2, draw: (p) => arm(p, k, false) },
    { id: 'armB', w: 8, h: 14, px: 3, py: 2, draw: (p) => arm(p, k, true) },
    { id: 'weapon', w: k.weapon === 'halberd' ? 44 : 24, h: 16, px: k.weapon === 'halberd' ? 12 : 7, py: 8, variants: k.weapon === 'crossbow' ? ['loaded', 'aim', 'empty'] : ['plain', 'glint'], draw: (p, v) => weapon(p, k, v) },
  ];
  if (k.shield !== 'none') parts.push({ id: 'shield', w: 14, h: 30, px: 7, py: 15, draw: (p) => shield(p, k) });
  if (k.lantern) parts.push({ id: 'lantern', w: 8, h: 12, px: 4, py: 1, variants: ['lit', 'out'], draw: (p, v) => lanternPart(p, k, v) });
  return parts;
}

function knightBones(k: KnightKit): BoneSpec[] {
  const bones: BoneSpec[] = [
    { id: 'body', x: 0, y: H_BODY, part: 'torso', z: 20, dir: 1 },
    { id: 'legB', parent: 'body', x: -2.4, y: -1, part: 'legB', z: 6, dir: -1 },
    { id: 'legF', parent: 'body', x: 2, y: -0.6, part: 'legF', z: 30, dir: -1 },
    { id: 'armB', parent: 'body', x: -3.6, y: -15, part: 'armB', z: 8, dir: -1 },
    { id: 'helm', parent: 'body', x: 0.4, y: -17, part: 'helm', z: 26, dir: 1 },
    { id: 'armF', parent: 'body', x: 3.4, y: -15, part: 'armF', z: 40, dir: -1 },
    { id: 'weapon', parent: 'armF', x: 0, y: 10, part: 'weapon', z: 42, dir: -1 },
  ];
  if (k.shield !== 'none') bones.push({ id: 'shield', parent: 'armB', x: 0, y: 10, part: 'shield', z: k.shield === 'tower' ? 45 : 7, dir: -1 });
  if (k.lantern) bones.push({ id: 'lantern', parent: 'body', x: -5, y: -3, part: 'lantern', z: 22, dir: -1 });
  return bones;
}

/** The weapon held level forward (its blade along the arm's line when the arm points ahead). */
const LEVEL = -90;

function stand(p: Pose, t: number): void {
  const b = wave(t);
  p.move('body', 0, -b * 0.3).set('legF', 3).set('legB', -3).set('armF', 10 + b * 2).set('armB', 14 - b * 2).set('weapon', LEVEL + 50);
  if (hasBone(p, 'lantern')) p.set('lantern', b * 6);
}

function walk(p: Pose, t: number, gait = 22): void {
  const s = wave(t);
  p.move('body', 0, -Math.abs(Math.cos(t * TAU)) * 0.9).set('body', 3);
  p.set('legF', s * gait).set('legB', -s * gait).set('armF', 8 - s * 12).set('armB', 14 + s * 10).set('weapon', LEVEL + 50);
  if (hasBone(p, 'lantern')) p.set('lantern', s * 14);
}

function ko(p: Pose, t: number): void {
  // Knocked out: sagging, then down on his back, stars over his head (the level pops ZZZ).
  const k = Math.min(1, t * 1.6);
  p.set('body', -82 * k).move('body', -3 * k, 8 * k).set('legF', 30 * k).set('legB', 20 * k).set('armF', 70 * k).set('armB', 50 * k).set('weapon', LEVEL + 120 * k);
  if (hasBone(p, 'helm')) p.show('helm', 'ko');
}

function knightRig(k: KnightKit, clips: Record<string, ClipDef>, bounds: RigDef['bounds']): RigDef {
  return { id: k.id, parts: knightParts(k), bones: knightBones(k), fallback: 'idle', alias: { defeat: 'ko', hurt: 'stagger' }, bounds, clips };
}

const loop = (ms: number, pose: (t: number, p: Pose) => void): ClipDef => ({ ms, loop: true, pose });
const once = (ms: number, pose: (t: number, p: Pose) => void): ClipDef => ({ ms, loop: false, pose });

// ---------------------------------------------------------------- The squire

export function squireRig(): RigDef {
  const k: KnightKit = { id: 'squire', c: SQUIRE_CARTOON.colors, helm: 'kettle', body: 'padded', weapon: 'sword', shield: 'buckler', lantern: true };
  return knightRig(k, {
    idle: loop(1700, (t, p) => stand(p, t)),
    walk: loop(900, (t, p) => walk(p, t)),
    run: loop(520, (t, p) => {
      walk(p, t, 34);
      p.set('body', 10).set('armF', 40).set('weapon', LEVEL + 20);
    }),
    look: loop(1400, (t, p) => {
      stand(p, t);
      // Leaning in, a hand at his brim.
      p.set('body', 6).set('helm', 4 + wave(t) * 4).set('armB', 150).set('armF', 20);
    }),
    alert: once(500, (t, p) => {
      stand(p, 0);
      const k2 = Math.min(1, t * 3);
      p.move('body', 0, -1.4 * k2).set('body', -6 * k2).set('armF', 110 * k2).set('weapon', LEVEL + 10).set('armB', 30);
    }),
    tell: once(520, (t, p) => {
      stand(p, 0);
      p.set('body', -8 * t).set('armF', 160 * Math.min(1, t * 1.6)).set('weapon', LEVEL + 100).show('weapon', 'glint').show('helm', 'tell').set('armB', 40).set('legF', 10).set('legB', -12);
    }),
    lunge: once(260, (t, p) => {
      const k2 = Math.sin(Math.min(1, t * 1.8) * Math.PI * 0.5);
      p.set('body', 14 * k2).set('armF', 160 - 75 * k2).set('weapon', LEVEL).set('armB', 20).set('legF', 28 * k2).set('legB', -24 * k2);
    }),
    block: loop(600, (t, p) => {
      stand(p, t);
      p.set('armB', 80).set('body', -4);
    }),
    stagger: once(400, (t, p) => {
      stand(p, 0);
      p.set('body', -16 + Math.sin(t * TAU * 2) * 4).set('helm', -10).set('armF', -20).set('armB', -30).set('legF', 14);
    }),
    ko: once(700, (t, p) => ko(p, t)),
  }, { left: -16, right: 26, top: -34, bottom: 2 });
}

// ---------------------------------------------------------------- The shieldbearer

export function shieldbearerRig(): RigDef {
  const k: KnightKit = { id: 'shieldbearer', c: SHIELDBEARER_CARTOON.colors, helm: 'great', body: 'plate', weapon: 'mace', shield: 'tower', lantern: true };
  // The tower shield held up before him (the far arm forward, the shield in front of the body).
  const guard = (p: Pose) => p.set('armB', 64).set('shield', -64);
  const bare = (p: Pose) => p.hidden('shield');
  return knightRig(k, {
    idle: loop(1900, (t, p) => {
      stand(p, t);
      guard(p);
    }),
    walk: loop(1100, (t, p) => {
      walk(p, t, 16);
      guard(p);
    }),
    plant: once(700, (t, p) => {
      stand(p, 0);
      p.set('body', 12 * Math.min(1, t * 2)).move('body', 0, 1.2).set('legF', 24).set('legB', -26).show('helm', 'tell');
      p.set('armB', 80).set('shield', -80);
    }),
    charge: loop(420, (t, p) => {
      walk(p, t, 30);
      p.set('body', 16).set('armB', 84).set('shield', -84).show('helm', 'tell');
    }),
    dazed: loop(600, (t, p) => {
      stand(p, t);
      p.set('body', -14 + Math.sin(t * TAU) * 6).set('helm', -12).set('armB', 30).set('shield', -30);
    }),
    block: loop(600, (t, p) => {
      stand(p, t);
      guard(p);
    }),
    stagger: once(400, (_t, p) => {
      stand(p, 0);
      p.set('body', -14).set('armB', 10).set('shield', 0);
    }),
    bareIdle: loop(1600, (t, p) => {
      stand(p, t);
      bare(p);
      p.set('armF', 40).set('weapon', LEVEL + 70);
    }),
    bareWalk: loop(900, (t, p) => {
      walk(p, t, 18);
      bare(p);
    }),
    bareTell: once(620, (t, p) => {
      stand(p, 0);
      bare(p);
      p.set('body', -10 * t).set('armF', 165 * Math.min(1, t * 1.6)).set('weapon', LEVEL + 90).show('helm', 'tell');
    }),
    bareSwing: once(320, (t, p) => {
      bare(p);
      const k2 = Math.min(1, t * 1.8);
      p.set('body', 14 * k2).set('armF', 165 - 140 * k2).set('weapon', LEVEL + 90 - 60 * k2).set('legF', 22 * k2).set('legB', -18);
    }),
    ko: once(700, (t, p) => {
      ko(p, t);
      p.set('armB', 40).set('shield', 30);
    }),
  }, { left: -18, right: 26, top: -38, bottom: 2 });
}

// ---------------------------------------------------------------- The arbalist

export function arbalistRig(): RigDef {
  const k: KnightKit = { id: 'arbalist', c: ARBALIST_CARTOON.colors, helm: 'coif', body: 'cloak', weapon: 'crossbow', shield: 'none', lantern: true };
  // The crossbow at his shoulder: the near arm forward, the far arm under the stock.
  const shoulder = (p: Pose, lift = 0) => p.set('armF', 86 + lift).set('weapon', LEVEL + 4 - lift).set('armB', 70 + lift);
  return knightRig(k, {
    idle: loop(2000, (t, p) => {
      stand(p, t);
      shoulder(p, -20 + wave(t) * 3);
    }),
    aim: loop(600, (t, p) => {
      stand(p, 0);
      p.set('body', 4).show('weapon', 'aim').set('helm', 4);
      shoulder(p, Math.sin(t * TAU) * 0.6);
    }),
    shoot: once(260, (t, p) => {
      stand(p, 0);
      p.set('body', -6 * (1 - t)).show('weapon', 'empty');
      shoulder(p, 8 * (1 - t));
    }),
    reload: loop(700, (t, p) => {
      stand(p, t);
      p.set('armF', 40 + Math.sin(t * TAU) * 30).set('weapon', LEVEL + 120).set('armB', 30).show('weapon', 'empty');
    }),
    stagger: once(400, (_t, p) => {
      stand(p, 0);
      p.set('body', -14).set('helm', -8).set('armF', 20).set('armB', -20);
    }),
    ko: once(700, (t, p) => ko(p, t)),
  }, { left: -14, right: 26, top: -32, bottom: 2 });
}

// ---------------------------------------------------------------- The sentinel

export function sentinelRig(): RigDef {
  const k: KnightKit = { id: 'sentinel', c: SENTINEL_CARTOON.colors, helm: 'visor', body: 'empty', weapon: 'halberd', shield: 'none', lantern: false };
  // The halberd held upright beside him at rest.
  const upright = (p: Pose) => p.set('armF', 30).set('weapon', LEVEL + 120);
  return knightRig(k, {
    dormant: loop(3000, (_t, p) => {
      stand(p, 0);
      upright(p);
      p.show('helm', 'dark');
    }),
    idle: loop(1900, (t, p) => {
      stand(p, t);
      upright(p);
    }),
    wake: once(900, (t, p) => {
      stand(p, 0);
      upright(p);
      // A shudder up through the plates, then the visor lights.
      p.move('body', Math.sin(t * TAU * 6) * 0.8 * (1 - t), 0).show('helm', t < 0.6 ? 'dark' : 'lit');
    }),
    walk: loop(1200, (t, p) => {
      walk(p, t, 16);
      upright(p);
    }),
    tell: once(760, (t, p) => {
      stand(p, 0);
      const k2 = Math.min(1, t * 1.5);
      p.set('body', -10 * k2).set('armF', 150 * k2).set('armB', 120 * k2).set('weapon', LEVEL + 100).show('weapon', 'glint').show('helm', 'tell');
    }),
    sweep: once(340, (t, p) => {
      const k2 = Math.min(1, t * 1.6);
      p.set('body', 16 * k2).set('armF', 150 - 120 * k2).set('armB', 120 - 100 * k2).set('weapon', LEVEL + 100 - 90 * k2).set('legF', 24 * k2).set('legB', -20);
    }),
    stagger: once(400, (_t, p) => {
      stand(p, 0);
      p.set('body', -12).set('armF', 10);
    }),
    // It falls apart: the plates drop and the light goes out.
    ko: once(800, (t, p) => {
      ko(p, t);
      p.show('helm', 'dark');
    }),
  }, { left: -16, right: 34, top: -36, bottom: 2 });
}
