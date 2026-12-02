import Phaser from 'phaser';
import * as THREE from 'three';
import { CROSSING as C } from '../../../../config/crossing';
import { WorldLayer } from '../../../../three/WorldLayer';
import { glowTexture, toonRamp } from '../world/textures';
import { makeStar } from '../world/props';
import { Skiff } from '../world/skiff/Skiff';
import { starfield } from '../world/surfaces';
import type { CourseThing, RideState, Rock, Shot, Warden } from './rules';

export const CROSSING_SCENE = 'Crossing';

/** What the ride (in the level) hands the scene each frame. */
export interface CrossingView {
  state: RideState;
  course: CourseThing[];
  /** The form's colour: the glow at the prow (Ben rides below deck) and its bolts. */
  color: number;
  /** A bolt fired this frame (drawn as a streak ahead). */
  bolts: Array<{ x: number; y: number; t: number }>;
  /** 0..1 lift-off: the skiff climbs out of the dawn sky (the start). */
  launch: number;
}

const MAX_ROCKS = 160;
const MAX_RINGS = 32;
const MAX_WARDENS = 24;
const MAX_TELLS = 6;

/**
 * THE CROSSING's renderer: the skiff from behind, flying from Ravenspire's
 * dawn sky into space and on to the Lantern. It only draws: the ride's rules
 * run in the level (crossing/Crossing.ts) and write `view` every frame.
 * Launched over the level (whose world is hidden meanwhile), under the HUD.
 */
export class CrossingScene extends Phaser.Scene {
  private view!: CrossingView;
  private layer!: WorldLayer;
  private readonly cam = new THREE.PerspectiveCamera(58, 16 / 9, 0.5, 4000);
  private skiff!: Skiff;
  private rocks!: THREE.InstancedMesh;
  private rings: THREE.Mesh[] = [];
  private wardens!: THREE.InstancedMesh;
  private wardenEyes!: THREE.InstancedMesh;
  private tells: THREE.Mesh[] = [];
  private boltMesh!: THREE.InstancedMesh;
  private sky!: THREE.Mesh;
  private skyMat!: THREE.ShaderMaterial;
  private stars!: THREE.Points;
  private lantern!: THREE.Group;
  private aura!: THREE.Sprite;
  private readonly auraColor = new THREE.Color();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly hide = new THREE.Matrix4().makeScale(0, 0, 0);

  constructor() {
    super(CROSSING_SCENE);
  }

  create(data: { view: CrossingView }): void {
    this.view = data.view;
    this.layer = new WorldLayer(this);
    this.layer.freeCamera = this.cam;
    const w = this.layer.world;
    const ramp = toonRamp();
    const glow = glowTexture();

    // The sky: dawn over the sea at the start, fading into space (a big sphere with a gradient that follows the ride).
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uSpace: { value: 0 } },
      vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform float uSpace;
        varying vec3 vDir;
        void main() {
          float h = vDir.y;
          vec3 dawnTop = vec3(0.32, 0.42, 0.78);
          vec3 dawnLow = vec3(1.0, 0.66, 0.42);
          vec3 sea = vec3(0.12, 0.2, 0.36);
          vec3 dawn = h > 0.0 ? mix(dawnLow, dawnTop, smoothstep(0.0, 0.5, h)) : mix(dawnLow * 0.6, sea, smoothstep(0.0, 0.2, -h));
          vec3 space = mix(vec3(0.03, 0.03, 0.08), vec3(0.12, 0.06, 0.2), smoothstep(-0.4, 0.6, h));
          gl_FragColor = vec4(mix(dawn, space, uSpace), 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), this.skyMat);
    w.add(this.sky);
    this.stars = starfield(900, 2600);
    w.add(this.stars);
    w.add(new THREE.HemisphereLight(0xfff0e0, 0x404060, 2.6));
    const key = new THREE.DirectionalLight(0xffe0b0, 3.4);
    key.position.set(-40, 60, 80);
    w.add(key, key.target);

    // The skiff (its prow ahead, away from the camera).
    this.skiff = new Skiff(ramp, glow, C.skiff);
    this.skiff.group.rotation.y = -Math.PI / 2;
    this.skiff.group.scale.setScalar(C.skiff.scale);
    w.add(this.skiff.group);
    // The form's glow at the prow, where its bolts come from.
    this.aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.aura.scale.setScalar(4);
    w.add(this.aura);

