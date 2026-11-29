import type { CartoonManifest } from './types';

/**
 * Chapter 9's cast (all original designs, painted in code): UMBRA's shades,
 * the gloom crows on the hill, the possessed rocking chairs and orreries,
 * and UMBRA himself.
 */

/** A shade: a living shadow a head taller than Ben, smoke for legs, two pale eyes, long hooked fingers. */
export const SHADE_CARTOON: CartoonManifest = {
  id: 'shade',
  name: 'SHADE',
  sheets: [{ texture: 'vesper-shade', frame: { w: 30, h: 40, feetY: 39 } }],
  colors: { body: 0x14102a, bodyLight: 0x3a2a6a, edge: 0x6a5ab8, eye: 0xd8e0ff, eyeTell: 0xff3a4a },
  clips: { drift: 'floating, smoke trailing, fingers flexing', tell: 'reared up, eyes flaring red, claws back (the tell)', claw: 'a raking swipe', burn: 'shrinking from light, smoking' },
};

/** A gloom crow: a black crow whose wings are smoke, one pale eye. */
export const CROW_CARTOON: CartoonManifest = {
  id: 'crow',
  name: 'GLOOM CROW',
  sheets: [{ texture: 'vesper-crow', frame: { w: 28, h: 22, feetY: 20 } }],
  colors: { body: 0x16162a, bodyLight: 0x3a3a5a, beak: 0xc8a83a, eye: 0xd8f0ff, smoke: 0x2a2048 },
  clips: { perch: 'hunched on a perch, head twitching', rear: 'wings up, beak open (the tell)', dive: 'wings swept back, diving', fly: 'flapping back up' },
};

/** A rocker: an old rocking chair with a carved backrest that has eyes in it now. */
export const ROCKER_CARTOON: CartoonManifest = {
  id: 'rocker',
  name: 'ROCKER',
  sheets: [{ texture: 'vesper-rocker', frame: { w: 30, h: 32, feetY: 31 } }],
  colors: { wood: 0x8a5a3a, woodLight: 0xc08a5a, woodDark: 0x4e3020, cushion: 0x5a1a2a, eye: 0x9aff7a },
  clips: { idle: 'rocking gently on its own', windup: 'rocking faster and faster, tipped back (the tell)', charge: 'tumbling forward across the floor', dazed: 'on its back, runners spinning' },
};

/** An orrery: a brass model of the planets on a tripod, its arms swinging on their own. */
export const ORRERY_CARTOON: CartoonManifest = {
  id: 'orrery',
  name: 'ORRERY',
  sheets: [{ texture: 'vesper-orrery', frame: { w: 36, h: 36, feetY: 35 } }],
  colors: { brass: 0xc89a3a, brassLight: 0xf2d27a, brassDark: 0x7a5a1a, sun: 0xffd86a, planetA: 0x4a8ad8, planetB: 0xd8504a },
  clips: { idle: 'the planets turning slowly', spin: 'one planet glowing red, spinning up (the tell)', fling: 'the arm whipping round, the planet gone', broken: 'arms bent, smoking' },
};

/**
 * UMBRA: a tall living shadow with no legs, its cloak fraying into smoke, the night sky moving inside it, an eclipse for
 * a head (a black disc in a white-violet corona) with one crescent eye of Omnitrix green, and a cracked green shard in its
 * chest (the ghost DNA it stole). Long, thin arms with three hooked fingers.
 */
export const UMBRA_CARTOON: CartoonManifest = {
  id: 'umbra',
  name: 'UMBRA',
  sheets: [],
  colors: { cloak: 0x120e26, cloakLight: 0x2e2458, cloakEdge: 0x5a4aa8, sky: 0x0a0a1e, star: 0xe8e8ff, corona: 0xe8e0ff, coronaHot: 0xff4a5a, disc: 0x05040c, eye: 0x7dff5a, shard: 0x7dff5a },
  clips: {
    idle: 'hovering, cloak rippling, the stars inside drifting', lash: 'an arm stretched out across the floor', rush: 'leaning in, going see-through for a dash',
    scream: 'reared back, corona flaring red, then the scream', vanish: 'folding into nothing', hurt: 'recoiling, corona flickering', burn: 'smoking in the sun, shrinking',
    cover: 'spread wide over the slit, arms out', defeat: 'burnt down to a wisp', talk: 'leaning in close',
  },
};
