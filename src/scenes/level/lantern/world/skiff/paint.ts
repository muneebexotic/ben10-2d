import * as THREE from 'three';
import { ATLAS, REGIONS as R, regionPx, type Region } from './atlas';

/**
 * The skiff's paint, after the owner's turnaround: flat cream and teal panels,
 * a dark keel, the windscreen's dark glass with a streak of sky in it, amber
 * running lamps, thin ink panel lines and a few scuffs (four hundred years of
 * polish, never flown). Painted once per level on a canvas; a second, half
 * size canvas lights the lamps (the material's emissive map).
 */

const CREAM = '#dccdb2';
const CREAM_SHADE = '#c4b497';
const TEAL = '#2c7a76';
const GLASS = '#0e3441';
const GLASS_HI = '#3f7e8c';
const DARK = '#2a2e31';
const METAL = '#3c4044';
const METAL_HI = '#5a5f64';
const INK = '#1b1f22';
const LAMP = '#f7b02a';
const LAMP_HOT = '#ffe9a6';
const LAMP_RIM = '#5a3410';

type P = readonly [number, number];

class Painter {
  constructor(private readonly g: CanvasRenderingContext2D) {}

  private path(r: Region, pts: readonly P[], close: boolean): void {
    const g = this.g;
    g.beginPath();
    pts.forEach(([a, b], i) => {
      const [x, y] = regionPx(r, a, b);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
    if (close) g.closePath();
  }

  fill(r: Region, color: string): void {
    this.g.fillStyle = color;
    this.g.fillRect(r.x, r.y, r.w, r.h);
  }

  poly(r: Region, pts: readonly P[], color: string): void {
    this.path(r, pts, true);
    this.g.fillStyle = color;
    this.g.fill();
  }

  rect(r: Region, a0: number, b0: number, a1: number, b1: number, color: string): void {
    this.poly(r, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], color);
  }

  line(r: Region, pts: readonly P[], color: string, width: number, close = false, alpha = 1): void {
    this.path(r, pts, close);
    this.g.globalAlpha = alpha;
    this.g.strokeStyle = color;
    this.g.lineWidth = width;
    this.g.lineJoin = 'round';
    this.g.stroke();
    this.g.globalAlpha = 1;
  }

  circle(r: Region, a: number, b: number, rad: number, color: string, stroke = 0): void {
    const [x, y] = regionPx(r, a, b);
    const px = rad * Math.min(r.w, r.h);
    this.g.beginPath();
    this.g.arc(x, y, px, 0, Math.PI * 2);
    if (stroke > 0) {
      this.g.strokeStyle = color;
      this.g.lineWidth = stroke;
      this.g.stroke();
    } else {
      this.g.fillStyle = color;
      this.g.fill();
    }
  }

  /** Copies a lofted region's top half (keel to the top) onto its bottom half, flipped: the -z side mirrors the +z side. */
  mirrorHalf(r: Region): void {
    const g = this.g;
    g.save();
    g.translate(0, 2 * r.y + r.h);
    g.scale(1, -1);
    g.drawImage(g.canvas, r.x, r.y, r.w, r.h / 2, r.x, r.y, r.w, r.h / 2);
    g.restore();
  }

  /** Short scratches: light and dark, seeded so every load paints the same ship. */
  scuffs(r: Region, n: number, bMin: number, bMax: number, seed: number): void {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const a = rnd();
      const b = bMin + rnd() * (bMax - bMin);
      const len = 0.01 + rnd() * 0.025;
      this.line(r, [[a, b], [a + len, b + (rnd() - 0.5) * 0.02]], rnd() < 0.6 ? '#f4ecdc' : INK, 1, false, rnd() < 0.6 ? 0.55 : 0.2);
    }
  }
}

/** The hull's paint across: x along the ship (nose -6.05 to tail 4.6). */
const hullA = (x: number) => (x + 6.05) / 10.65;
/** The cabin's (-4.8 to 4.6). */
const cabinA = (x: number) => (x + 4.8) / 9.4;

