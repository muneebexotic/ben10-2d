import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkHull } from '../../../../three/inkHull';

const BRASS = 0xc8963e;
const BAND = 0x8a5a24;
const GLASS = 0x6af0e0;
const INK = 0x1b1f22;
const EXHAUST = 0x5af0e8;
/** The exhaust glow's size at full burn (units) and its flicker. */
const EXHAUST_SIZE = 2.2;
const FLICKER = 0.08;
/** Where the two engines sit (the stern, either side). */
const NOZZLES: ReadonlyArray<readonly [number, number, number]> = [
  [-0.95, 0.05, 2.35],
  [0.95, 0.05, 2.35],
];

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  const out = mergeGeometries(flat, false);
  for (const g of parts) g.dispose();
  for (const g of flat) g.dispose();
  if (!out) throw new Error('Dropship: parts that cannot merge');
  return out;
}

/**
 * A Lantern dropship (an original design, made in code): a squat brass
 * hull in eight facets with darker bands, a pointed prow, forward-swept
 * wings with lamps at their tips, a fin, two engine pods. Teal glass along
 * its brow. Nose toward -z, about 5 long and 4.4 across at scale 1.
 * Three draws for the ship (brass, glass, ink), one sprite per engine.
 */
export class Dropship {
  readonly group = new THREE.Group();
  private readonly exhaust: THREE.Sprite[] = [];

  constructor(ramp: THREE.Texture, glow: THREE.Texture, tone: number) {
    const brass: THREE.BufferGeometry[] = [];
    // The hull: eight facets, wider at the stern; the prow a cone ahead of it.
    const hull = new THREE.CylinderGeometry(0.7, 1.05, 3.6, 8);
    hull.rotateX(-Math.PI / 2);
    hull.translate(0, 0, 0.4);
    brass.push(hull);
    const prow = new THREE.ConeGeometry(0.7, 1.4, 8);
    prow.rotateX(-Math.PI / 2);
    prow.translate(0, 0, -2.1);
    brass.push(prow);
    // Wings, swept forward from the stern, a little anhedral.
    for (const s of [-1, 1]) {
      const wing = new THREE.BoxGeometry(2.1, 0.12, 0.9);
      wing.rotateY(s * 0.35);
      wing.rotateZ(-s * 0.12);
      wing.translate(s * 1.55, -0.15, 0.9);
      brass.push(wing);
      // An engine pod under each wing root.
      const pod = new THREE.CylinderGeometry(0.32, 0.4, 1.5, 8);
      pod.rotateX(-Math.PI / 2);
      pod.translate(s * 0.95, 0.05, 1.6);
      brass.push(pod);
    }
    const fin = new THREE.BoxGeometry(0.12, 0.9, 1.1);
    fin.translate(0, 0.95, 1.5);
    brass.push(fin);
    const brassGeo = merge(brass);
    const brassMat = new THREE.MeshToonMaterial({ color: BRASS, gradientMap: ramp });
    brassMat.color.multiplyScalar(tone);
    this.group.add(new THREE.Mesh(brassGeo, brassMat));

    // Darker bands round the hull and the pods' lips.
    const bands: THREE.BufferGeometry[] = [];
    for (const z of [-0.9, 0.6, 2.0]) {
      const r = 0.72 + (z + 1.4) * 0.095;
      const t = new THREE.TorusGeometry(r, 0.07, 4, 8);
      t.rotateZ(Math.PI / 8);
      t.translate(0, 0, z);
      bands.push(t);
    }
    const bandMat = new THREE.MeshToonMaterial({ color: BAND, gradientMap: ramp });
    bandMat.color.multiplyScalar(tone);
    this.group.add(new THREE.Mesh(merge(bands), bandMat));

    // Glass: the brow's window strip and the wingtip lamps.
    const glass: THREE.BufferGeometry[] = [];
    const brow = new THREE.BoxGeometry(0.9, 0.18, 1.1);
    brow.rotateX(-0.25);
    brow.translate(0, 0.72, -0.9);
    glass.push(brow);
    for (const s of [-1, 1]) {
      const lamp = new THREE.SphereGeometry(0.16, 8, 6);
      lamp.translate(s * 2.55, -0.3, 0.55);
      glass.push(lamp);
    }
    this.group.add(new THREE.Mesh(merge(glass), new THREE.MeshBasicMaterial({ color: GLASS })));
    this.group.add(inkHull(brassGeo, 0.06, INK));

    for (const [x, y, z] of NOZZLES) {
      const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: EXHAUST, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      e.position.set(x, y, z);
      e.scale.setScalar(EXHAUST_SIZE);
      this.exhaust.push(e);
      this.group.add(e);
    }
  }

  /** The engines' glow: 0 cold, 1 full burn; `ms` drives the flicker. */
  setThrust(power: number, ms: number): void {
    for (let i = 0; i < this.exhaust.length; i++) {
      const e = this.exhaust[i];
      e.visible = power > 0.01;
      e.material.opacity = Math.min(1, power);
      e.scale.setScalar(EXHAUST_SIZE * (0.6 + 0.4 * power) * (1 + FLICKER * Math.sin(ms * 0.033 + i * 2.3)));
    }
  }
}
