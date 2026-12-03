import type { FormDefinition } from './types';
import { DIAMONDHEAD_FORM } from './diamondhead';
import { FOURARMS_FORM } from './fourarms';
import { GHOSTFREAK_FORM } from './ghostfreak';
import { GREYMATTER_FORM } from './greymatter';
import { HEATBLAST_FORM } from './heatblast';
import { HUMAN_FORM } from './human';
import { RIPJAWS_FORM } from './ripjaws';
import { RICOCHET_FORM } from './ricochet';
import { BRAMBLE_FORM } from './bramble';
import { STINKFLY_FORM } from './stinkfly';
import { UPGRADE_FORM } from './upgrade';
import { WILDMUTT_FORM } from './wildmutt';
import { XLR8_FORM } from './xlr8';
import { ZENITH_FORM } from './zenith';

/**
 * Every alien the Omnitrix can become, in dial order. Adding an alien = one new
 * module in src/aliens/ + one line here; Player, Omnitrix, HUD, touch controls,
 * music and the asset map all read from this list.
 */
const ALIENS: readonly FormDefinition[] = [HEATBLAST_FORM, FOURARMS_FORM, XLR8_FORM, WILDMUTT_FORM, STINKFLY_FORM, UPGRADE_FORM, DIAMONDHEAD_FORM, GHOSTFREAK_FORM, GREYMATTER_FORM, RIPJAWS_FORM, RICOCHET_FORM, BRAMBLE_FORM];

/**
 * Forms the story lends Ben for one fight and takes back after: never on the dial between levels, never saved,
 * never collected (no ALIEN FILES page, no misfire lines). Their art comes with their chapter. Chapter 12's ZENITH.
 */
const STORY_FORMS: readonly FormDefinition[] = [ZENITH_FORM];

const BY_ID = new Map([...ALIENS, ...STORY_FORMS].map((a) => [a.id, a]));

export function getAlien(id: string): FormDefinition {
  const alien = BY_ID.get(id);
  if (!alien) throw new Error(`Unknown alien: ${id}`);
  return alien;
}

export function hasAlien(id: string): boolean {
  return BY_ID.has(id);
}

/** Every alien on the dial, in dial order (story forms aren't). */
export function allAliens(): readonly FormDefinition[] {
  return ALIENS;
}

/** The forms the story lends for one fight (`STORY_FORMS`). */
export function storyForms(): readonly FormDefinition[] {
  return STORY_FORMS;
}

/** Human Ben or any alien. */
export function getForm(id: string): FormDefinition {
  return id === HUMAN_FORM.id ? HUMAN_FORM : getAlien(id);
}

/** Aliens the watch has by the start of a chapter, in dial order. */
export function aliensUnlockedBy(chapter: number): string[] {
  return ALIENS.filter((a) => a.unlockChapter > 0 && a.unlockChapter <= chapter).map((a) => a.id);
}

export { HUMAN_FORM };
