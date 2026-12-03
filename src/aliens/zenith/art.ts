import { PALETTE as P } from '../../config/palette';
import type { PixelCanvas } from '../../scenes/preload/PixelCanvas';
import { animsFor, one, sheet, type AnimDef, type AssetDef } from '../../scenes/preload/assetTypes';
import { ZENITH_TEX } from './keys';

export { ZENITH_TEX };

/**
 * An original giant: night-blue skin mapped with gold star-chart lines (dots joined like constellations), brass
 * plates on the shoulders, forearms and knees, a smooth tall dome of a head with one gold visor slit, a glass
 * window in its chest over a burning core, and a ring of light that turns round its head (ORBIT throws rings off
 * it). Nothing on it is a badge or a watch: the light is its own.
 */
export const ZENITH_COLORS = {
  skin: 0x1e2c66,
  skinLight: 0x34489a,
  skinDark: 0x111a40,
  star: 0xffd27a,
  starBright: 0xfff4c8,
  brass: 0xc8923a,
  brassLight: 0xf0c060,
  brassDark: 0x7a5420,
  glass: 0x7ac8f0,
  glassDark: 0x2a5a8a,
  core: 0xfff0b0,
  coreHot: 0xff9a3a,
  visor: 0xffe08a,
  halo: 0xffe08a,
} as const;

const C = ZENITH_COLORS;

export const ZENITH_FRAME = { w: 48, h: 64, feetY: 62 } as const;
export const ZENITH_FRAMES = {
  idle: [0, 1, 2, 3],
  run: [4, 5, 6, 7],
  jump: [8],
  fall: [9],
  fistA: [10],
  fistB: [11],
  fistC: [12],
  throw: [13],
  charge: [14, 15],
  nova: [16],
  hurt: [17],
} as const;
const FRAME_COUNT = 18;

interface Pose {
  bob: number;
  lean: number;
  near: { dx: number; lift: number };
  far: { dx: number; lift: number };
  /** The near fist relative to its shoulder. */
  hand: { x: number; y: number };
  farHand: { x: number; y: number };
  /** The chest core: 0 resting, 1 charging, 2 charged, 3 firing. */
  core: number;
  hurt: boolean;
  /** The halo's spin (which of its four bright points lead). */
  spin: number;
}

function pose(frame: number): Pose {
  const rest: Pose = { bob: 0, lean: 0, near: { dx: 0, lift: 0 }, far: { dx: 0, lift: 0 }, hand: { x: 3, y: 15 }, farHand: { x: -3, y: 15 }, core: 0, hurt: false, spin: frame % 4 };
  if (frame <= 3) return { ...rest, bob: frame === 1 || frame === 2 ? -1 : 0, hand: { x: 3, y: 15 + (frame === 2 ? 1 : 0) } };
  if (frame <= 7) {
    const k = frame - 4;
    const s = k === 0 ? 1 : k === 2 ? -1 : 0;
    return { ...rest, bob: k % 2 ? -1 : 0, lean: 2, near: { dx: 5 * s, lift: k === 1 ? 3 : 0 }, far: { dx: -5 * s, lift: k === 3 ? 3 : 0 }, hand: { x: -5 * s + 3, y: 13 }, farHand: { x: 5 * s - 3, y: 13 } };
  }
  if (frame === 8) return { ...rest, bob: -3, near: { dx: 3, lift: 6 }, far: { dx: -3, lift: 2 }, hand: { x: 6, y: -6 }, farHand: { x: -5, y: -4 } };
  if (frame === 9) return { ...rest, bob: -1, near: { dx: 2, lift: 2 }, far: { dx: 3, lift: 0 }, hand: { x: 9, y: 4 }, farHand: { x: -8, y: 4 } };
  // SUNFIST: a jab, a cross, then a lunging haymaker.
  if (frame === 10) return { ...rest, lean: 3, near: { dx: 3, lift: 0 }, hand: { x: 18, y: 2 }, farHand: { x: -2, y: 10 } };
  if (frame === 11) return { ...rest, lean: 3, far: { dx: 3, lift: 0 }, farHand: { x: 22, y: 1 }, hand: { x: -3, y: 12 } };
  if (frame === 12) return { ...rest, bob: 1, lean: 5, near: { dx: 6, lift: 0 }, far: { dx: -4, lift: 0 }, hand: { x: 20, y: -4 }, farHand: { x: -6, y: 8 } };
  // ORBIT: the arm flung up and forward off the halo.
  if (frame === 13) return { ...rest, lean: 2, hand: { x: 12, y: -14 }, farHand: { x: -5, y: 10 } };
  // NOVA: arms drawn back, the core lighting up; then the chest thrust out.
  if (frame === 14 || frame === 15) return { ...rest, bob: 1, lean: -1, near: { dx: 2, lift: 0 }, far: { dx: -3, lift: 0 }, hand: { x: -7, y: 8 }, farHand: { x: -9, y: 7 }, core: frame === 14 ? 1 : 2 };
  if (frame === 16) return { ...rest, lean: 2, near: { dx: 4, lift: 0 }, far: { dx: -5, lift: 0 }, hand: { x: -9, y: 3 }, farHand: { x: -11, y: 2 }, core: 3 };
  return { ...rest, lean: -3, hand: { x: -6, y: 8 }, farHand: { x: -9, y: 7 }, hurt: true };
}