function paintHull(p: Painter): void {
  const r = R.hull;
  const at = (pts: ReadonlyArray<readonly [number, number]>): P[] => pts.map(([x, b]) => [hullA(x), b]);
  p.fill(r, CREAM);
  // The keel, dark, under a darker seam.
  p.rect(r, 0, 0, 1, 0.115, DARK);
  p.rect(r, 0, 0.115, 1, 0.13, METAL);
  // Teal: the nose's top and the stripe along its shoulder, a band slanting back from under the windscreen, the
  // flank under the pods, a flash at the tail.
  p.poly(r, at([[-6.05, 0.4], [-4.5, 0.42], [-4.5, 0.5], [-6.05, 0.5]]), TEAL);
  p.poly(r, at([[-6.05, 0.34], [-5.0, 0.37], [-4.4, 0.41], [-6.05, 0.4]]), TEAL);
  p.poly(r, at([[-3.95, 0.4], [-2.55, 0.4], [-1.7, 0.15], [-3.1, 0.15]]), TEAL);
  p.poly(r, at([[-0.5, 0.31], [2.4, 0.31], [2.9, 0.5], [-0.3, 0.5]]), TEAL);
  p.poly(r, at([[3.0, 0.13], [4.6, 0.13], [4.6, 0.3], [3.5, 0.3]]), TEAL);
  // A soft shade low on the flank (the drawings' one hard shadow under the shoulder).
  p.rect(r, 0, 0.13, 1, 0.165, CREAM_SHADE);
  // Panel lines.
  for (const x of [-4.4, -1.2, 1.4, 3.3]) p.line(r, at([[x, 0.11], [x, 0.5]]), INK, 1.5, false, 0.6);
  p.line(r, at([[-4.4, 0.21], [4.6, 0.21]]), INK, 1.5, false, 0.5);
  p.line(r, at([[-6.05, 0.36], [-4.4, 0.36]]), INK, 1.5, false, 0.5);
  p.line(r, [[0, 0.13], [1, 0.13]], INK, 2, false, 0.8);
  p.scuffs(r, 26, 0.14, 0.45, 11);
  p.mirrorHalf(r);
}

function paintCabin(p: Painter): void {
  const r = R.cabin;
  const at = (pts: ReadonlyArray<readonly [number, number]>): P[] => pts.map(([x, b]) => [cabinA(x), b]);
  p.fill(r, CREAM);
  // The wraparound windscreen, a streak of sky across it, its frame and the post between front and side.
  const screen = at([[-4.8, 0.17], [-2.15, 0.19], [-1.95, 0.5], [-4.8, 0.5]]);
  p.poly(r, screen, GLASS);
  p.poly(r, at([[-4.35, 0.27], [-3.95, 0.27], [-3.2, 0.47], [-3.6, 0.47]]), GLASS_HI);
  p.poly(r, at([[-3.75, 0.27], [-3.62, 0.27], [-2.9, 0.47], [-3.03, 0.47]]), GLASS_HI);
  p.line(r, screen, INK, 2.5, true);
  p.line(r, at([[-3.05, 0.18], [-2.9, 0.38]]), CREAM, 5);
  p.line(r, at([[-3.05, 0.18], [-2.9, 0.38]]), INK, 1, false, 0.7);
  // The cabin's side window and the skylight in the roof.
  const side = at([[-1.75, 0.21], [-0.55, 0.21], [-0.55, 0.355], [-1.75, 0.355]]);
  p.poly(r, side, METAL);
  p.poly(r, at([[-1.67, 0.225], [-0.63, 0.225], [-0.63, 0.34], [-1.67, 0.34]]), GLASS);
  p.poly(r, at([[-1.5, 0.23], [-1.25, 0.23], [-1.0, 0.335], [-1.25, 0.335]]), GLASS_HI);
  p.line(r, side, INK, 2, true);
  const sky = at([[-0.9, 0.455], [0.4, 0.455], [0.4, 0.5], [-0.9, 0.5]]);
  p.poly(r, sky, GLASS);
  p.line(r, at([[-0.9, 0.5], [-0.9, 0.455], [0.4, 0.455], [0.4, 0.5]]), INK, 2);
  // Teal down the spine to the tail.
  p.poly(r, at([[0.7, 0.42], [4.6, 0.42], [4.6, 0.5], [0.7, 0.5]]), TEAL);
  for (const x of [-1.9, 0.55, 2.7]) p.line(r, at([[x, 0.17], [x, 0.5]]), INK, 1.5, false, 0.55);
  p.scuffs(r, 14, 0.2, 0.48, 23);
  p.mirrorHalf(r);
}

