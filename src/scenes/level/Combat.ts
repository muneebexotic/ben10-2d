import { COMBAT } from '../../config/combat';
import type { CombatApi, HeldObject, ShotSpec, WaveSpec } from '../../aliens/types';
import type { DamageOutcome, Player } from '../../entities/Player';
import type { Projectile, Projectiles } from '../../entities/Projectiles';
import {
  circleRect,
  isFlame,
  overlaps,
  rectCenterX,
  rectCenterY,
  type Damageable,
  type Hazard,
  type Hit,
  type HitKind,
  type HitResult,
  type Liftable,
  type Rect,
} from '../../entities/types';

export interface CombatHooks {
  onTargetHit(target: Damageable, result: HitResult, hit: Hit): void;
  onPlayerHurt(outcome: DamageOutcome): void;
  onParry(count: number): void;
  /** A thrown object came down after bowling over `hits` enemies (STRIKE! at two or more). */
  onThrowLanded?(hits: number, x: number, y: number): void;
  /** A stink cloud is still hanging there (draw a puff). */
  onGasPuff?(x: number, y: number, radius: number): void;
  /** Fire set a stink cloud off. */
  onGasIgnite?(x: number, y: number, radius: number, hits: number): void;
  /** A hit landed on a weak point Grey Matter analysed (it did extra damage). */
  onWeakHit?(target: Damageable, hit: Hit): void;
}

interface GasCloud {
  x: number;
  y: number;
  radius: number;
  life: number;
  tick: number;
  puff: number;
  hit: Hit;
}

/** Level queries Combat needs to fly thrown objects. */
export interface CombatWorld {
  isSolid(x: number, y: number): boolean;
}

interface Thrown {
  obj: Liftable;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hit: Hit;
  splash: number;
  age: number;
  angle: number;
  /** Enemies it already bowled over on the way (each is hit once). */
  pins: Damageable[];
}

export { isFlame };

/** Resolves every hit in the level: melee, projectiles, blasts, contact hazards, thrown objects, stink clouds. */
export class Combat implements CombatApi {
  private readonly targets: Damageable[] = [];
  private readonly hazards: Hazard[] = [];
  private readonly liftables: Liftable[] = [];
  private readonly thrown: Thrown[] = [];
  private readonly marks = new Map<object, Set<Damageable>>();
  private readonly listeners: Array<(target: Damageable, result: HitResult, hit: Hit) => void> = [];
  private readonly clouds: GasCloud[] = [];
  private readonly onceHits = new Map<object, Set<Damageable>>();
  private player: Player | null = null;
  /** ANALYZE's weak points: each target and the combat time its weak point lasts until. */
  private readonly weak = new Map<Damageable, number>();
  private clock = 0;
  private readonly a: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private readonly b: Rect = { x: 0, y: 0, w: 0, h: 0 };

  constructor(
    private readonly projectiles: Projectiles,
    private readonly hooks: CombatHooks,
    private readonly world: CombatWorld,
  ) {
    projectiles.onBurst = (p) => this.seedBurst(p);
  }

  setPlayer(player: Player): void {
    this.player = player;
  }

  addTarget(t: Damageable): void {
    this.targets.push(t);
  }

  addHazard(h: Hazard): void {
    this.hazards.push(h);
  }

  addLiftable(l: Liftable): void {
    this.liftables.push(l);
  }

  removeTarget(t: Damageable): void {
    const i = this.targets.indexOf(t);
    if (i >= 0) this.targets.splice(i, 1);
  }

  removeHazard(h: Hazard): void {
    const i = this.hazards.indexOf(h);
    if (i >= 0) this.hazards.splice(i, 1);
  }

  removeLiftable(l: Liftable): void {
    const i = this.liftables.indexOf(l);
    if (i >= 0) this.liftables.splice(i, 1);
  }

  // ------------------------------------------------------------ CombatApi

