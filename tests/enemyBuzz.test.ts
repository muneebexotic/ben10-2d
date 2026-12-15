import { describe, expect, it } from 'vitest';
import { buzz, buzzSpeed } from '../src/entities/enemies/brainKit';
import { ARMORED, HORNET } from '../src/config/enemies';

/**
 * Chapter 3's hornets used to buzz with a random kick to their speed every frame, and the Armored Drone shook the same
 * way while it revved up for a ram. Steered back to its path, the hornet shook by an amount set by the frame's length
 * (less on a faster screen); the drone had nothing pulling it back, so it drifted off its mark, further on a faster
 * screen. Both now sway along `buzz`, a wave in time, by `buzzSpeed`: each frame's step goes from where the sway was a
 * frame ago to where it is now, so the steps add up to the same sway at any refresh rate.
 */

const RATES = [60, 120, 144];

/**
 * A hovering hornet's offset from the spot it steers to, at `hz`, sampled every 1/12 s (a whole number of frames at
 * 60, 120 and 144 Hz).
 */
function hornetPath(hz: number, seconds = 2): number[] {
  const dt = 1 / hz;
  const every = hz / 12;
  let x = 0;
  const out: number[] = [];
  for (let i = 1; i <= Math.round(seconds * hz); i++) {
    // As `steer` toward the spot (gain 3.2, well under the speed cap), then the buzz on top; the drone then moves.
    const vx = -3.2 * x + buzzSpeed(i * dt * 1000, dt * 1000, 0.4, HORNET.buzz.hzX, HORNET.buzz.x);
    x += vx * dt;
    if (i % every === 0) out.push(x);
  }
  return out;
}

/** Where the Armored Drone ends a rev-up (px from where it started) at `hz`, and how far it strayed meanwhile. */
function revUp(hz: number): { end: number; most: number } {
  const dt = 1 / hz;
  let x = 0;
  let most = 0;
  for (let i = 1; i <= Math.round((ARMORED.ramTelegraphMs / 1000) * hz); i++) {
    const stateT = i * dt * 1000;
    const rev = 0.5 + 0.5 * Math.min(1, stateT / ARMORED.ramTelegraphMs);
    x += rev * buzzSpeed(stateT, dt * 1000, 0.4, ARMORED.ramRevShake.hz, ARMORED.ramRevShake.px) * dt;
    most = Math.max(most, Math.abs(x));
  }
  return { end: x, most };
}

describe('enemy buzz and shake are the same at any refresh rate', () => {
  it('`buzz` stays within -1 and 1, and a frame with no time in it moves nothing', () => {
    for (let ms = 0; ms < 5000; ms += 7) {
      const b = buzz(ms, 3.3, 9);
      expect(b).toBeGreaterThanOrEqual(-1);
      expect(b).toBeLessThanOrEqual(1);
    }
    expect(buzzSpeed(1234, 0, 1, 9, 2)).toBe(0);
  });

  it('a hornet sways the same at 60, 120 and 144 Hz, by about its configured width', () => {
    const paths = RATES.map((hz) => hornetPath(hz));
    const n = Math.min(...paths.map((p) => p.length));
    for (const path of paths.slice(1)) {
      for (let i = 0; i < n; i++) expect(Math.abs(path[i] - paths[0][i])).toBeLessThan(0.05);
    }
    const peak = Math.max(...paths[0].map(Math.abs));
    expect(peak).toBeGreaterThan(HORNET.buzz.x * 0.6);
    expect(peak).toBeLessThan(HORNET.buzz.x * 2);
  });

  it('the Armored Drone shakes in place while it revs up, at any refresh rate', () => {
    // The old kicks built up into a drift of several pixels over a rev-up, more on a faster screen. Now it ends where
    // it started to within a fraction of a pixel at any rate (the shake grows as it revs, so its frame-sized steps
    // don't cancel exactly; the gap is smaller on a faster screen, not larger).
    const runs = RATES.map(revUp);
    for (const r of runs) {
      expect(r.most).toBeLessThan(ARMORED.ramRevShake.px * 2);
      expect(Math.abs(r.end - runs[0].end)).toBeLessThan(0.25);
    }
  });
});
