import { PALETTE as P } from '../../config/palette';
import type { PixelCanvas } from '../../scenes/preload/PixelCanvas';
import { animsFor, one, sheet, type AnimDef, type AssetDef } from '../../scenes/preload/assetTypes';
import { BRAMBLE_TEX } from './keys';

export { BRAMBLE_TEX };

/**
 * An original alien: a stocky body of braided bark with moss on the
 * shoulders, a head plated like a pinecone with two amber eyes, long thorny
 * vine arms ending in three leafy fingers, root-toed feet, and clusters of
 * violet berries on his back (the seed bombs).
 */
export const BRAMBLE_COLORS = {
  bark: 0x7a5236,
  barkLight: 0xa8784e,
  barkDark: 0x4a2e1e,
  moss: 0x4a8a32,
  mossLight: 0x8ae86a,
  mossDark: 0x2a5a1e,
  vine: 0x3a7a2a,
  vineDark: 0x1e4a16,
  thorn: 0xe8dcb0,
  cone: 0x8a5a2e,
  coneLight: 0xc88a4a,
  coneDark: 0x5a3418,
  eye: 0xffc83a,
  pupil: 0x2a1a10,
  berry: 0x8a4ad8,
  berryLight: 0xd8a8ff,
  berryDark: 0x4a2288,
} as const;

const C = BRAMBLE_COLORS;

export const BRAMBLE_FRAME = { w: 40, h: 36, feetY: 34 } as const;
export const BRAMBLE_FRAMES = {
  idle: [0, 1, 2, 3],
  run: [4, 5, 6, 7],
  jump: [8],
  fall: [9],
  lashA: [10],
  lashB: [11],
  snag: [12, 13],
  throw: [14],
  swing: [15],
  root: [16, 17],
  hurt: [18],
} as const;
const FRAME_COUNT = 19;

interface Pose {
  bob: number;
  lean: number;
  near: { dx: number; lift: number };
  far: { dx: number; lift: number };
  /** The near arm's hand relative to the shoulder (a long vine arm). */
  hand: { x: number; y: number };
  /** The far arm's hand. */
  farHand: { x: number; y: number };
  hurt: boolean;
}

function pose(frame: number): Pose {
  const rest: Pose = { bob: 0, lean: 0, near: { dx: 0, lift: 0 }, far: { dx: 0, lift: 0 }, hand: { x: 3, y: 9 }, farHand: { x: -2, y: 9 }, hurt: false };
  if (frame <= 3) return { ...rest, bob: frame === 1 || frame === 2 ? -1 : 0, hand: { x: 3, y: 9 + (frame === 2 ? 1 : 0) } };
  if (frame <= 7) {
    const k = frame - 4;
    const s = k === 0 ? 1 : k === 2 ? -1 : 0;
    return { ...rest, bob: k % 2 ? -1 : 0, lean: 1, near: { dx: 3 * s, lift: k === 1 ? 2 : 0 }, far: { dx: -3 * s, lift: k === 3 ? 2 : 0 }, hand: { x: -3 * s + 2, y: 8 }, farHand: { x: 3 * s - 2, y: 8 } };
  }
  if (frame === 8) return { ...rest, bob: -2, near: { dx: 2, lift: 3 }, far: { dx: -2, lift: 1 }, hand: { x: 4, y: -4 }, farHand: { x: -3, y: -3 } };
  if (frame === 9) return { ...rest, bob: -1, near: { dx: 1, lift: 1 }, far: { dx: 2, lift: 0 }, hand: { x: 6, y: 2 }, farHand: { x: -5, y: 2 } };
  if (frame === 10) return { ...rest, lean: 2, near: { dx: 2, lift: 0 }, hand: { x: 14, y: 0 } };
  if (frame === 11) return { ...rest, lean: 2, far: { dx: 2, lift: 0 }, farHand: { x: 13, y: 1 }, hand: { x: -2, y: 7 } };
  if (frame === 12) return { ...rest, lean: -1, hand: { x: -4, y: -8 } };
  if (frame === 13) return { ...rest, lean: 3, near: { dx: 3, lift: 0 }, hand: { x: 15, y: 2 } };
  if (frame === 14) return { ...rest, lean: 1, hand: { x: 4, y: -9 } };
  if (frame === 15) return { ...rest, bob: -1, near: { dx: 3, lift: 3 }, far: { dx: -2, lift: 2 }, hand: { x: 2, y: -12 }, farHand: { x: -3, y: 4 } };
  if (frame === 16 || frame === 17) return rest;
  return { ...rest, lean: -2, hand: { x: -3, y: 4 }, farHand: { x: -6, y: 4 }, hurt: true };
}

