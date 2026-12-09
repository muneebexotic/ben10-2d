import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import { ALLY } from '../../../../config/nightfall';
import { SHIP_CEILING } from '../../../../levels/chapter12';
import { fleetEnv } from '../../../../entities/enemies/fleet/kit';
import { KEEP_SFX } from '../../../../entities/enemies/keep/sfx';
import type { Projectile } from '../../../../entities/Projectiles';
import type { Hit } from '../../../../entities/types';
import { chance } from '../../../../systems/Pacing';
import { RigActor } from '../../../../systems/hd/RigActor';
import { playSfx } from '../../../../systems/audio/Sfx';
import { castRig } from '../../../preload/cartoon/cast';
import { KEEP_ART } from '../../../preload/cartoon/keep/keys';
import { rigTextureKey } from '../../../preload/cartoon/rig';
import type { StoryKit } from '../../story/StoryKit';
import { TeamUp } from './TeamUp';

/**
 * What he's doing: `away` (not in the level yet), `scripted` (a story beat holds him), `follow` (at Ben's
 * back), `swing` (STAR-FORGED), `wall` (SHIELD WALL), `vault` (kneeling, shield up as a step), `leap`,
 * `down` (knocked down: never killed), `force` (shouldering a power door open).
 */
export type AllyState = 'away' | 'scripted' | 'follow' | 'swing' | 'wall' | 'vault' | 'leap' | 'down' | 'force';

export interface AllyHooks {
  /** A TEAM-UP! landed (OATH KEPT counts them). */
  onTeamUp(): void;
}

interface Door {
  id: string;
  x: number;
  floor: number;
  done: () => void;
}

/**
 * IRONCROWN at Ben's side for Chapter 12 (his oath from Chapter 10 paid).
 * He follows, swings the Starcleaver at what's near (it glows in the colour
 * of Ben's form and hits harder while Ben is an alien), steps in front of a
 * shot lined up on Ben (SHIELD WALL), kneels with his shield up under a
 * ledge Ben can't jump to (SHIELD VAULT), and forces the flagship's power
 * doors while Ben guards him. Enemies never kill him: three shots in the
 * back knock him down for a moment.
 */
export class IroncrownAlly {
  readonly actor: RigActor;
  readonly teamUp: TeamUp;
  private readonly shield: Phaser.GameObjects.Image;
  private readonly bar: Phaser.GameObjects.Graphics;
  state: AllyState = 'away';
  private stateT = 0;
  x = 0;
  y = 0;
  facing: 1 | -1 = 1;
  private clip = 'idle';
  private swingIn = 0;
  private wallIn = 0;
  private vaultIn = 0;
  /** Where he kneels for a vault (px), and which way the ledge lies from there. */
  private vaultX = 0;
  private vaultDir: 1 | -1 = 1;
  private struck = false;
  private hitsInBack = 0;
  private lastAim = -1;
  private lastBrace = -1;
  private holdMs = 0;
  private wallX = 0;
  private door: Door | null = null;
  private forced = 0;
  /** A leap: from, to, launch speed and how long it takes. */
  private readonly hop = { x0: 0, y0: 0, x1: 0, y1: 0, up: 0, ms: 0, then: 'follow' as AllyState };
  /** A scripted walk's goal (null: stand). */
  private walkTo: { x: number; done: (() => void) | null } | null = null;
  private readonly swingHit: Hit = { damage: 0, kind: 'melee', x: 0, y: 0, knockback: ALLY.swing.knockback, ally: true };
  private readonly guard = { x: 0, y: 0, w: 0, h: 0 };
  private readonly onShot = (shot: Projectile): void => this.shot(shot);
  /** Off while a cinematic or THE RUN holds the action. */
  fighting = true;

  constructor(
    private readonly kit: StoryKit,
    hooks: AllyHooks,
  ) {
    this.actor = new RigActor(kit.scene, castRig('ironcrown'), rigTextureKey('ironcrown'));
    this.actor.container.setDepth(DEPTH.player - 1).setVisible(false);
    this.shield = kit.scene.add.image(0, 0, KEEP_ART.kite).setDepth(DEPTH.player - 1).setVisible(false);
    this.bar = kit.scene.add.graphics().setDepth(DEPTH.player + 2).setVisible(false);
    this.teamUp = new TeamUp(kit, () => hooks.onTeamUp());
  }

