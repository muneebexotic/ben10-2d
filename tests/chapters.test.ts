import { describe, expect, it } from 'vitest';
import { ACTS, CHAPTERS, chapterForLevel, chapterState, defaultChapterIndex, titleRevealed } from '../src/levels/chapters';
import { storyLevel } from './support/levels';
import { hasAlien } from '../src/aliens/registry';
import { SILHOUETTE_KEYS } from '../src/scenes/preload/silhouettes';

describe('chapter catalogue', () => {
  it('covers the twelve chapters of GAME_DESIGN.md in four acts', () => {
    expect(CHAPTERS.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(CHAPTERS.map((c) => c.act))).toEqual(new Set([1, 2, 3, 4]));
    for (const c of CHAPTERS) expect(ACTS[c.act]).toBeTruthy();
  });

  it('every built chapter points at a real level', () => {
    for (const c of CHAPTERS.filter((c) => c.levelId)) expect(storyLevel(c.levelId!).chapter).toBe(c.number);
    expect(chapterForLevel('ch1')?.title).toBe('CAMP CRASH');
  });

  it('every silhouette on a locked card can be drawn', () => {
    for (const c of CHAPTERS) {
      // 'umbra' (Chapter 9's eclipse), 'omnitrix' (Chapter 11's countdown) and 'nightfall' (Chapter 12's flagship) are drawn shapes, not sprites.
      for (const id of c.cast) expect(hasAlien(id) || id in SILHOUETTE_KEYS || id === 'omnitrix' || id === 'umbra' || id === 'nightfall', `${c.number}: ${id}`).toBe(true);
    }
  });

  it('teases fit on a card', () => {
    for (const c of CHAPTERS) expect(c.tease.length, c.tease).toBeLessThanOrEqual(48);
  });
});

describe('chapter unlocks', () => {
  it('Chapter 1 is always open; Road Trip, Dr. Animo, Kevin 11, Bounty Hunters, Magic, The Plumbers, Cacklejack, Umbra, The Iron Vigil, Self-Destruct and Nightfall open in turn; unbuilt chapters are coming soon', () => {
    expect(chapterState(CHAPTERS[0], [])).toBe('open');
    expect(chapterState(CHAPTERS[1], [])).toBe('locked');
    expect(chapterState(CHAPTERS[1], ['ch1'])).toBe('open');
    expect(chapterState(CHAPTERS[2], ['ch1'])).toBe('locked');
    expect(chapterState(CHAPTERS[2], ['ch1', 'ch2'])).toBe('open');
    expect(chapterState(CHAPTERS[3], ['ch1', 'ch2'])).toBe('locked');
    expect(chapterState(CHAPTERS[3], ['ch1', 'ch2', 'ch3'])).toBe('open');
    expect(chapterState(CHAPTERS[4], ['ch1', 'ch2', 'ch3'])).toBe('locked');
    expect(chapterState(CHAPTERS[4], ['ch1', 'ch2', 'ch3', 'ch4'])).toBe('open');
    expect(chapterState(CHAPTERS[5], ['ch1', 'ch2', 'ch3', 'ch4'])).toBe('locked');
    expect(chapterState(CHAPTERS[5], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'])).toBe('open');
    expect(chapterState(CHAPTERS[6], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'])).toBe('locked');
    expect(chapterState(CHAPTERS[6], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'])).toBe('open');
    expect(chapterState(CHAPTERS[7], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'])).toBe('locked');
    expect(chapterState(CHAPTERS[7], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'])).toBe('open');
    expect(chapterState(CHAPTERS[8], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'])).toBe('locked');
    expect(chapterState(CHAPTERS[8], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8'])).toBe('open');
    expect(chapterState(CHAPTERS[9], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8'])).toBe('locked');
    expect(chapterState(CHAPTERS[9], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'])).toBe('open');
    expect(chapterState(CHAPTERS[10], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'])).toBe('locked');
    expect(chapterState(CHAPTERS[10], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10'])).toBe('open');
    expect(chapterState(CHAPTERS[11], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10'])).toBe('locked');
    expect(chapterState(CHAPTERS[11], ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11'])).toBe('open');
    // Every chapter is built now: one with no level yet still reads as coming soon.
    expect(chapterState({ ...CHAPTERS[11], levelId: null }, ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11'])).toBe('soon');
  });

  it('a built chapter opens once the one before it is done', () => {
    const fakeCh2 = { ...CHAPTERS[1], levelId: 'ch2' };
    expect(chapterState(fakeCh2, [])).toBe('locked');
    expect(chapterState(fakeCh2, ['ch1'])).toBe('open');
  });

  it('only reveals the next chapter title once the one before it is done', () => {
    expect(titleRevealed(CHAPTERS[0], [])).toBe(true);
    expect(titleRevealed(CHAPTERS[1], [])).toBe(false);
    expect(titleRevealed(CHAPTERS[1], ['ch1'])).toBe(true);
    expect(titleRevealed(CHAPTERS[2], ['ch1'])).toBe(false);
  });

  it('opens on the first unfinished chapter, or the last one cleared', () => {
    expect(defaultChapterIndex([])).toBe(0);
    expect(defaultChapterIndex(['ch1'])).toBe(1);
    expect(defaultChapterIndex(['ch1', 'ch2'])).toBe(2);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3'])).toBe(3);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4'])).toBe(4);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5'])).toBe(5);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'])).toBe(6);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'])).toBe(7);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8'])).toBe(8);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'])).toBe(9);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10'])).toBe(10);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11'])).toBe(11);
    expect(defaultChapterIndex(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11', 'ch12'])).toBe(11);
  });
});
