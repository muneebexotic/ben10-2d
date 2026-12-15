import { DRONE_SHARED, LASER } from '../../config/enemies';
import { PALETTE } from '../../config/palette';
import type { Drone, DroneWorld } from './Drone';

/** Steering and shooting helpers shared by every drone brain. */
export const rand = (range: readonly [number, number]) => range[0] + Math.random() * (range[1] - range[0]);

/** Ratio of a buzz's second wave to its first: never lines up with it, so the wobble never settles into a pattern. */
const BUZZ_RATIO = 1.618;

/**
 * A quick, irregular wobble in [-1, 1] at about `hz`, offset by `seed` so no two enemies move as one: where on its
 * sway an enemy is at `nowMs`.
 */
export function buzz(nowMs: number, seed: number, hz: number): number {
  const t = (nowMs / 1000) * hz * Math.PI * 2;
  return 0.62 * Math.sin(t + seed) + 0.38 * Math.sin(t * BUZZ_RATIO + seed * 2.7);
}

/**
 * The speed (px/s) that carries an enemy along a `px`-wide `buzz` this frame: from where the sway was a frame ago to
 * where it is now. Frame by frame the steps add up to the same sway at any refresh rate. A random kick to its speed
 * every frame doesn't: steered, the enemy shook less on a faster screen, and with nothing pulling it back it drifted
 * further.
 */
export function buzzSpeed(nowMs: number, dtMs: number, seed: number, hz: number, px: number): number {
  if (dtMs <= 0) return 0;
  return (px * (buzz(nowMs, seed, hz) - buzz(nowMs - dtMs, seed, hz)) * 1000) / dtMs;
}

export function steer(d: Drone, tx: number, ty: number, speed: number, gain = 2.2): void {
  // Boss adds (homeX < 0) roam the arena; level drones stay near home so they never pile up behind Ben.
  if (d.homeX >= 0) tx = Math.max(d.homeX - DRONE_SHARED.leash, Math.min(d.homeX + DRONE_SHARED.leash, tx));
  const dx = tx - d.x;
  const dy = ty - d.y;
  d.vx = Math.max(-speed, Math.min(speed, dx * gain));
  d.vy = Math.max(-speed, Math.min(speed, dy * gain));
}

export function aimAt(d: Drone, w: DroneWorld): number {
  return Math.atan2(w.player.centerY - d.y, w.player.x - d.x);
}

export function canShoot(d: Drone, w: DroneWorld, range: number): boolean {
  return w.aggressive && !w.player.dead && !w.player.cloaked && w.onScreen(d.x, d.y, 10) && Math.abs(w.player.x - d.x) < range;
}

export function fireLaser(d: Drone, w: DroneWorld, angle: number, speed: number, damage: number): void {
  const ox = d.x + Math.cos(angle) * 8;
  const oy = d.y + Math.sin(angle) * 8;
  w.projectiles.spawn('laser', 'enemy', ox, oy, Math.cos(angle) * speed, Math.sin(angle) * speed, damage, LASER.lifetimeMs, LASER.radius);
  w.fx.burst('red', ox, oy, 4);
  w.lighting.flash(ox, oy, 40, PALETTE.enemy, 120);
}

/** Nothing solid between two points (sampled every 6 px): cover breaks a lock. */
export function lineOfSight(w: DroneWorld, x0: number, y0: number, x1: number, y1: number): boolean {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.ceil(len / 6);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (w.isSolid(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
  }
  return true;
}
