import type * as THREE from 'three';
import { REGIONS as R } from './atlas';
import { beam, box, loft, merge, mirrorZ, pad, slab, smoothSections, surfaceZ, type Section } from './shapes';

/**
 * THE SKIFF's shape (the owner's turnaround, docs/art-refs/skiff-turnaround.webp): a stubby shuttle, cream and
 * teal, a wraparound windscreen over a wedge nose, swept wings, two big engine pods high on the tail and six
 * landing legs. World units: about 12 long, nose toward -x, up +y, the landing pads' feet at y = 0.
 * Geometry only (no canvas), so tests can measure it; `Skiff.ts` paints and assembles it.
 */

/** The lower hull's sections, nose to tail (smoothed): a wedge nose widening into a squat, rounded body. */
const HULL: Section[] = [
  { x: -6.05, w: 0.78, yb: 1.66, yt: 2.5 },
  { x: -5.75, w: 1.18, yb: 1.5, yt: 2.8 },
  { x: -5.1, w: 1.56, yb: 1.4, yt: 3.08 },
  { x: -4.2, w: 1.86, yb: 1.34, yt: 3.26 },
  { x: -2.8, w: 2.06, yb: 1.3, yt: 3.36 },
  { x: -0.5, w: 2.1, yb: 1.3, yt: 3.42 },
  { x: 2.0, w: 2.0, yb: 1.32, yt: 3.42 },
  { x: 3.8, w: 1.76, yb: 1.38, yt: 3.36 },
  { x: 4.6, w: 1.56, yb: 1.46, yt: 3.3 },
];
export const HULL_N = 3;

/** The cabin on the hull: the windscreen rising from the nose, a flat roof back to the tail. */
const CABIN: Section[] = [
  { x: -4.8, w: 1.16, yb: 2.9, yt: 3.18 },
  { x: -4.2, w: 1.44, yb: 2.9, yt: 3.62 },
  { x: -3.2, w: 1.54, yb: 2.9, yt: 4.26 },
  { x: -2.0, w: 1.54, yb: 2.9, yt: 4.62 },
  { x: -0.5, w: 1.5, yb: 2.9, yt: 4.76 },
  { x: 2.5, w: 1.42, yb: 2.9, yt: 4.76 },
  { x: 4.0, w: 1.32, yb: 2.9, yt: 4.6 },
  { x: 4.6, w: 1.26, yb: 2.9, yt: 4.46 },
];
export const CABIN_N = 3.4;
export const HULL_SECTIONS = smoothSections(HULL, 4);
const CABIN_SECTIONS = smoothSections(CABIN, 4);

/** An engine pod's profile (x, radius, where it sits across the paint): the intake's lip, the barrel, the nozzle's rim, the recess. */
const POD: Section[] = (
  [
    [2.12, 0.94, 0],
    [1.95, 1.1, 0.04],
    [2.16, 1.27, 0.08],
    [2.6, 1.34, 0.16],
    [5.4, 1.34, 0.84],
    [5.7, 1.28, 0.9],
    [6.0, 1.21, 0.95],
    [6.0, 0.97, 0.98],
    [5.82, 0.97, 1],
  ] as const
).map(([x, r, a]) => ({ x, w: r, yb: -r, yt: r, a }));

/** Where the pods hang (the +z one; the other mirrors it), and their nozzles' centres (for the exhaust glow). */
export const POD_AT = { y: 3.7, z: 2.5 } as const;
export const NOZZLES: ReadonlyArray<readonly [number, number, number]> = [
  [6.1, POD_AT.y, POD_AT.z],
  [6.1, POD_AT.y, -POD_AT.z],
];

/** A wing's outline from above, its root at z = 0: leading edge swept hard back, a short tip, a straight trailing edge. */
export const WING: ReadonlyArray<readonly [number, number]> = [
  [-2.4, 0],
  [2.7, 4.1],
  [3.9, 4.1],
  [4.3, 0],
];
const WING_ROOT = { y: 2.72, z: 1.75, dihedral: 0.1, thick: 0.38 } as const;

