import { ANVIL, BELLOWS, LAMPLIGHTER, LANTERN_PULSE, TINKER } from '../../../config/lantern';
import { TELL } from '../../../config/tells';
import { LANTERN_TEX } from '../../../scenes/preload/cartoon/lantern/lanternSheets';
import { pace } from '../../../systems/Difficulty';
import { damp } from '../../../systems/Pacing';
import { playSfx } from '../../../systems/audio/Sfx';
import type { Hit } from '../../types';
import { rand } from '../brainKit';
import type { BrainOpts } from '../brains';
import type { Drone, DroneBrain, DroneWorld } from '../Drone';
import { show } from '../magic/kit';
import { faceOf, notices, patrol, setFace, walkPhysics } from '../mutants/kit';
import { lanternEnv } from './kit';
import { LANTERN_SFX } from './sfx';

/**
 * Chapter 11's machines (original designs). They keep the Lantern; the watch's
 * pulse tells every machine in earshot where Ben stood, and they head there.
 */

/** A pulse this machine hasn't reacted to yet, close enough to hear: it heads for where Ben stood. */
function hearPulse(d: Drone, w: DroneWorld): boolean {
  const P = lanternEnv.pulse;
  if (P.id === 0 || d.memo.heard === P.id) return false;
  d.memo.heard = P.id;
  if (Math.abs(P.x - d.x) > LANTERN_PULSE.heardPx || Math.abs(P.y - d.y) > LANTERN_PULSE.heardPx) return false;
  d.memo.goX = P.x;
  d.memo.goUntil = w.now + LANTERN_PULSE.chaseMs;
  w.fx.popText(d.x, d.y - d.brain.body.height / 2 - 12, '!', 0xff4a4a);
  playSfx(LANTERN_SFX.beep, 0.5, 0.9 + Math.random() * 0.2);
  return true;
}

/** Heading for the last pulse it heard (while that lasts). */
function chasingPulse(d: Drone, w: DroneWorld): boolean {
  return (d.memo.goUntil ?? 0) > w.now && Math.abs((d.memo.goX ?? d.x) - d.x) > 10;
}

function fromFront(d: Drone, hitX: number): boolean {
  return Math.sign(hitX - d.x) === faceOf(d) || Math.abs(hitX - d.x) < 2;
}

function heavy(hit: Hit): boolean {
  return hit.heavy === true || hit.kind === 'smash' || hit.kind === 'tech' || hit.roll === true;
}

// ---------------------------------------------------------------- The tinker

/** Spider-legged repair bots in threes: scuttle to the last pulse, crouch (red lens), then hop at Ben. */
export class TinkerBrain implements DroneBrain {
  readonly kind = 'tinker' as const;
  readonly texture = LANTERN_TEX.tinker;
  readonly maxHp = TINKER.hp;
  readonly body = TINKER.body;
  readonly walker = true;

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const S = TINKER;
    const f = walkPhysics(d, w, dtMs);
    if (d.stunLeft > 0 || d.downed) {
      d.vx = 0;
      show(d, 'tinker-dazed');
      return;
    }
    hearPulse(d, w);
    const p = w.player;
    switch (d.state) {
      case 'crouch': {
        d.vx = 0;
        show(d, 'tinker-crouch');
        const k = d.stateT / S.crouchMs;
        const face = faceOf(d);
        w.telegraph.zone(face > 0 ? d.x : d.x - S.reach, d.y - 18, S.reach, 26, TELL.lantern, 0.2 + k * 0.5, 0, face);
        if (d.stateT >= S.crouchMs) {
          d.setState('hop');
          d.vx = face * S.hopSpeedX;
          d.vy = -S.hopSpeedY;
          playSfx(LANTERN_SFX.skitter, 0.8, 1.3);
        }
        return;
      }
      case 'hop': {
        show(d, 'tinker-hop');
        if (f.grounded && d.stateT > 120) {
          d.setState('idle');
          d.vx = 0;
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
    }
    if (notices(d, w, S.notice, 60)) {
      setFace(d, p.x - d.x);
      if (Math.abs(p.x - d.x) <= S.reach && w.now >= d.nextActionAt && f.grounded) {
        d.setState('crouch');
        w.threat(d, w.now + S.crouchMs);
        playSfx(LANTERN_SFX.whir, 0.6, 1 + Math.random() * 0.2);
        return;
      }
      d.vx = f.wall || f.ledge ? 0 : Math.sign(p.x - d.x) * S.speed;
      show(d, 'tinker-run');
    } else if (chasingPulse(d, w)) {
      setFace(d, (d.memo.goX ?? d.x) - d.x);
      d.vx = f.wall || f.ledge ? 0 : faceOf(d) * S.rushSpeed;
      show(d, 'tinker-run');
      if (Math.random() < 0.04) playSfx(LANTERN_SFX.skitter, 0.3, 1 + Math.random() * 0.3);
    } else {
      patrol(d, f, S.speed * 0.4, 30);
      show(d, Math.abs(d.vx) > 1 ? 'tinker-run' : 'tinker-idle');
    }
  }

  harmful(d: Drone): boolean {
    return !d.downed;
  }

  contactDamage(): number {
    return TINKER.contactDamage;
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('spark', d.x, d.y, 8);
    w.fx.burst('debris', d.x, d.y, 4);
    playSfx(LANTERN_SFX.breakdown, 0.5, 1.4);
  }
}

// ---------------------------------------------------------------- The lamplighter

/** A lamp on a pole: aims (a red dashed line where the beam will burn), then the beam. Cover stops it. */
export class LamplighterBrain implements DroneBrain {
  readonly kind = 'lamplighter' as const;
  readonly texture = LANTERN_TEX.lamplighter;
  readonly maxHp = LAMPLIGHTER.hp;
  readonly body = LAMPLIGHTER.body;
  readonly walker = true;

