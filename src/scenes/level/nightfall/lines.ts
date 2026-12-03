import type { Line } from '../story/Dialogue';

/**
 * Chapter 12's dialogue. The original cast speaks here: IRONCROWN (Chapter 10's
 * knight, now at Ben's side) and THE THOUSAND (the watch's makers).
 *
 * SLOTS: each `*_SLOT` array is left empty for the owner to fill with the
 * family's and the villain's lines (GAME_DESIGN.md, "Chapter 12", has the
 * draft beats). The story plays a slot before or after the original lines as
 * noted; an empty slot just plays nothing, so the chapter runs either way.
 */

// ---------------------------------------------------------------- The cold open, THE DIMMING (at the siege's start)

/** The Thousand at the Heart: the countdown can be stopped, but it takes an hour. Cue 'hour' sets the clock to 1:00:00. */
export const CH12_OPEN: readonly Line[] = [
  { who: 'thousand', text: 'LITTLE WATCH. WE CAN STOP THE COUNTDOWN. IT TAKES ONE HOUR.', ms: 2800, cue: 'hour' },
  { who: 'thousand', text: 'BUT THE FLEET HAS FOUND US. SOMETHING OUT THERE IS DRINKING OUR STAR.', ms: 3000, cue: 'dim' },
  { who: 'thousand', text: 'HOLD THEM BACK FOR ONE HOUR. THE LANTERN WILL FIGHT BESIDE YOU.', ms: 2800, cue: 'pods' },
];
/** SLOT (owner): the family's and the villain's lines in the cold open, played after CH12_OPEN (the draft: the broadcast demands the watch; Ben's answer). */
export const CH12_OPEN_SLOT: readonly Line[] = [];

/** The first rally pulse: the Lantern's light lances the fleet's machines. */
export const CH12_RALLY: readonly Line[] = [
  { who: 'thousand', text: 'THE LANTERN REMEMBERS YOU. EVERY PULSE NOW, ITS LIGHT STRIKES THEIR MACHINES.', ms: 3000 },
];

// ---------------------------------------------------------------- THE HANGAR

/** SLOT (owner): the radio call from the skiff as Ben steps out through the gate (the draft: pinned at the hangar). */
export const CH12_GATE_SLOT: readonly Line[] = [];

/** IRONCROWN steps out of the skiff's hold. Cue 'hold' opens it; cue 'kneel' has him salute. */
export const CH12_HANGAR: readonly Line[] = [
  { who: 'ironcrown', text: 'A KNIGHT DOES NOT SEND A CHILD INTO A STAR ALONE.', ms: 2600, cue: 'hold' },
  { who: 'ironcrown', text: 'I RODE IN YOUR CARGO HOLD FROM RAVENSPIRE. THE VIGIL IS VERY GOOD AT WAITING.', ms: 3000 },
  { who: 'ironcrown', text: 'I SWORE AN OATH FOR THE DAY THE STAR\'S MAKER CAME. THIS IS THAT DAY.', ms: 3000, cue: 'kneel' },
  { who: 'ironcrown', text: 'WHEN THIS IS DONE, WE WILL SPEAK OF THAT WATCH. UNTIL THEN, MY BLADE IS YOURS.', ms: 3200 },
];
/** SLOT (owner): Ben's answers in the hangar, played after CH12_HANGAR. */
export const CH12_HANGAR_SLOT: readonly Line[] = [];

/** The team-up, the first time it lands. */
export const CH12_TEAMUP: readonly Line[] = [
  { who: 'ironcrown', text: 'STRIKE WHEN I STRIKE, AND WE STRIKE AS ONE!', ms: 2200 },
];

// ---------------------------------------------------------------- THE RUN

/** SLOT (owner): the lines aboard the skiff before THE RUN (the draft: Max flies it through the fleet). */
export const CH12_RUN_SLOT: readonly Line[] = [];
/** IRONCROWN aboard, before the ride. */
export const CH12_RUN: readonly Line[] = [
  { who: 'ironcrown', text: 'THE BLACK SHIP. ITS BAY IS OPEN TO TAKE IN ITS OWN. WE GO IN WITH THEM.', ms: 3000 },
];

// ---------------------------------------------------------------- NIGHTFALL

/** Landing in the flagship's bay. */
export const CH12_BAY: readonly Line[] = [
  { who: 'ironcrown', text: 'THEIR DOORS ARE SEALED WITH POWER. GUARD MY BACK, AND I WILL OPEN THEM.', ms: 3000 },
];
/** IRONCROWN at a door: forcing it, and when it gives. */
export const CH12_DOOR_START: readonly Line[] = [{ who: 'ironcrown', text: 'HOLD THEM OFF! THIS WILL TAKE A MOMENT!', ms: 2000 }];
export const CH12_DOOR_OPEN: readonly Line[] = [{ who: 'ironcrown', text: 'IT GIVES! ONWARD!', ms: 1600 }];
/** The first siphon lens. */
export const CH12_LENS: readonly Line[] = [
  { who: 'thousand', text: 'THOSE LENSES DRINK OUR LIGHT. BREAK THEM WHEN THEY OPEN, AND THE LIGHT COMES BACK.', ms: 3000 },
];

// ---------------------------------------------------------------- The ending (after NIGHTFALL falls)

/** The fall, the hour, the knight's farewell. Cue 'stop' stops the countdown at 00:00:01; 'green' turns the watch face green. */
export const CH12_OUTRO: readonly Line[] = [
  { who: 'thousand', text: 'THE HOUR IS DONE. THE COUNTDOWN IS STOPPED. WITH ONE SECOND TO SPARE.', ms: 3000, cue: 'stop' },
  { who: 'thousand', text: 'THE WATCH IS YOURS NOW, LITTLE ONE. IT WILL NOT COUNT AGAIN.', ms: 2800, cue: 'green' },
  { who: 'ironcrown', text: 'THE VIGIL\'S WATCH IS ENDED. YOURS HAS ONLY BEGUN.', ms: 2800 },
  { who: 'ironcrown', text: 'WE WILL SPEAK OF THE WATCH ANOTHER DAY. GO HOME. YOU HAVE EARNED IT.', ms: 3000 },
];
/** SLOT (owner): the villain's last broadcast, played before CH12_OUTRO (the draft: the fleet pulls back). */
export const CH12_OUTRO_BEFORE_SLOT: readonly Line[] = [];
/** SLOT (owner): the family's lines at the end, played after CH12_OUTRO (the draft: home to the campsite). */
export const CH12_OUTRO_AFTER_SLOT: readonly Line[] = [];

/** The cold open as played: the original lines, then the owner's slot. */
export const CH12_OPEN_ALL: readonly Line[] = [...CH12_OPEN, ...CH12_OPEN_SLOT];
/** The ending as played. */
export const CH12_OUTRO_ALL: readonly Line[] = [...CH12_OUTRO_BEFORE_SLOT, ...CH12_OUTRO, ...CH12_OUTRO_AFTER_SLOT];
