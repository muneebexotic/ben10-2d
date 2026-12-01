import { BRAMBLE } from '../../config/aliens/bramble';
import { FX } from '../../config/constants';
import type { Hit, Rect } from '../../entities/types';
import type { AbilityContext, FormAbilities, ShotSpec } from '../types';
import { BRAMBLE_COLORS as C } from './art';
import { lashCrack, rootCreak, seedPop, snagRip, thornBurst, vineCatch, vineRelease } from './audio';
import { stepSwing, swingFrom, type SwingState } from './swing';
import { nextRepeat, repeatReady } from '../../systems/Pacing';

const L = BRAMBLE.lash;
const SD = BRAMBLE.seed;
const SW = BRAMBLE.swing;
const RT = BRAMBLE.root;
const SI = BRAMBLE.swapIn;
const LI = BRAMBLE.light;

/**
 * Bramble: J is a long thorn lash (hold for a chain; every third is a SNAG
 * that yanks light foes in and tears shields away). K lobs a seed bomb that
 * sticks and bursts into thorns. Jump in mid-air catches the nearest grapple
 * ring in reach and he swings (left/right pump, up/down climbs, Jump lets go
 * with a fling). Down held standing still roots him into a shrub nothing sees;
 * attacking out of it is an AMBUSH. Swapping in, brambles burst round him.
 */
export class BrambleAbilities implements FormAbilities {
  private lashes = 0;
  private nextLashAt = 0;
  private lashAnimLeft = 0;
  private snag = false;
  /** The lash's whip as drawn: out to its tip and back over the lash's pose (up: overhead). */
  private whipUp = false;
  private nextSeedAt = 0;
  private seedAnimLeft = 0;
  private swing: SwingState | null = null;
  private downMs = 0;
  private rooted = false;
  private unrootLeft = 0;
  /** The next attack comes out of the shrub (an ambush). */
  private ambushReady = false;
  private readonly area: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private readonly hit: Hit = { damage: 0, kind: 'melee', x: 0, y: 0, knockback: 0 };
  private readonly seedSpec: ShotSpec = {
    kind: 'seed',
    speed: SD.speed,
    damage: 0,
    lifetimeMs: SD.lifeMs,
    radius: SD.radius,
    knockback: 0,
    hitKind: 'melee',
    gravity: SD.gravity,
    fuse: { ms: SD.fuseMs, radius: SD.burstRadius, damage: SD.damage, knockback: SD.knockback, stunMs: SD.stunMs, kind: 'melee', color: SD.color },
  };
  private seedTimes: number[] = [];

  update(ctx: AbilityContext, dt: number): void {
    const { player, fx, controls } = ctx;
    this.lashAnimLeft = Math.max(0, this.lashAnimLeft - dt);
    this.seedAnimLeft = Math.max(0, this.seedAnimLeft - dt);
    this.unrootLeft = Math.max(0, this.unrootLeft - dt);
    fx.frameLight(player.x, player.y - 16, LI.radius, LI.color, this.rooted ? LI.intensity * 0.3 : LI.intensity);

    if (this.lashAnimLeft > 0) this.drawWhip(ctx);
    if (this.swing) {
      this.updateSwing(ctx, dt);
      return;
    }
    if (!ctx.inputEnabled) {
      if (this.rooted) this.unroot(ctx, false);
      this.downMs = 0;
      return;
    }

    // ROOT: Down held standing still on the ground.
    const still = player.grounded && Math.abs(player.vx) < 8 && !controls.left && !controls.right;
    if (!this.rooted) {
      this.downMs = controls.down && still && !player.swimming ? this.downMs + dt : 0;
      if (this.downMs >= RT.holdMs) this.root(ctx);
    } else if (controls.left || controls.right || controls.jumpPressed || !player.grounded || player.swimming) {
      this.unroot(ctx, true);
    }

    if (controls.attackHeld && repeatReady(ctx.now, this.nextLashAt)) this.lash(ctx, dt);
    if (controls.specialPressed && ctx.now >= this.nextSeedAt) this.throwSeed(ctx);
  }

  // ------------------------------------------------------------ J: the thorn lash

