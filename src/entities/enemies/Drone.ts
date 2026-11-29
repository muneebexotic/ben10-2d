import Phaser from 'phaser';
import { DEPTH, FX } from '../../config/constants';
import { DRONE_SHARED } from '../../config/enemies';
import { PALETTE } from '../../config/palette';
import type { EnemyKind } from '../../levels/types';
import type { Fx } from '../../systems/Fx';
import type { Lighting } from '../../systems/Lighting';
import { playSfx } from '../../systems/audio/Sfx';
import type { Projectiles } from '../Projectiles';
import type { Damageable, Hazard, Hit, HitKind, HitResult, Liftable, Rect } from '../types';
import type { Telegraphs } from './Telegraphs';
import { pace } from '../../systems/Difficulty';
import { COMBAT } from '../../config/combat';
import { SlimeStatus } from './slime';
import { chance } from '../../systems/Pacing';

export interface DroneWorld {
  now: number;
  /** `cloaked`: Ghostfreak holding still while phased; enemies have lost track of him. */
  player: { x: number; y: number; centerY: number; dead: boolean; vx: number; senseRadius: number; cloaked: boolean };
  fx: Fx;
  lighting: Lighting;
  projectiles: Projectiles;
  telegraph: Telegraphs;
  view: Phaser.Geom.Rectangle;
  /** False in Training's passive mode: drones move but never attack. */
  aggressive: boolean;
  onScreen(x: number, y: number, margin: number): boolean;
  /** World y of the first solid surface below (x, y), or the level floor. */
  groundBelow(x: number, y: number): number;
  isSolid(x: number, y: number): boolean;
  isWater(x: number, y: number): boolean;
  onKilled(drone: Drone): void;
  /** Slime stuck it in place. */
  onGummed?(drone: Drone): void;
  /** Upgrade's takeover ran its course: the machine blows up here (the level deals the blast). */
  onOverload?(drone: Drone): void;
  /** Ghostfreak's scream sent it running (BOO!). */
  onFrightened?(drone: Drone): void;
  /** A tracker drone's lock landed: Sixsix's missile salvo comes down on (x, feetY) (Chapter 5). */
  salvo?(x: number, feetY: number, drone: Drone): void;
  /** A close-range blow (a spring-loaded glove, a stilt's kick) lands on Ben at (x, y), pushing him `push` px/s along x. */
  punch?(x: number, y: number, damage: number, push: number): void;
  /** This drone's attack lands at game time `at` (perfect transform timing). */
  threat(drone: Drone, at: number): void;
  cancelThreat(drone: Drone): void;
}

/** Per-variant behaviour. Brains only steer; the Drone handles health, hits, knockdowns and death. */
export interface DroneBrain {
  readonly kind: EnemyKind;
  readonly texture: string;
  readonly maxHp: number;
  readonly body: { width: number; height: number };
  update(d: Drone, w: DroneWorld, dtMs: number): void;
  harmful(d: Drone): boolean;
  onHurt?(d: Drone, w: DroneWorld, hit: Hit): void;
  /** Damage multiplier for a hit (armour, a Striker stuck in the ground). */
  damageTakenMultiplier?(d: Drone, hit: Hit): number;
  /** Stuck in place on its own (a Striker after a dive): strong aliens can pick it up. */
  pinned?(d: Drone): boolean;
  /** Called when a knockdown wears off, to reset the brain's state. */
  onRecover?(d: Drone, w: DroneWorld): void;
  /** Extra per-frame drawing (armour plates, glints). */
  render?(d: Drone, w: DroneWorld): void;
  contactDamage?(d: Drone): number;
  /** Too twitchy to lock onto: aim assist ignores it. */
  readonly evasive?: boolean;
  /** Slime globs that gum its wings and drop it out of the air (default COMBAT.slime.stickAt). */
  readonly slimeGroundsAt?: number;
  /** A mutant animal: it bursts into goo instead of exploding, and glows its own colour. */
  readonly organic?: { glow: number };
  /** Walks on the ground (Dr. Animo's mutants): no hover bob, and knocked down it lands on its back. */
  readonly walker?: boolean;
  /** Thrown things stop on it instead of bowling through (a brute). */
  readonly stopsThrows?: boolean;
  /** A machine Upgrade can take over (default: anything that isn't organic). Kevin's sparks are raw power: nothing to take. */
  readonly hackable?: boolean;
  /** Its own death effect instead of an explosion or a splat. */
  deathFx?(d: Drone, w: DroneWorld): void;
  /**
   * Hits pass through it right now (a shade in the dark): the word to pop over it (IN THE DARK!), or null when it
   * can be hit. A hit it ignores does nothing at all.
   */
  immuneTo?(d: Drone, hit: Hit): string | null;
}

