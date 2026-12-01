import * as THREE from 'three';
import { LANTERN_WORLD } from '../../../../config/lantern';

/** The captive star: a white-gold core, a halo sprite, slow flares. */
export function makeStar(glow: THREE.Texture): { group: THREE.Group; halo: THREE.Sprite; core: THREE.Mesh } {
  const S = LANTERN_WORLD.star;
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(S.radius, 32, 16), new THREE.MeshBasicMaterial({ color: S.core, fog: false }));
  group.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: S.glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  halo.scale.setScalar(S.halo);
  group.add(halo);
  const inner = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.8 }));
  inner.scale.setScalar(S.radius * 4);
  group.add(inner);
  return { group, halo, core };
}

/** The orrery's rings round the star: brass tori with teal light strips, each on its own tilt. */
export function makeRings(ramp: THREE.Texture): THREE.Group[] {
  return LANTERN_WORLD.rings.map((r) => {
    const g = new THREE.Group();
    const brass = new THREE.MeshToonMaterial({ color: 0xc8963e, gradientMap: ramp });
    const torus = new THREE.Mesh(new THREE.TorusGeometry(r.radius, r.tube, 10, 96), brass);
    g.add(torus);
    const strip = new THREE.Mesh(new THREE.TorusGeometry(r.radius, r.tube * 0.35, 6, 96), new THREE.MeshBasicMaterial({ color: 0x6af0e0 }));
    strip.position.z = r.tube * 0.7;
    g.add(strip);
    // Spokes of brass every so often.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(r.tube * 1.6, r.tube * 3.2, r.tube * 1.6), brass);
      spoke.position.set(Math.cos(a) * r.radius, Math.sin(a) * r.radius, 0);
      g.add(spoke);
    }
    g.rotation.x = THREE.MathUtils.degToRad(80 + r.tilt);
    g.rotation.y = THREE.MathUtils.degToRad(r.tilt * 0.5);
    g.userData.speed = THREE.MathUtils.degToRad(r.speed);
    return g;
  });
}

/** A gear's outline (teeth round a rim, a hole in the middle), extruded thin: reads as a gear from any side. */
export function gearGeometry(teeth = 14, depth = 0.22): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rIn = 0.82;
  const rOut = 1;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pts: Array<[number, number]> = [
      [a0, rIn],
      [a0 + step * 0.18, rOut],
      [a0 + step * 0.5, rOut],
      [a0 + step * 0.68, rIn],
    ];
    pts.forEach(([a, r], k) => {
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.28, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Gear towers standing on the land behind the lane: an instanced lattice column, an instanced pair of toothed gears
 * on each (they turn), and a lamp at the top. Three draw calls for the lot. `place` puts a base point on the land.
 */
export function makeTowers(ramp: THREE.Texture, fromX: number, toX: number, place: (x: number, zBack: number) => THREE.Vector3): { group: THREE.Group; gears: THREE.InstancedMesh; spin: (dt: number) => void } {
  const T = LANTERN_WORLD.towers;
  const group = new THREE.Group();
  const column = new THREE.BoxGeometry(1, 1, 1, 1, 6, 1);
  column.translate(0, 0.5, 0);
  const cols = new THREE.InstancedMesh(column, new THREE.MeshToonMaterial({ color: 0x6a4a2a, gradientMap: ramp }), T.count);
  const gears = new THREE.InstancedMesh(gearGeometry(), new THREE.MeshToonMaterial({ color: 0xe0ac52, gradientMap: ramp }), T.count * 2);
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe6a8 }), T.count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const axis = new THREE.Vector3(0, 0, 1);
  const spins: Array<{ pos: THREE.Vector3; scale: number; speed: number; angle: number }> = [];
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < T.count; i++) {
    const x = fromX + rnd() * (toX - fromX);
    const back = 60 + rnd() * 260;
    const base = place(x, back);
    const h = T.minH + rnd() * (T.maxH - T.minH);
    const r = 2.5 + rnd() * 3;
    q.identity();
    s.set(r, h, r);
    m.compose(base, q, s);
    cols.setMatrixAt(i, m);
    s.setScalar(r * 0.7);
    m.compose(new THREE.Vector3(base.x, base.y + h + r * 0.6, base.z), q, s);
    lamps.setMatrixAt(i, m);
    for (let k = 0; k < 2; k++) {
      const gr = r * (2.4 + rnd() * 1.8);
      const pos = new THREE.Vector3(base.x + (k ? gr * 0.95 : -gr * 0.5), base.y + h * (0.45 + k * 0.35), base.z + r * 0.6 + 0.4);
      spins.push({ pos, scale: gr, speed: (k ? -1 : 1) * (0.15 + rnd() * 0.25), angle: rnd() * Math.PI });
    }
  }
  const spin = (dt: number) => {
    spins.forEach((g, i) => {
      g.angle += g.speed * dt;
      q.setFromAxisAngle(axis, g.angle);
      s.setScalar(g.scale);
      m.compose(g.pos, q, s);
      gears.setMatrixAt(i, m);
    });
    gears.instanceMatrix.needsUpdate = true;
  };
  spin(0);
  group.add(cols, gears, lamps);
  return { group, gears, spin };
}

