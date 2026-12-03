import { describe, expect, it } from 'vitest';
import { THE_RUN as R } from '../src/config/run';
import { CROSSING } from '../src/config/crossing';
import { buildCourse, startRide, stepRide, type RideEvent, type Ring } from '../src/scenes/level/lantern/crossing/rules';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

describe('THE RUN (Chapter 12)', () => {
  it('is a short ride: under a minute, with a wreck field, a swarm and the bay in order', () => {
    const seconds = R.length / R.speed;
    expect(seconds).toBeGreaterThan(35);
    expect(seconds).toBeLessThan(55);
    expect(R.stretches.debris).toBeLessThan(R.stretches.guns);
    expect(R.stretches.guns).toBeLessThan(R.stretches.gate);
    expect(R.stretches.gate).toBeLessThan(R.length);
    expect(R.tellMs).toBeGreaterThanOrEqual(800);
  });

  it('has exactly one gold ring, inside the swarm, never walled in by fragments', () => {
    for (let seed = 1; seed < 40; seed++) {
      const course = buildCourse(seeded(seed), R);
      const prizes = course.filter((c): c is Ring => c.kind === 'ring' && c.prize === true);
      expect(prizes).toHaveLength(1);
      const p = prizes[0];
      expect(p.z).toBeGreaterThan(R.stretches.guns);
      expect(p.z).toBeLessThan(R.stretches.gate);
      expect(Math.abs(p.x)).toBeLessThanOrEqual(R.box.x);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(R.box.y);
      for (const c of course) if (c.kind === 'rock' && Math.abs(c.z - p.z) < 30) expect(Math.hypot(c.x - p.x, c.y - p.y)).toBeGreaterThan(c.r + 0.9);
    }
  });

  it('every fragment wave leaves a gap a plain steer gets through', () => {
    for (let seed = 1; seed < 30; seed++) {
      const course = buildCourse(seeded(seed), R);
      const waves = new Map<number, Array<{ x: number; y: number; r: number }>>();
      for (const c of course) if (c.kind === 'rock') {
        const w = Math.floor((c.z - R.stretches.debris) / R.rockEvery);
        waves.set(w, [...(waves.get(w) ?? []), c]);
      }
      expect(waves.size).toBeGreaterThan(10);
      for (const rocks of waves.values()) {
        let clear = false;
        for (let x = -R.box.x; x <= R.box.x && !clear; x += 0.5)
          for (let y = -R.box.y; y <= R.box.y && !clear; y += 0.5) clear = rocks.every((r) => Math.hypot(r.x - x, r.y - y) > r.r + 0.9);
        expect(clear).toBe(true);
      }
    }
  });

  it('flying to the gold ring takes it (no heart for it), and the ride still ends', () => {
    const course = buildCourse(seeded(5), R);
    const prize = course.find((c): c is Ring => c.kind === 'ring' && c.prize === true)!;
    const s = startRide();
    const events: RideEvent[] = [];
    let took: RideEvent | null = null;
    for (let i = 0; i < 20000 && !s.done; i++) {
      // Head for the ring's corner once it's near, guarding through whatever's in the way.
      const near = prize.z - s.z < 400;
      const input = { x: near ? Math.sign(prize.x - s.x) : 0, y: near ? Math.sign(prize.y - s.y) : 0, bolt: true, guard: true };
      events.length = 0;
      stepRide(s, course, input, 16, events, R);
      for (const e of events) if (e.type === 'ring' && e.ring.prize) took = e;
    }
    expect(s.done).toBe(true);
    expect(took).not.toBeNull();
    expect(took?.type === 'ring' && took.heal).toBe(false);
    expect(prize.taken).toBe(true);
  });

  it("leaves THE CROSSING's course as it was: no gold ring there", () => {
    const course = buildCourse(seeded(3));
    expect(course.some((c) => c.kind === 'ring' && c.prize)).toBe(false);
    expect('prize' in CROSSING).toBe(false);
  });
});
