import type Phaser from 'phaser';
import * as THREE from 'three';
import { TILE } from '../../../../config/constants';
import { LANTERN_WORLD } from '../../../../config/lantern';
import { NIGHTFALL_WORLD } from '../../../../config/nightfall';
import type { LevelData } from '../../../../levels/types';
import { WorldLayer } from '../../../../three/WorldLayer';
import type { LaneEye } from '../../../../three/laneCamera';
import { glowTexture, plateTexture, toonRamp } from '../../lantern/world/textures';
import { buildTerrainWith, type Palette } from '../../lantern/world/terrainMesh';
import { hullSurface, landAxis, landSurface, makeNebula, starfield, type Surface } from '../../lantern/world/surfaces';
import { makeGate, makePylons, makeRings, makeStar, makeTowers } from '../../lantern/world/props';
import { Skiff } from '../../lantern/world/skiff/Skiff';
import { makeFlagship, makeFleet, makeInterior, makePodStreaks, makeReactor } from './models';
import type { NightfallView, NightfallZone } from './view';

const P = LANTERN_WORLD.plating;
const W = NIGHTFALL_WORLD;

/**
 * Chapter 12's world in 3D, drawn under the lane (the level's tiles stay for
 * collision only, hidden). Inside the gate: the Lantern under siege, its star
 * dimming as NIGHTFALL's siphon drinks it, the fleet hanging in the hollow,
 * pods streaking down. Outside: the shell's hull, the skiff at its berth, the
 * flagship overhead with its siphon beam. Inside the flagship: plated walls,
 * red seams, the stolen light through its windows, the reactor.
 */
export class NightfallWorld implements NightfallView {
  readonly has3D = true;
  readonly layer: WorldLayer;
  readonly skiff: Skiff;
  pulse = 0;
  dim = 0;
  zone: NightfallZone;
  private forced: NightfallZone | null = null;
  private readonly gateX: number;
  private readonly shipX: number;
  private readonly groups: Record<'inner' | 'shell' | 'ship', THREE.Group> = { inner: new THREE.Group(), shell: new THREE.Group(), ship: new THREE.Group() };
  private readonly hull: Surface;
  private readonly land: Surface;
  private readonly landColors: Array<{ v: THREE.Vector3; base: THREE.Vector3 }> = [];
  private readonly rings: THREE.Group[];
  private readonly star: ReturnType<typeof makeStar>;
  private readonly pods: ReturnType<typeof makePodStreaks>;
  private readonly flagship: ReturnType<typeof makeFlagship>;
  private readonly reactor: ReturnType<typeof makeReactor>;
  private readonly fleetInner: THREE.Group = new THREE.Group();
  private readonly fleetOuter: THREE.Group = new THREE.Group();
  private readonly rallyLight: THREE.PointLight;
  private readonly key: THREE.DirectionalLight;
  private readonly hemi: THREE.HemisphereLight;
  private readonly fogInner: THREE.Fog;
  private readonly fogShip: THREE.Fog;
  private readonly target: LaneEye;
  private eyeEase: number = LANTERN_WORLD.eyeEase;
  private t = 0;
  private spinTowers: (dt: number) => void = () => undefined;
  private readonly bg = new THREE.Color();
  private readonly playerAt = { x: 0, y: 0 };
  private holdOpen = 0;
  private holdTarget = 0;

