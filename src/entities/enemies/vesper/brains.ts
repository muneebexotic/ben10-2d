import { CROW, ORRERY, ROCKER, SHADE } from '../../../config/vesper';
import { TELL } from '../../../config/tells';
import { VESPER_TEX } from '../../../scenes/preload/cartoon/vesper/vesperSheets';
import { pace } from '../../../systems/Difficulty';
import { damp } from '../../../systems/Pacing';
import { playSfx } from '../../../systems/audio/Sfx';
import { isFlame, type Hit } from '../../types';
import { rand } from '../brainKit';
import type { Drone, DroneBrain, DroneWorld } from '../Drone';
import { show } from '../magic/kit';
import { faceOf, notices, setFace, walkPhysics } from '../mutants/kit';
import { LIT, lightAt, vesperEnv } from './kit';
import { VESPER_SFX } from './sfx';

// ---------------------------------------------------------------- The shade

/**
 * A living shadow, only solid in light. In the dark it drifts toward Ben,
 * untouchable (IN THE DARK!), rears up with its eyes gone red (the tell) and
 * claws. In light (lightning, a lamp, Heatblast, Gwen's reveal) it's solid,
 * slow and hittable; a lit lamp's circle burns it, and it won't go in.
 */
export class ShadeBrain implements DroneBrain {
  readonly kind = 'shade' as const;
  readonly texture = VESPER_TEX.shade;
  readonly maxHp = SHADE.hp;
  readonly body = SHADE.body;
  readonly organic = { glow: 0x6a5ab8 };
  readonly hackable = false;

  /** Lit enough to hit right now (every frame, from the chapter's light). */
  private lit(d: Drone): boolean {
    return lightAt(d.x, d.y) >= LIT;
  }

