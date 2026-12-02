import * as THREE from 'three';
import { inkHull } from '../../../../../three/inkHull';
import { BELLY_Y, GEAR_TUCK, NOZZLES, buildSkiffGeometry } from './model';
import { paintSkiff } from './paint';

/** How a scene shows the skiff: `tone` scales its paint to the scene's light, `outline` is the ink line's width (units). */
export interface SkiffLook {
  readonly tone: number;
  readonly outline: number;
}

const INK = 0x1b1f22;
const EXHAUST = 0x5af0e8;
/** The exhaust glow's size at full burn (units), and how far its flicker swings. */
const EXHAUST_SIZE = 2.6;
const FLICKER = 0.07;

/**
 * THE SKIFF (the Vigil's lifeboat, drawn by the owner): the model, its legs
 * and its exhaust. Two draws for the ship (paint, ink), two more while the
 * legs are down, one sprite per engine. Nose toward -x, feet at y = 0.
 */
export class Skiff {
  readonly group = new THREE.Group();
  private readonly gear = new THREE.Group();
  private readonly exhaust: THREE.Sprite[] = [];

  constructor(ramp: THREE.Texture, glow: THREE.Texture, look: SkiffLook) {
    const geo = buildSkiffGeometry();
    const paint = paintSkiff();
    const mat = new THREE.MeshToonMaterial({ map: paint.color, emissiveMap: paint.glow, emissive: 0xffffff, gradientMap: ramp });
    mat.color.setScalar(look.tone);
    this.group.add(new THREE.Mesh(geo.body, mat), inkHull(geo.body, look.outline, INK));
    geo.gear.translate(0, -BELLY_Y, 0);
    this.gear.add(new THREE.Mesh(geo.gear, mat), inkHull(geo.gear, look.outline, INK));
    this.gear.position.y = BELLY_Y;
    this.group.add(this.gear);
    for (const [x, y, z] of NOZZLES) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: EXHAUST, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.position.set(x, y, z);
      s.scale.setScalar(EXHAUST_SIZE);
      this.exhaust.push(s);
      this.group.add(s);
    }
  }

  /** The legs: 1 down (landed), 0 folded away (flying). */
  setGear(down: number): void {
    const k = Math.max(0, Math.min(1, down));
    this.gear.visible = k > 0.02;
    this.gear.scale.set(1, Math.max(0.05, k), GEAR_TUCK + (1 - GEAR_TUCK) * k);
  }

  /** The engines' glow: 0 cold, 1 full burn; `ms` drives the flicker. */
  setThrust(power: number, ms = 0): void {
    for (let i = 0; i < this.exhaust.length; i++) {
      const s = this.exhaust[i];
      s.visible = power > 0.01;
      s.material.opacity = Math.min(1, power);
      s.scale.setScalar(EXHAUST_SIZE * (0.6 + 0.4 * power) * (1 + FLICKER * Math.sin(ms * 0.031 + i * 2.1)));
    }
  }
}
