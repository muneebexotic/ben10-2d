import type Phaser from 'phaser';
import { TILE } from '../../../../config/constants';
import { makeHdImage, makeHdSheet } from '../hdTexture';
import { INK, LINE, mix, type Paint, shadeOf } from '../paint';
import { KEEP_ART } from './keys';

/**
 * Chapter 10's world art (HD, painted in code): the night over Ravenspire
 * Keep (sky and moon, clouds, the sea, the headlands, the keep on its sea
 * stack), the causeway (rocks, kelp, lantern posts), the bailey (hay carts,
 * barrels, the well, a weapon rack, ivy, pennants), the cloister (arches,
 * shrubs, the reliquary, a knight's statue), the great hall (the feast table,
 * tapestries, chandeliers, armour, the hearth, the gallery's rail), the wreck
 * under the keep (the hull, consoles, relic shelves, seeker lights, the
 * Starglass on its pedestal) and the Starforge. The Iron Vigil's sigil (a
 * raven over a four-point star) and everything else is this game's own design.
 */
export { KEEP_ART };

/** Torch frames: out, lit. */
export const TORCH_FRAME = { out: 0, lit: 1 } as const;
/** Reliquary frames: sealed, burst. */
export const RELIQUARY_FRAME = { sealed: 0, burst: 1 } as const;
/** The forge's floor channels: cold, glowing (the tell), burning. */
export const CHANNEL_FRAME = { cold: 0, glow: 1, burn: 2 } as const;

const NIGHT = { top: 0x070b1e, mid: 0x142048, low: 0x24346a, horizon: 0x3a4c84 } as const;
const SEA = { deep: 0x081626, mid: 0x12304e, light: 0x2a5a82, glint: 0xd8e8ff } as const;
const STONE = { light: 0xa4a2b4, mid: 0x74728a, dark: 0x4a485e, mortar: 0x2a283a, moss: 0x4a7a3a } as const;
const WOOD = { light: 0xb48a5a, mid: 0x82603e, dark: 0x4e3622 } as const;
const IRON = { light: 0xa8aec2, mid: 0x646a80, dark: 0x30343e } as const;
const VIGIL = { teal: 0x4ae8d8, tealDark: 0x1a8a84, red: 0x8a1e2e, redLight: 0xc83a4a, gold: 0xe8c25a, cloth: 0x2a2440 } as const;
const FIRE = { core: 0xfff2c8, mid: 0xffb84a, edge: 0xe8642a } as const;
const HULL = { plate: 0x2e3a48, plateLight: 0x4a5a6a, plateDark: 0x1a222c, seam: 0x4ae8d8 } as const;