  constructor(private readonly opts: BrainOpts = {}) {}

  private lamp(d: Drone): { x: number; y: number } {
    const feet = d.y + this.body.height / 2;
    return { x: d.x + faceOf(d) * 6, y: feet - LAMPLIGHTER.lampY };
  }

  /** Where the beam ends: along its line until it hits something solid, or at its full length. */
  private beamEnd(d: Drone, w: DroneWorld): void {
    const L = LAMPLIGHTER;
    const o = this.lamp(d);
    const dx = d.memo.dx ?? 1;
    const dy = d.memo.dy ?? 0;
    let len = 0;
    while (len < L.beamLength && !w.isSolid(o.x + dx * len, o.y + dy * len)) len += 6;
    d.memo.len = Math.min(len, L.beamLength);
  }

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const L = LAMPLIGHTER;
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      setFace(d, this.opts.facing ?? -1);
    }
    walkPhysics(d, w, dtMs);
    d.vx = 0;
    if (d.stunLeft > 0 || d.downed) {
      show(d, 'lamplighter-dazed');
      if (d.state !== 'idle') {
        d.setState('idle');
        w.cancelThreat(d);
      }
      return;
    }
    if (hearPulse(d, w)) setFace(d, (d.memo.goX ?? d.x) - d.x);
    const p = w.player;
    const o = this.lamp(d);
    switch (d.state) {
      case 'aim': {
        show(d, 'lamplighter-aim');
        this.beamEnd(d, w);
        const k = d.stateT / L.aimMs;
        const len = d.memo.len ?? L.beamLength;
        w.telegraph.dashed(o.x, o.y, o.x + (d.memo.dx ?? 1) * len, o.y + (d.memo.dy ?? 0) * len, TELL.lantern, 0.35 + k * 0.6, w.now * 0.02, 1.5 + k * 1.5);
        if (d.stateT >= L.aimMs) {
          d.setState('fire');
          d.memo.landed = 0;
          playSfx(LANTERN_SFX.beam, 0.9);
        }
        return;
      }
      case 'fire': {
        show(d, 'lamplighter-fire');
        const len = d.memo.len ?? L.beamLength;
        const dx = d.memo.dx ?? 1;
        const dy = d.memo.dy ?? 0;
        const ex = o.x + dx * len;
        const ey = o.y + dy * len;
        w.fx.beam(o.x, o.y, ex, ey, 0xfff2c8, 5, 60);
        w.fx.light(ex, ey, 30, 0xffd27a, 80, 0.8);
        if (!d.memo.landed && !p.dead && w.punch) {
          // Ben's distance from the beam's line, along its length only.
          const t = Math.max(0, Math.min(len, (p.x - o.x) * dx + (p.centerY - o.y) * dy));
          const px = o.x + dx * t;
          const py = o.y + dy * t;
          if (Math.hypot(p.x - px, p.centerY - py) < L.beamHalf + 8) {
            d.memo.landed = 1;
            w.punch(p.x, p.centerY, L.beamDamage, Math.sign(dx || 1) * 160);
          }
        }
        if (d.stateT >= L.beamMs) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(L.restMs));
        }
        return;
      }
    }
    show(d, 'lamplighter-idle');
    if (notices(d, w, L.notice, 140)) {
      setFace(d, p.x - d.x);
      if (w.now >= d.nextActionAt) {
        const ax = p.x - o.x;
        const ay = p.centerY - o.y;
        const n = Math.hypot(ax, ay) || 1;
        d.memo.dx = ax / n;
        d.memo.dy = ay / n;
        d.setState('aim');
        w.threat(d, w.now + L.aimMs);
        playSfx(LANTERN_SFX.hum, 0.7);
      }
    }
  }

  harmful(d: Drone): boolean {
    return !d.downed;
  }

  contactDamage(): number {
    return LAMPLIGHTER.contactDamage;
  }

  onHurt(d: Drone, w: DroneWorld): void {
    // A good hit knocks the aim off: the beam doesn't come.
    if (d.state === 'aim' && d.stateT < LAMPLIGHTER.aimMs * 0.7) {
      d.setState('idle');
      w.cancelThreat(d);
      d.nextActionAt = w.now + 700;
    }
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('spark', d.x, d.y - 16, 10);
    w.fx.flash(d.x, d.y - 20, 0xffe2a0, 30, 200, 0.7);
    playSfx(LANTERN_SFX.breakdown, 0.6, 1.1);
  }
}

