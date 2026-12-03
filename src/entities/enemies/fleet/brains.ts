import { LASER } from '../../../config/enemies';
import { BREACHER, LENS, RALLY, SEEKER, TROOPER } from '../../../config/nightfall';
import { PALETTE } from '../../../config/palette';
import { TELL } from '../../../config/tells';
import { FLEET_TEX } from '../../../scenes/preload/cartoon/fleet/fleetSheets';
import { pace } from '../../../systems/Difficulty';
import { damp } from '../../../systems/Pacing';
import { playSfx } from '../../../systems/audio/Sfx';
import type { Hit } from '../../types';
import { rand, steer } from '../brainKit';
import type { BrainOpts } from '../brains';
import type { Drone, DroneBrain, DroneWorld } from '../Drone';
import { show } from '../magic/kit';
import { faceOf, notices, patrol, setFace, walkPhysics } from '../mutants/kit';
import { fleetEnv } from './kit';
import { FLEET_SFX } from './sfx';

/**
 * Chapter 12's fleet (original designs; the trooper is the owner's robot).
 * Every tell is red. The Lantern's rally pulse stuns every machine in reach,
 * and a stunned machine takes hits harder.
 */

/** A rally pulse this machine hasn't felt yet, close enough to reach it: stunned. */
/** A shot is being lined up on Ben from (x, y): IRONCROWN's SHIELD WALL watches for it. */
function lineUp(x: number, y: number, now: number): void {
  const a = fleetEnv.aim;
  a.x = x;
  a.y = y;
  a.at = now;
}

function feelRally(d: Drone, w: DroneWorld): boolean {
  const R = fleetEnv.rally;
  if (R.id === 0 || d.memo.rally === R.id) return false;
  d.memo.rally = R.id;
  if (Math.abs(R.x - d.x) > R.reach || Math.abs(R.y - d.y) > R.reach) return false;
  d.stunLeft = Math.max(d.stunLeft, RALLY.stunMs);
  d.setCharging(false);
  w.cancelThreat(d);
  w.fx.burst('spark', d.x, d.y - 4, 8);
  w.fx.light(d.x, d.y, 46, 0xffe2a0, 260, 0.9);
  w.fx.popText(d.x, d.y - d.brain.body.height / 2 - 12, 'ZAP!', 0xffe2a0);
  return true;
}

function stunMultiplier(d: Drone): number {
  return d.stunLeft > 0 ? RALLY.stunnedMultiplier : 1;
}

/** An enemy shot from (ox, oy) along `angle`. */
function shoot(w: DroneWorld, ox: number, oy: number, angle: number, speed: number, damage: number): void {
  w.projectiles.spawn('laser', 'enemy', ox, oy, Math.cos(angle) * speed, Math.sin(angle) * speed, damage, LASER.lifetimeMs, LASER.radius);
  w.fx.burst('red', ox, oy, 4);
  w.lighting.flash(ox, oy, 40, PALETTE.enemy, 120);
}

// ---------------------------------------------------------------- The trooper

/**
 * The owner's robot, in squads. It keeps its distance and aims: a red line from
 * the cannon (the line locks a moment before the burst), then three shots. Up
 * close it drops its shoulder behind a red wedge and bashes.
 */
export class TrooperBrain implements DroneBrain {
  readonly kind = 'trooper' as const;
  readonly texture = FLEET_TEX.trooper;
  readonly maxHp = TROOPER.hp;
  readonly body = TROOPER.body;
  readonly walker = true;

  constructor(private readonly opts: BrainOpts = {}) {}