function hash(i: number): number {
  const s = Math.sin(i * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

/** The Iron Vigil's sigil: a raven, wings spread, over a four-point star. Centred on (cx, cy), `s` its half-width. */
export function sigil(p: Paint, cx: number, cy: number, s: number, color: number, star: number): void {
  const k = s / 10;
  p.fill(p.star(cx, cy + 2 * k, 7 * k, 1.8 * k, 4, 0), star);
  const raven = p.smooth([cx - 10 * k, cy - 2 * k, cx - 5 * k, cy - 5 * k, cx - 1.6 * k, cy - 3 * k, cx, cy - 6.4 * k, cx + 1.6 * k, cy - 3 * k, cx + 5 * k, cy - 5 * k, cx + 10 * k, cy - 2 * k, cx + 4 * k, cy - 1 * k, cx + 1.4 * k, cy + 3 * k, cx, cy + 5 * k, cx - 1.4 * k, cy + 3 * k, cx - 4 * k, cy - 1 * k]);
  p.fill(raven, color);
}

// ---------------------------------------------------------------- The night

function sky(p: Paint, w: number, h: number): void {
  p.fill(p.rrect(0, 0, w, h, 0), { linear: [0, 0, 0, h], stops: [[0, NIGHT.top], [0.5, NIGHT.mid], [0.82, NIGHT.low], [1, NIGHT.horizon]] });
  for (let i = 0; i < 90; i++) {
    const x = hash(i) * w;
    const y = hash(i + 300) * h * 0.65;
    p.fill(p.circle(x, y, 0.3 + (i % 3) * 0.25), 0xffffff, 0.3 + (i % 4) * 0.15);
  }
  // A big moon over the sea, its halo, its seas.
  const mx = w * 0.74;
  const my = h * 0.26;
  p.glow(mx, my, 90, 0xb8c8ff, 0.28, 0.2);
  p.shape(p.circle(mx, my, 26), { fill: { radial: [mx - 8, my - 8, 2, mx, my, 26], stops: [[0, 0xffffff], [0.6, 0xe8ecff], [1, 0xb8c0e0]] }, ink: false });
  for (const [dx, dy, r] of [[-8, -4, 6], [6, 6, 4.4], [9, -9, 3], [-3, 11, 3.4]] as const) p.fill(p.circle(mx + dx, my + dy, r), 0xa8b0d0, 0.45);
}

function clouds(p: Paint, w: number, h: number): void {
  for (let i = 0; i < 9; i++) {
    const x = hash(i + 11) * w;
    const y = 20 + hash(i + 40) * (h - 50);
    const cw = 80 + hash(i + 70) * 120;
    const puff = p.smooth([x - cw / 2, y + 8, x - cw * 0.3, y - 6, x - cw * 0.05, y - 12, x + cw * 0.2, y - 7, x + cw / 2, y + 6, x, y + 11]);
    p.fill(puff, { linear: [0, y - 12, 0, y + 11], stops: [[0, 0x5a6aa0], [0.4, 0x2a3466], [1, 0x161e40]] }, 0.65);
    p.line([x - cw * 0.3, y - 6, x - cw * 0.05, y - 12, x + cw * 0.2, y - 7], 1.2, 0xc8d4ff, true, 0.35);
  }
}

/** The sea: the horizon at the top, darker toward the shore, the moon's glitter path. */
function sea(p: Paint, w: number, h: number): void {
  p.fill(p.rrect(0, 0, w, h, 0), { linear: [0, 0, 0, h], stops: [[0, SEA.light], [0.25, SEA.mid], [1, SEA.deep]] });
  p.line([0, 0.5, w, 0.5], 1, 0x8aa8d8, false, 0.6);
  for (let i = 0; i < 70; i++) {
    const y = 3 + hash(i + 5) * (h - 6);
    const x = hash(i + 90) * w;
    const len = 6 + hash(i + 7) * 18;
    p.line([x, y, x + len, y], 0.7, 0x5a80b0, false, 0.4 * (1 - y / h) + 0.1);
  }
  // The moon's path on the water.
  const mx = w * 0.74;
  for (let i = 0; i < 40; i++) {
    const y = 2 + (i / 40) * (h - 4);
    const spread = 4 + y * 0.35;
    const x = mx + (hash(i + 200) - 0.5) * spread * 2;
    p.line([x - 3 - y * 0.05, y, x + 3 + y * 0.05, y], 0.9, SEA.glint, false, 0.75 - (i / 40) * 0.45);
  }
}

/** Headlands down the coast: dark rock with pines along the tops. */
function cliffs(p: Paint, w: number, h: number): void {
  const pts: number[] = [0, h];
  for (let x = 0; x <= w; x += 20) pts.push(x, 30 + Math.sin(x * 0.011) * 18 + Math.sin(x * 0.037) * 8 + hash(x) * 6);
  pts.push(w, h);
  const land = p.poly(pts);
  p.fill(land, { linear: [0, 10, 0, h], stops: [[0, 0x1e2440], [1, 0x0c1020]] });
  p.within(land, () => {
    for (let x = 6; x < w; x += 14) p.line([x, 40 + hash(x + 3) * 30, x + 4, h], 0.8, 0x2a3054, false, 0.5);
  });
  for (let x = 10; x < w; x += 9 + hash(x) * 10) {
    const top = 30 + Math.sin(x * 0.011) * 18 + Math.sin(x * 0.037) * 8 + hash(x) * 6;
    p.fill(p.poly([x - 3, top + 1, x, top - 9 - hash(x + 1) * 5, x + 3, top + 1]), 0x0e1428);
  }
}

/** Ravenspire Keep on its sea stack, seen across the water: towers, a spire, lit windows, the wreck's teal glow at its foot. */
function keepFar(p: Paint): void {
  const w = 160;
  const base = 150;
  // The sea stack.
  p.fill(p.smooth([10, base, 22, 112, 34, 96, 60, 90, 104, 92, 128, 100, 142, 116, 152, base]), { linear: [0, 90, 0, base], stops: [[0, 0x2e3454], [1, 0x14182c]] });
  p.glow(80, 128, 40, VIGIL.teal, 0.25);
  const body = 0x1c2038;
  const rim = 0x5a6494;
  // Curtain walls and towers.
  p.fill(p.rrect(30, 70, 100, 24, 0), body);
  for (let x = 30; x < 130; x += 8) p.fill(p.rrect(x, 66, 5, 4, 0), body);
  for (const [x, top, tw] of [[30, 44, 18], [112, 50, 18], [60, 54, 14]] as const) {
    p.fill(p.rrect(x, top, tw, 96 - top, 0), body);
    p.fill(p.poly([x - 3, top, x + tw / 2, top - 22, x + tw + 3, top]), 0x262a48);
    p.line([x + tw / 2, top - 22, x + tw + 3, top], 0.8, rim, false, 0.8);
  }
  // The spire.
  p.fill(p.rrect(78, 26, 14, 70, 0), body);
  p.fill(p.poly([74, 26, 85, -6, 96, 26]), 0x262a48);
  p.line([85, -6, 96, 26], 0.8, rim, false, 0.9);
  p.fill(p.star(85, -10, 4, 1.2, 4, 0), VIGIL.teal);
  // Moonlit edges and lit windows.
  p.line([30, 70, 130, 70], 0.8, rim, false, 0.6);
  for (const [x, y] of [[36, 60], [40, 76], [66, 66], [84, 40], [84, 56], [118, 64], [100, 80], [52, 80]] as const) {
    p.glow(x + 1, y + 2, 6, 0xffc86a, 0.35);
    p.fill(p.rrect(x, y, 2.4, 4, 1), 0xffd88a);
  }
  void w;
}

function foam(p: Paint, w: number, h: number): void {
  for (let i = 0; i < 28; i++) {
    const x = (i / 28) * w + hash(i) * 8;
    const r = 5 + hash(i + 9) * 7;
    p.fill(p.ellipse(x, h - 8, r * 1.6, r * 0.7), 0xe8f2ff, 0.55);
  }
  p.fill(p.rrect(0, h - 6, w, 6, 0), 0xd8e8ff, 0.4);
}

/** The rowboat (the family's): a lantern on its bow, nobody shown at this distance. */
function boat(p: Paint): void {
  const hull = p.smooth([2, 10, 6, 17, 34, 17, 38, 9]);
  p.shape(hull, { fill: WOOD.mid, shade: WOOD.dark, ink: LINE * 0.8 });
  p.line([4, 11, 36, 11], 0.6, WOOD.light, false, 0.8);
  p.line([34, 9, 36, 2], 0.8, IRON.dark);
  p.glow(36, 3, 9, 0xffd88a, 0.6);
  p.fill(p.circle(36, 3, 1.6), 0xffe8a8);
}

/** THE JOB: a parchment plan of Ravenspire, the route dotted in red, five numbered stops. */
function board(p: Paint): void {
  const w = 220;
  const h = 130;
  const sheet = p.rrect(4, 4, w - 8, h - 8, 3);
  p.shape(sheet, { fill: { linear: [0, 0, 0, h], stops: [[0, 0xeadbb4], [1, 0xc8b484]] }, ink: LINE * 1.2, inkColor: 0x4a3420 });
  p.within(sheet, () => {
    for (let i = 0; i < 6; i++) p.line([10, 20 + i * 18, w - 10, 18 + i * 18], 0.4, 0x8a7448, false, 0.3);
    // The sea, the causeway, the keep in plan.
    p.fill(p.rrect(4, 90, w, 40, 0), 0x8aa8b8, 0.35);
    p.line([18, 96, 92, 96], 2.4, 0x7a6a50);
    p.stroke(p.rrect(92, 36, 104, 64, 4), 0x4a3420, 1.4);
    p.stroke(p.rrect(110, 50, 30, 30, 2), 0x4a3420, 1);
    p.stroke(p.circle(178, 54, 10), 0x4a3420, 1);
    p.stroke(p.rrect(146, 72, 40, 22, 2), 0x4a3420, 1);
    // The route: a dotted red line from the cliff to the vault and out by the sea gate.
    const route = [18, 92, 60, 92, 96, 78, 124, 64, 166, 82, 194, 104];
    p.line(route, 1.4, 0xb82a2a, true, 0.9);
    for (let i = 0; i < route.length; i += 2) p.fill(p.circle(route[i], route[i + 1], 1.4), 0xeadbb4);
    // A raven sketched in the corner, and the five stops (circled).
    sigil(p, 30, 28, 9, 0x4a3420, 0x7a6a50);
  });
  for (const [x, y] of [[60, 92], [96, 78], [124, 64], [166, 82], [194, 104]] as const) {
    p.stroke(p.circle(x, y, 5), 0xb82a2a, 1.2);
  }
  // Pins in the corners.
  for (const [x, y] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]] as const) p.shape(p.circle(x, y, 2.4), { fill: 0xc83a3a, ink: LINE * 0.6 });
}

// ---------------------------------------------------------------- The shore. Origins at the foot unless noted.

function rock(p: Paint): void {
  const r = p.smooth([-26, 0, -24, -12, -14, -24, 2, -28, 16, -22, 26, -10, 27, 0]);
  p.shape(r, { fill: { linear: [0, -28, 0, 0], stops: [[0, 0x5a6278], [1, 0x262a3a]] }, shade: 0x1a1e2a, shadeDepth: 3, light: 0xa8b8e0, lightAlpha: 0.45 });
  p.within(r, () => {
    p.line([-10, -22, -4, -8, -12, 0], 0.7, 0x1a1e2a, true, 0.7);
    p.line([8, -24, 12, -10], 0.6, 0x1a1e2a, true, 0.6);
    // Barnacles and weed at the waterline.
    for (let i = 0; i < 10; i++) p.fill(p.circle(-22 + i * 5, -3 - hash(i) * 3, 1), 0xc8c8b8, 0.7);
    p.fill(p.rrect(-27, -4, 54, 4, 0), 0x2a4a2a, 0.8);
  });
}

function kelp(p: Paint): void {
  for (const [x, lean] of [[-4, -3], [0, 2], [4, -1]] as const) {
    p.line([x, 0, x + lean, -10, x - lean * 0.6, -20], 1.4, 0x2a5a2a, true);
    p.line([x, 0, x + lean, -10, x - lean * 0.6, -20], 0.6, 0x6a9a4a, true, 0.7);
  }
}

/** A lantern post on the causeway (frames: out, lit). Origin at its foot. */
function post(p: Paint, lit: number): void {
  p.shape(p.rrect(-2, -46, 4, 46, 0.8), { fill: WOOD.mid, shade: WOOD.dark, shadeDepth: 0.8 });
  p.shape(p.rrect(-4, -2, 8, 2, 0.4), { fill: WOOD.dark, ink: LINE * 0.6 });
  if (lit) p.glow(0, -46, 26, FIRE.mid, 0.6);
  const cage = p.rrect(-4.5, -52, 9, 9, 1.4);
  p.shape(cage, { fill: lit ? { radial: [0, -47, 0.5, 0, -47, 6], stops: [[0, FIRE.core], [0.6, FIRE.mid], [1, FIRE.edge]] } : 0x2a2234, ink: LINE * 0.8 });
  for (const x of [-1.6, 1.6]) p.line([x, -52, x, -43], 0.5, IRON.dark);
  p.shape(p.poly([-5.5, -52, 0, -56, 5.5, -52]), { fill: IRON.dark, ink: LINE * 0.6 });
}

