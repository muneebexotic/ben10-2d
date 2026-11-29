import { TILE } from '../../../config/constants';
import { ARBALIST, KEEP_ALARM, KEEP_DISTRACT, KEEP_NOISE_MS, KEEP_SIGHT, KEEP_TORCH, SENTINEL, SHIELDBEARER, SQUIRE } from '../../../config/keep';
import { TELL } from '../../../config/tells';
import { KEEP_TEX } from '../../../scenes/preload/cartoon/keep/keepSheets';
import { pace } from '../../../systems/Difficulty';
import { damp } from '../../../systems/Pacing';
import { playSfx } from '../../../systems/audio/Sfx';
import type { Hit } from '../../types';
import { rand } from '../brainKit';
import type { BrainOpts } from '../brains';
import type { Drone, DroneBrain, DroneWorld } from '../Drone';
import { show } from '../magic/kit';
import { faceOf, setFace, walkPhysics } from '../mutants/kit';
import { keepEnv, makeNoise } from './kit';
import { KEEP_SFX } from './sfx';
import { fillRate, fromFront, hearsNoise, inSight, isTakedown, lightFactor, stepSuspicion, type Eye, type Seen } from './sight';

/** The dead torch each guard is on his way to relight. */
const torchFor = new WeakMap<Drone, string>();

/** A guard's lantern cone right now: where his eye is, which way he looks, how far and wide (shared with the systems' drawing). */
export interface GuardView {
  eye: Eye;
  /** 0 calm, 1 suspicious, 2 alerted. */
  mood: 0 | 1 | 2;
}

const eyeScratch: Eye = { x: 0, y: 0, facing: 1, range: KEEP_SIGHT.range, halfAngle: KEEP_SIGHT.halfAngle };
/** Reused every frame (no allocations in the guards' update): Ben's point, the cone handed to the drawing. */
const benScratch: Seen = { x: 0, y: 0 };
const viewScratch: GuardView = { eye: eyeScratch, mood: 0 };
/** No line-of-sight test wired (outside the keep's systems): nothing blocks. */
export const ALWAYS_CLEAR = (): boolean => true;

/**
 * What every Vigil guard shares: his lantern's sight, a suspicion meter that
 * fills while he sees Ben, a look (HUH?) at half, an alert (!) and the alarm
 * at full; investigating noises and dead torches; silent takedowns from
 * behind (or out of hiding) while he hasn't seen Ben. Outside Chapter 10
 * (`keepEnv.active` false) he's alerted from the start: a plain enemy.
 */
abstract class GuardBrain implements DroneBrain {
  abstract readonly kind: 'squire' | 'shieldbearer' | 'arbalist';
  abstract readonly texture: string;
  abstract readonly maxHp: number;
  abstract readonly body: { width: number; height: number };
  readonly walker = true;
  readonly hackable = false;
  readonly organic = { glow: 0xffc86a };

  constructor(protected readonly opts: BrainOpts) {}

  /** Where his lantern sees from (relative to his centre, facing right) and how far and wide. */
  protected abstract eyeAt(d: Drone): Eye;
  /** His fighting once alerted. */
  protected abstract hunt(d: Drone, w: DroneWorld, dtMs: number): void;
  /** His calm routine (patrol, stand post). */
  protected abstract routine(d: Drone, w: DroneWorld, dtMs: number): void;

  /** The cone he sees along this frame (the systems draw it). */
  view(d: Drone): GuardView | null {
    if (!d.alive || d.memo.alert === 1 || d.downed) return null;
    // One shared view (the caller reads it before asking the next guard).
    viewScratch.eye = this.eyeAt(d);
    viewScratch.mood = (d.memo.sus ?? 0) >= KEEP_SIGHT.suspicious ? 1 : 0;
    return viewScratch;
  }

  protected alerted(d: Drone): boolean {
    return d.memo.alert === 1;
  }

