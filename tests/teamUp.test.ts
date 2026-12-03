import { describe, expect, it } from 'vitest';
import { ALLY } from '../src/config/nightfall';
import { TeamUp } from '../src/scenes/level/nightfall/ally/TeamUp';
import type { Damageable, Hit, HitResult, Rect } from '../src/entities/types';
import type { StoryKit } from '../src/scenes/level/story/StoryKit';

type Listener = (target: Damageable, result: HitResult, hit: Hit) => void;

/** Just enough of the story kit for TEAM-UP!: a hit listener, a clock, effects that do nothing. */
function fakeKit() {
  let now = 0;
  const listeners: Listener[] = [];
  const blasts: Array<{ x: number; y: number; damage: number }> = [];
  const noop = () => {};
  const kit = {
    now: () => now,
    player: { x: 100, centerY: 80 },
    time: { hitStop: noop },
    fx: { popText: noop, ring: noop, burst: noop, shake: noop },
    combat: {
      listen: (fn: Listener) => {
        listeners.push(fn);
        return () => listeners.splice(listeners.indexOf(fn), 1);
      },
      blast: (x: number, y: number, _r: number, hit: Hit) => {
        blasts.push({ x, y, damage: hit.damage });
        // The shared blow is a hit like any other: the listeners hear it too.
        for (const l of [...listeners]) l(enemy(), 'hit', hit);
      },
    },
  };
  return {
    kit: kit as unknown as StoryKit,
    blasts,
    listeners,
    at: (ms: number) => (now = ms),
    hit: (target: Damageable, by: 'ben' | 'ally', result: HitResult = 'hit') => {
      const h = { damage: 1, kind: 'blunt', x: 0, y: 0, knockback: 0, ally: by === 'ally' } as unknown as Hit;
      for (const l of [...listeners]) l(target, result, h);
    },
  };
}

function enemy(countsAsEnemy = true): Damageable {
  return {
    alive: true,
    countsAsEnemy,
    hurtbox: (out: Rect) => {
      out.x = 120;
      out.y = 60;
      out.w = 20;
      out.h = 40;
      return out;
    },
  } as unknown as Damageable;
}

describe("TEAM-UP! (IRONCROWN's and Ben's hits on one enemy)", () => {
  it('lands when both hit the same enemy inside the window, in either order', () => {
    for (const [first, second] of [['ben', 'ally'], ['ally', 'ben']] as const) {
      const f = fakeKit();
      let calls = 0;
      const t = new TeamUp(f.kit, () => calls++);
      const e = enemy();
      f.at(1000);
      f.hit(e, first);
      f.at(1000 + ALLY.teamUp.windowMs);
      f.hit(e, second);
      expect(t.count).toBe(1);
      expect(calls).toBe(1);
      expect(f.blasts).toHaveLength(1);
      expect(f.blasts[0].damage).toBe(ALLY.teamUp.damage);
      t.destroy();
    }
  });

  it('needs both of them: the same side twice, a late second hit or another enemy is no team-up', () => {
    const f = fakeKit();
    const t = new TeamUp(f.kit, () => {});
    const a = enemy();
    const b = enemy();
    f.at(0);
    f.hit(a, 'ben');
    f.at(100);
    f.hit(a, 'ben');
    f.hit(b, 'ally');
    f.at(100 + ALLY.teamUp.windowMs + 1);
    f.hit(a, 'ally');
    expect(t.count).toBe(0);
    t.destroy();
  });

  it("a blocked hit doesn't count, nor a target that isn't an enemy, nor while it's off", () => {
    const f = fakeKit();
    const t = new TeamUp(f.kit, () => {});
    const e = enemy();
    const prop = enemy(false);
    f.at(0);
    f.hit(e, 'ben', 'blocked');
    f.hit(e, 'ally');
    f.hit(prop, 'ben');
    f.hit(prop, 'ally');
    expect(t.count).toBe(0);
    t.enabled = false;
    f.hit(e, 'ben');
    expect(t.count).toBe(0);
    t.destroy();
  });

  it('the shared blow is not a new mark, and a finishing hit still pays', () => {
    const f = fakeKit();
    const t = new TeamUp(f.kit, () => {});
    const e = enemy();
    f.at(0);
    f.hit(e, 'ally');
    f.at(200);
    f.hit(e, 'ben', 'killed');
    expect(t.count).toBe(1);
    // Straight after, one more hit from either side starts over (nothing carried from the blow).
    f.hit(e, 'ally');
    expect(t.count).toBe(1);
    t.destroy();
    expect(f.listeners).toHaveLength(0);
  });
});
