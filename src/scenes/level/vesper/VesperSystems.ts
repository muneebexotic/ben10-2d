import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../config/constants';
import { PALETTE } from '../../../config/palette';
import { TELL } from '../../../config/tells';
import { VESPER_GENERATOR, VESPER_LAMPS, VESPER_LIGHT, VESPER_PINE, VESPER_STORM } from '../../../config/vesper';
import type { EntitySpawn } from '../../../levels/types';
import { outdoorsAt } from '../../../levels/chapter9';
import type { Damageable, Hit, HitResult, Rect } from '../../../entities/types';
import { lightAt as envLight, resetVesperEnv, vesperEnv } from '../../../entities/enemies/vesper/kit';
import { VESPER_SFX } from '../../../entities/enemies/vesper/sfx';
import { flashCamera, shakeCamera } from '../../../systems/Accessibility';
import { playSfx } from '../../../systems/audio/Sfx';
import type { Controls } from '../../../systems/InputMap';
import { LAMP_ART, LAMP_FRAME, VESPER_ART } from '../../preload/cartoon/vesper/vesperArt';
import { Tanks } from '../plumber/water/Tanks';
import type { SetPiece, StoryKit } from '../story/StoryKit';

type LampSpawn = Extract<EntitySpawn, { type: 'lamp' }>;

/** A lamp on the hill, in the house, the cave or the observatory: any hit lights it, and it stays lit. */
export class Lamp implements Damageable {
  readonly countsAsEnemy = false;
  readonly x: number;
  readonly foot: number;
  /** Where its light shines from. */
  readonly ly: number;
  readonly img: Phaser.GameObjects.Image;
  lit = false;
  /** Going dark (UMBRA snuffing it): ms left. */
  snuffLeft = 0;

  constructor(
    scene: Phaser.Scene,
    readonly spawn: LampSpawn,
    private readonly onLit: (lamp: Lamp, by: Hit | null) => void,
  ) {
    const art = LAMP_ART[spawn.look];
    this.x = spawn.x * TILE + TILE / 2;
    this.foot = spawn.y * TILE;
    this.ly = this.foot - art.lightY;
    this.img = scene.add.image(this.x, this.foot, art.key, String(LAMP_FRAME.off)).setOrigin(art.ox, art.oy).setDepth(DEPTH.props);
  }

  get alive(): boolean {
    return !this.lit && !this.spawn.powered;
  }

  hurtbox(out: Rect): boolean {
    if (!this.alive) return false;
    out.x = this.x - VESPER_LAMPS.hitW / 2;
    out.y = this.foot - VESPER_LAMPS.hitH;
    out.w = VESPER_LAMPS.hitW;
    out.h = VESPER_LAMPS.hitH;
    return true;
  }

  takeHit(hit: Hit): HitResult {
    if (!this.alive || hit.damage <= 0) return 'none';
    this.light(hit);
    return 'hit';
  }

  light(by: Hit | null): void {
    if (this.lit) return;
    this.lit = true;
    this.snuffLeft = 0;
    this.img.setFrame(String(LAMP_FRAME.on));
    this.onLit(this, by);
  }

  /** UMBRA blows it out (it fades over `ms`). */
  snuff(ms: number): void {
    if (!this.lit || this.snuffLeft > 0) return;
    this.snuffLeft = ms;
  }

  /** Back to dark, for good (until something lights it again). */
  darken(): void {
    this.lit = false;
    this.snuffLeft = 0;
    this.img.setFrame(String(LAMP_FRAME.off));
  }

  /** How bright it shines right now (0..1). */
  get glow(): number {
    if (!this.lit) return 0;
    return this.snuffLeft > 0 ? this.snuffLeft / VESPER_LAMPS.snuffMs : 1;
  }
}

/** The observatory's generator under the hill: its starter takes hits until it runs. */
class Generator implements Damageable {
  readonly countsAsEnemy = false;
  readonly img: Phaser.GameObjects.Image;
  running = false;
  pulls = 0;
  private nextPullAt = 0;

  constructor(
    scene: Phaser.Scene,
    readonly x: number,
    readonly foot: number,
    private readonly now: () => number,
    private readonly onStart: (byTech: boolean) => void,
  ) {
    this.img = scene.add.image(x, foot, VESPER_ART.generator, '0').setOrigin(0.5, 49 / 50).setDepth(DEPTH.props);
  }

  get alive(): boolean {
    return !this.running;
  }