  private muzzle(d: Drone): { x: number; y: number } {
    const feet = d.y + this.body.height / 2;
    return { x: d.x + faceOf(d) * 14, y: feet - TROOPER.muzzleY };
  }

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const S = TROOPER;
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      setFace(d, this.opts.facing ?? -1);
    }
    const f = walkPhysics(d, w, dtMs);
    feelRally(d, w);
    if (d.stunLeft > 0 || d.downed) {
      d.vx = 0;
      show(d, 'trooper-dazed');
      if (d.state !== 'idle') {
        d.setState('idle');
        w.cancelThreat(d);
      }
      return;
    }
    const p = w.player;
    switch (d.state) {
      case 'aim': {
        d.vx = 0;
        show(d, 'trooper-aim');
        const o = this.muzzle(d);
        const lockAt = S.aimMs - 180;
        if (d.stateT < lockAt) d.aim = Math.atan2(p.centerY - o.y, p.x - o.x);
        // Never aims behind itself.
        const face = faceOf(d);
        if (Math.cos(d.aim) * face < 0.2) d.aim = face > 0 ? Math.max(-1.2, Math.min(1.2, d.aim)) : Math.PI - Math.max(-1.2, Math.min(1.2, Math.PI - ((d.aim + Math.PI * 2) % (Math.PI * 2))));
        const k = d.stateT / S.aimMs;
        const locked = d.stateT >= lockAt;
        w.telegraph.dashed(o.x, o.y, o.x + Math.cos(d.aim) * 360, o.y + Math.sin(d.aim) * 360, TELL.fleet, locked ? 0.95 : 0.3 + k * 0.5, w.now * 0.02, locked ? 2.2 : 1.2);
        w.lighting.add(o.x, o.y, 18 + k * 20, PALETTE.enemy, 1);
        if (d.stateT >= S.aimMs) {
          d.setState('fire');
          d.memo.shots = 0;
          d.memo.nextShot = 0;
        }
        return;
      }
      case 'fire': {
        d.vx = 0;
        show(d, 'trooper-fire');
        if (d.stateT >= (d.memo.nextShot ?? 0) && (d.memo.shots ?? 0) < S.burst.shots) {
          const o = this.muzzle(d);
          shoot(w, o.x, o.y, d.aim, S.burst.speed, S.burst.damage);
          playSfx(FLEET_SFX.shot, 0.7, 0.9 + Math.random() * 0.2);
          d.memo.shots = (d.memo.shots ?? 0) + 1;
          d.memo.nextShot = d.stateT + S.burst.gapMs;
          d.kx -= faceOf(d) * 18;
        }
        if ((d.memo.shots ?? 0) >= S.burst.shots && d.stateT >= (d.memo.nextShot ?? 0)) {
          w.threat(d, w.now);
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
      case 'bashTell': {
        d.vx = 0;
        show(d, 'trooper-bashTell');
        const face = faceOf(d);
        const k = d.stateT / S.bash.tellMs;
        w.telegraph.zone(face > 0 ? d.x : d.x - S.bash.reach - 10, d.y - this.body.height / 2, S.bash.reach + 10, this.body.height, TELL.fleet, 0.25 + k * 0.55, 0, face);
        if (d.stateT >= S.bash.tellMs) {
          d.setState('bash');
          d.memo.landed = 0;
          playSfx(FLEET_SFX.step, 1, 0.7);
        }
        return;
      }
      case 'bash': {
        show(d, 'trooper-bash');
        const face = faceOf(d);
        d.vx = f.wall || f.ledge ? 0 : face * S.bash.speed;
        if (!d.memo.landed && !p.dead && w.punch && Math.abs(p.x - (d.x + face * 10)) < S.bash.reach * 0.6 && Math.abs(p.centerY - d.y) < this.body.height / 2 + 6) {
          d.memo.landed = 1;
          w.punch(p.x, p.centerY, S.bash.damage, face * S.bash.push);
          playSfx(FLEET_SFX.bash, 0.9);
        }
        if (d.stateT >= S.bash.ms) {
          d.vx = 0;
          d.setState('idle');
          d.nextActionAt = w.now + pace.rest(rand(S.restMs));
        }
        return;
      }
    }
    if (notices(d, w, S.notice, 90)) {
      setFace(d, p.x - d.x);
      const dx = Math.abs(p.x - d.x);
      if (w.now >= d.nextActionAt && f.grounded) {
        if (dx <= S.bash.reach + 6) {
          d.setState('bashTell');
          w.threat(d, w.now + S.bash.tellMs);
          playSfx(FLEET_SFX.charge, 0.5, 0.6);
          return;
        }
        d.setState('aim');
        d.aim = Math.atan2(p.centerY - this.muzzle(d).y, p.x - d.x);
        lineUp(d.x, d.y, w.now);
        w.threat(d, w.now + S.aimMs);
        playSfx(FLEET_SFX.charge, 0.7);
        return;
      }
      // Hold the stand-off distance: step in when far, back off when too close.
      const want = dx > S.standOff + 30 ? 1 : dx < S.standOff - 60 ? -1 : 0;
      d.vx = f.wall || f.ledge ? 0 : want * Math.sign(p.x - d.x) * S.speed;
      show(d, want !== 0 ? 'trooper-walk' : 'trooper-idle');
      if (want !== 0 && Math.random() < 0.025) playSfx(FLEET_SFX.step, 0.35, 0.9 + Math.random() * 0.2);
    } else {
      patrol(d, f, S.speed * 0.4, 40);
      show(d, Math.abs(d.vx) > 1 ? 'trooper-walk' : 'trooper-idle');
    }
  }

  harmful(d: Drone): boolean {
    return !d.downed;
  }

  contactDamage(): number {
    return TROOPER.contactDamage;
  }

  damageTakenMultiplier(d: Drone): number {
    return stunMultiplier(d);
  }

  onHurt(d: Drone, w: DroneWorld, hit: Hit): void {
    // A heavy hit spoils the aim.
    if (d.state === 'aim' && (hit.heavy === true || hit.kind === 'smash') && d.stateT < TROOPER.aimMs - 180) {
      d.setState('idle');
      d.nextActionAt = w.now + 500;
      w.cancelThreat(d);
    }
  }

  onRecover(d: Drone): void {
    d.setState('idle');
  }

  render(d: Drone): void {
    d.sprite.setFlipX(faceOf(d) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('spark', d.x, d.y, 12);
    w.fx.burst('debris', d.x, d.y, 6);
    w.fx.burst('smoke', d.x, d.y - 6, 4);
    playSfx(FLEET_SFX.impact, 0.4, 1.6);
  }
}

// ---------------------------------------------------------------- The seeker

/** A little hovering wedge, in threes. It marks a red ring where its shot will land, then fires at it. */
export class SeekerBrain implements DroneBrain {
  readonly kind = 'seeker' as const;
  readonly texture = FLEET_TEX.seeker;
  readonly maxHp = SEEKER.hp;
  readonly body = SEEKER.body;

  update(d: Drone, w: DroneWorld): void {
    const S = SEEKER;
    const p = w.player;
    feelRally(d, w);
    if (d.stunLeft > 0) {
      d.vx = damp(d.vx, 0.9);
      d.vy = 40;
      show(d, 'seeker-dazed');
      if (d.state !== 'idle') {
        d.setState('idle');
        w.cancelThreat(d);
      }
      return;
    }
    if (d.state === 'tell') {
      d.vx = damp(d.vx, 0.85);
      d.vy = damp(d.vy, 0.85);
      show(d, 'seeker-tell');
      const k = d.stateT / S.tellMs;
      const tx = d.memo.tx ?? p.x;
      const ty = d.memo.ty ?? p.centerY;
      w.telegraph.circle(tx, ty, S.ringR + (1 - k) * 10, TELL.fleet, 0.35 + k * 0.6);
      w.telegraph.line(d.x, d.y, tx, ty, TELL.fleet, 0.15 + k * 0.25, 1);
      if (d.stateT >= S.tellMs) {
        shoot(w, d.x, d.y, Math.atan2(ty - d.y, tx - d.x), S.shotSpeed, S.damage);
        playSfx(FLEET_SFX.shot, 0.5, 1.3);
        w.threat(d, w.now);
        d.kx -= Math.cos(Math.atan2(ty - d.y, tx - d.x)) * 60;
        d.setState('recover');
        d.nextActionAt = w.now + pace.rest(rand(S.restMs));
      }
      return;
    }
    if (d.state === 'recover') {
      show(d, 'seeker-fire');
      if (d.stateT > 300) d.setState('idle');
    } else show(d, 'seeker-idle');
    if (Math.abs(p.x - d.x) > 20) d.side = d.x < p.x ? -1 : 1;
    const tx = p.x + d.side * S.hoverX + Math.sin(w.now * 0.0013 + d.seed) * 24;
    const ground = w.groundBelow(d.x, d.y);
    const ty = Math.min(p.centerY - S.hoverY, ground - 40) + Math.sin(w.now * 0.003 + d.seed) * 6;
    steer(d, tx, ty, S.speed);
    d.memo.face = p.x < d.x ? -1 : 1;
    if (d.state === 'idle' && w.now >= d.nextActionAt && w.aggressive && !p.dead && !p.cloaked && notices(d, w, S.notice, 200)) {
      // Lead the target a little: where Ben will be when the shot lands.
      d.memo.tx = p.x + Math.max(-40, Math.min(40, p.vx * 0.35));
      d.memo.ty = p.centerY;
      d.setState('tell');
      lineUp(d.x, d.y, w.now);
      w.threat(d, w.now + S.tellMs);
      playSfx(FLEET_SFX.charge, 0.4, 1.5);
    }
  }

  harmful(d: Drone): boolean {
    return d.stunLeft <= 0 && !d.downed;
  }

  contactDamage(): number {
    return SEEKER.contactDamage;
  }

  damageTakenMultiplier(d: Drone): number {
    return stunMultiplier(d);
  }

  render(d: Drone): void {
    d.sprite.setFlipX((d.memo.face ?? 1) < 0);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('spark', d.x, d.y, 8);
    w.fx.burst('smoke', d.x, d.y, 3);
    playSfx('droneHit', 0.6, 1.3);
  }
}

// ---------------------------------------------------------------- The breacher

/**
 * A boarding pod. It waits up in the sky until Ben comes near, marks a red
 * circle on the floor, slams down (it hurts under it), then sits shut a moment
 * and blows open on troopers. Smash it first and nothing comes out.
 */
export class BreacherBrain implements DroneBrain {
  readonly kind = 'breacher' as const;
  readonly texture = FLEET_TEX.breacher;
  readonly maxHp = BREACHER.hp;
  readonly body = BREACHER.body;
  readonly walker = true;
  readonly stopsThrows = true;

  update(d: Drone, w: DroneWorld, dtMs: number): void {
    const S = BREACHER;
    const p = w.player;
    if (d.memo.init !== 1) {
      d.memo.init = 1;
      d.memo.floorY = d.y;
      d.setState('wait');
      d.sprite.setVisible(false);
    }
    const floorY = d.memo.floorY ?? d.y;
    switch (d.state) {
      case 'wait':
        d.vx = 0;
        d.vy = 0;
        d.y = floorY;
        if (w.aggressive && !p.dead && Math.abs(p.x - d.x) < 200 && Math.abs(p.centerY - d.y) < 120) {
          d.setState('tell');
          w.threat(d, w.now + S.tellMs);
          playSfx(FLEET_SFX.whistle, 0.8);
        }
        return;
      case 'tell': {
        d.vx = 0;
        d.vy = 0;
        d.y = floorY;
        const k = d.stateT / S.tellMs;
        const feet = floorY + this.body.height / 2;
        w.telegraph.circle(d.x, feet - 2, S.slamHalf + (1 - k) * 14, TELL.fleet, 0.35 + k * 0.6, k > 0.7);
        w.telegraph.zone(d.x - S.slamHalf, feet - 50, S.slamHalf * 2, 50, TELL.fleet, 0.15 + k * 0.4, w.now * 0.004, 0);
        // The pod streaks down over the last part of the tell.
        const fallK = Math.max(0, (k - 0.55) / 0.45);
        if (fallK > 0) {
          d.sprite.setVisible(true);
          show(d, 'breacher-fall');
          d.memo.drop = S.dropPx * (1 - fallK * fallK);
          if (Math.random() < 0.6) w.fx.burst('smoke', d.x, floorY - (d.memo.drop ?? 0) - 30, 1);
        } else d.memo.drop = S.dropPx;
        if (d.stateT >= S.tellMs) this.land(d, w);
        return;
      }
      case 'shut':
        d.memo.drop = 0;
        walkPhysics(d, w, dtMs);
        d.vx = 0;
        show(d, d.stunLeft > 0 || d.downed ? 'breacher-dazed' : 'breacher-idle');
        if (Math.random() < 0.08) w.fx.burst('smoke', d.x + (Math.random() - 0.5) * 20, d.y - 10, 1);
        // Stunned, its clock stops.
        if (d.stunLeft <= 0 && d.stateT >= S.openMs) {
          d.setState('open');
          show(d, 'breacher-open');
          playSfx(FLEET_SFX.hatch, 1);
          w.fx.burst('smoke', d.x, d.y - 20, 10);
          w.fx.burst('spark', d.x, d.y - 24, 8);
          fleetEnv.deploy?.(d.x, d.y + this.body.height / 2, S.troopers);
        }
        return;
      case 'open':
        d.memo.drop = 0;
        walkPhysics(d, w, dtMs);
        d.vx = 0;
        show(d, 'breacher-open');
        return;
    }
  }

  private land(d: Drone, w: DroneWorld): void {
    const S = BREACHER;
    const p = w.player;
    d.memo.drop = 0;
    d.setState('shut');
    show(d, 'breacher-idle');
    const feet = (d.memo.floorY ?? d.y) + this.body.height / 2;
    w.fx.shake(0.006, 280);
    w.fx.burst('dust', d.x, feet - 2, 18);
    w.fx.burst('spark', d.x, feet - 4, 10);
    w.fx.crack(d.x, feet, 2);
    playSfx(FLEET_SFX.impact, 1);
    if (!p.dead && w.punch && Math.abs(p.x - d.x) < S.slamHalf + 6 && p.y > feet - 60 && p.y <= feet + 4) w.punch(p.x, p.centerY, S.slamDamage, Math.sign(p.x - d.x || 1) * 260);
  }

  harmful(d: Drone): boolean {
    return d.state === 'shut' && !d.downed && d.stunLeft <= 0;
  }

  contactDamage(): number {
    return BREACHER.contactDamage;
  }

  immuneTo(d: Drone): string | null {
    return d.state === 'wait' || d.state === 'tell' ? '' : null;
  }

  damageTakenMultiplier(d: Drone): number {
    // Spent (open), it's just a shell: it breaks easily.
    return d.state === 'open' ? 2 : stunMultiplier(d);
  }

  render(d: Drone): void {
    // The sprite rides above its body while it falls.
    const drop = d.memo.drop ?? 0;
    if (drop > 0) d.sprite.y = d.y - drop;
    feelRallyPassive(d);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('spark', d.x, d.y, 14);
    w.fx.burst('debris', d.x, d.y, 10);
    w.fx.burst('smoke', d.x, d.y - 10, 8);
    w.fx.shake(0.004, 200);
    playSfx(FLEET_SFX.impact, 0.7, 1.3);
    if (d.state === 'shut') w.fx.popText(d.x, d.y - 40, 'POD DOWN!', PALETTE.fleet);
  }
}

/** A pod on the floor feels the rally like anything else (its clock stops while it's stunned). */
function feelRallyPassive(d: Drone): void {
  const R = fleetEnv.rally;
  if (d.state !== 'shut' || R.id === 0 || d.memo.rally === R.id) return;
  d.memo.rally = R.id;
  if (Math.abs(R.x - d.x) <= R.reach && Math.abs(R.y - d.y) <= R.reach) {
    d.stunLeft = Math.max(d.stunLeft, RALLY.stunMs);
    d.setState('shut');
  }
}

// ---------------------------------------------------------------- The siphon lens

/**
 * A ring of black plate round a glass lens, hanging where the level puts it.
 * It drinks the star's light (the room dims round it), then its shutters open
 * (a red sweep marks the floor it will burn) and it vents in a sweeping beam.
 * Venting, its glass is open: hits do double.
 */
export class LensBrain implements DroneBrain {
  readonly kind = 'lens' as const;
  readonly texture = FLEET_TEX.lens;
  readonly maxHp = LENS.hp;
  readonly body = LENS.body;
  readonly hackable = false;

  /** The beam's angle at sweep progress k (0..1): from one side of the floor under it to the other. */
  private beamAngle(d: Drone, k: number): number {
    const dir = d.memo.dir ?? 1;
    const a0 = Math.PI / 2 + dir * 0.95;
    const a1 = Math.PI / 2 - dir * 0.95;
    return a0 + (a1 - a0) * k;
  }

  private beamEnd(d: Drone, w: DroneWorld, angle: number): { x: number; y: number } {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let len = 0;
    while (len < LENS.reach && !w.isSolid(d.x + dx * len, d.y + dy * len)) len += 6;
    return { x: d.x + dx * len, y: d.y + dy * len };
  }

  update(d: Drone, w: DroneWorld): void {
    const S = LENS;
    const p = w.player;
    d.vx = 0;
    d.vy = 0;
    // A boss's add has no home (-1): it holds where it was put.
    if (d.memo.hx === undefined) {
      d.memo.hx = d.homeX >= 0 ? d.homeX : d.x;
      d.memo.hy = d.homeX >= 0 ? d.homeY : d.y;
    }
    d.x = d.memo.hx;
    d.y = d.memo.hy + Math.sin(w.now * 0.002 + d.seed) * 2;
    feelRally(d, w);
    if (d.stunLeft > 0) {
      show(d, 'lens-dazed');
      if (d.state !== 'idle') {
        d.setState('idle');
        w.cancelThreat(d);
      }
      return;
    }
    switch (d.state) {
      case 'idle': {
        show(d, 'lens-idle');
        // Drinking: light streams into the glass.
        if (Math.random() < 0.3) {
          const a = Math.random() * Math.PI * 2;
          w.fx.light(d.x + Math.cos(a) * 40, d.y + Math.sin(a) * 40, 10, 0xffe2a0, 300, 0.5);
        }
        if (d.stateT >= pace.rest(S.drinkMs) && w.aggressive && !p.dead && Math.abs(p.x - d.x) < S.reach + 40) {
          d.memo.dir = p.x < d.x ? 1 : -1;
          d.setState('tell');
          w.threat(d, w.now + S.ventTellMs);
          playSfx(FLEET_SFX.shutter, 0.8);
        }
        return;
      }
      case 'tell': {
        show(d, 'lens-tell');
        const k = d.stateT / S.ventTellMs;
        // The sweep's path marked on the floor: each end of it and the arc between.
        for (let i = 0; i <= 4; i++) {
          const e = this.beamEnd(d, w, this.beamAngle(d, i / 4));
          w.telegraph.circle(e.x, e.y - 2, 6, TELL.fleet, 0.3 + k * 0.5);
        }
        const e0 = this.beamEnd(d, w, this.beamAngle(d, 0));
        w.telegraph.dashed(d.x, d.y, e0.x, e0.y, TELL.fleet, 0.3 + k * 0.6, w.now * 0.02, 1.5 + k * 1.5);
        if (d.stateT >= S.ventTellMs) {
          d.setState('vent');
          d.memo.landed = 0;
          playSfx(FLEET_SFX.vent, 0.9);
        }
        return;
      }
      case 'vent': {
        show(d, 'lens-vent');
        const k = Math.min(1, d.stateT / S.sweepMs);
        const a = this.beamAngle(d, k);
        const e = this.beamEnd(d, w, a);
        w.fx.beam(d.x, d.y, e.x, e.y, 0xfff2c8, 5, 60);
        w.fx.light(e.x, e.y, 34, 0xffd27a, 80, 0.9);
        if (Math.random() < 0.5) w.fx.burst('spark', e.x, e.y - 2, 1);
        if (!d.memo.landed && !p.dead && w.punch) {
          const dx = Math.cos(a);
          const dy = Math.sin(a);
          const len = Math.hypot(e.x - d.x, e.y - d.y);
          const t = Math.max(0, Math.min(len, (p.x - d.x) * dx + (p.centerY - d.y) * dy));
          if (Math.hypot(p.x - (d.x + dx * t), p.centerY - (d.y + dy * t)) < S.beamHalf + 8) {
            d.memo.landed = 1;
            w.punch(p.x, p.centerY, S.damage, Math.sign(p.x - d.x || 1) * 140);
          }
        }
        if (d.stateT >= S.sweepMs) {
          w.threat(d, w.now);
          d.setState('idle');
        }
        return;
      }
    }
  }

  harmful(): boolean {
    return false;
  }

  damageTakenMultiplier(d: Drone): number {
    return d.state === 'vent' ? LENS.ventMultiplier : stunMultiplier(d);
  }

  deathFx(d: Drone, w: DroneWorld): void {
    w.fx.burst('crystal', d.x, d.y, 16);
    w.fx.burst('spark', d.x, d.y, 10);
    w.fx.light(d.x, d.y, 120, 0xffe2a0, 900, 1);
    w.fx.popText(d.x, d.y - 24, 'LIGHT BACK!', 0xffe2a0, 1.1);
    playSfx(FLEET_SFX.rally, 0.8, 0.8);
    fleetEnv.lensesBroken++;
  }
}
