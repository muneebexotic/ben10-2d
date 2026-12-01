import Phaser from 'phaser';
import { DEPTH, FX } from '../../../config/constants';
import { CH7_HD } from '../../../config/chapter7';
import { cameraZoom } from '../../../systems/CameraZoom';
import { LONGWATCH as L, type LongwatchMove } from '../../../config/longwatch';
import { PALETTE } from '../../../config/palette';
import { TELL } from '../../../config/tells';
import { castRig } from '../../../scenes/preload/cartoon/cast';
import { rigTextureKey } from '../../../scenes/preload/cartoon/rig';
import { pace } from '../../../systems/Difficulty';
import { EventBus } from '../../../systems/EventBus';
import { RigActor } from '../../../systems/hd/RigActor';
import { playSfx } from '../../../systems/audio/Sfx';
import { lanternEnv } from '../../enemies/lantern/kit';
import { LANTERN_SFX } from '../../enemies/lantern/sfx';
import type { Damageable, Hazard, Hit, HitResult, Liftable, Rect } from '../../types';
import type { ArenaBoss } from '../ArenaBoss';
import type { BossWorld } from '../HunterDrone';
import { LONGWATCH_AGAIN, LONGWATCH_INTRO, LONGWATCH_LIGHTS_OUT, LONGWATCH_TURNING } from './lines';
import { hitMultiplier, moveAt, stageFor, stageStartHp, type LongwatchStage } from './rules';

type State = 'intro' | 'idle' | 'tell' | 'act' | 'overheat' | 'transition' | 'dying' | 'dead';
const STAGE_NAMES = ['THE WATCHMAN', 'THE TURNING', 'LIGHTS OUT'] as const;
const LAMP_GLOW = 0xffe2a0;

/** A box the fight moves every frame: something to hit, something that hurts to touch, or both. */
class Part implements Damageable, Hazard {
  readonly countsAsEnemy = true;
  readonly stopsThrows = true;
  lastDamage = 0;
  on = false;
  harmful = false;
  x = 0;
  y = 0;
  constructor(
    public w: number,
    public h: number,
    public damage: number,
    private readonly onHit: ((hit: Hit) => HitResult) | null,
  ) {}
  get alive(): boolean {
    return this.on;
  }
  get active(): boolean {
    return this.harmful;
  }
  hurtbox(out: Rect): boolean {
    if (!this.on || !this.onHit) return false;
    out.x = this.x - this.w / 2 - 2;
    out.y = this.y - this.h / 2 - 2;
    out.w = this.w + 4;
    out.h = this.h + 4;
    return true;
  }
  hitbox(out: Rect): boolean {
    if (!this.harmful) return false;
    out.x = this.x - this.w / 2 + 3;
    out.y = this.y - this.h / 2 + 3;
    out.w = Math.max(2, this.w - 6);
    out.h = Math.max(2, this.h - 6);
    return true;
  }
  takeHit(hit: Hit): HitResult {
    if (!this.on || !this.onHit) return 'none';
    return this.onHit(hit);
  }
}

/**
 * LONGWATCH on the Heart's outer ring (Chapter 11's boss, an original
 * character): the Lantern's brass watchman, a lighthouse lamp for a head. He
 * believes the watch is a bomb (it is) and he means to keep it away from what
 * he guards. His coat of plates turns most hits; his lamp doesn't.
 *
 * 1. THE WATCHMAN: LAMP SWEEP (the lamp tips down, a red line along the floor,
 *    then a beam sweeps across at ankle height: jump it), KEY SLAM (a red zone
 *    in front, red lines along the floor, then a shockwave each way), STRIDE.
 *    Every third sweep overheats the lamp: white-hot, slumped, open.
 * 2. THE TURNING: the orrery's rings turn; the ring rolls under Ben one way,
 *    then the other, tinkers drop in, and he LUNGES (a red lane, then a charge).
 * 3. LIGHTS OUT: he shutters the star. Only the watch's pulse lights the ring,
 *    and every pulse rolls Ben's form. His tells glow red in the dark.
 */