  melee(area: Rect, hit: Hit): number {
    let count = 0;
    for (const t of [...this.targets]) {
      if (!t.alive || !t.hurtbox(this.b) || !overlaps(area, this.b)) continue;
      if (this.apply(t, hit)) count++;
    }
    return count;
  }

  meleeOnce(area: Rect, hit: Hit, key: object): number {
    let set = this.onceHits.get(key);
    if (!set) {
      set = new Set();
      this.onceHits.set(key, set);
    }
    let count = 0;
    for (const t of [...this.targets]) {
      if (set.has(t) || !t.alive || !t.hurtbox(this.b) || !overlaps(area, this.b)) continue;
      const result = this.applyResult(t, hit);
      // A target that shrugged this swing off (a barricade only fire hurts) thunks once, not every frame it overlaps.
      if (result === 'blocked') set.add(t);
      if (result === 'hit' || result === 'killed') {
        set.add(t);
        count++;
      }
    }
    return count;
  }

  forget(key: object): void {
    this.onceHits.delete(key);
  }

  parry(area: Rect, facing: 1 | -1, speedMultiplier: number, damage: number): number {
    let count = 0;
    this.projectiles.forEachActive('enemy', (p) => {
      if (!circleRect(p.x, p.y, p.radius + 4, area)) return;
      this.projectiles.reflect(p, facing, speedMultiplier, damage);
      count++;
    });
    if (count > 0) this.hooks.onParry(count);
    return count;
  }

  deflect(area: Rect, angle: number, speedMultiplier: number, damage: number, assistCone = 0, assistRange = 0): number {
    let count = 0;
    let aimed = angle;
    this.projectiles.forEachActive('enemy', (p) => {
      if (!circleRect(p.x, p.y, p.radius + 4, area)) return;
      // The assist is worked out once, and only when something is actually turned.
      if (count === 0 && assistCone > 0) aimed = this.aimAssist(area.x + area.w / 2, area.y + area.h / 2, angle, assistCone, assistRange);
      this.projectiles.redirect(p, aimed, speedMultiplier, damage);
      count++;
    });
    if (count > 0) this.hooks.onParry(count);
    return count;
  }

  shoot(spec: ShotSpec, x: number, y: number, angle: number): void {
    this.projectiles.spawn(spec.kind, 'player', x, y, Math.cos(angle) * spec.speed, Math.sin(angle) * spec.speed, spec.damage, spec.lifetimeMs, spec.radius, {
      hitKind: spec.hitKind,
      knockback: spec.knockback,
      gravity: spec.gravity,
      slowMs: spec.slowMs,
      fuse: spec.fuse,
      pierce: spec.pierce,
      returnMs: spec.returnMs,
    });
  }

  aimAssist(x: number, y: number, angle: number, cone: number, range: number): number {
    let best = angle;
    let bestScore = Infinity;
    for (const t of this.targets) {
      if (!t.alive || !t.countsAsEnemy || t.evasive || !t.hurtbox(this.b)) continue;
      const tx = this.b.x + this.b.w / 2;
      const ty = this.b.y + this.b.h / 2;
      const dist = Math.hypot(tx - x, ty - y);
      if (dist > range || dist < 8) continue;
      const a = Math.atan2(ty - y, tx - x);
      const diff = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
      if (diff > cone) continue;
      const score = diff * 200 + dist;
      if (score < bestScore) {
        bestScore = score;
        best = a;
      }
    }
    return best;
  }

  /** A set piece hears every hit that lands (Chapter 12's TEAM-UP). Returns the call that stops it. */
  listen(fn: (target: Damageable, result: HitResult, hit: Hit) => void): () => void {
    this.listeners.push(fn);
    return () => {
      const i = this.listeners.indexOf(fn);
      if (i >= 0) this.listeners.splice(i, 1);
    };
  }