function paintEngine(p: Painter): void {
  const r = R.engine;
  p.fill(r, CREAM);
  p.rect(r, 0, 0, 0.08, 1, METAL);
  p.rect(r, 0.08, 0, 0.2, 1, TEAL);
  p.rect(r, 0.7, 0, 0.86, 1, TEAL);
  p.rect(r, 0.86, 0, 1, 1, DARK);
  for (const a of [0.08, 0.2, 0.7, 0.86]) p.line(r, [[a, 0], [a, 1]], INK, 2, false, 0.8);
  p.line(r, [[0.45, 0], [0.45, 1]], INK, 1.5, false, 0.5);
  for (const b of [0.125, 0.375, 0.625, 0.875]) p.line(r, [[0.2, b], [0.7, b]], INK, 1, false, 0.35);
  p.scuffs(r, 12, 0.05, 0.95, 37);
}

function paintWing(p: Painter): void {
  const r = R.wing;
  // Across: chord x from -2.4 to 4.3; down: span 0 (root) to 4.1 (tip).
  const at = (x: number, z: number): P => [(x + 2.4) / 6.7, z / 4.1];
  const lead = (z: number) => -2.4 + (5.1 * z) / 4.1;
  const trail = (z: number) => 4.3 - (0.4 * z) / 4.1;
  const chord = (z: number, f: number) => at(lead(z) + f * (trail(z) - lead(z)), z);
  p.fill(r, CREAM);
  p.poly(r, [chord(3.0, 0), at(2.7, 4.1), at(3.9, 4.1), chord(3.0, 1)], TEAL);
  p.poly(r, [chord(0.9, 0.38), chord(3.0, 0.38), chord(3.0, 0.64), chord(0.9, 0.64)], TEAL);
  p.line(r, [chord(3.0, 0), chord(3.0, 1)], INK, 1.5, false, 0.6);
  p.line(r, [chord(0.9, 0.38), chord(3.0, 0.38)], INK, 1.5, false, 0.6);
  p.line(r, [chord(0.9, 0.64), chord(3.0, 0.64)], INK, 1.5, false, 0.6);
  p.line(r, [chord(0.9, 0), chord(0.9, 1)], INK, 1.5, false, 0.5);
  p.line(r, [chord(2.0, 0.64), chord(2.0, 1)], INK, 1, false, 0.4);
  p.scuffs(r, 10, 0.1, 0.9, 53);
}

function paintRears(p: Painter): void {
  let r: Region = R.rear;
  p.fill(r, CREAM);
  p.rect(r, 0, 0, 1, 0.12, TEAL);
  p.rect(r, 0, 0.8, 1, 1, DARK);
  p.rect(r, 0.3, 0.26, 0.7, 0.8, DARK);
  p.rect(r, 0.36, 0.32, 0.64, 0.74, METAL);
  p.line(r, [[0.3, 0.8], [0.3, 0.26], [0.7, 0.26], [0.7, 0.8]], INK, 2);
  p.line(r, [[0, 0.12], [1, 0.12]], INK, 1.5, false, 0.6);
  r = R.cabinRear;
  p.fill(r, CREAM);
  p.rect(r, 0, 0, 1, 0.4, TEAL);
  p.rect(r, 0.28, 0.12, 0.72, 0.3, GLASS);
  p.line(r, [[0.28, 0.12], [0.72, 0.12], [0.72, 0.3], [0.28, 0.3]], INK, 2, true);
}

