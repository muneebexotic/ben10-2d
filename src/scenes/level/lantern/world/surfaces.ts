import * as THREE from 'three';
import { LANTERN_WORLD } from '../../../../config/lantern';

/**
 * The two huge curved surfaces of the Lantern, each one cylinder along the lane
 * (x) drawn by a small shader: the shell's outside under the dock, curving down
 * and away into space, and the inside, the land rising in front and arching
 * overhead round the star. Both are painted procedurally in world space (plates,
 * seams, lights), so no texture has to be big enough for a moon.
 */

const VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** The hull: dark plates in starlight, bright seams, slits of the star's light leaking through. */
const HULL_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uSeam;
uniform vec3 uGlow;
uniform vec3 uCenter;
uniform float uTime;
uniform float uPulse;
varying vec3 vWorld;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 d = vWorld - uCenter;
  float a = atan(d.z, d.y);
  // Plate cells along the lane (x) and round the hull (angle x radius).
  vec2 uv = vec2(vWorld.x / 9.0, a * ${LANTERN_WORLD.hull.radius.toFixed(1)} / 9.0);
  vec2 cell = floor(uv);
  vec2 f = fract(uv);
  float seam = 1.0 - smoothstep(0.0, 0.06, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  float shade = 0.75 + hash(cell) * 0.35;
  vec3 c = mix(uColor * shade, uSeam, seam * 0.7);
  // Light leaking through long slits every few rows.
  float slit = step(0.93, hash(vec2(cell.y, 3.0))) * smoothstep(0.42, 0.5, f.y) * (1.0 - smoothstep(0.5, 0.58, f.y));
  c += uGlow * slit * (0.8 + 0.2 * sin(uTime * 2.0 + cell.x));
  // Fades into space toward the horizon.
  float far = smoothstep(80.0, 520.0, length(d.xz - vec2(0.0)) + abs(d.z));
  c = mix(c, vec3(0.02, 0.025, 0.06), clamp(far * 0.8, 0.0, 0.85));
  c = mix(c, vec3(1.0, 0.1, 0.12), uPulse * 0.22);
  gl_FragColor = vec4(c, 1.0);
}`;

/** The land inside: patchwork of brass and teal plates, rivers of light, city lights, haze toward the star. */
const LAND_FRAG = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uPlate;
uniform vec3 uTeal;
uniform vec3 uLights;
uniform vec3 uHaze;
uniform vec3 uCenter;
uniform vec3 uEye;
uniform float uTime;
uniform float uPulse;
varying vec3 vWorld;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 d = vWorld - uCenter;
  float a = atan(d.z, -d.y);
  vec2 uv = vec2(vWorld.x / 22.0, a * ${LANTERN_WORLD.land.radius.toFixed(1)} / 22.0);
  vec2 cell = floor(uv);
  vec2 f = fract(uv);
  float h = hash(cell);
  vec3 c = mix(uBase, uPlate, smoothstep(0.2, 0.8, h));
  c = mix(c, uTeal, step(0.86, hash(cell + 17.0)) * 0.7);
  float seam = 1.0 - smoothstep(0.0, 0.05, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  c *= 1.0 - seam * 0.35;
  // A river of light every so often across the land.
  float river = 1.0 - smoothstep(0.0, 0.08, abs(fract(a * 3.1 + vWorld.x * 0.004) - 0.5));
  c += uLights * river * 0.35;
  // City lights: tiny bright dots, twinkling.
  vec2 g = fract(uv * 3.0);
  float dotv = step(0.94, hash(floor(uv * 3.0) + 5.0)) * (1.0 - smoothstep(0.05, 0.16, length(g - 0.5)));
  c += uLights * dotv * (0.7 + 0.3 * sin(uTime * 3.0 + h * 40.0));
  // Haze with distance from the eye: the far land goes pale gold.
  float dist = length(vWorld - uEye);
  c = mix(c, uHaze, smoothstep(40.0, 700.0, dist) * 0.9);
  c = mix(c, vec3(1.0, 0.12, 0.12), uPulse * 0.2);
  gl_FragColor = vec4(c, 1.0);
}`;

export interface Surface {
  mesh: THREE.Mesh;
  uniforms: Record<string, THREE.IUniform>;
}

const v3 = (hex: number) => new THREE.Vector3().setFromColor(new THREE.Color(hex));