/** A constellation: gold dots with faint lines between (the star chart on its skin). */
function stars(pc: PixelCanvas, pts: ReadonlyArray<readonly [number, number]>, ox: number, oy: number): void {
  for (let i = 1; i < pts.length; i++) pc.line(ox + pts[i - 1][0], oy + pts[i - 1][1], ox + pts[i][0], oy + pts[i][1], C.brassDark);
  for (const [x, y] of pts) pc.px(ox + x, oy + y, C.star);
  pc.px(ox + pts[0][0], oy + pts[0][1], C.starBright);
}

function drawLeg(pc: PixelCanvas, x: number, top: number, foot: { dx: number; lift: number }, near: boolean): void {
  const fx = x + foot.dx;
  const fy = 62 - foot.lift;
  const kx = Math.round((x + fx) / 2 + 1);
  const ky = Math.round((top + fy) / 2);
  pc.line(x, top, kx, ky, near ? C.skin : C.skinDark, 6).line(kx, ky, fx, fy - 3, near ? C.skin : C.skinDark, 5);
  // Brass knee plate, a broad flat foot.
  pc.rect(kx - 2, ky - 2, 5, 4, near ? C.brass : C.brassDark);
  if (near) pc.px(kx - 1, ky - 2, C.brassLight);
  pc.rect(fx - 4, fy - 3, 10, 3, near ? C.skinDark : C.skinDark);
  pc.hline(fx - 4, fx + 5, fy - 1, near ? C.brassDark : C.skinDark);
  if (near) stars(pc, [[0, 0], [-1, 5], [1, 9]], x - 1, top + 3);
}

function drawArm(pc: PixelCanvas, sx: number, sy: number, hand: { x: number; y: number }, near: boolean): void {
  const hx = sx + hand.x;
  const hy = sy + hand.y;
  const ex = Math.round((sx + hx) / 2 - (hy - sy) * 0.12);
  const ey = Math.round((sy + hy) / 2 + Math.abs(hx - sx) * 0.12 + 2);
  pc.line(sx, sy, ex, ey, near ? C.skin : C.skinDark, 5);
  // A brass gauntlet over the forearm.
  pc.line(ex, ey, hx, hy, near ? C.brass : C.brassDark, 5);
  if (near) pc.line(ex, ey - 1, Math.round((ex + hx) / 2), Math.round((ey + hy) / 2) - 1, C.brassLight);
  // The fist.
  pc.circle(hx, hy, 3.6, near ? C.skinLight : C.skin);
  pc.px(hx + 1, hy - 1, near ? C.star : C.skinLight);
}

function drawHalo(pc: PixelCanvas, x: number, y: number, spin: number, front: boolean): void {
  // A tilted ring: the back half behind the head, the front half over it. Four bright points turn round it.
  const rx = 11;
  const ry = 3;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const isFront = Math.sin(a) > 0;
    if (isFront !== front) continue;
    const px = Math.round(x + Math.cos(a) * rx);
    const py = Math.round(y + Math.sin(a) * ry);
    const bright = (i + spin * 2) % 7 === 0;
    pc.px(px, py, bright ? C.starBright : C.halo, front ? 1 : 0.7);
  }
}

function drawHead(pc: PixelCanvas, x: number, y: number, hurt: boolean, spin: number): void {
  drawHalo(pc, x, y - 6, spin, false);
  // A smooth tall dome, a gold visor slit near the front, a brass collar.
  pc.ellipse(x, y, 6, 8, C.skin);
  pc.ellipse(x - 2, y - 3, 2, 3, C.skinLight);
  pc.rect(x - 5, y + 6, 11, 3, C.brass);
  pc.hline(x - 4, x + 5, y + 6, C.brassLight);
  if (hurt) {
    pc.line(x + 1, y + 1, x + 6, y - 1, C.brassDark);
  } else {
    pc.hline(x, x + 6, y, C.visor);
    pc.px(x + 5, y, C.starBright).px(x + 6, y - 1, C.visor);
  }
  stars(pc, [[-3, -5], [-1, -6], [1, -4]], x, y);
  drawHalo(pc, x, y - 6, spin, true);
}