    // The Lantern ahead: the captive star's glow through a brass sphere's gate (it grows as the ride goes on).
    this.lantern = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(220, 48, 24), new THREE.MeshToonMaterial({ color: 0x8a6a3a, gradientMap: ramp }));
    this.lantern.add(shell);
    for (let i = 0; i < 6; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(221, 1.6, 6, 96), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
      band.rotation.x = (i / 6) * Math.PI;
      band.rotation.y = Math.PI / 2;
      this.lantern.add(band);
    }
    const star = makeStar(glow);
    star.group.scale.setScalar(2.2);
    star.group.position.z = 230;
    this.lantern.add(star.group);
    w.add(this.lantern);

    // Rocks, rings, wardens (original guard drones: a brass disc with a red lamp-eye), the red rings that tell
    // where a warden's shot will land, and Ben's bolts. Instanced or pooled: a fixed number of draws.
    this.rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshToonMaterial({ color: 0x7a6a5a, gradientMap: ramp }), MAX_ROCKS);
    this.wardens = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.4, 1.6, 0.7, 12), new THREE.MeshToonMaterial({ color: 0xc8963e, gradientMap: ramp }), MAX_WARDENS);
    this.wardenEyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 10, 6), new THREE.MeshBasicMaterial({ color: 0xff3a3a }), MAX_WARDENS);
    this.boltMesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.25, 3, 2, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 12);
    this.boltMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(12 * 3).fill(1), 3);
    w.add(this.rocks, this.wardens, this.wardenEyes, this.boltMesh);
    for (let i = 0; i < MAX_RINGS; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(C.ringRadius, 0.22, 6, 32), new THREE.MeshBasicMaterial({ color: 0x6af0e0, transparent: true }));
      r.visible = false;
      this.rings.push(r);
      w.add(r);
    }
    for (let i = 0; i < MAX_TELLS; i++) {
      const t = new THREE.Mesh(new THREE.RingGeometry(C.shotRadius - 0.3, C.shotRadius, 32), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, side: THREE.DoubleSide, depthTest: false }));
      t.visible = false;
      this.tells.push(t);
      w.add(t);
    }

  }

  override update(): void {
    const v = this.view;
    const s = v.state;
    const z0 = -s.z;
    // The skiff and the camera behind it, leaning into its turns.
    const lift = (1 - v.launch) * -18;
    const sk = this.skiff.group;
    sk.position.set(s.x, s.y + lift, z0);
    sk.rotation.z = -s.vx * 0.04;
    sk.rotation.x = s.vy * 0.03;
    // The legs fold away as it climbs off the pad; the engines burn the whole way.
    const [g0, g1] = C.skiff.gearUp;
    this.skiff.setGear(1 - (v.launch - g0) / (g1 - g0));
    this.skiff.setThrust(1, s.t);
    const shake = s.t < s.hurtUntil ? Math.sin(s.t * 0.09) * 0.25 : 0;
    this.cam.position.set(s.x * 0.55 + shake, s.y * 0.55 + 3.2 + lift * 0.8, z0 + 13);
    this.cam.lookAt(s.x * 0.8, s.y * 0.8 + 1 + lift * 0.6, z0 - 30);
    // Dawn to space between the sky and the debris; the stars come out.
    const space = Math.min(1, Math.max(0, (s.z - 200) / 500));
    this.skyMat.uniforms.uSpace.value = space;
    (this.stars.material as THREE.PointsMaterial).opacity = space;
    (this.stars.material as THREE.PointsMaterial).transparent = true;
    this.sky.position.copy(this.cam.position);
    this.stars.position.copy(this.cam.position);
    // The Lantern grows ahead: far at the start, filling the view at the gate.
    const k = s.z / C.length;
    this.lantern.position.set(0, 10 + (1 - k) * 60, z0 - 300 - (1 - k) * 2400);
    this.lantern.visible = s.z > 300;

    this.drawCourse(v.course, s);
    this.drawTells(s.shots, s, z0);
    this.drawBolts(v, s, z0);

    // The form's glow at the prow; it flickers while hurt and burns hot while guarding.
    const hurt = s.t < s.hurtUntil && Math.floor(s.t / 90) % 2 === 0;
    const guard = s.t < s.guardUntil;
    this.aura.position.set(s.x, s.y + lift + 1.2, z0 - 3.2);
    this.aura.scale.setScalar(guard ? 9 : 4 + Math.sin(s.t * 0.01) * 0.4);
    this.aura.material.color.copy(this.auraColor.setHex(hurt ? 0xff3a3a : v.color));
    this.aura.material.opacity = hurt ? 0.5 : 1;
  }

  private drawCourse(course: CourseThing[], s: RideState): void {
    let r = 0;
    let ring = 0;
    let wd = 0;
    for (const c of course) {
      if (c.z < s.z - 15) continue;
      if (c.z > s.z + 1100) break;
      const z = -c.z;
      if (c.kind === 'rock') {
        if (!(c as Rock).alive || r >= MAX_ROCKS) continue;
        this.q.setFromEuler(new THREE.Euler(c.z * 0.05, c.x, c.y));
        this.s.setScalar(c.r);
        this.m.compose(this.v.set(c.x, c.y, z), this.q, this.s);
        this.rocks.setMatrixAt(r++, this.m);
      } else if (c.kind === 'ring') {
        if (c.taken || ring >= MAX_RINGS) continue;
        const mesh = this.rings[ring++];
        mesh.visible = true;
        mesh.position.set(c.x, c.y, z);
        mesh.rotation.z = c.z * 0.02;
      } else if (wd < MAX_WARDENS && (c as Warden).hp > 0) {
        this.q.setFromAxisAngle(this.v.set(1, 0, 0), Math.PI / 2);
        this.s.setScalar(1);
        this.m.compose(this.v.set(c.x, c.y + Math.sin(c.z) * 0.5, z), this.q, this.s);
        this.wardens.setMatrixAt(wd, this.m);
        this.m.makeTranslation(c.x, c.y + Math.sin(c.z) * 0.5, z + 1);
        this.wardenEyes.setMatrixAt(wd++, this.m);
      }
    }
    for (let i = r; i < MAX_ROCKS; i++) this.rocks.setMatrixAt(i, this.hide);
    for (let i = wd; i < MAX_WARDENS; i++) {
      this.wardens.setMatrixAt(i, this.hide);
      this.wardenEyes.setMatrixAt(i, this.hide);
    }
    for (let i = ring; i < MAX_RINGS; i++) this.rings[i].visible = false;
    this.rocks.instanceMatrix.needsUpdate = true;
    this.wardens.instanceMatrix.needsUpdate = true;
    this.wardenEyes.instanceMatrix.needsUpdate = true;
  }

  /** Each warden shot coming: a red ring on the skiff's plane where it will land, closing as the hit nears. */
  private drawTells(shots: Shot[], s: RideState, z0: number): void {
    let n = 0;
    for (const shot of shots) {
      if (shot.done || n >= MAX_TELLS) continue;
      const left = Math.max(0, (shot.at - s.t) / C.tellMs);
      const t = this.tells[n++];
      t.visible = true;
      t.position.set(shot.x, shot.y, z0 - 2);
      t.scale.setScalar(1 + left * 1.4);
      (t.material as THREE.MeshBasicMaterial).opacity = 0.5 + (1 - left) * 0.5;
    }
    for (let i = n; i < MAX_TELLS; i++) this.tells[i].visible = false;
  }

  private drawBolts(v: CrossingView, s: RideState, z0: number): void {
    const col = new THREE.Color(v.color);
    let n = 0;
    for (const b of v.bolts) {
      if (n >= 12) break;
      const age = (s.t - b.t) / 1000;
      if (age > 0.5) continue;
      this.q.setFromAxisAngle(this.v.set(1, 0, 0), Math.PI / 2);
      this.s.setScalar(1);
      this.m.compose(this.v.set(b.x, b.y + 1.2, z0 - 6 - age * C.bolt.reach * 2), this.q, this.s);
      this.boltMesh.setMatrixAt(n, this.m);
      this.boltMesh.setColorAt(n++, col);
    }
    for (let i = n; i < 12; i++) this.boltMesh.setMatrixAt(i, this.hide);
    this.boltMesh.instanceMatrix.needsUpdate = true;
    if (this.boltMesh.instanceColor) this.boltMesh.instanceColor.needsUpdate = true;
  }
}
