import { FORM_VISIBILITY, KEEP_SIGHT, TAKEDOWN, VISIBILITY_RULES } from '../../../config/keep';

/**
 * How the Iron Vigil's guards see (Chapter 10), as plain functions (unit
 * tested): whether Ben is in a guard's lantern cone, how fast the guard's
 * suspicion fills (distance, the form, torchlight or shadow), and whether a
 * hit is a silent takedown.
 */

export interface Eye {
  x: number;
  y: number;
  facing: 1 | -1;
  range: number;
  halfAngle: number;
  /** The cone tipped down by this much (radians): an arbalist on a wall looking into the yard. */
  tilt?: number;
}

/** Ben (or any target) at (x, y). */
export interface Seen {
  x: number;
  y: number;
}

/**
 * In the guard's sight: inside his cone (within range and the half-angle round where he faces) or right on top of
 * him (within `closeRange`, either side), and nothing solid in the way (`clear`).
 */
export function inSight(eye: Eye, t: Seen, clear: (x0: number, y0: number, x1: number, y1: number) => boolean, closeRange: number = KEEP_SIGHT.closeRange): boolean {
  const dx = t.x - eye.x;
  const dy = t.y - eye.y;
  const d = Math.hypot(dx, dy);
  if (d <= closeRange) return true;
  if (d > eye.range) return false;
  // The angle off where he faces (facing right: along +x).
  const ahead = dx * eye.facing;
  if (ahead <= 0) return false;
  if (Math.abs(Math.atan2(dy, ahead) - (eye.tilt ?? 0)) > eye.halfAngle) return false;
  return clear(eye.x, eye.y, t.x, t.y);
}

/** How fast the meter fills per ms when seen at `dist` (fills in `fillNearMs` up close, `fillFarMs` at the cone's tip). */
export function fillRate(dist: number, range: number, fillNearMs: number = KEEP_SIGHT.fillNearMs, fillFarMs: number = KEEP_SIGHT.fillFarMs): number {
  const k = Math.max(0, Math.min(1, dist / Math.max(1, range)));
  return 1 / (fillNearMs + (fillFarMs - fillNearMs) * k);
}

/** How visible a form is right now: its own number, a blur at speed (XLR8), louder rolling (Ricochet). */
export function visibilityOf(form: string, speed: number, rolling: boolean): number {
  let v = FORM_VISIBILITY[form] ?? 1;
  if (form === 'xlr8' && Math.abs(speed) >= VISIBILITY_RULES.blurSpeed) v = VISIBILITY_RULES.blur;
  if (rolling) v = Math.max(v, VISIBILITY_RULES.rolling);
  return v;
}

/** Torchlight makes him easier to see, shadow harder. */
export function lightFactor(torchlit: boolean): number {
  return torchlit ? KEEP_SIGHT.torchlit : KEEP_SIGHT.shadow;
}

/**
 * The guard's suspicion after `dtMs`: it fills while Ben is seen (and not hidden), at `rate` per ms times his
 * visibility and the light; it drains while he isn't. Clamped to 0..1.
 */
export function stepSuspicion(s: number, seen: boolean, hidden: boolean, rate: number, visibility: number, light: number, dtMs: number, drainMs: number = KEEP_SIGHT.drainMs): number {
  if (seen && !hidden) return Math.min(1, s + rate * visibility * light * dtMs);
  return Math.max(0, s - dtMs / drainMs);
}

/**
 * A silent takedown: the guard hasn't seen Ben (suspicion at most `TAKEDOWN.maxSuspicion`, not alerted) and the hit
 * came from behind him, or out of hiding (an ambush works from any side, as long as he isn't alerted).
 */
export function isTakedown(guard: { x: number; facing: 1 | -1; suspicion: number; alerted: boolean }, hitX: number, ambush: boolean): boolean {
  if (guard.alerted) return false;
  if (ambush) return true;
  if (guard.suspicion > TAKEDOWN.maxSuspicion) return false;
  return (hitX - guard.x) * guard.facing < -TAKEDOWN.behind;
}

/** A hit lands on the guard's front (his shield side): the attacker is ahead of where he faces. */
export function fromFront(guardX: number, facing: 1 | -1, hitX: number): boolean {
  return (hitX - guardX) * facing >= 0;
}

/**
 * A guard at (gx, gy) hears a noise: it's fresh (made within `hearMs` of now), newer than the last one he went to
 * check (`heardAt`), and close enough (within its range across and its vertical reach up or down).
 */
export function hearsNoise(n: { x: number; y: number; at: number; range: number; vertical: number }, gx: number, gy: number, now: number, heardAt: number, hearMs: number): boolean {
  if (n.at <= heardAt || now - n.at > hearMs || now < n.at) return false;
  return Math.abs(n.x - gx) < n.range && Math.abs(n.y - gy) < n.vertical;
}
