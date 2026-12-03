import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NIGHTFALL_WORLD } from '../../../../config/nightfall';

/**
 * Chapter 12's 3D pieces (original designs, made in code): the flagship
 * NIGHTFALL, the fleet's wedge ships, boarding pods streaking down, and the
 * flagship's insides (plated walls with red seams, windows the stolen light
 * pours through, the reactor).
 */

const C = NIGHTFALL_WORLD.interior;

/** A seeded random (the same fleet every time). */
function rng(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/**
 * Merges geometries into one (one draw), disposing the parts. Extruded shapes have no index and boxes do; a merge
 * needs all or none, so mixed parts are all made non-indexed first.
 */
function mergeAll(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const mixed = parts.some((g) => g.index === null) && parts.some((g) => g.index !== null);
  const ready = mixed ? parts.map((g) => (g.index ? g.toNonIndexed() : g)) : parts;
  const merged = mergeGeometries(ready, false);
  for (const g of ready) g.dispose();
  if (mixed) for (const g of parts) g.dispose();
  if (!merged) throw new Error('NIGHTFALL: parts that cannot merge');
  return merged;
}

/** An arrowhead outline in the XZ plane, nose toward +x, `len` long and `wide` across. */
function arrowShape(len: number, wide: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(len / 2, 0);
  s.lineTo(-len * 0.1, wide / 2);
  s.lineTo(-len / 2, wide * 0.42);
  s.lineTo(-len * 0.42, 0);
  s.lineTo(-len / 2, -wide * 0.42);
  s.lineTo(-len * 0.1, -wide / 2);
  s.closePath();
  return s;
}

/** A wedge hull: the arrowhead extruded thin and laid flat (its thickness along y). */
export function wedge(len: number, wide: number, thick: number): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(arrowShape(len, wide), { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.25, bevelSize: thick * 0.2, bevelSegments: 1 });
  g.rotateX(Math.PI / 2);
  g.translate(0, thick / 2, 0);
  return g;
}

/**
 * NIGHTFALL: a long black arrowhead in layered plates, red seams along its length, engines burning at the stern and a
 * siphon at its bow (a ring round a dark funnel). Three draws: plate, seams, glow. `length` in world units.
 */
export function makeFlagship(ramp: THREE.Texture, glow: THREE.Texture, length: number): { group: THREE.Group; siphon: THREE.Mesh; engines: THREE.Sprite[] } {
  const group = new THREE.Group();
  const L = length;
  const plates: THREE.BufferGeometry[] = [wedge(L, L * 0.34, L * 0.05)];
  // A raised spine and two flank plates.
  const spine = wedge(L * 0.62, L * 0.12, L * 0.05);
  spine.translate(-L * 0.08, L * 0.05, 0);
  plates.push(spine);
  for (const s of [-1, 1]) {
    const flank = wedge(L * 0.4, L * 0.1, L * 0.03);
    flank.translate(-L * 0.18, L * 0.02, s * L * 0.11);
    plates.push(flank);
  }
  // A bridge tower on the spine.
  const tower = new THREE.BoxGeometry(L * 0.06, L * 0.07, L * 0.05);
  tower.translate(-L * 0.22, L * 0.12, 0);
  plates.push(tower);
  // The siphon's housing at the bow.
  const funnel = new THREE.CylinderGeometry(L * 0.035, L * 0.06, L * 0.08, 18, 1, true);
  funnel.rotateZ(-Math.PI / 2);
  funnel.translate(L * 0.52, L * 0.02, 0);
  plates.push(funnel);
  const plateGeo = mergeAll(plates);
  const hull = new THREE.Mesh(plateGeo, new THREE.MeshToonMaterial({ color: 0x1a1826, gradientMap: ramp }));
  group.add(hull);
  // Red seams: thin bars along the length and across the plates.
  const seams: THREE.BufferGeometry[] = [];
  for (const z of [-0.07, 0.07]) {
    const b = new THREE.BoxGeometry(L * 0.7, L * 0.004, L * 0.004);
    b.translate(-L * 0.05, L * 0.062, z * L);
    seams.push(b);
  }
  for (let i = 0; i < 9; i++) {
    const b = new THREE.BoxGeometry(L * 0.004, L * 0.004, L * 0.2 - i * L * 0.012);
    b.translate(L * 0.3 - i * L * 0.08, L * 0.052, 0);
    seams.push(b);
  }
  const ring = new THREE.TorusGeometry(L * 0.06, L * 0.006, 8, 32);
  ring.rotateY(Math.PI / 2);
  ring.translate(L * 0.56, L * 0.02, 0);
  seams.push(ring);
  const seamGeo = mergeAll(seams);
  group.add(new THREE.Mesh(seamGeo, new THREE.MeshBasicMaterial({ color: C.seam, fog: false })));
  // The siphon's beam: a pale cylinder from the bow, drawn additively (its length is set by the world).
  const beamGeo = new THREE.CylinderGeometry(L * 0.025, L * 0.05, 1, 16, 1, true);
  beamGeo.translate(0, 0.5, 0);
  const siphon = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  siphon.position.set(L * 0.56, L * 0.02, 0);
  group.add(siphon);
  // Engines at the stern.
  const engines: THREE.Sprite[] = [];
  for (const z of [-0.09, 0, 0.09]) {
    const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff5a3a, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    e.position.set(-L * 0.47, L * 0.025, z * L);
    e.scale.setScalar(L * 0.08);
    group.add(e);
    engines.push(e);
  }
  return { group, siphon, engines };
}