/** A torch in an iron bracket on a wall (frames: out, lit). Origin at the bracket's foot. */
function wallTorch(p: Paint, lit: number): void {
  p.shape(p.rrect(-3, -3, 6, 3, 0.6), { fill: IRON.mid, ink: LINE * 0.7 });
  p.line([0, -2, 0, -8], 1.2, IRON.dark);
  p.shape(p.rrect(-1.6, -16, 3.2, 9, 0.6), { fill: WOOD.mid, ink: LINE * 0.6 });
  p.shape(p.poly([-3, -16, 3, -16, 2, -13, -2, -13]), { fill: IRON.dark, ink: LINE * 0.5 });
  if (lit) {
    p.glow(0, -20, 18, FIRE.mid, 0.7);
    p.shape(p.smooth([-2.6, -16, -3, -20, -1, -25, 0.6, -21, 2, -24, 2.8, -18, 2.4, -16]), { fill: { linear: [0, -25, 0, -16], stops: [[0, FIRE.core], [0.5, FIRE.mid], [1, FIRE.edge]] }, ink: false });
  } else {
    p.fill(p.ellipse(0, -16.6, 2, 0.8), 0x1a1418);
    p.line([0.4, -17, 1.4, -21, 0.2, -24], 0.6, 0x8a8aa0, true, 0.5);
  }
}

// ---------------------------------------------------------------- The bailey

function hay(p: Paint): void {
  // The cart: a bed on two wheels, a heap of hay piled high.
  const heap = p.smooth([-22, -14, -20, -24, -10, -32, 4, -33, 16, -27, 22, -16]);
  p.shape(heap, { fill: { linear: [0, -33, 0, -14], stops: [[0, 0xf2d27a], [1, 0xc8962e]] }, shade: 0x8a6418, shadeDepth: 2 });
  p.within(heap, () => {
    for (let i = 0; i < 26; i++) {
      const x = -20 + hash(i) * 42;
      const y = -30 + hash(i + 50) * 16;
      p.line([x, y, x + 3 - hash(i + 9) * 6, y + 4], 0.5, i % 2 ? 0xfff0b0 : 0x9a7020, false, 0.8);
    }
  });
  p.shape(p.rrect(-24, -16, 48, 6, 1), { fill: WOOD.mid, shade: WOOD.dark, ink: LINE });
  for (const x of [-14, 14]) {
    p.shape(p.circle(x, -6, 6), { fill: WOOD.dark, ink: LINE });
    p.stroke(p.circle(x, -6, 4), WOOD.light, 0.6);
    for (let k = 0; k < 4; k++) p.line([x, -6, x + Math.cos(k * 0.8) * 4, -6 + Math.sin(k * 0.8) * 4], 0.6, WOOD.light);
  }
  p.line([24, -14, 30, -4], 1.4, WOOD.dark);
}

function barrels(p: Paint): void {
  for (const [x, s] of [[-8, 1], [9, 0.9]] as const) {
    const b = p.smooth([x - 8 * s, 0, x - 9.4 * s, -12 * s, x - 8 * s, -24 * s, x + 8 * s, -24 * s, x + 9.4 * s, -12 * s, x + 8 * s, 0]);
    p.shape(b, { fill: { linear: [x - 9, 0, x + 9, 0], stops: [[0, WOOD.dark], [0.4, WOOD.light], [1, WOOD.dark]] }, ink: LINE });
    for (const y of [-5, -19]) p.line([x - 9 * s, y * s, x + 9 * s, y * s], 1.1, IRON.dark);
  }
}

function well(p: Paint): void {
  for (const x of [-16, 14]) p.shape(p.rrect(x, -44, 3, 30, 0.6), { fill: WOOD.mid, ink: LINE * 0.7 });
  p.shape(p.poly([-22, -42, 0, -52, 22, -42]), { fill: 0x5a3a2e, shade: 0x3a241c, ink: LINE });
  p.line([-14, -30, 14, -30], 1.2, WOOD.dark);
  p.line([0, -30, 0, -20], 0.5, 0xb8a888);
  p.shape(p.rrect(-3, -22, 6, 5, 1), { fill: WOOD.mid, ink: LINE * 0.6 });
  const ring = p.rrect(-20, -16, 40, 16, 2);
  p.shape(ring, { fill: STONE.mid, shade: STONE.dark, ink: LINE });
  p.within(ring, () => {
    for (let x = -20; x < 20; x += 8) p.line([x, -16, x, 0], 0.5, STONE.mortar, false, 0.7);
    p.line([-20, -8, 20, -8], 0.5, STONE.mortar, false, 0.7);
  });
}

function rack(p: Paint): void {
  p.shape(p.rrect(-15, -6, 30, 4, 0.6), { fill: WOOD.mid, ink: LINE * 0.7 });
  p.shape(p.rrect(-15, -20, 30, 3, 0.6), { fill: WOOD.mid, ink: LINE * 0.7 });
  for (const x of [-14, 13]) p.shape(p.rrect(x, -22, 2, 22, 0.4), { fill: WOOD.dark, ink: LINE * 0.6 });
  for (let i = 0; i < 5; i++) {
    const x = -10 + i * 5;
    p.line([x, -2, x + 0.6, -28], 0.9, WOOD.light);
    p.shape(p.poly([x - 1.4, -27, x + 0.6, -32, x + 2.2, -27]), { fill: IRON.light, ink: LINE * 0.5 });
  }
}

/** Ivy hanging down a wall (origin top-left). */
function ivy(p: Paint): void {
  for (let s = 0; s < 6; s++) {
    const x0 = 4 + s * 8;
    const len = 50 + hash(s) * 66;
    const pts: number[] = [];
    for (let y = 0; y <= len; y += 6) pts.push(x0 + Math.sin(y * 0.12 + s) * 3, y);
    p.line(pts, 0.9, 0x2a4a22, true, 0.9);
    for (let y = 4; y < len; y += 5) {
      const x = x0 + Math.sin(y * 0.12 + s) * 3;
      p.fill(p.ellipse(x + (y % 10 < 5 ? 2.4 : -2.4), y, 2.4, 1.6, y % 10 < 5 ? 0.5 : -0.5), y % 15 < 5 ? 0x6a9a4a : 0x3e6e30, 0.95);
    }
  }
}

/** A pennant on a pole: the Vigil's red with the sigil. Origin at the foot. */
function pennant(p: Paint): void {
  p.shape(p.rrect(-1.2, -78, 2.4, 78, 0.6), { fill: IRON.mid, ink: LINE * 0.6 });
  p.fill(p.circle(0, -79, 2), VIGIL.gold);
  const flag = p.smooth([1, -76, 24, -72, 20, -64, 26, -56, 1, -54], true, 0.3);
  p.shape(flag, { fill: { linear: [0, -76, 0, -54], stops: [[0, VIGIL.redLight], [1, VIGIL.red]] }, shade: 0x5a0e1a, shadeDepth: 1.4 });
  sigil(p, 11, -65, 6, VIGIL.gold, 0xf2e8c8);
}

// ---------------------------------------------------------------- The cloister