/** Pylons under the lane's gantry, from its underside down to the land below (one instanced draw). */
export function makePylons(ramp: THREE.Texture, xs: readonly number[], topY: number, bottomY: number, z: number): THREE.InstancedMesh {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, -0.5, 0);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ color: 0x5a3e24, gradientMap: ramp }), xs.length * 2);
  const m = new THREE.Matrix4();
  xs.forEach((x, i) => {
    m.makeScale(1.6, topY - bottomY, 1.6).setPosition(x, topY, z);
    mesh.setMatrixAt(i * 2, m);
    // A cross-brace.
    m.makeScale(6, 0.8, 0.8).setPosition(x, topY - 6, z + 0.6);
    mesh.setMatrixAt(i * 2 + 1, m);
  });
  return mesh;
}

/** The gate: a huge iris ring set into the shell round the doorway, its blades drawn back. */
export function makeGate(ramp: THREE.Texture, x: number, centerY: number): THREE.Group {
  const g = new THREE.Group();
  const brass = new THREE.MeshToonMaterial({ color: 0xb8843c, gradientMap: ramp });
  const dark = new THREE.MeshToonMaterial({ color: 0x3a2a20, gradientMap: ramp });
  // A ring round the doorway, set into the shell's face; its blades drawn back into the wall behind it.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.7, 8, 40), brass);
  g.add(ring);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 0.3), dark);
    blade.position.set(Math.cos(a) * 5.6, Math.sin(a) * 5.6, -0.2);
    blade.rotation.z = a + Math.PI / 2.4;
    g.add(blade);
  }
  const lamp = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.18, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  lamp.position.z = 0.7;
  g.add(lamp);
  g.position.set(x, centerY, LANTERN_WORLD.terrainFront + 0.15);
  return g;
}

/**
 * THE SKIFF: the lifeboat of the Vigil's crashed starship (an original design): a long ribbed hull like an upturned
 * shell, the wreck's teal light glowing between the ribs, a stubby wing each side and a lantern at the prow the
 * Vigil hung there four hundred years ago. Roughly 12 tiles long; its keel at y = 0, prow toward -x.
 */
export function makeSkiff(ramp: THREE.Texture, glow: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.MeshToonMaterial({ color: 0x46606e, gradientMap: ramp });
  const rib = new THREE.MeshToonMaterial({ color: 0x9aa8b0, gradientMap: ramp });
  const teal = new THREE.MeshBasicMaterial({ color: 0x5af0d8 });
  // The hull: a lathe profile laid along x.
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector2(Math.sin(t * Math.PI) * 2.3 * (0.6 + 0.4 * t), t * 12 - 6));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), hull);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1, 0.7);
  body.position.y = 2;
  g.add(body);
  for (let i = 0; i < 6; i++) {
    const rx = -4 + i * 1.6;
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.1 - Math.abs(i - 2.5) * 0.18, 0.18, 6, 20, Math.PI), rib);
    r.rotation.y = Math.PI / 2;
    r.position.set(rx, 2, 0);
    g.add(r);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 2.6), teal);
    light.position.set(rx + 0.8, 3.3, 0);
    g.add(light);
  }
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.2), hull);
    wing.position.set(1.5, 1.6, side * 1.9);
    wing.rotation.x = side * 0.35;
    g.add(wing);
  }
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffc86a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  lamp.scale.setScalar(4);
  lamp.position.set(-6.4, 3, 0);
  g.add(lamp);
  const engine = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x5af0d8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  engine.scale.setScalar(5);
  engine.position.set(6.4, 2, 0);
  g.add(engine);
  return g;
}

/**
 * THE LEAP's launch tube (an original design): a brass barrel on a cradle, angled up toward the star, light rings
 * round its mouth and a glowing pad where Ben stands. Its foot at (x, floorY), its mouth toward +x.
 */
export function makeTube(ramp: THREE.Texture, glow: THREE.Texture, x: number, floorY: number): THREE.Group {
  const g = new THREE.Group();
  const brass = new THREE.MeshToonMaterial({ color: 0xc8923e, gradientMap: ramp });
  const dark = new THREE.MeshToonMaterial({ color: 0x4a3420, gradientMap: ramp });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 9, 18, 1, true), brass);
  barrel.material.side = THREE.DoubleSide;
  barrel.position.set(2.2, 4.2, -2.4);
  barrel.rotation.z = -0.75;
  g.add(barrel);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.22, 6, 24), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    ring.position.set(2.2 + Math.sin(0.75) * (1.5 + i * 1.6), 4.2 + Math.cos(0.75) * (1.5 + i * 1.6), -2.4);
    ring.rotation.set(Math.PI / 2, 0.75, 0);
    g.add(ring);
  }
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(5, 2.2, 3), dark);
  cradle.position.set(0.6, 1.1, -2.4);
  g.add(cradle);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 20), new THREE.MeshBasicMaterial({ color: 0x6af0e0 }));
  pad.position.set(0.5, 0.06, 0);
  g.add(pad);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x6af0e0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.setScalar(4.5);
  halo.position.set(0.5, 1, 0.2);
  g.add(halo);
  g.position.set(x, floorY, 0);
  return g;
}
