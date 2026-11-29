import { beforeAll, describe, expect, it } from 'vitest';
import { getAlien } from '../src/aliens/registry';
import { IRONCROWN } from '../src/config/ironcrown';
import { FORM_VISIBILITY, KEEP_DISTRACT, KEEP_NOISE_MS, KEEP_SIGHT, TAKEDOWN } from '../src/config/keep';
import { buildCells, cellAt } from '../src/levels/buildLevel';
import { CHAPTER_10, KEEP_OUTDOORS, keepOutdoorsAt } from '../src/levels/chapter10';
import { HUMAN_CAPS, reachableFrom, type Capabilities, type Pos } from '../src/levels/reachability';
import { CELL } from '../src/levels/tiles';
import { metaOf, LEVEL_META } from '../src/levels/manifest';
import { CARDS } from '../src/levels/cards';
import { ACHIEVEMENTS } from '../src/config/achievements';
import { storyAliens } from '../src/systems/Unlocks';
import { fillRate, fromFront, hearsNoise, inSight, isTakedown, stepSuspicion, visibilityOf, type Eye } from '../src/entities/enemies/keep/sight';
import { channelOrder, moveAt, resolveHit, stageFor, stageStartHp, ENDING_CUES } from '../src/entities/bosses/ironcrown/rules';
import { CH10_GLASS, CH10_JOB, CH10_RADIO, CH10_SEARCH, CH10_TRAP } from '../src/scenes/level/keep/story/lines';
import { IRONCROWN_INTRO } from '../src/entities/bosses/ironcrown/lines';
import { CHAPTERS } from '../src/levels/chapters';

const level = CHAPTER_10;
const grid = buildCells(level);
const plan = level.story!.keep!;

type Entity = (typeof level.entities)[number];
function entity<T extends Entity['type']>(type: T) {
  return level.entities.filter((e) => e.type === type) as Extract<Entity, { type: T }>[];
}

describe('chapter 10 layout', () => {
  it('is Chapter 10, THE IRON VIGIL, in the HD look, and Chapter Select points at it', () => {
    expect(level.chapter).toBe(10);
    expect(level.look).toBe('hd');
    expect(CHAPTERS[9].levelId).toBe('ch10');
    expect(CHAPTERS[9].title).toBe('THE IRON VIGIL');
  });

  it('the road and the causeway are open sky; the hall and the wreck are not', () => {
    expect(keepOutdoorsAt(10)).toBe(true);
    expect(keepOutdoorsAt(60)).toBe(true);
    expect(keepOutdoorsAt(240)).toBe(false);
    expect(keepOutdoorsAt(320)).toBe(false);
    expect(KEEP_OUTDOORS.length).toBeGreaterThan(0);
  });

  it('every ward has gates inside it or at its edge, and the wards run in order without overlapping', () => {
    const wards = entity('ward');
    for (let i = 1; i < wards.length; i++) expect(wards[i].from, wards[i].id).toBeGreaterThanOrEqual(wards[i - 1].to - 1);
    for (const w of wards) for (const g of w.gates) expect(g.x >= w.from - 2 && g.x <= w.to + 1, w.id).toBe(true);
  });

  it('the gates are open passages (their cells empty until an alarm slams them)', () => {
    for (const w of entity('ward')) for (const g of w.gates) for (let y = g.y; y < g.y + g.h; y++) expect(cellAt(grid, g.x, y), `${w.id} ${g.x},${y}`).toBe(CELL.EMPTY);
  });

  it('the vault\'s breach is solid until the Starglass is taken; the seal is open until then', () => {
    const b = plan.vault.breach;
    for (let y = b.y; y < b.y + b.h; y++) expect(cellAt(grid, b.x, y)).not.toBe(CELL.EMPTY);
    const s = plan.vault.seal;
    for (let y = s.y; y < s.y + s.h; y++) expect(cellAt(grid, s.x, y)).toBe(CELL.EMPTY);
  });

  it('the boss stands in a 40-tile arena with its stages as hidden checkpoints, the forge\'s channels inside it', () => {
    const boss = entity('boss')[0];
    expect(boss.kind).toBe('ironcrown');
    expect(boss.arenaTo - boss.arenaFrom).toBe(40);
    for (const id of boss.stages ?? []) expect(entity('checkpoint').find((c) => c.id === id)?.hidden, id).toBe(true);
    for (const cx of plan.forge.channels) expect(cx > boss.arenaFrom && cx + 3 < boss.arenaTo, String(cx)).toBe(true);
  });

  it('matches its menu manifest; every card has an album entry; the chapter\'s achievements exist', () => {
    expect(LEVEL_META.find((m) => m.id === 'ch10')).toEqual(metaOf(level));
    for (const c of entity('card')) expect(CARDS.some((k) => k.id === c.id), c.id).toBe(true);
    expect(entity('card')).toHaveLength(7);
    for (const id of ['whisper', 'nighty-night', 'bush', 'disarmed']) expect(ACHIEVEMENTS.some((a) => a.id === id), id).toBe(true);
  });

  it('Bramble is found in the cloister, after its trigger, which sits inside the cloister ward', () => {
    expect(level.story?.unlocks?.[0]).toMatchObject({ alien: 'bramble', scripted: true });
    const cloister = entity('ward').find((w) => w.id === 'ward-cloister')!;
    expect(plan.reliquary.triggerX > cloister.from && plan.reliquary.triggerX < cloister.to).toBe(true);
    expect(getAlien('bramble').unlockChapter).toBe(10);
  });
});

