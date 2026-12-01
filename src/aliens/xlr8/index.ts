import { XLR8, XLR8_FEEL, XLR8_MOTOR } from '../../config/aliens/xlr8';
import { SWIM } from '../../config/swim';
import type { FormDefinition } from '../types';
import { Xlr8Abilities } from './abilities';
import { XLR8_ANIMS, XLR8_ASSETS, XLR8_COLORS, XLR8_FRAME, XLR8_TEX } from './art';
import { XLR8_MUSIC, xlr8Transform } from './audio';

/** XLR8: the fastest thing alive. Close-range flurries, a dash that cuts through enemies, water running. */
export const XLR8_FORM: FormDefinition = {
  id: 'xlr8',
  name: 'XLR8',
  kind: 'alien',
  unlockChapter: 2,
  texture: XLR8_TEX.sheet,
  animPrefix: 'xlr8',
  frame: XLR8_FRAME,
  motor: XLR8_MOTOR,
  feel: XLR8_FEEL,
  maxFormHealth: XLR8.maxFormHealth,
  theme: {
    color: XLR8_COLORS.blue,
    light: XLR8_COLORS.light,
    dark: 0x14234a,
    burst: 'blue',
    shieldLabel: 'BLUR',
    slam: 'blur',
  },
  hudIcon: XLR8_TEX.icon,
  touchIcons: { attack: XLR8_TEX.touchAttack, special: XLR8_TEX.touchSpecial },
  quips: {
    transform: ['NEED FOR SPEED!', 'CATCH ME IF YOU CAN!', 'BLINK AND YOU MISS IT!', 'ZOOM ZOOM!'],
    revert: [],
    swap: ['TOO SLOW!', 'COMING THROUGH!', 'BLUR MODE!'],
    misfire: {
      wanted: {
        heatblast: ['I ORDERED THE SPICY ONE!', 'I SAID HOT, NOT FAST! ...FAST WORKS.'],
        fourarms: ['WHERE ARE MY OTHER TWO ARMS?!', 'TINY ARMS! FAST LEGS! WRONG GUY!'],
        wildmutt: ['FOUR LEGS? NOPE. TWO WHEELS.', "CAN'T SMELL A THING IN THIS HELMET."],
        stinkfly: ['NO WINGS, BUT I CAN RUN REAL FAST!', 'WANTED TO FLY. GOT A RACECAR.'],
        upgrade: ['TOO FAST TO MERGE WITH ANYTHING!', 'I WANTED A COMPUTER, NOT A RACE CAR!'],
        diamondhead: ['FAST GLASS? NOPE. JUST FAST.', 'WANTED A SHIELD. GOT SNEAKERS.'],
        ghostfreak: ["CAN'T PHASE. CAN SPRINT. SO...", 'NOT GHOSTLY. JUST GONE QUICKLY.'],
        greymatter: ['FAST, BUT NOT SMART FAST.', 'I WANTED TO THINK, NOT RUN.'],
        ripjaws: ['WANTED A FISH. GOT A SPEEDBOAT.', 'NO GILLS, BUT I CAN RUN ON IT.'],
        ricochet: ['WANTED TO ROLL. GOT TO RUN. FINE!', 'NO SHELL. ALL SPEED.'],
        bramble: ['WANTED TO SWING. GOT TO SPRINT.', 'NO ROOTS. I DO NOT STAY STILL.'],
      },
      any: ['WRONG GUY! ...AT LEAST I GOT HERE FAST.'],
    },
  },
  tips: {
    intro: { id: 'xlr8', text: 'HOLD {J}: STRIKES   {K}: DASH THROUGH', ms: 7000, priority: 5, doneAfter: { action: 'dashStrike', count: 1 } },
    advanced: { id: 'xlr8-dodge', text: '{K} THROUGH A SHOT = TOO SLOW!', ms: 6000, priority: 4, afterKills: 3, doneAfter: { action: 'tooSlow', count: 1 } },
  },
  unlock: { tagline: 'THE FASTEST THING ALIVE', traits: ['RUNS ON WATER', 'DASHES RIGHT THROUGH ENEMIES'] },
  moves: ['HOLD {J}: BLUR STRIKES (6TH HIT KICKS)', '{K}: DASH THROUGH  ({UP}: UPWARD)', 'RUN FULL SPEED TO CROSS WATER'],
  audio: { transform: xlr8Transform, music: XLR8_MUSIC },
  art: { assets: XLR8_ASSETS, anims: XLR8_ANIMS },
  // The dash and top speed carry him across wide gaps and water, and an up-dash at the top of a jump climbs about
  // seven rows (3.7 from the jump, 3.6 from the dash): over Chapter 4's depot wall, like a flyer.
  reach: { jumpUp: 7, jumpAcross: 11, canBurn: false, canSmash: false, canRunWater: true },
  copy: { style: 'dash', tell: 'strikeA', attack: 'dash', cheer: 'WHOA, SPEEDY! I BLINKED AND MISSED IT!' },
  ride: { attack: 'strike', special: 'boost', back: XLR8_TEX.back, color: 0x52a4ff },
  swim: SWIM.xlr8,
  createAbilities: () => new Xlr8Abilities(),
};