function drawCore(pc: PixelCanvas, x: number, y: number, level: number): void {
  pc.ellipse(x, y, 5, 5, C.glassDark);
  pc.ellipse(x, y, 4, 4, C.glass, 0.85);
  const r = level >= 3 ? 3.6 : level === 2 ? 3 : level === 1 ? 2.4 : 2;
  pc.circle(x, y, r + 0.8, C.coreHot);
  pc.circle(x, y, r, C.core);
  pc.px(x - 2, y - 3, P.white);
}

function drawGiant(pc: PixelCanvas, frame: number): void {
  const p = pose(frame);
  const lx = Math.round(p.lean / 2);
  const b = p.bob;
  drawLeg(pc, 19 + lx, 44 + b, p.far, false);
  drawArm(pc, 17 + lx, 25 + b, p.farHand, false);
  // The torso: a broad chest tapering to the waist.
  pc.ellipse(22 + lx, 33 + b, 11, 12, C.skin);
  pc.ellipse(21 + lx, 44 + b, 7, 4, C.skinDark);
  pc.ellipse(19 + lx, 30 + b, 5, 7, C.skinLight, 0.5);
  stars(pc, [[-8, -4], [-5, 2], [-7, 7], [-3, 9]], 22 + lx, 33 + b);
  stars(pc, [[5, -8], [8, -3], [7, 4]], 22 + lx, 33 + b);
  // Brass shoulder plates.
  pc.ellipse(16 + lx, 23 + b, 5, 4, C.brassDark);
  pc.ellipse(29 + lx, 23 + b, 6, 4, C.brass);
  pc.hline(25 + lx, 32 + lx, 21 + b, C.brassLight);
  drawCore(pc, 25 + lx, 31 + b, p.core);
  drawLeg(pc, 24 + lx, 44 + b, p.near, true);
  drawHead(pc, 25 + p.lean, 12 + b, p.hurt, p.spin);
  drawArm(pc, 29 + lx, 25 + b, p.hand, true);
  // ORBIT: a ring held in the flung hand.
  if (frame === 13) pc.ellipse(29 + lx + p.hand.x, 25 + b + p.hand.y - 5, 5, 2, C.halo, 0.9);
  pc.outline(P.ink);
}

/** Dial hologram: the dome head inside its ring, the visor cut out. 16x16, white for tinting. */
function drawIcon(pc: PixelCanvas): void {
  pc.ellipse(8, 9, 4, 6, P.white);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    pc.px(Math.round(8 + Math.cos(a) * 7), Math.round(5 + Math.sin(a) * 2), P.white);
  }
  pc.ctx.clearRect(pc.ox + 8, pc.oy + 9, 4, 1);
}

/** A fist with three rays off it. */
function drawTouchFist(pc: PixelCanvas): void {
  pc.rect(4, 6, 7, 6, P.white);
  pc.rect(3, 7, 1, 4, P.white);
  pc.line(12, 4, 15, 2, P.white).line(12, 9, 15, 9, P.white).line(12, 13, 15, 15, P.white);
  pc.ctx.clearRect(pc.ox + 6, pc.oy + 6, 1, 3);
  pc.ctx.clearRect(pc.ox + 8, pc.oy + 6, 1, 3);
}

/** A core with a beam out of it. */
function drawTouchNova(pc: PixelCanvas): void {
  pc.circle(5, 8, 4, P.white);
  pc.rect(9, 6, 7, 4, P.white);
  pc.ctx.clearRect(pc.ox + 4, pc.oy + 7, 2, 2);
}

/** ORBIT's thrown ring: a flat ellipse of light (16x10, drawn additive). */
function drawRing(pc: PixelCanvas): void {
  pc.ellipse(8, 5, 7.5, 4, C.coreHot, 0.5);
  pc.ellipse(8, 5, 7, 3.4, C.halo);
  pc.ellipse(8, 5, 4.5, 1.8, C.halo, 0.25);
  pc.ctx.clearRect(pc.ox + 5, pc.oy + 4, 6, 2);
  pc.px(2, 4, C.starBright).px(13, 6, C.starBright);
}

export const ZENITH_ASSETS: AssetDef[] = [
  sheet(ZENITH_TEX.sheet, ZENITH_FRAME.w, ZENITH_FRAME.h, FRAME_COUNT, drawGiant),
  one(ZENITH_TEX.icon, 16, 16, drawIcon),
  one(ZENITH_TEX.touchAttack, 16, 16, drawTouchFist),
  one(ZENITH_TEX.touchSpecial, 16, 16, drawTouchNova),
  one(ZENITH_TEX.ring, 16, 10, drawRing),
];

export const ZENITH_ANIMS: AnimDef[] = animsFor('zenith', ZENITH_TEX.sheet, ZENITH_FRAMES, { idle: 4, run: 8, charge: 10 }, ['idle', 'run', 'charge']);