describe('chapter 10 reachability', () => {
  const start: Pos = { x: level.playerStart.x, y: level.playerStart.y - 1 };
  // The rock pool swum (every form swims an Act 3 tank).
  const swimLevel = { ...level, water: entity('tank').map((t) => ({ x: t.x, w: t.w, surface: t.top, depth: t.bottom - t.top })) };
  const dial = storyAliens(10, []).map((id) => getAlien(id).reach);
  const any: Capabilities = dial.reduce<Capabilities>(
    (m, c) => {
      const out = { ...m } as Record<string, number | boolean | undefined>;
      for (const [k, v] of Object.entries(c)) out[k] = typeof v === 'number' ? Math.max(Number(out[k] ?? 0), v) : Boolean(out[k]) || Boolean(v);
      return out as unknown as Capabilities;
    },
    { ...HUMAN_CAPS, canSwim: true },
  );
  let human = new Set<string>();
  let all = new Set<string>();
  beforeAll(() => {
    human = reachableFrom(swimLevel, grid, start, { ...HUMAN_CAPS, canSwim: true });
    all = reachableFrom(swimLevel, grid, start, any);
  }, 60000);
  const has = (s: Set<string>, goal: Pos) => [-1, 0, 1].some((dy) => s.has(`${goal.x},${goal.y + dy}`));

  it('human Ben alone gets from the cliff road to the Starforge (stealth is never a wall)', () => {
    for (const cp of entity('checkpoint')) expect(has(human, { x: cp.x, y: cp.y - 1 }), cp.id).toBe(true);
  });

  it('every card can be reached with the aliens on the dial by now', () => {
    for (const c of entity('card')) expect(has(all, { x: c.x, y: c.y - 1 }), c.id).toBe(true);
  });

  it('the cloister\'s high arch and the chandelier card want the vine (or wings)', () => {
    for (const id of ['ch10-card-arch', 'ch10-card-chandelier']) {
      const c = entity('card').find((k) => k.id === id)!;
      expect(has(human, { x: c.x, y: c.y - 1 }), id).toBe(false);
    }
  });
});

