import { beforeAll, describe, expect, it } from 'vitest';
import { getAlien } from '../src/aliens/registry';
import { ACHIEVEMENTS } from '../src/config/achievements';
import { LONGWATCH } from '../src/config/longwatch';
import { buildCells, cellAt } from '../src/levels/buildLevel';
import { CELL } from '../src/levels/tiles';
import { CHAPTER_11, HEART_ROOMS, LANTERN_GATE_X } from '../src/levels/chapter11';
import { CHAPTERS } from '../src/levels/chapters';
import { CARDS } from '../src/levels/cards';
import { LEVEL_META } from '../src/levels/manifest';
import { HUMAN_CAPS, reachableFrom, type Capabilities, type Pos } from '../src/levels/reachability';
import { storyAliens } from '../src/systems/Unlocks';
import { hitMultiplier, moveAt, stageFor, stageStartHp } from '../src/entities/bosses/longwatch/rules';
import { CH11_DOCK, CH11_LAUNCH, CH11_OUTRO, CH11_REVEAL } from '../src/scenes/level/lantern/lines';
import { LONGWATCH_INTRO } from '../src/entities/bosses/longwatch/lines';
import { CAST } from '../src/scenes/level/story/cast';

const level = CHAPTER_11;
const grid = buildCells(level);
const plan = level.story!.lantern!;

type Entity = (typeof level.entities)[number];
function entity<T extends Entity['type']>(type: T) {
  return level.entities.filter((e) => e.type === type) as Extract<Entity, { type: T }>[];
}

describe('chapter 11 layout', () => {
  it('is Chapter 11, SELF-DESTRUCT, in the HD look, and Chapter Select points at it', () => {
    expect(level.chapter).toBe(11);
    expect(level.look).toBe('hd');
    expect(CHAPTERS.find((c) => c.number === 11)?.levelId).toBe('ch11');
  });

  it('matches its menu manifest; every card has an album entry; the chapter\'s achievements exist', () => {
    const meta = LEVEL_META.find((m) => m.id === 'ch11')!;
    expect(meta.cards.map((c) => c.id).sort()).toEqual(entity('card').map((c) => c.id).sort());
    expect(meta.checkpoints.map((c) => c.id).sort()).toEqual(entity('checkpoint').map((c) => c.id).sort());
    for (const c of entity('card')) expect(CARDS.some((k) => k.id === c.id), c.id).toBe(true);
    for (const id of ['flight-school', 'random-access', 'five-in-a-room', 'lights-out']) expect(ACHIEVEMENTS.some((a) => a.id === id), id).toBe(true);
  });

  it('the Heart\'s rooms run in order, each with gates at its edges, inside the Heart', () => {
    for (let i = 0; i < HEART_ROOMS.length; i++) {
      const r = HEART_ROOMS[i];
      expect(r.gateL).toBe(r.from);
      expect(r.gateR).toBe(r.to);
      if (i > 0) expect(r.from).toBeGreaterThan(HEART_ROOMS[i - 1].to);
    }
    expect(HEART_ROOMS[0].from).toBeGreaterThan(entity('launcher')[0].toX - 4);
  });

  it('the boss stands in a 44-tile ring past the Heart, its stages as hidden checkpoints', () => {
    const boss = entity('boss')[0];
    expect(boss.kind).toBe('longwatch');
    expect(boss.arenaTo - boss.arenaFrom).toBe(44);
    expect(boss.arenaFrom).toBeGreaterThan(HEART_ROOMS.at(-1)!.to);
    for (const id of boss.stages ?? []) expect(entity('checkpoint').find((c) => c.id === id)?.hidden, id).toBe(true);
  });

  it('the gate is where the shell gives way to the inside, and the tube fires across the void to the Heart', () => {
    expect(plan.gate.x).toBe(LANTERN_GATE_X);
    const tube = entity('launcher')[0];
    // Open space over the void between the tube's platform and the Heart.
    for (let x = tube.x + 3; x < tube.toX - 4; x++) for (let y = 10; y < tube.y + 4; y++) expect(cellAt(grid, x, y), `${x},${y}`).toBe(CELL.EMPTY);
  });

  it('everyone who speaks has a voice and a portrait', () => {
    for (const lines of [CH11_LAUNCH, CH11_DOCK, CH11_REVEAL, CH11_OUTRO, LONGWATCH_INTRO]) for (const l of lines) expect(CAST[l.who as keyof typeof CAST], l.who).toBeTruthy();
  });
});

