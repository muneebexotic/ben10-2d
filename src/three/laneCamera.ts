import { TILE } from '../config/constants';

/**
 * The 3D world's camera for a lane chapter (Chapters 11-12). Gameplay stays on
 * the lane: the plane z = 0 in the world, drawn by Phaser exactly as in the 2D
 * chapters. The 3D camera always frames that plane's visible rectangle exactly
 * (an off-axis frustum whose image plane is parallel to the lane), so wherever
 * the eye sits (pulled back, lifted, off to one side) the lane lines up with
 * Phaser's camera to the pixel and only the world around it moves.
 *
 * World units are tiles: x = game px / TILE, y = -game px / TILE (up is +y),
 * z toward the viewer.
 */

/** Phaser's camera view on the lane, in game pixels (its `worldView`). */
export interface LaneRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Where the eye sits, in tiles from the middle of the view on the lane. */
export interface LaneEye {
  /** Distance in front of the lane (> 0). Smaller is stronger perspective. */
  dist: number;
  /** Height above the view's middle: shows the tops of floors and platforms. */
  lift: number;
  /** Sideways from the view's middle: the world turns as if the camera swung round. */
  side: number;
}

export interface LaneFrustum {
  eyeX: number;
  eyeY: number;
  eyeZ: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  near: number;
  far: number;
}

export function laneX(px: number): number {
  return px / TILE;
}

export function laneY(py: number): number {
  return -py / TILE;
}

/** The eye and the near-plane frustum that frame `view` on the lane exactly (written into `out`: no allocation). */
export function laneFrustum(view: LaneRect, eye: LaneEye, near: number, far: number, out: LaneFrustum): LaneFrustum {
  const x0 = laneX(view.x);
  const x1 = laneX(view.x + view.width);
  const yTop = laneY(view.y);
  const yBot = laneY(view.y + view.height);
  const dist = Math.max(near * 2, eye.dist);
  out.eyeX = (x0 + x1) / 2 + eye.side;
  out.eyeY = (yTop + yBot) / 2 + eye.lift;
  out.eyeZ = dist;
  const k = near / dist;
  out.left = (x0 - out.eyeX) * k;
  out.right = (x1 - out.eyeX) * k;
  out.top = (yTop - out.eyeY) * k;
  out.bottom = (yBot - out.eyeY) * k;
  out.near = near;
  out.far = far;
  return out;
}

/** A fresh frustum to reuse every frame. */
export function emptyFrustum(): LaneFrustum {
  return { eyeX: 0, eyeY: 0, eyeZ: 1, left: -1, right: 1, top: 1, bottom: -1, near: 0.1, far: 100 };
}
