import Phaser from 'phaser';
import { DEPTH } from '../config/constants';
import { COMBAT } from '../config/combat';
import { PALETTE as P } from '../config/palette';
import { TEX } from '../scenes/preload/assetKeys';
import { CH5_TEX } from '../scenes/preload/bounty/keys';
import { VESPER_ART } from '../scenes/preload/cartoon/vesper/keys';
import { CIRCUS_ART } from '../scenes/preload/cartoon/circus/keys';
import { CH6_TEX } from '../scenes/preload/karachi/keys';
import type { Fx, BurstKind } from '../systems/Fx';
import type { Lighting } from '../systems/Lighting';
import { playSfx } from '../systems/audio/Sfx';
import type { Damageable, HitKind } from './types';
import { BRAMBLE_TEX } from '../aliens/bramble/keys';
import { ZENITH_TEX } from '../aliens/zenith/keys';
import { KEEP_ART } from '../scenes/preload/cartoon/keep/keys';
import { chance } from '../systems/Pacing';

export type ProjectileKind = 'fireball' | 'laser' | 'bolt' | 'wave' | 'needle' | 'shell' | 'slime' | 'spit' | 'shard' | 'missile' | 'claw' | 'mana' | 'spell' | 'bag' | 'pie' | 'kettlebell' | 'planet' | 'seed' | 'keepBolt' | 'orbit';
export type Team = 'player' | 'enemy';

interface KindStyle {
  texture: string;
  anim?: string;
  trail?: BurstKind;
  trailChance: number;
  light: number;
  lightColor: number;
  impact: BurstKind;
  rotate: boolean;
  additive: boolean;
}

const STYLE: Record<ProjectileKind, KindStyle> = {
  fireball: { texture: TEX.fireball, anim: 'fireball-spin', trail: 'fire', trailChance: 1, light: 46, lightColor: P.fire1, impact: 'fire', rotate: true, additive: true },
  laser: { texture: TEX.laser, trail: undefined, trailChance: 0, light: 26, lightColor: P.enemy, impact: 'red', rotate: true, additive: false },
  bolt: { texture: TEX.bossBolt, trail: 'red', trailChance: 0.3, light: 30, lightColor: P.enemy, impact: 'red', rotate: false, additive: false },
  wave: { texture: TEX.wave, anim: 'wave-roll', trail: 'dust', trailChance: 0.5, light: 34, lightColor: P.fire2, impact: 'debris', rotate: false, additive: false },
  needle: { texture: TEX.needle, trail: 'red', trailChance: 0.4, light: 22, lightColor: P.enemyGlow, impact: 'red', rotate: true, additive: false },
  shell: { texture: TEX.shell, trail: 'smoke', trailChance: 0.35, light: 40, lightColor: P.enemy, impact: 'red', rotate: false, additive: false },
  slime: { texture: TEX.slimeGlob, anim: 'slime-wobble', trail: 'slime', trailChance: 0.45, light: 30, lightColor: 0xd4e83a, impact: 'slime', rotate: true, additive: false },
  spit: { texture: TEX.spitGlob, anim: 'spit-wobble', trail: 'goo', trailChance: 0.5, light: 40, lightColor: P.mutagen, impact: 'goo', rotate: false, additive: false },
  shard: { texture: TEX.crystalShard, trail: 'crystal', trailChance: 0.35, light: 22, lightColor: P.diamondhead, impact: 'crystal', rotate: true, additive: false },
  missile: { texture: TEX.missile, anim: 'missile-burn', trail: 'smoke', trailChance: 0.7, light: 34, lightColor: P.sixsix, impact: 'fire', rotate: true, additive: false },
  claw: { texture: CH5_TEX.clawBlast, anim: 'claw-blast', trail: 'red', trailChance: 0.6, light: 48, lightColor: P.kraab, impact: 'debris', rotate: true, additive: true },
  // Magic (Gwen's bolts; Hex's and Charmcaster's spells are tinted danger red).
  mana: { texture: TEX.manaOrb, trail: 'mana', trailChance: 0.6, light: 34, lightColor: P.mana, impact: 'mana', rotate: false, additive: true },
  // Chapter 6: Hex's violet bolts and Charmcaster's spell bags (their art comes with the chapter).
  spell: { texture: CH6_TEX.spellBolt, anim: 'spell-bolt', trail: 'mana', trailChance: 0.5, light: 36, lightColor: 0xb88aff, impact: 'mana', rotate: false, additive: true },
  bag: { texture: CH6_TEX.spellBag, trail: 'mana', trailChance: 0.3, light: 26, lightColor: 0xff8ad8, impact: 'mana', rotate: true, additive: false },
  // Chapter 8: the grinners' and Cacklejack's cream pies, IRONJAW's kettlebells (their art comes with the chapter).
  pie: { texture: CIRCUS_ART.pie, trail: undefined, trailChance: 0, light: 0, lightColor: 0xffffff, impact: 'white', rotate: true, additive: false },
  kettlebell: { texture: CIRCUS_ART.kettlebell, trail: 'dust', trailChance: 0.3, light: 0, lightColor: 0xffffff, impact: 'debris', rotate: true, additive: false },
  // Chapter 9: the orreries' brass planets (their art comes with the chapter).
  planet: { texture: VESPER_ART.planet, trail: 'spark', trailChance: 0.25, light: 20, lightColor: 0xff8a5a, impact: 'spark', rotate: true, additive: false },
  // Bramble's seed bombs: a violet berry that sticks where it lands, then bursts into thorns.
  // Chapter 10: the arbalists' bolts (their art comes with the chapter).
  keepBolt: { texture: KEEP_ART.bolt, trail: undefined, trailChance: 0, light: 18, lightColor: 0x4ae8d8, impact: 'spark', rotate: true, additive: false },
  seed: { texture: BRAMBLE_TEX.seed, trail: 'leaf', trailChance: 0.25, light: 16, lightColor: 0xc88aff, impact: 'leaf', rotate: true, additive: false },
  // ZENITH's ring of light thrown (Chapter 12): it flies out, turns and comes back.
  orbit: { texture: ZENITH_TEX.ring, trail: 'gold', trailChance: 0.5, light: 40, lightColor: 0xffd27a, impact: 'gold', rotate: false, additive: true },
};