  /** He sees Ben: "!", and the alarm (once). */
  protected alert(d: Drone, w: DroneWorld, raise: boolean): void {
    if (d.memo.alert === 1) return;
    d.memo.alert = 1;
    d.memo.sus = 1;
    torchFor.delete(d);
    w.fx.popText(d.x, d.y - d.brain.body.height / 2 - 14, '!', 0xff4a4a);
    playSfx(KEEP_SFX.spotted, 0.8, 0.9 + Math.random() * 0.2);
    if (raise) keepEnv.raiseAlarm?.(d);
    this.toHunt(d);
  }

  protected toHunt(d: Drone): void {
    d.setState('hunt');
  }

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      setFace(d, this.opts.facing ?? 1);
      d.memo.patrol = (this.opts.patrol ?? 0) * TILE;
      d.memo.sus = 0;
      keepEnv.guards.add(d);
      if (!keepEnv.active) d.memo.alert = 1;
    }
    const f = walkPhysics(d, w, dtMs);
    if (d.stunLeft > 0 || d.downed) {
      d.vx = damp(d.vx, 0.6);
      return;
    }
    const p = w.player;
    if (!this.alerted(d)) {
      // The alarm in his ward, or the castle awake: he comes running.
      if (keepEnv.awake || (keepEnv.alarmAt?.(d.x) ?? false)) this.alert(d, w, false);
      else if (w.aggressive && !p.dead) {
        const eye = this.eyeAt(d);
        benScratch.x = p.x;
        benScratch.y = p.centerY;
        const seen = inSight(eye, benScratch, keepEnv.clear ?? ALWAYS_CLEAR);
        const dist = Math.hypot(p.x - eye.x, p.centerY - eye.y);
        const lit = keepEnv.torchlitAt?.(p.x, p.centerY) ?? false;
        const before = d.memo.sus ?? 0;
        d.memo.sus = stepSuspicion(before, seen, keepEnv.hidden || p.cloaked, fillRate(dist, eye.range), keepEnv.visibility, lightFactor(lit), dtMs);
        if (seen && !keepEnv.hidden && !p.cloaked) d.memo.lookX = p.x;
        if (d.memo.sus >= 1) {
          this.alert(d, w, true);
        } else if (d.memo.sus >= KEEP_SIGHT.suspicious) {
          if (before < KEEP_SIGHT.suspicious) {
            w.fx.popText(d.x, d.y - d.brain.body.height / 2 - 12, 'HUH?', 0xffe08a);
            playSfx(KEEP_SFX.huh, 0.6, 0.9 + Math.random() * 0.2);
          }
          d.setState('look');
        }
      }
    }
    if (this.alerted(d)) {
      this.hunt(d, w, dtMs);
      return;
    }
    // A noise he hasn't checked yet (a fight nearby, or something thrown past him) gets him walking over to see,
    // whatever he was doing short of staring at Ben. A new one while he's on his way sends him to the new spot.
    const n = keepEnv.noise;
    if (d.state !== 'look' && hearsNoise(n, d.x, d.y, w.now, d.memo.heardAt ?? -Infinity, KEEP_NOISE_MS)) {
      d.memo.heardAt = n.at;
      d.memo.invX = n.x;
      d.memo.sus = Math.max(d.memo.sus ?? 0, n.distraction ? KEEP_DISTRACT.suspicion : KEEP_ALARM.noise);
      if (n.distraction) w.fx.popText(d.x, d.y - d.brain.body.height / 2 - 12, 'WHAT WAS THAT?', 0xffe08a);
      // A torch he was on his way to relight waits for someone else (or him, later).
      const id = torchFor.get(d);
      if (id) {
        torchFor.delete(d);
        keepEnv.releaseTorch?.(id);
      }
      d.setState('investigate');
      return;
    }
    switch (d.state) {
      case 'look': {
        // Stopped, peering at where he thinks he saw something; turning to face it.
        d.vx = 0;
        setFace(d, (d.memo.lookX ?? d.x) - d.x || faceOf(d));
        show(d, `${this.kind}-${this.lookAnim}`);
        if ((d.memo.sus ?? 0) <= 0.02) d.setState('idle');
        return;
      }
      case 'investigate': {
        const tx = d.memo.invX ?? d.x;
        setFace(d, tx - d.x);
        if (Math.abs(tx - d.x) > 6 && !f.wall && !f.ledge) {
          d.vx = Math.sign(tx - d.x) * this.walkSpeed;
          show(d, `${this.kind}-walk`);
        } else {
          d.vx = 0;
          show(d, `${this.kind}-${this.lookAnim}`);
          if (d.stateT > KEEP_TORCH.relightMs) {
            const id = torchFor.get(d);
            if (id) keepEnv.relight?.(id);
            torchFor.delete(d);
            d.setState('return');
          }
        }
        return;
      }
      case 'return': {
        const tx = d.homeX;
        if (Math.abs(tx - d.x) > 4 && !f.wall) {
          setFace(d, tx - d.x);
          d.vx = Math.sign(tx - d.x) * this.walkSpeed;
          show(d, `${this.kind}-walk`);
        } else {
          setFace(d, this.opts.facing ?? 1);
          d.setState('idle');
        }
        return;
      }
    }
    // Calm: a dark torch gets him walking over to relight it.
    const dead = keepEnv.deadTorch?.(d.x, d.y, KEEP_TORCH.noticeRange) ?? null;
    if (dead) {
      torchFor.set(d, dead.id);
      d.memo.invX = dead.x;
      w.fx.popText(d.x, d.y - d.brain.body.height / 2 - 12, 'WHO PUT THAT OUT?', 0xffe08a);
      d.setState('investigate');
      return;
    }
    this.routine(d, w, dtMs);
  }

  protected abstract readonly walkSpeed: number;
  protected readonly lookAnim: string = 'look';

  harmful(d: Drone): boolean {
    return this.alerted(d) && !d.downed;
  }

  contactDamage(): number {
    return 1;
  }

  /** A silent takedown: his health is gone in one. Otherwise a hit from anyone wakes him up. */
  damageTakenMultiplier(d: Drone, hit: Hit): number {
    if (keepEnv.active && isTakedown({ x: d.x, facing: faceOf(d), suspicion: d.memo.sus ?? 0, alerted: this.alerted(d) }, hit.x, hit.ambush === true)) {
      d.memo.takedown = 1;
      return 999;
    }
    return this.guard(d, hit);
  }

  /** How much of a hit gets through his guard (1: all of it). */
  protected guard(_d: Drone, _hit: Hit): number {
    return 1;
  }

  onHurt(d: Drone, w: DroneWorld): void {
    // A fight carries across the ward's floor (up and down too: the walls hear it).
    makeNoise(d.x, d.y, w.now, KEEP_ALARM.noiseRange, Infinity, false);
    if (!this.alerted(d)) this.alert(d, w, true);
  }

  onRecover(d: Drone): void {
    if (this.alerted(d)) d.setState('hunt');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    keepEnv.guards.delete(d);
    keepEnv.onDown?.(d, d.memo.takedown === 1);
    if (!keepEnv.onDown) w.fx.burst('dust', d.x, d.y, 8);
  }
}