  hurtbox(out: Rect): boolean {
    if (this.running) return false;
    out.x = this.x - VESPER_GENERATOR.hitW / 2;
    out.y = this.foot - VESPER_GENERATOR.hitH;
    out.w = VESPER_GENERATOR.hitW;
    out.h = VESPER_GENERATOR.hitH;
    return true;
  }

  takeHit(hit: Hit): HitResult {
    if (this.running || hit.damage <= 0) return 'none';
    const t = this.now();
    if (t < this.nextPullAt) return 'hit';
    this.nextPullAt = t + VESPER_GENERATOR.pullGapMs;
    // Upgrade talks to engines: one zap and it's running.
    if (hit.kind === 'tech') {
      this.start(true);
      return 'hit';
    }
    this.pulls += hit.kind === 'smash' || hit.heavy ? VESPER_GENERATOR.smashPulls : 1;
    playSfx(VESPER_SFX.pull, 0.8, 0.9 + this.pulls * 0.08);
    if (this.pulls >= VESPER_GENERATOR.pulls) this.start(false);
    return 'hit';
  }

  start(byTech: boolean): void {
    if (this.running) return;
    this.running = true;
    this.img.setFrame('1');
    this.onStart(byTech);
  }
}

/** The pine the storm keeps hitting: a crackle at its crown (the tell), then a bolt down the trunk. */
interface Rod {
  x: number;
  top: number;
  floor: number;
  nextAt: number;
  /** 'idle' until the tell, then 'tell', then 'bolt'. */
  state: 'idle' | 'tell' | 'bolt';
  t: number;
  hurt: boolean;
}

/**
 * Mount Vesper's working parts as one set piece: the storm (lightning that
 * lights the world for a heartbeat), every lamp (light them and shades can't
 * come near), the lightning pine, the generator under the hill (its door
 * into the observatory and the observatory's lamps), the cave's pool, and
 * the light everything in the chapter is judged by (`vesperEnv.lightAt`).
 * A resumed run starts with what's behind it already done.
 */