  constructor(scene: Phaser.Scene, level: LevelData, gateX: number, shipX: number) {
    this.gateX = gateX;
    this.shipX = shipX;
    const layer = new WorldLayer(scene);
    this.layer = layer;
    const w = layer.world;
    const ramp = toonRamp();
    const plates = plateTexture();
    const glow = glowTexture();
    const floorInner = -38;
    const floorShell = -36;

    // The lane's ground: the inner wall's brass, the shell's blue-grey, the flagship's black plate.
    const paletteAt = (x: number): Palette => (x < gateX + 4 ? P.inner : x < shipX ? P.shell : W.plating.ship);
    w.add(new THREE.Mesh(buildTerrainWith(level, paletteAt), new THREE.MeshToonMaterial({ vertexColors: true, map: plates, gradientMap: ramp })));

    // ---- Inside the Lantern: the land curving up, the star (dimming), the rings, towers, the fleet, pods.
    const inner = this.groups.inner;
    const axis = landAxis(floorInner);
    this.land = landSurface(floorInner, -200, gateX + 60);
    for (const k of ['uBase', 'uPlate', 'uLights', 'uHaze']) {
      const v = this.land.uniforms[k].value as THREE.Vector3;
      this.landColors.push({ v, base: v.clone() });
    }
    inner.add(this.land.mesh);
    this.star = makeStar(glow);
    this.star.group.position.set(gateX + 120, axis.y, axis.z);
    inner.add(this.star.group);
    this.rings = makeRings(ramp);
    for (const r of this.rings) {
      r.position.copy(this.star.group.position);
      inner.add(r);
    }
    const L = LANTERN_WORLD.land;
    const towers = makeTowers(ramp, -40, gateX + 40, (x, back) => {
      const a0 = Math.asin(Math.min(1, (-LANTERN_WORLD.terrainBack - axis.z) / L.radius));
      const a = Math.min(1.25, a0 + back / L.radius);
      return new THREE.Vector3(x, axis.y - Math.cos(a) * L.radius, axis.z - Math.sin(a) * L.radius);
    });
    this.spinTowers = towers.spin;
    inner.add(towers.group);
    const pylonXs: number[] = [];
    for (let x = 6; x < gateX - 4; x += LANTERN_WORLD.pylonEvery) pylonXs.push(x);
    inner.add(makePylons(ramp, pylonXs, -level.height, floorInner - L.drop - 6, -LANTERN_WORLD.terrainBack + 1.5));
    const fi = makeFleet(W.fleet.ships, new THREE.Vector3(gateX * 0.6, axis.y + 10, axis.z + 40), new THREE.Vector3(W.fleet.spread, 140, 160), 11);
    this.fleetInner.add(fi.ships, fi.lights);
    inner.add(this.fleetInner);
    this.pods = makePodStreaks(14, new THREE.Vector3(gateX * 0.5, floorInner + 70, -120), new THREE.Vector3(260, 90, 120), W.pods.length);
    inner.add(this.pods.mesh);

    // ---- The shell's outside: the hull, space, the skiff at its berth, NIGHTFALL overhead, the fleet round it.
    const shell = this.groups.shell;
    this.hull = hullSurface(floorShell, gateX - 10, shipX + 200);
    shell.add(this.hull.mesh);
    const stars = starfield(LANTERN_WORLD.space.stars, 1400);
    stars.position.x = shipX;
    shell.add(stars, makeNebula(shipX));
    const S = LANTERN_WORLD.skiff;
    this.skiff = new Skiff(ramp, glow, S);
    const hangar = level.story?.nightfall?.hangar;
    this.skiff.group.position.set((hangar?.skiffX ?? gateX + 14) + S.nudge, floorShell, -S.back);
    this.skiff.group.scale.setScalar(S.scale);
    this.skiff.group.rotation.y = -S.yaw;
    this.skiff.setGear(1);
    this.skiff.setThrust(S.idle);
    shell.add(this.skiff.group);
    // The shell rising behind the gate, the gate's iris round the doorway.
    const shellWall = new THREE.Mesh(new THREE.BoxGeometry(14, 260, 40), new THREE.MeshToonMaterial({ color: 0x34446c, map: plates, gradientMap: ramp }));
    shellWall.position.set(gateX - 1, floorShell + 128, -LANTERN_WORLD.terrainBack - 20.5);
    shell.add(shellWall, makeGate(ramp, gateX + 3.5, floorShell + 3));
    this.flagship = makeFlagship(ramp, glow, W.ship.length);
    this.flagship.group.position.set(W.ship.x, W.ship.y, W.ship.z);
    this.flagship.group.rotation.set(0.12, -0.5, 0.08);
    // Its siphon beam reaches down into the shell, toward the gate.
    this.flagship.siphon.scale.set(1, 260, 1);
    this.flagship.siphon.rotation.z = Math.PI * 0.62;
    shell.add(this.flagship.group);
    const fo = makeFleet(W.fleet.ships, new THREE.Vector3(shipX, 60, -300), new THREE.Vector3(600, 160, 260), 23);
    this.fleetOuter.add(fo.ships, fo.lights);
    shell.add(this.fleetOuter);

    // ---- Inside the flagship: the plated hall behind the lane, the windows, the reactor behind the boss's hall.
    const ship = this.groups.ship;
    ship.add(makeInterior(ramp, glow, shipX, level.width, floorInner, -26, LANTERN_WORLD.terrainBack));
    const arena = level.entities.find((e) => e.type === 'boss');
    const reactorX = arena && arena.type === 'boss' ? (arena.arenaFrom + arena.arenaTo) / 2 : level.width - 30;
    this.reactor = makeReactor(ramp, glow, reactorX, floorInner, -60);
    ship.add(this.reactor.group);

    // Light: a key light, a sky/ground fill, and the rally's gold light round Ben.
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x404060, 1.1);
    this.key = new THREE.DirectionalLight(0xffffff, 1.6);
    this.rallyLight = new THREE.PointLight(0xffd27a, 0, 40, 1.4);
    w.add(this.hemi, this.key, this.key.target, this.rallyLight, inner, shell, ship);
    this.fogInner = new THREE.Fog(LANTERN_WORLD.land.haze, LANTERN_WORLD.fog.near, LANTERN_WORLD.fog.far);
    this.fogShip = new THREE.Fog(W.interior.haze, 40, 260);