export class LongwatchBoss implements ArenaBoss {
  readonly name = L.name;
  readonly subtitle = L.subtitle;
  readonly maxHp = L.maxHp;
  readonly phase2Title = STAGE_NAMES[1];
  readonly defeatTitle = 'THE LAMP GOES OUT!';
  readonly endingInArena = true;
  readonly countsAsEnemy = true;
  readonly extraTargets: readonly Damageable[];
  readonly extraHazards: readonly Hazard[];
  readonly liftables: readonly Liftable[] = [];
  readonly damage = 0;
  readonly active = false;
  hp: number = L.maxHp;
  lastDamage = 0;
  private stage: LongwatchStage = 0;
  private state: State = 'intro';
  private stateT = 0;
  private restMs = 0;
  private move: LongwatchMove = 'sweep';
  private count = 0;
  private sweeps = 0;
  private x: number;
  private readonly y: number;
  private facing: 1 | -1 = -1;
  private clip = 'idle';
  private flashLeft = 0;
  private blockPopAt = 0;
  private readonly actor: RigActor;
  private readonly coat: Part;
  private readonly lamp: Part;
  private readonly beam: Part;
  private readonly slamZone: Part;
  private readonly waveL: Part;
  private readonly waveR: Part;
  private readonly left: number;
  private readonly right: number;
  private readonly floorY: number;
  private beamX = 0;
  private dir: 1 | -1 = 1;
  private driftDir: 1 | -1 = 1;
  private driftT = 0;
  private addsAt = 0;
  private waveX = 0;
  private wavesOn = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly w: BossWorld,
    x: number,
  ) {
    this.left = w.arena.left;
    this.right = w.arena.right;
    this.floorY = w.arena.floorY;
    this.x = Math.min(this.right - 40, x);
    this.y = this.floorY;
    this.actor = new RigActor(scene, castRig('longwatch'), rigTextureKey('longwatch'));
    this.actor.container.setDepth(DEPTH.boss).setScale(L.scale);
    this.coat = new Part(L.body.width, L.body.height, L.contactDamage, (h) => this.hitOn(h, false));
    this.lamp = new Part(L.lamp.width, L.lamp.height, 0, (h) => this.hitOn(h, true));
    this.beam = new Part(26, L.sweep.height, L.sweep.damage, null);
    this.slamZone = new Part(L.slam.zoneW, 44, L.slam.damage, null);
    this.waveL = new Part(20, L.slam.waveH, L.slam.waveDamage, null);
    this.waveR = new Part(20, L.slam.waveH, L.slam.waveDamage, null);
    this.extraTargets = [this.coat, this.lamp];
    this.extraHazards = [this.coat, this.beam, this.slamZone, this.waveL, this.waveR];
    lanternEnv.boss = { stage: 0, drift: 0, dark: false, down: false, lampX: this.x, lampY: this.y - L.lamp.y };
    // The ring is wider than a screen at the chapter's zoom: the camera pulls back for the fight (the 3D world with it).
    cameraZoom.base = CH7_HD.arenaZoom;
    scene.tweens.add({ targets: scene.cameras.main, zoom: CH7_HD.arenaZoom, duration: 700, ease: 'Sine.InOut' });
    if (w.resumeStage) this.resume(w.resumeStage as LongwatchStage);
    else this.intro();
  }

  // ------------------------------------------------------------ ArenaBoss

  get phase(): number {
    return this.stage;
  }

  get alive(): boolean {
    return this.state !== 'dying' && this.state !== 'dead';
  }

  get defeated(): boolean {
    return !this.alive;
  }

  get introducing(): boolean {
    return this.state === 'intro';
  }

  hurtbox(): boolean {
    return false;
  }

  hitbox(): boolean {
    return false;
  }

  takeHit(): HitResult {
    return 'none';
  }

  // ------------------------------------------------------------ Start

  private intro(): void {
    this.set('intro');
    this.clip = 'talk';
    const go = () => {
      this.w.holdPlayer?.(false);
      this.banner();
      this.toIdle(700);
    };
    if (this.w.dialogue && this.w.introSeen === false) {
      this.w.holdPlayer?.(true);
      this.w.dialogue(LONGWATCH_INTRO, go);
    } else {
      this.w.dialogue?.(LONGWATCH_AGAIN, () => undefined);
      this.scene.time.delayedCall(L.introMs, go);
    }
  }

  private resume(stage: LongwatchStage): void {
    this.stage = stage;
    this.hp = stageStartHp(stage);
    this.banner();
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    this.enterStage(stage);
  }

  private banner(): void {
    EventBus.emit('hud:banner', { title: STAGE_NAMES[this.stage], color: PALETTE.lantern, durationMs: 1400, style: 'boss' });
  }

  private set(s: State): void {
    this.state = s;
    this.stateT = 0;
  }

  private toIdle(restMs: number): void {
    this.set('idle');
    this.restMs = pace.rest(restMs);
    this.beam.harmful = false;
    this.slamZone.harmful = false;
    this.coat.damage = L.contactDamage;
  }

  private rest(): number {
    return L.restMs[0] + Math.random() * (L.restMs[1] - L.restMs[0]);
  }

  // ------------------------------------------------------------ Hits

  private hitOn(hit: Hit, onLamp: boolean): HitResult {
    if (this.state === 'intro' || this.state === 'transition' || !this.alive) return 'none';
    const heavy = hit.heavy === true || hit.kind === 'smash' || hit.roll === true;
    const overheated = this.state === 'overheat';
    const m = hitMultiplier(onLamp, overheated, heavy);
    if (!onLamp && m < 0.5 && this.w.now >= this.blockPopAt) {
      this.blockPopAt = this.w.now + 600;
      this.w.fx.popText(this.x + this.facing * 16, this.y - 80, 'CLANG!', 0xffd88a);
      this.w.tip('longwatch-lamp', 'HIS COAT TURNS MOST HITS. AIM FOR THE LAMP, ABOVE', 5000);
      playSfx(LANTERN_SFX.clang, 0.7, 0.8 + Math.random() * 0.2);
    }
    if (onLamp) this.w.fx.popText(this.x, this.y - L.lamp.y - 24, overheated ? 'THE LAMP!' : 'LAMP!', overheated ? 0xffffff : LAMP_GLOW, overheated ? 1.2 : 1);
    return this.hurt(hit, hit.damage * m);
  }

  private hurt(hit: { x: number; y: number }, dmg: number): HitResult {
    if (dmg <= 0) return 'hit';
    this.lastDamage = dmg;
    this.hp = Math.max(0, this.hp - dmg);
    this.flashLeft = 80;
    this.w.fx.burst('spark', hit.x, hit.y, dmg >= 3 ? 8 : 4);
    playSfx('droneHit', 0.7, 0.6);
    return this.afterDamage() ? 'killed' : 'hit';
  }

  private afterDamage(): boolean {
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    if (this.hp <= 0) {
      this.die();
      return true;
    }
    const want = Math.min(stageFor(this.hp / this.maxHp), this.stage + 1) as LongwatchStage;
    if (want > this.stage && this.alive && this.state !== 'transition') this.beginStage(want);
    return false;
  }

  // ------------------------------------------------------------ Stages

  private beginStage(stage: LongwatchStage): void {
    this.stage = stage;
    this.w.reachStage?.(stage);
    if (stage === 1) this.w.onPhase2();
    this.banner();
    this.w.cancelThreat();
    this.stopAttacks();
    this.set('transition');
    this.clip = 'talk';
    this.w.dialogue?.(stage === 1 ? LONGWATCH_TURNING : LONGWATCH_LIGHTS_OUT, () => undefined);
    this.scene.time.delayedCall(L.transitionMs, () => this.enterStage(stage));
  }

  private enterStage(stage: LongwatchStage): void {
    if (!this.alive) return;
    const env = lanternEnv.boss!;
    env.stage = stage;
    if (stage >= 1) {
      this.addsAt = this.w.now + L.turning.addsEvery / 2;
      this.driftT = 0;
    }
    if (stage === 2) {
      env.dark = true;
      this.w.fx.shake(FX.shakeMedium, 400);
      playSfx(LANTERN_SFX.breakdown, 1, 0.5);
    }
    this.count = 0;
    this.toIdle(700);
  }

  // ------------------------------------------------------------ Frame

  update(dtMs: number): void {
    this.stateT += dtMs;
    this.flashLeft = Math.max(0, this.flashLeft - dtMs);
    switch (this.state) {
      case 'idle':
        this.updateIdle(dtMs);
        break;
      case 'tell':
        this.updateTell();
        break;
      case 'act':
        this.updateAct(dtMs);
        break;
      case 'overheat':
        this.clip = 'overheat';
        if (Math.random() < 0.3) this.w.fx.burst('smoke', this.x, this.y - L.lamp.y - 10, 1);
        if (this.stateT >= pace.punish(L.overheatMs)) this.toIdle(this.rest());
        break;
      case 'dying':
        this.clip = 'defeat';
        if (this.stateT >= L.dyingMs) {
          this.set('dead');
          this.w.onDefeated(this.x, this.floorY - 60);
        }
        break;
    }
    this.updateTurning(dtMs);
    this.updateWaves(dtMs);
    this.syncParts();
    this.render(dtMs);
  }

  private updateIdle(dtMs: number): void {
    const p = this.w.player;
    this.facing = p.x < this.x ? -1 : 1;
    this.clip = 'idle';
    if (this.stateT < this.restMs || p.dead) return;
    this.move = moveAt(this.stage, this.count++);
    // Too far for a slam: stride in instead.
    if (this.move === 'slam' && Math.abs(p.x - this.x) > L.slam.zoneW + 40) this.move = 'stride';
    this.dir = this.facing;
    this.set('tell');
    const tellMs = this.move === 'sweep' ? L.sweep.tellMs : this.move === 'slam' ? L.slam.tellMs : this.move === 'lunge' ? L.lunge.tellMs : 0;
    if (tellMs > 0) {
      this.w.threat(this.w.now + tellMs);
      playSfx(this.move === 'sweep' ? LANTERN_SFX.hum : LANTERN_SFX.whir, 0.8, 0.6);
    }
    void dtMs;
  }

  private updateTell(): void {
    const t = this.w.telegraph;
    const feet = this.floorY;
    const k = Math.min(1, this.stateT / 1000);
    switch (this.move) {
      case 'sweep': {
        this.clip = 'sweepTell';
        const end = this.dir > 0 ? this.right : this.left;
        t.dashed(this.x, feet - L.sweep.height / 2, end, feet - L.sweep.height / 2, TELL.lantern, 0.35 + k * 0.6, this.w.now * 0.02, 2 + k * 2);
        if (this.stateT >= L.sweep.tellMs) this.startAct();
        break;
      }
      case 'slam': {
        this.clip = 'raise';
        t.zone(this.dir > 0 ? this.x : this.x - L.slam.zoneW, feet - 44, L.slam.zoneW, 44, TELL.lantern, 0.25 + k * 0.5, 0, this.dir);
        t.line(this.x - L.slam.waveReach, feet - 1, this.x + L.slam.waveReach, feet - 1, TELL.lantern, 0.2 + k * 0.6, 2);
        if (this.stateT >= L.slam.tellMs) this.startAct();
        break;
      }
      case 'lunge': {
        this.clip = 'lungeTell';
        const end = this.dir > 0 ? this.right - 20 : this.left + 20;
        t.zone(Math.min(this.x, end), feet - 60, Math.abs(end - this.x), 60, TELL.lantern, 0.2 + k * 0.4, this.w.now * 0.003, this.dir);
        if (this.stateT >= L.lunge.tellMs) this.startAct();
        break;
      }
      case 'stride':
        this.startAct();
        break;
    }
  }

  private startAct(): void {
    this.set('act');
    switch (this.move) {
      case 'sweep':
        this.beamX = this.x;
        this.beam.harmful = true;
        playSfx(LANTERN_SFX.beam, 1, 0.7);
        break;
      case 'slam':
        playSfx(LANTERN_SFX.slam, 1, 0.8);
        this.w.fx.shake(FX.shakeMedium, 260);
        this.w.fx.crack(this.x + this.dir * L.slam.zoneW * 0.6, this.floorY, 2);
        this.w.fx.burst('dust', this.x + this.dir * L.slam.zoneW * 0.6, this.floorY - 2, 14);
        this.slamZone.harmful = true;
        this.waveX = 0;
        this.wavesOn = true;
        break;
      case 'lunge':
        this.coat.damage = L.lunge.damage;
        playSfx(LANTERN_SFX.gust, 0.8, 0.7);
        break;
    }
  }

  private updateAct(dtMs: number): void {
    const dt = dtMs / 1000;
    switch (this.move) {
      case 'sweep': {
        this.clip = 'sweep';
        const end = this.dir > 0 ? this.right : this.left;
        const k = Math.min(1, this.stateT / L.sweep.ms);
        this.beamX = this.x + (end - this.x) * k;
        const lampX = this.x + this.facing * 8;
        const lampY = this.y - L.lamp.y;
        this.w.fx.beam(lampX, lampY, this.beamX, this.floorY - L.sweep.height / 2, 0xfff2c8, 4, 50);
        this.w.lighting.add(this.beamX, this.floorY - 10, 40, LAMP_GLOW, 1);
        if (Math.random() < 0.5) this.w.fx.burst('spark', this.beamX, this.floorY - 2, 1);
        if (this.stateT >= L.sweep.ms) {
          this.beam.harmful = false;
          this.sweeps++;
          if (this.sweeps % L.overheatAfter === 0) {
            this.set('overheat');
            this.w.fx.popText(this.x, this.y - L.lamp.y - 30, 'OVERHEATED!', 0xffffff, 1.2);
            this.w.tip('longwatch-overheat', 'HIS LAMP IS OVERHEATED: HIT IT NOW', 4000);
            playSfx(LANTERN_SFX.breakdown, 0.7, 1.3);
          } else this.toIdle(this.rest());
        }
        break;
      }
      case 'slam':
        this.clip = 'slam';
        if (this.stateT > 160) this.slamZone.harmful = false;
        if (this.stateT >= L.slam.ms) this.toIdle(this.rest());
        break;
      case 'stride': {
        this.clip = 'walk';
        const p = this.w.player;
        this.facing = p.x < this.x ? -1 : 1;
        this.x = Phaser.Math.Clamp(this.x + this.facing * L.stride.speed * dt, this.left + 30, this.right - 30);
        if (this.stateT >= L.stride.ms || Math.abs(p.x - this.x) < 60) this.toIdle(300);
        if (Math.random() < 0.04) playSfx(LANTERN_SFX.stomp, 0.6, 0.6);
        break;
      }
      case 'lunge': {
        this.clip = 'lunge';
        this.facing = this.dir;
        this.x += this.dir * L.lunge.speed * dt;
        if (Math.random() < 0.5) this.w.fx.burst('dust', this.x - this.dir * 20, this.floorY - 2, 1);
        const wall = this.dir > 0 ? this.x >= this.right - 30 : this.x <= this.left + 30;
        if (wall || this.stateT >= L.lunge.ms) {
          this.x = Phaser.Math.Clamp(this.x, this.left + 30, this.right - 30);
          if (wall) {
            this.w.fx.shake(FX.shakeLight, 200);
            playSfx(LANTERN_SFX.clang, 1, 0.5);
          }
          this.toIdle(this.rest());
        }
        break;
      }
    }
  }

  /** The slam's shockwaves run out along the floor either way. */
  private updateWaves(dtMs: number): void {
    if (!this.wavesOn) {
      this.waveL.harmful = this.waveR.harmful = false;
      return;
    }
    this.waveX += (dtMs / 1000) * 520;
    const cx = this.x + this.dir * L.slam.zoneW * 0.6;
    this.waveL.x = cx - this.waveX;
    this.waveR.x = cx + this.waveX;
    this.waveL.y = this.waveR.y = this.floorY - L.slam.waveH / 2;
    this.waveL.harmful = this.waveR.harmful = true;
    if (Math.random() < 0.6) {
      this.w.fx.burst('dust', this.waveL.x, this.floorY - 2, 1);
      this.w.fx.burst('dust', this.waveR.x, this.floorY - 2, 1);
    }
    if (this.waveX >= L.slam.waveReach) this.wavesOn = false;
  }

  /** THE TURNING and LIGHTS OUT: the ring rolls under Ben (the chapter's systems push him), tinkers drop in. */
  private updateTurning(dtMs: number): void {
    const env = lanternEnv.boss;
    if (!env) return;
    if (this.stage < 1 || !this.alive || this.state === 'transition') {
      env.drift = 0;
      return;
    }
    this.driftT += dtMs;
    if (this.driftT >= L.turning.flipMs) {
      this.driftT = 0;
      this.driftDir = this.driftDir > 0 ? -1 : 1;
      this.w.fx.popText(this.w.player.x, this.w.player.y - 50, this.driftDir > 0 ? 'THE RING TURNS >>' : '<< THE RING TURNS', 0xffd88a);
    }
    env.drift = this.driftDir * L.turning.drift;
    if (this.w.now >= this.addsAt && this.w.aliveAdds() < L.turning.maxAdds) {
      this.addsAt = this.w.now + L.turning.addsEvery;
      const x = Math.random() < 0.5 ? this.left + 30 : this.right - 30;
      this.w.spawnAdd('tinker', x, this.floorY - 120);
    }
  }

  private stopAttacks(): void {
    this.beam.harmful = false;
    this.slamZone.harmful = false;
    this.wavesOn = false;
    this.coat.damage = L.contactDamage;
  }

  private die(): void {
    this.set('dying');
    this.w.cancelThreat();
    this.stopAttacks();
    const env = lanternEnv.boss;
    if (env) {
      env.drift = 0;
      env.dark = false;
      env.down = true;
    }
    this.w.fx.shake(FX.shakeHeavy, 600);
    this.w.fx.burst('spark', this.x, this.y - L.lamp.y, 24);
    playSfx(LANTERN_SFX.breakdown, 1, 0.5);
  }

  private syncParts(): void {
    const on = this.alive && this.state !== 'intro';
    this.coat.on = on;
    this.coat.harmful = on && this.state !== 'transition';
    this.coat.x = this.x;
    this.coat.y = this.y - L.body.height / 2;
    this.lamp.on = on;
    this.lamp.x = this.x + this.facing * 4;
    this.lamp.y = this.y - L.lamp.y;
    const env = lanternEnv.boss;
    if (env) {
      env.lampX = this.lamp.x;
      env.lampY = this.lamp.y;
    }
    this.beam.x = this.beamX;
    this.beam.y = this.floorY - L.sweep.height / 2;
    this.slamZone.x = this.x + this.dir * L.slam.zoneW / 2;
    this.slamZone.y = this.floorY - 22;
  }

  private render(dtMs: number): void {
    const a = this.actor;
    a.container.setPosition(this.x, this.y);
    a.container.scaleX = L.scale * (this.facing < 0 ? -1 : 1);
    a.container.scaleY = L.scale;
    if (a.clipName !== this.clip) a.play(this.clip);
    a.update(dtMs);
    a.setTint(this.flashLeft > 0 ? 0xffffff : -1, this.flashLeft > 0 ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    if (this.alive) {
      const hot = this.state === 'overheat' || (this.state === 'act' && this.move === 'sweep');
      const tell = this.state === 'tell' && this.move !== 'stride';
      this.w.lighting.add(this.x + this.facing * 4, this.y - L.lamp.y, hot ? 70 : 46, tell ? PALETTE.enemy : LAMP_GLOW, hot ? 1.2 : 0.9);
    }
  }

  destroy(): void {
    this.actor.destroy();
    lanternEnv.boss = null;
  }
}