export class VesperSystems implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  readonly lamps: Lamp[] = [];
  private readonly byId = new Map<string, Lamp>();
  private readonly rods: Rod[] = [];
  private generator: Generator | null = null;
  private gateImg: Phaser.GameObjects.Image | null = null;
  private gateRect: { x: number; y: number; w: number; h: number } | null = null;
  private readonly tanks: Tanks | null = null;
  private nextBolt = 0;
  private flashLeft = 0;
  private flashPeak = 0;
  private thunderAt = -1;
  private thunderIndoor = false;
  private now = 0;
  private powerStep = -1;
  private powerT = 0;
  private lightsOnDone = false;
  /** HD faces over hidden doors (the shared disguise is pixel tiles): they fade once the door opens. */
  private readonly hiddenFaces: Array<{ img: Phaser.GameObjects.Image; x: number; y: number; open: boolean }> = [];
  /** Player fire in flight this frame (x, y pairs), reused: no garbage in the light test. */
  private readonly fires: number[] = [];
  private fireCount = 0;
  private readonly collectFire = (s: { hitKind: string; x: number; y: number }): void => {
    if (s.hitKind !== 'fire') return;
    const i = this.fireCount++ * 2;
    this.fires[i] = s.x;
    this.fires[i + 1] = s.y;
  };
  /** The storm holds off (the boss takes the dome's sky over; a cutscene wants quiet). */
  stormOn = true;
  /** The generator started (the story listens). */
  onPower: ((byTech: boolean) => void) | null = null;

  constructor(
    private readonly kit: StoryKit,
    resumeX: number,
  ) {
    const scene = kit.scene;
    for (const e of kit.level.entities) {
      if (e.type === 'lamp') {
        const lamp = new Lamp(scene, e, (l, by) => this.lampLit(l, by));
        this.lamps.push(lamp);
        this.byId.set(e.id, lamp);
        if (!e.powered) kit.addTarget(lamp);
        // Lamps behind a resumed run were lit on the way (the parlour's too: it was won to get past it).
        if (!e.powered && resumeX > e.x + 2) lamp.light(null);
      } else if (e.type === 'strikeRod') {
        this.rods.push({ x: e.x * TILE + TILE / 2, top: e.top * TILE, floor: e.floor * TILE, nextAt: 2500, state: 'idle', t: 0, hurt: false });
      } else if (e.type === 'hiddenDoor') {
        // Wine racks over the hidden door (the shared door draws its disguise in pixel tiles, under this).
        const img = scene.add.image(e.x * TILE, e.y * TILE, VESPER_ART.racks).setOrigin(0, 0).setDepth(DEPTH.terrain + 1.5).setCrop(0, 0, e.w * TILE, e.h * TILE);
        this.hiddenFaces.push({ img, x: e.x * TILE + 4, y: e.y * TILE + 4, open: false });
      } else if (e.type === 'generator') {
        this.generator = new Generator(scene, e.x * TILE + TILE / 2, e.y * TILE, () => this.now, (byTech) => this.power(byTech));
        kit.addTarget(this.generator);
      }
    }
    const plan = kit.level.story?.vesper;
    if (plan) {
      const g = plan.generator.gate;
      this.gateRect = g;
      this.gateImg = scene.add.image(g.x * TILE, g.y * TILE, VESPER_ART.gate).setOrigin(0, 0).setDepth(DEPTH.terrain + 1);
      kit.world.hideHdCells(g);
      // A run resumed past the generator: it's running, its door is open, the observatory is lit.
      const genX = kit.level.entities.find((e) => e.type === 'generator')?.x ?? Infinity;
      if (resumeX > genX + 2 && this.generator) {
        this.generator.running = true;
        this.generator.img.setFrame('1');
        this.openGate(true);
        for (const l of this.lamps) if (l.spawn.powered) l.light(null);
      }
    }
    if (kit.level.entities.some((e) => e.type === 'tank')) {
      this.tanks = new Tanks(scene, kit.level, kit.fx, (tx, ty) => !kit.world.isSolid(tx * TILE + 1, ty * TILE + 1));
      kit.setWater(this.tanks);
    }
    // The light everything in the chapter is judged by.
    vesperEnv.lightAt = (x, y) => this.lightAt(x, y);
    vesperEnv.inLampLight = (x, y) => this.inLampLight(x, y);
    this.lightsOnDone = this.lamps.every((l) => l.lit || l.spawn.powered);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => resetVesperEnv());
  }

  lamp(id: string): Lamp | undefined {
    return this.byId.get(id);
  }

  get powered(): boolean {
    return this.generator?.running ?? false;
  }

  private lampLit(lamp: Lamp, by: Hit | null): void {
    if (by) {
      playSfx(VESPER_SFX.ignite, 0.9, 0.95 + Math.random() * 0.1);
      this.kit.fx.popText(lamp.x, lamp.ly - 14, 'LIT!', VESPER_LAMPS.color);
      this.kit.lighting.flash(lamp.x, lamp.ly, VESPER_LAMPS.radius * 1.4, VESPER_LAMPS.color, 300);
      this.kit.fx.burst('spark', lamp.x, lamp.ly, 6);
    }
    if (!this.lightsOnDone && this.lamps.every((l) => l.lit || l.spawn.powered)) {
      this.lightsOnDone = true;
      if (by) this.kit.achievement('lights-on');
    }
  }

  private power(byTech: boolean): void {
    const g = this.generator;
    if (!g) return;
    playSfx(VESPER_SFX.engine, 1);
    this.kit.fx.popText(g.x, g.foot - 50, byTech ? 'ZAPPED!' : 'IT RUNS!', 0x9aff9a);
    this.kit.fx.burst('spark', g.x - 16, g.foot - 40, 10);
    shakeCamera(this.kit.scene.cameras.main, 200, 0.004);
    this.powerStep = 0;
    this.powerT = 0;
    this.openGate(false);
    this.onPower?.(byTech);
  }

  private openGate(instant: boolean): void {
    const g = this.gateRect;
    if (!g) return;
    this.kit.collapse(g);
    if (instant || !this.gateImg) {
      this.gateImg?.setVisible(false);
      return;
    }
    // The bars slide up into the rock.
    this.kit.scene.tweens.add({ targets: this.gateImg, y: this.gateImg.y - g.h * TILE, alpha: 0, duration: 900, ease: 'Cubic.easeIn' });
  }

  /** How lit (x, y) is right now, 0..1 (see `vesperEnv.lightAt`). */
  lightAt(x: number, y: number): number {
    let best = this.flashLevelAt(x, y);
    if (this.now < vesperEnv.sunUntil) best = 1;
    for (const l of this.lamps) {
      const g = l.glow;
      if (g <= 0) continue;
      const d = Math.hypot(x - l.x, y - l.ly);
      if (d < VESPER_LAMPS.radius) best = Math.max(best, g * (1 - (d / VESPER_LAMPS.radius) * 0.5));
    }
    const p = this.kit.player;
    if (!p.dead) {
      if (p.form.id === 'heatblast') {
        const d = Math.hypot(x - p.x, y - p.centerY);
        if (d < VESPER_LIGHT.heatblastRadius) best = Math.max(best, 1 - (d / VESPER_LIGHT.heatblastRadius) * 0.4);
      }
      // Gwen's reveal (her circle round Ben) makes shades solid; Wildmutt's senses only show them.
      if (p.extraSense > 0 && Math.hypot(x - p.x, y - p.centerY) < p.extraSense) best = Math.max(best, VESPER_LIGHT.reveal);
    }
    // Heatblast's fire in flight (gathered once a frame: this runs for every shade, every frame).
    const f = this.fires;
    for (let i = 0; i < this.fireCount && best < 1; i++) if (Math.hypot(x - f[i * 2], y - f[i * 2 + 1]) < VESPER_LIGHT.fireballRadius) best = 1;
    return Math.min(1, best);
  }

  private inLampLight(x: number, y: number): boolean {
    for (const l of this.lamps) if (l.glow > 0.5 && Math.hypot(x - l.x, y - l.ly) < VESPER_LAMPS.burnRadius) return true;
    return false;
  }

  /** The lightning's light at (x, y): full outdoors and in the dome, dimmer through windows, none underground. */
  private flashLevelAt(x: number, y: number): number {
    if (vesperEnv.flash <= 0) return 0;
    const tx = x / TILE;
    const ty = y / TILE;
    if (outdoorsAt(tx) || tx >= 342) return vesperEnv.flash;
    if (tx >= 178 && tx < 251) return 0;
    if (tx >= 176 && ty > 28) return 0;
    return vesperEnv.flash * VESPER_STORM.indoorLight;
  }

  /** A bolt comes down now at world x (the storm, or the boss calling one in the dome). */
  strike(x: number, indoor = false): void {
    vesperEnv.bolt.x = x;
    vesperEnv.bolt.n++;
    this.flashPeak = indoor ? VESPER_STORM.indoorLight : 1;
    this.flashLeft = VESPER_STORM.litMs;
    const cam = this.kit.scene.cameras.main;
    if (!indoor) flashCamera(cam, VESPER_STORM.flashMs, 200, 210, 255);
    this.thunderAt = this.now + VESPER_STORM.thunderMs;
    this.thunderIndoor = indoor;
  }

  update(dtMs: number, _realDtMs: number, _controls: Controls): void {
    const kit = this.kit;
    this.now = kit.now();
    this.fireCount = 0;
    kit.projectiles.forEachActive('player', this.collectFire);
    const p = kit.player;
    const tx = p.x / TILE;
    // The storm: outdoors and in the dome a bolt every few seconds; through the windows indoors; never underground.
    const out = outdoorsAt(tx);
    const under = tx >= 178 && tx < 251;
    if (this.stormOn && !vesperEnv.stormOff && !under) {
      if (this.nextBolt === 0) this.nextBolt = this.now + 2000;
      if (this.now >= this.nextBolt) {
        const range = out ? VESPER_STORM.everyMs : VESPER_STORM.indoorEveryMs;
        this.nextBolt = this.now + range[0] + Math.random() * (range[1] - range[0]);
        const view = kit.scene.cameras.main.worldView;
        this.strike(view.x + view.width * (0.2 + Math.random() * 0.6), !out && tx < 342);
      }
    }
    if (this.flashLeft > 0) {
      this.flashLeft = Math.max(0, this.flashLeft - dtMs);
      const k = this.flashLeft / VESPER_STORM.litMs;
      vesperEnv.flash = this.flashPeak * k * k;
      const view = kit.scene.cameras.main.worldView;
      kit.lighting.add(view.centerX, view.centerY, view.width, 0xd8e0ff, vesperEnv.flash);
    } else vesperEnv.flash = 0;
    if (this.thunderAt >= 0 && this.now >= this.thunderAt) {
      this.thunderAt = -1;
      playSfx(this.thunderIndoor ? VESPER_SFX.rumble : VESPER_SFX.thunder, 0.9, 0.85 + Math.random() * 0.3);
    }
    for (const f of this.hiddenFaces) {
      if (f.open || kit.world.isSolid(f.x, f.y)) continue;
      f.open = true;
      kit.scene.tweens.add({ targets: f.img, alpha: 0, duration: 500, onComplete: () => f.img.destroy() });
    }
    this.updateLamps(dtMs);
    this.updateRods(dtMs);
    this.updatePower(dtMs);
    this.tanks?.update(dtMs, kit.scene.cameras.main.worldView);
  }

  private updateLamps(dtMs: number): void {
    const view = this.kit.scene.cameras.main.worldView;
    for (const l of this.lamps) {
      if (l.snuffLeft > 0) {
        l.snuffLeft -= dtMs;
        if (l.snuffLeft <= 0) {
          l.darken();
          playSfx(VESPER_SFX.snuff, 0.8);
        }
      }
      const g = l.glow;
      if (g <= 0 || l.x < view.x - 120 || l.x > view.right + 120) continue;
      const flicker = 0.92 + Math.sin(this.now * 0.013 + l.x) * 0.05 + (l.snuffLeft > 0 ? Math.sin(this.now * 0.05) * 0.2 : 0);
      this.kit.lighting.add(l.x, l.ly, VESPER_LAMPS.radius * flicker, VESPER_LAMPS.color, VESPER_LAMPS.intensity * g);
    }
  }

  private updateRods(dtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    for (const r of this.rods) {
      const near = Math.abs(p.x - r.x) < 360;
      if (r.state === 'idle') {
        if (!near || !this.stormOn || vesperEnv.stormOff) continue;
        if (this.now >= r.nextAt) {
          r.state = 'tell';
          r.t = 0;
          r.hurt = false;
          kit.threat(r, this.now + VESPER_PINE.tellMs);
          playSfx(VESPER_SFX.crackle, 0.7);
        }
        continue;
      }
      r.t += dtMs;
      if (r.state === 'tell') {
        // The crown crackles and a red column runs down the trunk: get off the branches.
        const k = r.t / VESPER_PINE.tellMs;
        kit.telegraph.zone(r.x - VESPER_PINE.halfWidth, r.top, VESPER_PINE.halfWidth * 2, r.floor - r.top, TELL.umbra, 0.12 + k * 0.4);
        if (Math.random() < 0.3) kit.fx.burst('spark', r.x + (Math.random() - 0.5) * 10, r.top + Math.random() * 12, 1);
        kit.lighting.add(r.x, r.top, 30 + k * 30, 0xc8d8ff, 0.6 + k * 0.4);
        if (r.t >= VESPER_PINE.tellMs) {
          r.state = 'bolt';
          r.t = 0;
          this.strike(r.x);
          kit.fx.burst('spark', r.x, r.floor - 4, 14);
        }
      } else {
        kit.lighting.add(r.x, (r.top + r.floor) / 2, 120, 0xffffff, 1);
        if (!r.hurt && !p.dead && Math.abs(p.x - r.x) < VESPER_PINE.halfWidth + 5 && p.y > r.top && p.y - 20 < r.floor) {
          r.hurt = true;
          kit.onPlayerHurt(p.takeDamage(VESPER_PINE.damage, r.x));
        }
        if (r.t >= VESPER_PINE.boltMs) {
          r.state = 'idle';
          r.nextAt = this.now + VESPER_PINE.everyMs[0] + Math.random() * (VESPER_PINE.everyMs[1] - VESPER_PINE.everyMs[0]);
        }
      }
    }
  }

  /** After the generator starts, the observatory's lamps come on one after another. */
  private updatePower(dtMs: number): void {
    if (this.powerStep < 0) return;
    this.powerT += dtMs;
    const powered = this.lamps.filter((l) => l.spawn.powered);
    while (this.powerStep < powered.length && this.powerT >= (this.powerStep + 1) * VESPER_GENERATOR.lampStepMs) {
      const l = powered[this.powerStep++];
      l.light(null);
      playSfx(VESPER_SFX.ignite, 0.5, 0.8 + this.powerStep * 0.05);
    }
    if (this.powerStep >= powered.length) this.powerStep = -1;
  }

  /** Lit enough for a shade to be solid (used by the story's own things in the dark). */
  litAt(x: number, y: number): number {
    return envLight(x, y);
  }

  destroy(): void {
    this.tanks?.destroy();
    this.kit.setWater(null);
    resetVesperEnv();
    void PALETTE;
  }
}
