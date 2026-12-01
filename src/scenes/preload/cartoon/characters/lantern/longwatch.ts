import { LONGWATCH_CARTOON } from '../../../../../config/cartoon/lantern';
import { INK, LINE, type Paint } from '../../paint';
import { TAU, wave, type RigDef } from '../../rig';

/**
 * LONGWATCH as an HD rig (an original design, painted in code): the Lantern's
 * brass watchman. A lamp-room for a head (its lens tells: red before the
 * beam, white when it burns or overheats), a long coat of plates, and an iron
 * key for a staff. Drawn at game size and scaled up by the boss.
 */

const C = LONGWATCH_CARTOON.colors;

export function longwatchRig(): RigDef {
  const boot = (p: Paint) => {
    p.shape(p.rrect(-4, 0, 8, 12, 2), { fill: C.coatDark, ink: LINE });
    p.shape(p.smooth([-5, 11, -5, 15, 9, 15, 9, 12, 4, 10.6, -4, 10.6]), { fill: C.boot, ink: LINE, light: 0xffffff, lightAlpha: 0.2 });
  };
  const coat = (p: Paint) => {
    // A long coat flaring to the knees, a row of plates down the front.
    const shape = p.smooth([-9, 0, -10, -16, -9, -30, 9, -30, 10, -16, 12, 2, 4, 4, -4, 4, -12, 2]);
    p.shape(shape, { fill: { linear: [-10, 0, 10, 0], stops: [[0, C.coatLight], [0.55, C.coat], [1, C.coatDark]] }, ink: LINE * 1.1, shade: C.coatDark, shadeDepth: 1.6 });
    for (let i = 0; i < 4; i++) {
      const y = -26 + i * 7.4;
      p.shape(p.rrect(-3.2, y, 6.4, 5.4, 1.2), { fill: { linear: [-3, y, 3, y + 5], stops: [[0, C.plateLight], [1, C.plate]] }, ink: LINE * 0.7 });
      p.fill(p.circle(0, y + 2.7, 0.6), C.coatDark);
    }
    p.shape(p.rrect(-11, -31, 22, 4, 1.6), { fill: C.plate, ink: LINE * 0.8 });
  };
  const arm = (p: Paint) => {
    p.shape(p.capsule(0, 0, 2.6, 0, 13, 2.2), { fill: C.coat, ink: LINE });
    p.shape(p.circle(0, 14, 2.6), { fill: C.plate, ink: LINE * 0.8 });
  };
  const head = (p: Paint, v: string) => {
    // A brass collar, the glass lantern room, the lens inside, a domed cap and a finial.
    p.shape(p.rrect(-7, -2, 14, 3, 1), { fill: C.plate, ink: LINE });
    const room = p.rrect(-6, -14, 12, 12, 1.6);
    p.shape(room, { fill: { linear: [-6, -14, 6, -2], stops: [[0, 0xe8f8ff], [1, C.glass]] }, ink: LINE, alpha: 0.92 });
    for (const x of [-2, 2]) p.line([x, -14, x, -2], 0.7, C.plate);
    const lens = v === 'tell' ? C.lensTell : v === 'hot' ? C.lensHot : v === 'dim' ? 0x8a7a5a : C.lens;
    p.glow(0, -8, v === 'hot' ? 18 : v === 'dim' ? 4 : 11, lens, v === 'dim' ? 0.3 : 0.9);
    p.shape(p.ellipse(0, -8, 3.6, 4.2), { fill: { radial: [-1, -9, 0.5, 0, -8, 4.4], stops: [[0, 0xffffff], [1, lens]] }, ink: LINE * 0.6 });
    p.shape(p.smooth([-7.4, -14, -6, -18, 0, -20.6, 6, -18, 7.4, -14]), { fill: { linear: [0, -21, 0, -14], stops: [[0, 0x4a9a9a], [1, C.cap]] }, ink: LINE, gloss: { x: -2.6, y: -18, rx: 2, ry: 0.9, alpha: 0.5 } });
    p.line([0, -20.6, 0, -23.4], 1.2, INK).line([0, -20.6, 0, -23.4], 0.6, C.plate);
    p.fill(p.circle(0, -24, 1.1), C.plateLight);
    if (v === 'hot') for (const a of [0.4, 1.2, 2.0]) p.line([Math.cos(a) * 8, -8 - Math.sin(a) * 8, Math.cos(a) * 12, -8 - Math.sin(a) * 12], 0.8, 0xffffff, false, 0.8);
  };
  const key = (p: Paint) => {
    // An iron key as long as he is tall: the bow at the top, the shaft, the bit at the bottom.
    p.line([0, 0, 0, 40], 2.4, INK).line([0, 0, 0, 40], 1.5, C.key).line([-0.4, 2, -0.4, 38], 0.5, C.keyLight);
    p.stroke(p.circle(0, -3.4, 3.6), INK, 2.2).stroke(p.circle(0, -3.4, 3.6), C.keyLight, 1.2);
    p.shape(p.poly([0, 34, 5.4, 34, 5.4, 36, 3.4, 36, 3.4, 38, 5.4, 38, 5.4, 41, 0, 41]), { fill: C.key, ink: LINE * 0.8 });
  };
  return {
    id: 'longwatch',
    parts: [
      { id: 'boot', w: 18, h: 18, px: 6, py: 1, draw: boot },
      { id: 'coat', w: 28, h: 38, px: 14, py: 32, draw: coat },
      { id: 'arm', w: 8, h: 20, px: 4, py: 3, draw: arm },
      { id: 'head', w: 30, h: 30, px: 15, py: 25, variants: ['calm', 'tell', 'hot', 'dim'], draw: head },
      { id: 'key', w: 14, h: 50, px: 7, py: 8, draw: key },
    ],
    bones: [
      { id: 'coat', x: 0, y: -14, part: 'coat', z: 20, dir: 1 },
      { id: 'bootB', parent: 'coat', x: -4, y: 1, part: 'boot', z: 10, dir: -1 },
      { id: 'bootF', parent: 'coat', x: 4, y: 1, part: 'boot', z: 14, dir: -1 },
      { id: 'head', parent: 'coat', x: 0, y: -30, part: 'head', z: 24, dir: 1 },
      { id: 'armB', parent: 'coat', x: -8, y: -27, part: 'arm', z: 8, dir: -1 },
      { id: 'armF', parent: 'coat', x: 8, y: -27, part: 'arm', z: 30, dir: -1 },
      { id: 'key', parent: 'armF', x: 0, y: 14, part: 'key', z: 28, dir: -1 },
    ],
    fallback: 'idle',
    bounds: { left: -26, right: 30, top: -72, bottom: 4 },
    clips: {
      idle: { ms: 2600, loop: true, pose: (t, p) => {
        p.move('coat', 0, wave(t) * 0.5).set('armF', 18 + wave(t) * 2).set('key', -18).set('armB', -8 + wave(t, 0.4) * 3).set('head', wave(t, 0.2) * 2);
      } },
      walk: { ms: 1000, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        p.set('bootF', s * 16).set('bootB', -s * 16).move('coat', 0, -Math.abs(s) * 1.2).set('coat', s * 1.5).set('armF', 14 - s * 6).set('key', -14).set('armB', s * 14);
      } },
      sweepTell: { ms: 1000, loop: false, pose: (t, p) => {
        p.set('coat', 6 * t).set('head', 30 * t).show('head', 'tell').set('armF', 20).set('key', -20).move('coat', Math.sin(t * TAU * 10) * 0.3 * t, 0);
      } },
      sweep: { ms: 1100, loop: false, pose: (t, p) => {
        p.set('coat', 8 - t * 6).set('head', 34 - t * 10).show('head', 'hot').set('armF', 24).set('key', -24);
      } },
      raise: { ms: 950, loop: false, pose: (t, p) => {
        p.set('armF', 20 + t * 150).set('key', -20 - t * 40).set('coat', -6 * t).show('head', 'tell');
      } },
      slam: { ms: 420, loop: false, pose: (t, p) => {
        const k = Math.min(1, t * 3);
        p.set('armF', 170 - k * 120).set('key', -60 + k * 50).set('coat', -6 + k * 16).move('coat', 2 * k, 3 * k).show('head', 'tell');
      } },
      lungeTell: { ms: 900, loop: false, pose: (t, p) => {
        p.set('coat', -10 * t).set('armF', 60 * t).set('key', -60 * t).show('head', 'tell').set('bootB', -14 * t).set('bootF', 10 * t);
      } },
      lunge: { ms: 360, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU);
        p.set('coat', 14).set('bootF', s * 26).set('bootB', -s * 26).set('armF', 70).set('key', -60).set('armB', -40).show('head', 'hot');
      } },
      overheat: { ms: 800, loop: true, pose: (t, p) => {
        p.set('coat', -8 + wave(t) * 2).set('head', -14 + wave(t, 0.3) * 4).show('head', 'hot').set('armF', -10).set('key', 10).set('armB', 10).move('coat', 0, 2);
      } },
      hurt: { ms: 300, loop: false, pose: (_t, p) => {
        p.set('coat', -10).set('head', -12).move('coat', -2, 0);
      } },
      defeat: { ms: 1400, loop: false, pose: (t, p) => {
        const k = Math.min(1, t * 1.4);
        p.move('coat', 0, 10 * k).set('bootF', -60 * k).set('bootB', 40 * k).set('coat', 10 * k).set('head', 20 * k).show('head', 'dim').set('armF', -20).set('key', 60 * k);
      } },
      talk: { ms: 1600, loop: true, pose: (t, p) => {
        p.set('coat', 6).set('head', 14 + wave(t) * 3).set('armF', 16).set('key', -16).set('armB', 20 + wave(t, 0.5) * 6);
      } },
    },
  };
}