  get present(): boolean {
    return this.state !== 'away';
  }

  /** He stands here (a story beat or a restart), facing `facing`, held by the story until `join()`. */
  place(x: number, feetY: number, facing: 1 | -1): void {
    this.x = x;
    this.y = feetY;
    this.facing = facing;
    this.walkTo = null;
    this.setState('scripted');
    this.play('idle');
    this.actor.container.setVisible(true);
  }

  /** A story beat poses him (talk, block, plant...). */
  pose(clip: string): void {
    this.play(clip);
  }

  /** A story beat walks him to `x` (px), then calls `done`. */
  walk(x: number, done: (() => void) | null = null): void {
    this.setState('scripted');
    this.walkTo = { x, done };
  }

  /** He fights at Ben's side from here. */
  join(): void {
    if (this.state === 'away') this.place(this.kit.player.x - this.kit.player.facing * ALLY.followGap, this.kit.player.y, this.kit.player.facing);
    this.walkTo = null;
    this.setState('follow');
  }

  leave(): void {
    this.setState('away');
    this.actor.container.setVisible(false);
    this.shield.setVisible(false);
    this.bar.setVisible(false);
    fleetEnv.shield = null;
  }

  /** A shot, a slam, the boss: he goes down for a moment (never out). */
  knockDown(fromX: number): void {
    if (this.state === 'away' || this.state === 'scripted' || this.state === 'down') return;
    this.facing = fromX < this.x ? -1 : 1;
    this.hitsInBack = 0;
    fleetEnv.shield = null;
    this.setState('down');
    this.play('stagger');
    this.kit.fx.burst('spark', this.x, this.y - 30, 10);
    playSfx(KEEP_SFX.clang, 0.9, 0.5);
  }

  /** He walks to a power door and forces it while Ben guards him; `done` when it gives. */
  forceDoor(id: string, x: number, floor: number, done: () => void): void {
    this.door = { id, x, floor, done };
    this.forced = 0;
    if (this.state !== 'away' && this.state !== 'down') this.setState('follow');
  }

  /** How far the door he's on has given (0..1), or -1 with no door. */
  get doorProgress(): number {
    return this.door ? this.forced / ALLY.forceMs : -1;
  }

  update(dtMs: number): void {
    if (this.state === 'away') return;
    this.stateT += dtMs;
    this.swingIn -= dtMs;
    this.wallIn -= dtMs;
    this.vaultIn -= dtMs;
    switch (this.state) {
      case 'scripted':
        this.scripted(dtMs);
        break;
      case 'follow':
        this.follow(dtMs);
        break;
      case 'swing':
        this.swinging();
        break;
      case 'wall':
        this.walling(dtMs);
        break;
      case 'vault':
        this.vaulting(dtMs);
        break;
      case 'leap':
        this.leaping();
        break;
      case 'down':
        if (this.stateT >= ALLY.downMs) this.getUp();
        break;
      case 'force':
        this.forcing(dtMs);
        break;
    }
    if (this.state !== 'scripted' && this.state !== 'leap') this.kit.projectiles.forEachActive('enemy', this.onShot);
    this.render(dtMs);
  }

  // ------------------------------------------------------------ Moving

  private setState(s: AllyState): void {
    this.state = s;
    this.stateT = 0;
    if (s !== 'wall') fleetEnv.shield = null;
    this.bar.setVisible(s === 'force');
  }

  private play(clip: string): void {
    this.clip = clip;
  }

  private ground(x: number): number {
    return this.kit.world.groundBelow(x, this.y - ALLY.stepUp - 2);
  }

  /** One step toward `tx` at `speed`; false when a wall, a drop or a gap stops him (he may leap instead). */
  private stepTo(tx: number, speed: number, dtMs: number): boolean {
    const dx = tx - this.x;
    if (Math.abs(dx) < 2) return true;
    const dir: 1 | -1 = dx < 0 ? -1 : 1;
    this.facing = dir;
    const nx = this.x + dir * Math.min(Math.abs(dx), speed * (dtMs / 1000));
    const lead = nx + dir * (ALLY.body.w / 2);
    const world = this.kit.world;
    if (world.isSolid(lead, this.y - ALLY.stepUp - 2) || world.isSolid(lead, this.y - ALLY.body.h + 4)) return false;
    const g = this.ground(nx);
    if (g - this.y > ALLY.dropDown) return false;
    this.x = nx;
    this.y = g;
    return true;
  }

