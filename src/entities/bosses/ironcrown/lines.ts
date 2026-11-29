import type { Line } from '../../../scenes/level/story/Dialogue';

/** IRONCROWN's lines (the game's own). */
export const IRONCROWN_INTRO: readonly Line[] = [
  { who: 'ironcrown', text: 'FOUR HUNDRED YEARS THE VIGIL HAS KEPT THIS STAR. AND A CHILD WALKS IN AND TAKES ITS EYE.', ms: 3400 },
  { who: 'ironcrown', text: 'A STAR THAT CAN UNMAKE A WORLD, ON THE WRIST OF A BOY. GIVE ME THE WATCH.', ms: 3000 },
  { who: 'ben', text: 'IT\'S COUNTING DOWN. YOU REALLY WANT A WATCH THAT\'S COUNTING DOWN?', ms: 2600, mood: 'neutral' },
  { who: 'ironcrown', text: 'THEN I WILL HOLD IT WHEN IT STRIKES. EN GARDE.', ms: 2200 },
];

export const IRONCROWN_AGAIN: readonly Line[] = [{ who: 'ironcrown', text: 'AGAIN, BOY. THE VIGIL IS PATIENT.', ms: 1800 }];

export const IRONCROWN_FORGE: readonly Line[] = [{ who: 'ironcrown', text: 'WAKE, STARFORGE! BURN THE THIEF!', ms: 2000 }];

export const IRONCROWN_STARFALL: readonly Line[] = [{ who: 'ironcrown', text: 'IF THE STAR WILL NOT COME TO ME... I WILL BECOME IT.', ms: 2400 }];

export const IRONCROWN_DISARMED: readonly string[] = ['MY SHIELD!', 'A WEED! A WEED TOOK MY SHIELD!', 'GIVE THAT BACK!'];