/** One bay of the arcade: two columns under a round arch, the cornice over it. Origin at the foot, centred. */
function arch(p: Paint): void {
  const w = 96;
  const h = 180;
  const opening = p.smooth([-34, 0, -34, -100, -24, -126, 0, -136, 24, -126, 34, -100, 34, 0], false);
  // The stone around the opening (the opening itself left clear: the garden shows through).
  const outer = new Path2D();
  outer.addPath(p.rrect(-w / 2, -h, w, h, 0));
  outer.addPath(opening);
  p.ctx.save();
  p.ctx.fillStyle = '#000';
  p.ctx.globalCompositeOperation = 'source-over';
  p.ctx.restore();
  const stoneFill = { linear: [0, -h, 0, 0] as const, stops: [[0, STONE.dark], [0.5, STONE.mid], [1, STONE.dark]] as const };
  p.ctx.save();
  p.ctx.fillStyle = p.fillStyle(stoneFill);
  p.ctx.fill(outer, 'evenodd');
  p.ctx.restore();
  p.stroke(opening, INK, LINE * 2);
  // Voussoirs round the arch.
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    p.line([Math.cos(a) * 34, -100 + Math.sin(a) * 34 * 0.9, Math.cos(a) * 44, -100 + Math.sin(a) * 44 * 0.9], 0.8, STONE.mortar, false, 0.8);
  }
  // Column capitals and bases.
  for (const x of [-38, 38]) {
    p.shape(p.rrect(x - 6, -104, 12, 6, 1), { fill: STONE.light, ink: LINE * 0.8 });
    p.shape(p.rrect(x - 6, -6, 12, 6, 1), { fill: STONE.light, ink: LINE * 0.8 });
  }
  p.shape(p.rrect(-w / 2, -h, w, 12, 0), { fill: STONE.light, shade: STONE.dark, ink: LINE });
  // Moss creeping down from the cornice.
  for (let i = 0; i < 8; i++) p.fill(p.ellipse(-44 + i * 12 + hash(i) * 4, -166, 5, 2.4), STONE.moss, 0.8);
}

function shrub(p: Paint): void {
  const bush = p.smooth([-19, 0, -20, -9, -14, -19, -4, -24, 8, -23, 16, -16, 20, -6, 19, 0]);
  p.shape(bush, { fill: { radial: [-4, -18, 1, 0, -10, 22], stops: [[0, 0x6ac04a], [0.6, 0x3e8a32], [1, 0x1e4a1a]] }, shade: 0x1a3a16, shadeDepth: 2 });
  p.within(bush, () => {
    for (let i = 0; i < 9; i++) {
      const x = -15 + hash(i + 3) * 30;
      const y = -20 + hash(i + 21) * 18;
      p.line([x - 3, y + 1, x, y - 2, x + 3, y + 1], 0.6, 0x1e4a1a, true, 0.6);
    }
  });
  for (const [x, y] of [[-9, -12], [7, -16], [12, -6]] as const) p.fill(p.circle(x, y, 1.4), 0xe86a8a, 0.9);
}

/** The reliquary: a stone casket on a plinth, a glass dome over a glowing seed (frames: sealed, burst). */
function reliquary(p: Paint, burst: number): void {
  p.shape(p.rrect(-16, -10, 32, 10, 1), { fill: STONE.mid, shade: STONE.dark, ink: LINE });
  p.shape(p.rrect(-12, -20, 24, 10, 1), { fill: STONE.light, shade: STONE.mid, ink: LINE });
  sigil(p, 0, -15, 5, STONE.dark, STONE.mortar);
  if (!burst) {
    p.glow(0, -30, 18, 0xb88aff, 0.45);
    const dome = p.smooth([-9, -20, -9, -30, -4, -37, 4, -37, 9, -30, 9, -20], false);
    p.fill(p.smooth([-9, -20, -9, -30, -4, -37, 4, -37, 9, -30, 9, -20]), 0xc8e8ff, 0.18);
    p.stroke(dome, 0xe8f2ff, 0.9, 0.8);
    p.shape(p.ellipse(0, -27, 3.4, 4.4), { fill: { radial: [-1, -29, 0.5, 0, -27, 4.4], stops: [[0, 0xffffff], [0.5, 0xd8a8ff], [1, 0x7a4ac8]] }, ink: LINE * 0.6 });
    p.line([0, -31, 1, -34, 3, -35], 0.6, 0x6ad84a, true);
    p.fill(p.ellipse(-4, -33, 2, 1, -0.4), 0xffffff, 0.6);
  } else {
    // Shattered: glass shards round the plinth, thorny vines bursting out of the casket.
    for (const [x, y, a] of [[-10, -21, 0.3], [9, -22, -0.5], [-6, -24, 1], [6, -25, -1.2]] as const) p.fill(p.poly([x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4 - 2, x + 1, y - 2]), 0xc8e8ff, 0.7);
    for (const [ex, ey] of [[-14, -40], [2, -44], [14, -36]] as const) {
      p.line([0, -20, ex * 0.5, ey * 0.6, ex, ey], 2, 0x2a5e1e, true);
      p.line([0, -20, ex * 0.5, ey * 0.6, ex, ey], 1, 0x6ad84a, true);
      p.fill(p.ellipse(ex, ey, 2.6, 1.4, 0.4), 0x8ae86a);
    }
  }
}

/** A stone knight of the Vigil, a greatsword planted point down. Origin at the foot. */
function statue(p: Paint): void {
  p.shape(p.rrect(-16, -10, 32, 10, 1), { fill: STONE.mid, shade: STONE.dark, ink: LINE });
  const body = p.smooth([-9, -10, -11, -40, -9, -60, -5, -66, 5, -66, 9, -60, 11, -40, 9, -10]);
  p.shape(body, { fill: { linear: [-10, 0, 10, 0], stops: [[0, STONE.light], [1, STONE.dark]] }, shade: STONE.dark, shadeDepth: 2 });
  // A tall helm with a slit, a crest.
  const helm = p.smooth([-6, -66, -6.4, -78, -3, -84, 3, -84, 6.4, -78, 6, -66]);
  p.shape(helm, { fill: STONE.light, shade: STONE.mid, shadeDepth: 1.2 });
  p.line([-4, -76, 4, -76], 1, STONE.mortar);
  p.shape(p.poly([-1.6, -84, 0, -94, 1.6, -84]), { fill: STONE.mid, ink: LINE * 0.6 });
  // Hands crossed on the hilt of the planted sword.
  p.shape(p.rrect(-1.4, -50, 2.8, 42, 0.4), { fill: STONE.light, ink: LINE * 0.6 });
  p.shape(p.rrect(-8, -52, 16, 3, 0.6), { fill: STONE.mid, ink: LINE * 0.6 });
  p.shape(p.ellipse(0, -55, 4, 3), { fill: STONE.light, ink: LINE * 0.6 });
  for (let i = 0; i < 5; i++) p.fill(p.ellipse(-8 + hash(i) * 16, -60 + hash(i + 5) * 50, 2.4, 1.2), STONE.moss, 0.7);
}

// ---------------------------------------------------------------- The great hall

/** The feast table (its top is a ledge: 48 px over the floor). Origin at the foot, centred. */
function table(p: Paint): void {
  const w = 196;
  p.shape(p.rrect(-w / 2, -48, w, 6, 1.2), { fill: { linear: [0, -48, 0, -42], stops: [[0, WOOD.light], [1, WOOD.mid]] }, shade: WOOD.dark, ink: LINE });
  p.fill(p.rrect(-w / 2 + 6, -42, w - 12, 10, 0), VIGIL.red, 0.85);
  for (let x = -w / 2 + 10; x < w / 2 - 6; x += 18) p.line([x, -42, x + 2, -32], 0.6, 0x5a0e1a, false, 0.6);
  for (const x of [-w / 2 + 8, -30, 30, w / 2 - 10]) p.shape(p.rrect(x - 3, -42, 6, 42, 0.6), { fill: WOOD.mid, shade: WOOD.dark, ink: LINE * 0.8 });
  // Candles, goblets and plates along it.
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 16 + i * 28;
    if (i % 2 === 0) {
      p.shape(p.rrect(x - 1.4, -56, 2.8, 8, 0.4), { fill: 0xf2ead2, ink: LINE * 0.5 });
      p.glow(x, -58, 8, FIRE.mid, 0.6);
      p.fill(p.ellipse(x, -58.4, 1, 2), FIRE.core);
    } else {
      p.shape(p.poly([x - 2, -56, x + 2, -56, x + 0.6, -51, x + 0.6, -49, x + 2, -48, x - 2, -48, x - 0.6, -49, x - 0.6, -51]), { fill: VIGIL.gold, ink: LINE * 0.5 });
    }
    p.fill(p.ellipse(x + 10, -48.6, 4.4, 1.2), 0xd8d8e0, 0.9);
  }
}

