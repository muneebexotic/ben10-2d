import Phaser from 'phaser';
import { DEPTH, FX } from '../../../config/constants';
import { CH7_HD } from '../../../config/chapter7';
import { NIGHTFALL_BOSS as B, type NightfallMove } from '../../../config/nightfallBoss';
import { PALETTE } from '../../../config/palette';
import { TELL } from '../../../config/tells';
import { NF_ART } from '../../../scenes/preload/cartoon/fleet/nightfallArt';
import { cameraZoom } from '../../../systems/CameraZoom';
import { pace } from '../../../systems/Difficulty';
import { EventBus } from '../../../systems/EventBus';
import { chance } from '../../../systems/Pacing';
import { playSfx } from '../../../systems/audio/Sfx';
import { fleetEnv } from '../../enemies/fleet/kit';
import { FLEET_SFX } from '../../enemies/fleet/sfx';
import type { Damageable, Hazard, Hit, HitResult, Liftable } from '../../types';
import type { ArenaBoss } from '../ArenaBoss';
import type { BossWorld } from '../HunterDrone';
import { NF_AGAIN, NF_FALL, NF_INTRO, NF_ZENITH } from './lines';
import { Part } from './parts';
import { coreMultiplier, moveAt, stageFloor, stageFor, stageStartHp, type NightfallStage } from './rules';

type State = 'intro' | 'idle' | 'tell' | 'act' | 'recover' | 'transition' | 'dying' | 'dead';
type HeartState = 'shut' | 'tell' | 'vent' | 'open';
const STAGE_NAMES = ['THE SIPHON', 'THE FALL', 'ZENITH'] as const;
const RED = 0xff3048;

/**
 * NIGHTFALL (Chapter 12's boss, an original design): the fleet's black
 * flagship. The 3D world shows the ship; the lane carries the parts Ben
 * fights, painted in code. Three stages, each a hidden checkpoint:
 *
 * 1. THE SIPHON, in its reactor hall: the core hangs overhead behind three
 *    shutters; each siphon lens broken opens one. CLAMP (a red zone where
 *    Ben stands, then an arm slams down and stays planted: hit its joint),
 *    SWEEP (a red line on the floor, then the siphon beam crosses it at
 *    ankle height: jump it, or get behind IRONCROWN's planted shield).
 * 2. THE FALL, on its back: three engine hearts VENT (a red column, then
 *    flame) and stay open after: the weak points. SWAT (its hand crosses the
 *    back at ankle height). Fighters strafe.
 * 3. ZENITH: Ben stands up as ZENITH. CANNON (a red lane at chest height:
 *    jump it), STOMP (a red zone, then a shockwave each way), SIPHON (a
 *    tether drags him in: hit it to tear free, and the chest opens).
 */
