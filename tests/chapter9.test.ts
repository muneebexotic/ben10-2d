import { beforeAll, describe, expect, it } from 'vitest';
import { getAlien } from '../src/aliens/registry';
import { UMBRA } from '../src/config/umbra';
import { VESPER_LAMPS } from '../src/config/vesper';
import { buildCells, cellAt } from '../src/levels/buildLevel';
import { CHAPTER_9, VESPER_OUTDOORS, VESPER_SETS } from '../src/levels/chapter9';
import { HUMAN_CAPS, reachableFrom, type Capabilities, type Pos } from '../src/levels/reachability';
import { CELL } from '../src/levels/tiles';
import type { LevelData } from '../src/levels/types';
import { storyAliens } from '../src/systems/Unlocks';
import { beamWidth, crankStep, damageMultiplier, ENDING_CUES, moveAt, rayDirection, stageFor, stageStartHp } from '../src/entities/bosses/umbra/rules';
import { metaOf, LEVEL_META } from '../src/levels/manifest';
import { CARDS } from '../src/levels/cards';
import { ACHIEVEMENTS } from '../src/config/achievements';
import { CH9_AFTER, CH9_FREED, CH9_POSSESSED, CH9_POWER, CH9_ROAD, CH9_TORN } from '../src/scenes/level/vesper/story/lines';
import { UMBRA_FIRST_LIGHT, UMBRA_INTRO, UMBRA_POSSESSION } from '../src/entities/bosses/umbra/lines';
import { countdownText } from '../src/scenes/actEnd/countdown';
import { BEN_FRAME_CLIPS } from '../src/scenes/preload/cartoon/characters/ben';
import { GWEN_FRAME_CLIPS } from '../src/scenes/preload/cartoon/characters/gwen';
import { MAX_FRAME_CLIPS } from '../src/scenes/preload/cartoon/characters/max';
import { CHAPTERS } from '../src/levels/chapters';

const level = CHAPTER_9;
const grid = buildCells(level);
const story = level.story!;
const plan = story.vesper!;

type Entity = (typeof level.entities)[number];
function entity<T extends Entity['type']>(type: T) {
  return level.entities.filter((e) => e.type === type) as Extract<Entity, { type: T }>[];
}