/** A shot that sticks where it lands and bursts a beat later (Bramble's seed bombs), or bursts at once on a target. */
export interface ShotFuse {
  ms: number;
  radius: number;
  damage: number;
  knockback: number;
  stunMs: number;
  kind: HitKind;
  /** The thorns' colour (the burst's spikes and ring). */
  color: number;
}

/** Extra behaviour for a shot. Defaults match the original fireballs and lasers. */
export interface ShotOptions {
  /** What kind of hit it lands on a target (player shots). */
  hitKind?: HitKind;
  knockback?: number;
  /** Pixels per second squared, pulling the shot down. */
  gravity?: number;
  /** Passes through targets, hitting each once. */
  pierce?: boolean;
  /** Rides along the ground (shockwaves); dies at walls and ledges. */
  hugGround?: boolean;
  stunMs?: number;
  /** Gums up whatever it hits for this long (Stinkfly's slime). */
  slowMs?: number;
  tint?: number;
  /** Sticks and bursts instead of ending on a wall (Bramble's seed bombs). */
  fuse?: ShotFuse;
  /** Turns back after this long in flight and can hit everything again on the way home (ZENITH's ring). */
  returnMs?: number;
}

export interface Projectile {
  sprite: Phaser.GameObjects.Sprite;
  active: boolean;
  kind: ProjectileKind;
  team: Team;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  reflected: boolean;
  hitKind: HitKind;
  knockback: number;
  gravity: number;
  pierce: boolean;
  hugGround: boolean;
  stunMs: number;
  slowMs: number;
  /** Sticks and bursts (null: an ordinary shot). */
  fuse: ShotFuse | null;
  /** Stuck where it landed, counting down to its burst (ms left; 0: flying). */
  fuseLeft: number;
  /** Ms of flight left before it turns back (0: it doesn't, or already has). */
  returnLeft: number;
  /** Targets a piercing shot already hit. */
  readonly hits: Damageable[];
}

/** Pooled projectiles with manual movement; the Level resolves hits against targets. */
export class Projectiles {
  private readonly items: Projectile[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Fx,
    private readonly lighting: Lighting,
  ) {}