    this.zone = this.zoneAt(scene.cameras.main.scrollX / TILE + scene.cameras.main.width / 2 / TILE);
    this.target = { ...this.restingEye(this.zone) };
    Object.assign(layer.eye, this.target);
    this.applyZone();
  }

  private zoneAt(tx: number): NightfallZone {
    return tx < this.gateX + 2 ? 'inner' : tx < this.shipX ? 'shell' : 'ship';
  }

  private restingEye(z: NightfallZone): LaneEye {
    const E = W.eyes;
    return z === 'inner' ? E.siege : z === 'shell' ? E.hangar : z === 'ship' ? E.ship : z === 'fall' ? E.fall : E.zenith;
  }

  aim(eye: LaneEye, ease: number = LANTERN_WORLD.eyeEase): void {
    Object.assign(this.target, eye);
    this.eyeEase = ease;
  }

  snapEye(eye: LaneEye): void {
    Object.assign(this.target, eye);
    Object.assign(this.layer.eye, eye);
  }

  follow(x: number, y: number): void {
    this.playerAt.x = x;
    this.playerAt.y = y;
  }

  setZone(zone: NightfallZone | null): void {
    this.forced = zone;
    if (zone) this.switchTo(zone);
  }

  skiffHold(open: boolean): void {
    this.holdTarget = open ? 1 : 0;
  }

  private switchTo(z: NightfallZone): void {
    if (z === this.zone) return;
    this.zone = z;
    this.aim(this.restingEye(z));
    this.applyZone();
  }

  private applyZone(): void {
    const z = this.zone;
    // The fight's later stages are out on the shell, under open space.
    const showShell = z === 'shell' || z === 'fall' || z === 'zenith';
    this.groups.inner.visible = z === 'inner';
    this.groups.shell.visible = showShell;
    this.groups.ship.visible = z === 'ship';
    this.skiff.group.visible = z === 'shell';
    this.flagship.group.visible = z === 'shell';
    const w = this.layer.world;
    if (z === 'inner') {
      w.fog = this.fogInner;
      this.hemi.color.setHex(0xfff2d8);
      this.hemi.groundColor.setHex(0x6a4a30);
      this.key.color.setHex(0xffe6b0);
      this.key.position.set(this.star.group.position.x - 40, 80, 30);
    } else if (z === 'ship') {
      w.fog = this.fogShip;
      w.background = this.bg.setHex(W.interior.haze);
      this.hemi.color.setHex(0xb8a8ff);
      this.hemi.groundColor.setHex(W.shipGround);
      this.key.color.setHex(0xffd8a0);
      this.key.position.set(this.shipX + 60, 40, 60);
    } else {
      w.fog = null;
      w.background = this.bg.setHex(LANTERN_WORLD.space.color);
      this.hemi.color.setHex(0xa8b8ff);
      this.hemi.groundColor.setHex(0x1a1a30);
      this.key.color.setHex(0xffd8a0);
      this.key.position.set(this.gateX + 60, 40, 60);
    }
  }

  update(camera: Phaser.Cameras.Scene2D.Camera, dtMs: number): void {
    const dt = dtMs / 1000;
    this.t += dt;
    const k = 1 - Math.exp(-this.eyeEase * dt);
    const e = this.layer.eye;
    e.dist += (this.target.dist - e.dist) * k;
    e.lift += (this.target.lift - e.lift) * k;
    e.side += (this.target.side - e.side) * k;
    if (!this.forced) this.switchTo(this.zoneAt((camera.worldView.x + camera.worldView.width / 2) / TILE));
    const z = this.zone;
    const lit = 1 - this.dim * W.dimming;
    if (z === 'inner') {
      for (const r of this.rings) r.rotation.z += (r.userData.speed as number) * dt;
      this.spinTowers(dt);
      this.pods.step(dt);
      this.fleetInner.position.x = Math.sin(this.t * 0.05) * W.fleet.drift * 10;
      const flare = 1 + Math.sin(this.t * 1.7) * 0.04;
      this.star.halo.scale.setScalar(LANTERN_WORLD.star.halo * flare * (0.6 + lit * 0.4));
      this.star.halo.material.opacity = lit;
      (this.star.core.material as THREE.MeshBasicMaterial).color.setHex(LANTERN_WORLD.star.core).multiplyScalar(0.5 + lit * 0.5);
      for (const c of this.landColors) c.v.copy(c.base).multiplyScalar(lit);
      this.land.uniforms.uTime.value = this.t;
      this.land.uniforms.uPulse.value = 0;
      (this.land.uniforms.uEye.value as THREE.Vector3).copy(this.layer.camera.position);
      this.fogInner.color.setHex(LANTERN_WORLD.land.haze).multiplyScalar(lit);
      this.layer.world.background = this.bg.copy(this.fogInner.color);
      this.hemi.intensity = 2.3 * lit;
      this.key.intensity = 3.1 * lit;
    } else if (z === 'ship') {
      this.hemi.intensity = 1.6 * (0.6 + lit * 0.4);
      this.key.intensity = 2.2 * (0.6 + lit * 0.4);
      const breathe = 1 + Math.sin(this.t * 2.2) * 0.05;
      this.reactor.halo.scale.set(50 * breathe * (0.5 + lit * 0.5), 90 * breathe, 1);
    } else {
      this.hemi.intensity = 2.9;
      this.key.intensity = 4.2;
      this.hull.uniforms.uTime.value = this.t;
      this.hull.uniforms.uPulse.value = 0;
      this.fleetOuter.position.x = Math.sin(this.t * 0.04) * 12;
      const fl = 0.85 + Math.sin(this.t * 9) * 0.15;
      for (const en of this.flagship.engines) en.material.opacity = fl;
      (this.flagship.siphon.material as THREE.MeshBasicMaterial).opacity = 0.25 + Math.sin(this.t * 3) * 0.08;
    }
    // The skiff's hold.
    this.holdOpen += (this.holdTarget - this.holdOpen) * Math.min(1, dt * 3);
    this.skiff.setThrust(LANTERN_WORLD.skiff.idle + this.holdOpen * 0.3);
    this.rallyLight.intensity = this.pulse * 320;
    this.rallyLight.position.set(this.playerAt.x / TILE, -this.playerAt.y / TILE, 4);
    this.layer.quality = 0;
  }
}
