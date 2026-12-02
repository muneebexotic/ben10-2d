import type Phaser from 'phaser';
import * as THREE from 'three';
import { TILE } from '../../../../config/constants';
import { LANTERN_WORLD } from '../../../../config/lantern';
import type { LevelData } from '../../../../levels/types';
import { WorldLayer } from '../../../../three/WorldLayer';
import type { LaneEye } from '../../../../three/laneCamera';
import { glowTexture, plateTexture, toonRamp } from './textures';
import { buildTerrain } from './terrainMesh';
import { hullSurface, landAxis, landSurface, makeNebula, makePlanet, starfield, type Surface } from './surfaces';
import type { LanternView } from './view';
import { makeGate, makePylons, makeRings, makeStar, makeTowers, makeTube } from './props';
import { Skiff } from './skiff/Skiff';

export type LanternEnv = 'shell' | 'inner';

/**
 * Chapter 11's world in 3D, drawn under the lane (the level's tiles stay for
 * collision only, hidden). Outside the gate: the shell's hull curving away into
 * space, stars, the skiff at its berth. Inside: the land curving up in front
 * and overhead, the captive star ahead, the orrery's rings, gear towers, a warm
 * haze. The story moves the eye (`aim`) and the watch's pulse tints it all red
 * (`pulse`).
 */
export class LanternWorld implements LanternView {
  readonly has3D = true;
  readonly layer: WorldLayer;
  /** The skiff (the dock's, and THE CROSSING's landing): the story moves it. */
  readonly skiff: Skiff;
  /** 0..1: the watch's red pulse right now (the chapter's systems set it every frame). */
  pulse = 0;
  /** Inside the Lantern: the story sets it at the gate; a restart inside starts there. */
  inside: boolean;
  private readonly gateX: number;
  private readonly outside = new THREE.Group();
  private readonly insideGroup = new THREE.Group();
  private readonly hull: Surface;
  private readonly land: Surface;
  private readonly rings: THREE.Group[];
  private readonly star: ReturnType<typeof makeStar>;
  private readonly pulseLight: THREE.PointLight;
  private readonly key: THREE.DirectionalLight;
  private readonly hemi: THREE.HemisphereLight;
  private readonly fog: THREE.Fog;
  private readonly target: LaneEye;
  private eyeEase: number = LANTERN_WORLD.eyeEase;
  private t = 0;
  private spinTowers: (dt: number) => void = () => undefined;
  /** 0 lit, 1 the star shuttered (LIGHTS OUT, the ending): eased toward `darkTarget`. */
  private dark = 0;
  private darkTarget = 0;
  private fleet: { ships: THREE.InstancedMesh; lights: THREE.InstancedMesh; t: number } | null = null;
  private readonly bg = new THREE.Color();
  private readonly playerAt = { x: 0, y: 0 };