  blast(x: number, y: number, radius: number, hit: Hit, clearsProjectiles: boolean): number {
    if (isFlame(hit.kind)) this.igniteNear(x, y, radius);
    let count = 0;
    for (const t of [...this.targets]) {
      if (!t.alive || !t.hurtbox(this.b) || !circleRect(x, y, radius, this.b)) continue;
      if (t.accepts && !t.accepts(hit.kind)) continue;
      if (this.apply(t, hit)) count++;
    }
    if (clearsProjectiles) {
      this.projectiles.forEachActive('enemy', (p) => {
        if ((p.x - x) ** 2 + (p.y - y) ** 2 <= (radius + p.radius) ** 2) this.projectiles.kill(p, true);
      });
    }
    return count;
  }

  mark(area: Rect, key: object): number {
    let set = this.marks.get(key);
    if (!set) {
      set = new Set();
      this.marks.set(key, set);
    }
    let added = 0;
    for (const t of this.targets) {
      if (set.has(t) || !t.alive || !t.countsAsEnemy || !t.hurtbox(this.b) || !overlaps(area, this.b)) continue;
      set.add(t);
      added++;
    }
    return added;
  }

  markedPoints(key: object): Array<{ x: number; y: number }> {
    const out: Array<{ x: number; y: number }> = [];
    for (const t of this.marks.get(key) ?? []) {
      if (t.alive && t.hurtbox(this.b)) out.push({ x: rectCenterX(this.b), y: rectCenterY(this.b) });
    }
    return out;
  }

  strikeMarked(key: object, hit: Hit, onEach?: (x: number, y: number) => void): number {
    const set = this.marks.get(key);
    this.marks.delete(key);
    if (!set) return 0;
    let count = 0;
    for (const t of set) {
      if (!t.alive || !t.hurtbox(this.b)) continue;
      const cx = rectCenterX(this.b);
      const cy = rectCenterY(this.b);
      if (this.apply(t, { ...hit, x: cx - Math.sign(cx - hit.x) * 8, y: cy })) {
        count++;
        onEach?.(cx, cy);
      }
    }
    return count;
  }

  groundWave(x: number, feetY: number, dir: 1 | -1, spec: WaveSpec, hitKind: HitKind): void {
    const r = COMBAT.waveRadius;
    this.projectiles.spawn('wave', 'player', x + dir * 6, feetY - r, dir * spec.speed, 0, spec.damage, spec.lifeMs, r, {
      hitKind,
      knockback: spec.knockback,
      stunMs: spec.stunMs,
      pierce: true,
      hugGround: true,
      tint: spec.color,
    });
  }

  lift(area: Rect): HeldObject | null {
    let best: Liftable | null = null;
    let bestDist = Infinity;
    const cx = rectCenterX(area);
    const cy = rectCenterY(area);
    for (const l of this.liftables) {
      if (!l.liftable || !l.liftBox(this.b) || !overlaps(area, this.b)) continue;
      const d = Math.hypot(rectCenterX(this.b) - cx, rectCenterY(this.b) - cy);
      if (d < bestDist) {
        bestDist = d;
        best = l;
      }
    }
    best?.lift();
    return best;
  }

  hurl(obj: HeldObject, x: number, y: number, vx: number, vy: number, hit: Hit, splash: number): void {
    const l = this.liftables.find((it) => it === obj);
    if (!l) return;
    const heavy = l.impactDamage !== undefined && l.impactDamage > hit.damage ? { ...hit, damage: l.impactDamage } : hit;
    this.thrown.push({ obj: l, x, y, vx, vy, hit: heavy, splash, age: 0, angle: 0, pins: [] });
  }

  /** A thrown object's landing blast: hits everything nearby except the pins it already bowled over. Returns enemies hit. */
  private blastExcept(x: number, y: number, radius: number, hit: Hit, skip: readonly Damageable[]): number {
    let count = 0;
    for (const t of [...this.targets]) {
      if (skip.includes(t) || !t.alive || !t.hurtbox(this.b) || !circleRect(x, y, radius, this.b)) continue;
      if (t.accepts && !t.accepts(hit.kind)) continue;
      if (this.apply(t, hit) && t.countsAsEnemy) count++;
    }
    this.projectiles.forEachActive('enemy', (p) => {
      if ((p.x - x) ** 2 + (p.y - y) ** 2 <= (radius + p.radius) ** 2) this.projectiles.kill(p, true);
    });
    return count;
  }