describe('chapter 9 layout', () => {
  it('builds a grid of the declared size, Ben starting on the road', () => {
    expect(grid.cells).toHaveLength(level.height);
    expect(grid.cells[0]).toHaveLength(level.width);
    expect(cellAt(grid, level.playerStart.x, level.playerStart.y)).not.toBe(CELL.EMPTY);
    expect(cellAt(grid, level.playerStart.x, level.playerStart.y - 1)).toBe(CELL.EMPTY);
  });

  it('checkpoints, smoothies, lamps and the generator sit on a surface with open space above', () => {
    for (const e of [...entity('checkpoint'), ...entity('smoothy'), ...entity('lamp'), ...entity('generator')]) {
      const id = 'id' in e ? e.id : `smoothy@${e.x}`;
      expect(cellAt(grid, e.x, e.y - 1), `${id} space`).toBe(CELL.EMPTY);
      expect([CELL.GROUND, CELL.ROCK, CELL.PLATFORM], `${id} floor`).toContain(cellAt(grid, e.x, e.y));
    }
  });

  it('the sky is open over the road and the hill, and the tile sets cover the whole level in order', () => {
    for (const o of VESPER_OUTDOORS) expect(cellAt(grid, Math.floor((o.from + o.to) / 2), 2), `sky over ${o.from}`).toBe(CELL.EMPTY);
    expect(VESPER_SETS[0].from).toBe(0);
    for (let i = 1; i < VESPER_SETS.length; i++) expect(VESPER_SETS[i].from).toBe(VESPER_SETS[i - 1].to);
    expect(VESPER_SETS[VESPER_SETS.length - 1].to).toBeGreaterThanOrEqual(level.width);
  });

  it('the story comes in walking order: the road, the parlour, the generator, the dome', () => {
    const genX = entity('generator')[0].x;
    expect(plan.road.stopX).toBeLessThan(plan.parlour.fromX);
    expect(plan.parlour.fromX).toBeLessThan(plan.parlour.triggerX);
    expect(plan.parlour.triggerX).toBeLessThan(plan.parlour.maxX);
    expect(plan.parlour.maxX).toBeLessThan(plan.parlour.toX);
    expect(plan.parlour.toX).toBeLessThan(genX);
    expect(genX).toBeLessThan(plan.generator.gate.x);
    expect(plan.generator.gate.x).toBeLessThan(entity('boss')[0].arenaFrom);
  });

  it("the parlour's doors are open in the data (the story slams them), the generator's door is shut (it opens it)", () => {
    const P = plan.parlour;
    for (let y = P.top; y < P.floor; y++) {
      expect(cellAt(grid, P.fromX, y), `parlour in ${y}`).toBe(CELL.EMPTY);
      expect(cellAt(grid, P.toX, y), `parlour out ${y}`).toBe(CELL.EMPTY);
    }
    const g = plan.generator.gate;
    for (let y = g.y; y < g.y + g.h; y++) expect(cellAt(grid, g.x, y), `gate ${y}`).not.toBe(CELL.EMPTY);
  });

  it('the parlour has its three lamps inside it, apart enough that one lamp never lights the next', () => {
    const lamps = plan.parlour.lamps.map((id) => entity('lamp').find((l) => l.id === id)!);
    expect(lamps).toHaveLength(3);
    for (const l of lamps) {
      expect(l.x).toBeGreaterThan(plan.parlour.fromX);
      expect(l.x).toBeLessThan(plan.parlour.toX);
      expect(l.powered).toBeFalsy();
    }
    for (let i = 1; i < lamps.length; i++) expect((lamps[i].x - lamps[i - 1].x) * 16).toBeGreaterThan(VESPER_LAMPS.burnRadius);
  });

  it('the observatory lamps come on with the generator; the rest are the player\'s to light', () => {
    const genX = entity('generator')[0].x;
    for (const l of entity('lamp')) expect(l.powered === true, l.id).toBe(l.x > genX);
  });

  it('the boss stands in an arena no wider than the camera shows at the fight\'s zoom, its stages as hidden checkpoints', () => {
    const boss = entity('boss')[0];
    expect(boss.kind).toBe('umbra');
    expect(boss.arenaTo - boss.arenaFrom).toBeGreaterThanOrEqual(36);
    expect(boss.arenaTo - boss.arenaFrom).toBeLessThanOrEqual(40);
    for (const id of boss.stages ?? []) expect(entity('checkpoint').find((c) => c.id === id)?.hidden, id).toBe(true);
    // The dome's machinery is inside the arena.
    const d = plan.dome;
    for (const x of [d.slitX, d.crankX, d.mirrorX, d.telescopeX, d.orreryX, d.bookcaseX]) {
      expect(x).toBeGreaterThan(boss.arenaFrom);
      expect(x).toBeLessThan(boss.arenaTo);
    }
    // The slit is open to the sky over the middle of the dome.
    expect(cellAt(grid, d.slitX, 0)).toBe(CELL.EMPTY);
  });

  it('matches its menu manifest, every card has an album entry, and its achievements exist', () => {
    expect(LEVEL_META.find((m) => m.id === 'ch9')).toEqual(metaOf(level));
    for (const c of entity('card')) expect(CARDS.some((k) => k.id === c.id), c.id).toBe(true);
    for (const id of ['lights-on', 'grandpas-back', 'first-light', 'act-3']) expect(ACHIEVEMENTS.some((a) => a.id === id), id).toBe(true);
    expect(CHAPTERS[8].levelId).toBe('ch9');
    expect(CHAPTERS[8].title).toBe('UMBRA');
    expect(story.actEnd).toBe(3);
  });
});

