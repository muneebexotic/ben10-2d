import { VESPER_ART } from '../scenes/preload/cartoon/vesper/keys';

/**
 * Chapter 9's furniture (HD art, drawn by the backdrop): where each prop
 * stands, in tiles. `y` is the row its foot sits on (`hang`: the row it
 * hangs from). `front` draws it in front of the terrain; the rest behind.
 * The lamps, the generator, the parlour's doors and the dome's machinery
 * draw themselves (`VesperSystems`, the boss).
 */
export interface VesperDecor {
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

const A = VESPER_ART;

export const VESPER_DECOR: readonly VesperDecor[] = [
  // ---- The coast road
  { key: A.guardrail, x: 0, y: 40 },
  { key: A.guardrail, x: 4, y: 40 },
  { key: A.guardrail, x: 8, y: 40 },
  { key: A.guardrail, x: 12, y: 40 },
  { key: A.guardrail, x: 16, y: 40 },
  { key: A.bush, x: 22, y: 40 },
  { key: A.sign, x: 28, y: 40 },
  { key: A.rock, x: 33, y: 40 },
  { key: A.fence, x: 35, y: 40 },

  // ---- The hill path
  { key: A.bush, x: 41, y: 38 },
  { key: A.rock, x: 47, y: 36, scale: 1.2 },
  { key: A.log, x: 55, y: 36 },
  { key: A.log, x: 62.4, y: 37, flip: true, scale: 0.8 },
  { key: A.bush, x: 59, y: 39, scale: 0.8 },
  { key: A.pine, x: 70.5, y: 34 },
  { key: A.rock, x: 75, y: 34 },
  { key: A.station, x: 81, y: 32 },
  { key: A.fence, x: 88, y: 30 },
  { key: A.bush, x: 92, y: 30 },
  { key: A.rock, x: 97, y: 30, flip: true },
  { key: A.porch, x: 112, y: 28 },

  // ---- The caretaker's house: the hall
  { key: A.portrait, x: 115, y: 23 },
  { key: A.clock, x: 121, y: 28 },
  { key: A.armchair, x: 128, y: 28 },
  { key: A.chandelier, x: 131, y: 16, hang: true },
  { key: A.portrait, x: 136, y: 21 },
  { key: A.bookcase, x: 145, y: 28 },
  // The parlour.
  { key: A.rug, x: 163, y: 28 },
  { key: A.fireplace, x: 163, y: 28 },
  { key: A.portrait, x: 163, y: 21.4 },
  { key: A.bookcase, x: 158.5, y: 28 },
  { key: A.bookcase, x: 168.5, y: 28 },
  { key: A.chandelier, x: 163, y: 16, hang: true },
  { key: A.armchair, x: 156, y: 28, flip: true },
  { key: A.armchair, x: 170, y: 28 },

  // ---- The root cellar and the cave
  { key: A.racks, x: 186, y: 31, hang: true },
  { key: A.racks, x: 196, y: 31, hang: true },
  { key: A.barrel, x: 183, y: 38 },
  { key: A.barrel, x: 191, y: 38 },
  { key: A.timber, x: 200, y: 45 },
  { key: A.glowworms, frame: 0, x: 204, y: 39, hang: true },
  { key: A.stalactite, x: 209, y: 39, hang: true },
  { key: A.glowworms, frame: 1, x: 214, y: 39, hang: true },
  { key: A.stalactite, x: 219, y: 39, hang: true },
  { key: A.glowworms, frame: 0, x: 222, y: 39, hang: true },
  { key: A.timber, x: 224, y: 45 },
  { key: A.stalactite, x: 236, y: 39, hang: true },
  { key: A.glowworms, frame: 1, x: 237, y: 39, hang: true },
  { key: A.timber, x: 238, y: 45 },

  // ---- The observatory
  { key: A.starmap, x: 268, y: 30 },
  { key: A.cabinet, x: 262, y: 45 },
  { key: A.bookcase, x: 286, y: 45 },
  { key: A.cabinet, x: 292, y: 45 },
  { key: A.starmap, x: 300, y: 24 },
  { key: A.bookcase, x: 312, y: 31 },
  { key: A.chandelier, x: 280, y: 14, hang: true },
  { key: A.chandelier, x: 305, y: 14, hang: true },

  // ---- The dome (the telescope, the mirror and the crank draw with the boss)
  { key: A.bookcase, x: 340, y: 31 },
  { key: A.cabinet, x: 346, y: 31 },
  { key: A.bookcase, x: 384, y: 31 },
  { key: A.cabinet, x: 378, y: 31 },
];
