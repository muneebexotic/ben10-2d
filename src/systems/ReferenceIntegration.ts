import type Phaser from 'phaser';
import { REFERENCE_FRAME_MS } from './Pacing';

const REFERENCE_DT = REFERENCE_FRAME_MS / 1000;

/**
 * Arcade physics updates velocity, then moves the body by the new velocity
 * (semi-implicit Euler) over the real frame length. Under gravity that path
 * depends on the frame length: a jump peaks higher on a 120 Hz screen and
 * lower at 30 fps than at the 60 Hz everything was tuned at.
 *
 * Under constant acceleration the 60 Hz stepped path is exactly a parabola
 * (as if launched half a 60 Hz frame of acceleration later), so any frame
 * length can follow it: move by the new velocity plus half the velocity
 * change times (60 Hz frame - this frame). At 60 Hz the extra term is zero,
 * so nothing changes there; elsewhere jumps, knockbacks and thrown things
 * land where they would at 60 Hz.
 */
export function referenceOffset(velocityBefore: number, velocityAfter: number, dtSec: number): number {
  return 0.5 * (velocityAfter - velocityBefore) * (REFERENCE_DT - dtSec);
}

const installed = new WeakSet<Phaser.Physics.Arcade.World>();

/** Wraps the world's per-body velocity update to add the 60 Hz-matching offset before the body moves. */
export function installReferenceIntegration(world: Phaser.Physics.Arcade.World): void {
  if (installed.has(world)) return;
  installed.add(world);
  const updateMotion = world.updateMotion.bind(world);
  world.updateMotion = (body: Phaser.Physics.Arcade.Body, delta: number) => {
    const vx = body.velocity.x;
    const vy = body.velocity.y;
    updateMotion(body, delta);
    if (body.directControl) return;
    body.position.x += referenceOffset(vx, body.velocity.x, delta);
    const cap = (body as FallCapped).fallCap;
    // Falling at its cap: a steady speed (no acceleration to correct for this step).
    if (cap !== undefined && body.velocity.y >= cap - 1e-6) body.velocity.y = cap;
    else body.position.y += referenceOffset(vy, body.velocity.y, delta);
  };
}

/**
 * A falling speed cap (a form's max fall: Ghostfreak's slow sink, the glides) was tuned at 60 Hz, where the
 * Player caps the speed before the physics step and the step then adds a frame of gravity: the body really falls
 * at the cap plus one 60 Hz frame of gravity. Capped that way at another frame length it fell at another speed
 * (8-11% faster at 30 fps, a little slower at 120 Hz), so glides and sinks carried different distances.
 * `fallCap` is the speed a 60 Hz frame falls at; the step holds a body there (`fallCap` on the body), and
 * `fallCapBefore` is the cap before the step that lands on it after this frame's gravity. 60 Hz is unchanged.
 */
export function fallCap(maxFall: number, gravity: number): number {
  return maxFall + gravity * REFERENCE_DT;
}

export function fallCapBefore(maxFall: number, gravity: number, dtMs: number): number {
  return fallCap(maxFall, gravity) - gravity * (dtMs / 1000);
}

/** A body the step holds at a falling speed (the player: see `fallCap`). */
export type FallCapped = Phaser.Physics.Arcade.Body & { fallCap?: number };