type Carry = 'none' | 'held' | 'thrown';

export class Drone implements Damageable, Hazard, Liftable {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly countsAsEnemy = true;
  x: number;
  y: number;
  /** Steering velocity set by the brain. */
  vx = 0;
  vy = 0;
  /** Knockback velocity, decays on its own. */
  kx = 0;
  ky = 0;
  homeX: number;
  homeY: number;
  hp: number;
  alive = true;
  awake = false;
  state = 'idle';
  stateT = 0;
  nextActionAt = 0;
  side: 1 | -1 = 1;
  aim = 0;
  lockX = 0;
  lockY = 0;
  seed = Math.random() * 1000;
  lastDamage = 0;
  /** What hit it last (a KO by fire counts toward PYROMANIAC). */
  lastHitKind: HitKind | null = null;
  /** Brains keep their own extra state here (armour, juke timers). */
  readonly memo: Record<string, number> = {};
  /** Stinkfly's goo: slows it, and enough of it gums its wings. */
  readonly slime = new SlimeStatus();
  private flashLeft = 0;
  stunLeft = 0;
  /** Knocked out of the sky by a heavy hit: lying on the ground, harmless, liftable. */
  downedLeft = 0;
  /** Taken over by Upgrade: frozen, crawling with circuitry, about to blow (ms left). */
  hackedLeft = 0;
  /** Panicking from Ghostfreak's scream: fleeing, harmless (ms left). */
  frightenedLeft = 0;
  private fallVy = 0;
  private grounded = false;
  private carryState: Carry = 'none';

  constructor(
    scene: Phaser.Scene,
    private readonly world: DroneWorld,
    x: number,
    y: number,
    readonly brain: DroneBrain,
  ) {
    this.x = this.homeX = x;
    this.y = this.homeY = y;
    this.hp = brain.maxHp;
    this.sprite = scene.add.sprite(x, y, brain.texture, 0).setDepth(DEPTH.enemies);
    this.sprite.play(`${brain.kind}-idle`);
  }

  get evasive(): boolean {
    return this.brain.evasive ?? false;
  }

  get stopsThrows(): boolean {
    return this.brain.stopsThrows ?? false;
  }

  /** Machines (anything that isn't one of Dr. Animo's animals) can be taken over by Upgrade. */
  private get machine(): boolean {
    return this.brain.hackable ?? !this.brain.organic;
  }

  get hackable(): boolean {
    return this.alive && this.machine && this.carryState === 'none' && this.hackedLeft <= 0;
  }

  /** Contact damage (a ramming Armored Drone hits harder). */
  get damage(): number {
    return this.brain.contactDamage?.(this) ?? DRONE_SHARED.contactDamage;
  }

  get downed(): boolean {
    return this.downedLeft > 0;
  }

  get active(): boolean {
    return this.alive && this.awake && this.carryState === 'none' && !this.downed && this.hackedLeft <= 0 && this.frightenedLeft <= 0 && this.brain.harmful(this);
  }

  get frightened(): boolean {
    return this.frightenedLeft > 0;
  }

  hitbox(out: Rect): boolean {
    if (!this.active) return false;
    return this.box(out, 2);
  }

  hurtbox(out: Rect): boolean {
    if (!this.alive || this.carryState !== 'none') return false;
    return this.box(out, -2);
  }

  private box(out: Rect, shrink: number): boolean {
    const { width, height } = this.brain.body;
    out.x = this.x - width / 2 + shrink;
    out.y = this.y - height / 2 + shrink;
    out.w = width - shrink * 2;
    out.h = height - shrink * 2;
    return true;
  }

  accepts(_kind: HitKind): boolean {
    return true;
  }

  setState(state: string): void {
    this.state = state;
    this.stateT = 0;
  }