function drawLeg(pc: PixelCanvas, x: number, top: number, foot: { dx: number; lift: number }, near: boolean): void {
  const fx = x + foot.dx;
  const fy = 34 - foot.lift;
  pc.line(x, top, fx, fy - 2, near ? C.bark : C.barkDark, 3);
  // Root toes splayed on the ground.
  pc.line(fx - 3, fy - 1, fx + 3, fy - 1, near ? C.barkDark : C.coneDark, 2);
  if (near) pc.px(fx + 4, fy - 1, C.barkDark).px(fx - 4, fy, C.barkDark);
}

function drawArm(pc: PixelCanvas, sx: number, sy: number, hand: { x: number; y: number }, near: boolean): void {
  const hx = sx + hand.x;
  const hy = sy + hand.y;
  const mx = Math.round((sx + hx) / 2 + (hy - sy) * 0.15);
  const my = Math.round((sy + hy) / 2 - (hx - sx) * 0.15);
  pc.line(sx, sy, mx, my, near ? C.vine : C.vineDark, 2).line(mx, my, hx, hy, near ? C.vine : C.vineDark, 2);
  // Thorns along the vine.
  if (near) pc.px(mx, my - 1, C.thorn).px(Math.round((mx + hx) / 2), Math.round((my + hy) / 2) - 1, C.thorn);
  // Three leafy fingers.
  pc.px(hx + 1, hy, C.mossLight).px(hx, hy + 1, C.moss).px(hx - 1, hy, C.moss);
}

function drawHead(pc: PixelCanvas, x: number, y: number, hurt: boolean): void {
  // A pinecone: overlapping scale rows, darker toward the crown.
  pc.ellipse(x, y, 5, 6, C.cone);
  for (const [dy, c] of [[-4, C.coneDark], [-1, C.cone], [2, C.coneLight]] as const) {
    for (let dx = -4; dx <= 4; dx += 2) pc.px(x + dx + (dy % 2 === 0 ? 1 : 0), y + dy, c);
  }
  pc.px(x, y - 7, C.mossLight).px(x - 1, y - 7, C.moss);
  // Two amber eyes under a bark brow.
  pc.line(x - 1, y - 2, x + 5, y - 2, C.barkDark);
  if (hurt) {
    pc.line(x + 1, y, x + 2, y - 1, C.pupil).line(x + 3, y, x + 4, y - 1, C.pupil);
  } else {
    pc.rect(x + 1, y - 1, 2, 2, C.eye).rect(x + 4, y - 1, 1, 2, C.eye);
    pc.px(x + 2, y, C.pupil).px(x + 4, y, C.pupil);
  }
}

function drawStanding(pc: PixelCanvas, frame: number): void {
  const p = pose(frame);
  const lx = Math.round(p.lean / 2);
  drawLeg(pc, 15 + lx, 25 + p.bob, p.far, false);
  drawArm(pc, 16 + lx, 15 + p.bob, p.farHand, false);
  // The berries on his back.
  for (const [dx, dy] of [[-6, -1], [-8, 2], [-5, 3], [-7, 6]] as const) {
    pc.circle(16 + lx + dx, 16 + p.bob + dy, 1.6, C.berry);
    pc.px(16 + lx + dx - 1, 16 + p.bob + dy - 1, C.berryLight);
  }
  // The trunk: braided bark, moss on the shoulders.
  pc.ellipse(18 + lx, 20 + p.bob, 7, 8, C.bark);
  for (let i = 0; i < 4; i++) pc.line(13 + lx + i * 3, 14 + p.bob, 15 + lx + i * 3, 27 + p.bob, i % 2 ? C.barkDark : C.barkLight);
  pc.ellipse(19 + lx, 13 + p.bob, 7, 3, C.moss);
  pc.px(16 + lx, 12 + p.bob, C.mossLight).px(21 + lx, 12 + p.bob, C.mossLight);
  // The Omnitrix on his chest, in a knot of bark.
  pc.rect(21 + lx, 19 + p.bob, 3, 3, P.omnitrixDark);
  pc.px(22 + lx, 20 + p.bob, P.omnitrix);
  drawLeg(pc, 20 + lx, 25 + p.bob, p.near, true);
  drawHead(pc, 22 + p.lean, 8 + p.bob, p.hurt);
  drawArm(pc, 21 + lx, 15 + p.bob, p.hand, true);
}