export class NightfallBoss implements ArenaBoss {
  readonly name = B.name;
  readonly subtitle = B.subtitle;
  readonly maxHp = B.maxHp;
  readonly phase2Title = STAGE_NAMES[1];
  readonly defeatTitle = 'NIGHTFALL FALLS!';
  readonly endingInArena = true;
  readonly countsAsEnemy = true;
  readonly extraTargets: readonly Damageable[];
  readonly extraHazards: readonly Hazard[];
  readonly liftables: readonly Liftable[] = [];
  readonly damage = 0;
  readonly active = false;
  hp: number = B.maxHp;
  lastDamage = 0;
  private stage: NightfallStage = 0;
  private state: State = 'intro';
  private stateT = 0;
  private restMs = 0;
  private move: NightfallMove = 'clamp';
  private count = 0;
  private flashLeft = 0;
  private blockPopAt = 0;
  private addsAt = 0;
  private lensBase = 0;
  private readonly left: number;
  private readonly right: number;
  private readonly floorY: number;
  private readonly midX: number;
  // Stage 1: the core and its clamp arms; the beam (also stage 2's swat, stage 3's cannon lane).
  private readonly core: Part;
  private readonly joint: Part;
  private readonly slam: Part;
  private readonly beam: Part;
  private targetX = 0;
  private beamX = 0;
  private beamDir: 1 | -1 = 1;
  private beamStop = Number.NaN;
  // Stage 2: the hearts.
  private readonly hearts: Array<{ part: Part; x: number; state: HeartState; t: number; img: Phaser.GameObjects.Image; jet: Part }> = [];
  private heartPick = 0;
  // Stage 3: the chest, the cannon lane, the stomp's waves and the siphon tether.
  private readonly chest: Part;
  private readonly waveL: Part;
  private readonly waveR: Part;
  private readonly tether: Part;
  private chestOpen = 0;
  private wavesOn = false;
  private waveX = 0;
  private mashes = 0;
  private readonly coreImg: Phaser.GameObjects.Image;
  private readonly armImg: Phaser.GameObjects.Image;
  private readonly beamImg: Phaser.GameObjects.Rectangle;
  private readonly chestImg: Phaser.GameObjects.Image;
  private readonly cannonImg: Phaser.GameObjects.Image;
  private readonly tetherG: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly w: BossWorld,
    _x: number,
  ) {
    this.left = w.arena.left;
    this.right = w.arena.right;
    this.floorY = w.arena.floorY;
    this.midX = (this.left + this.right) / 2;
    const S = B.siphon;
    this.core = new Part(S.coreBox.w, S.coreBox.h, B.contactDamage, (h) => this.hitCore(h));
    this.joint = new Part(S.clamp.joint.w, S.clamp.joint.h, 0, (h) => this.hitJoint(h));
    this.slam = new Part(S.clamp.zoneW, 40, S.clamp.damage, null);
    this.beam = new Part(26, S.sweep.height, S.sweep.damage, null);
    const Z = B.zenith;
    this.chest = new Part(Z.chest.w, Z.chest.h, B.contactDamage, (h) => this.hitChest(h));
    this.waveL = new Part(20, Z.stomp.waveH, Z.stomp.waveDamage, null);
    this.waveR = new Part(20, Z.stomp.waveH, Z.stomp.waveDamage, null);
    this.tether = new Part(28, 28, Z.siphon.damage, (h) => this.hitTether(h));
    const width = this.right - this.left;
    for (const f of B.fall.hearts) {
      const x = this.midX + f * width;
      const img = scene.add.image(x, this.floorY, NF_ART.heart, 0).setDepth(DEPTH.props + 1).setVisible(false);
      const part = new Part(B.fall.heartBox.w, B.fall.heartBox.h, 0, (h) => this.hitHeart(h, part));
      const jet = new Part(B.fall.vent.width, B.fall.vent.height, B.fall.vent.damage, null);
      this.hearts.push({ part, x, state: 'shut', t: 0, img, jet });
    }
    this.coreImg = scene.add.image(this.midX, this.floorY - S.coreY, NF_ART.core, 0).setDepth(DEPTH.boss);
    this.armImg = scene.add.image(this.midX, this.floorY - S.coreY, NF_ART.clamp).setDepth(DEPTH.boss - 1).setVisible(false);
    this.beamImg = scene.add.rectangle(0, 0, 26, S.sweep.height, 0xff8a9a, 0.9).setDepth(DEPTH.boss + 1).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.chestImg = scene.add.image(this.right - Z.chest.dx, this.floorY - Z.chest.y, NF_ART.chest, 0).setDepth(DEPTH.boss).setVisible(false);
    this.cannonImg = scene.add.image(this.right - Z.chest.dx - 40, this.floorY - Z.cannon.y, NF_ART.cannon).setDepth(DEPTH.boss + 1).setFlipX(true).setOrigin(1, 0.5).setVisible(false);
    this.tetherG = scene.add.graphics().setDepth(DEPTH.boss + 2);
    this.extraTargets = [this.core, this.joint, this.chest, this.tether, ...this.hearts.map((h) => h.part)];
    this.extraHazards = [this.slam, this.beam, this.waveL, this.waveR, this.tether, ...this.hearts.map((h) => h.jet)];
    fleetEnv.boss = { stage: 0, dying: false, pull: 0, pullX: 0, shutters: 0 };
    this.zoomTo(0, false);
    if (w.resumeStage) this.resume(w.resumeStage as NightfallStage);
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
    const go = () => {
      this.w.holdPlayer?.(false);
      this.banner();
      this.enterStage(0);
    };
    if (this.w.dialogue && this.w.introSeen === false) {
      this.w.holdPlayer?.(true);
      this.w.dialogue(NF_INTRO, go);
    } else {
      this.w.dialogue?.(NF_AGAIN, () => undefined);
      this.scene.time.delayedCall(B.introMs, go);
    }
  }

  private resume(stage: NightfallStage): void {
    this.stage = stage;
    this.hp = stageStartHp(stage);
    this.banner();
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    this.zoomTo(stage, false);
    this.enterStage(stage);
  }

  private banner(): void {
    EventBus.emit('hud:banner', { title: STAGE_NAMES[this.stage], color: PALETTE.fleet, durationMs: 1400, style: 'boss' });
  }

  private zoomTo(stage: NightfallStage, ease: boolean): void {
    const z = CH7_HD.arenaZoom * B.zoom[stage];
    cameraZoom.base = z;
    if (ease) this.scene.tweens.add({ targets: this.scene.cameras.main, zoom: z, duration: 900, ease: 'Sine.InOut' });
    else this.scene.cameras.main.setZoom(z);
  }

  private set(s: State): void {
    this.state = s;
    this.stateT = 0;
  }

  private toIdle(restMs: number): void {
    this.set('idle');
    this.restMs = pace.rest(restMs);
    this.stopAttacks();
  }

  private rest(): number {
    return B.restMs[0] + Math.random() * (B.restMs[1] - B.restMs[0]);
  }

  // ------------------------------------------------------------ Hits

  private armourPop(x: number, y: number): void {
    if (this.w.now < this.blockPopAt) return;
    this.blockPopAt = this.w.now + 600;
    this.w.fx.popText(x, y, 'CLANG!', 0xc8c0ff);
    playSfx(FLEET_SFX.impact, 0.6, 1.2);
  }

  private hitCore(hit: Hit): HitResult {
    if (!this.fighting()) return 'none';
    const open = this.shutters();
    const m = coreMultiplier(open);
    if (open === 0) {
      this.armourPop(this.core.x, this.core.y - 36);
      this.w.tip('nightfall-lenses', 'ITS CORE IS SHUT. BREAK THE SIPHON LENSES TO OPEN IT', 5000);
    }
    return this.hurt(hit, hit.damage * m);
  }

  private hitJoint(hit: Hit): HitResult {
    if (!this.fighting()) return 'none';
    this.w.fx.popText(this.joint.x, this.joint.y - 20, 'JOINT!', 0xff8a9a);
    return this.hurt(hit, hit.damage * B.siphon.clamp.jointMultiplier);
  }

  private hitHeart(hit: Hit, part: Part): HitResult {
    if (!this.fighting()) return 'none';
    const h = this.hearts.find((e) => e.part === part);
    if (!h) return 'none';
    if (h.state !== 'open') {
      this.armourPop(h.x, this.floorY - 40);
      this.w.tip('nightfall-hearts', 'THE HEARTS ARE ARMORED. HIT THEM AFTER THEY VENT', 5000);
      return this.hurt(hit, hit.damage * B.armour);
    }
    this.w.fx.popText(h.x, this.floorY - 44, 'HEART!', 0xffc070);
    return this.hurt(hit, hit.damage * B.fall.heartMultiplier);
  }

  private hitChest(hit: Hit): HitResult {
    if (!this.fighting()) return 'none';
    if (this.chestOpen <= 0) {
      this.armourPop(this.chest.x, this.chest.y - 46);
      return this.hurt(hit, hit.damage * B.armour);
    }
    this.w.fx.popText(this.chest.x, this.chest.y - 46, 'CORE!', 0xffe2a0, 1.2);
    return this.hurt(hit, hit.damage * B.zenith.chestMultiplier);
  }

  private hitTether(hit: Hit): HitResult {
    if (this.state !== 'act' || this.move !== 'siphon') return 'none';
    this.mashes++;
    this.w.fx.burst('spark', hit.x, hit.y, 4);
    playSfx(FLEET_SFX.impact, 0.5, 1 + this.mashes * 0.05);
    if (this.mashes >= B.zenith.siphon.mashes) this.tearFree();
    return 'hit';
  }

  private fighting(): boolean {
    return this.alive && this.state !== 'intro' && this.state !== 'transition';
  }

  private hurt(hit: { x: number; y: number }, dmg: number): HitResult {
    if (dmg <= 0) return 'hit';
    this.lastDamage = dmg;
    // A stage is never skipped past: the next one starts at its own line.
    this.hp = Math.max(stageFloor(this.stage), this.hp - dmg);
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
    const want = Math.min(stageFor(this.hp / this.maxHp), this.stage + 1) as NightfallStage;
    if (want > this.stage && this.alive && this.state !== 'transition') this.beginStage(want);
    return false;
  }

  /** Shutters the lenses have opened this fight. */
  private shutters(): number {
    return Math.max(0, Math.min(3, fleetEnv.lensesBroken - this.lensBase));
  }

  // ------------------------------------------------------------ Stages

  private beginStage(stage: NightfallStage): void {
    this.stage = stage;
    this.w.reachStage?.(stage);
    if (stage === 1) this.w.onPhase2();
    this.banner();
    this.w.cancelThreat();
    this.set('transition');
    this.stopAttacks();
    fleetEnv.boss!.stage = stage;
    this.w.fx.shake(FX.shakeHeavy, 700);
    playSfx(FLEET_SFX.impact, 1, 0.4);
    this.zoomTo(stage, true);
    this.w.dialogue?.(stage === 1 ? NF_FALL : NF_ZENITH, () => undefined);
    this.scene.time.delayedCall(B.transitionMs, () => this.enterStage(stage));
  }

  private enterStage(stage: NightfallStage): void {
    if (!this.alive) return;
    fleetEnv.boss!.stage = stage;
    this.count = 0;
    const S = B.siphon;
    if (stage === 0) {
      this.lensBase = fleetEnv.lensesBroken;
      for (const L of S.lenses) this.w.spawnAdd('lens', this.midX + L.dx, this.floorY - L.y);
      this.addsAt = this.w.now + S.addsEvery / 2;
    } else this.addsAt = this.w.now + (stage === 1 ? B.fall.addsEvery : B.zenith.addsEvery) / 2;
    this.coreImg.setVisible(stage === 0);
    for (const h of this.hearts) {
      h.img.setVisible(stage === 1);
      h.state = 'shut';
    }
    this.chestImg.setVisible(stage === 2);
    this.cannonImg.setVisible(stage === 2);
    this.toIdle(800);
  }

  // ------------------------------------------------------------ Frame

  update(dtMs: number): void {
    this.stateT += dtMs;
    this.flashLeft = Math.max(0, this.flashLeft - dtMs);
    this.chestOpen = Math.max(0, this.chestOpen - dtMs);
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
      case 'recover':
        this.updateRecover();
        break;
      case 'dying':
        if (chance(0.25)) this.w.fx.explosion(this.left + Math.random() * (this.right - this.left), this.floorY - Math.random() * 200, 'medium');
        if (this.stateT >= B.dyingMs) {
          this.set('dead');
          this.w.onDefeated(this.midX, this.floorY - 80);
        }
        break;
    }
    if (this.stage === 1 && this.fighting()) this.updateHearts(dtMs);
    this.updateWaves(dtMs);
    if (this.fighting()) this.updateAdds();
    this.syncParts();
    this.render();
  }

  private updateIdle(_dtMs: number): void {
    if (this.stateT < this.restMs || this.w.player.dead) return;
    this.move = moveAt(this.stage, this.count++);
    // A heart already open or venting: the next vent goes to another, or it swats instead.
    if (this.move === 'vent' && !this.hearts.some((h) => h.state === 'shut')) this.move = 'swat';
    this.set('tell');
    const p = this.w.player;
    const S = B.siphon;
    const F = B.fall;
    const Z = B.zenith;
    let tellMs = 0;
    switch (this.move) {
      case 'clamp':
        this.targetX = Math.max(this.left + 40, Math.min(this.right - 40, p.x));
        tellMs = S.clamp.tellMs;
        playSfx(FLEET_SFX.charge, 0.7, 0.6);
        break;
      case 'sweep':
      case 'swat': {
        this.beamDir = p.x < this.midX ? -1 : 1;
        this.beamX = this.beamDir > 0 ? this.left : this.right;
        this.beamStop = Number.NaN;
        tellMs = this.move === 'sweep' ? S.sweep.tellMs : F.swat.tellMs;
        const b = fleetEnv.brace;
        b.x = this.beamX;
        b.at = this.w.now;
        b.holdMs = tellMs + (this.move === 'sweep' ? S.sweep.ms : F.swat.ms);
        playSfx(FLEET_SFX.drink, 0.7, 1.2);
        break;
      }
      case 'vent': {
        // The shut heart nearest Ben.
        let best = -1;
        for (let i = 0; i < this.hearts.length; i++) {
          if (this.hearts[i].state !== 'shut') continue;
          if (best < 0 || Math.abs(this.hearts[i].x - p.x) < Math.abs(this.hearts[best].x - p.x)) best = i;
        }
        this.heartPick = Math.max(0, best);
        this.hearts[this.heartPick].state = 'tell';
        this.hearts[this.heartPick].t = 0;
        tellMs = F.vent.tellMs;
        playSfx(FLEET_SFX.vent, 0.6, 0.7);
        break;
      }
      case 'cannon':
        tellMs = Z.cannon.tellMs;
        playSfx(FLEET_SFX.charge, 0.9, 0.5);
        break;
      case 'stomp':
        this.targetX = Math.max(this.left + 60, Math.min(this.right - Z.chest.dx - 60, p.x));
        tellMs = Z.stomp.tellMs;
        playSfx(FLEET_SFX.whistle, 0.6, 0.5);
        break;
      case 'siphon':
        tellMs = Z.siphon.tellMs;
        playSfx(FLEET_SFX.drink, 0.9, 0.8);
        break;
    }
    if (tellMs > 0) this.w.threat(this.w.now + tellMs);
  }

  private tellMs(): number {
    const S = B.siphon;
    const F = B.fall;
    const Z = B.zenith;
    switch (this.move) {
      case 'clamp':
        return S.clamp.tellMs;
      case 'sweep':
        return S.sweep.tellMs;
      case 'swat':
        return F.swat.tellMs;
      case 'vent':
        return F.vent.tellMs;
      case 'cannon':
        return Z.cannon.tellMs;
      case 'stomp':
        return Z.stomp.tellMs;
      case 'siphon':
        return Z.siphon.tellMs;
    }
  }

  private updateTell(): void {
    const t = this.w.telegraph;
    const tellMs = this.tellMs();
    const k = Math.min(1, this.stateT / tellMs);
    const floor = this.floorY;
    const S = B.siphon;
    const Z = B.zenith;
    switch (this.move) {
      case 'clamp':
        t.zone(this.targetX - S.clamp.zoneW / 2, floor - 120, S.clamp.zoneW, 120, TELL.fleet, k, this.w.now * 0.01, 0);
        break;
      case 'sweep':
      case 'swat': {
        const h = this.move === 'sweep' ? S.sweep : B.fall.swat;
        const y = floor - h.lift - h.height / 2;
        t.line(this.left, y, this.right, y, TELL.fleet, 0.3 + k * 0.6, 2);
        break;
      }
      case 'cannon': {
        const y = floor - Z.cannon.y;
        t.zone(this.left, y - Z.cannon.height / 2, this.right - this.left, Z.cannon.height, TELL.fleet, k, this.w.now * 0.01, -1);
        break;
      }
      case 'stomp':
        t.zone(this.targetX - Z.stomp.zoneW / 2, floor - 160, Z.stomp.zoneW, 160, TELL.fleet, k, this.w.now * 0.01, 0);
        t.line(this.left, floor - 6, this.right, floor - 6, TELL.fleet, 0.2 + k * 0.4, 1);
        break;
      case 'siphon': {
        const p = this.w.player;
        t.target(p.x, p.centerY, 30 - k * 12, TELL.fleet, 0.4 + k * 0.6);
        break;
      }
      case 'vent':
        break;
    }
    if (this.stateT < tellMs) return;
    this.set('act');
    this.startAct();
  }

  private startAct(): void {
    const S = B.siphon;
    const Z = B.zenith;
    switch (this.move) {
      case 'clamp':
        this.armImg.setVisible(true);
        break;
      case 'sweep':
      case 'swat': {
        const h = this.move === 'sweep' ? S.sweep : B.fall.swat;
        this.beam.h = h.height;
        this.beam.damage = h.damage;
        this.beam.harmful = true;
        this.beamImg.setVisible(true).setSize(26, h.height).setFillStyle(this.move === 'sweep' ? 0xff8a9a : 0x3a3658, this.move === 'sweep' ? 0.9 : 1);
        this.beamImg.setBlendMode(this.move === 'sweep' ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
        playSfx(FLEET_SFX.vent, 0.9, this.move === 'sweep' ? 1.3 : 0.6);
        break;
      }
      case 'cannon':
        this.beam.h = Z.cannon.height;
        this.beam.w = this.right - this.left;
        this.beam.damage = Z.cannon.damage;
        this.beam.harmful = true;
        this.beamImg.setVisible(true).setSize(this.right - this.left, Z.cannon.height).setFillStyle(0xff8a9a, 0.9).setBlendMode(Phaser.BlendModes.ADD);
        this.w.fx.shake(FX.shakeMedium, 300);
        playSfx(FLEET_SFX.shot, 1, 0.4);
        break;
      case 'stomp':
        this.slam.w = Z.stomp.zoneW;
        this.slam.damage = Z.stomp.damage;
        this.slam.harmful = true;
        this.w.fx.shake(FX.shakeHeavy, 360);
        this.w.fx.crack(this.targetX, this.floorY, 40);
        this.w.fx.burst('debris', this.targetX, this.floorY - 6, 16);
        playSfx(FLEET_SFX.bash, 1, 0.4);
        this.wavesOn = true;
        this.waveX = 0;
        break;
      case 'siphon':
        this.mashes = 0;
        fleetEnv.boss!.pull = Z.siphon.pull;
        fleetEnv.boss!.pullX = this.chest.x;
        this.tether.on = true;
        this.w.tip('nightfall-tether', 'HIT THE TETHER TO TEAR FREE', 4000);
        break;
      case 'vent':
        break;
    }
  }

  private updateAct(dtMs: number): void {
    const S = B.siphon;
    const Z = B.zenith;
    switch (this.move) {
      case 'clamp': {
        const k = Math.min(1, this.stateT / S.clamp.slamMs);
        if (k < 1) return;
        this.slam.w = S.clamp.zoneW;
        this.slam.damage = S.clamp.damage;
        this.slam.harmful = true;
        this.w.fx.shake(FX.shakeMedium, 260);
        this.w.fx.burst('debris', this.targetX, this.floorY - 4, 10);
        this.w.fx.crack(this.targetX, this.floorY, 26);
        playSfx(FLEET_SFX.bash, 1, 0.6);
        this.set('recover');
        return;
      }
      case 'sweep':
      case 'swat': {
        const ms = this.move === 'sweep' ? S.sweep.ms : B.fall.swat.ms;
        const k = Math.min(1, this.stateT / ms);
        const from = this.beamDir > 0 ? this.left : this.right;
        const to = this.beamDir > 0 ? this.right : this.left;
        let x = from + (to - from) * k;
        // IRONCROWN's planted shield stops it.
        const sh = fleetEnv.shield;
        if (sh && this.move === 'sweep') {
          const edge = this.beamDir > 0 ? sh.x : sh.x + sh.w;
          if ((x - edge) * this.beamDir >= 0 && (from - edge) * this.beamDir < 0) {
            x = edge;
            if (Number.isNaN(this.beamStop)) {
              this.beamStop = edge;
              this.w.fx.popText(edge, this.floorY - 60, 'BLOCKED!', 0x5ff0e0);
            }
            if (chance(0.5)) this.w.fx.burst('spark', edge, this.floorY - S.sweep.lift - 6, 2);
          }
        }
        this.beamX = x;
        if (this.move === 'sweep') this.w.lighting.add(x, this.floorY - 12, 40, RED, 1);
        if (k >= 1) this.toIdle(this.rest());
        return;
      }
      case 'cannon':
        this.beamX = (this.left + this.right) / 2;
        this.w.lighting.add(this.w.player.x, this.floorY - Z.cannon.y, 60, RED, 1);
        if (this.stateT >= Z.cannon.ms) {
          this.beam.w = 26;
          this.toIdle(this.rest());
        }
        return;
      case 'stomp':
        if (this.stateT > 160) this.slam.harmful = false;
        if (this.stateT >= 700) this.toIdle(this.rest());
        return;
      case 'siphon': {
        const p = this.w.player;
        const G = Z.siphon.grab;
        // On the chest's side of him (the red line shows which way to face), always within a punch; once he stands
        // on the chest itself, in front of him (the side would flip with every step).
        const dx = this.chest.x - p.x;
        const side = Math.abs(dx) < G.ahead ? (p.facing ?? 1) : dx < 0 ? -1 : 1;
        this.tether.x = p.x + side * G.ahead;
        this.tether.y = p.y - G.atY;
        this.tether.harmful = Math.floor(this.stateT / Z.siphon.everyMs) !== Math.floor((this.stateT - dtMs) / Z.siphon.everyMs);
        if (this.stateT >= Z.siphon.holdMs) this.toIdle(this.rest());
        return;
      }
      case 'vent': {
        const h = this.hearts[this.heartPick];
        if (h.state === 'shut') this.toIdle(this.rest());
        else if (this.stateT >= B.fall.vent.ms) this.toIdle(this.rest());
        return;
      }
    }
  }

  private updateRecover(): void {
    const C = B.siphon.clamp;
    if (this.stateT > 140) this.slam.harmful = false;
    if (this.stateT < pace.punish(C.plantedMs)) return;
    this.armImg.setVisible(false);
    this.toIdle(this.rest());
  }

  /** The siphon tether torn: the chest bares its core. */
  private tearFree(): void {
    const Z = B.zenith;
    this.tether.on = false;
    this.tether.harmful = false;
    fleetEnv.boss!.pull = 0;
    this.chestOpen = pace.punish(Z.openMs);
    this.w.fx.popText(this.chest.x, this.chest.y - 60, 'TORN FREE!', 0xffe2a0, 1.2);
    this.w.fx.ring(this.chest.x, this.chest.y, 0xffe2a0, 90, 420);
    playSfx(FLEET_SFX.impact, 1, 0.7);
    this.toIdle(this.rest());
  }

  private updateHearts(dtMs: number): void {
    const F = B.fall;
    for (const h of this.hearts) {
      h.t += dtMs;
      if (h.state === 'tell') {
        const k = Math.min(1, h.t / F.vent.tellMs);
        this.w.telegraph.zone(h.x - F.vent.width / 2, this.floorY - F.vent.height, F.vent.width, F.vent.height, TELL.fleet, k, this.w.now * 0.01, -1);
        if (h.t >= F.vent.tellMs) {
          h.state = 'vent';
          h.t = 0;
          h.jet.harmful = true;
          this.w.fx.shake(FX.shakeLight, 200);
          playSfx(FLEET_SFX.vent, 1, 0.5);
        }
      } else if (h.state === 'vent') {
        this.w.fx.stream('fire', h.x, this.floorY - 20, 2);
        this.w.lighting.add(h.x, this.floorY - 60, 60, 0xff8a3a, 1);
        if (h.t >= F.vent.ms) {
          h.state = 'open';
          h.t = 0;
          h.jet.harmful = false;
        }
      } else if (h.state === 'open') {
        this.w.lighting.add(h.x, this.floorY - 16, 40, 0xffc070, 0.9);
        if (h.t >= pace.punish(F.vent.openMs)) {
          h.state = 'shut';
          h.t = 0;
        }
      }
    }
  }

  private updateWaves(dtMs: number): void {
    if (!this.wavesOn) {
      this.waveL.harmful = this.waveR.harmful = false;
      return;
    }
    this.waveX += (B.zenith.stomp.waveSpeed * dtMs) / 1000;
    const lx = this.targetX - this.waveX;
    const rx = this.targetX + this.waveX;
    this.waveL.harmful = lx > this.left;
    this.waveR.harmful = rx < this.right;
    if (!this.waveL.harmful && !this.waveR.harmful) this.wavesOn = false;
    if (this.waveL.harmful) this.w.fx.trail('dust', lx, this.floorY - 4);
    if (this.waveR.harmful) this.w.fx.trail('dust', rx, this.floorY - 4);
  }

  private updateAdds(): void {
    if (this.w.now < this.addsAt) return;
    const every = this.stage === 0 ? B.siphon.addsEvery : this.stage === 1 ? B.fall.addsEvery : B.zenith.addsEvery;
    const max = this.stage === 0 ? B.siphon.maxAdds + (3 - this.shutters()) : this.stage === 1 ? B.fall.maxAdds : B.zenith.maxAdds;
    this.addsAt = this.w.now + every;
    if (this.w.aliveAdds() >= max) return;
    const x = Math.random() < 0.5 ? this.left + 40 : this.right - 40;
    if (this.stage === 0) this.w.spawnAdd('trooper', x, this.floorY - 18);
    else this.w.spawnAdd('seeker', x, this.floorY - 120);
  }

  private stopAttacks(): void {
    this.slam.harmful = false;
    this.beam.harmful = false;
    this.beam.w = 26;
    this.beamImg.setVisible(false);
    this.tether.on = false;
    this.tether.harmful = false;
    if (fleetEnv.boss) fleetEnv.boss.pull = 0;
    if (this.state !== 'recover') this.armImg.setVisible(false);
  }

  private die(): void {
    this.set('dying');
    this.w.cancelThreat();
    this.stopAttacks();
    this.wavesOn = false;
    if (fleetEnv.boss) fleetEnv.boss.dying = true;
    this.chestOpen = B.dyingMs;
    this.w.fx.shake(FX.shakeHeavy, 900);
    this.w.fx.explosion(this.chest.x, this.chest.y, 'big');
    playSfx(FLEET_SFX.impact, 1, 0.3);
  }

  private syncParts(): void {
    const on = this.fighting();
    const S = B.siphon;
    const Z = B.zenith;
    this.core.on = on && this.stage === 0;
    this.core.harmful = false;
    this.core.x = this.midX;
    this.core.y = this.floorY - S.coreY;
    const planted = this.state === 'recover' && this.move === 'clamp';
    this.joint.on = on && planted;
    this.joint.x = this.targetX;
    this.joint.y = this.floorY - 40;
    this.slam.x = this.move === 'stomp' ? this.targetX : this.targetX;
    this.slam.y = this.floorY - 20;
    const swat = this.move === 'swat' ? B.fall.swat : S.sweep;
    this.beam.x = this.move === 'cannon' ? (this.left + this.right) / 2 : this.beamX;
    this.beam.y = this.move === 'cannon' ? this.floorY - Z.cannon.y : this.floorY - swat.lift - swat.height / 2;
    for (const h of this.hearts) {
      h.part.on = on && this.stage === 1;
      h.part.x = h.x;
      h.part.y = this.floorY - B.fall.heartBox.h / 2;
      h.jet.x = h.x;
      h.jet.y = this.floorY - B.fall.vent.height / 2;
      if (this.stage !== 1) h.jet.harmful = false;
    }
    this.chest.on = on && this.stage === 2;
    this.chest.x = this.right - Z.chest.dx;
    this.chest.y = this.floorY - Z.chest.y;
    this.waveL.x = this.targetX - this.waveX;
    this.waveR.x = this.targetX + this.waveX;
    this.waveL.y = this.waveR.y = this.floorY - Z.stomp.waveH / 2;
  }

  private render(): void {
    const S = B.siphon;
    const flash = this.flashLeft > 0;
    if (this.stage === 0) {
      if (fleetEnv.boss) fleetEnv.boss.shutters = this.shutters();
      this.coreImg.setFrame(this.shutters()).setPosition(this.midX, this.floorY - S.coreY + Math.sin(this.w.now * 0.002) * 3);
      this.coreImg.setTint(flash ? 0xffffff : 0xffffff).setTintMode(flash ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
      if (this.alive) this.w.lighting.add(this.midX, this.floorY - S.coreY, 40 + this.shutters() * 14, RED, 0.9);
      // The clamp arm: hanging over the target during the tell, slammed down after.
      if (this.move === 'clamp' && (this.state === 'act' || this.state === 'recover' || this.state === 'tell')) {
        const down = this.state === 'recover' ? 1 : this.state === 'act' ? Math.min(1, this.stateT / S.clamp.slamMs) : 0;
        const top = this.floorY - 240 + down * 120;
        this.armImg.setVisible(true).setPosition(this.targetX, top);
      }
    }
    if (this.beam.harmful) {
      this.beamImg.setPosition(this.beam.x, this.beam.y);
    }
    for (const h of this.hearts) if (h.img.visible) h.img.setFrame(h.state === 'open' || h.state === 'vent' ? 1 : 0);
    if (this.stage === 2) {
      this.chestImg.setFrame(this.chestOpen > 0 ? 1 : 0).setPosition(this.right - B.zenith.chest.dx, this.floorY - B.zenith.chest.y + Math.sin(this.w.now * 0.0015) * 4);
      this.chestImg.setTint(flash ? 0xffffff : 0xffffff).setTintMode(flash ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
      this.w.lighting.add(this.chestImg.x, this.chestImg.y, this.chestOpen > 0 ? 90 : 50, this.chestOpen > 0 ? 0xffe2a0 : RED, 1);
    }
    // The siphon's tether: a wavering red line from the chest to Ben (moves every frame while it holds him).
    const g = this.tetherG;
    g.clear();
    if (this.tether.on) {
      const p = this.w.player;
      g.lineStyle(4, RED, 0.85).lineBetween(this.chest.x, this.chest.y, p.x, p.centerY);
      g.lineStyle(1.5, 0xffffff, 0.8).lineBetween(this.chest.x, this.chest.y, p.x, p.centerY);
      g.fillStyle(0xffffff, 0.9).fillCircle(this.tether.x, this.tether.y, 5);
    }
  }

  destroy(): void {
    this.coreImg.destroy();
    this.armImg.destroy();
    this.beamImg.destroy();
    this.chestImg.destroy();
    this.cannonImg.destroy();
    this.tetherG.destroy();
    for (const h of this.hearts) h.img.destroy();
    fleetEnv.boss = null;
    fleetEnv.brace.at = -1;
  }
}