// ---------------------------------------------------------------- The bellows

/** Swells (red arrows down the gust's path), then blows: a gust that shoves Ben back. It's soft while it inhales. */
export class BellowsBrain implements DroneBrain {
  readonly kind = 'bellows' as const;
  readonly texture = LANTERN_TEX.bellows;
  readonly maxHp = BELLOWS.hp;
  readonly body = BELLOWS.body;
  readonly walker = true;
  readonly stopsThrows = true;

  constructor(private readonly opts: BrainOpts = {}) {}

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const B = BELLOWS;
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      setFace(d, this.opts.facing ?? -1);
    }
    walkPhysics(d, w, dtMs);
    d.vx = 0;
    if (d.stunLeft > 0 || d.downed) {
      show(d, 'bellows-dazed');
      if (d.state !== 'idle') d.setState('idle');
      return;
    }
    hearPulse(d, w);
    const p = w.player;
    const face = faceOf(d);
    const nozzleX = d.x + face * (this.body.width / 2 + 4);
    switch (d.state) {
      case 'inhale': {
        show(d, 'bellows-inhale');
        const k = d.stateT / B.inhaleMs;
        w.telegraph.zone(face > 0 ? nozzleX : nozzleX - B.gustLength, d.y - B.gustHeight / 2, B.gustLength, B.gustHeight, TELL.lantern, 0.2 + k * 0.5, w.now * 0.004, face);
        if (d.stateT >= B.inhaleMs) {
          d.setState('blow');
          playSfx(LANTERN_SFX.gust, 0.9);
        }
        return;
      }
      case 'blow': {
        show(d, 'bellows-blow');
        lanternEnv.gust?.(nozzleX, d.y, face, B.gustLength, B.gustHeight, B.gustPush);
        if (Math.random() < 0.6) w.fx.speedLine(nozzleX + face * Math.random() * B.gustLength * 0.8, d.y - B.gustHeight / 2 + Math.random() * B.gustHeight, face, 0xf8e8d0);
        if (d.stateT >= B.blowMs) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(B.restMs));
        }
        return;
      }
    }
    show(d, 'bellows-idle');
    if (notices(d, w, B.notice, 70)) {
      setFace(d, p.x - d.x);
      if (w.now >= d.nextActionAt && Math.abs(p.x - d.x) < B.gustLength + 20) {
        d.setState('inhale');
        playSfx(LANTERN_SFX.inhale, 0.7);
      }
    }
  }

  harmful(d: Drone): boolean {
    return !d.downed;
  }

  contactDamage(): number {
    return BELLOWS.contactDamage;
  }

  damageTakenMultiplier(d: Drone): number {
    return d.state === 'inhale' ? BELLOWS.inhaleMultiplier : 1;
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('smoke', d.x, d.y, 8);
    w.fx.burst('debris', d.x, d.y, 6);
    playSfx(LANTERN_SFX.breakdown, 0.6, 0.8);
  }
}

// ---------------------------------------------------------------- The anvil

/**
 * An armored walker. Hits on its brass face plate barely dent it (CLANG!) unless they're heavy; from behind it's soft.
 * The hammer rises (red zone in front, red lines along the floor each way), then the slam and a shockwave. A machine:
 * Upgrade can take it over.
 */
