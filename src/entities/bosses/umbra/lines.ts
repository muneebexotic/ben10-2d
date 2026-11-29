/** UMBRA's lines in the dome (the game's own). */

export const UMBRA_INTRO = [
  { who: 'umbra', text: 'YOU CAME UP HERE IN THE DARK, BEN. FOR ME. HOW SWEET.', ms: 2600 },
  { who: 'ben', text: 'I CAME FOR MY ALIEN. YOU CAN KEEP THE CREEPY VOICE.', ms: 2400 },
  { who: 'umbra', text: 'EVERYTHING HE COULD DO, I CAN DO. EVERYTHING YOU LOST... WATCH IT COME FOR YOU.', ms: 3000 },
] as const;

export const UMBRA_AGAIN = [{ who: 'umbra', text: 'BACK FOR MORE DARK?', ms: 1600 }] as const;

export const UMBRA_POSSESSION = [
  { who: 'umbra', text: 'THIS OLD PLACE HAS SO MANY THINGS TO WEAR.', ms: 2200 },
  { who: 'gwen', text: 'HIS EYE! WATCH WHICH ONE HIS EYE IS IN!', ms: 2000 },
] as const;

export const UMBRA_FIRST_LIGHT = [
  { who: 'max', text: 'BEN! THE SUN\'S COMING UP! THE CRANK BY THE WALL OPENS THE DOME. OPEN IT!', ms: 2800 },
  { who: 'max', text: 'THEN HIT THE BIG MIRROR. IT\'LL THROW THE LIGHT RIGHT AT HIM.', ms: 2400 },
  { who: 'umbra', text: 'NO. NOT THE MORNING. NOT YET!', ms: 1800 },
] as const;

/** What he says when he covers the slit. */
export const UMBRA_COVER_TAUNTS: readonly string[] = ['MINE, THE SKY IS MINE!', 'STAY DARK!', 'NOT YET!'];