function paintFaces(p: Painter): void {
  // The fan behind the intake.
  let r: Region = R.fan;
  p.fill(r, DARK);
  p.circle(r, 0.5, 0.5, 0.44, METAL, 3);
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * Math.PI * 2;
    p.line(r, [[0.5 + Math.cos(t) * 0.12, 0.5 + Math.sin(t) * 0.12], [0.5 + Math.cos(t + 0.35) * 0.42, 0.5 + Math.sin(t + 0.35) * 0.42]], METAL_HI, 2);
  }
  p.circle(r, 0.5, 0.5, 0.12, METAL_HI);
  p.circle(r, 0.5, 0.5, 0.12, INK, 1.5);
  // The nozzle: rings stepping into the dark.
  r = R.nozzle;
  p.fill(r, METAL);
  p.circle(r, 0.5, 0.5, 0.4, '#24282b');
  p.circle(r, 0.5, 0.5, 0.3, METAL_HI, 2);
  p.circle(r, 0.5, 0.5, 0.24, '#15181a');
  p.circle(r, 0.5, 0.5, 0.14, METAL, 2);
  p.circle(r, 0.5, 0.5, 0.08, '#0c0e0f');
}

function paintSmall(p: Painter): void {
  const vent = R.vent;
  p.fill(vent, CREAM);
  p.rect(vent, 0.1, 0.14, 0.9, 0.86, DARK);
  for (let b = 0.26; b < 0.8; b += 0.14) p.line(vent, [[0.12, b], [0.88, b]], METAL_HI, 2);
  p.line(vent, [[0.1, 0.14], [0.9, 0.14], [0.9, 0.86], [0.1, 0.86]], INK, 1.5, true);
  // The nose's front: teal over the top, the chin grille below.
  const nose = R.nose;
  p.fill(nose, CREAM);
  p.rect(nose, 0, 0, 1, 0.22, TEAL);
  p.rect(nose, 0.24, 0.42, 0.76, 0.9, METAL);
  p.rect(nose, 0.27, 0.48, 0.73, 0.86, DARK);
  for (let b = 0.56; b < 0.84; b += 0.09) p.line(nose, [[0.29, b], [0.71, b]], METAL_HI, 1.5);
  p.line(nose, [[0.24, 0.42], [0.76, 0.42], [0.76, 0.9], [0.24, 0.9]], INK, 1.5, true);
  p.line(nose, [[0, 0.22], [1, 0.22]], INK, 1.5, false, 0.6);
  paintLamp(p, R.lamp, true);
  p.fill(R.metal, METAL);
  p.rect(R.metal, 0, 0, 1, 0.3, METAL_HI);
  p.fill(R.pad, '#4d5155');
  p.rect(R.pad, 0, 0, 1, 0.35, '#6a6f73');
  p.fill(R.legCream, CREAM);
  p.rect(R.legCream, 0, 0.6, 1, 1, CREAM_SHADE);
  p.line(R.legCream, [[0, 0.5], [1, 0.5]], INK, 1.5, false, 0.6);
  p.fill(R.cream, CREAM);
  p.fill(R.teal, TEAL);
  p.fill(R.glass, GLASS);
}

/** An amber running lamp: a dark rim, the glass, a hot core. `rim` false paints only the light (the glow map). */
function paintLamp(p: Painter, r: Region, rim: boolean): void {
  p.fill(r, rim ? LAMP_RIM : '#000000');
  p.rect(r, 0.08, 0.18, 0.92, 0.82, LAMP);
  p.rect(r, 0.18, 0.4, 0.82, 0.6, LAMP_HOT);
}

export interface SkiffPaint {
  color: THREE.CanvasTexture;
  glow: THREE.CanvasTexture;
}

export function paintSkiff(): SkiffPaint {
  const c = document.createElement('canvas');
  c.width = ATLAS.w;
  c.height = ATLAS.h;
  const p = new Painter(c.getContext('2d')!);
  paintHull(p);
  paintCabin(p);
  paintEngine(p);
  paintWing(p);
  paintRears(p);
  paintFaces(p);
  paintSmall(p);
  // The glow map: black but for the lamps (half size: it only has to find them).
  const e = document.createElement('canvas');
  e.width = ATLAS.w / 2;
  e.height = ATLAS.h / 2;
  const eg = e.getContext('2d')!;
  eg.fillStyle = '#000000';
  eg.fillRect(0, 0, e.width, e.height);
  eg.scale(0.5, 0.5);
  paintLamp(new Painter(eg), R.lamp, false);
  const tex = (canvas: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.NoColorSpace;
    return t;
  };
  return { color: tex(c), glow: tex(e) };
}