  private scripted(dtMs: number): void {
    const w = this.walkTo;
    if (!w) return;
    const arrived = Math.abs(w.x - this.x) < 2;
    if (!arrived && this.stepTo(w.x, ALLY.speed, dtMs)) {
      this.play('walk');
      return;
    }
    this.walkTo = null;
    this.play('idle');
    w.done?.();
  }

  private follow(dtMs: number): void {
    const p = this.kit.player;
    const now = this.kit.now();
    const far = Math.abs(p.x - this.x) + Math.abs(p.y - this.y);
    if (far > ALLY.catchUp && p.grounded && !p.dead) {
      this.leapTo(p.x - p.facing * ALLY.followGap, p.y, 'follow');
      return;
    }
    if (this.fighting && !p.dead) {
      if (this.tryWall(now)) return;
      if (this.door && this.goForce(dtMs)) return;
      if (this.tryVault()) return;
      if (this.trySwing()) return;
    } else if (this.door && this.goForce(dtMs)) return;
    const tx = p.x - p.facing * ALLY.followGap;
    if (Math.abs(tx - this.x) <= 6) {
      this.facing = p.x < this.x ? -1 : 1;
      this.play('idle');
      return;
    }
    if (this.stepTo(tx, ALLY.speed, dtMs)) {
      this.play('walk');
      return;
    }
    // A ledge or a gap: leap after Ben once he's standing somewhere.
    if (p.grounded && Math.abs(p.y - this.y) + Math.abs(p.x - this.x) > ALLY.followGap) this.leapTo(tx, p.y, 'follow');
    else this.play('idle');
  }

  /** A ballistic leap to (x, feet y), peaking over the higher end. */
  private leapTo(x: number, feetY: number, then: AllyState): void {
    const g = ALLY.gravity;
    const h = this.hop;
    const landY = this.kit.world.groundBelow(x, feetY - TILE);
    h.x0 = this.x;
    h.y0 = this.y;
    h.x1 = x;
    h.y1 = landY;
    const peak = Math.min(h.y0, h.y1) - ALLY.hopApex * TILE;
    h.up = Math.sqrt(2 * g * (h.y0 - peak));
    h.ms = Math.max(ALLY.hopMinMs, ((h.up / g) + Math.sqrt((2 * (h.y1 - peak)) / g)) * 1000);
    h.then = then;
    this.facing = x < this.x ? -1 : 1;
    this.setState('leap');
    this.play('leap');
    playSfx(KEEP_SFX.swish, 0.5, 0.6);
  }

  private leaping(): void {
    const h = this.hop;
    const k = Math.min(1, this.stateT / h.ms);
    // The arc's shape over normalised time (the up speed sets its height; the length is stretched to `ms`).
    const t = (k * h.ms) / 1000;
    const T = h.ms / 1000;
    const g = (2 * (h.up * T - (h.y0 - h.y1))) / (T * T);
    this.x = h.x0 + (h.x1 - h.x0) * k;
    this.y = h.y0 - h.up * t + 0.5 * g * t * t;
    if (k < 1) return;
    this.x = h.x1;
    this.y = h.y1;
    this.kit.fx.burst('dust', this.x, this.y, 8);
    playSfx(KEEP_SFX.clang, 0.4, 0.4);
    this.setState(h.then);
    this.play('idle');
  }

  // ------------------------------------------------------------ Fighting

  /** STAR-FORGED: the Starcleaver at whatever's near, in front of him. */
  private trySwing(): boolean {
    if (this.swingIn > 0) return false;
    const S = ALLY.swing;
    const e = this.kit.nearestEnemy(this.x, this.y - 28, S.range);
    if (!e || Math.abs(e.y - (this.y - 28)) > 50) return false;
    this.facing = e.x < this.x ? -1 : 1;
    const ex = e.x - this.facing * S.reach * 0.6;
    if (Math.abs(e.x - this.x) > S.reach + 8 && !this.stepTo(ex, ALLY.speed * 1.4, 16)) return false;
    if (Math.abs(e.x - this.x) > S.reach + 8) {
      this.play('walk');
      return true;
    }
    this.struck = false;
    this.setState('swing');
    this.play('thrustTell');
    return true;
  }

