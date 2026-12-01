import { describe, expect, it, vi } from 'vitest';
import EventEmitter from 'eventemitter3';

// The level's systems talk through EventBus, which is a Phaser emitter: eventemitter3 stands in.
vi.mock('phaser', () => ({ default: { Events: { EventEmitter } } }));

import { LanternSystems } from '../src/scenes/level/lantern/LanternSystems';
import { lanternEnv } from '../src/entities/enemies/lantern/kit';
import type { StoryKit } from '../src/scenes/level/story/StoryKit';
import type { LanternView } from '../src/scenes/level/lantern/world/view';
import type { LanternPlan } from '../src/levels/types';

/** The alien pass (BUGS.md, "Alien pass"): chapter rules about forms, run on the level's own systems with stand-ins. */

describe("Chapter 11's bellows", () => {
  /** NOT BUDGING! pops over three seconds of a gust on Four Arms, with the bellows calling every frame at `hz`. */
  const pops = (hz: number): number => {
    let now = 0;
    let count = 0;
    const player = { x: 100, y: 200, centerY: 189, dead: false, cloaked: false, form: { id: 'fourarms' }, setVelocityX: () => {} };
    const kit = { level: { entities: [] }, player, now: () => now, fx: { popText: () => count++ } };
    const world = { inside: false, setInside: () => {}, snapEye: () => {}, aim: () => {}, follow: () => {}, pulse: 0 };
    const systems = new LanternSystems(kit as unknown as StoryKit, world as unknown as LanternView, { gate: { x: 9999 } } as unknown as LanternPlan, 0, false);
    for (let t = 0; t < 3000; t += 1000 / hz) {
      now = t;
      lanternEnv.gust?.(90, 189, 1, 80, 40, 300);
    }
    systems.destroy();
    return count;
  };

  it('a heavy form says NOT BUDGING! as often at 120 Hz as at 60 Hz (it rolled a dice every frame)', () => {
    expect(pops(60)).toBeGreaterThan(0);
    expect(pops(120)).toBe(pops(60));
    expect(pops(30)).toBe(pops(60));
  });
});