  constructor(scene: Phaser.Scene, level: LevelData, gateX: number, heartX: number) {
    this.gateX = gateX;
    const layer = new WorldLayer(scene);
    this.layer = layer;
    const w = layer.world;
    const ramp = toonRamp();
    const plates = plateTexture();
    const glow = glowTexture();
    const floorShell = -36;
    const floorInner = -38;

    // The lane's ground.
    const terrain = new THREE.Mesh(buildTerrain(level, gateX, heartX), new THREE.MeshToonMaterial({ vertexColors: true, map: plates, gradientMap: ramp }));
    w.add(terrain);

    // Outside.
    this.hull = hullSurface(floorShell, -200, gateX + 4);
    this.outside.add(this.hull.mesh);
    const stars = starfield(LANTERN_WORLD.space.stars, 1400);
    stars.position.x = gateX / 2;
    this.outside.add(stars, makeNebula(gateX / 2), makePlanet(ramp, glow, gateX * 0.2));
    // The skiff on its legs at the berth, engines idling, behind the lane.
    const S = LANTERN_WORLD.skiff;
    this.skiff = new Skiff(ramp, glow, S);
    const dock = level.story?.lantern?.dock;
    this.skiff.group.position.set((dock?.skiffX ?? 5) + S.nudge, floorShell, -S.back);
    this.skiff.group.scale.setScalar(S.scale);
    this.skiff.group.rotation.y = S.yaw;
    this.skiff.setGear(1);
    this.skiff.setThrust(S.idle);
    this.outside.add(this.skiff.group);
    // The shell rising behind the gate (the wall the doorway goes through) and the iris round the doorway.
    const shellWall = new THREE.Mesh(new THREE.BoxGeometry(14, 260, 40), new THREE.MeshToonMaterial({ color: 0x34446c, map: plates, gradientMap: ramp }));
    shellWall.position.set(gateX + 1, floorShell + 128, -LANTERN_WORLD.terrainBack - 20.5);
    this.outside.add(shellWall);
    this.outside.add(makeGate(ramp, gateX - 3.5, floorShell + 3));

    // Inside.
    const axis = landAxis(floorInner);
    this.land = landSurface(floorInner, gateX - 40, level.width + 400);
    this.insideGroup.add(this.land.mesh);
    this.star = makeStar(glow);
    this.star.group.position.set(LANTERN_WORLD.star.x, axis.y, axis.z);
    this.insideGroup.add(this.star.group);
    this.rings = makeRings(ramp);
    for (const r of this.rings) {
      r.position.copy(this.star.group.position);
      this.insideGroup.add(r);
    }
    const L = LANTERN_WORLD.land;
    const towers = makeTowers(ramp, gateX, level.width + 120, (x, back) => {
      // A point on the land, `back` tiles round the curve from under the lane (behind it, rising).
      const a0 = Math.asin(Math.min(1, (-LANTERN_WORLD.terrainBack - axis.z) / L.radius));
      const a = Math.min(1.25, a0 + back / L.radius);
      return new THREE.Vector3(x, axis.y - Math.cos(a) * L.radius, axis.z + Math.sin(a) * L.radius * -1 + (a0 === 0 ? 0 : 0));
    });
    this.spinTowers = towers.spin;
    this.insideGroup.add(towers.group);
    const tube = level.entities.find((e) => e.type === 'launcher');
    if (tube && tube.type === 'launcher') this.insideGroup.add(makeTube(ramp, glow, tube.x, -tube.y));
    const pylonXs: number[] = [];
    for (let x = gateX + 10; x < level.width; x += LANTERN_WORLD.pylonEvery) if (x < 230 || x > 252) pylonXs.push(x);
    this.insideGroup.add(makePylons(ramp, pylonXs, -level.height, floorInner - L.drop - 6, -LANTERN_WORLD.terrainBack + 1.5));

    // Light: a key from the star (inside) or the Lantern's glow (outside), a sky/ground fill, and the pulse.
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x404060, 1.1);
    this.key = new THREE.DirectionalLight(0xffffff, 1.6);
    this.key.position.set(-30, 60, 40);
    this.pulseLight = new THREE.PointLight(0xff2a2a, 0, 40, 1.4);
    w.add(this.hemi, this.key, this.key.target, this.pulseLight, this.outside, this.insideGroup);
    this.fog = new THREE.Fog(LANTERN_WORLD.land.haze, LANTERN_WORLD.fog.near, LANTERN_WORLD.fog.far);

