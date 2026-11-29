import { KEEP_ART } from '../scenes/preload/cartoon/keep/keys';

/**
 * Chapter 10's furniture (HD art, drawn by the backdrop): where each prop
 * stands, in tiles. `y` is the row its foot sits on (`hang`: the row it hangs
 * from). `front` draws it in front of the terrain; the rest behind. Torches,
 * hiding spots, seekers, gates, the reliquary, the Starglass and the forge
 * draw themselves (`KeepSystems`, the story, the boss).
 */
export interface KeepDecor {
  key: string;
  frame?: number;
  x: number;
  y: number;
  dx?: number;
  front?: boolean;
  hang?: boolean;
  scale?: number;
  flip?: boolean;
  alpha?: number;
}

const A = KEEP_ART;

export const KEEP_DECOR: readonly KeepDecor[] = [
  // ---- The cliff road and the causeway
  { key: A.rock, x: 2, y: 32, scale: 0.8 },
  { key: A.rock, x: 21, y: 35, scale: 0.7, flip: true },
  { key: A.kelp, x: 26, y: 38 },
  { key: A.kelp, x: 41, y: 38, front: true },
  { key: A.kelp, x: 52, y: 38 },
  { key: A.rock, x: 47, y: 38, scale: 0.6, front: true },
  { key: A.kelp, x: 71, y: 38, front: true },
  { key: A.rock, x: 79, y: 38, scale: 0.9 },
  { key: A.ivy, x: 82, y: 20, hang: true },
  { key: A.ivy, x: 84.4, y: 22, hang: true, flip: true },

  // ---- The bailey
  { key: A.pennant, x: 89, y: 20 },
  { key: A.rack, x: 104, y: 38 },
  { key: A.well, x: 120, y: 38 },
  { key: A.pennant, x: 129, y: 38 },
  { key: A.barrels, x: 135, y: 38, scale: 0.8 },
  { key: A.pennant, x: 147, y: 32, flip: true },

  // ---- The cloister: an arch per bay along the arcades, statues, shrubs
  { key: A.arch, x: 156, y: 38 },
  { key: A.arch, x: 163, y: 38 },
  { key: A.statue, x: 170, y: 38 },
  { key: A.shrub, x: 174, y: 38, scale: 0.8 },
  { key: A.shrub, x: 185, y: 38, scale: 0.9, flip: true },
  { key: A.statue, x: 188, y: 38, flip: true },
  { key: A.arch, x: 196, y: 38 },
  { key: A.arch, x: 203, y: 38 },

  // ---- The great hall
  { key: A.hearth, x: 211, y: 38 },
  { key: A.table, x: 222, y: 38 },
  { key: A.armour, x: 241, y: 38 },
  { key: A.balustrade, x: 244, y: 28 },
  { key: A.chandelier, x: 222, y: 20, hang: true },
  { key: A.chandelier, x: 236, y: 20, hang: true },
  { key: A.chandelier, x: 250, y: 20, hang: true },
  { key: A.armour, x: 270, y: 38, flip: true },
  { key: A.pennant, x: 282, y: 38, flip: true },

  // ---- The vault and the wreck's spine
  { key: A.console, x: 293, y: 42 },
  { key: A.shelf, x: 299, y: 42 },
  { key: A.shelf, x: 309, y: 42 },
  { key: A.console, x: 324, y: 42, flip: true },
  { key: A.console, x: 337, y: 42 },
  { key: A.shelf, x: 364, y: 38 },

  // ---- The Starforge
  { key: A.brazier, x: 374, y: 38 },
  { key: A.brazier, x: 416, y: 38 },
];
