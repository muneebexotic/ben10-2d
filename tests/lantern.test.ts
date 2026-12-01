import { describe, expect, it } from 'vitest';
import { rollForm, rollSpin } from '../src/scenes/level/lantern/heart/roll';
import { formatCountdown, stretchAt } from '../src/scenes/level/lantern/countdown';
import { CH11_STORY } from '../src/config/lantern';

describe("Chapter 11's watch", () => {
  it('rolls a different form every pulse, from the forms Ben can be', () => {
    const forms = ['heatblast', 'fourarms', 'xlr8', 'bramble'];
    let current: string | null = 'heatblast';
    let seed = 1;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const next = rollForm(forms, current, rng);
      expect(next).not.toBe(current);
      expect(forms).toContain(next);
      seen.add(next!);
      current = next;
    }
    expect(seen.size).toBe(forms.length);
    expect(rollForm(['xlr8'], 'xlr8', rng)).toBe('xlr8');
    expect(rollForm([], null, rng)).toBeNull();
  });

  it('the dial hologram ticks through the forms and lands on the pick', () => {
    const forms = ['a', 'b', 'c', 'd', 'e'];
    for (const pick of forms) {
      const spin = rollSpin(forms, pick, 12);
      expect(spin).toHaveLength(13);
      expect(spin.at(-1)).toBe(pick);
      for (let i = 1; i < spin.length; i++) expect(forms.indexOf(spin[i])).toBe((forms.indexOf(spin[i - 1]) + 1) % forms.length);
    }
  });

  it('reads the countdown as hours, minutes and seconds, and never lets it reach zero in play', () => {
    expect(formatCountdown(31 * 3600)).toBe('31:00:00');
    expect(formatCountdown(9 * 60 + 59)).toBe('00:09:59');
    expect(CH11_STORY.countdownFloor).toBeGreaterThan(0);
    expect(stretchAt(CH11_STORY.pulseEvery, 0).ms).toBeGreaterThan(stretchAt(CH11_STORY.pulseEvery, 260).ms);
  });
});

import { buildCourse, startRide, stepRide, type RideEvent } from '../src/scenes/level/lantern/crossing/rules';
import { CROSSING } from '../src/config/crossing';

describe('THE CROSSING', () => {
  const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  it('every rock wave leaves a gap a plain steer gets through', () => {
    for (let seed = 1; seed < 30; seed++) {
      const course = buildCourse(seeded(seed));
      const waves = new Map<number, Array<{ x: number; y: number; r: number }>>();
      for (const c of course) if (c.kind === 'rock') {
        const w = Math.floor((c.z - CROSSING.stretches.debris) / CROSSING.rockEvery);
        waves.set(w, [...(waves.get(w) ?? []), c]);
      }
      for (const rocks of waves.values()) {
        // Somewhere in the box a skiff-sized point clears every rock of the wave.
        let clear = false;
        for (let x = -CROSSING.box.x; x <= CROSSING.box.x && !clear; x += 0.5)
          for (let y = -CROSSING.box.y; y <= CROSSING.box.y && !clear; y += 0.5) clear = rocks.every((r) => Math.hypot(r.x - x, r.y - y) > r.r + 0.9);
        expect(clear).toBe(true);
      }
    }
  });

  it('a skiff that steers out of every shot\'s red ring is never shot, and the ride ends', () => {
    const course = buildCourse(seeded(7));
    const s = startRide();
    const events: RideEvent[] = [];
    let shotHits = 0;
    for (let i = 0; i < 20000 && !s.done; i++) {
      // Dodge: steer away from the newest shot still coming, else hold still. Guard through rocks.
      const live = s.shots.filter((x) => !x.done);
      const threat = live[live.length - 1];
      const input = { x: threat ? (threat.x > 0 ? -1 : 1) : 0, y: threat ? (threat.y > 0 ? -1 : 1) : 0, bolt: true, guard: true };
      events.length = 0;
      const before = s.hits;
      stepRide(s, course, input, 16, events);
      if (s.hits > before && events.some((e) => e.type === 'hit') && live.some((x) => x.done && x.at <= s.t)) shotHits++;
    }
    expect(s.done).toBe(true);
    expect(shotHits).toBe(0);
    expect(CROSSING.tellMs).toBeGreaterThanOrEqual(800);
  });
});