  private swinging(): void {
    const S = ALLY.swing;
    if (this.stateT < S.windMs) return;
    if (!this.struck) {
      this.struck = true;
      this.play('thrust');
      const p = this.kit.player;
      const alien = p.form.kind === 'alien';
      const h = this.swingHit;
      h.damage = alien ? S.damage * S.alienPower : S.damage;
      h.x = this.x;
      h.y = this.y - 30;
      const hx = this.x + this.facing * S.reach * 0.75;
      const hy = this.y - 30;
      this.kit.combat.blast(hx, hy, S.reach * 0.6, h, true);
      const color = alien ? p.form.theme.color : ALLY.blade;
      this.kit.fx.ring(hx, hy, color, S.reach * 0.8, 200, 0.7);
      this.kit.fx.burst(alien ? p.form.theme.burst : 'spark', hx, hy, 6);
      playSfx(KEEP_SFX.swish, 0.8, 0.9);
      this.swingIn = S.cooldownMs;
      return;
    }
    if (this.stateT >= S.windMs + 300) {
      this.setState('follow');
      this.play('idle');
    }
  }

  /** SHIELD WALL: a shot lined up on Ben: he steps in front of it with his shield up. */
  private tryWall(now: number): boolean {
    if (this.tryBrace(now)) return true;
    const a = fleetEnv.aim;
    const W = ALLY.wall;
    if (a.at < 0 || a.at === this.lastAim || now - a.at > W.fresh || this.wallIn > 0) return false;
    this.lastAim = a.at;
    const p = this.kit.player;
    if (Math.abs(a.x - p.x) > W.range || Math.abs(a.y - p.y) > 3 * TILE) return false;
    const side: 1 | -1 = a.x < p.x ? -1 : 1;
    this.wallX = p.x + side * W.step;
    this.facing = side;
    this.wallIn = W.cooldownMs;
    this.holdMs = W.holdMs;
    this.setState('wall');
    this.play('block');
    playSfx(KEEP_SFX.clang, 0.6, 1.2);
    return true;
  }

  /** A big attack from one side (NIGHTFALL's sweep): he plants his shield between it and Ben for as long as it lasts. */
  private tryBrace(now: number): boolean {
    const b = fleetEnv.brace;
    if (b.at < 0 || b.at === this.lastBrace || now - b.at > ALLY.wall.fresh) return false;
    this.lastBrace = b.at;
    const p = this.kit.player;
    const side: 1 | -1 = b.x < p.x ? -1 : 1;
    this.wallX = p.x + side * ALLY.wall.step * 1.6;
    this.facing = side;
    this.holdMs = b.holdMs;
    this.setState('wall');
    this.play('block');
    this.kit.fx.popText(this.x, this.y - 70, 'BEHIND ME!', ALLY.blade);
    playSfx(KEEP_SFX.clang, 0.8, 0.8);
    return true;
  }

  private walling(dtMs: number): void {
    const W = ALLY.wall;
    const side = this.facing;
    this.stepTo(this.wallX, ALLY.speed * 2.2, dtMs);
    this.facing = side;
    this.play('block');
    const g = this.guard;
    g.w = W.box.w;
    g.h = W.box.h;
    g.x = this.x + (side > 0 ? 6 : -6 - W.box.w);
    g.y = this.y - W.box.h;
    fleetEnv.shield = g;
    if (this.stateT >= this.holdMs) {
      this.setState('follow');
      this.play('idle');
    }
  }