/** Rooted: a round shrub, a few berries, his eyes just showing (frame 17 blinks). */
function drawShrub(pc: PixelCanvas, frame: number): void {
  pc.ellipse(20, 26, 13, 9, C.mossDark);
  pc.ellipse(19, 24, 12, 8, C.moss);
  for (const [x, y] of [[12, 22], [17, 19], [24, 20], [27, 25], [14, 27], [21, 28]] as const) pc.circle(x, y, 2, C.mossLight, 0.8);
  for (const [x, y] of [[15, 24], [25, 23], [20, 27]] as const) pc.circle(x, y, 1.4, C.berry).px(x - 1, y - 1, C.berryLight);
  if (frame === 16) pc.px(19, 22, C.eye).px(22, 22, C.eye);
  pc.line(10, 33, 30, 33, C.barkDark, 2);
}

function drawBramble(pc: PixelCanvas, frame: number): void {
  if (frame === 16 || frame === 17) drawShrub(pc, frame);
  else drawStanding(pc, frame);
  pc.outline(P.ink);
}

/** Seen from behind on the ore cart (0 idle, 1 lashing ahead, 2 ducked): the berried back, vine arms on the rim. 30x26. */
function drawBack(pc: PixelCanvas, frame: number): void {
  const y = frame === 2 ? 4 : frame === 1 ? -2 : 0;
  pc.ellipse(15, 16 + y, 10, 9, C.bark);
  for (let i = 0; i < 4; i++) pc.line(9 + i * 4, 8 + y, 10 + i * 4, 24 + y, i % 2 ? C.barkDark : C.barkLight);
  pc.ellipse(15, 8 + y, 9, 3, C.moss);
  for (const [x, yy] of [[10, 14], [14, 17], [19, 13], [21, 18], [12, 20]] as const) pc.circle(x, yy + y, 1.6, C.berry);
  if (frame !== 2) pc.ellipse(15, 3 + y, 5, 4, C.cone);
  if (frame === 1) pc.line(22, 12 + y, 29, 4 + y, C.vine, 2).px(29, 3 + y, C.mossLight);
  else pc.line(5, 14 + y, 2, 21 + y, C.vine, 2).line(25, 14 + y, 28, 21 + y, C.vine, 2);
  pc.outline(P.ink);
}

/** Dial hologram: the pinecone head with two eye holes, a vine curling off it. 16x16, white for tinting. */
function drawIcon(pc: PixelCanvas): void {
  pc.ellipse(8, 8, 5, 6, P.white);
  pc.line(2, 13, 0, 9, P.white).line(0, 9, 2, 5, P.white);
  pc.px(8, 1, P.white).px(9, 1, P.white);
  const ctx = pc.ctx;
  ctx.clearRect(pc.ox + 8, pc.oy + 7, 2, 2);
  ctx.clearRect(pc.ox + 11, pc.oy + 7, 1, 2);
  ctx.clearRect(pc.ox + 5, pc.oy + 11, 6, 1);
}

/** A whip cracking. */
function drawTouchLash(pc: PixelCanvas): void {
  pc.line(2, 13, 6, 6, P.white, 2).line(6, 6, 11, 4, P.white).line(11, 4, 14, 7, P.white);
  pc.px(9, 3, P.white).px(13, 3, P.white).px(15, 8, P.white);
}

/** A berry with a burst of thorns. */
function drawTouchSeed(pc: PixelCanvas): void {
  pc.circle(8, 9, 4, P.white);
  for (const [x0, y0, x1, y1] of [[8, 4, 8, 1], [3, 6, 1, 4], [13, 6, 15, 4], [3, 12, 1, 14], [13, 12, 15, 14]] as const) pc.line(x0, y0, x1, y1, P.white);
  pc.ctx.clearRect(pc.ox + 6, pc.oy + 7, 2, 2);
}

/** The seed bomb: a violet berry with a leaf (8x8). */
function drawSeed(pc: PixelCanvas): void {
  pc.circle(4, 4.5, 3, C.berry);
  pc.px(3, 3, C.berryLight).px(4, 3, C.berryLight);
  pc.line(4, 1, 6, 0, C.mossLight);
  pc.outline(P.ink);
}

export const BRAMBLE_ASSETS: AssetDef[] = [
  sheet(BRAMBLE_TEX.back, 30, 26, 3, drawBack),
  sheet(BRAMBLE_TEX.sheet, BRAMBLE_FRAME.w, BRAMBLE_FRAME.h, FRAME_COUNT, drawBramble),
  one(BRAMBLE_TEX.icon, 16, 16, drawIcon),
  one(BRAMBLE_TEX.touchAttack, 16, 16, drawTouchLash),
  one(BRAMBLE_TEX.touchSpecial, 16, 16, drawTouchSeed),
  one(BRAMBLE_TEX.seed, 8, 8, drawSeed),
];

export const BRAMBLE_ANIMS: AnimDef[] = animsFor('bramble', BRAMBLE_TEX.sheet, BRAMBLE_FRAMES, { idle: 5, run: 10, snag: 8, root: 2 }, ['idle', 'run', 'root']);