describe('stealth', () => {
  const eye: Eye = { x: 100, y: 100, facing: 1, range: KEEP_SIGHT.range, halfAngle: KEEP_SIGHT.halfAngle };
  const clear = () => true;

  it('a guard sees ahead in his cone, not behind him, not past his range, not through walls', () => {
    expect(inSight(eye, { x: 160, y: 100 }, clear)).toBe(true);
    expect(inSight(eye, { x: 40, y: 100 }, clear)).toBe(false);
    expect(inSight(eye, { x: 100 + KEEP_SIGHT.range + 10, y: 100 }, clear)).toBe(false);
    expect(inSight(eye, { x: 160, y: 100 }, () => false)).toBe(false);
    // Right on top of him he notices, either side.
    expect(inSight(eye, { x: 90, y: 100 }, clear)).toBe(true);
    // Out of the cone's angle (far above his line).
    expect(inSight(eye, { x: 150, y: 20 }, clear)).toBe(false);
  });

  it('a tilted cone looks down into the yard', () => {
    const tilted: Eye = { ...eye, range: 200, halfAngle: 0.35, tilt: 0.6 };
    expect(inSight(tilted, { x: 200, y: 170 }, clear)).toBe(true);
    expect(inSight(tilted, { x: 200, y: 100 }, clear)).toBe(false);
  });

  it('suspicion fills faster up close, in torchlight and for a glowing form; hidden it drains', () => {
    expect(fillRate(10, 150)).toBeGreaterThan(fillRate(140, 150));
    const near = stepSuspicion(0, true, false, fillRate(10, 150), 1, 1, 100);
    const lit = stepSuspicion(0, true, false, fillRate(10, 150), 1, KEEP_SIGHT.torchlit, 100);
    const heat = stepSuspicion(0, true, false, fillRate(10, 150), FORM_VISIBILITY.heatblast, 1, 100);
    expect(lit).toBeGreaterThan(near);
    expect(heat).toBeGreaterThan(near);
    expect(stepSuspicion(0.5, true, true, fillRate(10, 150), 1, 1, 500)).toBeLessThan(0.5);
    expect(stepSuspicion(0.99, true, false, 1, 1, 1, 1000)).toBe(1);
  });

  it('Grey Matter is hard to see; XLR8 flat out is a blur; a rolling ball is loud', () => {
    expect(visibilityOf('greymatter', 0, false)).toBeLessThan(visibilityOf('ben', 0, false));
    expect(visibilityOf('xlr8', 400, false)).toBeLessThan(visibilityOf('xlr8', 0, false));
    expect(visibilityOf('ricochet', 0, true)).toBeGreaterThan(visibilityOf('ricochet', 0, false));
  });

  it('a takedown is a hit from behind on a guard who hasn\'t seen Ben, or any ambush on one not alerted', () => {
    const g = { x: 100, facing: 1 as const, suspicion: 0.2, alerted: false };
    expect(isTakedown(g, 80, false)).toBe(true);
    expect(isTakedown(g, 120, false)).toBe(false);
    expect(isTakedown({ ...g, suspicion: TAKEDOWN.maxSuspicion + 0.1 }, 80, false)).toBe(false);
    expect(isTakedown(g, 120, true)).toBe(true);
    expect(isTakedown({ ...g, alerted: true }, 80, true)).toBe(false);
    expect(fromFront(100, 1, 120)).toBe(true);
    expect(fromFront(100, -1, 120)).toBe(false);
  });

  it('a guard hears a distraction that lands near him, once, while it\'s fresh', () => {
    const n = { x: 200, y: 100, at: 1000, range: KEEP_DISTRACT.range, vertical: KEEP_DISTRACT.vertical };
    expect(hearsNoise(n, 200 - KEEP_DISTRACT.range + 10, 100, 1100, -Infinity, KEEP_NOISE_MS)).toBe(true);
    // Too far across, too far up (a wall walk above the yard), too old, or already checked.
    expect(hearsNoise(n, 200 - KEEP_DISTRACT.range - 10, 100, 1100, -Infinity, KEEP_NOISE_MS)).toBe(false);
    expect(hearsNoise(n, 200, 100 - KEEP_DISTRACT.vertical - 4, 1100, -Infinity, KEEP_NOISE_MS)).toBe(false);
    expect(hearsNoise(n, 200, 100, 1000 + KEEP_NOISE_MS + 1, -Infinity, KEEP_NOISE_MS)).toBe(false);
    expect(hearsNoise(n, 200, 100, 1100, 1000, KEEP_NOISE_MS)).toBe(false);
    // A newer noise is heard again.
    expect(hearsNoise({ ...n, at: 1500 }, 200, 100, 1600, 1000, KEEP_NOISE_MS)).toBe(true);
    // A fight carries up and down.
    expect(hearsNoise({ ...n, vertical: Infinity }, 200, -400, 1100, -Infinity, KEEP_NOISE_MS)).toBe(true);
  });

  it('the radio\'s first chatter is the distraction tip', () => {
    expect(CH10_RADIO[0].text).toContain('THROW SOMETHING');
    for (const l of CH10_RADIO) expect(['max', 'gwen']).toContain(l.who);
  });
});

