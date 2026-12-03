import type { Line } from '../../../scenes/level/story/Dialogue';

/**
 * NIGHTFALL's fight: the original cast speaks (the Thousand, IRONCROWN). The
 * flagship itself has no voice here.
 *
 * SLOT (owner): the villain's broadcast at the fight's start and at each stage
 * (GAME_DESIGN.md, "Chapter 12": he is heard, never seen), played before the
 * lines below; empty slots play nothing.
 */
export const NF_INTRO_SLOT: readonly Line[] = [];
export const NF_FALL_SLOT: readonly Line[] = [];
export const NF_ZENITH_SLOT: readonly Line[] = [];

export const NF_INTRO: readonly Line[] = [
  ...NF_INTRO_SLOT,
  { who: 'thousand', text: 'THE SIPHON. IT DRINKS OUR STAR THROUGH THOSE LENSES.', ms: 2600 },
  { who: 'ironcrown', text: 'BREAK ITS EYES. I WILL HOLD ITS GAZE OFF YOU.', ms: 2400 },
];
export const NF_AGAIN: readonly Line[] = [{ who: 'ironcrown', text: 'AGAIN. TOGETHER.', ms: 1400 }];
export const NF_FALL: readonly Line[] = [
  ...NF_FALL_SLOT,
  { who: 'thousand', text: 'IT TEARS ITSELF LOOSE! HOLD ON!', ms: 2000 },
  { who: 'ironcrown', text: 'ITS HEARTS BURN IN ITS BACK. STRIKE WHEN THEY OPEN!', ms: 2400 },
];
export const NF_ZENITH: readonly Line[] = [
  ...NF_ZENITH_SLOT,
  { who: 'thousand', text: 'LITTLE WATCH. WE KEPT ONE MORE SHAPE: THE GIANTS WHO BUILT OUR SHELL.', ms: 3000 },
  { who: 'thousand', text: 'ZENITH. STAND UP.', ms: 1800 },
];
export const NF_FINAL: readonly Line[] = [{ who: 'ironcrown', text: 'ITS CORE IS BARE! I HOLD THE BLADE. STRIKE IT!', ms: 2200 }];