describe('chapter 9 reachability (every form swims the cave\'s pool)', () => {
  // The pool is an Act 3 tank: every form swims in it, so it's water anyone can be in.
  const swimLevel: LevelData = { ...level, water: entity('tank').map((t) => ({ x: t.x, w: t.w, surface: t.top, depth: t.bottom - t.top })) };
  const swim = (c: Capabilities): Capabilities => ({ ...c, canSwim: true });
  const start: Pos = { x: level.playerStart.x, y: level.playerStart.y - 1 };
  // The ghost alien's DNA is lost in the cold open: he's never on the dial here.
  const dial = storyAliens(9, [])
    .filter((id) => id !== 'ghostfreak')
    .map((id) => getAlien(id).reach);
  const any: Capabilities = dial.reduce<Capabilities>(
    (m, c) => {
      const out = { ...m } as Record<string, number | boolean | undefined>;
      for (const [k, v] of Object.entries(c)) out[k] = typeof v === 'number' ? Math.max(Number(out[k] ?? 0), v) : Boolean(out[k]) || Boolean(v);
      return out as unknown as Capabilities;
    },
    { ...HUMAN_CAPS },
  );
  const ALL: Capabilities[] = [HUMAN_CAPS, ...dial, any].map(swim);
  let sets: Array<Set<string>> = [];
  beforeAll(() => {
    sets = ALL.map((caps) => reachableFrom(swimLevel, grid, start, caps));
  }, 60000);
  const reachable = (goal: Pos) => sets.some((s) => [-1, 0, 1].some((dy) => s.has(`${goal.x},${goal.y + dy}`)));

  it('every checkpoint can be reached from the start', () => {
    for (const cp of entity('checkpoint')) expect(reachable({ x: cp.x, y: cp.y - 1 }), cp.id).toBe(true);
  });

  it('every card for the aliens Ben has can be reached', () => {
    for (const c of entity('card').filter((c) => !c.requires)) expect(reachable({ x: c.x, y: c.y - 1 }), c.id).toBe(true);
  });

  it('human Ben can walk to the dome on his own (the watch is a help, never a key)', () => {
    const human = reachableFrom(swimLevel, grid, start, swim(HUMAN_CAPS));
    const cp = entity('checkpoint').find((c) => c.id === 'cp-dome')!;
    expect([-1, 0, 1].some((dy) => human.has(`${cp.x},${cp.y - 1 + dy}`))).toBe(true);
  });

  it("the secrets want the right alien: the attic is Grey Matter's, the ghost wall a ball's, the display case Upgrade's, the pine a flyer's", () => {
    const human = reachableFrom(swimLevel, grid, start, swim(HUMAN_CAPS));
    const at = (id: string) => entity('card').find((c) => c.id === id)!;
    for (const id of ['ch9-card-attic', 'ch9-card-ghost', 'ch9-card-case', 'ch9-card-pine']) {
      const c = at(id);
      expect([-1, 0].some((dy) => human.has(`${c.x},${c.y - 1 + dy}`)), id).toBe(false);
    }
    const reachBy = (alien: string, id: string) => {
      const set = reachableFrom(swimLevel, grid, start, swim(getAlien(alien).reach));
      const c = at(id);
      return [-1, 0, 1].some((dy) => set.has(`${c.x},${c.y - 1 + dy}`));
    };
    expect(reachBy('greymatter', 'ch9-card-attic')).toBe(true);
    expect(reachBy('ricochet', 'ch9-card-ghost')).toBe(true);
    expect(reachBy('upgrade', 'ch9-card-case')).toBe(true);
    expect(reachBy('stinkfly', 'ch9-card-pine')).toBe(true);
  });
});

