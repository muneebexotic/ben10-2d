/**
 * The skiff's paint atlas: one canvas holds every part's paint, so the whole
 * ship is one material (one draw). Regions are in canvas pixels; each keeps a
 * gutter so mipmaps don't bleed one part's colour into the next.
 */

export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ATLAS = { w: 1024, h: 512, gutter: 4 } as const;

export const REGIONS = {
  /** The lower hull, lofted: across = nose to tail, down = round the hull from the keel (see `loft`). */
  hull: { x: 0, y: 0, w: 640, h: 256 },
  /** The cabin on top, lofted the same way (the windscreen at its front). */
  cabin: { x: 0, y: 256, w: 640, h: 160 },
  /** An engine pod, lofted: across = intake to nozzle, down = round the pod. */
  engine: { x: 640, y: 0, w: 384, h: 128 },
  /** A wing, seen from above: across = chord (leading edge left), down = span (root at the top). */
  wing: { x: 640, y: 128, w: 384, h: 192 },
  /** The hull's and the cabin's back faces (the hatch). */
  rear: { x: 0, y: 416, w: 128, h: 96 },
  cabinRear: { x: 128, y: 416, w: 128, h: 96 },
  /** The engines' faces: the fan at the intake, the nozzle at the back. */
  fan: { x: 256, y: 416, w: 96, h: 96 },
  nozzle: { x: 352, y: 416, w: 96, h: 96 },
  /** Small parts painted whole on every face. */
  vent: { x: 448, y: 416, w: 64, h: 48 },
  lamp: { x: 576, y: 416, w: 64, h: 32 },
  metal: { x: 640, y: 320, w: 64, h: 64 },
  pad: { x: 704, y: 320, w: 64, h: 64 },
  legCream: { x: 768, y: 320, w: 64, h: 64 },
  cream: { x: 832, y: 320, w: 32, h: 32 },
  teal: { x: 864, y: 320, w: 32, h: 32 },
  glass: { x: 896, y: 320, w: 32, h: 32 },
  /** The nose's blunt front: the chin grille. */
  nose: { x: 448, y: 464, w: 96, h: 48 },
} as const satisfies Record<string, Region>;

/** The UV (three.js, v up) of a point `a` across and `b` down a region, inside its gutter. */
export function regionUv(r: Region, a: number, b: number): [number, number] {
  const g = ATLAS.gutter;
  return [(r.x + g + a * (r.w - 2 * g)) / ATLAS.w, 1 - (r.y + g + b * (r.h - 2 * g)) / ATLAS.h];
}

/** The canvas pixel of the same point (what the painter draws at). */
export function regionPx(r: Region, a: number, b: number): [number, number] {
  const g = ATLAS.gutter;
  return [r.x + g + a * (r.w - 2 * g), r.y + g + b * (r.h - 2 * g)];
}