/**
 * The fleet: `n` small wedges with red running lights, scattered through a box (centre, size), turned every way a
 * little. Two instanced draws.
 */
export function makeFleet(n: number, center: THREE.Vector3, size: THREE.Vector3, seed = 7): { ships: THREE.InstancedMesh; lights: THREE.InstancedMesh } {
  const hull = wedge(4, 1.6, 0.4);
  const ships = new THREE.InstancedMesh(hull, new THREE.MeshBasicMaterial({ color: 0x0e0c16, fog: false }), n);
  const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff3a3a, fog: false }), n);
  const rnd = rng(seed);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const k = 1 + rnd() * 3.5;
    p.set(center.x + (rnd() - 0.5) * size.x, center.y + (rnd() - 0.5) * size.y, center.z + (rnd() - 0.5) * size.z);
    e.set((rnd() - 0.5) * 0.3, Math.PI + (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.3);
    q.setFromEuler(e);
    s.setScalar(k);
    m.compose(p, q, s);
    ships.setMatrixAt(i, m);
    // A light at the stern (the wedge points toward -x after its turn, so the stern sits at +x).
    m.makeScale(k, k, k).setPosition(p.x + k * 1.8, p.y + k * 0.25, p.z);
    lights.setMatrixAt(i, m);
  }
  return { ships, lights };
}

/**
 * Boarding pods streaking down the curved sky: `n` thin glowing streaks, each falling along its own line and starting
 * again at the top. One instanced draw; `step` moves them (allocation-free).
 */
export function makePodStreaks(n: number, from: THREE.Vector3, spread: THREE.Vector3, length: number): { mesh: THREE.InstancedMesh; step: (dt: number) => void } {
  const g = new THREE.CylinderGeometry(0.15, 0.6, length, 6, 1, true);
  g.translate(0, length / 2, 0);
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffa060, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), n);
  const rnd = rng(91);
  const xs = new Float32Array(n);
  const zs = new Float32Array(n);
  const ys = new Float32Array(n);
  const vs = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    xs[i] = from.x + (rnd() - 0.5) * spread.x;
    zs[i] = from.z + (rnd() - 0.5) * spread.z;
    ys[i] = from.y + rnd() * spread.y;
    vs[i] = NIGHTFALL_WORLD.pods.speed * (0.7 + rnd() * 0.6);
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.35);
  const p = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const step = (dt: number) => {
    for (let i = 0; i < n; i++) {
      ys[i] -= vs[i] * dt;
      xs[i] -= vs[i] * dt * 0.35;
      if (ys[i] < from.y - spread.y * 0.4) {
        ys[i] += spread.y * 1.4;
        xs[i] += vs[i] * 0.35 * (spread.y * 1.4) / vs[i];
      }
      p.set(xs[i], ys[i], zs[i]);
      m.compose(p, q, one);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  step(0);
  return { mesh, step };
}

/** The flagship's wall plating, painted once: dark plates, bevels, rivets, a red seam every few plates. */
export function shipWallTexture(size = 256): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d')!;
  const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
  g.fillStyle = hex(C.plate);
  g.fillRect(0, 0, size, size);
  const n = 4;
  const step = size / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x * step;
      const py = y * step;
      g.fillStyle = (x + y) % 2 === 0 ? hex(C.plateLight) : hex(0x2a2640);
      g.fillRect(px + 3, py + 3, step - 6, step - 6);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(px + 3, py + step - 8, step - 6, 5);
      g.fillStyle = 'rgba(255,255,255,0.06)';
      g.fillRect(px + 3, py + 3, step - 6, 3);
      g.fillStyle = '#0c0a14';
      for (const [rx, ry] of [[8, 8], [step - 10, 8], [8, step - 10], [step - 10, step - 10]]) g.fillRect(px + rx, py + ry, 3, 3);
    }
  }
  g.fillStyle = hex(C.seam);
  g.fillRect(0, step * 2 - 2, size, 3);
  g.fillRect(step * 2 - 2, 0, 3, step * 2);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}

