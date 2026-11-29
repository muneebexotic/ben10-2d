import { UMBRA_CARTOON } from '../../../../../config/cartoon/vesper';
import { LINE, type Paint } from '../../paint';
import { TAU, wave, type Pose, type RigDef } from '../../rig';

/**
 * UMBRA as an HD rig (an original villain, painted in code): a tall living
 * shadow, its cloak fraying into smoke and the night sky moving inside it,
 * an eclipse for a head with one crescent eye, the stolen shard of ghost DNA
 * cracked into its chest, and long arms that stretch into lashes. About three
 * times Ben's height; the boss draws it scaled.
 */

const U = UMBRA_CARTOON.colors;

/** The cloak: a tall bell of shadow, the starfield painted inside it (variants shift the stars: they drift). */
function cloak(p: Paint, v: string): void {
  const k = v === 'a' ? 0 : v === 'b' ? 1 : 2;
  const shape = p.smooth([-10, -50, -15, -36, -19, -16, -22, 0, -16, 4, -10, 1, -4, 6, 2, 1, 8, 6, 14, 1, 21, 4, 19, -16, 15, -36, 10, -50, 0, -54]);
  p.shape(shape, { fill: { linear: [0, -54, 0, 6], stops: [[0, U.cloakLight], [0.5, U.cloak], [1, 0x05040c]] }, ink: LINE * 1.2, inkColor: 0x03020a, light: U.cloakEdge, lightAlpha: 0.55, lightDepth: 1.4 });
  p.within(shape, () => {
    // The night sky inside: a darker window, stars, a smear of nebula.
    p.fill(p.smooth([-7, -44, -12, -26, -13, -6, 0, -2, 13, -6, 12, -26, 7, -44, 0, -47]), U.sky, 0.9);
    p.fill(p.ellipse(3 - k, -24 + k, 9, 4, 0.6), 0x3a2a7a, 0.35);
    for (let i = 0; i < 18; i++) {
      const x = -10 + ((i * 37 + k * 5) % 21);
      const y = -42 + ((i * 23 + k * 3) % 38);
      p.fill(p.star(x, y, 0.5 + (i % 3) * 0.35, 0.2, 4), U.star, 0.4 + ((i + k) % 3) * 0.25);
    }
  });
}

/** The eclipse: a black disc in a burning corona, one crescent eye (variants: calm, angry, hot (the scream's tell), hurt). */
function head(p: Paint, v: string): void {
  const hot = v === 'hot';
  const corona = hot ? U.coronaHot : U.corona;
  p.glow(0, 0, 18, corona, hot ? 0.75 : 0.45);
  // Corona flames: short licks round the rim.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const r0 = 9.6;
    const r1 = 12 + (i % 3) * 1.6 + (hot ? 2 : 0);
    p.fill(p.poly([Math.cos(a - 0.16) * r0, Math.sin(a - 0.16) * r0, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a + 0.16) * r0, Math.sin(a + 0.16) * r0]), corona, 0.85);
  }
  p.shape(p.circle(0, 0, 10), { fill: { radial: [-2, -2, 1, 0, 0, 10], stops: [[0, 0x16122a], [1, U.disc]] }, ink: LINE * 1.2, inkColor: corona });
  // The crescent eye.
  const eye = v === 'hurt' ? 0xb8ffb0 : hot ? 0xff6a6a : U.eye;
  const open = v === 'angry' ? 1.6 : v === 'hurt' ? 0.6 : 2.4;
  p.glow(2, -1, 6, eye, 0.7);
  p.fill(p.smooth([-3.6, -1, 2, -1 - open, 7, -1.4, 2.4, -1 + open * 0.4]), eye);
  if (v === 'angry') p.line([-4, -4.6, 6, -3], 0.8, U.disc);
}

/** The stolen shard of ghost DNA, cracked into its chest. */
function shard(p: Paint): void {
  p.glow(0, 0, 9, U.shard, 0.7);
  p.shape(p.poly([0, -6, 3, -1, 1.4, 6, -2.4, 4.4, -3, -2]), { fill: { linear: [0, -6, 0, 6], stops: [[0, 0xe8ffd8], [1, 0x3ad83a]] }, ink: LINE * 0.8 });
  p.line([-0.6, -3, 0.8, 2.6], 0.5, 0xffffff, false, 0.8);
  // Cracks out into the cloak.
  for (const [x, y] of [[-6, -4], [5, -5], [-5, 5], [6, 4]] as const) p.line([0, 0, x, y], 0.5, U.shard, false, 0.5);
}

/** An arm: thin and long, three hooked fingers (it stretches for the lash: the bone is scaled). */
function arm(p: Paint): void {
  p.shape(p.capsule(0, 0, 2.6, 0, 22, 1.6), { fill: { linear: [-2.6, 0, 2.6, 0], stops: [[0, U.cloakLight], [1, U.cloak]] }, ink: LINE, inkColor: 0x03020a });
  for (const dx of [-2.2, 0, 2.2]) {
    const pts = [dx * 0.5, 22, dx, 27, dx * 1.6 + 1.6, 31];
    p.line(pts, 1.5, 0x03020a, true).line(pts, 0.8, U.cloakEdge, true);
  }
}

/** Smoke trailing off the hem (variants cycle). */
function smoke(p: Paint, v: string): void {
  const k = v === 'a' ? 0 : v === 'b' ? 1 : 2;
  for (let i = 0; i < 6; i++) {
    const x = -15 + i * 6 + Math.sin(i * 2 + k) * 2;
    p.fill(p.smooth([x - 3, 0, x, 6 + ((i + k) % 3) * 3, x + 3, 0]), U.cloak, 0.6);
  }
}