// ---------------------------------------------------------------- The squire

/**
 * A squire: walks his patrol with a lantern at his belt (its cone is what
 * sees), turns at each end; a post guard turns round now and then. Alerted:
 * he closes in, raises his sword with a glint (the tell), and lunges. His
 * buckler blocks light hits from the front (CLANK!); a heavy one breaks his
 * guard and he reels.
 */
export class SquireBrain extends GuardBrain {
  readonly kind = 'squire' as const;
  readonly texture = KEEP_TEX.squire;
  readonly maxHp = SQUIRE.hp;
  readonly body = SQUIRE.body;
  protected readonly walkSpeed = SQUIRE.walkSpeed;

  protected eyeAt(d: Drone): Eye {
    const f = faceOf(d);
    eyeScratch.x = d.x + f * 6;
    eyeScratch.y = d.y - 2;
    eyeScratch.facing = f;
    eyeScratch.range = KEEP_SIGHT.range;
    eyeScratch.halfAngle = KEEP_SIGHT.halfAngle;
    eyeScratch.tilt = 0;
    return eyeScratch;
  }

  protected routine(d: Drone, w: DroneWorld, dtMs: number): void {
    patrolRoutine(d, w, dtMs, this.kind, SQUIRE.walkSpeed, SQUIRE.turnWaitMs);
  }

