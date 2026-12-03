import { beforeAll, describe, expect, it } from 'vitest';
import { getAlien } from '../src/aliens/registry';
import { buildCells, cellAt } from '../src/levels/buildLevel';
import { CELL } from '../src/levels/tiles';
import { CHAPTER_12, NIGHTFALL_ARENA, NIGHTFALL_GATE_X, NIGHTFALL_SHIP_X, POWER_DOORS } from '../src/levels/chapter12';
import { HUMAN_CAPS, reachableFrom, type Capabilities, type Pos } from '../src/levels/reachability';
import type { TileGrid } from '../src/levels/buildLevel';
import { storyAliens } from '../src/systems/Unlocks';
import { CH12_BAY, CH12_HANGAR, CH12_OPEN_ALL, CH12_OUTRO_ALL, CH12_RALLY, CH12_RUN } from '../src/scenes/level/nightfall/lines';
import { CAST } from '../src/scenes/level/story/cast';

const level = CHAPTER_12;
const plan = level.story!.nightfall!;

type Entity = (typeof level.entities)[number];
function entity<T extends Entity['type']>(type: T) {
  return level.entities.filter((e) => e.type === type) as Extract<Entity, { type: T }>[];
}

/** The level with its power doors forced (IRONCROWN opens them as Ben guards him: the story clears their tiles). */
function withDoorsOpen(): TileGrid {
  const g = buildCells(level);
  const cells = g.cells.map((row) => row.slice());
  for (const d of POWER_DOORS) for (let y = 0; y < d.floor; y++) if (cells[y][d.x] !== CELL.EMPTY && y >= 26) cells[y][d.x] = CELL.EMPTY;
  return { ...g, cells };
}

describe('chapter 12 layout', () => {
  const grid = buildCells(level);

  it('is Chapter 12, NIGHTFALL, in the HD look', () => {
    expect(level.chapter).toBe(12);
    expect(level.look).toBe('hd');
    expect(level.name).toBe('NIGHTFALL');
  });

  it('the gate runs out through the shell: inside on the left, the hangar a step up on the right', () => {
    expect(plan.gate.x).toBe(NIGHTFALL_GATE_X);
    expect(cellAt(grid, NIGHTFALL_GATE_X - 10, 38)).not.toBe(CELL.EMPTY);
    expect(cellAt(grid, NIGHTFALL_GATE_X - 10, 37)).toBe(CELL.EMPTY);
    expect(cellAt(grid, NIGHTFALL_GATE_X + 10, 36)).not.toBe(CELL.EMPTY);
    expect(cellAt(grid, NIGHTFALL_GATE_X + 10, 35)).toBe(CELL.EMPTY);
  });

  it('open space between the hangar and the flagship (THE RUN flies over it)', () => {
    for (let x = plan.run.x + 4; x < NIGHTFALL_SHIP_X; x++) for (let y = 10; y < 40; y++) expect(cellAt(grid, x, y), `${x},${y}`).toBe(CELL.EMPTY);
  });

  it('every power door seals the corridor from ceiling to floor until it is forced', () => {
    for (const d of POWER_DOORS) {
      expect(d.x).toBeGreaterThan(NIGHTFALL_SHIP_X);
      for (let y = 26; y < d.floor; y++) expect(cellAt(grid, d.x, y), `${d.id} ${y}`).not.toBe(CELL.EMPTY);
    }
    expect(plan.doors).toEqual(POWER_DOORS);
  });

  it('the boss stands in a 44-tile hall with no ceiling, its stages as hidden checkpoints', () => {
    const boss = entity('boss')[0];
    expect(boss.kind).toBe('nightfall');
    expect(boss.arenaFrom).toBe(NIGHTFALL_ARENA.from);
    expect(boss.arenaTo - boss.arenaFrom).toBe(44);
    for (let x = boss.arenaFrom; x < boss.arenaTo; x++) for (let y = 0; y < NIGHTFALL_ARENA.floor; y++) expect(cellAt(grid, x, y), `${x},${y}`).toBe(CELL.EMPTY);
    expect(boss.stages).toEqual(['cp-fall', 'cp-zenith']);
    for (const id of boss.stages ?? []) expect(entity('checkpoint').find((c) => c.id === id)?.hidden, id).toBe(true);
  });

  it('seven cards, ids unique; the ride\'s card is paid out by the ride', () => {
    const cards = entity('card');
    expect(cards.length).toBe(7);
    expect(new Set(cards.map((c) => c.id)).size).toBe(7);
    expect(cards.find((c) => c.id === 'ch12-card-run')?.reward).toBe('ch12-run');
  });

  it('everyone who speaks has a voice and a portrait', () => {
    for (const lines of [CH12_OPEN_ALL, CH12_RALLY, CH12_HANGAR, CH12_RUN, CH12_BAY, CH12_OUTRO_ALL]) for (const l of lines) expect(CAST[l.who as keyof typeof CAST], l.who).toBeTruthy();
  });
});