/** A tapestry with the Vigil's sigil, hanging to the floor (a hiding spot). Origin at the foot. */
function tapestry(p: Paint): void {
  p.shape(p.rrect(-17, -64, 34, 3, 1), { fill: WOOD.dark, ink: LINE * 0.7 });
  const cloth = p.smooth([-15, -62, 15, -62, 16, -20, 14, -2, 8, 0, 0, -3, -8, 0, -14, -2, -16, -20], true, 0.25);
  p.shape(cloth, { fill: { linear: [0, -62, 0, 0], stops: [[0, VIGIL.redLight], [1, VIGIL.red]] }, shade: 0x5a0e1a, shadeDepth: 2 });
  p.within(cloth, () => {
    p.stroke(p.rrect(-12, -58, 24, 52, 1), VIGIL.gold, 0.9, 0.8);
    for (const x of [-6, 6]) p.line([x, -62, x + 1, 0], 0.8, 0x5a0e1a, false, 0.4);
  });
  sigil(p, 0, -36, 10, VIGIL.gold, 0xf2e8c8);
  for (let x = -12; x <= 12; x += 4) p.line([x, -2, x, 2], 0.6, VIGIL.gold, false, 0.8);
}

/** An iron chandelier ring of candles, hanging from its chain (origin at the top). */
function chandelier(p: Paint): void {
  p.line([0, 0, 0, 12], 0.9, IRON.dark);
  for (const x of [-18, -6, 6, 18]) p.line([0, 12, x, 18], 0.7, IRON.dark);
  p.shape(p.ellipse(0, 19, 22, 3.4), { fill: IRON.mid, ink: LINE * 0.8 });
  for (const x of [-18, -9, 0, 9, 18]) {
    p.shape(p.rrect(x - 1.2, 11, 2.4, 7, 0.4), { fill: 0xf2ead2, ink: LINE * 0.4 });
    p.glow(x, 9, 8, FIRE.mid, 0.55);
    p.fill(p.ellipse(x, 9.4, 0.9, 1.8), FIRE.core);
  }
}

/** A suit of armour on a stand (decor). Origin at the foot. */
function armour(p: Paint): void {
  p.shape(p.rrect(-9, -3, 18, 3, 0.6), { fill: WOOD.dark, ink: LINE * 0.6 });
  for (const x of [-4, 2]) p.shape(p.rrect(x, -16, 3, 13, 0.6), { fill: IRON.mid, ink: LINE * 0.6 });
  const chest = p.smooth([-7, -16, -8, -26, -5, -31, 5, -31, 8, -26, 7, -16]);
  p.shape(chest, { fill: { linear: [-8, 0, 8, 0], stops: [[0, IRON.light], [1, IRON.dark]] }, ink: LINE * 0.8, gloss: { x: -3, y: -27, rx: 2, ry: 3, alpha: 0.5 } });
  p.shape(p.smooth([-4, -31, -4.4, -37, -2, -40, 2, -40, 4.4, -37, 4, -31]), { fill: IRON.mid, ink: LINE * 0.7 });
  p.line([-3, -36, 3, -36], 0.8, INK);
}

/** The hearth: a big stone fireplace with a fire in it. Origin at the foot. */
function hearth(p: Paint): void {
  p.shape(p.rrect(-32, -56, 64, 56, 1), { fill: STONE.mid, shade: STONE.dark, ink: LINE });
  p.shape(p.rrect(-36, -60, 72, 6, 1), { fill: STONE.light, ink: LINE });
  const mouth = p.smooth([-20, 0, -20, -28, -12, -36, 12, -36, 20, -28, 20, 0], false);
  p.fill(p.smooth([-20, 0, -20, -28, -12, -36, 12, -36, 20, -28, 20, 0]), 0x140c10);
  p.stroke(mouth, INK, LINE * 1.2);
  p.glow(0, -10, 34, FIRE.mid, 0.55);
  for (const [x, hgt] of [[-8, 16], [0, 22], [8, 15]] as const) {
    p.fill(p.smooth([x - 5, 0, x - 4, -hgt * 0.5, x, -hgt, x + 4, -hgt * 0.5, x + 5, 0]), { linear: [0, -hgt, 0, 0], stops: [[0, FIRE.core], [0.5, FIRE.mid], [1, FIRE.edge]] });
  }
  p.shape(p.rrect(-14, -3, 28, 3, 1), { fill: WOOD.dark, ink: LINE * 0.6 });
  sigil(p, 0, -48, 7, STONE.mortar, STONE.dark);
}

/** The minstrels' gallery's rail along its ledge (18 tiles). Origin at its foot, left end. */
function balustrade(p: Paint): void {
  const w = 18 * TILE;
  p.shape(p.rrect(0, -14, w, 2.6, 0.8), { fill: WOOD.light, shade: WOOD.dark, ink: LINE * 0.8 });
  for (let x = 4; x < w; x += 8) p.shape(p.rrect(x - 1.4, -12, 2.8, 12, 0.8), { fill: WOOD.mid, ink: LINE * 0.5 });
}

/** The trapdoor's disguise over the hidden door in the hall floor (2x1 tiles): flagstones, an iron ring. Origin top-left. */
function trapdoor(p: Paint): void {
  const w = 2 * TILE;
  p.fill(p.rrect(0, 0, w, TILE, 0), { linear: [0, 0, 0, TILE], stops: [[0, 0x8a8494], [1, 0x5a5468]] });
  p.line([0, 0.4, w, 0.4], LINE * 1.15, INK);
  p.line([TILE, 0, TILE, TILE], 0.6, STONE.mortar);
  p.line([0, 5, w, 5], 0.5, STONE.mortar, false, 0.8);
  p.stroke(p.circle(w - 6, 9, 2.2), IRON.dark, 0.8);
}

// ---------------------------------------------------------------- Back walls (64x64 panels, a little darker than the terrain)

function wallStone(p: Paint, frame: number): void {
  const s = 64;
  p.fill(p.rrect(0, 0, s, s, 0), { linear: [0, 0, s, 0], stops: [[0, 0x3e3c52], [0.5, 0x48465e], [1, 0x3e3c52]] });
  // Courses of ashlar: the same at every height so stacked panels join without a seam.
  for (let row = 0; row < 4; row++) {
    const y = row * 16;
    p.line([0, y + 0.4, s, y + 0.4], 0.8, STONE.mortar, false, 0.9);
    const off = row % 2 ? 8 : 0;
    for (let x = off; x < s + 16; x += 16) p.line([x, y, x, y + 16], 0.8, STONE.mortar, false, 0.9);
    for (let x = off; x < s; x += 16) p.line([x + 1, y + 2, x + 14, y + 2], 0.5, 0x6a6882, false, 0.45);
  }
  if (frame === 1) {
    // An arrow slit with moonlight through it.
    p.fill(p.rrect(29, 14, 6, 34, 2), 0x0c1024);
    p.fill(p.rrect(30.5, 16, 3, 30, 1), 0x3a4c84, 0.8);
    p.glow(32, 30, 18, 0x9ab0ff, 0.18);
  } else if (frame === 2) {
    p.glow(32, 32, 34, FIRE.mid, 0.16);
  } else if (frame === 3) {
    for (let i = 0; i < 6; i++) p.fill(p.ellipse(hash(i) * s, 50 + hash(i + 3) * 12, 6, 2.4), STONE.moss, 0.5);
  }
}

