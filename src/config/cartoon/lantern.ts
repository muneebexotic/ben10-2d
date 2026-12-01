import type { CartoonManifest } from './types';

/**
 * Chapter 11's cast (original designs, painted in code): the Lantern's
 * machines. Brass bodies with teal lenses that go red when they're about to
 * act; the makers built them to keep the Lantern, not to fight.
 */

/** TINKER: a brass dome on four spider legs, one round lens, a little wrench arm. Knee-high. */
export const TINKER_CARTOON: CartoonManifest = {
  id: 'tinker',
  name: 'TINKER',
  sheets: [{ texture: 'lantern-tinker', frame: { w: 28, h: 20, feetY: 19 } }],
  colors: { brass: 0xd8a24a, brassLight: 0xffd88a, brassDark: 0x8a5a24, band: 0x2a8a86, lens: 0x6af0e0, lensTell: 0xff3a3a, leg: 0x4a3420 },
  clips: { idle: 'bobbing, legs shuffling', run: 'scuttling fast', crouch: 'squashed low, lens red (the tell)', hop: 'legs tucked, in the air', dazed: 'on its back, legs kicking' },
};

/** LAMPLIGHTER: two stilt legs, a narrow cabinet body, a long pole arm with a lamp at its end over its head. */
export const LAMPLIGHTER_CARTOON: CartoonManifest = {
  id: 'lamplighter',
  name: 'LAMPLIGHTER',
  sheets: [{ texture: 'lantern-lamplighter', frame: { w: 34, h: 52, feetY: 51 } }],
  colors: { brass: 0xc8923e, brassLight: 0xf8d080, brassDark: 0x7a5020, cabinet: 0x3a5a6a, lamp: 0xffe2a0, lampTell: 0xff4a3a, lampHot: 0xffffff, eye: 0x6af0e0 },
  clips: { idle: 'swaying, the lamp swinging a little', aim: 'lamp lowered and burning red (the tell)', fire: 'lamp white-hot, recoiling', dazed: 'slumped, the lamp guttering' },
};

/** BELLOWS: a squat pleated body between two brass plates, a funnel nozzle in front, stubby legs. */
export const BELLOWS_CARTOON: CartoonManifest = {
  id: 'bellows',
  name: 'BELLOWS',
  sheets: [{ texture: 'lantern-bellows', frame: { w: 38, h: 30, feetY: 29 } }],
  colors: { leather: 0x8a3a2a, leatherLight: 0xc85a3a, brass: 0xd8a24a, brassDark: 0x8a5a24, nozzle: 0xb88a48, eye: 0x6af0e0, eyeTell: 0xff3a3a },
  clips: { idle: 'breathing slowly', inhale: 'swelling up, eyes red (the tell)', blow: 'squeezed flat, blasting', dazed: 'deflated, wheezing' },
};

/** ANVIL: a heavy walker shaped like an anvil, a brass face plate for armour, one big hammer arm. */
export const ANVIL_CARTOON: CartoonManifest = {
  id: 'anvil',
  name: 'ANVIL',
  sheets: [{ texture: 'lantern-anvil', frame: { w: 44, h: 42, feetY: 41 } }],
  colors: { iron: 0x4a4e5a, ironLight: 0x7a8090, ironDark: 0x24262e, plate: 0xd8a24a, plateLight: 0xffd88a, eye: 0x6af0e0, eyeTell: 0xff3a3a, hammer: 0x5a5e6a },
  clips: { idle: 'planted, hammer resting on its shoulder', walk: 'stomping', raise: 'hammer high, eye red (the tell)', slam: 'hammer down on the floor', dazed: 'staggered, the plate dented' },
};

/**
 * LONGWATCH: a towering brass watchman. His head is a lighthouse lamp-room (a glass lantern on a brass collar under a
 * domed cap, a great lens turning inside), a long coat of riveted plates, broad boots, and an iron key as long as a
 * lamppost for a staff. Gentle by build: he swept the Lantern for ten thousand years.
 */
export const LONGWATCH_CARTOON: CartoonManifest = {
  id: 'longwatch',
  name: 'LONGWATCH',
  sheets: [],
  colors: {
    coat: 0x8a5a2a, coatLight: 0xc88a48, coatDark: 0x4a2e16, plate: 0xd8a24a, plateLight: 0xffd88a, boot: 0x3a2a1e,
    glass: 0xbfe8f0, lens: 0xfff2c8, lensTell: 0xff3a3a, lensHot: 0xffffff, cap: 0x2a5a5a, key: 0x5a5e6a, keyLight: 0x9aa0aa,
  },
  clips: {
    idle: 'standing tall, the lens turning', walk: 'striding, heavy', sweepTell: 'lamp tipped down, burning red (the tell)', sweep: 'lamp sweeping, white-hot',
    raise: 'key raised high (the tell)', slam: 'key driven into the floor', lungeTell: 'leaning back, lamp red', lunge: 'charging, coat flying',
    overheat: 'lamp glowing white, steaming, slumped', hurt: 'recoiling', defeat: 'kneeling, the lamp opening', talk: 'leaning down to look',
  },
};