  get evasive(): boolean {
    return false;
  }

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const S = SHADE;
    const p = w.player;
    const lit = this.lit(d);
    d.memo.lit = lit ? 1 : 0;
    // It hovers a little over the floor below it.
    const floor = w.groundBelow(d.x, d.y);
    const hoverY = floor - S.hover - S.body.height / 2;
    // A lamp's circle burns it: it takes damage and backs off out of the light.
    const burning = vesperEnv.inLampLight?.(d.x, d.y) ?? false;
    if (burning) {
      d.hp -= (S.burnDps * dtMs) / 1000;
      if (Math.random() < 0.2) w.fx.burst('smoke', d.x, d.y - 6, 1);
      if (d.hp <= 0) {
        d.kill();
        return;
      }
      if (d.state !== 'flee') {
        d.setState('flee');
        d.memo.fleeDir = Math.sign(d.x - p.x) || 1;
        w.cancelThreat(d);
        playSfx(VESPER_SFX.sizzle, 0.6, 1 + Math.random() * 0.3);
      }
    }
    switch (d.state) {
      case 'idle': {
        const speed = lit ? S.litSpeed : S.driftSpeed;
        // A boss's add (no home: homeX < 0) always hunts Ben.
        const near = w.aggressive && !p.dead && !p.cloaked && (d.homeX < 0 || (Math.abs(p.x - d.x) < S.notice && Math.abs(p.centerY - d.y) < 90 && w.onScreen(d.x, d.y, -10)));
        if (near) {
          setFace(d, p.x - d.x);
          // Never drift into a lamp's light on purpose.
          const step = Math.sign(p.x - d.x) * 18;
          const blocked = vesperEnv.inLampLight?.(d.x + step, d.y) ?? false;
          d.vx = blocked ? damp(d.vx, 0.7) : Math.sign(p.x - d.x) * speed;
          if (Math.abs(p.x - d.x) < S.reach && w.now >= d.nextActionAt && d.stunLeft <= 0) {
            d.vx = 0;
            d.setState('tell');
            w.threat(d, w.now + S.tellMs);
            playSfx(VESPER_SFX.hiss, 0.7, 0.9 + Math.random() * 0.2);
          }
        } else {
          d.vx = (d.homeX + Math.sin(w.now * 0.0007 + d.seed) * 28 - d.x) * 0.8;
        }
        d.vy = (hoverY + Math.sin(w.now * 0.003 + d.seed) * 2 - d.y) * 3;
        break;
      }
      case 'tell': {
        d.vx = damp(d.vx, 0.7);
        d.vy = (hoverY - 3 - d.y) * 3;
        const k = d.stateT / S.tellMs;
        const f = faceOf(d);
        w.telegraph.zone(f > 0 ? d.x : d.x - S.clawW, d.y - S.clawH / 2, S.clawW, S.clawH, TELL.umbra, 0.2 + k * 0.5, 0, f);
        if (d.stateT >= S.tellMs) {
          d.setState('claw');
          d.memo.landed = 0;
        }
        break;
      }
      case 'claw': {
        d.vx = faceOf(d) * 60;
        const f = faceOf(d);
        if (!d.memo.landed && w.punch && Math.abs(p.centerY - d.y) < S.clawH && (f > 0 ? p.x > d.x - 4 && p.x < d.x + S.clawW : p.x < d.x + 4 && p.x > d.x - S.clawW)) {
          d.memo.landed = 1;
          w.punch(d.x + f * 10, d.y, S.clawDamage, f * 140);
        }
        if (d.stateT >= S.clawMs) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        break;
      }
      case 'flee': {
        d.vx = (d.memo.fleeDir ?? 1) * S.driftSpeed * 1.6;
        d.vy = (hoverY - d.y) * 3;
        if (d.stateT >= S.fleeMs && !burning) {
          d.setState('idle');
          if (d.homeX >= 0) d.homeX = d.x;
          d.nextActionAt = w.now + 600;
        }
        break;
      }
    }
  }

  harmful(d: Drone): boolean {
    return d.state !== 'flee';
  }

  contactDamage(): number {
    return SHADE.contactDamage;
  }

  /** Fire lights what it touches: a Fire Burst or a rocket blast reaching past Heatblast's own glow still lands. */
  immuneTo(d: Drone, hit: Hit): string | null {
    return d.memo.lit || isFlame(hit.kind) ? null : 'IN THE DARK!';
  }

  onHurt(d: Drone, w: DroneWorld): void {
    if (d.state === 'tell') {
      w.cancelThreat(d);
      d.setState('idle');
      d.nextActionAt = w.now + 500;
    }
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone, w: DroneWorld): void {
    d.sprite.setFlipX(faceOf(d) < 0);
    // In the dark it's barely there (its eyes, a ripple); in light it's solid. Wildmutt's senses outline it.
    const lit = d.memo.lit === 1;
    const sensed = w.player.senseRadius > 0 && Math.hypot(w.player.x - d.x, w.player.centerY - d.y) < w.player.senseRadius;
    d.sprite.setAlpha(lit ? 1 : sensed ? 0.6 : d.state === 'tell' || d.state === 'claw' ? 0.5 : 0.22);
    if (!lit) w.lighting.add(d.x, d.y - 10, 14, d.state === 'tell' ? 0xff3a4a : 0xb8c0ff, 0.6);
    if (d.state === 'flee' || (vesperEnv.inLampLight?.(d.x, d.y) ?? false)) show(d, 'shade-burn');
    else if (d.state === 'tell') show(d, 'shade-tell');
    else if (d.state === 'claw') show(d, 'shade-claw');
    else show(d, 'shade-drift');
  }

  deathFx(d: Drone, w: DroneWorld): void {
    // It burns away into wisps and a puff of smoke.
    w.fx.burst('smoke', d.x, d.y, 8);
    w.fx.burst('ghost', d.x, d.y - 6, 10);
    w.lighting.flash(d.x, d.y, 50, 0xb8a0ff, 300);
    playSfx(VESPER_SFX.sizzle, 0.8, 0.8);
  }
}

// ---------------------------------------------------------------- The gloom crow

/** A crow with smoke for wings: it perches, rears (the tell: a red line where it'll dive), dives, and flaps back up. */
export class CrowBrain implements DroneBrain {
  readonly kind = 'crow' as const;
  readonly texture = VESPER_TEX.crow;
  readonly maxHp = CROW.hp;
  readonly body = CROW.body;
  readonly organic = { glow: 0x6a5ab8 };
  readonly hackable = false;