  private lash(ctx: AbilityContext, dt: number): void {
    const { player, combat, fx, controls } = ctx;
    const ambush = this.rooted || this.ambushReady;
    if (this.rooted) this.unroot(ctx, false);
    this.ambushReady = false;
    this.lashes++;
    this.snag = this.lashes % L.chain === 0;
    this.nextLashAt = nextRepeat(this.nextLashAt, ctx.now, L.intervalMs * (this.snag ? L.snagRecover : 1), dt);
    this.lashAnimLeft = this.snag ? L.snagAnimMs : L.animMs;
    const f = player.facing;
    const up = controls.up;
    this.whipUp = up;
    const a = this.area;
    if (up) {
      a.x = f > 0 ? player.x - 6 : player.x - L.upReach + 6;
      a.y = player.y - 22 - L.upHeight;
      a.w = L.upReach;
      a.h = L.upHeight;
    } else {
      a.x = f > 0 ? player.x + 4 : player.x - L.reach - 4;
      a.y = player.y - 22 - L.height / 2;
      a.w = L.reach;
      a.h = L.height;
    }
    const h = this.hit;
    h.damage = (this.snag ? L.snagDamage : L.damage) * (ambush ? RT.ambushMultiplier : 1);
    h.kind = 'melee';
    h.x = player.x;
    h.y = player.centerY;
    h.knockback = this.snag ? L.snagPull : L.knockback;
    h.heavy = false;
    h.stunMs = this.snag ? L.snagStunMs : undefined;
    h.ambush = ambush || undefined;
    h.snag = this.snag || undefined;
    const hits = combat.melee(a, h);
    // The whip's crack: a streak along it, thorns flying off its tip.
    const tipX = up ? player.x + f * (L.upReach - 8) : player.x + f * (L.reach + 2);
    const tipY = up ? player.y - 22 - L.upHeight + 6 : player.y - 22;
    fx.trail('leaf', tipX, tipY, 2);
    if (hits > 0) {
      fx.hitStop(this.snag || ambush ? L.snagHitStopMs : L.hitStopMs);
      fx.burst('leaf', tipX, tipY, this.snag ? 8 : 4);
      if (ambush) {
        fx.popText(player.x + f * 16, player.y - 40, 'AMBUSH!', C.berryLight);
        fx.shake(FX.shakeLight, 120);
      } else if (this.snag) fx.popText(tipX, tipY - 12, 'SNAG!', C.mossLight);
    }
    ctx.sfx(this.snag ? snagRip : lashCrack, this.snag ? 1 : 0.75, this.snag ? 1 : 0.95 + Math.random() * 0.15);
    ctx.notify(ambush ? 'ambush' : this.snag ? 'snag' : 'lash');
  }

  /** The vine whip: from his hand out to the lash's reach and back, a crack of leaves at full stretch. */
  private drawWhip(ctx: AbilityContext): void {
    const { player, fx } = ctx;
    const total = this.snag ? L.snagAnimMs : L.animMs;
    const t = 1 - this.lashAnimLeft / total;
    // Out fast, back slower: full length at a third of the way.
    const out = t < 0.33 ? t / 0.33 : 1 - (t - 0.33) / 0.67;
    const f = player.facing;
    const hx = player.x + f * 5;
    const hy = player.y - 22;
    const reach = (this.whipUp ? L.upReach : L.reach) * out;
    const tx = this.whipUp ? hx + f * reach * 0.55 : hx + f * reach;
    const ty = this.whipUp ? hy - reach * 0.85 : hy - Math.sin(out * Math.PI) * 4;
    if (reach > 4) fx.rope(hx, hy, tx, ty, BRAMBLE.swing.color, this.snag ? 2.2 : 1.6);
  }

  // ------------------------------------------------------------ K: seed bombs

  private throwSeed(ctx: AbilityContext): void {
    const { player, combat } = ctx;
    if (this.rooted) {
      this.unroot(ctx, false);
      this.ambushReady = true;
    }
    // A handful live at once; the oldest is forgotten when a fourth goes (its burst still comes).
    this.seedTimes = this.seedTimes.filter((t) => ctx.now - t < SD.lifeMs);
    if (this.seedTimes.length >= SD.maxLive) return;
    this.seedTimes.push(ctx.now);
    this.nextSeedAt = ctx.now + SD.cooldownMs;
    this.seedAnimLeft = 220;
    const f = player.facing;
    const lift = ctx.controls.up ? SD.upAngle : SD.angle;
    const angle = f > 0 ? -lift : Math.PI + lift;
    combat.shoot(this.seedSpec, player.x + f * 6, player.y - 30, angle);
    ctx.sfx(seedPop, 0.8, 0.95 + Math.random() * 0.15);
    ctx.notify('seed');
  }

  // ------------------------------------------------------------ Down: root into a shrub

  private root(ctx: AbilityContext): void {
    this.rooted = true;
    this.downMs = 0;
    ctx.player.setVelocityX(0);
    ctx.player.squash(1.2, 0.8);
    ctx.fx.burst('leaf', ctx.player.x, ctx.player.y - 6, 6);
    ctx.sfx(rootCreak, 0.8);
    ctx.notify('root');
  }

  private unroot(ctx: AbilityContext, slow: boolean): void {
    this.rooted = false;
    this.downMs = 0;
    if (slow) this.unrootLeft = RT.unrootMs;
    ctx.player.squash(0.9, 1.12);
    ctx.fx.burst('leaf', ctx.player.x, ctx.player.y - 10, 3);
    ctx.sfx(rootCreak, 0.5, 1.3);
  }

  // ------------------------------------------------------------ Mid-air: the vine swing

