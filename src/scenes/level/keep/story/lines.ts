import type { Line } from '../../story/Dialogue';

/**
 * Chapter 10's dialogue (the game's own). Max and Gwen talk to Ben over the
 * radio from the boat for most of the chapter; IRONCROWN and a squire speak
 * with portraits painted from their rigs.
 */

/** THE JOB: the plan on the heist board, the split. */
export const CH10_JOB: readonly Line[] = [
  { who: 'max', text: 'SIXTY-ONE HOURS ON THE WATCH. HERE\'S THE JOB.', ms: 2400, mood: 'neutral' },
  { who: 'max', text: 'ONE: THE CAUSEWAY, BEFORE THE TIDE. TWO: OVER THE SEA WALL. THREE: THE VAULT. FOUR: THE STARGLASS. FIVE: OUT BY THE SEA GATE.', ms: 4200, mood: 'neutral' },
  { who: 'gwen', text: 'WE\'RE ROBBING A CASTLE.', ms: 1800, mood: 'shocked' },
  { who: 'max', text: 'WE\'RE BORROWING A LENS. THE ONLY THING ON EARTH THAT KNOWS WHERE YOUR WATCH WAS MADE.', ms: 3200, mood: 'neutral' },
  { who: 'ben', text: 'FROM KNIGHTS. WITH SWORDS.', ms: 1800, mood: 'shocked' },
  { who: 'max', text: 'QUIETLY. GWEN AND I TAKE THE BOAT ROUND TO THE SEA GATE. YOU GO OVER THE WALL. YOU\'RE THE SMALLEST.', ms: 3400, mood: 'neutral' },
  { who: 'max', text: 'AND THE WATCH IS WHAT THEY WANT. SO DON\'T LET THEM SEE IT.', ms: 2600, mood: 'neutral' },
  { who: 'ben', text: 'SNEAKY. I CAN DO SNEAKY. I\'M BASICALLY A NINJA.', ms: 2200, mood: 'happy' },
  { who: 'gwen', text: 'YOU TRIPPED OVER A CAT THIS MORNING.', ms: 2000, mood: 'neutral' },
];

/** On the radio at the foot of the sea wall. */
export const CH10_WALL: readonly Line[] = [
  { who: 'gwen', text: 'WE\'RE AT THE SEA GATE. HOW\'S THE NINJA?', ms: 2200, mood: 'neutral' },
  { who: 'ben', text: 'NINJA-ING. QUIETLY. STOP TALKING.', ms: 1800, mood: 'neutral' },
];

/** The trap in the cloister. */
export const CH10_TRAP: readonly Line[] = [
  { who: 'squire', text: 'THE BOY WITH THE STAR ON HIS WRIST! TAKE HIM!', ms: 2200 },
  { who: 'ben', text: 'OKAY. LESS NINJA. MORE RUNNING.', ms: 1800, mood: 'shocked' },
];

/** After Bramble's showcase: a patrol comes through the garden. */
export const CH10_SEARCH: readonly Line[] = [
  { who: 'squire', text: 'HE CAME THROUGH HERE. SEARCH THE GARDEN.', ms: 2200 },
  { who: 'ben', text: 'I\'M A BUSH. I\'M A BUSH. I\'M A VERY CONVINCING BUSH.', ms: 2400, mood: 'neutral' },
];

/** The vault: the Starglass, and the castle waking. */
export const CH10_GLASS: readonly Line[] = [
  { who: 'ben', text: 'GOT IT. THE STARGLASS. IT\'S... HUMMING.', ms: 2000, mood: 'happy' },
  { who: 'ironcrown', text: 'THIEF. THE VIGIL HAS KEPT THAT LENS FOR FOUR HUNDRED YEARS.', ms: 2800 },
  { who: 'ironcrown', text: 'EVERY KNIGHT IN RAVENSPIRE: THE BOY. AND THE STAR ON HIS WRIST.', ms: 2800 },
  { who: 'gwen', text: 'BEN, EVERY BELL IN THE CASTLE JUST WENT OFF.', ms: 2200, mood: 'shocked' },
  { who: 'ben', text: 'YEAH. THAT WAS ME. COMING OUT THE LOUD WAY!', ms: 2000, mood: 'neutral' },
];

/** On the radio in the wreck's spine. */
export const CH10_SPINE: readonly Line[] = [
  { who: 'max', text: 'THE SEA GATE\'S OPEN. THE STARFORGE IS BETWEEN YOU AND US. BEN... BE CAREFUL.', ms: 3000, mood: 'neutral' },
];

/**
 * Max and Gwen's chatter on the radio as Ben sneaks (now and then, in a calm stretch, never during an alarm). The
 * first is the distraction tip: the trick a player is least likely to find alone.
 */
export const CH10_RADIO: readonly Line[] = [
  { who: 'gwen', text: 'TIP: THROW SOMETHING PAST A GUARD. HE\'LL GO AND LOOK, AND THEN HIS BACK\'S TO YOU.', ms: 3200, mood: 'neutral' },
  { who: 'gwen', text: 'STAY IN THE SHADOWS, NINJA.', ms: 2200, mood: 'neutral' },
  { who: 'max', text: 'TORCHLIGHT MAKES YOU EASY TO SPOT. PUT ONE OUT IF YOU HAVE TO.', ms: 3000, mood: 'neutral' },
  { who: 'gwen', text: 'HIT THEM FROM BEHIND. THEY NEVER LOOK BEHIND.', ms: 2600, mood: 'neutral' },
  { who: 'max', text: 'THEY RING A BELL WHEN THEY SEE YOU. YOU DON\'T WANT THE BELL.', ms: 2800, mood: 'neutral' },
  { who: 'gwen', text: 'HEATBLAST IS NOT A STEALTH ALIEN. JUST SAYING.', ms: 2400, mood: 'neutral' },
  { who: 'max', text: 'A SEED BOMB MAKES A LOVELY RACKET. SO DOES A FIREBALL. USE IT.', ms: 3000, mood: 'neutral' },
];