export class AnvilBrain implements DroneBrain {
  readonly kind = 'anvil' as const;
  readonly texture = LANTERN_TEX.anvil;
  readonly maxHp = ANVIL.hp;
  readonly body = ANVIL.body;
  readonly walker = true;
  readonly stopsThrows = true;

  constructor(private readonly opts: BrainOpts = {}) {}

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const A = ANVIL;
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      setFace(d, this.opts.facing ?? -1);
    }
    const f = walkPhysics(d, w, dtMs);
    if (d.stunLeft > 0 || d.downed) {
      d.vx = 0;
      show(d, 'anvil-dazed');
      if (d.state !== 'idle') {
        d.setState('idle');
        w.cancelThreat(d);
      }
      return;
    }
    hearPulse(d, w);
    const p = w.player;
    const face = faceOf(d);
    const feet = d.y + this.body.height / 2;
    switch (d.state) {
      case 'raise': {
        d.vx = 0;
        show(d, 'anvil-raise');
        const k = d.stateT / A.raiseMs;
        w.telegraph.zone(face > 0 ? d.x : d.x - A.slamW, feet - 30, A.slamW, 30, TELL.lantern, 0.25 + k * 0.5, 0, face);
        w.telegraph.line(d.x - A.waveReach, feet - 1, d.x + A.waveReach, feet - 1, TELL.lantern, 0.2 + k * 0.6, 2);
        if (d.stateT >= A.raiseMs) {
          d.setState('slam');
          d.memo.landed = 0;
          playSfx(LANTERN_SFX.slam, 1);
          w.fx.shake(0.008, 200);
          w.fx.crack(d.x + face * A.slamW * 0.6, feet, 1);
          w.fx.burst('dust', d.x + face * A.slamW * 0.6, feet - 2, 10);
        }
        return;
      }
      case 'slam': {
        d.vx = 0;
        show(d, 'anvil-slam');
        if (!d.memo.landed && !p.dead && w.punch) {
          const inSlam = Math.abs(p.centerY - (feet - 15)) < 22 && (face > 0 ? p.x > d.x - 4 && p.x < d.x + A.slamW : p.x < d.x + 4 && p.x > d.x - A.slamW);
          // The shockwave only catches feet on the floor.
          const onFloor = Math.abs(p.y - feet) < A.waveH && Math.abs(p.x - d.x) < A.waveReach;
          if (inSlam || onFloor) {
            d.memo.landed = 1;
            w.punch(p.x, p.centerY, inSlam ? A.slamDamage : A.waveDamage, Math.sign(p.x - d.x || face) * 220);
          }
        }
        if (d.stateT >= A.slamMs) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(A.restMs));
        }
        return;
      }
    }
    const chasing = notices(d, w, A.notice, 60);
    if (chasing || chasingPulse(d, w)) {
      const tx = chasing ? p.x : (d.memo.goX ?? d.x);
      setFace(d, tx - d.x);
      if (chasing && Math.abs(p.x - d.x) <= A.reach && w.now >= d.nextActionAt) {
        d.vx = 0;
        d.setState('raise');
        w.threat(d, w.now + A.raiseMs);
        return;
      }
      d.vx = f.wall || f.ledge ? 0 : faceOf(d) * A.speed;
      show(d, 'anvil-walk');
      if (Math.random() < 0.03) playSfx(LANTERN_SFX.stomp, 0.4, 0.9 + Math.random() * 0.2);
    } else {
      d.vx = damp(d.vx, 0.8);
      show(d, 'anvil-idle');
    }
  }

  harmful(d: Drone): boolean {
    return !d.downed;
  }

  contactDamage(): number {
    return ANVIL.contactDamage;
  }

  damageTakenMultiplier(d: Drone, hit: Hit): number {
    if (d.downed || d.stunLeft > 0 || !fromFront(d, hit.x) || heavy(hit)) return 1;
    return ANVIL.frontMultiplier;
  }

  onHurt(d: Drone, w: DroneWorld, hit: Hit): void {
    if (fromFront(d, hit.x) && !heavy(hit) && !d.downed) {
      w.fx.popText(d.x, d.y - this.body.height / 2 - 10, 'CLANG!', 0xffd88a);
      playSfx(LANTERN_SFX.clang, 0.7, 0.9 + Math.random() * 0.2);
    }
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.explosion(d.x, d.y, 'medium');
    w.fx.burst('debris', d.x, d.y, 10);
    playSfx(LANTERN_SFX.breakdown, 0.8, 0.7);
  }
}