const hover = (t: number, p: Pose, amp = 1) => {
  const s = wave(t);
  p.move('cloak', 0, s * 2 * amp).set('cloak', s * 2 * amp).set('armF', 24 + s * 10 * amp).set('armB', -20 - s * 8 * amp).set('head', s * 4 * amp);
};

export function umbraRig(): RigDef {
  return {
    id: 'umbra',
    parts: [
      { id: 'cloak', w: 46, h: 62, px: 23, py: 56, variants: ['a', 'b', 'c'], draw: cloak },
      { id: 'head', w: 34, h: 34, px: 17, py: 17, variants: ['calm', 'angry', 'hot', 'hurt'], draw: head },
      { id: 'shard', w: 18, h: 18, px: 9, py: 9, draw: shard },
      { id: 'arm', w: 12, h: 36, px: 6, py: 3, draw: arm },
      { id: 'smoke', w: 40, h: 16, px: 20, py: 3, variants: ['a', 'b', 'c'], draw: smoke },
    ],
    bones: [
      { id: 'cloak', x: 0, y: -8, part: 'cloak', z: 20, dir: 1, cycle: { variants: ['a', 'b', 'c'], fps: 3 } },
      { id: 'smoke', parent: 'cloak', x: 0, y: 2, part: 'smoke', z: 18, dir: 1, cycle: { variants: ['a', 'b', 'c'], fps: 8 } },
      { id: 'armB', parent: 'cloak', x: -11, y: -42, part: 'arm', z: 10, dir: -1 },
      { id: 'shard', parent: 'cloak', x: 0, y: -30, part: 'shard', z: 24, dir: 1 },
      { id: 'head', parent: 'cloak', x: 1, y: -60, part: 'head', z: 30, dir: 1 },
      { id: 'armF', parent: 'cloak', x: 11, y: -42, part: 'arm', z: 40, dir: -1 },
    ],
    fallback: 'idle',
    alias: { walk: 'idle', talk: 'idle' },
    bounds: { left: -40, right: 44, top: -96, bottom: 12 },
    clips: {
      idle: { ms: 1800, loop: true, pose: (t, p) => hover(t, p) },
      talk: { ms: 900, loop: true, pose: (t, p) => {
        hover(t, p, 0.6);
        p.set('armF', 70 + wave(t) * 14).set('head', 10).move('head', 1, 0);
      } },
      lash: { ms: 700, loop: false, pose: (t, p) => {
        // The arm stretched out along the floor: it reaches, snaps, comes back.
        const reach = t < 0.25 ? t / 0.25 : t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
        // Angled down so the claws rake the floor along the tell's lane (the lane is on the floor).
        p.set('cloak', 10 * reach).set('armF', 58).size('armF', 1, 1 + reach * 2.6).set('armB', -40).show('head', 'angry');
      } },
      windup: { ms: 600, loop: false, pose: (t, p) => {
        p.set('cloak', -10 * t).set('armF', 140 * t + 20).set('armB', -120 * t).show('head', 'angry').move('cloak', -2 * t, 0);
      } },
      rush: { ms: 400, loop: true, pose: (t, p) => {
        p.set('cloak', 24).set('armF', 70).set('armB', 50).set('head', 14).show('head', 'angry').move('cloak', Math.sin(t * TAU * 2), 0);
      } },
      scream: { ms: 900, loop: false, pose: (t, p) => {
        // Reared back (the tell: the corona goes red), then forward into the scream.
        const rear = t < 0.6 ? t / 0.6 : 1 - (t - 0.6) / 0.4;
        p.set('cloak', -16 * rear + (t > 0.6 ? 12 : 0)).set('armF', 150 * rear + 40).set('armB', -140 * rear - 30).show('head', 'hot').size('head', 1 + (t > 0.6 ? 0.25 : 0));
      } },
      vanish: { ms: 500, loop: false, pose: (t, p) => {
        p.size('cloak', 1 - t * 0.7, 1 + t * 0.4).set('armF', 10).set('armB', -10).size('head', 1 - t * 0.5);
      } },
      hurt: { ms: 400, loop: false, pose: (_t, p) => {
        p.set('cloak', -14).move('cloak', -3, 0).set('armF', -30).set('armB', -60).show('head', 'hurt').set('head', -16);
      } },
      spent: { ms: 1000, loop: true, pose: (t, p) => {
        // Spent after the scream: sagging, the corona dim (the punish window).
        p.set('cloak', 8 + wave(t) * 3).move('cloak', 0, 5).set('armF', 4).set('armB', -4).show('head', 'hurt').set('head', 22);
      } },
      burn: { ms: 500, loop: true, pose: (t, p) => {
        const s = Math.sin(t * TAU * 3);
        p.size('cloak', 0.92 + s * 0.03, 0.88).move('cloak', s * 1.4, 3).set('armF', 120).set('armB', -110).show('head', 'hurt').set('head', s * 8);
      } },
      cover: { ms: 1200, loop: true, pose: (t, p) => {
        // Spread wide over the slit, arms flung out, blotting out the sun.
        p.set('armF', 100 + wave(t) * 6).set('armB', -100 - wave(t) * 6).size('cloak', 1.25, 1.05).show('head', 'angry');
      } },
      defeat: { ms: 1400, loop: false, pose: (t, p) => {
        p.size('cloak', 1 - t * 0.85, 1 - t * 0.6).move('cloak', 0, 30 * t).set('armF', 160 * t).set('armB', -160 * t).size('head', 1 - t * 0.7).show('head', 'hurt');
      } },
    },
  };
}