/** The belly, where the legs fold up to, and how narrow they fold in (z) as they come up. */
export const BELLY_Y = 1.34;
export const GEAR_TUCK = 0.55;

export interface SkiffGeometry {
  /** Everything that doesn't move: hull, cabin, pods, wings, lamps, vents. */
  body: THREE.BufferGeometry;
  /** The six legs, down; they fold up into the belly (`BELLY_Y`). */
  gear: THREE.BufferGeometry;
}

export function buildSkiffGeometry(): SkiffGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const both = (g: THREE.BufferGeometry) => parts.push(g, mirrorZ(g));

  parts.push(loft(HULL_SECTIONS, { around: 40, n: HULL_N, region: R.hull, startCap: R.nose, endCap: R.rear }));
  parts.push(loft(CABIN_SECTIONS, { around: 36, n: CABIN_N, region: R.cabin, startCap: R.glass, endCap: R.cabinRear }));

  // The engine pods, each with a lamp strip down its outer side and a pylon onto the cabin's flank.
  const pod = loft(POD, { around: 28, n: 2, region: R.engine, startCap: R.fan, endCap: R.nozzle, hard: true });
  pod.translate(0, POD_AT.y, POD_AT.z);
  const podLamp = box([4.2, POD_AT.y + 0.05, POD_AT.z + 1.33], [1.05, 0.2, 0.12], R.lamp);
  const pylon = box([3.6, POD_AT.y - 0.35, POD_AT.z - 1.1], [2.6, 0.7, 0.8], R.cream);
  both(merge([pod, podLamp, pylon]));

  // The wings: lamps on the tips' leading and trailing edges, tilted up a little toward the tips.
  const lead = Math.atan2(WING[1][1] - WING[0][1], WING[1][0] - WING[0][0]);
  const wingParts = [
    slab(WING, WING_ROOT.thick, R.wing),
    box([2.05, 0, 3.55], [1.15, 0.2, 0.16], R.lamp, -lead),
    box([3.98, 0, 3.55], [0.16, 0.2, 0.95], R.lamp),
  ];
  const wing = merge(wingParts);
  wing.rotateX(-WING_ROOT.dihedral);
  wing.translate(0, WING_ROOT.y, WING_ROOT.z);
  // An intake under each wing root, and a lamp on each cheek of the nose.
  const intake = box([-0.7, 2.12, 2.25], [1.05, 0.5, 0.9], R.vent);
  const cheek = box([-4.95, 2.08, surfaceZ(HULL_SECTIONS, HULL_N, -4.95, 2.08)], [1.15, 0.2, 0.14], R.lamp, -0.5);
  both(merge([wing, intake, cheek]));

  return { body: merge(parts), gear: buildGear() };
}

/** Six legs: a pair under the cockpit, a splayed pair with cream covers under the wings, a pair under the pods. */
function buildGear(): THREE.BufferGeometry {
  const side: THREE.BufferGeometry[] = [];
  const strutPair = (hip: [number, number, number], foot: [number, number, number]) => {
    for (const dx of [-0.14, 0.14]) side.push(beam([hip[0] + dx, hip[1], hip[2]], [foot[0] + dx, foot[1] + 0.16, foot[2]], 0.12, R.metal));
    side.push(pad(foot, 0.9, 0.7, 0.18, R.pad));
  };
  strutPair([-3.4, BELLY_Y + 0.1, 1.2], [-4.0, 0, 1.9]);
  side.push(beam([-0.2, BELLY_Y + 0.15, 1.7], [0, 0.72, 2.4], 0.7, R.legCream, 0.2));
  strutPair([0, 0.8, 2.4], [0.1, 0, 3.0]);
  strutPair([3.6, BELLY_Y + 0.15, 1.2], [4.2, 0, 2.0]);
  const one = merge(side);
  return merge([one, mirrorZ(one)]);
}