  update(d: Drone, w: DroneWorld): void {
    const C = CROW;
    const p = w.player;
    switch (d.state) {
      case 'idle': {
        // Perched (or settling back onto its perch).
        d.vx = (d.homeX - d.x) * 3;
        d.vy = (d.homeY - d.y) * 3;
        setFace(d, p.x - d.x);
        const near = w.aggressive && !p.dead && !p.cloaked && Math.hypot(p.x - d.x, p.centerY - d.y) < C.notice && w.onScreen(d.x, d.y, -10);
        if (near && w.now >= d.nextActionAt && d.stunLeft <= 0 && Math.abs(d.x - d.homeX) < 6) {
          d.aim = Math.atan2(p.centerY - d.y, p.x - d.x);
          d.setState('rear');
          w.threat(d, w.now + C.rearMs);
          playSfx(VESPER_SFX.caw, 0.6, 0.9 + Math.random() * 0.2);
        }
        break;
      }
      case 'rear': {
        d.vx = 0;
        d.vy = 0;
        if (d.stateT < C.rearMs * 0.7) d.aim = Math.atan2(p.centerY - d.y, p.x - d.x);
        setFace(d, Math.cos(d.aim));
        const k = d.stateT / C.rearMs;
        const len = C.diveSpeed * (C.diveMs / 1000) * 0.6;
        w.telegraph.line(d.x, d.y, d.x + Math.cos(d.aim) * len, d.y + Math.sin(d.aim) * len, TELL.umbra, 0.25 + k * 0.6, k > 0.7 ? 2 : 1);
        if (d.stateT >= C.rearMs) d.setState('dive');
        break;
      }
      case 'dive':
        d.vx = Math.cos(d.aim) * C.diveSpeed;
        d.vy = Math.sin(d.aim) * C.diveSpeed;
        if (w.isSolid(d.x + Math.sign(d.vx) * 8, d.y) || w.isSolid(d.x, d.y + Math.sign(d.vy) * 8)) d.stateT = C.diveMs;
        if (d.stateT >= C.diveMs) d.setState('climb');
        break;
      case 'climb': {
        const dx = d.homeX - d.x;
        const dy = d.homeY - d.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(C.restMs));
          break;
        }
        d.vx = (dx / dist) * C.climbSpeed;
        d.vy = (dy / dist) * C.climbSpeed;
        setFace(d, dx);
        break;
      }
    }
  }

  harmful(d: Drone): boolean {
    return d.state === 'dive';
  }

  contactDamage(d: Drone): number {
    return d.state === 'dive' ? CROW.diveDamage : CROW.contactDamage;
  }

  onRecover(d: Drone): void {
    d.setState('climb');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
    if (d.state === 'rear') show(d, 'crow-rear');
    else if (d.state === 'dive') show(d, 'crow-dive');
    else if (d.state === 'climb') show(d, 'crow-fly');
    else show(d, 'crow-perch');
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('smoke', d.x, d.y, 6);
    w.fx.burst('smoke', d.x, d.y, 8);
  }
}

// ---------------------------------------------------------------- The rocker

/**
 * A possessed rocking chair: it rocks faster and faster, tipped back with its
 * eyes gone red (the tell), then tumbles across the floor at Ben. It stops
 * dazed at a wall (or after a while): hit it from behind for double.
 */
export class RockerBrain implements DroneBrain {
  readonly kind = 'rocker' as const;
  readonly texture = VESPER_TEX.rocker;
  readonly maxHp = ROCKER.hp;
  readonly body = ROCKER.body;
  readonly walker = true;
  readonly hackable = false;
  readonly stopsThrows = true;

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const R = ROCKER;
    const f = walkPhysics(d, w, dtMs);
    const p = w.player;
    switch (d.state) {
      case 'idle':
        d.vx = damp(d.vx, 0.8);
        if (!notices(d, w, R.notice, 60) || !f.grounded) break;
        setFace(d, p.x - d.x);
        if (w.now >= d.nextActionAt && d.stunLeft <= 0) {
          d.setState('windup');
          w.threat(d, w.now + R.windupMs);
        }
        break;
      case 'windup': {
        d.vx = 0;
        setFace(d, p.x - d.x);
        if (Math.floor(d.stateT / 170) !== Math.floor((d.stateT - dtMs) / 170)) playSfx(VESPER_SFX.creak, 0.6, 0.9 + d.stateT / R.windupMs);
        const k = d.stateT / R.windupMs;
        const fdir = faceOf(d);
        const len = 120;
        w.telegraph.zone(fdir > 0 ? d.x : d.x - len, d.y - R.body.height / 2, len, R.body.height, TELL.umbra, 0.15 + k * 0.5, d.stateT * 0.01, fdir);
        if (d.stateT >= R.windupMs) d.setState('charge');
        break;
      }
      case 'charge':
        d.vx = faceOf(d) * R.chargeSpeed;
        if (f.wall || d.stateT >= R.chargeMs) {
          if (f.wall) {
            playSfx(VESPER_SFX.splinter, 0.7);
            w.fx.burst('dust', d.x + faceOf(d) * 10, d.y, 6);
          }
          d.vx = 0;
          d.setState('dazed');
        }
        break;
      case 'dazed':
        d.vx = damp(d.vx, 0.8);
        if (d.stateT >= R.dazedMs) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(R.restMs));
        }
        break;
    }
  }

  harmful(d: Drone): boolean {
    return d.state !== 'dazed';
  }

  contactDamage(d: Drone): number {
    return d.state === 'charge' ? ROCKER.chargeDamage : ROCKER.contactDamage;
  }

  damageTakenMultiplier(d: Drone, hit: Hit): number {
    // From behind (or on its back): double.
    const behind = Math.sign(hit.x - d.x) === -faceOf(d);
    return d.state === 'dazed' || (behind && d.state !== 'charge') ? ROCKER.backMultiplier : 1;
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
    if (d.state === 'windup') show(d, 'rocker-windup');
    else if (d.state === 'charge') show(d, 'rocker-charge');
    else if (d.state === 'dazed') show(d, 'rocker-dazed');
    else show(d, 'rocker-idle');
  }

  deathFx(d: Drone, w: DroneWorld): void {
    playSfx(VESPER_SFX.splinter, 1);
    w.fx.burst('dust', d.x, d.y, 10);
    w.fx.burst('debris', d.x, d.y, 10);
  }
}

