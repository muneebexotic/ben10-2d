import { describe, expect, it } from 'vitest';
import { allAliens } from '../src/aliens/registry';
import { GAME_OVER_TIPS, tipsFor } from '../src/ui/gameOverTips';

describe('Game Over tips', () => {
  it('every chapter has tips before any alien is on the dial', () => {
    for (const chapter of [1, 2, 3, 4]) expect(tipsFor(chapter, []).length, `chapter ${chapter}`).toBeGreaterThanOrEqual(3);
  });

  it('a tip that names an alien waits until that alien is on the dial', () => {
    for (const tip of GAME_OVER_TIPS) {
      for (const alien of allAliens()) {
        if (tip.text.includes(alien.name)) expect(tip.needs, tip.text).toBe(alien.id);
      }
    }
  });

  it('Chapter 12 has tips of its own, and each of its boss stages has its own', () => {
    expect(tipsFor(12, []).filter((t) => t.chapters?.includes(12)).length).toBeGreaterThanOrEqual(3);
    for (const cp of ['cp-siphon', 'cp-fall', 'cp-zenith']) {
      const here = tipsFor(12, ['heatblast'], cp);
      expect(here.length, cp).toBeGreaterThanOrEqual(2);
      // Only the stage's own: no tip about human Ben or a form the stage doesn't hold.
      for (const t of here) expect(t.checkpoints, t.text).toContain(cp);
    }
  });

  it('every chapter has tips of its own, and every boss stage and ride from Chapter 5 on has its own', () => {
    for (let chapter = 1; chapter <= 12; chapter++) {
      expect(GAME_OVER_TIPS.filter((t) => t.chapters?.includes(chapter) && !t.needs).length, `chapter ${chapter}`).toBeGreaterThanOrEqual(1);
    }
    const stages: [number, string[]][] = [
      [5, ['cp-dive']],
      [6, ['cp-towertop']],
      [7, ['cp-moonpool', 'cp-drydock', 'cp-maelstrom']],
      [8, ['cp-bigtop', 'cp-highwire', 'cp-bighead']],
      [11, ['cp-crossing', 'cp-heart', 'cp-longwatch', 'cp-turning', 'cp-lightsout']],
    ];
    for (const [chapter, cps] of stages) {
      for (const cp of cps) {
        const here = tipsFor(chapter, [], cp);
        expect(here.length, `${chapter} ${cp}`).toBeGreaterThanOrEqual(2);
        for (const t of here) expect(t.checkpoints, t.text).toContain(cp);
      }
    }
  });

  it("a stage's tips never show anywhere else, and a checkpoint with none gets the chapter's", () => {
    const zenith = GAME_OVER_TIPS.filter((t) => t.checkpoints?.includes('cp-zenith'));
    for (const cp of [null, 'cp-siege', 'cp-spine', 'cp-siphon']) for (const t of zenith) expect(tipsFor(12, [], cp)).not.toContain(t);
    expect(tipsFor(12, [], 'cp-spine')).toEqual(tipsFor(12, []));
  });

  it('tips only reach the chapters they name', () => {
    const striker = GAME_OVER_TIPS.find((t) => t.text.startsWith('STRIKERS'))!;
    expect(tipsFor(3, ['heatblast', 'stinkfly'])).not.toContain(striker);
    expect(tipsFor(1, [])).toContain(striker);
  });
});
