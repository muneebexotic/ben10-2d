import { CROSSING } from '../../../../config/crossing';
import type { Rng } from '../../../../systems/Rng';

/**
 * A ride's numbers (THE CROSSING's by default; Chapter 12's RUN brings its own): speed and length, where the
 * stretches start (debris, then guns, then the end), the steering box, rocks, rings, wardens and their tells, the
 * bolt and the guard. `prize`: one ring somewhere hard that pays something when flown through (THE RUN's card).
 */
export interface RideRules {
  speed: number;
  length: number;
  stretches: { debris: number; guns: number; gate: number };
  box: { x: number; y: number };
  steer: number;
  steerEase: number;
  rockEvery: number;
  rockGap: number;
  rockRadius: readonly [number, number];
  ringEvery: number;
  ringRadius: number;
  wardenEvery: number;
  tellMs: number;
  shotRadius: number;
  wardenHp: number;
  bolt: { reach: number; width: number; everyMs: number };
  guard: { ms: number; everyMs: number };
  hurtMs: number;
  /** Hearts a hit costs. */
  damage: number;
  ringsPerHeal: number;
  prize?: { z: number; x: number; y: number };
}

/** Something on the course (z: distance from the start, units). */
export interface Rock {
  kind: 'rock';
  x: number;
  y: number;
  z: number;
  r: number;
  alive: boolean;
}
export interface Ring {
  kind: 'ring';
  x: number;
  y: number;
  z: number;
  taken: boolean;
  /** The ride's prize ring (THE RUN's card): one per course, somewhere hard. */
  prize?: boolean;
}
export interface Warden {
  kind: 'warden';
  x: number;
  y: number;
  z: number;
  hp: number;
  fired: boolean;
}
export type CourseThing = Rock | Ring | Warden;

/** A warden's shot: where it lands on the skiff's plane, and when (ride ms). */
export interface Shot {
  x: number;
  y: number;
  at: number;
  from: Warden;
  done: boolean;
}

/**
 * The course, made once from a seed: rock waves through the debris (each one
 * leaves a gap at least `rockGap` wide, so a plain steer always gets through),
 * rings along the way, wardens over the Lantern's guns.
 */
export function buildCourse(rng: Rng, C: RideRules = CROSSING): CourseThing[] {
  const out: CourseThing[] = [];
  const S = C.stretches;
  const B = C.box;
  for (let z = S.debris; z < S.guns + 200; z += C.rockEvery) {
    // A clear gap somewhere in the box; rocks everywhere else across a row.
    const gapX = (rng() * 2 - 1) * (B.x - C.rockGap / 2);
    const gapY = (rng() * 2 - 1) * (B.y - C.rockGap / 2);
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const r = C.rockRadius[0] + rng() * (C.rockRadius[1] - C.rockRadius[0]);
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 12; tries++) {
        x = (rng() * 2 - 1) * B.x;
        y = (rng() * 2 - 1) * B.y;
        if (Math.hypot(x - gapX, y - gapY) > C.rockGap / 2 + r) break;
      }
      if (Math.hypot(x - gapX, y - gapY) <= C.rockGap / 2 + r) continue;
      out.push({ kind: 'rock', x, y, z: z + rng() * 10, r, alive: true });
    }
  }
  for (let z = 160; z < S.gate; z += C.ringEvery) out.push({ kind: 'ring', x: (rng() * 2 - 1) * B.x * 0.8, y: (rng() * 2 - 1) * B.y * 0.8, z, taken: false });
  for (let z = S.guns; z < S.gate; z += C.wardenEvery) out.push({ kind: 'warden', x: (rng() * 2 - 1) * B.x, y: B.y * (0.4 + rng() * 0.6), z: z + 60, hp: C.wardenHp, fired: false });
  if (C.prize) {
    const P = C.prize;
    // Its own spot: clear the rocks round it so it's hard to line up, never walled in.
    for (const c of out) if (c.kind === 'rock' && Math.abs(c.z - P.z) < 30 && Math.hypot(c.x - P.x * B.x, c.y - P.y * B.y) < C.rockGap / 2 + c.r) c.alive = false;
    out.push({ kind: 'ring', x: P.x * B.x, y: P.y * B.y, z: P.z, taken: false, prize: true });
  }
  return out.filter((c) => c.kind !== 'rock' || c.alive).sort((a, b) => a.z - b.z);
}

export interface RideState {
  /** Ride time (ms) and distance (units). */
  t: number;
  z: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hurtUntil: number;
  guardUntil: number;
  guardReadyAt: number;
  boltReadyAt: number;
  rings: number;
  hits: number;
  kills: number;
  shots: Shot[];
  done: boolean;
}

export function startRide(): RideState {
  return { t: 0, z: 0, x: 0, y: 0, vx: 0, vy: 0, hurtUntil: 0, guardUntil: 0, guardReadyAt: 0, boltReadyAt: 0, rings: 0, hits: 0, kills: 0, shots: [], done: false };
}

