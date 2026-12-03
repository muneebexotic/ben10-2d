import { ZENITH } from '../../config/aliens/zenith';
import { FX } from '../../config/constants';
import type { Hit, Rect } from '../../entities/types';
import { repeatReady, nextRepeat } from '../../systems/Pacing';
import type { AbilityContext, FormAbilities, ShotSpec } from '../types';
import { ZENITH_COLORS as C } from './art';
import { novaFire, novaHum, orbitThrow, sunfistHit } from './audio';

const SF = ZENITH.sunfist;
const OR = ZENITH.orbit;
const NV = ZENITH.nova;
const LI = ZENITH.light;

/**
 * ZENITH: J is SUNFIST (a jab, a cross and a lunging haymaker; hold to keep the combo going). K tapped throws
 * ORBIT, a ring of light that flies out and comes back, hitting on both legs. K held charges the core; releasing
 * fires NOVA, a beam out of the chest that hits harder the longer it charged.
 */
export class ZenithAbilities implements FormAbilities {
  private step = 0;
  private nextPunchAt = 0;
  private lastPunchAt = -Infinity;
  private animLeft = 0;
  private anim: string | null = null;
  private nextOrbitAt = 0;
  /** K held this long (ms); -1 when K isn't down. */
  private holdMs = -1;
  private nextHumAt = 0;
  private readonly area: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private readonly hit: Hit = { damage: 0, kind: 'melee', x: 0, y: 0, knockback: 0 };
  private readonly ring: ShotSpec = {
    kind: 'orbit',
    speed: OR.speed,
    damage: OR.damage,
    lifetimeMs: OR.lifeMs,
    radius: OR.radius,
    knockback: OR.knockback,
    hitKind: 'burst',
    pierce: true,
    returnMs: OR.outMs,
  };

  update(ctx: AbilityContext, dt: number): void {
    const { player, fx, controls } = ctx;
    this.animLeft = Math.max(0, this.animLeft - dt);
    if (this.animLeft === 0) this.anim = null;
    const k = this.charge();
    fx.frameLight(player.x, player.y - NV.atY, LI.radius * (1 + k * 0.6), LI.color, LI.intensity * (0.7 + k * 0.6));
    fx.frameLight(player.x, player.y - LI.haloY, LI.radius * 0.5, LI.color, LI.intensity * 0.5);

    if (!ctx.inputEnabled) {
      this.holdMs = -1;
      return;
    }
    if ((controls.attackPressed || controls.attackHeld) && this.holdMs < NV.minMs && repeatReady(ctx.now, this.nextPunchAt)) this.punch(ctx, dt);

    if (controls.specialPressed) this.holdMs = 0;
    if (this.holdMs >= 0) {
      if (controls.specialHeld) {
        this.holdMs += dt;
        if (this.holdMs >= NV.minMs) this.charging(ctx);
      } else {
        // Released (or let go some other way): a tap throws the ring, a hold fires the core.
        const held = this.holdMs;
        this.holdMs = -1;
        if (held < NV.minMs) this.throwRing(ctx);
        else this.nova(ctx, Math.min(1, (held - NV.minMs) / (NV.chargeMs - NV.minMs)));
      }
    }
  }

  // ------------------------------------------------------------ J: SUNFIST

  private punch(ctx: AbilityContext, dt: number): void {
    const { player, combat, fx } = ctx;
    if (ctx.now - this.lastPunchAt > SF.comboMs) this.step = 0;
    const i = this.step;
    const last = i === 2;
    const f = player.facing;
    const reach = last ? SF.lastReach : SF.reach;
    const a = this.area;
    a.x = f > 0 ? player.x + 8 : player.x - 8 - reach;
    a.y = player.y - SF.atY - SF.height / 2;
    a.w = reach;
    a.h = SF.height;
    const h = this.hit;
    h.damage = SF.damage[i];
    h.kind = 'melee';
    h.x = player.x;
    h.y = player.y - SF.atY;
    h.knockback = SF.knockback[i];
    h.heavy = last;
    const n = combat.melee(a, h);
    const fx0 = player.x + f * (reach * 0.8);
    const fy0 = player.y - SF.atY;
    if (n > 0) {
      fx.hitStop(SF.hitStopMs[i]);
      fx.burst('gold', fx0, fy0, last ? 10 : 5);
      if (last) {
        fx.ring(fx0, fy0, C.star, 26, 220);
        fx.shake(FX.shakeMedium, 160);
      }
    } else {
      fx.trail('gold', fx0, fy0, 2);
    }
    if (last) player.setVelocityX(f * SF.lunge);
    ctx.sfx(sunfistHit, n > 0 ? 1 : 0.6, SF.pitch[i]);
    ctx.notify('sunfist');
    this.anim = i === 0 ? 'fistA' : i === 1 ? 'fistB' : 'fistC';
    this.animLeft = SF.animMs;
    this.lastPunchAt = ctx.now;
    this.nextPunchAt = nextRepeat(this.nextPunchAt, ctx.now, last ? SF.intervalMs * 1.5 : SF.intervalMs, dt);
    this.step = (i + 1) % 3;
  }