  /**
   * SHIELD VAULT: Ben stands under a ledge too high to jump to: he kneels, shield up, between Ben and the ledge a
   * step short of its edge, so Ben hops on facing it and the throw carries him over the edge.
   */
  private tryVault(): boolean {
    if (this.vaultIn > 0) return false;
    const p = this.kit.player;
    if (!p.grounded || Math.abs(p.x - this.x) > ALLY.followGap * 2 || Math.abs(p.y - this.y) > 4) return false;
    const edge = this.ledgeAbove(p.x, p.y, p.facing);
    if (edge === null) return false;
    this.vaultDir = p.facing;
    this.vaultX = edge - p.facing * ALLY.vault.kneelBack;
    this.setState('vault');
    this.play('block');
    return true;
  }

  /**
   * A floor between 5 and 11 rows over Ben, within a few tiles ahead, with room to stand on it: the x of its near
   * edge (px), or null.
   */
  private ledgeAbove(x: number, feetY: number, dir: 1 | -1): number | null {
    const world = this.kit.world;
    const V = ALLY.vault;
    for (let dx = 0; dx <= V.ahead; dx++) {
      const cx = x + dir * dx * TILE;
      for (let r = V.rows[0]; r <= V.rows[1]; r++) {
        const y = feetY - r * TILE;
        // A floor is ground or a one-way platform (the vault's own ledge is one).
        const floor = world.isSolid(cx, y) || world.isOneWay(cx, y);
        if (floor && !world.isSolid(cx, y - TILE) && !world.isSolid(cx, y - 2 * TILE)) {
          // Nothing solid between Ben and it (a ceiling isn't a ledge).
          let clear = true;
          for (let k = 1; k < r; k++) if (world.isSolid(cx, feetY - k * TILE - 2)) clear = false;
          if (!clear) continue;
          // Its near edge: walk back along the floor's row to where it starts.
          let col = Math.floor(cx / TILE);
          const row = Math.floor(y / TILE);
          const standable = (c: number) => world.isSolid(c * TILE + 1, row * TILE + 1) || world.isOneWay(c * TILE + 1, row * TILE + 1);
          for (let n = 0; n < V.ahead + 1 && standable(col - dir); n++) col -= dir;
          return dir > 0 ? col * TILE : (col + 1) * TILE;
        }
      }
    }
    return null;
  }

  private vaulting(dtMs: number): void {
    const p = this.kit.player;
    const V = ALLY.vault;
    // To his spot first (a wall in the way: he kneels where he stands).
    if (Math.abs(this.vaultX - this.x) > 3 && this.stepTo(this.vaultX, ALLY.speed, dtMs)) {
      this.play('walk');
      return;
    }
    this.facing = p.x < this.x ? -1 : 1;
    this.play('block');
    const topY = this.y - V.shieldTop;
    // Ben drops onto the shield's face: thrown up and over toward the ledge.
    if (p.vy > 0 && Math.abs(p.x - this.x) <= V.catch.w / 2 + 6 && p.y >= topY - V.catch.h && p.y <= topY + 6) {
      p.setVelocity(this.vaultDir * V.push, -V.launch);
      p.launch(-V.launch, false);
      this.kit.fx.ring(this.x, topY, ALLY.gold, 46, 320);
      this.kit.fx.burst('gold', this.x, topY, 12);
      this.kit.fx.popText(this.x, topY - 20, 'VAULT!', ALLY.gold, 1.1);
      playSfx(KEEP_SFX.clang, 1, 1.1);
      this.vaultIn = V.every;
      this.setState('follow');
      return;
    }
    const near = Math.abs(p.x - this.x) <= ALLY.followGap * 2.5 && Math.abs(p.y - this.y) < V.rows[0] * TILE;
    if (!near || (p.grounded && this.stateT > V.window && this.ledgeAbove(p.x, p.y, this.vaultDir) === null)) {
      this.vaultIn = V.every;
      this.setState('follow');
    }
  }

  // ------------------------------------------------------------ Doors

  /** Off to the door he's been asked to force; true while that's what he's doing. */
  private goForce(dtMs: number): boolean {
    const d = this.door!;
    const at = d.x * TILE - ALLY.body.w / 2 - 2;
    if (Math.abs(at - this.x) > 3) {
      if (!this.stepTo(at, ALLY.speed, dtMs)) return false;
      this.play('walk');
      return true;
    }
    this.facing = 1;
    this.setState('force');
    this.play('chargeTell');
    playSfx(KEEP_SFX.clang, 0.8, 0.6);
    return true;
  }