/**
 * The flagship's insides behind the lane from `fromX` to `toX` (tiles): the back wall (plated, the window strips cut
 * where the stolen light pours through), red seam strips along the floor's edge, ribs overhead. A handful of draws.
 */
export function makeInterior(ramp: THREE.Texture, glow: THREE.Texture, fromX: number, toX: number, floorY: number, ceilY: number, back: number): THREE.Group {
  const group = new THREE.Group();
  const width = toX - fromX;
  const tex = shipWallTexture();
  tex.repeat.set(width / 8, (floorY - ceilY + 20) / 8);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, floorY - ceilY + 20), new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp }));
  wall.position.set(fromX + width / 2, (floorY + ceilY) / 2, -back);
  group.add(wall);
  // Windows: tall strips of light, each with a glow in front.
  const winGeo: THREE.BufferGeometry[] = [];
  for (let x = fromX + 6; x < toX - 2; x += C.windowsEvery) {
    const g = new THREE.PlaneGeometry(3, (floorY - ceilY) * 0.55);
    g.translate(x, ceilY + (floorY - ceilY) * 0.45, -back + 0.05);
    winGeo.push(g);
  }
  if (winGeo.length > 0) {
    const geo = mergeAll(winGeo);
    group.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: C.light, fog: false })));
    const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(12, 16), new THREE.MeshBasicMaterial({ map: glow, color: C.light, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), winGeo.length);
    const m = new THREE.Matrix4();
    let i = 0;
    for (let x = fromX + 6; x < toX - 2; x += C.windowsEvery) halo.setMatrixAt(i++, m.makeTranslation(x, ceilY + (floorY - ceilY) * 0.45, -back + 0.3));
    group.add(halo);
  }
  // Red seams along the floor's back edge and under the ceiling.
  const seams: THREE.BufferGeometry[] = [];
  for (const y of [floorY + 0.06, ceilY - 0.4]) {
    const b = new THREE.BoxGeometry(width, 0.12, 0.12);
    b.translate(fromX + width / 2, y, -back + 0.2);
    seams.push(b);
  }
  // Ribs overhead every few tiles.
  const ribs: THREE.BufferGeometry[] = [];
  for (let x = fromX + 3; x < toX; x += 7) {
    const r = new THREE.BoxGeometry(1.2, floorY - ceilY + 4, 1.2);
    r.translate(x, (floorY + ceilY) / 2, -back + 0.7);
    ribs.push(r);
  }
  const seamGeo = mergeAll(seams);
  const ribGeo = mergeAll(ribs);
  group.add(new THREE.Mesh(seamGeo, new THREE.MeshBasicMaterial({ color: C.seam, fog: false })));
  group.add(new THREE.Mesh(ribGeo, new THREE.MeshToonMaterial({ color: 0x24203a, gradientMap: ramp })));
  return group;
}

/** The reactor behind the boss's hall: a tall core of stolen light in a cage of black ribs, clamp arms round it. */
export function makeReactor(ramp: THREE.Texture, glow: THREE.Texture, x: number, floorY: number, z: number): { group: THREE.Group; core: THREE.Mesh; halo: THREE.Sprite } {
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 60, 24, 1, true), new THREE.MeshBasicMaterial({ color: C.light, fog: false }));
  core.position.set(x, floorY + 30, z);
  group.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffd27a, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.8 }));
  halo.position.copy(core.position);
  halo.scale.set(50, 90, 1);
  group.add(halo);
  const cage: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const b = new THREE.BoxGeometry(1, 64, 1);
    b.translate(x + Math.cos(a) * 7, floorY + 30, z + Math.sin(a) * 7);
    cage.push(b);
  }
  for (const h of [4, 30, 56]) {
    const r = new THREE.TorusGeometry(7.4, 0.7, 6, 32);
    r.rotateX(Math.PI / 2);
    r.translate(x, floorY + h, z);
    cage.push(r);
  }
  const cageGeo = mergeAll(cage);
  group.add(new THREE.Mesh(cageGeo, new THREE.MeshToonMaterial({ color: 0x1e1a2e, gradientMap: ramp })));
  return { group, core, halo };
}
