import * as THREE from 'three';

/**
 * An ink outline for a 3D model, so it reads like the HD chapters' drawings:
 * the "inverted hull" trick. A copy of the model, pushed out along its
 * smoothed normals by `thickness` and drawn back faces only in the ink colour,
 * shows as a line round the silhouette and where parts meet. Built once
 * (non-indexed geometry in), one extra draw.
 */
export function inkHullGeometry(geometry: THREE.BufferGeometry, thickness: number): THREE.BufferGeometry {
  const src = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = src.getAttribute('position') as THREE.BufferAttribute;
  const n = p.count;
  // Corners at the same place share one normal (a box's corner pushes out diagonally, so the hull stays closed).
  const ids = new Int32Array(n);
  const seen = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const key = `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
    let id = seen.get(key);
    if (id === undefined) {
      id = seen.size;
      seen.set(key, id);
    }
    ids[i] = id;
  }
  // Each face's normal, weighted by its angle at the corner: how a face happens to be split into triangles
  // doesn't tip the push (a box's corner goes out exactly along its diagonal).
  const acc = new Float32Array(seen.size * 3);
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const face = new THREE.Vector3();
  for (let t = 0; t + 2 < n; t += 3) {
    for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, t + k);
    face.crossVectors(e1.subVectors(v[1], v[0]), e2.subVectors(v[2], v[0]));
    if (face.lengthSq() < 1e-14) continue;
    face.normalize();
    for (let k = 0; k < 3; k++) {
      e1.subVectors(v[(k + 1) % 3], v[k]);
      e2.subVectors(v[(k + 2) % 3], v[k]);
      const angle = e1.angleTo(e2);
      const id = ids[t + k] * 3;
      acc[id] += face.x * angle;
      acc[id + 1] += face.y * angle;
      acc[id + 2] += face.z * angle;
    }
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const id = ids[i] * 3;
    const len = Math.hypot(acc[id], acc[id + 1], acc[id + 2]) || 1;
    out[i * 3] = p.getX(i) + (acc[id] / len) * thickness;
    out[i * 3 + 1] = p.getY(i) + (acc[id + 1] / len) * thickness;
    out[i * 3 + 2] = p.getZ(i) + (acc[id + 2] / len) * thickness;
  }
  if (src !== geometry) src.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  return g;
}

/** The outline as a mesh, in `color`. */
export function inkHull(geometry: THREE.BufferGeometry, thickness: number, color: number): THREE.Mesh {
  return new THREE.Mesh(inkHullGeometry(geometry, thickness), new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }));
}
