/** LONGWATCH's lines (the game's own). He speaks slowly, like something very old and very patient. */
export const LONGWATCH_INTRO = [
  { who: 'longwatch', text: 'TEN THOUSAND YEARS I HAVE SWEPT THESE RINGS.', ms: 2400 },
  { who: 'longwatch', text: 'AND NOW A CHILD WALKS IN CARRYING THE ONE THING THAT CAN END THEM.', ms: 2800 },
  { who: 'ben', text: 'IT\'S A WATCH. I\'M TRYING TO RETURN IT.', ms: 2000 },
  { who: 'longwatch', text: 'IT IS A BOMB, LITTLE ONE. AND IT IS TICKING. STAND STILL.', ms: 2600 },
] as const;

export const LONGWATCH_AGAIN = [{ who: 'longwatch', text: 'STILL TICKING. STILL HERE.', ms: 1600 }] as const;

export const LONGWATCH_TURNING = [{ who: 'longwatch', text: 'THE RINGS TURN FOR ME. HOLD ON TO SOMETHING.', ms: 2200 }] as const;

export const LONGWATCH_LIGHTS_OUT = [
  { who: 'longwatch', text: 'ENOUGH. I WILL PUT OUT THE STAR ITSELF IF I MUST.', ms: 2400 },
  { who: 'ben', text: 'OKAY. THAT\'S NEW. THAT\'S REALLY DARK.', ms: 1800 },
] as const;
