import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { BELLY_Y, GEAR_TUCK, buildSkiffGeometry } from '../src/scenes/level/lantern/world/skiff/model';
import { inkHullGeometry } from '../src/three/inkHull';
import { CROSSING } from '../src/config/crossing';
import { LANTERN_WORLD } from '../src/config/lantern';

const geo = buildSkiffGeometry();

function bounds(g: THREE.BufferGeometry): THREE.Box3 {
  g.computeBoundingBox();
  return g.boundingBox!.clone();
}

/** Triangles whose winding disagrees with their normals (they would be culled: drawn inside out). */
function insideOut(g: THREE.BufferGeometry): number {
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  const [a, b, c, face, avg, tmp] = [0, 0, 0, 0, 0, 0].map(() => new THREE.Vector3());
  let bad = 0;
  for (let t = 0; t < p.count; t += 3) {
    a.fromBufferAttribute(p, t);
    b.fromBufferAttribute(p, t + 1).sub(a);
    c.fromBufferAttribute(p, t + 2).sub(a);
    face.crossVectors(b, c);
    if (face.lengthSq() < 1e-12) continue;
    avg.set(0, 0, 0);
    for (let k = 0; k < 3; k++) avg.add(tmp.fromBufferAttribute(n, t + k));
    if (face.dot(avg) <= 0) bad++;
  }
  return bad;
}

describe('the skiff (the owner\'s design, in 3D)', () => {
  const body = bounds(geo.body);
  const gear = bounds(geo.gear);

  it('is about 12 long with its nose toward -x, stands on its pads at y = 0, and is the same on both sides', () => {
    expect(body.min.x).toBeCloseTo(-6.05, 1);
    expect(body.max.x).toBeCloseTo(6.0, 1);
    expect(gear.min.y).toBeCloseTo(0, 6);
    expect(body.min.y).toBeGreaterThan(1);
    expect(body.min.z).toBeCloseTo(-body.max.z, 6);
    expect(gear.min.z).toBeCloseTo(-gear.max.z, 6);
  });

  it('has no face drawn inside out', () => {
    expect(insideOut(geo.body)).toBe(0);
    expect(insideOut(geo.gear)).toBe(0);
  });

  it('folds its legs away under the hull', () => {
    expect(Math.max(-gear.min.z, gear.max.z) * GEAR_TUCK).toBeLessThan(2.1);
    expect(gear.max.y).toBeGreaterThan(BELLY_Y);
  });

  it('fits through THE CROSSING\'s rings: flown through the middle, its wings clear the ring', () => {
    expect(body.max.z * CROSSING.skiff.scale).toBeLessThan(CROSSING.ringRadius);
  });

  it('stands on the dock\'s deck behind the lane, nothing poking out in front of it', () => {
    const S = LANTERN_WORLD.skiff;
    const place = (g: THREE.BufferGeometry) => g.clone().scale(S.scale, S.scale, S.scale).rotateY(S.yaw).translate(0, 0, -S.back);
    expect(bounds(place(geo.body)).max.z).toBeLessThan(0);
    const legs = place(geo.gear);
    const p = legs.getAttribute('position') as THREE.BufferAttribute;
    let feet = 0;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 1e-4) continue;
      feet++;
      expect(p.getZ(i)).toBeLessThan(0);
      expect(p.getZ(i)).toBeGreaterThan(-LANTERN_WORLD.terrainBack);
    }
    expect(feet).toBeGreaterThan(0);
  });
});

describe('the ink outline (inverted hull)', () => {
  it('pushes a box out evenly, corners and all, so the line round it stays closed', () => {
    const out = inkHullGeometry(new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), 0.1);
    const p = out.getAttribute('position') as THREE.BufferAttribute;
    const corners = new Set<string>();
    const d = 0.5 + 0.1 / Math.sqrt(3);
    for (let i = 0; i < p.count; i++) {
      corners.add(`${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`);
      for (const v of [p.getX(i), p.getY(i), p.getZ(i)]) expect(Math.abs(v)).toBeCloseTo(d, 5);
    }
    expect(corners.size).toBe(8);
  });
});