  private forcing(dtMs: number): void {
    const d = this.door;
    if (!d) {
      this.setState('follow');
      return;
    }
    this.forced += dtMs;
    const k = Math.min(1, this.forced / ALLY.forceMs);
    this.play(k < 0.85 ? 'chargeTell' : 'charge');
    const hx = d.x * TILE;
    if (this.kit.time.scale > 0 && chance(ALLY.forceSparks)) this.kit.fx.burst('spark', hx, this.y - 20 - Math.random() * 30, 2);
    const b = this.bar;
    b.clear();
    b.fillStyle(0x000000, 0.6).fillRect(this.x - 20, this.y - 74, 40, 5);
    b.fillStyle(ALLY.gold, 1).fillRect(this.x - 19, this.y - 73, 38 * k, 3);
    if (k < 1) return;
    this.door = null;
    this.kit.collapse({ x: d.x, y: SHIP_CEILING, w: 1, h: d.floor - SHIP_CEILING });
    this.kit.fx.burst('debris', hx, this.y - 30, 18);
    this.kit.fx.burst('spark', hx, this.y - 30, 14);
    this.kit.fx.shake(0.01, 260);
    playSfx(KEEP_SFX.clang, 1, 0.4);
    this.setState('follow');
    this.play('idle');
    d.done();
  }

  private getUp(): void {
    this.setState('follow');
    this.play('idle');
    this.kit.fx.burst('dust', this.x, this.y, 8);
    this.kit.fx.ring(this.x, this.y - 30, ALLY.blade, 34, 260, 0.6);
  }

  // ------------------------------------------------------------ Shots

  /** An enemy shot reaches him: his shield takes it from the front (or the wall's box); in the back it hurts. */
  private shot(s: Projectile): void {
    const W = fleetEnv.shield;
    if (W && s.x >= W.x - s.radius && s.x <= W.x + W.w + s.radius && s.y >= W.y && s.y <= W.y + W.h) {
      this.kit.projectiles.kill(s, true);
      this.kit.fx.burst('spark', s.x, s.y, 4);
      playSfx(KEEP_SFX.clang, 0.5, 1 + Math.random() * 0.2);
      return;
    }
    if (Math.abs(s.x - this.x) > ALLY.body.w / 2 + s.radius || s.y < this.y - ALLY.body.h || s.y > this.y) return;
    this.kit.projectiles.kill(s, true);
    const front = (s.x - this.x) * this.facing > 0 || s.vx * this.facing < 0;
    if (front || this.state === 'down') {
      this.kit.fx.burst('spark', s.x, s.y, 3);
      playSfx(KEEP_SFX.clang, 0.4, 1.1);
      return;
    }
    if (++this.hitsInBack >= ALLY.hitsToDown) this.knockDown(s.x);
  }

  // ------------------------------------------------------------ Drawing

  private render(dtMs: number): void {
    const a = this.actor;
    const s = ALLY.scale;
    a.container.setPosition(this.x, this.y);
    a.container.scaleX = s * this.facing;
    a.container.scaleY = s;
    if (a.clipName !== this.clip) a.play(this.clip);
    a.update(dtMs);
    const raised = this.clip === 'block' || this.clip === 'chargeTell' || this.clip === 'charge';
    const vault = this.state === 'vault';
    this.shield
      .setVisible(this.state !== 'down')
      .setPosition(this.x + this.facing * (vault ? 4 : raised ? 18 : 10) * (s / 1.5), this.y - (vault ? ALLY.vault.shieldTop - 6 : raised ? 40 : 30) * (s / 1.5))
      .setRotation(vault ? this.facing * 1.45 : 0)
      .setScale(this.facing * 0.85, 0.85);
    if (vault) this.shield.setTint(Math.floor(this.kit.now() / 220) % 2 === 0 ? 0xffffff : ALLY.gold);
    else this.shield.clearTint();
    this.kit.lighting.add(this.x + this.facing * 22, this.y - 34, 24, ALLY.blade, 0.45);
  }

  destroy(): void {
    this.teamUp.destroy();
    this.actor.destroy();
    this.shield.destroy();
    this.bar.destroy();
    fleetEnv.shield = null;
  }
}