  spawn(
    kind: ProjectileKind,
    team: Team,
    x: number,
    y: number,
    vx: number,
    vy: number,
    damage: number,
    lifeMs: number,
    radius: number,
    opts: ShotOptions = {},
  ): Projectile {
    let p = this.items.find((i) => !i.active);
    if (!p) {
      const sprite = this.scene.add.sprite(0, 0, STYLE[kind].texture);
      p = {
        sprite, active: false, kind, team, x: 0, y: 0, vx: 0, vy: 0, radius: 0, damage: 0, life: 0, reflected: false,
        hitKind: 'fire', knockback: 0, gravity: 0, pierce: false, hugGround: false, stunMs: 0, slowMs: 0, fuse: null, fuseLeft: 0, returnLeft: 0, hits: [],
      };
      this.items.push(p);
    }
    const style = STYLE[kind];
    Object.assign(p, {
      active: true, kind, team, x, y, vx, vy, radius, damage, life: lifeMs, reflected: false,
      hitKind: opts.hitKind ?? 'fire',
      knockback: opts.knockback ?? COMBAT.defaultKnockback,
      gravity: opts.gravity ?? 0,
      pierce: opts.pierce ?? false,
      hugGround: opts.hugGround ?? false,
      stunMs: opts.stunMs ?? 0,
      slowMs: opts.slowMs ?? 0,
      fuse: opts.fuse ?? null,
      fuseLeft: 0,
      returnLeft: opts.returnMs ?? 0,
    });
    p.hits.length = 0;
    const s = p.sprite;
    s.setTexture(style.texture).setPosition(x, y).setVisible(true).setActive(true).setDepth(DEPTH.projectiles).setScale(1).setAlpha(1);
    if (opts.tint !== undefined) s.setTint(opts.tint);
    else s.clearTint();
    s.setFlipX(kind === 'wave' && vx < 0);
    s.setBlendMode(style.additive ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    s.setRotation(style.rotate ? Math.atan2(vy, vx) : 0);
    if (style.anim) s.play(style.anim);
    else s.stop();
    return p;
  }

  update(
    dtMs: number,
    isSolid: (x: number, y: number) => boolean,
    view: Phaser.Geom.Rectangle,
    groundBelow: (x: number, y: number) => number,
  ): void {
    const dt = dtMs / 1000;
    for (const p of this.items) {
      if (!p.active) continue;
      if (p.fuseLeft > 0) {
        // Stuck where it landed: it swells, then bursts.
        p.fuseLeft -= dtMs;
        const k = 1 - Math.max(0, p.fuseLeft) / (p.fuse?.ms ?? 1);
        p.sprite.setScale(1 + k * 0.5 + Math.sin(k * 40) * 0.08);
        if (p.fuseLeft <= 0) this.burst(p, groundBelow);
        continue;
      }
      if (p.returnLeft > 0) {
        p.returnLeft -= dtMs;
        if (p.returnLeft <= 0) {
          // The far end of its throw: it turns round and everything is fair game again.
          p.vx = -p.vx;
          p.vy = -p.vy;
          p.hits.length = 0;
        }
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dtMs;
      const style = STYLE[p.kind];
      if (p.hugGround && !this.followGround(p, isSolid, groundBelow)) {
        this.kill(p, true);
        continue;
      }
      p.sprite.setPosition(p.x, p.y);
      if (style.rotate) p.sprite.setRotation(Math.atan2(p.vy, p.vx));
      if (p.hugGround && p.life < 200) p.sprite.setAlpha(Math.max(0, p.life / 200));
      if (style.trail && chance(style.trailChance)) this.fx.trail(style.trail, p.x - p.vx * 0.012, p.y - p.vy * 0.012 + (p.hugGround ? p.radius : 0));
      this.lighting.add(p.x, p.y, style.light, p.reflected ? P.omnitrix : style.lightColor, 0.9);

      const far = p.x < view.x - 200 || p.x > view.right + 200 || p.y < view.y - 200 || p.y > view.bottom + 200;
      if (p.life <= 0 || far) {
        this.kill(p, false);
      } else if (!p.hugGround && isSolid(p.x, p.y)) {
        if (p.fuse) this.stick(p, dt, isSolid);
        else this.kill(p, true);
      }
    }
  }

  /** Keeps a shockwave on the floor. False when it runs into a wall or off a ledge. */
  private followGround(p: Projectile, isSolid: (x: number, y: number) => boolean, groundBelow: (x: number, y: number) => number): boolean {
    const feet = p.y + p.radius;
    if (isSolid(p.x + Math.sign(p.vx) * 4, feet - 6)) return false;
    const ground = groundBelow(p.x, feet - 4);
    if (ground - feet > 10) return false;
    p.y = ground - p.radius;
    return true;
  }

  kill(p: Projectile, impact: boolean): void {
    if (!p.active) return;
    p.active = false;
    p.sprite.setVisible(false).setActive(false).stop();
    if (!impact) return;
    const style = STYLE[p.kind];
    this.fx.burst(style.impact, p.x, p.y, p.kind === 'fireball' ? 8 : 5);
    if (p.kind === 'fireball') {
      this.fx.burst('smoke', p.x, p.y, 2);
      this.fx.light(p.x, p.y, 50, P.fire2, 180);
      playSfx('fireHit', 0.5);
    } else if (p.kind === 'slime' || p.kind === 'spit') {
      playSfx('splat', 0.5, p.kind === 'spit' ? 0.7 : 1.1);
    }
    this.onImpact?.(p);
    if (p.team === 'player') this.onLanded?.(p.x, p.y);
  }

  /** Called whenever a shot ends on something (the level makes puddles from mutagen spit). */
  onImpact: ((p: Projectile) => void) | null = null;

  /** One of Ben's shots ended on something, or a seed bomb burst (Chapter 10's guards hear it). */
  onLanded: ((x: number, y: number) => void) | null = null;

  /** A fused shot bursts (Combat deals its blast). */
  onBurst: ((p: Projectile) => void) | null = null;

  /** A fused shot hit a wall or the floor: it backs out of the surface and sticks there. */
  private stick(p: Projectile, dt: number, isSolid: (x: number, y: number) => boolean): void {
    for (let i = 0; i < 6 && isSolid(p.x, p.y); i++) {
      p.x -= p.vx * dt * 0.25;
      p.y -= p.vy * dt * 0.25;
    }
    p.vx = 0;
    p.vy = 0;
    p.gravity = 0;
    p.fuseLeft = p.fuse?.ms ?? 1;
    p.life = Math.max(p.life, p.fuseLeft + 100);
    p.sprite.setPosition(p.x, p.y);
    this.fx.burst('leaf', p.x, p.y, 3);
    playSfx('splat', 0.35, 1.5);
  }

  /** A fused shot goes off now (its fuse ran out, or it landed on a target): thorns burst out round it. */
  burst(p: Projectile, groundBelow?: (x: number, y: number) => number): void {
    if (!p.active || !p.fuse) return;
    const f = p.fuse;
    this.onBurst?.(p);
    if (p.team === 'player') this.onLanded?.(p.x, p.y);
    this.fx.ring(p.x, p.y, f.color, f.radius, 260);
    this.fx.burst('leaf', p.x, p.y, 10);
    const ground = groundBelow ? groundBelow(p.x, p.y - 4) : p.y;
    if (ground - p.y < f.radius) this.fx.spikes(p.x, ground, f.radius * 0.8, f.color);
    playSfx('rockBreak', 0.45, 1.5);
    this.kill(p, false);
  }

  /** Punch-parry: an enemy shot turns green and flies back, faster and stronger. */
  reflect(p: Projectile, facing: 1 | -1, speedMultiplier: number, damage: number): void {
    const speed = Math.hypot(p.vx, p.vy) * speedMultiplier;
    this.turn(p, damage);
    p.vx = facing * speed;
    p.vy = -Math.abs(p.vy) * 0.2;
  }

  /** Perfect transform: an enemy shot turns green and flies off along `angle`. */
  redirect(p: Projectile, angle: number, speedMultiplier: number, damage: number): void {
    const speed = Math.hypot(p.vx, p.vy) * speedMultiplier;
    this.turn(p, damage);
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed;
  }

  private turn(p: Projectile, damage: number): void {
    p.team = 'player';
    p.reflected = true;
    p.hitKind = 'reflect';
    p.damage = damage;
    p.gravity = 0;
    p.life = 1500;
    p.sprite.setTint(P.omnitrix);
    p.sprite.setScale(1.4);
  }

  forEachActive(team: Team, cb: (p: Projectile) => void): void {
    for (const p of this.items) if (p.active && p.team === team) cb(p);
  }

  clear(team?: Team, impact = false): void {
    for (const p of this.items) if (p.active && (!team || p.team === team)) this.kill(p, impact);
  }
}
