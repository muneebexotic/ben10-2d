import { CHAPTER_1 } from '../../src/levels/chapter1';
import { CHAPTER_2 } from '../../src/levels/chapter2';
import { CHAPTER_3 } from '../../src/levels/chapter3';
import { CHAPTER_4 } from '../../src/levels/chapter4';
import { CHAPTER_5 } from '../../src/levels/chapter5';
import { CHAPTER_6 } from '../../src/levels/chapter6';
import { CHAPTER_7 } from '../../src/levels/chapter7';
import { CHAPTER_8 } from '../../src/levels/chapter8';
import { CHAPTER_9 } from '../../src/levels/chapter9';
import { CHAPTER_10 } from '../../src/levels/chapter10';
import { CHAPTER_11 } from '../../src/levels/chapter11';
import { CHAPTER_12 } from '../../src/levels/chapter12';
import type { LevelData } from '../../src/levels/types';

/** Every story level's data (the game loads each with its chapter's chunk; tests import them directly). */
export const STORY_LEVELS: readonly LevelData[] = [CHAPTER_1, CHAPTER_2, CHAPTER_3, CHAPTER_4, CHAPTER_5, CHAPTER_6, CHAPTER_7, CHAPTER_8, CHAPTER_9, CHAPTER_10, CHAPTER_11, CHAPTER_12];

export function storyLevel(id: string): LevelData {
  const level = STORY_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
}