describe('IRONCROWN', () => {
  it('has three stages, and a retry starts inside its stage', () => {
    expect(stageFor(1)).toBe(0);
    expect(stageFor(IRONCROWN.stageAt[1])).toBe(1);
    expect(stageFor(IRONCROWN.stageAt[2])).toBe(2);
    for (const s of [0, 1, 2] as const) expect(stageFor(stageStartHp(s) / IRONCROWN.maxHp)).toBe(s);
  });

  it('his shield stops light hits from the front; heavy ones break his guard; a snag tears it away; behind always lands', () => {
    const base = { shielded: true, front: true, heavy: false, snag: false, staggered: false, coreOpen: false };
    expect(resolveHit(base).multiplier).toBe(0);
    expect(resolveHit({ ...base, heavy: true }).guardBreak).toBe(true);
    expect(resolveHit({ ...base, snag: true }).disarm).toBe(true);
    expect(resolveHit({ ...base, front: false }).multiplier).toBe(IRONCROWN.multiplier.behind);
    expect(resolveHit({ ...base, staggered: true }).multiplier).toBe(IRONCROWN.multiplier.staggered);
    expect(resolveHit({ ...base, shielded: false }).multiplier).toBe(IRONCROWN.multiplier.front);
    expect(resolveHit({ ...base, shielded: false, coreOpen: true }).multiplier).toBe(IRONCROWN.multiplier.core);
  });

  it('his moves cycle through each stage\'s list; stage 3 has STARFALL and the thrown blade', () => {
    expect(moveAt(0, 0)).toBe(IRONCROWN.challenge[0]);
    expect(moveAt(0, IRONCROWN.challenge.length)).toBe(IRONCROWN.challenge[0]);
    expect(IRONCROWN.starfallMoves).toContain('starfall');
    expect(IRONCROWN.starfallMoves).toContain('blade');
    expect(IRONCROWN.forgeMoves).toContain('arc');
  });

  it('the forge\'s channels flare nearest Ben first', () => {
    expect(channelOrder([10, 20, 30], 29)[0]).toBe(2);
    expect(channelOrder([10, 20, 30], 9)[0]).toBe(0);
  });

  it('the ending sends the cues the boss acts on', () => {
    const cues = (level.story?.outro ?? []).map((l) => l.cue).filter(Boolean);
    expect(cues).toEqual([...ENDING_CUES]);
  });
});

describe('chapter 10 lines', () => {
  it('every line fits the dialogue box', () => {
    for (const l of [...CH10_JOB, ...CH10_TRAP, ...CH10_SEARCH, ...CH10_GLASS, ...IRONCROWN_INTRO, ...(level.story?.outro ?? [])]) expect(l.text.length, l.text).toBeLessThanOrEqual(140);
  });
});