describe('chapter 12 reachability', () => {
  const grid = withDoorsOpen();
  const dial = storyAliens(12, []).map((id) => getAlien(id).reach);
  const any: Capabilities = dial.reduce<Capabilities>(
    (m, c) => {
      const out = { ...m } as Record<string, number | boolean | undefined>;
      for (const [k, v] of Object.entries(c)) out[k] = typeof v === 'number' ? Math.max(Number(out[k] ?? 0), v) : Boolean(out[k]) || Boolean(v);
      return out as unknown as Capabilities;
    },
    { ...HUMAN_CAPS, canSwim: true },
  );
  const start: Pos = { x: level.playerStart.x, y: level.playerStart.y - 1 };
  // THE RUN is a ride (not a walk): the flagship is checked from where it lands Ben.
  const landing: Pos = { x: plan.run.landX, y: plan.run.floor - 1 };
  let human = new Set<string>();
  let humanFar = new Set<string>();
  let all = new Set<string>();
  let allFar = new Set<string>();
  beforeAll(() => {
    human = reachableFrom(level, grid, start, { ...HUMAN_CAPS, canSwim: true });
    humanFar = reachableFrom(level, grid, landing, { ...HUMAN_CAPS, canSwim: true });
    all = reachableFrom(level, grid, start, any);
    allFar = reachableFrom(level, grid, landing, any);
  }, 60000);
  const has = (s: Set<string>, goal: Pos) => [-1, 0, 1].some((dy) => s.has(`${goal.x},${goal.y + dy}`));

  it('human Ben alone gets from the siege to THE RUN, and from the bay to the reactor hall', () => {
    for (const cp of entity('checkpoint')) {
      const far = cp.x > plan.run.x + 2;
      expect(has(far ? humanFar : human, { x: cp.x, y: cp.y - 1 }), cp.id).toBe(true);
    }
    expect(has(human, { x: plan.run.x, y: plan.hangar.floor - 1 })).toBe(true);
    expect(has(humanFar, { x: NIGHTFALL_ARENA.to - 2, y: NIGHTFALL_ARENA.floor - 1 })).toBe(true);
  });

  it('every card on foot can be reached with the aliens on the dial by now', () => {
    for (const c of entity('card')) {
      if (c.reward) continue;
      const far = c.x > plan.run.x + 2;
      expect(has(far ? allFar : all, { x: c.x, y: c.y - 1 }), c.id).toBe(true);
    }
  });

  it('the tower, the lift, the duct, the vault\'s ledge, the reactor\'s ring and the bulkhead each want an alien', () => {
    for (const c of entity('card')) {
      if (c.reward) continue;
      const far = c.x > plan.run.x + 2;
      expect(has(far ? humanFar : human, { x: c.x, y: c.y - 1 }), c.id).toBe(false);
    }
  });
});