  // ------------------------------------------------------------ K: ORBIT and NOVA

  private throwRing(ctx: AbilityContext): void {
    if (ctx.now < this.nextOrbitAt) return;
    const { player, combat, fx } = ctx;
    const f = player.facing;
    const x = player.x + f * 20;
    const y = player.y - OR.atY;
    combat.shoot(this.ring, x, y, f > 0 ? 0 : Math.PI);
    fx.flash(player.x, player.y - LI.haloY, C.halo, 18, 120);
    ctx.sfx(orbitThrow, 1, 1);
    ctx.notify('orbit');
    this.anim = 'throw';
    this.animLeft = OR.animMs;
    this.nextOrbitAt = ctx.now + OR.cooldownMs;
  }

  private charging(ctx: AbilityContext): void {
    const { player, fx } = ctx;
    const k = this.charge();
    const cx = player.x + player.facing * 3;
    const cy = player.y - NV.atY;
    fx.stream('gold', cx - player.facing * 26, cy - 14 + Math.random() * 28, 0.5 + k);
    player.glow(C.core, 0.15 + k * 0.35);
    if (ctx.now >= this.nextHumAt) {
      ctx.sfx(novaHum, 0.8, 1 + k);
      this.nextHumAt = ctx.now + NV.humEveryMs;
      if (k >= 1) fx.ring(cx, cy, C.star, 20, 200);
    }
  }

  private nova(ctx: AbilityContext, k: number): void {
    const { player, combat, fx, world } = ctx;
    const f = player.facing;
    const x0 = player.x + f * 12;
    const y = player.y - NV.atY;
    // The beam stops at the first wall.
    let len: number = NV.length;
    for (let d = NV.step; d <= NV.length; d += NV.step) {
      if (world.isSolid(x0 + f * d, y)) {
        len = d;
        break;
      }
    }
    const x1 = x0 + f * len;
    const a = this.area;
    a.x = Math.min(x0, x1);
    a.y = y - NV.height / 2;
    a.w = len;
    a.h = NV.height;
    const h = this.hit;
    h.damage = NV.minDamage + (NV.damage - NV.minDamage) * k;
    h.kind = 'burst';
    h.x = player.x;
    h.y = y;
    h.knockback = NV.knockback * (0.5 + k * 0.5);
    h.heavy = k >= 1;
    const n = combat.melee(a, h);
    fx.beam(x0, y, x1, y, C.core, 10 + k * 14, NV.beamMs);
    fx.beam(x0, y, x1, y, C.coreHot, 4 + k * 6, NV.beamMs * 0.8);
    fx.flash(x0, y, C.core, 30 + k * 30, 160);
    fx.burst('gold', x1, y, 8 + Math.round(k * 10));
    fx.shake(k >= 1 ? FX.shakeHeavy : FX.shakeMedium, 200 + k * 150);
    if (n > 0) fx.hitStop(NV.hitStopMs * (0.5 + k * 0.5));
    if (k >= 1) fx.popText(player.x, player.y - LI.haloY - 16, 'NOVA!', C.star);
    player.setVelocityX(-f * 60 * k);
    ctx.sfx(novaFire, 0.7 + k * 0.3, 1.2 - k * 0.3);
    ctx.notify('nova');
    this.anim = 'nova';
    this.animLeft = NV.animMs;
  }

  /** How charged the core is, 0..1 (0 when K isn't held past a tap). */
  private charge(): number {
    if (this.holdMs < NV.minMs) return 0;
    return Math.min(1, (this.holdMs - NV.minMs) / (NV.chargeMs - NV.minMs));
  }

  // ------------------------------------------------------------ the rest

  onSwapIn(ctx: AbilityContext): void {
    const { player, combat, fx } = ctx;
    const S = ZENITH.swapIn;
    const h = this.hit;
    h.damage = S.damage;
    h.kind = 'burst';
    h.x = player.x;
    h.y = player.y - NV.atY;
    h.knockback = S.knockback;
    h.heavy = true;
    const hits = combat.blast(player.x, player.y - NV.atY, S.radius, h, true);
    ctx.notify(hits > 0 ? 'swapStrike' : 'swap');
    fx.ring(player.x, player.y - NV.atY, C.star, S.radius, 320);
    fx.burst('gold', player.x, player.y - NV.atY, 14);
  }

  onLand(ctx: AbilityContext, impact: number): void {
    if (impact < ZENITH.heavyLanding) return;
    ctx.fx.burst('dust', ctx.player.x, ctx.player.y, 8);
    ctx.fx.shake(FX.shakeLight, 140);
    ctx.sfx('land', 1, 0.6);
  }

  onExit(): void {
    this.holdMs = -1;
  }

  speedMultiplier(): number {
    return this.holdMs >= NV.minMs ? NV.chargeSpeed : 1;
  }

  locksMovement(): boolean {
    return this.anim === 'nova';
  }

  animOverride(): string | null {
    if (this.anim) return this.anim;
    return this.holdMs >= NV.minMs ? 'charge' : null;
  }
}
