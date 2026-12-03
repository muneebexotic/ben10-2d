import Phaser from 'phaser';
import * as THREE from 'three';
import { THE_RUN as R, THE_RUN_VIEW as V } from '../../../../config/run';
import { WorldLayer } from '../../../../three/WorldLayer';
import { glowTexture, toonRamp } from '../../lantern/world/textures';
import { starfield } from '../../lantern/world/surfaces';
import type { CourseThing, RideState, Shot } from '../../lantern/crossing/rules';
import { makeFlagship, makeFleet, wedge } from '../world/models';
import { Dropship } from './Dropship';

export const RUN_SCENE = 'TheRun';

/** A bolt Ben fired (a fixed pool the ride writes into: no allocation per shot). */
export interface RunBolt {
  x: number;
  y: number;
  t: number;
}

/** What the ride (in the level) hands the scene each frame. */
export interface RunView {
  state: RideState;
  course: CourseThing[];
  /** The form's colour: the glow at the prow and its bolts. */
  color: number;
  bolts: RunBolt[];
  /** 0..1: the drop out of the hangar's mouth (the start). */
  launch: number;
  /** 0..1: the bay's doors closing round the ship (the end). */
  dock: number;
}

const MAX_FRAGS = 160;
const MAX_RINGS = 24;
const MAX_FIGHTERS = 24;
const MAX_TELLS = 6;
const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * THE RUN's renderer: the dropship from behind, out of the Lantern's hangar,
 * through the wreck field and the fighter swarm, under the stolen light
 * streaming to NIGHTFALL's bow, and into its bay. It only draws: the rules
 * run in the level (run/RunRide.ts) and write `view` every frame. Launched
 * over the level (whose world is hidden meanwhile), under the HUD.
 */