  tryAirJump(ctx: AbilityContext): boolean {
    if (this.swing || ctx.player.swimming) return false;
    const { player, world } = ctx;
    const hand = player.y - SW.handY;
    const ring = world.grapple(player.x, hand, SW.reach, player.facing);
    if (!ring) return false;
    this.swing = swingFrom(ring.x, ring.y, player.x, hand, player.vx, player.vy, ctx.now, SW);
    if (this.rooted) this.rooted = false;
    player.squash(0.9, 1.1);
    ctx.fx.burst('leaf', ring.x, ring.y, 5);
    ctx.sfx(vineCatch, 0.9, 0.95 + Math.random() * 0.1);
    ctx.notify('swing');
    return true;
  }

  private updateSwing(ctx: AbilityContext, dt: number): void {
    const s = this.swing;
    if (!s) return;
    const { player, controls, fx } = ctx;
    const hand = player.y - SW.handY;
    // Where he actually is (a wall may have stopped him): the rope follows the body.
    const input = ctx.inputEnabled ? (controls.left === controls.right ? 0 : controls.left ? -1 : 1) : 0;
    const climb = ctx.inputEnabled ? (controls.up === controls.down ? 0 : controls.up ? -1 : 1) : 0;
    const blocked = (player.blockedLeft && s.omega * Math.cos(s.theta) < 0) || (player.blockedRight && s.omega * Math.cos(s.theta) > 0);
    const out = stepSwing(s, { x: player.x, y: hand, blocked }, input, climb, dt, SW);
    player.setVelocity(out.vx, out.vy);
    if (input !== 0) player.setFacing(input as 1 | -1);
    fx.rope(player.x + player.facing * 3, hand, s.ax, s.ay, SW.color, 1.6);
    const letGo = (ctx.inputEnabled && controls.jumpPressed && ctx.now - s.since > SW.graceMs) || ctx.now - s.since > SW.maxMs || (player.grounded && out.vy >= 0) || player.swimming;
    if (letGo) this.release(ctx, !player.grounded && !player.swimming);
  }

  private release(ctx: AbilityContext, fling: boolean): void {
    const s = this.swing;
    if (!s) return;
    this.swing = null;
    const { player } = ctx;
    if (fling) {
      // Off the end of the swing: its speed carries, and a hop.
      const tx = Math.cos(s.theta) * s.omega * s.length;
      const ty = -Math.sin(s.theta) * s.omega * s.length;
      player.launch(Math.min(ty * SW.fling, 0) - SW.flingHop, false);
      player.setVelocityX(tx * SW.fling);
      if (Math.abs(tx) > 40) player.setFacing(tx > 0 ? 1 : -1);
      ctx.fx.burst('leaf', player.x, player.y - 20, 4);
      ctx.sfx(vineRelease, 0.8);
      ctx.notify('fling');
    }
  }

  onSwapIn(ctx: AbilityContext): void {
    const { player, combat, fx } = ctx;
    const h = this.hit;
    h.damage = SI.damage;
    h.kind = 'melee';
    h.x = player.x;
    h.y = player.y - 4;
    h.knockback = SI.knockback;
    h.heavy = false;
    h.stunMs = SI.stunMs;
    h.ambush = undefined;
    h.snag = undefined;
    const hits = combat.blast(player.x, player.y - 10, SI.radius, h, true);
    if (player.grounded) fx.spikes(player.x, player.y, SI.radius, C.vine);
    fx.burst('leaf', player.x, player.y - 12, 14);
    fx.popText(player.x, player.y - 40, 'THORNS!', C.mossLight);
    fx.shake(FX.shakeLight, 120);
    ctx.sfx(thornBurst, 1);
    ctx.notify(hits > 0 ? 'swapStrike' : 'swap');
  }

  onExit(ctx: AbilityContext): void {
    this.swing = null;
    this.rooted = false;
    void ctx;
  }

  locksMovement(): boolean {
    return this.swing !== null || this.rooted;
  }

  speedMultiplier(): number {
    if (this.unrootLeft > 0) return 0.3;
    return this.lashAnimLeft > 0 ? 0.6 : 1;
  }

  gravityScale(): number | null {
    return this.swing ? 0 : null;
  }

  /** Rooted, nothing sees him: enemies lose track (like a ghost holding still). */
  cloaked(): boolean {
    return this.rooted;
  }

  /** Rooted into a shrub, or swinging (the keep's guards read these). */
  hidden(): boolean {
    return this.rooted;
  }

  swinging(): boolean {
    return this.swing !== null;
  }

  animOverride(): string | null {
    if (this.rooted) return 'root';
    if (this.swing) return 'swing';
    if (this.lashAnimLeft > 0) return this.snag ? 'snag' : this.lashes % 2 ? 'lashA' : 'lashB';
    if (this.seedAnimLeft > 0) return 'throw';
    return null;
  }
}