  takeHit(hit: Hit): HitResult {
    if (!this.alive || this.carryState !== 'none') return 'none';
    const immune = this.brain.immuneTo?.(this, hit) ?? null;
    if (immune !== null) {
      // Throttled, so a held attack doesn't stack the word up.
      if (this.world.now >= (this.memo.immunePopAt ?? 0)) {
        this.memo.immunePopAt = this.world.now + DRONE_SHARED.immunePopMs;
        this.world.fx.popText(this.x, this.y - 16, immune, PALETTE.uiDim);
      }
      return 'none';
    }
    this.awake = true;
    const machine = this.machine;
    if (hit.hack && machine) {
      this.overload();
      return 'hit';
    }
    const tech = hit.kind === 'tech' && machine ? COMBAT.techVsMachine : 1;
    const dmg = hit.damage * tech * (this.brain.damageTakenMultiplier?.(this, hit) ?? 1) * (this.downed ? DRONE_SHARED.downedDamageMultiplier : 1);
    this.lastDamage = dmg;
    this.lastHitKind = hit.kind;
    this.hp -= dmg;
    this.flashLeft = DRONE_SHARED.hitFlashMs;
    const dir = Math.sign(this.x - hit.x) || 1;
    const push = hit.knockback / Math.max(1, this.brain.maxHp * 0.6);
    this.kx += dir * push;
    if (!this.downed) this.ky += Math.sign(this.y - hit.y || -1) * push * 0.35 - 30;
    playSfx('droneHit', 0.8, 0.9 + Math.random() * 0.2);
    if (this.hp <= 0) {
      this.kill();
      return 'killed';
    }
    this.brain.onHurt?.(this, this.world, hit);
    if (hit.fear) this.frighten(hit.fear);
    // Upgrade's nanotech shorts out circuits; it does nothing to an animal's nerves.
    if (hit.stunMs && (hit.kind !== 'tech' || machine)) this.knockDown(hit.stunMs);
    if (this.slime.apply(hit, this.world.now, this.brain.slimeGroundsAt) === 'stuck') {
      // Gummed wings: down it comes.
      this.knockDown(COMBAT.slime.stuckMs);
      this.world.fx.popText(this.x, this.y - 12, 'GUMMED!', 0xd4e83a);
      this.world.onGummed?.(this);
    }
    return 'hit';
  }

  /** Ghostfreak's scream: it drops what it was doing and flees for `ms`. */
  frighten(ms: number): void {
    if (!this.alive || this.carryState !== 'none' || this.hackedLeft > 0) return;
    const fresh = this.frightenedLeft <= 0;
    this.frightenedLeft = Math.max(this.frightenedLeft, ms);
    this.setCharging(false);
    this.world.cancelThreat(this);
    if (!fresh) return;
    this.world.fx.popText(this.x, this.y - 14, '!!', PALETTE.ghostfreak);
    this.world.onFrightened?.(this);
  }

  /** Upgrade took it over: it freezes and fizzes green, then blows up (see `COMBAT.hack`). */
  private overload(): void {
    this.hackedLeft = COMBAT.hack.overloadMs;
    this.downedLeft = 0;
    this.setCharging(false);
    this.world.cancelThreat(this);
    this.world.fx.popText(this.x, this.y - 14, 'TAKEOVER!', PALETTE.upgrade);
    playSfx('hackIn', 0.9);
  }

  /** A heavy blow knocks the drone out of the sky; it lies sparking on the ground until it reboots. */
  knockDown(ms: number): void {
    if (!this.alive || this.carryState !== 'none') return;
    if (!this.downed) {
      this.fallVy = Math.max(0, this.ky);
      this.grounded = false;
      this.setCharging(false);
      this.world.cancelThreat(this);
      playSfx('droneDown', 0.8);
    }
    this.downedLeft = Math.max(this.downedLeft, ms);
  }