  protected hunt(d: Drone, w: DroneWorld): void {
    const S = SQUIRE;
    const p = w.player;
    switch (d.state) {
      case 'tell': {
        d.vx = 0;
        show(d, 'squire-tell');
        const f = faceOf(d);
        w.telegraph.zone(f > 0 ? d.x : d.x - S.reach, d.y - 10, S.reach, 18, TELL.vigil, 0.25 + (d.stateT / S.tellMs) * 0.5, 0, f);
        if (d.stateT >= S.tellMs) {
          d.setState('lunge');
          d.memo.landed = 0;
          playSfx(KEEP_SFX.swish, 0.7);
        }
        return;
      }
      case 'lunge': {
        const f = faceOf(d);
        d.vx = f * S.lungeSpeed * (1 - d.stateT / S.lungeMs);
        show(d, 'squire-lunge');
        if (!d.memo.landed && w.punch && Math.abs(p.centerY - d.y) < 18 && (f > 0 ? p.x > d.x - 4 && p.x < d.x + S.reach : p.x < d.x + 4 && p.x > d.x - S.reach)) {
          d.memo.landed = 1;
          w.punch(d.x + f * 12, d.y, S.damage, f * 160);
        }
        if (d.stateT >= S.lungeMs) {
          d.setState('hunt');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
      case 'stagger': {
        d.vx = damp(d.vx, 0.8);
        show(d, 'squire-stagger');
        if (d.stateT >= S.guardBreakMs) d.setState('hunt');
        return;
      }
    }
    // Close in on Ben (or where he was last seen, if he's hidden).
    const tx = p.cloaked || keepEnv.hidden ? (d.memo.lookX ?? p.x) : p.x;
    setFace(d, tx - d.x);
    const dx = Math.abs(tx - d.x);
    if (dx > S.reach * 0.8) {
      d.vx = Math.sign(tx - d.x) * S.chaseSpeed;
      show(d, 'squire-run');
    } else {
      d.vx = 0;
      show(d, 'squire-block');
      if (w.aggressive && !p.dead && w.now >= d.nextActionAt && Math.abs(p.centerY - d.y) < 30) {
        d.setState('tell');
        w.threat(d, w.now + S.tellMs);
      }
    }
  }

  protected override guard(d: Drone, hit: Hit): number {
    if (d.state === 'stagger' || !this.alerted(d) || !fromFront(d.x, faceOf(d), hit.x)) return 1;
    // A heavy hit breaks his guard; light ones ring off the buckler.
    if (hit.heavy || hit.kind === 'smash' || hit.roll || hit.snag) {
      d.setState('stagger');
      return 1;
    }
    blockedPop(d);
    return SQUIRE.guard;
  }
}

// ---------------------------------------------------------------- The shieldbearer

/**
 * A shieldbearer: a tower shield that stops everything from the front, shots
 * included (CLANG!). Heavy hits crack it (three and it's gone); Bramble's
 * snag tears it away. He turns slowly, so behind him is the place to be.
 * Alerted: he plants his shield (the tell: a red lane along the floor), then
 * charges down it; into a wall he's dazed. Without his shield he swings his mace.
 */
export class ShieldbearerBrain extends GuardBrain {
  readonly kind = 'shieldbearer' as const;
  readonly texture = KEEP_TEX.shieldbearer;
  readonly maxHp = SHIELDBEARER.hp;
  readonly body = SHIELDBEARER.body;
  readonly stopsThrows = true;
  protected readonly walkSpeed = SHIELDBEARER.walkSpeed;
  protected override readonly lookAnim = 'idle';

  private shielded(d: Drone): boolean {
    return (d.memo.shield ?? SHIELDBEARER.shieldHp) > 0;
  }

  protected eyeAt(d: Drone): Eye {
    const f = faceOf(d);
    eyeScratch.x = d.x + f * 4;
    eyeScratch.y = d.y - 6;
    eyeScratch.facing = f;
    eyeScratch.range = KEEP_SIGHT.range * 0.85;
    eyeScratch.halfAngle = KEEP_SIGHT.halfAngle;
    eyeScratch.tilt = 0;
    return eyeScratch;
  }

  protected routine(d: Drone, w: DroneWorld, dtMs: number): void {
    patrolRoutine(d, w, dtMs, this.kind, SHIELDBEARER.walkSpeed, SHIELDBEARER.turnWaitMs, this.shielded(d) ? 'idle' : 'bareIdle', this.shielded(d) ? 'walk' : 'bareWalk');
  }

  protected hunt(d: Drone, w: DroneWorld): void {
    const S = SHIELDBEARER;
    const p = w.player;
    const shield = this.shielded(d);
    switch (d.state) {
      case 'plant': {
        d.vx = 0;
        show(d, 'shieldbearer-plant');
        const f = faceOf(d);
        w.telegraph.zone(f > 0 ? d.x : d.x - S.chargeRange, d.y - 16, S.chargeRange, 30, TELL.vigil, 0.2 + (d.stateT / S.tellMs) * 0.5, 0, f);
        if (d.stateT >= S.tellMs) {
          d.setState('charge');
          d.memo.landed = 0;
          d.memo.fromX = d.x;
        }
        return;
      }
      case 'charge': {
        const f = faceOf(d);
        d.vx = f * S.chargeSpeed;
        show(d, 'shieldbearer-charge');
        if (!d.memo.landed && w.punch && Math.abs(p.centerY - d.y) < 22 && Math.abs(p.x - (d.x + f * 10)) < 14) {
          d.memo.landed = 1;
          w.punch(d.x + f * 12, d.y, S.damage, f * 260);
        }
        const wall = w.isSolid(d.x + f * (S.body.width / 2 + 3), d.y);
        if (wall) {
          w.fx.shake(0.006, 160);
          w.fx.burst('dust', d.x + f * 12, d.y, 8);
          playSfx(KEEP_SFX.clang, 0.9, 0.6);
          d.setState('dazed');
        } else if (d.stateT >= S.chargeMs || Math.abs(d.x - (d.memo.fromX ?? d.x)) > S.chargeRange) {
          d.setState('hunt');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
      case 'dazed': {
        d.vx = 0;
        show(d, 'shieldbearer-dazed');
        if (d.stateT >= S.dazedMs) d.setState('hunt');
        return;
      }
      case 'bareTell': {
        d.vx = 0;
        show(d, 'shieldbearer-bareTell');
        const f = faceOf(d);
        w.telegraph.zone(f > 0 ? d.x : d.x - 34, d.y - 14, 34, 26, TELL.vigil, 0.25 + (d.stateT / 620) * 0.5, 0, f);
        if (d.stateT >= 620) {
          d.setState('bareSwing');
          d.memo.landed = 0;
          playSfx(KEEP_SFX.swish, 0.8, 0.8);
        }
        return;
      }
      case 'bareSwing': {
        d.vx = 0;
        show(d, 'shieldbearer-bareSwing');
        const f = faceOf(d);
        if (!d.memo.landed && w.punch && Math.abs(p.centerY - d.y) < 22 && (f > 0 ? p.x > d.x && p.x < d.x + 34 : p.x < d.x && p.x > d.x - 34)) {
          d.memo.landed = 1;
          w.punch(d.x + f * 14, d.y, S.damage, f * 200);
        }
        if (d.stateT >= 320) {
          d.setState('hunt');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
    }
    // He turns slowly: Ben has to stay behind him a moment before he swings round.
    const want = Math.sign(p.x - d.x) || faceOf(d);
    if (want !== faceOf(d)) {
      d.memo.turn = (d.memo.turn ?? 0) + 16;
      if ((d.memo.turn ?? 0) >= S.turnMs) {
        setFace(d, want);
        d.memo.turn = 0;
      }
    } else d.memo.turn = 0;
    const dx = Math.abs(p.x - d.x);
    if (dx > (shield ? S.chargeRange * 0.7 : 30) && want === faceOf(d)) {
      d.vx = want * S.chaseSpeed;
      show(d, shield ? 'shieldbearer-walk' : 'shieldbearer-bareWalk');
      return;
    }
    d.vx = 0;
    show(d, shield ? 'shieldbearer-block' : 'shieldbearer-bareIdle');
    if (w.aggressive && !p.dead && w.now >= d.nextActionAt && want === faceOf(d) && Math.abs(p.centerY - d.y) < 30) {
      d.setState(shield ? 'plant' : 'bareTell');
      w.threat(d, w.now + (shield ? S.tellMs : 620));
    }
  }

  protected override guard(d: Drone, hit: Hit): number {
    if (!this.shielded(d) || d.state === 'dazed' || !fromFront(d.x, faceOf(d), hit.x)) return 1;
    if (hit.snag) {
      // Bramble's snag tears it away.
      d.memo.shield = 0;
      shieldLost(d, 'DISARMED!');
      return 0.5;
    }
    if (hit.heavy || hit.kind === 'smash' || hit.roll) {
      d.memo.shield = (d.memo.shield ?? SHIELDBEARER.shieldHp) - 1;
      if ((d.memo.shield ?? 0) <= 0) shieldLost(d, 'SHIELD BROKEN!');
      else {
        playSfx(KEEP_SFX.clang, 1, 0.7);
        popOver(d, 'CRACK!', 0xffe08a);
      }
      return 0.25;
    }
    blockedPop(d);
    return 0;
  }
}

// ---------------------------------------------------------------- The arbalist

/**
 * An arbalist: stands his post on a wall walk or a gallery, his lantern
 * looking down along where he'd shoot. Alerted: a red line where the bolt
 * will fly (the tell), the bolt, then cranking back. Soft up close.
 */
export class ArbalistBrain extends GuardBrain {
  readonly kind = 'arbalist' as const;
  readonly texture = KEEP_TEX.arbalist;
  readonly maxHp = ARBALIST.hp;
  readonly body = ARBALIST.body;
  protected readonly walkSpeed = 30;
  protected override readonly lookAnim = 'aim';

  protected eyeAt(d: Drone): Eye {
    const f = faceOf(d);
    eyeScratch.x = d.x + f * 8;
    eyeScratch.y = d.y - 4;
    eyeScratch.facing = f;
    eyeScratch.range = KEEP_SIGHT.arbalistRange;
    eyeScratch.halfAngle = KEEP_SIGHT.halfAngle * 0.85;
    // He looks down into the yard below him.
    eyeScratch.tilt = 0.55;
    return eyeScratch;
  }

  protected routine(d: Drone, w: DroneWorld): void {
    d.vx = 0;
    // He turns his watch now and then.
    if (w.now >= (d.memo.turnAt ?? 0)) {
      if (d.memo.turnAt !== undefined && (this.opts.patrol ?? 0) > 0) setFace(d, -faceOf(d));
      d.memo.turnAt = w.now + 4200 + Math.random() * 2000;
    }
    show(d, 'arbalist-idle');
  }

  protected hunt(d: Drone, w: DroneWorld): void {
    const A = ARBALIST;
    const p = w.player;
    d.vx = 0;
    switch (d.state) {
      case 'aim': {
        show(d, 'arbalist-aim');
        if (d.stateT < A.aimMs * 0.7) {
          d.lockX = p.x;
          d.lockY = p.centerY;
        }
        const k = d.stateT / A.aimMs;
        w.telegraph.line(d.x, d.y - 4, d.lockX, d.lockY, TELL.vigil, 0.25 + k * 0.6, k > 0.7 ? 2 : 1);
        if (d.stateT >= A.aimMs) {
          const a = Math.atan2(d.lockY - (d.y - 4), d.lockX - d.x);
          w.projectiles.spawn('keepBolt', 'enemy', d.x + Math.cos(a) * 10, d.y - 4 + Math.sin(a) * 10, Math.cos(a) * A.boltSpeed, Math.sin(a) * A.boltSpeed, A.boltDamage, 1800, 4);
          playSfx(KEEP_SFX.crossbow, 0.9);
          d.setState('reload');
        }
        return;
      }
      case 'reload': {
        show(d, 'arbalist-reload');
        if (d.stateT >= pace.rest(rand(A.reloadMs))) {
          playSfx(KEEP_SFX.crank, 0.5);
          d.setState('hunt');
        }
        return;
      }
    }
    setFace(d, p.x - d.x);
    show(d, 'arbalist-idle');
    if (w.aggressive && !p.dead && Math.hypot(p.x - d.x, p.centerY - d.y) < A.range && (keepEnv.clear?.(d.x, d.y - 4, p.x, p.centerY) ?? true)) {
      d.setState('aim');
      w.threat(d, w.now + A.aimMs);
    }
  }
}

// ---------------------------------------------------------------- The sentinel

/**
 * A sentinel: an empty suit of star-metal armour standing in an alcove,
 * dormant (its visor dark) until an alarm in its ward, the castle waking, or a
 * hit. Then it marches, slow and heavy, draws its halberd back (the tell: a red
 * zone ahead) and sweeps. Light hits glance off; smashes and Upgrade's tech
 * hit full. A machine: Upgrade can take it over.
 */
export class SentinelBrain implements DroneBrain {
  readonly kind = 'sentinel' as const;
  readonly texture = KEEP_TEX.sentinel;
  readonly maxHp = SENTINEL.hp;
  readonly body = SENTINEL.body;
  readonly walker = true;
  readonly stopsThrows = true;

  constructor(private readonly opts: BrainOpts) {}

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const S = SENTINEL;
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      setFace(d, this.opts.facing ?? 1);
      keepEnv.guards.add(d);
      if (!keepEnv.active) d.memo.awake = 1;
    }
    walkPhysics(d, w, dtMs);
    if (d.stunLeft > 0 || d.downed) {
      d.vx = 0;
      return;
    }
    const p = w.player;
    if (d.memo.awake !== 1) {
      d.vx = 0;
      show(d, 'sentinel-dormant');
      if (keepEnv.awake || (keepEnv.alarmAt?.(d.x) ?? false)) this.wake(d, w);
      return;
    }
    switch (d.state) {
      case 'wake': {
        show(d, 'sentinel-wake');
        if (d.stateT >= S.wakeMs) d.setState('idle');
        return;
      }
      case 'tell': {
        d.vx = 0;
        show(d, 'sentinel-tell');
        const f = faceOf(d);
        w.telegraph.zone(f > 0 ? d.x - 6 : d.x - S.reach + 6, d.y - 16, S.reach, 30, TELL.vigil, 0.25 + (d.stateT / S.tellMs) * 0.5, 0, f);
        if (d.stateT >= S.tellMs) {
          d.setState('sweep');
          d.memo.landed = 0;
          playSfx(KEEP_SFX.swish, 1, 0.6);
        }
        return;
      }
      case 'sweep': {
        d.vx = 0;
        show(d, 'sentinel-sweep');
        const f = faceOf(d);
        if (!d.memo.landed && w.punch && Math.abs(p.centerY - d.y) < 24 && (f > 0 ? p.x > d.x - 6 && p.x < d.x + S.reach : p.x < d.x + 6 && p.x > d.x - S.reach)) {
          d.memo.landed = 1;
          w.punch(d.x + f * 16, d.y, S.damage, f * 240);
        }
        if (d.stateT >= S.sweepMs) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
    }
    setFace(d, p.x - d.x);
    if (Math.abs(p.x - d.x) > S.reach * 0.75) {
      d.vx = Math.sign(p.x - d.x) * S.walkSpeed;
      show(d, 'sentinel-walk');
      if (Math.random() < 0.02) playSfx(KEEP_SFX.clank, 0.3, 0.8 + Math.random() * 0.3);
    } else {
      d.vx = 0;
      show(d, 'sentinel-idle');
      if (w.aggressive && !p.dead && w.now >= d.nextActionAt && Math.abs(p.centerY - d.y) < 34) {
        d.setState('tell');
        w.threat(d, w.now + S.tellMs);
      }
    }
  }

  private wake(d: Drone, w: DroneWorld): void {
    d.memo.awake = 1;
    d.setState('wake');
    w.fx.burst('spark', d.x, d.y - 10, 6);
    playSfx(KEEP_SFX.wake, 0.8);
  }

  harmful(d: Drone): boolean {
    return d.memo.awake === 1 && !d.downed && d.state !== 'wake';
  }

  contactDamage(): number {
    return SENTINEL.contactDamage;
  }

  damageTakenMultiplier(_d: Drone, hit: Hit): number {
    return hit.kind === 'smash' || hit.kind === 'tech' || hit.heavy || hit.roll ? 1 : SENTINEL.armour;
  }

  onHurt(d: Drone, w: DroneWorld): void {
    if (d.memo.awake !== 1) this.wake(d, w);
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    keepEnv.guards.delete(d);
    keepEnv.onDown?.(d, false);
    w.fx.burst('spark', d.x, d.y, 10);
    w.fx.burst('debris', d.x, d.y, 8);
  }
}

// ---------------------------------------------------------------- Shared

/** Walk the patrol (home +- its length, a wait at each end), or stand the post and turn round now and then. */
function patrolRoutine(d: Drone, w: DroneWorld, _dtMs: number, kind: string, speed: number, waitMs: readonly [number, number], idle = 'idle', walk = 'walk'): void {
  const len = d.memo.patrol ?? 0;
  if (d.state === 'wait') {
    d.vx = 0;
    show(d, `${kind}-${idle}`);
    if (w.now >= d.nextActionAt) {
      setFace(d, -faceOf(d));
      d.setState('idle');
    }
    return;
  }
  if (len <= 0) {
    // A post: stand, and turn round every so often (a rhythm to read and slip past).
    d.vx = 0;
    show(d, `${kind}-${idle}`);
    if (d.state !== 'post') {
      d.setState('post');
      d.nextActionAt = w.now + 3600 + Math.random() * 2400;
    } else if (w.now >= d.nextActionAt) {
      setFace(d, -faceOf(d));
      d.nextActionAt = w.now + 3600 + Math.random() * 2400;
    }
    return;
  }
  const f = faceOf(d);
  const atEnd = (f > 0 && d.x >= d.homeX + len) || (f < 0 && d.x <= d.homeX - len);
  if (atEnd) {
    d.vx = 0;
    d.setState('wait');
    d.nextActionAt = w.now + rand(waitMs);
    return;
  }
  d.vx = f * speed;
  show(d, `${kind}-${walk}`);
}

function popOver(d: Drone, text: string, color: number): void {
  const now = d.memo.popAt ?? 0;
  const t = performance.now();
  if (t < now) return;
  d.memo.popAt = t + 400;
  keepEnv.pop?.(d.x, d.y - d.brain.body.height / 2 - 10, text, color);
}

function blockedPop(d: Drone): void {
  popOver(d, d.brain.kind === 'shieldbearer' ? 'CLANG!' : 'CLANK!', 0xc8d0e8);
  playSfx(KEEP_SFX.clang, 0.7, 0.9 + Math.random() * 0.2);
}

function shieldLost(d: Drone, text: string): void {
  popOver(d, text, 0x9aff6a);
  playSfx(KEEP_SFX.clang, 1, 0.5);
  keepEnv.dropShield?.(d.x, d.y, faceOf(d));
}