function wallHall(p: Paint, frame: number): void {
  const s = 64;
  wallStone(p, 0);
  p.fill(p.rrect(0, 0, s, s, 0), 0x2a2030, 0.2);
  if (frame === 1) {
    // A tall window, moonlight on its leaded panes.
    const win = p.smooth([18, 64, 18, 18, 24, 8, 32, 4, 40, 8, 46, 18, 46, 64]);
    p.shape(win, { fill: { linear: [0, 4, 0, 64], stops: [[0, 0x3a4c84], [1, 0x1a2244]] }, ink: LINE * 1.4 });
    p.within(win, () => {
      for (let y = 12; y < 64; y += 9) p.line([18, y, 46, y], 0.6, 0x101428, false, 0.8);
      p.line([32, 4, 32, 64], 0.8, 0x101428);
      p.fill(p.ellipse(26, 30, 6, 16, -0.3), 0xb8c8ff, 0.12);
    });
  } else if (frame === 2) {
    // A shield on the wall with the sigil, crossed spears behind it.
    p.line([14, 50, 50, 14], 1.2, WOOD.light).line([50, 50, 14, 14], 1.2, WOOD.light);
    const shield = p.smooth([20, 18, 44, 18, 44, 34, 32, 48, 20, 34]);
    p.shape(shield, { fill: { linear: [0, 18, 0, 48], stops: [[0, VIGIL.redLight], [1, VIGIL.red]] }, ink: LINE, light: 0xffc8c8, lightAlpha: 0.3 });
    sigil(p, 32, 30, 8, VIGIL.gold, 0xf2e8c8);
  } else if (frame === 3) {
    // Oak wainscot along the bottom.
    p.shape(p.rrect(0, 20, s, 44, 0), { fill: { linear: [0, 20, 0, 64], stops: [[0, WOOD.mid], [1, WOOD.dark]] }, ink: false });
    p.line([0, 20.5, s, 20.5], 1.2, WOOD.light);
    for (const x of [4, 36]) p.stroke(p.rrect(x, 26, 24, 32, 1), WOOD.dark, 0.9);
  }
}

function wallHull(p: Paint, frame: number): void {
  const s = 64;
  p.fill(p.rrect(0, 0, s, s, 0), { linear: [0, 0, s, 0], stops: [[0, HULL.plateDark], [0.5, HULL.plate], [1, HULL.plateDark]] });
  // Ribs: curved alien plating, each plate's edge lit teal.
  for (const x of [0, 32]) {
    const plate = p.smooth([x + 2, 0, x + 6, 32, x + 2, 64, x + 30, 64, x + 26, 32, x + 30, 0]);
    p.shape(plate, { fill: { linear: [x, 0, x + 32, 0], stops: [[0, HULL.plateLight], [1, HULL.plate]] }, ink: LINE * 0.7, inkColor: 0x0a0e14 });
    p.line([x + 6, 2, x + 9, 32, x + 6, 62], 0.6, HULL.seam, true, 0.35);
  }
  if (frame === 1) {
    // A conduit of teal light running down.
    p.glow(32, 32, 20, HULL.seam, 0.3);
    p.fill(p.rrect(30, 0, 4, s, 1), HULL.seam, 0.85);
    p.fill(p.rrect(31, 0, 2, s, 1), 0xffffff, 0.6);
  } else if (frame === 2) {
    // Glyphs no one on Earth can read.
    for (let i = 0; i < 6; i++) {
      const x = 12 + (i % 3) * 16;
      const y = 18 + Math.floor(i / 3) * 18;
      p.stroke(p.circle(x, y, 3), HULL.seam, 0.7, 0.7);
      p.line([x - 3, y + 5, x + 3, y + 5], 0.6, HULL.seam, false, 0.6);
    }
  } else if (frame === 3) {
    // Pipes and machinery along the floor.
    for (const y of [40, 48, 56]) p.shape(p.rrect(0, y, s, 5, 2), { fill: IRON.mid, ink: LINE * 0.6 });
    p.fill(p.circle(20, 50, 3), HULL.seam, 0.8);
  }
}

// ---------------------------------------------------------------- The vault

function console(p: Paint): void {
  const desk = p.poly([-18, 0, -18, -18, -14, -30, 14, -30, 18, -18, 18, 0]);
  p.shape(desk, { fill: { linear: [0, -30, 0, 0], stops: [[0, HULL.plateLight], [1, HULL.plateDark]] }, ink: LINE });
  const screen = p.poly([-12, -18, -9, -27, 9, -27, 12, -18]);
  p.shape(screen, { fill: 0x0a2a2e, ink: LINE * 0.7 });
  p.glow(0, -22, 16, HULL.seam, 0.4);
  for (let i = 0; i < 4; i++) p.line([-8 + i * 4.6, -20, -7 + i * 4.6, -25], 0.7, HULL.seam, false, 0.9);
  for (const x of [-10, -4, 2, 8]) p.fill(p.circle(x, -12, 1.2), x % 4 === 0 ? 0xff6a5a : HULL.seam);
}

/** Relic shelves: things the Vigil took from the wreck (orbs, a coil, crystal shards, a mask). Origin at the foot. */
function shelf(p: Paint): void {
  p.shape(p.rrect(-30, -50, 60, 50, 1), { fill: HULL.plateDark, ink: LINE });
  for (const y of [-34, -18]) p.shape(p.rrect(-28, y, 56, 3, 0.6), { fill: IRON.mid, ink: LINE * 0.6 });
  p.shape(p.circle(-18, -40, 5), { fill: { radial: [-20, -42, 1, -18, -40, 5], stops: [[0, 0xffffff], [1, 0x8a4ad8]] }, ink: LINE * 0.6 });
  p.stroke(p.ellipse(0, -40, 6, 4), HULL.seam, 1.2);
  p.stroke(p.ellipse(0, -40, 3, 6), HULL.seam, 0.8);
  p.shape(p.poly([14, -34, 18, -46, 22, -34]), { fill: 0x9ae8ff, ink: LINE * 0.5 });
  p.shape(p.rrect(-22, -30, 12, 10, 2), { fill: 0xc8a83a, ink: LINE * 0.6 });
  p.fill(p.circle(-16, -25, 1.6), 0x1a1a1a);
  p.shape(p.circle(10, -24, 4), { fill: 0x5affd8, ink: LINE * 0.5, gloss: { x: 9, y: -26, rx: 1.2, ry: 0.8 } });
  p.glow(0, -25, 30, HULL.seam, 0.15);
}

/** A seeker light's housing, hung from the hull (origin at its top). */
function seeker(p: Paint): void {
  p.shape(p.rrect(-3, 0, 6, 5, 1), { fill: IRON.dark, ink: LINE * 0.6 });
  p.shape(p.smooth([-9, 5, 9, 5, 7, 12, -7, 12]), { fill: HULL.plateLight, ink: LINE * 0.8 });
  p.fill(p.ellipse(0, 12, 5, 2), 0xffffff);
  p.glow(0, 12, 10, HULL.seam, 0.5);
}

function pedestal(p: Paint): void {
  p.shape(p.rrect(-14, -6, 28, 6, 1), { fill: HULL.plate, ink: LINE });
  p.shape(p.poly([-8, -6, -6, -26, 6, -26, 8, -6]), { fill: { linear: [-8, 0, 8, 0], stops: [[0, HULL.plateLight], [1, HULL.plateDark]] }, ink: LINE });
  p.shape(p.rrect(-11, -30, 22, 4, 1), { fill: HULL.plateLight, ink: LINE * 0.8 });
  p.line([-6, -16, 6, -16], 0.8, HULL.seam, false, 0.8);
}

/** The Starglass: a faceted lens of the ship's navigation crystal, glowing (origin at its centre). */
function starglass(p: Paint): void {
  p.glow(0, 0, 12, 0xd8fff8, 0.6);
  const lens = p.poly([0, -9, 6, -4, 6, 4, 0, 9, -6, 4, -6, -4]);
  p.shape(lens, { fill: { radial: [-2, -3, 0.5, 0, 0, 9], stops: [[0, 0xffffff], [0.5, 0xb8fff4], [1, 0x3ac8c0]] }, ink: LINE * 0.8 });
  p.line([0, -9, 0, 9], 0.5, 0xffffff, false, 0.6).line([-6, -4, 6, 4], 0.5, 0xffffff, false, 0.4).line([6, -4, -6, 4], 0.5, 0xffffff, false, 0.4);
  p.sparkle(-2.4, -4, 2.4);
}

// ---------------------------------------------------------------- The Starforge