  update(dtMs: number): void {
    const w = this.world;
    if (!this.alive) return;
    const dt = dtMs / 1000;
    if (this.carryState !== 'none') {
      this.render(w.now);
      return;
    }
    if (!this.awake) {
      const cx = w.view.centerX;
      if (Math.abs(this.x - cx) < DRONE_SHARED.wakeDistance && Math.abs(this.y - w.view.centerY) < 320) {
        this.awake = true;
        const [lo, hi] = DRONE_SHARED.wakeDelayMs;
        this.nextActionAt = w.now + pace.wake(lo + Math.random() * (hi - lo));
      } else {
        this.render(w.now);
        return;
      }
    }

    if (this.hackedLeft > 0) {
      this.updateHacked(dtMs);
      return;
    }

    // Slime slows everything it does: moving, winding up, resting.
    this.slime.update(dtMs);
    const f = this.slime.factor;
    this.stateT += dtMs * f;
    if (f < 1) this.nextActionAt += dtMs * (1 - f);
    this.stunLeft = Math.max(0, this.stunLeft - dtMs);
    const decay = Math.exp(-DRONE_SHARED.knockbackDecay * dt);
    this.kx *= decay;
    this.ky *= decay;

    if (this.downed) {
      this.updateDowned(dtMs, dt);
    } else if (this.frightenedLeft > 0) {
      this.updateFrightened(dtMs, dt);
    } else {
      this.brain.update(this, w, dtMs * f);
      this.x += (this.vx * f + this.kx) * dt;
      this.y += (this.vy * f + this.ky) * dt;
    }

    this.flashLeft = Math.max(0, this.flashLeft - dtMs);
    this.render(w.now);
    w.lighting.add(this.x, this.y, 30, this.brain.organic?.glow ?? PALETTE.enemy, this.downed ? 0.4 : 0.8);
    if (this.slime.slowed && chance(0.08)) w.fx.burst('slime', this.x + (Math.random() - 0.5) * 8, this.y + 4, 1);
  }

  private updateDowned(dtMs: number, dt: number): void {
    const w = this.world;
    const half = this.brain.body.height / 2;
    if (!this.grounded) {
      this.fallVy = Math.min(DRONE_SHARED.downedMaxFall, this.fallVy + DRONE_SHARED.downedGravity * dt);
      this.x += this.kx * dt;
      this.y += this.fallVy * dt;
      const ground = w.groundBelow(this.x, this.y - half);
      if (this.y + half >= ground) {
        this.y = ground - half;
        this.grounded = true;
        w.fx.burst(w.isWater(this.x, this.y + half + 2) ? 'splash' : 'dust', this.x, this.y + half, 8);
        w.fx.burst('spark', this.x, this.y, 6);
        playSfx('land', 0.9, 0.7);
      }
    } else if (chance(0.1)) {
      w.fx.burst('spark', this.x + (Math.random() - 0.5) * 10, this.y - 4, 2);
    }
    this.downedLeft -= dtMs;
    if (this.downedLeft <= 0) this.recover();
  }

  /** Running from Ghostfreak: away from Ben, shaking, no attacks. Walkers stay on the ground; flyers bolt up and away. */
  private updateFrightened(dtMs: number, dt: number): void {
    const w = this.world;
    const dir = Math.sign(this.x - w.player.x) || 1;
    const half = this.brain.body.height / 2;
    let vx = dir * DRONE_SHARED.fearFleeSpeed;
    if (w.isSolid(this.x + dir * (this.brain.body.width / 2 + 3), this.y)) vx = 0;
    if (this.brain.walker) {
      const ground = w.groundBelow(this.x, this.y - half + 1);
      this.y = Math.min(this.y + 260 * dt, ground - half);
      // Never run off a ledge in a panic (it would be gone for good).
      if (w.groundBelow(this.x + dir * (this.brain.body.width / 2 + 6), this.y) > this.y + half + 20) vx = 0;
    } else {
      this.y -= 30 * dt;
    }
    this.x += (vx + this.kx) * dt;
    this.frightenedLeft -= dtMs;
    if (this.frightenedLeft <= 0) {
      this.frightenedLeft = 0;
      this.setState('idle');
      this.nextActionAt = Math.max(this.nextActionAt, w.now + DRONE_SHARED.fearRecoverMs);
      this.brain.onRecover?.(this, w);
    }
  }

