import { BRAMBLE, BRAMBLE_FEEL, BRAMBLE_MOTOR } from '../../config/aliens/bramble';
import { PALETTE } from '../../config/palette';
import { SWIM } from '../../config/swim';
import type { FormDefinition } from '../types';
import { BrambleAbilities } from './abilities';
import { BRAMBLE_ANIMS, BRAMBLE_ASSETS, BRAMBLE_FRAME, BRAMBLE_TEX } from './art';
import { BRAMBLE_MUSIC, brambleTransform } from './audio';

/**
 * Bramble (Chapter 10): an original alien, a stocky plant creature of braided
 * bark and moss with a pinecone head, long thorny vine arms and violet seed
 * berries on his back. J is a long thorn lash (every third a SNAG that yanks
 * foes in and tears shields away), K lobs seed bombs that stick and burst into
 * thorns, Jump in mid-air swings from a grapple ring, and Down standing still
 * roots him into a shrub nothing sees (attacking out of it is an AMBUSH).
 */
export const BRAMBLE_FORM: FormDefinition = {
  id: 'bramble',
  name: 'BRAMBLE',
  kind: 'alien',
  unlockChapter: 10,
  texture: BRAMBLE_TEX.sheet,
  animPrefix: 'bramble',
  frame: BRAMBLE_FRAME,
  motor: BRAMBLE_MOTOR,
  feel: BRAMBLE_FEEL,
  maxFormHealth: BRAMBLE.maxFormHealth,
  theme: {
    color: PALETTE.bramble,
    light: PALETTE.brambleGlow,
    dark: PALETTE.brambleDark,
    burst: 'leaf',
    shieldLabel: 'BARK',
    slam: 'sprout',
  },
  hudIcon: BRAMBLE_TEX.icon,
  touchIcons: { attack: BRAMBLE_TEX.touchAttack, special: BRAMBLE_TEX.touchSpecial },
  quips: {
    transform: ['BRAMBLE!', 'GROWING ON YOU!', 'THORNY ISSUE!', 'LEAF IT TO ME!'],
    first: 'BRAMBLE! ...I AM A HEDGE. A HEDGE WITH ATTITUDE!',
    revert: [],
    swap: ['THORNS!', 'BRANCHING OUT!', 'PRICKLY!'],
    misfire: {
      wanted: {
        heatblast: ['WANTED FIRE. GOT FIREWOOD. THAT IS WORSE!', 'I AM VERY FLAMMABLE RIGHT NOW.'],
        fourarms: ['FOUR ARMS? I HAVE TWO VINES.', 'WANTED MUSCLE. GOT MULCH.'],
        xlr8: ['FAST? I HAVE ROOTS!', 'WANTED SPEED. GOT PHOTOSYNTHESIS.'],
        wildmutt: ['WANTED A NOSE. GOT POLLEN.', 'NO TEETH. JUST THORNS. CLOSE?'],
        stinkfly: ['WANTED WINGS. GOT LEAVES. NO FLAPPING.', 'I SMELL LIKE A GARDEN. NOT A SWAMP.'],
        upgrade: ['WANTED TECH. GOT TWIGS.', 'CAN I MERGE WITH A FLOWERPOT?'],
        diamondhead: ['WANTED CRYSTAL. GOT BARK.', 'NOT SHINY. VERY MOSSY.'],
        ghostfreak: ['NOT SPOOKY. JUST SHRUBBY.', 'I CAN HIDE, THOUGH. LIKE A BUSH.'],
        greymatter: ['BIG BRAIN? BIG BRANCHES.', 'I WANTED SMALL. I AM A HEDGE.'],
        ripjaws: ['WANTED FINS. GOT A FERN.', 'WATER? I JUST FLOAT. LIKE A LOG.'],
        ricochet: ['WANTED A SHELL. GOT A PINECONE.', 'I CAN ROLL... DOWNHILL... SLOWLY.'],
      },
      any: ['A PLANT?! WHAT DO PLANTS EVEN DO?!'],
    },
  },
  tips: {
    intro: { id: 'bramble', text: '{J}: LASH   {K}: SEEDS   AIR {JUMP}: SWING', ms: 8000, priority: 5, doneAfter: { action: 'swing', count: 2 } },
    advanced: { id: 'bramble-root', text: 'HOLD {DOWN} STANDING STILL: ROOT. NOTHING SEES A SHRUB', ms: 7000, priority: 4, afterKills: 2, doneAfter: { action: 'root', count: 2 } },
  },
  unlock: { tagline: 'ROOTS IN. THORNS OUT.', traits: ['LASHES, SNAGS, SWINGS FROM RINGS', 'ROOT INTO A SHRUB: NOBODY SEES YOU'] },
  moves: [
    'HOLD {J}: THORN LASH (EVERY THIRD: SNAG)',
    'SNAG YANKS FOES IN, TEARS SHIELDS AWAY',
    '{K}: SEED BOMB. IT STICKS, THEN THORNS',
    '{JUMP} IN THE AIR BY A RING: VINE SWING',
    'HOLD {DOWN}, STILL: ROOT. ATTACK: AMBUSH',
    'SWAP IN: THORNS BURST ROUND HIM',
  ],
  audio: { transform: brambleTransform, music: BRAMBLE_MUSIC },
  art: { assets: BRAMBLE_ASSETS, anims: BRAMBLE_ANIMS },
  reach: { jumpUp: 4, jumpAcross: 5, canBurn: false, canSmash: false, canRunWater: false, canSwing: true },
  copy: { style: 'pounce', tell: 'snag', attack: 'lashA', cheer: 'DUDE, YOU TURNED INTO A BUSH!' },
  damageScale: { shot: 1, contact: 0.9 },
  ride: { attack: 'strike', special: 'senses', back: BRAMBLE_TEX.back, color: PALETTE.bramble },
  swim: SWIM.bramble,
  createAbilities: () => new BrambleAbilities(),
};