/** The shell's outside: a cylinder along x whose top is the dock's plating, its centre far below. */
export function hullSurface(floorY: number, fromX: number, toX: number): Surface {
  const H = LANTERN_WORLD.hull;
  const center = new THREE.Vector3(0, floorY - H.radius, -LANTERN_WORLD.terrainBack);
  const uniforms = {
    uColor: { value: v3(H.color) },
    uSeam: { value: v3(H.seam) },
    uGlow: { value: v3(H.glow) },
    uCenter: { value: center },
    uTime: { value: 0 },
    uPulse: { value: 0 },
  };
  const geo = new THREE.CylinderGeometry(H.radius, H.radius, toX - fromX, 128, 1, true, Math.PI * 0.5, Math.PI);
  geo.rotateZ(Math.PI / 2);
  geo.translate((fromX + toX) / 2, center.y, center.z);
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: HULL_FRAG, uniforms }));
  return { mesh, uniforms };
}

/** The inside: a cylinder along x, seen from within; the lane rests near its bottom, the star on its axis. */
export function landSurface(floorY: number, fromX: number, toX: number): Surface {
  const L = LANTERN_WORLD.land;
  // The axis sits so the surface passes just under the terrain's back.
  const backZ = -LANTERN_WORLD.terrainBack;
  const dz = backZ - L.centerZ;
  const cy = floorY - L.drop + Math.sqrt(L.radius * L.radius - dz * dz);
  const center = new THREE.Vector3(0, cy, L.centerZ);
  const uniforms = {
    uBase: { value: v3(L.base) },
    uPlate: { value: v3(L.plate) },
    uTeal: { value: v3(L.teal) },
    uLights: { value: v3(L.lights) },
    uHaze: { value: v3(L.haze) },
    uCenter: { value: center },
    uEye: { value: new THREE.Vector3() },
    uTime: { value: 0 },
    uPulse: { value: 0 },
  };
  const geo = new THREE.CylinderGeometry(L.radius, L.radius, toX - fromX, 160, 1, true);
  geo.rotateZ(Math.PI / 2);
  geo.translate((fromX + toX) / 2, center.y, center.z);
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: LAND_FRAG, uniforms, side: THREE.BackSide }));
  return { mesh, uniforms };
}

/** The land's axis (where the star hangs): its y and z for a level floor. */
export function landAxis(floorY: number): { y: number; z: number } {
  const L = LANTERN_WORLD.land;
  const dz = -LANTERN_WORLD.terrainBack - L.centerZ;
  return { y: floorY - L.drop + Math.sqrt(L.radius * L.radius - dz * dz), z: L.centerZ };
}

/** Space: a field of stars on a far sphere (points that keep their size) and a faint nebula band. */
export function starfield(count: number, radius: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    const u = rnd() * 2 - 1;
    const t = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    pos[i * 3] = Math.cos(t) * r * radius;
    pos[i * 3 + 1] = Math.abs(u) * radius * 0.9;
    pos[i * 3 + 2] = -Math.abs(Math.sin(t) * r * radius) - 50;
    const b = 0.5 + rnd() * 0.5;
    const warm = rnd();
    col[i * 3] = b;
    col[i * 3 + 1] = b * (0.85 + warm * 0.15);
    col[i * 3 + 2] = b * (1.1 - warm * 0.3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false });
  return new THREE.Points(geo, mat);
}

/** A band of nebula across space behind the Lantern: a big soft gradient sprite, violet and teal. */
export function makeNebula(x: number): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  let seed = 23;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const cx = rnd() * 512;
    const cy = 90 + rnd() * 90 + Math.sin(cx / 80) * 30;
    const r = 30 + rnd() * 90;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    const hue = rnd() < 0.6 ? '120,70,190' : rnd() < 0.5 ? '60,170,190' : '220,90,140';
    grad.addColorStop(0, `rgba(${hue},0.16)`);
    grad.addColorStop(1, `rgba(${hue},0)`);
    g.fillStyle = grad;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2600, 1300),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  );
  mesh.position.set(x, 120, -1100);
  return mesh;
}

/** A far ringed planet over the shell's horizon (an original world, for scale and colour). */
export function makePlanet(ramp: THREE.Texture, glow: THREE.Texture, x: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(60, 40, 24), new THREE.MeshToonMaterial({ color: 0x4a8ab8, gradientMap: ramp }));
  g.add(body);
  const band = new THREE.Mesh(new THREE.SphereGeometry(60.5, 40, 24, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.08), new THREE.MeshToonMaterial({ color: 0xd8e8f0, gradientMap: ramp }));
  g.add(band);
  const ring = new THREE.Mesh(new THREE.RingGeometry(78, 112, 64), new THREE.MeshBasicMaterial({ color: 0xc8b8e8, transparent: true, opacity: 0.55, side: THREE.DoubleSide, fog: false }));
  ring.rotation.x = Math.PI * 0.42;
  g.add(ring);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x6aa8e8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
  halo.scale.setScalar(200);
  g.add(halo);
  g.rotation.z = -0.25;
  g.position.set(x, 40, -900);
  return g;
}
