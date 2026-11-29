import type { CartoonManifest } from './types';

/**
 * Bramble (Chapter 10, an original alien): a stocky body of braided bark with
 * moss on the shoulders, a head plated like a pinecone with two amber eyes,
 * long thorny vine arms with three leafy fingers, root-toed feet, and clusters
 * of violet berries on his back. Rooted, he's a round shrub with his eyes
 * peeking out.
 */
export const BRAMBLE_CARTOON: CartoonManifest = {
  id: 'bramble',
  name: 'BRAMBLE',
  sheets: [{ texture: 'bramble', frame: { w: 40, h: 36, feetY: 34 } }],
  colors: {
    bark: 0x8a5a38,
    barkLight: 0xc08a5a,
    barkShade: 0x5a3622,
    barkDeep: 0x3a2014,
    moss: 0x5aa83a,
    mossLight: 0xa8f07a,
    mossShade: 0x2e6a22,
    vine: 0x4a9a34,
    vineShade: 0x2a5e1e,
    thorn: 0xf2e8c2,
    cone: 0x9a6232,
    coneLight: 0xd8a060,
    coneShade: 0x5e3618,
    eye: 0xffc83a,
    berry: 0x9a52e8,
    berryLight: 0xe0b8ff,
    berryShade: 0x5a2a9a,
    omnitrix: 0x5dff5a,
  },
  clips: {
    idle: 'planted on his root toes, swaying like a sapling in a breeze, the berries bobbing',
    run: 'a springy, loping run, the vine arms trailing',
    jump: 'a coiled spring up, arms thrown high',
    fall: 'arms out like branches, leaves fluttering',
    land: 'roots splay on the landing',
    lashA: 'the near vine arm cracks forward like a whip',
    lashB: 'the far vine arm cracks forward',
    snag: 'a wind-up overhead, then the whip hooks and yanks back',
    throw: 'plucks a berry off his back and lobs it',
    swing: 'hanging by one vine arm, legs swinging',
    root: 'sunk into a round shrub, eyes peeking out between the leaves',
    hurt: 'knocked back, leaves shaking loose',
    defeat: 'wilted flat',
    swim: 'floating like a log, paddling', tread: 'bobbing upright', drown: 'out of air',
  },
};
