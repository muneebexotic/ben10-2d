import Phaser from 'phaser';
import { CH7_HD } from '../../../config/chapter7';
import { IRONCROWN as I, type IroncrownMove } from '../../../config/ironcrown';
import { CHAPTER_10 } from '../../../levels/chapter10';
import { DEPTH, FX, TILE } from '../../../config/constants';
import { PALETTE } from '../../../config/palette';
import { TELL } from '../../../config/tells';
import { castRig } from '../../../scenes/preload/cartoon/cast';
import { rigTextureKey } from '../../../scenes/preload/cartoon/rig';
import { ironcrownLook } from '../../../scenes/preload/cartoon/characters/keep/ironcrown';
import { CHANNEL_FRAME, KEEP_ART } from '../../../scenes/preload/cartoon/keep/keepArt';
import { cameraZoom } from '../../../systems/CameraZoom';
import { pace } from '../../../systems/Difficulty';
import { EventBus } from '../../../systems/EventBus';
import { RigActor } from '../../../systems/hd/RigActor';
import { playSfx } from '../../../systems/audio/Sfx';
import { KEEP_SFX } from '../../enemies/keep/sfx';
import type { Damageable, Hazard, Hit, HitResult, Liftable, Rect } from '../../types';
import type { ArenaBoss } from '../ArenaBoss';
import type { BossWorld } from '../HunterDrone';
import { IRONCROWN_AGAIN, IRONCROWN_DISARMED, IRONCROWN_FORGE, IRONCROWN_INTRO, IRONCROWN_STARFALL } from './lines';
import { channelOrder, moveAt, resolveHit, stageFor, stageStartHp, type IroncrownStage } from './rules';

type State = 'intro' | 'idle' | 'tell' | 'act' | 'recover' | 'stagger' | 'fetch' | 'pickup' | 'open' | 'transition' | 'dying' | 'dead';
const STAGE_NAMES = ['THE CHALLENGE', 'THE FORGE', 'STARFALL'] as const;
const TEAL = 0x4ae8d8;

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

interface Channel {
  x0: number;
  img: Phaser.GameObjects.Image;
  part: Part;
  state: 'cold' | 'glow' | 'burn';
  t: number;
}

/**
 * IRONCROWN in the Starforge (Chapter 10's boss, an original villain): the
 * Grand Marshal of the Iron Vigil. One bar, three stages, each a hidden
 * checkpoint.
 *
 * 1. THE CHALLENGE: a duel. His kite shield blocks every hit from the front
 *    (CLANG!) unless it's heavy (GUARD BREAK: he reels, open) or Bramble's
 *    snag tears it away (DISARMED!: it lands across the arena and he walks to
 *    fetch it). Hits from behind always land. STARCLEAVER THRUST (a lunge on a
 *    red lane), OVERHEAD (a leap onto a red zone, shockwaves either way),
 *    SHIELD CHARGE (across the arena: into the wall he's dazed).
 * 2. THE FORGE: the blade into the forge; its floor channels flare one after
 *    another (a red glow, then fire), sentinels march in, and his blade throws
 *    star arcs along the floor. The chains overhead are grapple rings.
 * 3. STARFALL: he takes the core into his armour. No shield, bigger, faster:
 *    STARFALL (a huge leap onto a red reticle; his core is open after it),
 *    the Starcleaver thrown out and back like a boomerang, the thrust.
 */
