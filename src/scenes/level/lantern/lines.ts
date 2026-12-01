import type { Line } from '../story/Dialogue';

/**
 * Chapter 11's dialogue (the game's own). Max and Gwen stay with the skiff at
 * the dock and talk to Ben over the radio; LONGWATCH and the Thousand speak
 * with portraits painted in code.
 */

/** THE CROSSING's lift-off from Ravenspire at dawn: the Vigil's skiff, never flown in four hundred years. */
export const CH11_LAUNCH: readonly Line[] = [
  { who: 'max', text: 'FORTY-EIGHT HOURS. THE VIGIL KEPT THIS BOAT FOR FOUR HUNDRED YEARS. NOBODY EVER FLEW IT.', ms: 3000, mood: 'neutral' },
  { who: 'gwen', text: 'THAT IS NOT REASSURING, GRANDPA.', ms: 1800, mood: 'shocked' },
  { who: 'ben', text: 'I\'LL RIDE UP FRONT. ANYTHING IN THE WAY, I BLAST IT.', ms: 2200, mood: 'happy' },
  { who: 'max', text: 'STEER WITH THE STICK. THE RINGS ARE THE SAFE LANES. AND BEN... DUCK.', ms: 2600, mood: 'neutral' },
];

/** The cold open, on the dock: the skiff has landed on the shell of the Lantern. */
export const CH11_DOCK: readonly Line[] = [
  { who: 'max', text: 'LANDED. MOSTLY. THE VIGIL\'S LITTLE BOAT FLIES BETTER THAN IT LOOKS.', ms: 2600, mood: 'neutral' },
  { who: 'gwen', text: 'THE STARGLASS SAYS THIS IS IT. THE WATCH WAS MADE IN THERE.', ms: 2400, mood: 'neutral' },
  { who: 'ben', text: 'IN A GIANT BRASS BALL. AROUND A STAR. NORMAL. ANYBODY HOME?', ms: 2400, mood: 'happy', cue: 'echo' },
  { who: 'ben', text: '...WAIT. THE WATCH JUST SKIPPED.', ms: 1800, mood: 'shocked', cue: 'skip' },
  { who: 'gwen', text: 'BEN, IT SKIPPED SIXTEEN HOURS. TIME RUNS WEIRD THIS CLOSE TO A STAR.', ms: 2800, mood: 'shocked' },
  { who: 'max', text: 'THEN WE DON\'T DAWDLE. GWEN AND I KEEP THE SKIFF READY. YOU FIND WHOEVER BUILT THAT THING.', ms: 3200, mood: 'neutral' },
  { who: 'ben', text: 'ON IT. HOW HARD CAN IT BE?', ms: 1600, mood: 'happy', cue: 'pulse' },
];

/** The first pulse lands and every machine on the shell turns toward Ben. */
export const CH11_FIRST_PULSE: readonly Line[] = [
  { who: 'ben', text: 'AND NOW IT\'S BEEPING AT THE ROBOTS. GREAT.', ms: 2000, mood: 'shocked' },
  { who: 'gwen', text: 'EVERY TIME IT PULSES THEY HEAR WHERE YOU ARE. MOVE BETWEEN THE BEATS.', ms: 3000, mood: 'neutral' },
];

/** Through the gate: the reveal of the inside. */
export const CH11_REVEAL: readonly Line[] = [
  { who: 'ben', text: 'WHOA.', ms: 1400, mood: 'shocked' },
  { who: 'gwen', text: 'BEN, WHAT DO YOU SEE?', ms: 1600, mood: 'neutral' },
  { who: 'ben', text: 'THE GROUND GOES UP. LIKE, ALL THE WAY UP. AND OVER. THERE\'S A STAR IN THE MIDDLE OF IT.', ms: 3200, mood: 'happy' },
  { who: 'max', text: 'A HOLLOW WORLD. I\'VE HEARD STORIES. I NEVER THOUGHT ANYONE ACTUALLY BUILT ONE.', ms: 3000, mood: 'neutral' },
];

