import { describe, expect, it } from 'vitest';
import { getAlien } from '../src/aliens/registry';
import { BRAMBLE } from '../src/config/aliens/bramble';
import { stepSwing, swingFrom } from '../src/aliens/bramble/swing';
import { buildCells } from '../src/levels/buildLevel';
import { reachableFrom, SWING_REACH_TILES, type Capabilities, type Pos } from '../src/levels/reachability';
import { TRAINING_ARENA } from '../src/levels/training';
import { storyAliens } from '../src/systems/Unlocks';
import { STORY_LEVELS } from './support/levels';

const SW = BRAMBLE.swing;

describe('Bramble', () => {
  it('is on the dial from Chapter 10, after Ricochet', () => {
    const b = getAlien('bramble');
    expect(b.unlockChapter).toBe(10);
    expect(b.reach.canSwing).toBe(true);
    expect(storyAliens(10, [])).toContain('bramble');
    expect(storyAliens(9, [])).not.toContain('bramble');
  });

  it("the reachability model's vine reach matches his", () => {
    expect(SWING_REACH_TILES * 16).toBeLessThanOrEqual(SW.reach);
  });
});

describe('vine swing', () => {
  it('catching keeps the speed along the arc', () => {
    // Straight under the ring, moving right at 200 px/s: all of it is along the arc.
    const s = swingFrom(100, 0, 100, 60, 200, 0, 0, SW);
    expect(s.theta).toBeCloseTo(0);
    expect(s.omega * s.length).toBeCloseTo(200);
  });

  it('the rope keeps its length between the shortest and longest', () => {
    expect(swingFrom(0, 0, 0, 500, 0, 0, 0, SW).length).toBe(SW.maxLength);
    expect(swingFrom(0, 0, 0, 5, 0, 0, 0, SW).length).toBe(SW.minLength);
  });

  it('let go from one side, it swings through the bottom to the other', () => {
    const s = swingFrom(0, 0, -60, 40, 0, 0, 0, SW);
    let at = { x: -60, y: 40, blocked: false };
    let crossed = false;
    for (let i = 0; i < 90; i++) {
      const v = stepSwing(s, at, 0, 0, 16.7, SW);
      at = { x: at.x + v.vx * 0.0167, y: at.y + v.vy * 0.0167, blocked: false };
      if (at.x > 20) crossed = true;
    }
    expect(crossed).toBe(true);
  });

  it('pumping builds the swing; it never goes over the top of the ring', () => {
    const s = swingFrom(0, 0, 0, 70, 0, 0, 0, SW);
    let at = { x: 0, y: 70, blocked: false };
    let highest = Infinity;
    for (let i = 0; i < 600; i++) {
      // Lean with the swing (a kid on a swing).
      const pump = s.omega >= 0 ? 1 : -1;
      const v = stepSwing(s, at, pump, 0, 16.7, SW);
      at = { x: at.x + v.vx * 0.0167, y: at.y + v.vy * 0.0167, blocked: false };
      highest = Math.min(highest, at.y);
      expect(Math.abs(s.theta)).toBeLessThanOrEqual(Math.PI * 0.62 + 1e-6);
      expect(Math.abs(s.omega * s.length)).toBeLessThanOrEqual(SW.maxSpeed + 1e-6);
    }
    // Up past the ring's own height.
    expect(highest).toBeLessThan(0);
  });

  it('a wall knocks the swing back', () => {
    const s = swingFrom(0, 0, 0, 60, 300, 0, 0, SW);
    const before = s.omega;
    stepSwing(s, { x: 0, y: 60, blocked: true }, 0, 0, 16.7, SW);
    expect(Math.sign(s.omega)).toBe(-Math.sign(before));
  });
});

describe('grapple rings', () => {
  const swingCaps = getAlien('bramble').reach;

  /** Rings the vine catches in a level from its start with every alien of `chapter` plus Bramble. */
  /** Where the search starts: the level's start, or a checkpoint past a scripted ride (Chapter 2's chase ends at the truck stop). */
  const STARTS: Record<string, Pos> = { ch2: { x: 318, y: 23 } };

  function swungIn(levelId: string, chapter: number): Set<string> {
    let level = STORY_LEVELS.find((l) => l.id === levelId) ?? TRAINING_ARENA;
    const grid = buildCells(level);
    // Chapter 7's base as its own test sees it: the tanks swimmable at their fullest, the doors and the glass open.
    if (levelId === 'ch7') {
      const tanks = level.entities.filter((e) => e.type === 'tank');
      for (const d of level.entities) if (d.type === 'pressureDoor' || d.type === 'hatch') for (let y = d.y; y < d.y + d.h; y++) grid.cells[y][d.x] = 0;
      const g = level.story?.plumber?.reactor.glass;
      if (g) for (let y = g.y; y < g.y + g.h; y++) grid.cells[y][g.x] = 0;
      level = { ...level, entities: level.entities.filter((e) => e.type !== 'pressureDoor' && e.type !== 'hatch'), water: tanks.map((t) => (t.type === 'tank' ? { x: t.x, w: t.w, surface: t.top, depth: t.bottom - t.top } : { x: 0, w: 0, surface: 0, depth: 0 })) };
    }
    // Ben switches aliens as he goes (every form on the dial at once, as each chapter's own test does), plus the vine.
    const caps = [...storyAliens(chapter, []).map((id) => getAlien(id).reach), swingCaps].reduce<Capabilities>(
      (m, c) => {
        const out = { ...m } as Record<string, number | boolean | undefined>;
        for (const [k, v] of Object.entries(c)) out[k] = typeof v === 'number' ? Math.max(Number(out[k] ?? 0), v) : Boolean(out[k]) || Boolean(v);
        return out as unknown as Capabilities;
      },
      { jumpUp: 3, jumpAcross: 4, canBurn: false, canSmash: false, canRunWater: false, canSwim: levelId === 'ch7' },
    );
    const start: Pos = STARTS[levelId] ?? { x: level.playerStart.x, y: level.playerStart.y - 1 };
    const swung = new Set<string>();
    reachableFrom(level, grid, start, caps, swung);
    return swung;
  }

  it('Bramble reaches the older chapters\' waiting vine cards (a ring by each)', () => {
    for (const [levelId, chapter, card] of [['ch2', 2, 'ch2-card-vine'], ['ch6', 6, 'ch6-card-clockwork'], ['ch7', 7, 'ch7-card-vine'], ['ch8', 8, 'ch8-card-tent'], ['ch9', 9, 'ch9-card-gallery']] as const) {
      const level = STORY_LEVELS.find((l) => l.id === levelId)!;
      const c = level.entities.find((e) => e.type === 'card' && e.id === card);
      expect(c && c.type === 'card' && c.requires, card).toBe('bramble');
      const swung = swungIn(levelId, chapter);
      const rings = level.entities.filter((e) => e.type === 'grapple' && swung.has(e.id));
      // The card hangs within a few tiles of a ring he can catch (the swing carries him past it).
      const near = rings.some((r) => r.type === 'grapple' && c?.type === 'card' && Math.hypot(r.x - c.x, r.y - c.y) <= 4);
      expect(near, card).toBe(true);
    }
  });

  it('rings in older chapters wait for Bramble', () => {
    for (const level of STORY_LEVELS.filter((l) => l.chapter < 10)) {
      for (const e of level.entities) if (e.type === 'grapple') expect(e.requires, e.id).toBe('bramble');
    }
  });

  it('Training has a ring over the trench', () => {
    expect(TRAINING_ARENA.entities.some((e) => e.type === 'grapple' && e.x >= 62 && e.x <= 67)).toBe(true);
  });
});