export class IroncrownBoss implements ArenaBoss {
  readonly name = I.name;
  readonly subtitle = I.subtitle;
  readonly maxHp = I.maxHp;
  readonly phase2Title = STAGE_NAMES[1];
  readonly defeatTitle = 'THE VIGIL KNEELS!';
  readonly endingInArena = true;
  readonly countsAsEnemy = true;
  readonly extraTargets: readonly Damageable[];
  readonly extraHazards: readonly Hazard[];
  readonly liftables: readonly Liftable[] = [];
  readonly damage = 0;
  readonly active = false;
  hp: number = I.maxHp;
  lastDamage = 0;
  private stage: IroncrownStage = 0;
  private state: State = 'intro';
  private stateT = 0;
  private restMs = 0;
  private move: IroncrownMove = 'thrust';
  private count = 0;
  private x: number;
  private y: number;
  private facing: 1 | -1 = -1;
  private clip = 'idle';
  private flashLeft = 0;
  private blockPopAt = 0;
  private readonly actor: RigActor;
  private readonly body: Part;
  private readonly blade: Part;
  private readonly slamPart: Part;
  private readonly thrown: Part;
  private readonly left: number;
  private readonly right: number;
  private readonly floorY: number;
  private readonly midX: number;
  // A move's aim.
  private dir: 1 | -1 = 1;
  private fromX = 0;
  private toX = 0;
  // The shield: held, lying on the floor (torn away), or gone (fused).
  private shield: 'held' | 'floor' | 'gone' = 'held';
  private readonly shieldImg: Phaser.GameObjects.Image;
  private shieldX = 0;
  // The thrown Starcleaver.
  private readonly cleaver: Phaser.GameObjects.Image;
  private bladeOut = false;
  private bladeX = 0;
  private bladeV = 0;
  // The forge.
  private readonly channels: Channel[] = [];
  private channelAt = 0;
  private sentinelAt = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly w: BossWorld,
    x: number,
  ) {
    this.left = w.arena.left;
    this.right = w.arena.right;
    this.floorY = w.arena.floorY;
    this.midX = (this.left + this.right) / 2;
    this.x = Math.min(this.right - 40, x + 60);
    this.y = this.floorY;
    ironcrownLook.fused = false;
    const plan = CHAPTER_10.story!.keep!.forge;
    this.actor = new RigActor(scene, castRig('ironcrown'), rigTextureKey('ironcrown'));
    this.actor.container.setDepth(DEPTH.boss).setScale(I.scale);
    this.body = new Part(I.body.width, I.body.height, I.contactDamage, (h) => this.hitBody(h));
    this.blade = new Part(60, I.thrust.height, I.thrust.damage, null);
    this.slamPart = new Part(I.overhead.radius * 2, 40, I.overhead.damage, null);
    this.thrown = new Part(36, I.starfall.blade.height, I.starfall.blade.damage, null);
    this.shieldImg = scene.add.image(0, 0, KEEP_ART.kite).setDepth(DEPTH.boss + 1);
    this.cleaver = scene.add.image(0, 0, KEEP_ART.cleaver).setDepth(DEPTH.boss + 2).setVisible(false).setScale(1.4);
    // The forge in the middle of the arena, its channels in the floor either side.
    scene.add.image(plan.forgeX * TILE + TILE / 2, this.floorY, KEEP_ART.forge).setOrigin(0.5, 91 / 92).setDepth(DEPTH.decorBack + 2).setScale(1.25);
    for (const cx of plan.channels) {
      const img = scene.add.image(cx * TILE, this.floorY - 2, KEEP_ART.channel, CHANNEL_FRAME.cold).setOrigin(0, 0).setDepth(DEPTH.terrain + 1);
      const part = new Part(3 * TILE, 44, I.forge.channelDamage, null);
      part.x = cx * TILE + 1.5 * TILE;
      part.y = this.floorY - 22;
      this.channels.push({ x0: cx * TILE, img, part, state: 'cold', t: 0 });
    }
    this.extraTargets = [this.body];
    this.extraHazards = [this.body, this.blade, this.slamPart, this.thrown, ...this.channels.map((c) => c.part)];
    EventBus.on('story:cue', (e) => this.onCue(e.cue), scene);
    // The Starforge is wider than a screen at the chapter's zoom: the camera pulls back for the fight.
    cameraZoom.base = CH7_HD.arenaZoom;
    scene.tweens.add({ targets: scene.cameras.main, zoom: CH7_HD.arenaZoom, duration: 700, ease: 'Sine.InOut' });
    if (w.resumeStage) this.resume(w.resumeStage as IroncrownStage);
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
      this.toIdle(600);
    };
    if (this.w.dialogue && this.w.introSeen === false) {
      this.w.holdPlayer?.(true);
      this.w.dialogue(IRONCROWN_INTRO, go);
    } else {
      this.w.dialogue?.(IRONCROWN_AGAIN, () => undefined);
      this.scene.time.delayedCall(I.introMs, go);
    }
  }

  private resume(stage: IroncrownStage): void {
    this.stage = stage;
    this.hp = stageStartHp(stage);
    this.banner();
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    this.enterStage(stage);
  }

  private banner(): void {
    EventBus.emit('hud:banner', { title: STAGE_NAMES[this.stage], color: PALETTE.vigil, durationMs: 1400, style: 'boss' });
  }

  private set(s: State): void {
    this.state = s;
    this.stateT = 0;
  }

  private toIdle(restMs: number): void {
    this.set('idle');
    this.restMs = pace.rest(restMs);
    this.blade.harmful = false;
    this.slamPart.harmful = false;
  }

  // ------------------------------------------------------------ Hits

  private hitBody(hit: Hit): HitResult {
    if (this.state === 'intro' || this.state === 'transition' || !this.alive) return 'none';
    const front = (hit.x - this.x) * this.facing >= 0;
    const heavy = hit.heavy === true || hit.kind === 'smash' || hit.roll === true;
    const r = resolveHit({ shielded: this.shield === 'held', front, heavy, snag: hit.snag === true, staggered: this.state === 'stagger', coreOpen: this.state === 'open' });
    if (r.disarm) this.disarm();
    else if (r.guardBreak) {
      this.w.fx.popText(this.x, this.y - 90, 'GUARD BREAK!', 0xffe08a);
      playSfx(KEEP_SFX.clang, 1, 0.6);
      this.w.fx.shake(FX.shakeLight, 160);
      this.stagger(I.guardBreakMs);
    } else if (r.multiplier === 0) {
      if (this.w.now >= this.blockPopAt) {
        this.blockPopAt = this.w.now + 450;
        this.w.fx.popText(this.x + this.facing * 20, this.y - 70, 'CLANG!', 0xc8d0e8);
        this.w.tip('ironcrown-shield', 'HIS SHIELD STOPS IT. GET BEHIND HIM, HIT HARD, OR (BRAMBLE) SNAG IT AWAY', 5000);
      }
      playSfx(KEEP_SFX.clang, 0.7, 0.9 + Math.random() * 0.2);
      this.w.fx.burst('spark', this.x + this.facing * 18, hit.y, 4);
      return 'hit';
    }
    if (r.multiplier >= I.multiplier.core) this.w.fx.popText(this.x, this.y - 96, 'THE CORE!', TEAL);
    return this.hurt(hit, hit.damage * r.multiplier);
  }

  private hurt(hit: { x: number; y: number }, dmg: number): HitResult {
    if (dmg <= 0) return 'hit';
    this.lastDamage = dmg;
    this.hp = Math.max(0, this.hp - dmg);
    this.flashLeft = 80;
    this.w.fx.burst('spark', hit.x, hit.y, dmg >= 3 ? 8 : 4);
    playSfx('droneHit', 0.7, 0.7);
    return this.afterDamage() ? 'killed' : 'hit';
  }

  /** After his health dropped: the next stage (one at a time) or the end. True when he's beaten. */
  private afterDamage(): boolean {
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    if (this.hp <= 0) {
      this.die();
      return true;
    }
    const want = Math.min(stageFor(this.hp / this.maxHp), this.stage + 1) as IroncrownStage;
    if (want > this.stage && this.alive && this.state !== 'transition') this.beginStage(want);
    return false;
  }

  private stagger(ms: number): void {
    this.w.cancelThreat();
    this.blade.harmful = false;
    this.slamPart.harmful = false;
    this.set('stagger');
    this.restMs = ms;
  }

  /** Bramble's snag: the shield goes flying across the arena; he'll walk over and pick it up. */
  private disarm(): void {
    this.shield = 'floor';
    this.shieldX = Math.max(this.left + 20, Math.min(this.right - 20, this.x - this.facing * I.disarm.throwDist));
    this.shieldImg.setPosition(this.x, this.y - 50).setRotation(0);
    this.scene.tweens.add({ targets: this.shieldImg, x: this.shieldX, y: this.floorY - 6, rotation: this.facing * 2.6, duration: 500, ease: 'Quad.easeOut' });
    this.w.fx.popText(this.x, this.y - 96, 'DISARMED!', 0x9aff6a);
    this.w.dialogue?.([{ who: 'ironcrown', text: IRONCROWN_DISARMED[Math.floor(Math.random() * IRONCROWN_DISARMED.length)], ms: 1400 }], () => undefined);
    playSfx(KEEP_SFX.clang, 1, 0.5);
    this.w.achievement?.('disarmed');
    this.stagger(700);
  }

  // ------------------------------------------------------------ Stages

  private beginStage(stage: IroncrownStage): void {
    this.stage = stage;
    this.w.reachStage?.(stage);
    if (stage === 1) this.w.onPhase2();
    this.banner();
    this.w.cancelThreat();
    this.blade.harmful = false;
    this.slamPart.harmful = false;
    this.set('transition');
    this.clip = stage === 1 ? 'plant' : 'fuse';
    this.w.dialogue?.(stage === 1 ? IRONCROWN_FORGE : IRONCROWN_STARFALL, () => undefined);
    this.scene.time.delayedCall(I.transitionMs, () => this.enterStage(stage));
  }

  private enterStage(stage: IroncrownStage): void {
    if (!this.alive) return;
    if (stage >= 1) {
      this.channelAt = this.w.now + 1500;
      this.sentinelAt = this.w.now + 2500;
    }
    if (stage === 2) {
      // The core is his: no shield, bigger, faster.
      ironcrownLook.fused = true;
      if (this.shield !== 'gone') this.scene.tweens.add({ targets: this.shieldImg, alpha: 0, duration: 500 });
      this.shield = 'gone';
      this.w.fx.burst('spark', this.x, this.y - 60, 20);
      this.w.fx.ring(this.x, this.y - 60, TEAL, 90, 600);
      this.w.fx.shake(FX.shakeMedium, 400);
      playSfx(KEEP_SFX.flare, 1, 0.7);
    }
    this.count = 0;
    this.toIdle(600);
  }

  // ------------------------------------------------------------ Frame

  update(dtMs: number): void {
    this.stateT += dtMs;
    this.flashLeft = Math.max(0, this.flashLeft - dtMs);
    const p = this.w.player;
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
        this.clip = this.stage === 2 ? 'idle' : 'block';
        if (this.stateT >= this.restMs) this.toIdle(this.rest());
        break;
      case 'stagger':
        this.clip = 'stagger';
        if (this.stateT >= this.restMs) this.afterStagger();
        break;
      case 'open':
        // His core open after a STARFALL: he's winded.
        this.clip = 'stagger';
        this.w.lighting.add(this.x, this.y - 52 * this.scale, 30 + Math.sin(this.stateT * 0.02) * 6, TEAL, 1);
        if (this.stateT >= pace.punish(I.starfall.openMs)) this.toIdle(this.rest());
        break;
      case 'fetch':
        this.updateFetch(dtMs);
        break;
      case 'pickup':
        this.clip = 'pickup';
        if (this.stateT >= I.disarm.pickupMs) {
          this.shield = 'held';
          this.shieldImg.setRotation(0);
          this.toIdle(500);
        }
        break;
      case 'dying':
        this.updateDying();
        break;
    }
    if (this.stage >= 1 && this.alive && this.state !== 'transition') this.updateForge(dtMs);
    this.updateThrown(dtMs);
    this.syncBody();
    this.render(dtMs);
    void p;
  }

  private get scale(): number {
    return ironcrownLook.fused ? I.fusedScale : I.scale;
  }

  private rest(): number {
    return I.restMs[0] + Math.random() * (I.restMs[1] - I.restMs[0]);
  }

  private updateIdle(dtMs: number): void {
    const p = this.w.player;
    // A disarmed knight goes for his shield first.
    if (this.shield === 'floor') {
      this.set('fetch');
      return;
    }
    this.facing = p.x >= this.x ? 1 : -1;
    const want = Math.max(this.left + I.wallGap, Math.min(this.right - I.wallGap, p.x - this.facing * I.keepOff));
    const speed = this.stage === 2 ? I.walkFused : I.walkSpeed;
    if (Math.abs(want - this.x) > 8) {
      this.x += Math.sign(want - this.x) * speed * (dtMs / 1000);
      this.clip = 'walk';
    } else this.clip = this.stage === 2 ? 'idle' : 'block';
    this.restMs -= dtMs;
    if (this.restMs > 0 || p.dead) return;
    this.move = moveAt(this.stage, this.count++);
    if (this.move === 'blade' && this.bladeOut) this.move = 'thrust';
    this.dir = this.facing;
    this.fromX = this.x;
    this.toX = Math.max(this.left + 30, Math.min(this.right - 30, p.x));
    this.set('tell');
    this.w.threat(this.w.now + this.tellMs());
    playSfx(KEEP_SFX.swish, 0.4, 0.5);
  }

  private tellMs(): number {
    switch (this.move) {
      case 'thrust':
        return I.thrust.tellMs;
      case 'overhead':
        return I.overhead.tellMs;
      case 'charge':
        return I.charge.tellMs;
      case 'arc':
        return I.forge.arc.tellMs;
      case 'starfall':
        return I.starfall.tellMs;
      case 'blade':
        return I.starfall.blade.tellMs;
    }
  }

  private updateTell(): void {
    const T = this.w.telegraph;
    const k = Math.min(1, this.stateT / this.tellMs());
    const s = 0.25 + k * 0.55;
    const f = this.dir;
    switch (this.move) {
      case 'thrust':
        this.clip = 'thrustTell';
        T.zone(f > 0 ? this.x : this.x - I.thrust.distance - 30, this.floorY - 30, I.thrust.distance + 30, 26, TELL.vigil, s, 0, f);
        break;
      case 'overhead':
        this.clip = 'thrustTell';
        T.zone(this.toX - I.overhead.radius, this.floorY - 18, I.overhead.radius * 2, 18, TELL.vigil, s);
        break;
      case 'charge':
        this.clip = 'chargeTell';
        T.zone(f > 0 ? this.x : this.left, this.floorY - 44, f > 0 ? this.right - this.x : this.x - this.left, 44, TELL.vigil, s, 0, f);
        break;
      case 'arc':
        this.clip = 'arcTell';
        T.zone(f > 0 ? this.x + 10 : this.left, this.floorY - 22, f > 0 ? this.right - this.x - 10 : this.x - 10 - this.left, 22, TELL.vigil, s * 0.8, 0, f);
        break;
      case 'starfall':
        this.clip = 'starfallTell';
        T.circle(this.toX, this.floorY - 4, I.starfall.radius * (1.4 - k * 0.4), TELL.vigil, s, true);
        break;
      case 'blade':
        this.clip = 'throwTell';
        T.zone(f > 0 ? this.x : this.x - I.starfall.blade.reach, this.y - 70, I.starfall.blade.reach, I.starfall.blade.height, TELL.vigil, s, 0, f);
        break;
    }
    if (this.stateT >= this.tellMs()) this.startAct();
  }

  private startAct(): void {
    this.set('act');
    switch (this.move) {
      case 'thrust':
        playSfx(KEEP_SFX.swish, 1, 0.8);
        break;
      case 'overhead':
      case 'starfall':
        playSfx(KEEP_SFX.swish, 1, 0.5);
        break;
      case 'charge':
        playSfx(KEEP_SFX.clank, 1, 0.6);
        break;
      case 'arc': {
        const A = I.forge.arc;
        this.w.projectiles.spawn('wave', 'enemy', this.x + this.dir * 24, this.floorY - 8, this.dir * A.speed, 0, A.damage, A.lifeMs, 8, { hugGround: true, tint: TEAL });
        playSfx(KEEP_SFX.flare, 0.8, 1.2);
        break;
      }
      case 'blade': {
        this.bladeOut = true;
        this.bladeX = this.x + this.dir * 20;
        this.bladeV = this.dir * I.starfall.blade.speed;
        this.fromX = this.x;
        this.cleaver.setVisible(true);
        playSfx(KEEP_SFX.swish, 1, 1.2);
        break;
      }
    }
  }

  private updateAct(dtMs: number): void {
    const dt = dtMs / 1000;
    const f = this.dir;
    switch (this.move) {
      case 'thrust': {
        this.clip = 'thrust';
        const T = I.thrust;
        this.x += f * T.speed * dt;
        this.blade.harmful = true;
        this.blade.w = 60;
        this.blade.x = this.x + f * 34;
        this.blade.y = this.floorY - 26;
        const done = Math.abs(this.x - this.fromX) >= T.distance || this.x <= this.left + 24 || this.x >= this.right - 24;
        if (done) this.recover(T.recoverMs);
        break;
      }
      case 'overhead':
      case 'starfall': {
        const big = this.move === 'starfall';
        const air = big ? I.starfall.airMs : I.overhead.airMs;
        const k = Math.min(1, this.stateT / air);
        this.clip = big ? 'starfall' : 'leap';
        this.x = this.fromX + (this.toX - this.fromX) * k;
        this.y = this.floorY - Math.sin(k * Math.PI) * (big ? 150 : 90);
        if (k >= 1) this.land(big);
        break;
      }
      case 'charge': {
        this.clip = 'charge';
        this.x += f * I.charge.speed * dt;
        this.blade.harmful = true;
        this.blade.w = 30;
        this.blade.x = this.x + f * 16;
        this.blade.y = this.floorY - 30;
        if (this.x <= this.left + 22 || this.x >= this.right - 22) {
          this.x = Math.max(this.left + 22, Math.min(this.right - 22, this.x));
          this.blade.harmful = false;
          this.w.fx.shake(FX.shakeMedium, 260);
          this.w.fx.burst('debris', this.x + f * 20, this.floorY - 30, 12);
          playSfx(KEEP_SFX.clang, 1, 0.4);
          this.w.fx.popText(this.x, this.y - 90, 'DAZED!', 0xffe08a);
          this.stagger(pace.punish(I.charge.dazedMs));
        }
        break;
      }
      case 'arc':
        this.clip = 'arc';
        if (this.stateT >= 340) this.recover(500);
        break;
      case 'blade':
        this.clip = 'throw';
        if (this.stateT >= 360) this.recover(300);
        break;
    }
  }

  private land(big: boolean): void {
    this.y = this.floorY;
    const R = big ? I.starfall.radius : I.overhead.radius;
    this.slamPart.harmful = true;
    this.slamPart.w = R * 2;
    this.slamPart.x = this.x;
    this.slamPart.y = this.floorY - 18;
    this.slamPart.damage = big ? I.starfall.damage : I.overhead.damage;
    this.scene.time.delayedCall(120, () => (this.slamPart.harmful = false));
    this.clip = 'slam';
    this.w.fx.shake(big ? FX.shakeHeavy : FX.shakeMedium, big ? 420 : 260);
    this.w.fx.burst('debris', this.x, this.floorY, big ? 20 : 12);
    this.w.fx.ring(this.x, this.floorY - 6, big ? TEAL : 0xffe08a, R, 360);
    this.w.fx.crack(this.x, this.floorY, big ? 1 : 0.6);
    playSfx(KEEP_SFX.boom, big ? 1 : 0.7, big ? 0.8 : 1.1);
    this.w.hazards.spawnShockwave(this.x, 1, big ? TEAL : undefined);
    this.w.hazards.spawnShockwave(this.x, -1, big ? TEAL : undefined);
    if (big) {
      this.set('open');
      this.w.tip('ironcrown-core', 'HIS CORE IS OPEN AFTER A STARFALL: HIT IT HARD', 4000);
    } else this.recover(I.overhead.recoverMs);
  }

  private recover(ms: number): void {
    this.blade.harmful = false;
    this.set('recover');
    this.restMs = pace.punish(ms);
  }

  private afterStagger(): void {
    if (this.shield === 'floor') this.set('fetch');
    else this.toIdle(this.rest());
  }

  private updateFetch(dtMs: number): void {
    const dx = this.shieldX - this.x;
    this.facing = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) > 10) {
      this.x += Math.sign(dx) * I.walkSpeed * 1.2 * (dtMs / 1000);
      this.clip = 'walk';
      return;
    }
    this.set('pickup');
  }

  /** The thrown Starcleaver: out along the floor's height to its reach, then back to his hand. */
  private updateThrown(dtMs: number): void {
    if (!this.bladeOut) {
      this.thrown.harmful = false;
      return;
    }
    const B = I.starfall.blade;
    const dt = dtMs / 1000;
    const outDir = Math.sign(this.bladeV) || 1;
    // It slows toward its reach and comes back toward him.
    const toward = Math.sign(this.x - this.bladeX) || 1;
    if (Math.abs(this.bladeX - this.fromX) >= B.reach && Math.sign(this.bladeV) === outDir && Math.sign(this.bladeV) !== toward) this.bladeV = -this.bladeV;
    this.bladeX += this.bladeV * dt;
    const y = this.floorY - 40;
    this.cleaver.setPosition(this.bladeX, y).setRotation(this.cleaver.rotation + dt * 18);
    this.w.lighting.add(this.bladeX, y, 30, TEAL, 0.9);
    this.thrown.harmful = true;
    this.thrown.x = this.bladeX;
    this.thrown.y = y;
    if (Math.sign(this.bladeV) === toward && Math.abs(this.bladeX - this.x) < 16) {
      this.bladeOut = false;
      this.cleaver.setVisible(false);
      this.thrown.harmful = false;
      if (this.state === 'idle' || this.state === 'recover') this.clip = 'catch';
    }
  }

  private allCold(): boolean {
    for (const c of this.channels) if (c.state !== 'cold') return false;
    return true;
  }

  private updateForge(dtMs: number): void {
    const F = I.forge;
    const now = this.w.now;
    // The channels flare one after another, nearest Ben first.
    if (now >= this.channelAt && this.allCold()) {
      const order = channelOrder(this.channels.map((c) => c.x0 / TILE), this.w.player.x / TILE);
      const take = this.stage === 2 ? 2 : 1;
      for (let i = 0; i < take && i < order.length; i++) {
        const c = this.channels[order[i]];
        c.state = 'glow';
        c.t = -i * 300;
        c.img.setFrame(CHANNEL_FRAME.glow);
      }
      this.channelAt = now + F.everyMs[0] + Math.random() * (F.everyMs[1] - F.everyMs[0]);
    }
    for (const c of this.channels) {
      if (c.state === 'cold') continue;
      c.t += dtMs;
      if (c.state === 'glow') {
        if (c.t > 0) this.w.telegraph.zone(c.x0, this.floorY - 44, 3 * TILE, 44, TELL.vigil, 0.2 + Math.min(1, c.t / F.glowMs) * 0.55);
        this.w.lighting.add(c.x0 + 1.5 * TILE, this.floorY - 6, 26, 0xff6a2a, 0.8);
        if (c.t >= F.glowMs) {
          c.state = 'burn';
          c.t = 0;
          c.img.setFrame(CHANNEL_FRAME.burn);
          c.part.harmful = true;
          playSfx(KEEP_SFX.flare, 0.8);
        }
      } else {
        this.w.fx.stream('fire', c.x0 + Math.random() * 3 * TILE, this.floorY - 4, 2);
        this.w.lighting.add(c.x0 + 1.5 * TILE, this.floorY - 20, 50, 0xffa84a, 1);
        if (c.t >= F.burnMs) {
          c.state = 'cold';
          c.img.setFrame(CHANNEL_FRAME.cold);
          c.part.harmful = false;
        }
      }
    }
    // Sentinels march in from the sides.
    if (this.stage === 1 && now >= this.sentinelAt) {
      this.sentinelAt = now + F.sentinelEveryMs;
      if (this.w.aliveAdds() < F.maxSentinels) {
        const sx = this.w.player.x < this.midX ? this.right - 20 : this.left + 20;
        this.w.spawnAdd('sentinel', sx, this.floorY - 17);
        this.w.fx.burst('spark', sx, this.floorY - 20, 10);
      }
    }
  }

  // ------------------------------------------------------------ The end

  private die(): void {
    this.set('dying');
    this.w.cancelThreat();
    this.blade.harmful = false;
    this.slamPart.harmful = false;
    this.bladeOut = false;
    this.cleaver.setVisible(false);
    this.y = this.floorY;
    for (const c of this.channels) {
      c.state = 'cold';
      c.img.setFrame(CHANNEL_FRAME.cold);
      c.part.harmful = false;
    }
    this.w.fx.shake(FX.shakeHeavy, 600);
    this.w.fx.burst('spark', this.x, this.y - 60, 24);
    playSfx(KEEP_SFX.boom, 1, 0.7);
  }

  private updateDying(): void {
    this.clip = 'defeat';
    if (this.stateT >= I.dyingMs) {
      this.set('dead');
      this.w.onDefeated(this.x, this.floorY - 40);
    }
  }

  private onCue(cue: string): void {
    if (this.alive) return;
    const p = this.w.player;
    if (cue === 'glass') {
      // The Starglass held up to the watch: it lights.
      this.w.fx.ring(p.x, p.centerY, 0xb8fff4, 40, 600);
      playSfx(KEEP_SFX.glass, 1);
    } else if (cue === 'beam') {
      // A line of light up through the forge's roof, to one star.
      this.w.fx.beam(p.x, p.centerY - 10, p.x + 120, this.floorY - 520, 0xb8fff4, 3, 2400);
      this.w.fx.light(p.x, p.centerY, 120, 0xb8fff4, 2400);
    } else if (cue === 'count') {
      this.w.fx.popText(p.x, p.y - 50, '48:00:00', PALETTE.enemy);
      for (let i = 0; i < 3; i++) this.scene.time.delayedCall(i * 380, () => playSfx('beep', 0.8, 1.4));
    }
  }

  // ------------------------------------------------------------ Drawing

  private syncBody(): void {
    const b = this.body;
    b.on = this.alive && this.state !== 'intro' && this.state !== 'transition';
    b.harmful = b.on && (this.state === 'act' || this.state === 'tell') && this.move !== 'arc' && this.move !== 'blade';
    b.w = I.body.width * (this.scale / I.scale);
    b.h = I.body.height * (this.scale / I.scale);
    b.x = this.x;
    b.y = this.y - b.h / 2;
  }

  private render(dtMs: number): void {
    const a = this.actor;
    const s = this.scale;
    a.container.setPosition(this.x, this.y);
    a.container.scaleX = s * (this.facing < 0 ? -1 : 1);
    a.container.scaleY = s;
    if (a.clipName !== this.clip) a.play(this.clip);
    a.update(dtMs);
    a.setTint(this.flashLeft > 0 ? 0xffffff : -1, this.flashLeft > 0 ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    // The shield on his off arm (it hangs at the forearm's end), or lying where it fell.
    if (this.shield === 'held' && this.alive) {
      const hand = a.bonePoint('elbowB');
      const raised = this.clip === 'block' || this.clip === 'chargeTell' || this.clip === 'charge' || this.state === 'tell';
      this.shieldImg
        .setVisible(true)
        .setPosition(this.x + this.facing * (raised ? 20 : 12) * (s / I.scale), this.y - (raised ? 46 : 36) * (s / I.scale))
        .setScale(1.1 * (this.facing < 0 ? -1 : 1), 1.1)
        .setDepth(this.facing > 0 ? DEPTH.boss + 1 : DEPTH.boss + 1);
      void hand;
    } else if (this.shield === 'gone') this.shieldImg.setVisible(false);
    // The Starcleaver's glow and, fused, the core's.
    if (this.alive) this.w.lighting.add(this.x + this.facing * 30, this.y - 40 * (s / I.scale), 28, TEAL, 0.6);
    if (ironcrownLook.fused && this.alive) this.w.lighting.add(this.x, this.y - 54 * (s / I.scale), 34, TEAL, 0.9);
  }
}