// ---------------------------------------------------------------- The orrery

/** A possessed brass orrery: one planet glows red and spins up (the tell: its throw drawn as a red arc), then it's flung and bounces. */
export class OrreryBrain implements DroneBrain {
  readonly kind = 'orrery' as const;
  readonly texture = VESPER_TEX.orrery;
  readonly maxHp = ORRERY.hp;
  readonly body = ORRERY.body;
  readonly walker = true;
  readonly hackable = true;

  private throwOf(d: Drone, w: DroneWorld): { vx: number; vy: number; y0: number } {
    const O = ORRERY;
    const p = w.player;
    const y0 = d.y - O.body.height / 2 - 6;
    const dx = p.x - d.x;
    const t = Math.max(0.3, Math.min(1.3, Math.abs(dx) / O.planetSpeed));
    const vx = Math.sign(dx || faceOf(d)) * Math.min(O.planetSpeed, Math.abs(dx) / t);
    const vy = Math.max(-300, Math.min(60, (p.centerY - y0) / t - 0.5 * O.planetGravity * t));
    return { vx, vy, y0 };
  }

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const O = ORRERY;
    walkPhysics(d, w, dtMs);
    d.vx = 0;
    const p = w.player;
    switch (d.state) {
      case 'idle':
        if (!notices(d, w, O.notice, 120)) break;
        setFace(d, p.x - d.x);
        if (w.now >= d.nextActionAt && d.stunLeft <= 0) {
          d.setState('spin');
          w.threat(d, w.now + O.spinMs);
          playSfx(VESPER_SFX.whirr, 0.6);
        }
        break;
      case 'spin': {
        setFace(d, p.x - d.x);
        const v = this.throwOf(d, w);
        const k = d.stateT / O.spinMs;
        // The arc it'll fly, dashed in red.
        let x = d.x;
        let y = v.y0;
        const dt = 0.08;
        for (let i = 0; i < 8; i++) {
          const nx = x + v.vx * dt;
          const ny = y + (v.vy + O.planetGravity * dt * (i + 0.5)) * dt;
          if (i % 2 === 0) w.telegraph.line(x, y, nx, ny, TELL.umbra, 0.2 + k * 0.6, 1);
          x = nx;
          y = ny;
        }
        if (d.stateT >= O.spinMs) {
          w.projectiles.spawn('planet', 'enemy', d.x, v.y0, v.vx, v.vy, O.planetDamage, O.planetLifeMs, 5, { gravity: O.planetGravity });
          playSfx(VESPER_SFX.clank, 0.7);
          d.setState('fling');
        }
        break;
      }
      case 'fling':
        if (d.stateT >= 340) {
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(O.restMs));
        }
        break;
    }
  }

  harmful(): boolean {
    return true;
  }

  contactDamage(): number {
    return ORRERY.contactDamage;
  }

  onHurt(d: Drone, w: DroneWorld): void {
    if (d.state === 'spin') {
      w.cancelThreat(d);
      d.setState('idle');
      d.nextActionAt = w.now + 700;
    }
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone, w: DroneWorld): void {
    d.sprite.setFlipX(faceOf(d) < 0);
    if (d.state === 'spin') {
      show(d, 'orrery-spin');
      w.lighting.add(d.x, d.y - 20, 26, 0xff6a4a, 0.8);
    } else if (d.state === 'fling') show(d, 'orrery-fling');
    else show(d, 'orrery-idle');
  }

  deathFx(d: Drone, w: DroneWorld): void {
    playSfx(VESPER_SFX.clank, 1, 0.6);
    w.fx.burst('spark', d.x, d.y - 10, 10);
  }
}