export class RunScene extends Phaser.Scene {
  private view!: RunView;
  private layer!: WorldLayer;
  private readonly cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.5, 6000);
  private ship!: Dropship;
  private aura!: THREE.Sprite;
  private frags!: THREE.InstancedMesh;
  private fighters!: THREE.InstancedMesh;
  private eyes!: THREE.InstancedMesh;
  private bolts!: THREE.InstancedMesh;
  private rings: THREE.Mesh[] = [];
  private prize!: THREE.Group;
  private tells: THREE.Mesh[] = [];
  private sky!: THREE.Mesh;
  private stars!: THREE.Points;
  private flagship!: THREE.Group;
  private bay!: THREE.Sprite;
  private mouth!: THREE.Group;
  private readonly boltColor = new THREE.Color();
  private readonly auraColor = new THREE.Color();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);

  constructor() {
    super(RUN_SCENE);
  }

  create(data: { view: RunView }): void {
    this.view = data.view;
    this.layer = new WorldLayer(this);
    this.layer.freeCamera = this.cam;
    const w = this.layer.world;
    const ramp = toonRamp();
    const glow = glowTexture();

    // Deep space, violet low and black high, and the stars.
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec3 vDir;
        void main() {
          float h = vDir.y;
          vec3 low = vec3(0.14, 0.05, 0.16);
          vec3 high = vec3(0.02, 0.02, 0.06);
          gl_FragColor = vec4(mix(low, high, smoothstep(-0.5, 0.6, h)), 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(4500, 32, 16), skyMat);
    w.add(this.sky);
    this.stars = starfield(900, 4000);
    w.add(this.stars);
    // The dimming star behind lights the faces turned to the camera; a red bounce from the fleet below.
    w.add(new THREE.HemisphereLight(0xffe8c8, 0x5a2030, 2.2));
    const key = new THREE.DirectionalLight(0xffd88a, 3.2);
    key.position.set(30, 50, 120);
    w.add(key, key.target);

    // The hangar's mouth, which the ship drops out of: a brass frame with teal lamps.
    this.mouth = new THREE.Group();
    const frame = new THREE.MeshToonMaterial({ color: 0x8a6a3a, gradientMap: ramp });
    const lamp = new THREE.MeshBasicMaterial({ color: 0x6af0e0 });
    for (const [x, y, sx, sy] of [[0, 9, 26, 2], [0, -8, 26, 2], [-12, 0.5, 2, 19], [12, 0.5, 2, 19]] as const) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 3), frame);
      bar.position.set(x, y, 0);
      this.mouth.add(bar);
    }
    for (let i = 0; i < 6; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), lamp);
      l.position.set(-10 + i * 4, -6.8, -1.6);
      this.mouth.add(l);
    }
    this.mouth.position.z = -30;
    w.add(this.mouth);

    // The fleet hanging round the route, far off (two draws).
    const fleet = makeFleet(70, new THREE.Vector3(0, 60, -1500), new THREE.Vector3(900, 260, 2600), 23);
    w.add(fleet.ships, fleet.lights);

    // NIGHTFALL ahead, nose toward the ship: its siphon's stream runs back past the ship to the Lantern behind.
    const F = V.flagship;
    const flag = makeFlagship(ramp, glow, F.length);
    flag.group.rotation.y = -Math.PI / 2;
    flag.siphon.rotation.z = -Math.PI / 2;
    flag.siphon.scale.set(V.stream.width, 6000, V.stream.width);
    this.flagship = flag.group;
    // The bay under the bow, on the lane (the ship hangs off to one side, so its stream runs beside the lane).
    this.bay = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffb070, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.bay.scale.setScalar(F.length * 0.12);
    this.bay.position.set(F.length * 0.5, -F.length * 0.03, V.stream.x);
    this.flagship.add(this.bay);
    w.add(this.flagship);

    // The dropship (its prow ahead, away from the camera) and the form's glow at its prow.
    this.ship = new Dropship(ramp, glow, V.dropship.tone);
    this.ship.group.scale.setScalar(V.dropship.scale);
    w.add(this.ship.group);
    this.aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    w.add(this.aura);

    // The course: hull fragments, fighters with a red eye, rally rings, the gold ring, the red tells, the bolts.
    this.frags = new THREE.InstancedMesh(wedge(2, 1.5, 0.45), new THREE.MeshToonMaterial({ color: 0x6a6488, gradientMap: ramp }), MAX_FRAGS);
    this.fighters = new THREE.InstancedMesh(wedge(3, 2.2, 0.5), new THREE.MeshToonMaterial({ color: 0x3a3450, gradientMap: ramp }), MAX_FIGHTERS);
    this.eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 10, 6), new THREE.MeshBasicMaterial({ color: 0xff3048 }), MAX_FIGHTERS);
    this.bolts = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.25, 3, 2, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), this.view.bolts.length);
    this.bolts.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.view.bolts.length * 3).fill(1), 3);
    for (const mesh of [this.frags, this.fighters, this.eyes, this.bolts]) {
      mesh.frustumCulled = false;
      w.add(mesh);
    }
    const ringGeo = new THREE.TorusGeometry(R.ringRadius, 0.22, 6, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x6af0e0 });
    for (let i = 0; i < MAX_RINGS; i++) {
      const r = new THREE.Mesh(ringGeo, ringMat);
      r.visible = false;
      this.rings.push(r);
      w.add(r);
    }
    this.prize = new THREE.Group();
    this.prize.add(new THREE.Mesh(new THREE.TorusGeometry(R.ringRadius, 0.3, 6, 40), new THREE.MeshBasicMaterial({ color: V.prize.color })));
    const shine = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: V.prize.color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 }));
    shine.scale.setScalar(R.ringRadius * 4);
    this.prize.add(shine);
    this.prize.visible = false;
    w.add(this.prize);
    const tellGeo = new THREE.RingGeometry(R.shotRadius - 0.3, R.shotRadius, 32);
    for (let i = 0; i < MAX_TELLS; i++) {
      const t = new THREE.Mesh(tellGeo, new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, side: THREE.DoubleSide, depthTest: false }));
      t.visible = false;
      this.tells.push(t);
      w.add(t);
    }
  }

  override update(): void {
    const v = this.view;
    const s = v.state;
    const z0 = -s.z;
    // The drop out of the hangar: the ship falls in from above the lane as it clears the mouth.
    const drop = (1 - v.launch) * (1 - v.launch) * 7;
    const ship = this.ship.group;
    ship.position.set(s.x, s.y + drop, z0);
    ship.rotation.set(s.vy * 0.03, 0, -s.vx * 0.05);
    this.ship.setThrust(1, s.t);
    const shake = s.t < s.hurtUntil ? Math.sin(s.t * 0.09) * 0.25 : 0;
    this.cam.position.set(s.x * 0.55 + shake, s.y * 0.55 + 3.4 + drop * 0.6, z0 + 13);
    this.cam.lookAt(s.x * 0.8, s.y * 0.8 + 1 + drop * 0.5, z0 - 30);
    this.sky.position.copy(this.cam.position);
    this.stars.position.copy(this.cam.position);
    this.mouth.visible = s.z < 120;

    // NIGHTFALL closes in, settling level with the lane by the bay; the doors fill the view at the dock.
    const F = V.flagship;
    const k = Math.min(1, s.z / R.length);
    const ahead = F.startAhead + (F.endAhead - F.startAhead) * k * (2 - k);
    this.flagship.position.set(V.stream.x, V.stream.y + F.rise * (1 - k), z0 - ahead - F.length * 0.5);
    this.bay.material.opacity = 0.5 + k * 0.5 + v.dock * 2;

    this.drawCourse(v.course, s);
    this.drawTells(s.shots, s, z0);
    this.drawBolts(v, s, z0);

    // The form's glow at the prow; it flickers red while hurt and burns big while guarding.
    const hurt = s.t < s.hurtUntil && Math.floor(s.t / 90) % 2 === 0;
    const guard = s.t < s.guardUntil;
    this.aura.position.set(s.x, s.y + drop + 0.6, z0 - 2.6);
    this.aura.scale.setScalar(guard ? 9 : 3.6 + Math.sin(s.t * 0.01) * 0.4);
    this.aura.material.color.copy(this.auraColor.setHex(hurt ? 0xff3a3a : v.color));
    this.aura.material.opacity = hurt ? 0.5 : 1;
  }

  private drawCourse(course: CourseThing[], s: RideState): void {
    let f = 0;
    let ring = 0;
    let wd = 0;
    this.prize.visible = false;
    for (const c of course) {
      if (c.z < s.z - 15) continue;
      if (c.z > s.z + V.drawAhead) break;
      const z = -c.z;
      if (c.kind === 'rock') {
        if (!c.alive || f >= MAX_FRAGS) continue;
        // A torn plate tumbling slowly (its spin keyed to its spot, so it's the same every frame).
        this.e.set(c.z * 0.05 + s.t * 0.0004 * c.r, c.x, c.y + s.t * 0.0003);
        this.q.setFromEuler(this.e);
        this.s.setScalar(c.r);
        this.m.compose(this.v.set(c.x, c.y, z), this.q, this.s);
        this.frags.setMatrixAt(f++, this.m);
      } else if (c.kind === 'ring') {
        if (c.taken) continue;
        if (c.prize) {
          this.prize.visible = true;
          this.prize.position.set(c.x, c.y, z);
          this.prize.rotation.z = s.t * V.prize.spin;
          continue;
        }
        if (ring >= MAX_RINGS) continue;
        const mesh = this.rings[ring++];
        mesh.visible = true;
        mesh.position.set(c.x, c.y, z);
        mesh.rotation.z = c.z * 0.02;
      } else if (wd < MAX_FIGHTERS && c.hp > 0) {
        // A fighter nose-on, weaving a little; its eye at the nose.
        const bob = Math.sin(c.z + s.t * 0.004) * 0.5;
        this.e.set(0, Math.PI / 2, Math.sin(s.t * 0.003 + c.z) * 0.3);
        this.q.setFromEuler(this.e);
        this.s.setScalar(1);
        this.m.compose(this.v.set(c.x, c.y + bob, z), this.q, this.s);
        this.fighters.setMatrixAt(wd, this.m);
        this.m.makeTranslation(c.x, c.y + bob + 0.3, z + 1.5);
        this.eyes.setMatrixAt(wd++, this.m);
      }
    }
    for (let i = f; i < MAX_FRAGS; i++) this.frags.setMatrixAt(i, HIDE);
    for (let i = wd; i < MAX_FIGHTERS; i++) {
      this.fighters.setMatrixAt(i, HIDE);
      this.eyes.setMatrixAt(i, HIDE);
    }
    for (let i = ring; i < MAX_RINGS; i++) this.rings[i].visible = false;
    this.frags.instanceMatrix.needsUpdate = true;
    this.fighters.instanceMatrix.needsUpdate = true;
    this.eyes.instanceMatrix.needsUpdate = true;
  }

  /** Each fighter's shot coming: a red ring on the ship's plane where it will land, closing as the hit nears. */
  private drawTells(shots: Shot[], s: RideState, z0: number): void {
    let n = 0;
    for (const shot of shots) {
      if (shot.done || n >= MAX_TELLS) continue;
      const left = Math.max(0, (shot.at - s.t) / R.tellMs);
      const t = this.tells[n++];
      t.visible = true;
      t.position.set(shot.x, shot.y, z0 - 2);
      t.scale.setScalar(1 + left * 1.4);
      (t.material as THREE.MeshBasicMaterial).opacity = 0.5 + (1 - left) * 0.5;
    }
    for (let i = n; i < MAX_TELLS; i++) this.tells[i].visible = false;
  }

  private drawBolts(v: RunView, s: RideState, z0: number): void {
    this.boltColor.setHex(v.color);
    for (let i = 0; i < v.bolts.length; i++) {
      const b = v.bolts[i];
      const age = (s.t - b.t) / 1000;
      if (age < 0 || age > 0.5) {
        this.bolts.setMatrixAt(i, HIDE);
        continue;
      }
      this.s.setScalar(1);
      this.m.compose(this.v.set(b.x, b.y + 0.6, z0 - 6 - age * R.bolt.reach * 2), this.flat, this.s);
      this.bolts.setMatrixAt(i, this.m);
      this.bolts.setColorAt(i, this.boltColor);
    }
    this.bolts.instanceMatrix.needsUpdate = true;
    if (this.bolts.instanceColor) this.bolts.instanceColor.needsUpdate = true;
  }
}