/** Max and Gwen on the radio as Ben passes spots, inside. */
export const CH11_FURNACES: readonly Line[] = [
  { who: 'gwen', text: 'THE COUNTDOWN\'S RUNNING FASTER THE DEEPER YOU GO. KEEP MOVING.', ms: 2600, mood: 'neutral' },
  { who: 'ben', text: 'I AM MOVING. THE ROBOTS ARE ALSO MOVING. AT ME.', ms: 2200, mood: 'neutral' },
];

export const CH11_TUBE: readonly Line[] = [
  { who: 'max', text: 'THAT TUBE POINTS STRAIGHT AT THE STAR. I THINK IT\'S A... DOORBELL.', ms: 2600, mood: 'neutral' },
  { who: 'ben', text: 'A DOORBELL THAT FIRES YOU ACROSS A HOLLOW PLANET. COOLEST DOORBELL EVER.', ms: 2800, mood: 'happy' },
];

/** Max and Gwen's chatter in a calm stretch (no machine close). */
export const CH11_RADIO: readonly Line[] = [
  { who: 'gwen', text: 'GRANDPA SAYS THE SKIFF\'S ENGINE SOUNDS LIKE A KETTLE. HE MEANS IT AS A COMPLIMENT.', ms: 3000, mood: 'neutral' },
  { who: 'max', text: 'WHOEVER MADE THIS PLACE LIKED BRASS. AND RIVETS. AND STAIRS.', ms: 2600, mood: 'neutral' },
  { who: 'gwen', text: 'IF YOU MEET THE WATCH\'S MAKER, BE POLITE. WE NEED A FAVOUR.', ms: 2600, mood: 'neutral' },
];

/** Into the Heart: the watch takes over the dial. */
export const CH11_HEART_LINES: readonly Line[] = [
  { who: 'ben', text: 'THE DIAL\'S SPINNING ON ITS OWN. I\'M NOT DOING THIS.', ms: 2200, mood: 'shocked' },
  { who: 'gwen', text: 'IT\'S PICKING FOR YOU. ROLL WITH IT, BEN. LITERALLY.', ms: 2400, mood: 'neutral' },
];

/**
 * The ending (GAME_DESIGN.md, Chapter 11, beat 8): LONGWATCH kneels, his lamp opens and the Thousand pour out.
 * Then the star dims: a fleet has followed the watch's broadcast here.
 */
export const CH11_OUTRO: readonly Line[] = [
  { who: 'longwatch', text: 'I COULD NOT... LET IT REACH THEM.', ms: 2400, cue: 'open' },
  { who: 'thousand', text: 'PEACE, OLD FRIEND. YOU KEPT US SAFE A LONG TIME.', ms: 2600 },
  { who: 'ben', text: 'HE HAD PEOPLE IN HIS HEAD. LITTLE GLOWY PEOPLE.', ms: 2200, mood: 'shocked' },
  { who: 'thousand', text: 'WE ARE THE THOUSAND. WE MADE THE WATCH. WE ARE SORRY IT HAS BEEN SO MUCH TROUBLE.', ms: 3200, cue: 'gather' },
  { who: 'ben', text: 'CAN YOU MAKE IT STOP COUNTING? IT\'S BEEN A REALLY LONG WEEK.', ms: 2400, mood: 'neutral' },
  { who: 'thousand', text: 'WE CAN. IT WILL TAKE TIME, HERE AT THE HEART. HOLD IT STILL.', ms: 2600, cue: 'hold' },
  { who: 'thousand', text: '...BUT THE WATCH HAS BEEN SHOUTING ACROSS THE STARS. SOMEONE HAS BEEN LISTENING.', ms: 3200, cue: 'dim' },
  { who: 'gwen', text: 'BEN! THE STAR\'S GOING DARK. SOMETHING\'S IN FRONT OF IT. A LOT OF SOMETHINGS.', ms: 2800, mood: 'shocked', cue: 'fleet' },
  { who: 'max', text: 'SHIPS. HUNDREDS OF THEM. I KNOW THOSE SHIPS.', ms: 2400, mood: 'neutral' },
  { who: 'ben', text: '...VILGAX.', ms: 1800, mood: 'shocked', cue: 'count' },
];
