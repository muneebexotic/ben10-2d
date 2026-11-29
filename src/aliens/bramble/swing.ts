/**
 * Bramble's vine swing as plain maths (unit tested): a pendulum hung from a
 * grapple ring. The angle is measured from straight down (positive: to the
 * right of the ring); `omega` is its rate (rad/s). Each step the rope follows
 * where the body really is (a wall may have stopped it), gravity and the
 * player's pumping swing it, and the result is the velocity that takes the
 * hand to the next point on the arc.
 */
export interface SwingState {
  ax: number;
  ay: number;
  length: number;
  theta: number;
  omega: number;
  /** When it caught (game ms). */
  since: number;
}

export interface SwingTuning {
  gravity: number;
  pump: number;
  maxSpeed: number;
  maxLength: number;
  minLength: number;
  climb: number;
}

/** Catches the ring at (ax, ay) from a hand at (hx, hy) moving at (vx, vy): the swing keeps the speed along the arc. */
export function swingFrom(ax: number, ay: number, hx: number, hy: number, vx: number, vy: number, now: number, tuning?: SwingTuning): SwingState {
  const dx = hx - ax;
  const dy = hy - ay;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const length = tuning ? Math.min(tuning.maxLength, Math.max(tuning.minLength, dist)) : dist;
  const theta = Math.atan2(dx, dy);
  // Speed along the arc's tangent (cos, -sin).
  const vt = vx * Math.cos(theta) - vy * Math.sin(theta);
  return { ax, ay, length, theta, omega: vt / length, since: now };
}

/**
 * One step: `at` is where the hand is now (and whether a wall stopped the swing), `pump` -1/0/1 (left/right),
 * `climb` -1 (up, shorter rope) / 0 / 1 (down). Returns the velocity for the body this step.
 */
export function stepSwing(s: SwingState, at: { x: number; y: number; blocked: boolean }, pump: number, climb: number, dtMs: number, t: SwingTuning): { vx: number; vy: number } {
  const dt = Math.max(0.001, dtMs / 1000);
  s.theta = Math.atan2(at.x - s.ax, at.y - s.ay);
  if (at.blocked) s.omega *= -0.25;
  s.length = Math.min(t.maxLength, Math.max(t.minLength, s.length + climb * t.climb * dt));
  // Pumping only adds speed in the direction he leans (a swing you push at the right time).
  const alpha = (-t.gravity * Math.sin(s.theta) + pump * t.pump * Math.cos(s.theta)) / s.length;
  s.omega += alpha * dt;
  const maxOmega = t.maxSpeed / s.length;
  s.omega = Math.max(-maxOmega, Math.min(maxOmega, s.omega)) * Math.pow(0.985, dtMs / 16.7);
  s.theta += s.omega * dt;
  // Never over the top of the ring.
  const lim = Math.PI * 0.62;
  if (s.theta > lim) {
    s.theta = lim;
    s.omega = Math.min(0, s.omega);
  } else if (s.theta < -lim) {
    s.theta = -lim;
    s.omega = Math.max(0, s.omega);
  }
  const tx = s.ax + Math.sin(s.theta) * s.length;
  const ty = s.ay + Math.cos(s.theta) * s.length;
  const cap = 720;
  return {
    vx: Math.max(-cap, Math.min(cap, (tx - at.x) / dt)),
    vy: Math.max(-cap, Math.min(cap, (ty - at.y) / dt)),
  };
}