    const startX = scene.cameras.main.scrollX / TILE;
    this.inside = startX > gateX;
    this.target = { ...(this.inside ? LANTERN_WORLD.eyes.inner : LANTERN_WORLD.eyes.shell) };
    Object.assign(layer.eye, this.target);
    this.applyEnv();
  }

  /** Eases the eye toward a new place (the story's reveal, the Heart's framing), at `ease` per second. */
  aim(eye: LaneEye, ease: number = LANTERN_WORLD.eyeEase): void {
    Object.assign(this.target, eye);
    this.eyeEase = ease;
  }

  /** Jumps the eye there now. */
  snapEye(eye: LaneEye): void {
    Object.assign(this.target, eye);
    Object.assign(this.layer.eye, eye);
  }

  /** Where Ben is (px), for the pulse's light. */
  follow(x: number, y: number): void {
    this.playerAt.x = x;
    this.playerAt.y = y;
  }

  private applyEnv(): void {
    const inside = this.inside;
    this.outside.visible = !inside;
    this.insideGroup.visible = inside;
    const w = this.layer.world;
    if (inside) {
      w.fog = this.fog;
      w.background = this.bg.setHex(LANTERN_WORLD.land.haze);
      this.hemi.color.setHex(0xfff2d8);
      this.hemi.groundColor.setHex(0x6a4a30);
      this.hemi.intensity = 2.3;
      this.key.color.setHex(0xffe6b0);
      this.key.intensity = 3.1;
      this.key.position.set(this.star.group.position.x - 40, 80, 30);
    } else {
      w.fog = null;
      w.background = this.bg.setHex(LANTERN_WORLD.space.color);
      this.hemi.color.setHex(0xa8b8ff);
      this.hemi.groundColor.setHex(0x1a1a30);
      this.hemi.intensity = 2.9;
      this.key.color.setHex(0xffd8a0);
      this.key.intensity = 4.2;
      this.key.position.set(this.gateX + 60, 40, 60);
    }
  }

  /** The star shuttered (LONGWATCH's LIGHTS OUT) or something in front of it (the ending): the world goes dark. */
  setDark(on: boolean): void {
    this.darkTarget = on ? 1 : 0;
  }

  /**
   * The ending: a fleet crosses in front of the star (original wedge-shaped ships with red running lights, made in
   * code), drifting in from the far side. Two instanced draws.
   */
  showFleet(): void {
    if (this.fleet) return;
    const n = 140;
    const wedge = new THREE.ConeGeometry(1, 4, 3);
    wedge.rotateZ(Math.PI / 2);
    const ships = new THREE.InstancedMesh(wedge, new THREE.MeshBasicMaterial({ color: 0x0c0a14, fog: false }), n);
    const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff2a2a, fog: false }), n);
    const star = this.star.group.position;
    const m = new THREE.Matrix4();
    let seed = 41;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const s = 1.5 + rnd() * 4;
      const x = star.x - 200 + rnd() * 400;
      const y = star.y - 90 + rnd() * 180;
      const z = star.z + 40 + rnd() * 120;
      m.makeScale(s, s * 0.5, s).setPosition(x, y, z);
      ships.setMatrixAt(i, m);
      m.makeScale(s, s, s).setPosition(x - s * 1.6, y, z + 0.5);
      lights.setMatrixAt(i, m);
    }
    ships.position.x = 260;
    lights.position.x = 260;
    this.insideGroup.add(ships, lights);
    this.fleet = { ships, lights, t: 0 };
  }

  setInside(inside: boolean): void {
    if (inside === this.inside) return;
    this.inside = inside;
    this.applyEnv();
  }

  update(camera: Phaser.Cameras.Scene2D.Camera, dtMs: number): void {
    const dt = dtMs / 1000;
    this.t += dt;
    // The eye eases toward its target.
    const k = 1 - Math.exp(-this.eyeEase * dt);
    const e = this.layer.eye;
    e.dist += (this.target.dist - e.dist) * k;
    e.lift += (this.target.lift - e.lift) * k;
    e.side += (this.target.side - e.side) * k;
    // Before the gate's story has run (a restart past it), the side of the gate the view is on decides.
    const cx = (camera.worldView.x + camera.worldView.width / 2) / TILE;
    if (!this.inside && cx > this.gateX + 6) this.setInside(true);
    for (const r of this.rings) r.rotation.z += (r.userData.speed as number) * dt;
    if (this.inside) this.spinTowers(dt);
    const flare = 1 + Math.sin(this.t * 1.7) * 0.04 + Math.sin(this.t * 4.3) * 0.02;
    this.star.halo.scale.setScalar(LANTERN_WORLD.star.halo * flare);
    const p = this.pulse;
    this.hull.uniforms.uTime.value = this.t;
    this.hull.uniforms.uPulse.value = p;
    this.land.uniforms.uTime.value = this.t;
    this.land.uniforms.uPulse.value = p;
    (this.land.uniforms.uEye.value as THREE.Vector3).copy(this.layer.camera.position);
    // Dark: the star shuttered, the light gone but for the watch's pulse.
    this.dark += (this.darkTarget - this.dark) * Math.min(1, dt * 1.5);
    const lit = 1 - this.dark * 0.82;
    if (this.inside) {
      this.hemi.intensity = 2.3 * lit;
      this.key.intensity = 3.1 * lit;
      this.star.halo.material.opacity = 1 - this.dark * 0.85;
      (this.star.core.material as THREE.MeshBasicMaterial).color.setHex(LANTERN_WORLD.star.core).multiplyScalar(1 - this.dark * 0.7);
      this.fog.color.setHex(LANTERN_WORLD.land.haze).multiplyScalar(lit);
      (this.layer.world.background as THREE.Color).copy(this.fog.color);
    }
    if (this.fleet) {
      this.fleet.t += dt;
      const k = Math.min(1, this.fleet.t / 4);
      this.fleet.ships.position.x = 260 * (1 - k);
      this.fleet.lights.position.x = 260 * (1 - k);
    }
    this.pulseLight.intensity = p * (260 + this.dark * 400);
    this.pulseLight.position.set(this.playerAt.x / TILE, -this.playerAt.y / TILE, 4);
    this.layer.quality = 0;
  }
}