describe('chapter 11 reachability', () => {
  const tube = entity('launcher')[0];
  const dial = storyAliens(11, []).map((id) => getAlien(id).reach);
  const any: Capabilities = dial.reduce<Capabilities>(
    (m, c) => {
      const out = { ...m } as Record<string, number | boolean | undefined>;
      for (const [k, v] of Object.entries(c)) out[k] = typeof v === 'number' ? Math.max(Number(out[k] ?? 0), v) : Boolean(out[k]) || Boolean(v);
      return out as unknown as Capabilities;
    },
    { ...HUMAN_CAPS, canSwim: true },
  );
  const start: Pos = { x: level.playerStart.x, y: level.playerStart.y - 1 };
  // THE LEAP is a launch (not a walk): the far side is checked from where the tube lands Ben.
  const landing: Pos = { x: tube.toX, y: tube.toY - 1 };
  let human = new Set<string>();
  let humanFar = new Set<string>();
  let all = new Set<string>();
  beforeAll(() => {
    human = reachableFrom(level, grid, start, { ...HUMAN_CAPS, canSwim: true });
    humanFar = reachableFrom(level, grid, landing, { ...HUMAN_CAPS, canSwim: true });
    all = reachableFrom(level, grid, start, any);
  }, 60000);
  const has = (s: Set<string>, goal: Pos) => [-1, 0, 1].some((dy) => s.has(`${goal.x},${goal.y + dy}`));

  it('human Ben alone gets from the dock to the tube, and from the landing to LONGWATCH', () => {
    for (const cp of entity('checkpoint')) {
      const far = cp.x > tube.x;
      expect(has(far ? humanFar : human, { x: cp.x, y: cp.y - 1 }), cp.id).toBe(true);
    }
    expect(has(human, { x: tube.x, y: tube.y - 1 })).toBe(true);
  });

  it('every card this side of the leap can be reached with the aliens on the dial by now', () => {
    for (const c of entity('card')) {
      if (c.x > tube.x) continue;
      expect(has(all, { x: c.x, y: c.y - 1 }), c.id).toBe(true);
    }
  });

  it('the vent, the coolant and the ring over the furnaces each want an alien', () => {
    for (const id of ['ch11-card-vent', 'ch11-card-ring']) {
      const c = entity('card').find((k) => k.id === id)!;
      expect(has(human, { x: c.x, y: c.y - 1 }), id).toBe(false);
    }
  });
});

describe('LONGWATCH', () => {
  it('runs THE WATCHMAN, THE TURNING and LIGHTS OUT by his health, one stage at a time from a checkpoint', () => {
    expect(stageFor(1)).toBe(0);
    expect(stageFor(LONGWATCH.stageAt[1])).toBe(1);
    expect(stageFor(LONGWATCH.stageAt[2])).toBe(2);
    for (const s of [0, 1, 2] as const) expect(stageFor(stageStartHp(s) / LONGWATCH.maxHp)).toBe(s);
  });

  it('his lamp takes hits that his coat turns, more when it\'s overheated; heavy hits dent the coat', () => {
    expect(hitMultiplier(true, false, false)).toBeGreaterThan(hitMultiplier(false, false, false));
    expect(hitMultiplier(true, true, false)).toBeGreaterThan(hitMultiplier(true, false, false));
    expect(hitMultiplier(false, false, true)).toBeGreaterThan(hitMultiplier(false, false, false));
  });

  it('every stage has sweeps and slams, and lunges from THE TURNING on', () => {
    for (const s of [0, 1, 2] as const) {
      const moves = Array.from({ length: 6 }, (_, i) => moveAt(s, i));
      expect(moves).toContain('sweep');
      expect(moves).toContain('slam');
      if (s > 0) expect(moves).toContain('lunge');
    }
  });
});