export interface RideInput {
  /** The stick (-1..1 each way). */
  x: number;
  y: number;
  bolt: boolean;
  guard: boolean;
}

export type RideEvent =
  | { type: 'hit'; x: number; y: number }
  | { type: 'ring'; ring: Ring; heal: boolean }
  | { type: 'smash'; thing: Rock | Warden }
  | { type: 'bolt'; x: number; y: number }
  | { type: 'guard' }
  | { type: 'fire'; shot: Shot }
  | { type: 'miss'; shot: Shot }
  | { type: 'done' };

/** One step of the ride: steering, the course passing, hits, rings, bolts, shots. Pure (tests drive it). */
export function stepRide(s: RideState, course: CourseThing[], input: RideInput, dtMs: number, out: RideEvent[], C: RideRules = CROSSING): void {
  if (s.done) return;
  const dt = dtMs / 1000;
  const prevZ = s.z;
  s.t += dtMs;
  s.z += C.speed * dt;
  const k = 1 - Math.exp(-C.steerEase * dt);
  s.vx += (input.x * C.steer - s.vx) * k;
  s.vy += (input.y * C.steer - s.vy) * k;
  s.x = Math.max(-C.box.x, Math.min(C.box.x, s.x + s.vx * dt));
  s.y = Math.max(-C.box.y, Math.min(C.box.y, s.y + s.vy * dt));
  const guarded = s.t < s.guardUntil;
  if (input.guard && s.t >= s.guardReadyAt) {
    s.guardUntil = s.t + C.guard.ms;
    s.guardReadyAt = s.t + C.guard.everyMs;
    out.push({ type: 'guard' });
  }
  if (input.bolt && s.t >= s.boltReadyAt) {
    s.boltReadyAt = s.t + C.bolt.everyMs;
    out.push({ type: 'bolt', x: s.x, y: s.y });
    // The bolt flies straight ahead: the nearest rock or warden in its line within reach takes it.
    let best: Rock | Warden | null = null;
    for (const c of course) {
      if (c.z < s.z || c.z > s.z + C.bolt.reach) continue;
      if (c.kind === 'ring') continue;
      if (c.kind === 'rock' ? !c.alive : c.hp <= 0) continue;
      const reach = c.kind === 'rock' ? c.r + C.bolt.width / 2 : C.bolt.width;
      if (Math.hypot(c.x - s.x, c.y - s.y) > reach) continue;
      if (!best || c.z < best.z) best = c;
    }
    if (best) {
      if (best.kind === 'rock') best.alive = false;
      else best.hp--;
      if (best.kind === 'rock' || best.hp <= 0) {
        s.kills++;
        out.push({ type: 'smash', thing: best });
      }
    }
  }
  for (const c of course) {
    if (c.z > s.z + 200) break;
    // Wardens fire as they come in range: a red ring where the skiff is now, the shot landing a tell later.
    if (c.kind === 'warden' && c.hp > 0 && !c.fired && c.z - s.z < C.speed * (C.tellMs / 1000) + 30) {
      c.fired = true;
      const shot: Shot = { x: s.x, y: s.y, at: s.t + C.tellMs, from: c, done: false };
      s.shots.push(shot);
      out.push({ type: 'fire', shot });
    }
    // Things the skiff passes this step.
    if (c.z <= prevZ || c.z > s.z) continue;
    if (c.kind === 'ring') {
      if (!c.taken && Math.hypot(c.x - s.x, c.y - s.y) < C.ringRadius) {
        c.taken = true;
        s.rings++;
        out.push({ type: 'ring', ring: c, heal: !c.prize && s.rings % C.ringsPerHeal === 0 });
      }
    } else if (c.kind === 'rock' && c.alive && Math.hypot(c.x - s.x, c.y - s.y) < c.r + 0.9) {
      if (guarded) {
        c.alive = false;
        s.kills++;
        out.push({ type: 'smash', thing: c });
      } else hurt(s, out, C);
    }
  }
  for (const shot of s.shots) {
    if (shot.done || s.t < shot.at) continue;
    shot.done = true;
    if (!guarded && Math.hypot(shot.x - s.x, shot.y - s.y) < C.shotRadius) hurt(s, out, C);
    else out.push({ type: 'miss', shot });
  }
  if (s.shots.length > 16) s.shots = s.shots.filter((x) => !x.done);
  if (s.z >= C.length) {
    s.done = true;
    out.push({ type: 'done' });
  }
}

function hurt(s: RideState, out: RideEvent[], C: RideRules): void {
  if (s.t < s.hurtUntil) return;
  s.hurtUntil = s.t + C.hurtMs;
  s.hits++;
  out.push({ type: 'hit', x: s.x, y: s.y });
}