/** The forge: an iron cradle on an anvil base holding the wreck's star-core, pipes and bellows either side. Origin at the foot. */
function forge(p: Paint): void {
  for (const s of [-1, 1]) {
    p.shape(p.rrect(s * 40 - 8, -70, 16, 70, 2), { fill: { linear: [s * 40 - 8, 0, s * 40 + 8, 0], stops: [[0, IRON.mid], [1, IRON.dark]] }, ink: LINE });
    p.line([s * 40, -70, s * 26, -86, s * 10, -86], 4, IRON.dark, false);
    p.line([s * 40, -70, s * 26, -86, s * 10, -86], 2, IRON.mid, false);
    p.fill(p.circle(s * 40, -40, 3), FIRE.mid);
  }
  const base = p.poly([-30, 0, -24, -18, -14, -26, 14, -26, 24, -18, 30, 0]);
  p.shape(base, { fill: { linear: [0, -26, 0, 0], stops: [[0, IRON.light], [1, IRON.dark]] }, ink: LINE * 1.2 });
  sigil(p, 0, -12, 8, VIGIL.teal, IRON.dark);
  // The cradle's claws round the core.
  for (const a of [-2.2, -1.6, -1.0, -0.4]) p.line([0, -40, Math.cos(a) * 22, -40 + Math.sin(a) * 22], 2.4, IRON.dark, false);
  p.glow(0, -46, 40, VIGIL.teal, 0.55);
  p.shape(p.circle(0, -46, 13), { fill: { radial: [-4, -50, 1, 0, -46, 13], stops: [[0, 0xffffff], [0.4, 0xb8fff4], [1, VIGIL.tealDark]] }, ink: LINE });
  p.sparkle(-4, -51, 4);
}

/** A molten channel in the forge's floor, 3 tiles long (frames: cold, glowing, burning). Origin top-left, on the floor. */
function channel(p: Paint, frame: number): void {
  const w = 3 * TILE;
  p.shape(p.rrect(0, 0, w, 6, 1), { fill: frame === 0 ? 0x2a1e1e : frame === 1 ? 0xc84a1a : 0xffb84a, ink: LINE });
  for (let x = 4; x < w; x += 6) p.line([x, 0, x, 6], 0.8, IRON.dark);
  if (frame >= 1) p.glow(w / 2, 2, w * 0.7, frame === 1 ? 0xff5a2a : 0xffd88a, frame === 1 ? 0.4 : 0.7);
}

function brazier(p: Paint): void {
  for (const x of [-6, 6]) p.line([x, 0, x * 0.4, -16], 1.2, IRON.dark);
  p.shape(p.smooth([-9, -16, 9, -16, 7, -22, -7, -22]), { fill: IRON.mid, ink: LINE * 0.8 });
  p.glow(0, -26, 16, FIRE.mid, 0.7);
  p.fill(p.smooth([-6, -22, -4, -28, 0, -34, 3, -29, 6, -22]), { linear: [0, -34, 0, -22], stops: [[0, FIRE.core], [1, FIRE.edge]] });
}

// ---------------------------------------------------------------- IRONCROWN's kit

/** IRONCROWN's kite shield: blackened steel, a gold rim, the sigil on red (origin at its centre). */
function kite(p: Paint): void {
  const s = p.smooth([-11, -18, 11, -18, 12, -4, 6, 10, 0, 20, -6, 10, -12, -4], true, 0.35);
  p.shape(s, { fill: { linear: [-12, 0, 12, 0], stops: [[0, VIGIL.redLight], [1, VIGIL.red]] }, ink: LINE * 1.2, shade: 0x5a0e1a, shadeDepth: 2 });
  p.within(s, () => {
    p.stroke(p.smooth([-9.4, -16.4, 9.4, -16.4, 10.4, -4, 5, 8.6, 0, 17.6, -5, 8.6, -10.4, -4], true, 0.35), VIGIL.gold, 1.6);
    p.fill(p.rrect(-12, -18, 24, 5, 0), IRON.dark, 0.85);
  });
  sigil(p, 0, -1, 9, VIGIL.gold, 0xf2e8c8);
  for (const x of [-7, 0, 7]) p.fill(p.circle(x, -15.4, 0.9), VIGIL.gold);
}

/** The Starcleaver on its own (thrown): the same greatsword as his rig's (origin at its centre). */
function cleaver(p: Paint): void {
  p.shape(p.rrect(-22, -1.3, 8, 2.6, 0.8), { fill: WOOD.dark, ink: LINE * 0.6 });
  p.shape(p.rrect(-14.6, -5, 2.4, 10, 0.8), { fill: VIGIL.gold, ink: LINE * 0.7 });
  p.glow(4, 0, 18, VIGIL.teal, 0.5);
  const blade = p.poly([-12, -2.2, 16, -1.8, 21, 0, 16, 1.8, -12, 2.2]);
  p.shape(blade, { fill: { linear: [0, -2, 0, 2], stops: [[0, IRON.light], [1, IRON.mid]] }, ink: LINE * 0.8 });
  p.line([-11, -1.6, 16, -1.4, 20, 0], 0.8, 0xffffff, false, 0.95);
}

// ---------------------------------------------------------------- Gates and effects

/** A portcullis (one tile wide, six tall): iron bars with spikes along the bottom. Origin top-left. */
function portcullis(p: Paint): void {
  const h = 6 * TILE;
  for (const x of [2, 8, 14]) p.shape(p.rrect(x - 1.4, 0, 2.8, h - 3, 0.6), { fill: { linear: [x - 1.4, 0, x + 1.4, 0], stops: [[0, IRON.light], [1, IRON.dark]] }, ink: LINE * 0.6 });
  for (let y = 8; y < h; y += 14) p.shape(p.rrect(0, y, TILE, 2.4, 0.6), { fill: IRON.mid, ink: LINE * 0.5 });
  for (const x of [2, 8, 14]) p.shape(p.poly([x - 1.6, h - 4, x, h, x + 1.6, h - 4]), { fill: IRON.light, ink: LINE * 0.5 });
}

/** An arbalist's bolt: a short shaft, a teal star-metal head (origin at its centre, pointing right). */
function bolt(p: Paint): void {
  p.line([-6, 0, 4, 0], 1.2, WOOD.mid);
  p.fill(p.poly([3, -1.8, 7, 0, 3, 1.8]), VIGIL.teal);
  p.fill(p.poly([-6, 0, -4, -1.8, -3, 0, -4, 1.8]), 0xe8e0d0);
  p.glow(5, 0, 4, VIGIL.teal, 0.6);
}

/** A star arc: a teal crescent of light thrown along the floor (origin at its foot, facing right). */
function arc(p: Paint): void {
  p.glow(4, -10, 16, VIGIL.teal, 0.5);
  const c = p.smooth([-6, 0, 0, -12, 4, -20, 10, -12, 8, 0, 4, -10]);
  p.fill(c, { linear: [-6, 0, 10, 0], stops: [[0, 0xffffff, 0.2], [0.6, 0xb8fff4], [1, 0xffffff]] });
}

/** A seeker light's beam: a soft cone, brightest at the lamp (origin top centre; drawn additively). */
function beam(p: Paint): void {
  const cone = p.poly([16, 0, 24, 0, 40, 200, 0, 200]);
  p.fill(cone, { linear: [0, 0, 0, 200], stops: [[0, 0xd8fff8, 0.55], [0.7, 0x7ae8e0, 0.2], [1, 0x7ae8e0, 0]] });
  p.fill(p.poly([18, 0, 22, 0, 26, 200, 14, 200]), { linear: [0, 0, 0, 200], stops: [[0, 0xffffff, 0.45], [1, 0xffffff, 0]] });
}

/** A guard's lantern light: a warm wedge, brightest near him (origin at its point, facing right; drawn additively). */
function cone(p: Paint): void {
  const w = 150;
  const h = 70;
  const wedge = p.smooth([0, h / 2, w * 0.98, 2, w, h / 2, w * 0.98, h - 2], true, 0.3);
  p.fill(wedge, { radial: [0, h / 2, 2, 0, h / 2, w], stops: [[0, 0xffd88a, 0.5], [0.5, 0xffc86a, 0.2], [1, 0xffb84a, 0]] });
}