  private updateHacked(dtMs: number): void {
    const w = this.world;
    this.hackedLeft -= dtMs;
    // Circuitry crawls over it and it shakes harder as the overload builds.
    const k = 1 - Math.max(0, this.hackedLeft) / COMBAT.hack.overloadMs;
    if (chance(0.5 + k * 0.4)) w.fx.burst('circuit', this.x + (Math.random() - 0.5) * this.brain.body.width, this.y + (Math.random() - 0.5) * this.brain.body.height, 1);
    this.render(w.now);
    this.sprite.setPosition(Math.round(this.x + (Math.random() - 0.5) * (2 + k * 4)), Math.round(this.y));
    this.sprite.setTint(PALETTE.upgrade).setTintMode(Math.floor(w.now / 60) % 2 === 0 ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    w.lighting.add(this.x, this.y, 30 + k * 30, PALETTE.upgrade, 0.9);
    if (this.hackedLeft > 0) return;
    this.hackedLeft = 0;
    w.onOverload?.(this);
    this.kill();
  }

  private recover(): void {
    this.downedLeft = 0;
    this.grounded = false;
    this.ky = -60;
    this.setState('idle');
    this.nextActionAt = this.world.now + DRONE_SHARED.recoverDelayMs;
    this.brain.onRecover?.(this, this.world);
    this.world.fx.burst('red', this.x, this.y, 6);
  }

  private render(now: number): void {
    const walker = this.brain.walker ?? false;
    const bobY = this.downed || this.carryState !== 'none' || walker ? 0 : Math.sin(now * 0.004 + this.seed) * 1.5;
    const tremble = this.frightenedLeft > 0 ? Math.round(Math.sin(now * 0.09) * 1.5) : 0;
    this.sprite.setPosition(Math.round(this.x + tremble), Math.round(this.y + bobY));
    if (this.carryState === 'none') {
      // Knocked down: drones tumble onto their side, walking mutants flip onto their backs.
      const down = walker ? (this.grounded ? 180 : 150) : this.grounded ? 160 : 140;
      const tilt = this.downed ? down : [160, 140, 180, 150].includes(this.sprite.angle) ? 0 : this.sprite.angle;
      this.sprite.setAngle(tilt);
    }
    if (this.flashLeft > 0) this.sprite.setTint(PALETTE.white).setTintMode(Phaser.TintModes.FILL);
    else if (this.slime.slowed) this.sprite.setTint(0xd8f070).setTintMode(Phaser.TintModes.MULTIPLY);
    else if (this.downed) this.sprite.setTint(0x8a8aa0).setTintMode(Phaser.TintModes.MULTIPLY);
    else if (this.frightenedLeft > 0) this.sprite.setTint(0xc8d0ff).setTintMode(Phaser.TintModes.MULTIPLY);
    else this.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.brain.render?.(this, this.world);
  }

  /** Brains call this to show the charge frame or return to idle. */
  setCharging(on: boolean): void {
    if (on) this.sprite.stop().setFrame(2);
    else if (!this.sprite.anims.isPlaying) this.sprite.play(`${this.brain.kind}-idle`);
  }

  // ------------------------------------------------------------ Liftable

  get liftable(): boolean {
    return this.alive && this.carryState === 'none' && this.hackedLeft <= 0 && ((this.downed && this.grounded) || (this.brain.pinned?.(this) ?? false));
  }

  get height(): number {
    return this.brain.body.height + 2;
  }

  get self(): Damageable {
    return this;
  }

  liftBox(out: Rect): boolean {
    return this.box(out, -4);
  }

  lift(): void {
    this.carryState = 'held';
    this.world.cancelThreat(this);
    this.setCharging(false);
    this.sprite.setDepth(DEPTH.player + 1).setAngle(180);
    playSfx('grab', 0.9);
  }

  carry(x: number, bottomY: number, facing: 1 | -1): void {
    this.x = x;
    this.y = bottomY - this.brain.body.height / 2;
    this.sprite.setFlipX(facing < 0);
    if (chance(0.08)) this.world.fx.burst('spark', x, this.y, 2);
  }

  fly(x: number, y: number, angle: number): void {
    this.carryState = 'thrown';
    this.x = x;
    this.y = y;
    this.sprite.setRotation(angle);
    if (chance(0.6)) this.world.fx.trail('smoke', x, y);
    this.world.fx.stream('spark', x, y);
  }

  shatter(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.kill();
  }

  kill(): void {
    const w = this.world;
    if (!this.alive) return;
    this.alive = false;
    this.downedLeft = 0;
    this.sprite.setVisible(false);
    const size = this.brain.maxHp >= 5 || this.carryState === 'thrown' ? 'medium' : 'small';
    if (this.brain.deathFx) this.brain.deathFx(this, w);
    else if (this.brain.organic) w.fx.splat(this.x, this.y, size);
    else w.fx.explosion(this.x, this.y, size);
    w.fx.hitStop(FX.hitStopKillMs);
    playSfx(this.brain.organic ? 'splat' : 'explode', 0.8, 0.9 + Math.random() * 0.25);
    w.onKilled(this);
  }

  /** Removed without a fight (Training's clear): no explosion, no kill credit. */
  vanish(): void {
    if (!this.alive) return;
    this.alive = false;
    this.downedLeft = 0;
    this.sprite.setVisible(false);
    this.world.cancelThreat(this);
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