describe('UMBRA', () => {
  it('goes through his three stages by thirds, and a retry starts at the stage', () => {
    expect(stageFor(1)).toBe(0);
    expect(stageFor(0.7)).toBe(0);
    expect(stageFor(0.66)).toBe(1);
    expect(stageFor(0.34)).toBe(1);
    expect(stageFor(0.33)).toBe(2);
    expect(stageStartHp(0)).toBe(UMBRA.maxHp);
    expect(stageFor(stageStartHp(1) / UMBRA.maxHp)).toBe(1);
    expect(stageFor(stageStartHp(2) / UMBRA.maxHp)).toBe(2);
  });

  it('is barely there in the dark, solid in light, and wide open when spent, dazed or covering the slit; never immune', () => {
    const base = { lit: false, spent: false, dazed: false, covering: false };
    const dark = damageMultiplier(base);
    const lit = damageMultiplier({ ...base, lit: true });
    expect(dark).toBeGreaterThan(0);
    expect(dark).toBeLessThan(lit);
    expect(damageMultiplier({ ...base, spent: true })).toBeGreaterThan(lit);
    expect(damageMultiplier({ ...base, dazed: true })).toBeGreaterThan(damageMultiplier({ ...base, spent: true }));
    expect(damageMultiplier({ ...base, covering: true })).toBeGreaterThanOrEqual(damageMultiplier({ ...base, dazed: true }));
  });

  it('works through all his stolen moves in the dark, and never screams twice in a row', () => {
    const n = UMBRA.nightfall.length;
    const seen = new Set(Array.from({ length: n * 2 }, (_, i) => moveAt(0, i)));
    expect([...seen].sort()).toEqual(['lash', 'rush', 'scream', 'vanish']);
    for (let i = 0; i < n * 2; i++) if (moveAt(0, i) === 'scream') expect(moveAt(0, i + 1)).not.toBe('scream');
    // At dawn he keeps to the moves that let him run from the sun.
    for (let i = 0; i < 8; i++) expect(moveAt(2, i)).not.toBe('scream');
  });

  it('the crank opens the slit fastest for Upgrade, then a smash; the beam needs the slit open a crack', () => {
    expect(crankStep('tech', false)).toBeGreaterThan(crankStep('smash', false));
    expect(crankStep('smash', false)).toBeGreaterThan(crankStep('melee', false));
    expect(crankStep('melee', true)).toBe(crankStep('smash', false));
    expect(beamWidth(0)).toBe(0);
    expect(beamWidth(0.05)).toBe(0);
    expect(beamWidth(1)).toBe(UMBRA.firstLight.beamWidth);
    expect(beamWidth(0.5)).toBeGreaterThan(0);
  });

  it('the mirror throws the sun away from whoever hit it', () => {
    expect(rayDirection(100, 200)).toBe(1);
    expect(rayDirection(300, 200)).toBe(-1);
  });

  it('tells are long enough to read and the same on every difficulty', () => {
    for (const ms of [UMBRA.lash.tellMs, UMBRA.rush.tellMs, UMBRA.scream.tellMs, UMBRA.possession.sweep.tellMs, UMBRA.possession.planets.tellMs, UMBRA.possession.topple.tellMs, UMBRA.firstLight.coverTellMs]) {
      expect(ms).toBeGreaterThanOrEqual(600);
    }
  });

  it("the ending's lines send the cues his ending acts on", () => {
    const cues = (story.outro ?? []).map((l) => l.cue).filter((c): c is string => !!c);
    expect(cues).toEqual([...ENDING_CUES]);
  });
});

describe('chapter 9 dialogue', () => {
  it('every pose a line names is a drawing its speaker has', () => {
    const clips: Record<string, Readonly<Record<string, unknown>>> = { ben: BEN_FRAME_CLIPS, gwen: GWEN_FRAME_CLIPS, max: MAX_FRAME_CLIPS };
    const all = [...CH9_ROAD, ...CH9_TORN, ...CH9_AFTER, ...CH9_POSSESSED, ...CH9_FREED, ...CH9_POWER, ...(story.outro ?? [])];
    for (const l of all) if (l.pose) expect(clips[l.who]?.[l.pose], `${l.who} ${l.pose}`).toBeDefined();
  });

  it('every speaker in the boss fight is someone the dialogue box knows', () => {
    for (const l of [...UMBRA_INTRO, ...UMBRA_POSSESSION, ...UMBRA_FIRST_LIGHT]) expect(['umbra', 'ben', 'gwen', 'max']).toContain(l.who);
  });
});

describe('the Act 3 cliffhanger', () => {
  it('counts down in hours, minutes and seconds', () => {
    expect(countdownText(72 * 3600)).toBe('72:00:00');
    expect(countdownText(72 * 3600 - 1)).toBe('71:59:59');
    expect(countdownText(61)).toBe('00:01:01');
    expect(countdownText(-5)).toBe('00:00:00');
  });
});