/** IRONCROWN's kite shield and the Starcleaver on their own (Chapter 12 paints them without the rest of the keep). */
export function makeIroncrownGear(scene: Phaser.Scene, res: number): void {
  makeHdImage(scene, KEEP_ART.kite, 26, 40, res, kite, { x: 13, y: 20 });
  makeHdImage(scene, KEEP_ART.cleaver, 46, 12, res, cleaver, { x: 23, y: 6 });
}

export function makeKeepArt(scene: Phaser.Scene, res: number): void {
  const A = KEEP_ART;
  const soft = Math.min(res, 2);
  makeHdImage(scene, A.sky, 640, 360, soft, (p) => sky(p, 640, 360));
  makeHdImage(scene, A.clouds, 640, 140, soft, (p) => clouds(p, 640, 140));
  makeHdImage(scene, A.sea, 640, 120, soft, (p) => sea(p, 640, 120));
  makeHdImage(scene, A.cliffs, 600, 110, soft, (p) => cliffs(p, 600, 110));
  makeHdImage(scene, A.keepFar, 160, 156, res, keepFar, { x: 0, y: 6 });
  makeHdImage(scene, A.foam, 320, 24, soft, (p) => foam(p, 320, 24));
  makeHdImage(scene, A.boat, 40, 20, res, boat);
  makeHdImage(scene, A.board, 220, 130, res, board);
  makeHdImage(scene, A.rock, 56, 30, res, rock, { x: 28, y: 29 });
  makeHdImage(scene, A.kelp, 16, 24, res, kelp, { x: 8, y: 23 });
  makeHdSheet(scene, A.post, 16, 60, 2, res, post, { x: 8, y: 59 });
  makeHdSheet(scene, A.wallTorch, 20, 30, 2, res, wallTorch, { x: 10, y: 29 });
  makeHdImage(scene, A.hay, 64, 36, res, hay, { x: 32, y: 35 });
  makeHdImage(scene, A.barrels, 38, 26, res, barrels, { x: 19, y: 25 });
  makeHdImage(scene, A.well, 48, 54, res, well, { x: 24, y: 53 });
  makeHdImage(scene, A.rack, 34, 34, res, rack, { x: 17, y: 33 });
  makeHdImage(scene, A.ivy, 52, 122, res, ivy);
  makeHdImage(scene, A.pennant, 30, 84, res, pennant, { x: 4, y: 83 });
  makeHdImage(scene, A.arch, 96, 182, res, arch, { x: 48, y: 181 });
  makeHdImage(scene, A.shrub, 42, 26, res, shrub, { x: 21, y: 25 });
  makeHdSheet(scene, A.reliquary, 40, 48, 2, res, reliquary, { x: 20, y: 47 });
  makeHdImage(scene, A.statue, 36, 98, res, statue, { x: 18, y: 97 });
  makeHdImage(scene, A.table, 200, 62, res, table, { x: 100, y: 61 });
  makeHdImage(scene, A.tapestry, 36, 68, res, tapestry, { x: 18, y: 65 });
  makeHdImage(scene, A.chandelier, 48, 26, res, chandelier, { x: 24, y: 0 });
  makeHdImage(scene, A.armour, 22, 42, res, armour, { x: 11, y: 41 });
  makeHdImage(scene, A.hearth, 76, 62, res, hearth, { x: 38, y: 61 });
  makeHdImage(scene, A.balustrade, 18 * TILE, 16, res, balustrade, { x: 0, y: 15 });
  makeHdImage(scene, A.trapdoor, 2 * TILE, TILE, res, trapdoor);
  makeHdSheet(scene, A.wallStone, 64, 64, 4, soft, wallStone);
  makeHdSheet(scene, A.wallHall, 64, 64, 4, soft, wallHall);
  makeHdSheet(scene, A.wallHull, 64, 64, 4, soft, wallHull);
  makeHdImage(scene, A.console, 40, 32, res, console, { x: 20, y: 31 });
  makeHdImage(scene, A.shelf, 62, 52, res, shelf, { x: 31, y: 51 });
  makeHdImage(scene, A.seeker, 20, 14, res, seeker, { x: 10, y: 0 });
  makeHdImage(scene, A.pedestal, 30, 32, res, pedestal, { x: 15, y: 31 });
  makeHdImage(scene, A.starglass, 26, 26, res, starglass, { x: 13, y: 13 });
  makeHdImage(scene, A.forge, 100, 92, res, forge, { x: 50, y: 91 });
  makeHdSheet(scene, A.channel, 3 * TILE, 8, 3, res, channel);
  makeHdImage(scene, A.brazier, 20, 36, res, brazier, { x: 10, y: 35 });
  makeIroncrownGear(scene, res);
  makeHdImage(scene, A.portcullis, TILE, 6 * TILE, res, portcullis);
  makeHdImage(scene, A.bolt, 16, 6, res, bolt, { x: 8, y: 3 });
  makeHdImage(scene, A.arc, 22, 24, res, arc, { x: 8, y: 23 });
  makeHdImage(scene, A.beam, 40, 200, soft, beam, { x: 20, y: 0 });
  makeHdImage(scene, A.cone, 150, 70, soft, cone, { x: 0, y: 35 });
  void mix;
  void shadeOf;
}

/** Where each placed prop's foot (or hanging point) is, as a fraction of its image (matches the paint origins above). */
export const KEEP_ORIGIN: Readonly<Record<string, { x: number; y: number }>> = {
  [KEEP_ART.keepFar]: { x: 0.5, y: 155 / 156 },
  [KEEP_ART.rock]: { x: 0.5, y: 29 / 30 },
  [KEEP_ART.kelp]: { x: 0.5, y: 23 / 24 },
  [KEEP_ART.hay]: { x: 0.5, y: 35 / 36 },
  [KEEP_ART.barrels]: { x: 0.5, y: 25 / 26 },
  [KEEP_ART.well]: { x: 0.5, y: 53 / 54 },
  [KEEP_ART.rack]: { x: 0.5, y: 33 / 34 },
  [KEEP_ART.ivy]: { x: 0, y: 0 },
  [KEEP_ART.pennant]: { x: 4 / 30, y: 83 / 84 },
  [KEEP_ART.arch]: { x: 0.5, y: 181 / 182 },
  [KEEP_ART.shrub]: { x: 0.5, y: 25 / 26 },
  [KEEP_ART.reliquary]: { x: 0.5, y: 47 / 48 },
  [KEEP_ART.statue]: { x: 0.5, y: 97 / 98 },
  [KEEP_ART.table]: { x: 0.5, y: 61 / 62 },
  [KEEP_ART.tapestry]: { x: 0.5, y: 65 / 68 },
  [KEEP_ART.chandelier]: { x: 0.5, y: 0 },
  [KEEP_ART.armour]: { x: 0.5, y: 41 / 42 },
  [KEEP_ART.hearth]: { x: 0.5, y: 61 / 62 },
  [KEEP_ART.balustrade]: { x: 0, y: 15 / 16 },
  [KEEP_ART.console]: { x: 0.5, y: 31 / 32 },
  [KEEP_ART.shelf]: { x: 0.5, y: 51 / 52 },
  [KEEP_ART.pedestal]: { x: 0.5, y: 31 / 32 },
  [KEEP_ART.forge]: { x: 0.5, y: 91 / 92 },
  [KEEP_ART.brazier]: { x: 0.5, y: 35 / 36 },
  [KEEP_ART.boat]: { x: 0.5, y: 17 / 20 },
};

/** Torch art for each look (frames: out, lit), and where its flame is above the origin. */
export const TORCH_ART: Readonly<Record<'post' | 'wall', { key: string; ox: number; oy: number; flameY: number }>> = {
  post: { key: KEEP_ART.post, ox: 0.5, oy: 59 / 60, flameY: 47 },
  wall: { key: KEEP_ART.wallTorch, ox: 0.5, oy: 29 / 30, flameY: 21 },
};