  gas(x: number, y: number, radius: number, lifeMs: number, hit: Hit): void {
    this.clouds.push({ x, y, radius, life: lifeMs, tick: 0, puff: 0, hit });
  }

  hack(area: Rect, hit: Hit): { x: number; y: number } | null {
    for (const t of this.targets) {
      if (!t.alive || !t.hackable || !t.hurtbox(this.b) || !overlaps(area, this.b)) continue;
      const centre = { x: rectCenterX(this.b), y: rectCenterY(this.b) };
      this.apply(t, { ...hit, hack: true });
      return centre;
    }
    return null;
  }

  /** Stink clouds hanging in the air right now (for tests and tips). */
  get gasClouds(): number {
    return this.clouds.length;
  }

  private updateGas(dtMs: number): void {
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i];
      c.life -= dtMs;
      if (c.life <= 0) {
        this.clouds.splice(i, 1);
        continue;
      }
      c.puff -= dtMs;
      if (c.puff <= 0) {
        c.puff = COMBAT.gas.puffEveryMs;
        this.hooks.onGasPuff?.(c.x, c.y, c.radius);
      }
      c.tick -= dtMs;
      if (c.tick > 0) continue;
      c.tick = COMBAT.gas.tickMs;
      for (const t of [...this.targets]) {
        if (!t.alive || !t.countsAsEnemy || !t.hurtbox(this.b) || !circleRect(c.x, c.y, c.radius, this.b)) continue;
        if (t.accepts && !t.accepts(c.hit.kind)) continue;
        this.apply(t, { ...c.hit, x: c.x, y: c.y });
      }
    }
    // Fireballs flying through a cloud set it off.
    if (this.clouds.length === 0) return;
    this.projectiles.forEachActive('player', (p) => {
      if (!isFlame(p.hitKind)) return;
      if (this.igniteNear(p.x, p.y, p.radius)) this.projectiles.kill(p, true);
    });
  }

  /** Sets off every stink cloud touching the circle. True if any went up. */
  private igniteNear(x: number, y: number, radius: number): boolean {
    let lit = false;
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i];
      if ((c.x - x) ** 2 + (c.y - y) ** 2 > (c.radius + radius) ** 2) continue;
      this.clouds.splice(i, 1);
      lit = true;
      const G = COMBAT.gas.ignite;
      const r = c.radius * G.radiusScale;
      const hits = this.blastExcept(c.x, c.y, r, { damage: G.damage, kind: 'burst', x: c.x, y: c.y + 8, knockback: G.knockback, heavy: true }, []);
      this.hooks.onGasIgnite?.(c.x, c.y, r, hits);
    }
    return lit;
  }

  analyze(area: Rect, weakMs: number, fromX: number, fromY: number): { x: number; y: number } | null {
    let best: Damageable | null = null;
    let bestD = Infinity;
    let bx = 0;
    let by = 0;
    for (const t of this.targets) {
      if (!t.alive || !t.countsAsEnemy || !t.hurtbox(this.b) || !overlaps(area, this.b)) continue;
      const cx = rectCenterX(this.b);
      const cy = rectCenterY(this.b);
      const d = (cx - fromX) ** 2 + (cy - fromY) ** 2;
      if (d >= bestD) continue;
      best = t;
      bestD = d;
      bx = cx;
      by = cy;
    }
    if (!best) return null;
    this.markWeak(best, weakMs);
    return { x: bx, y: by };
  }

  analyzeAround(x: number, y: number, radius: number, weakMs: number): number {
    let n = 0;
    for (const t of this.targets) {
      if (!t.alive || !t.countsAsEnemy || !t.hurtbox(this.b) || !circleRect(x, y, radius, this.b)) continue;
      this.markWeak(t, weakMs);
      n++;
    }
    return n;
  }

  private markWeak(t: Damageable, ms: number): void {
    this.weak.set(t, Math.max(this.weak.get(t) ?? 0, this.clock + ms));
    t.onAnalyzed?.();
  }

  /** Every live weak point: its target's hurtbox centre and how long it has left (the HUD reticles). */
  forEachWeak(fn: (x: number, y: number, leftMs: number) => void): void {
    for (const [t, until] of this.weak) {
      if (!t.alive || until <= this.clock) {
        this.weak.delete(t);
        continue;
      }
      if (t.hurtbox(this.b)) fn(rectCenterX(this.b), rectCenterY(this.b), until - this.clock);
    }
  }

  /** Turns every enemy shot inside the radius around and fires it back outward. Returns how many. */
  reflectAround(x: number, y: number, radius: number, speedMultiplier: number, damage: number): number {
    let count = 0;
    this.projectiles.forEachActive('enemy', (p) => {
      if ((p.x - x) ** 2 + (p.y - y) ** 2 > (radius + p.radius) ** 2) return;
      this.projectiles.redirect(p, Math.atan2(p.y - y, p.x - x), speedMultiplier, damage);
      count++;
    });
    return count;
  }

  /** Something thrown landed at (x, y) (Chapter 10's guards hear it). */
  onThrowLand: ((x: number, y: number) => void) | null = null;

  /** True while something thrown is still in the air. */
  get airborneThrows(): number {
    return this.thrown.length;
  }

  // ------------------------------------------------------------ Per-frame resolution

  update(dtMs: number): void {
    this.clock += dtMs;
    this.projectiles.forEachActive('player', (p) => this.resolvePlayerShot(p));
    this.updateThrown(dtMs);
    this.updateGas(dtMs);

    // Fireballs burn enemy lasers out of the air.
    this.projectiles.forEachActive('player', (shot) => {
      if (shot.kind !== 'fireball') return;
      this.projectiles.forEachActive('enemy', (laser) => {
        if (!shot.active || !laser.active) return;
        if ((shot.x - laser.x) ** 2 + (shot.y - laser.y) ** 2 <= (shot.radius + laser.radius + 2) ** 2) {
          this.projectiles.kill(laser, true);
          this.projectiles.kill(shot, true);
        }
      });
    });

    const player = this.player;
    if (!player || player.dead) return;
    player.hurtbox(this.a);

    this.projectiles.forEachActive('enemy', (p) => {
      if (!circleRect(p.x, p.y, p.radius, this.a)) return;
      // Some forms swallow certain shots (Diamondhead and crystal shards).
      if (player.absorbShot(p.kind)) {
        this.projectiles.kill(p, false);
        return;
      }
      const outcome = player.takeDamage(p.damage, p.x - p.vx * 0.05, 'shot');
      if (outcome.applied) {
        this.projectiles.kill(p, true);
        this.hooks.onPlayerHurt(outcome);
      }
    });

    for (const h of this.hazards) {
      if (!h.active || !h.hitbox(this.b) || !overlaps(this.a, this.b)) continue;
      const outcome = player.takeDamage(h.damage, this.b.x + this.b.w / 2, 'contact');
      if (outcome.applied) {
        h.onHitPlayer?.();
        this.hooks.onPlayerHurt(outcome);
      }
    }
  }

  /** Applies a hit and reports it. True when it landed (hit or kill). */
  private apply(t: Damageable, hit: Hit): boolean {
    const result = this.applyResult(t, hit);
    return result === 'hit' || result === 'killed';
  }

  private applyResult(t: Damageable, hit: Hit): HitResult {
    const until = this.weak.get(t);
    const weak = until !== undefined && until > this.clock && hit.damage > 0;
    const landed = weak ? { ...hit, damage: hit.damage * COMBAT.weakPoint.multiplier } : hit;
    const result = t.takeHit(landed);
    if (result !== 'none') {
      this.hooks.onTargetHit(t, result, landed);
      for (let i = 0; i < this.listeners.length; i++) this.listeners[i](t, result, landed);
    }
    if (weak && (result === 'hit' || result === 'killed')) this.hooks.onWeakHit?.(t, landed);
    return result;
  }

  /** A seed bomb bursts: thorns hit everything round it. */
  private seedBurst(p: Projectile): void {
    const f = p.fuse;
    if (!f) return;
    this.blastExcept(p.x, p.y, f.radius, { damage: f.damage, kind: f.kind, x: p.x, y: p.y + 6, knockback: f.knockback, stunMs: f.stunMs || undefined, shot: p.kind }, []);
  }

  private resolvePlayerShot(p: Projectile): void {
    // A stuck seed bomb waits for its fuse; one still flying bursts on the first thing it touches.
    if (p.fuseLeft > 0) return;
    for (const t of this.targets) {
      if (!p.active) return;
      if (!t.alive || !t.hurtbox(this.b) || !circleRect(p.x, p.y, p.radius, this.b)) continue;
      if (p.fuse) {
        if (!t.countsAsEnemy) continue;
        this.projectiles.burst(p);
        return;
      }
      if (p.pierce && p.hits.includes(t)) continue;
      if (t.accepts && !t.accepts(p.hitKind)) {
        this.projectiles.kill(p, true);
        return;
      }
      const hit: Hit = { damage: p.damage, kind: p.hitKind, x: p.x - Math.sign(p.vx) * 10, y: p.y, knockback: p.knockback, stunMs: p.stunMs || undefined, slowMs: p.slowMs || undefined, shot: p.kind };
      this.apply(t, hit);
      if (p.pierce) p.hits.push(t);
      else this.projectiles.kill(p, true);
    }
  }

  private updateThrown(dtMs: number): void {
    const dt = dtMs / 1000;
    for (let i = this.thrown.length - 1; i >= 0; i--) {
      const th = this.thrown[i];
      th.age += dtMs;
      th.vy += COMBAT.throwGravity * dt;
      th.x += th.vx * dt;
      th.y += th.vy * dt;
      th.angle += Math.sign(th.vx || 1) * COMBAT.throwSpinRadPerSec * dt;
      th.obj.fly(th.x, th.y, th.angle);
      const half = th.obj.height / 2;
      const r = COMBAT.thrownHitRadius;
      let impact = th.age > COMBAT.throwMaxMs || this.world.isSolid(th.x, th.y + half) || this.world.isSolid(th.x + Math.sign(th.vx) * r, th.y);
      if (!impact) {
        for (const t of [...this.targets]) {
          if (t === th.obj.self || !t.alive || th.pins.includes(t) || !t.hurtbox(this.b)) continue;
          if (t.accepts && !t.accepts(th.hit.kind)) continue;
          if (!circleRect(th.x, th.y, r, this.b)) continue;
          // Bowling: ordinary enemies are knocked down like pins and the throw rolls on. Walls, props and bosses stop it.
          if (!t.countsAsEnemy || t.stopsThrows) {
            impact = true;
            break;
          }
          th.pins.push(t);
          this.apply(t, { ...th.hit, x: th.x - th.vx * 0.05, y: th.y });
          th.vx *= COMBAT.bowlingSlowdown;
        }
      }
      if (!impact) continue;
      this.thrown.splice(i, 1);
      this.removeLiftable(th.obj);
      th.obj.shatter(th.x, th.y);
      // The landing blast spares the thrown thing itself (a thrown boss isn't hit twice).
      const spared = th.obj.self ? [...th.pins, th.obj.self] : th.pins;
      const splashHits = this.blastExcept(th.x, th.y, th.splash, { ...th.hit, x: th.x - th.vx * 0.05, y: th.y }, spared);
      this.hooks.onThrowLanded?.(th.pins.filter((p) => p.countsAsEnemy).length + splashHits, th.x, th.y);
      this.onThrowLand?.(th.x, th.y);
    }
  }
}
