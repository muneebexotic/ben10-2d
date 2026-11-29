import type { CartoonManifest } from './types';

/**
 * Chapter 10's cast (all original designs, painted in code): the Iron Vigil's
 * squires, shieldbearers, arbalists and sentinels, and their Grand Marshal,
 * IRONCROWN. The Vigil's colours: blackened steel, a deep red tabard, gold
 * trim, and teal where the star-metal from the wreck is.
 */

const VIGIL_COLORS = {
  steel: 0x7a8096,
  steelLight: 0xc0c6d8,
  steelShade: 0x464a5c,
  steelDeep: 0x262834,
  red: 0x9a2232,
  redLight: 0xd04a58,
  redShade: 0x5e1220,
  gold: 0xe8c25a,
  cloth: 0x3a3850,
  clothShade: 0x22202e,
  leather: 0x6a4a32,
  skin: 0xe8b894,
  skinShade: 0xb8845e,
  teal: 0x4ae8d8,
  wood: 0x8a603e,
  flame: 0xffc86a,
} as const;

/** A squire: a young guard in a padded coat and a kettle helm, a sigil tabard, a short sword, a buckler, a lantern at his belt. */
export const SQUIRE_CARTOON: CartoonManifest = {
  id: 'squire',
  name: 'SQUIRE',
  sheets: [{ texture: 'keep-squire', frame: { w: 32, h: 36, feetY: 35 } }],
  colors: VIGIL_COLORS,
  clips: {
    idle: 'standing his post, shifting his weight, the lantern swinging', walk: 'a patrol march', run: 'running at the alarm',
    look: 'stopped, peering ahead, a hand at his brim (HUH?)', alert: 'jolted upright, pointing (!)', tell: 'sword raised high with a glint (the tell)',
    lunge: 'a thrust forward', block: 'buckler up', stagger: 'guard broken, reeling', ko: 'knocked out, slumped (a takedown)',
  },
};

/** A shieldbearer: a heavy knight in plate behind a tower shield, a flanged mace. */
export const SHIELDBEARER_CARTOON: CartoonManifest = {
  id: 'shieldbearer',
  name: 'SHIELDBEARER',
  sheets: [{ texture: 'keep-shieldbearer', frame: { w: 38, h: 40, feetY: 39 } }],
  colors: VIGIL_COLORS,
  clips: {
    idle: 'behind his tower shield', walk: 'a heavy step behind the shield', plant: 'shield planted, braced (the tell)', charge: 'charging behind the shield',
    dazed: 'reeling from a wall', ko: 'knocked out', bareIdle: 'shield gone, mace up', bareWalk: 'stomping without his shield', bareTell: 'mace raised (the tell)', bareSwing: 'a mace swing',
  },
};

/** An arbalist: a crossbowman in a hooded coif and a long cloak, a heavy crossbow with a teal bolt. */
export const ARBALIST_CARTOON: CartoonManifest = {
  id: 'arbalist',
  name: 'ARBALIST',
  sheets: [{ texture: 'keep-arbalist', frame: { w: 34, h: 36, feetY: 35 } }],
  colors: VIGIL_COLORS,
  clips: { idle: 'crossbow at his shoulder, watching', aim: 'sighting down the bolt (the tell)', shoot: 'the kick of the shot', reload: 'cranking the string back', ko: 'knocked out' },
};

/** A sentinel: an empty suit of star-metal armour from the wreck, teal light in its joints and visor, a long halberd. */
export const SENTINEL_CARTOON: CartoonManifest = {
  id: 'sentinel',
  name: 'SENTINEL',
  sheets: [{ texture: 'keep-sentinel', frame: { w: 40, h: 44, feetY: 43 } }],
  colors: { ...VIGIL_COLORS, steel: 0x4a5064, steelLight: 0x8a94ac, steelShade: 0x2a2e3c, steelDeep: 0x14161e },
  clips: { dormant: 'standing in its alcove, visor dark', wake: 'a shudder, the visor lights teal', walk: 'a slow heavy march', tell: 'halberd drawn back (the tell)', sweep: 'a long sweep', ko: 'falls apart into empty plates' },
};

/** IRONCROWN: the Grand Marshal, a towering knight in blackened plate with a crown forged into his helm, a cape of chain and the Starcleaver. */
export const IRONCROWN_CARTOON: CartoonManifest = {
  id: 'ironcrown',
  name: 'IRONCROWN',
  // Drawn by the fight's own actor (no game sheet), as UMBRA is.
  sheets: [],
  colors: { ...VIGIL_COLORS, steel: 0x3e4252, steelLight: 0x8a90a8, steelShade: 0x22242e, steelDeep: 0x101116 },
  clips: {
    idle: 'the Starcleaver point down, both hands on the hilt', walk: 'a measured, heavy stride', talk: 'a gauntlet raised as he speaks',
    thrustTell: 'drawn back for a thrust (the tell)', thrust: 'a lunge, the blade straight out', leap: 'up for the overhead', slam: 'the overhead lands', chargeTell: 'shoulder down behind the shield (the tell)', charge: 'charging',
    block: 'shield raised', stagger: 'guard broken, reeling', pickup: 'stooping for his shield', arcTell: 'blade drawn back glowing (the tell)', arc: 'a sweep throwing a star arc',
    plant: 'driving the blade into the forge', fuse: 'the core flooding into his armour', starfallTell: 'crouched, glowing (the tell)', starfall: 'up into the air', throwTell: 'the blade wound back to throw', throw: 'the throw', catch: 'catching the blade',
    hurt: 'knocked back', defeat: 'down on one knee',
  },
};
