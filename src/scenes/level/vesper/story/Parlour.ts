import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import { CH9_BEATS } from '../../../../config/chapter9';
import { PALETTE } from '../../../../config/palette';
import { TELL } from '../../../../config/tells';
import type { VesperPlan } from '../../../../levels/types';
import type { Damageable, Hazard, Hit, HitResult, Rect } from '../../../../entities/types';
import type { Controls } from '../../../../systems/InputMap';
import { pace } from '../../../../systems/Difficulty';
import { EventBus } from '../../../../systems/EventBus';
import { playSfx } from '../../../../systems/audio/Sfx';
import { VESPER_SFX } from '../../../../entities/enemies/vesper/sfx';
import { VESPER_ART } from '../../../preload/cartoon/vesper/keys';
import { TEX } from '../../../preload/assetKeys';
import type { FamilyActor } from '../../family/FamilyActor';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { Lamp, VesperSystems } from '../VesperSystems';
import { CH9_FREED, CH9_POSSESSED } from './lines';

type Phase = 'wait' | 'enter' | 'fight' | 'out' | 'talk' | 'done';
type Move = 'idle' | 'throwTell' | 'lungeTell' | 'lunge' | 'snuffTell';

/** Max while UMBRA has him: something to hit that never takes damage (NOT GRANDPA!), and that hurts on a lunge. */
class PossessedMax implements Damageable, Hazard {
  readonly countsAsEnemy = false;
  readonly stopsThrows = true;
  x = 0;
  y = 0;
  on = false;
  harmful = false;
  readonly damage = CH9_BEATS.parlour.lungeDamage;
  constructor(private readonly onHit: (hit: Hit) => void) {}
  get alive(): boolean {
    return this.on;
  }
  get active(): boolean {
    return this.harmful;
  }
  hurtbox(out: Rect): boolean {
    if (!this.on) return false;
    out.x = this.x - 9;
    out.y = this.y - 34;
    out.w = 18;
    out.h = 34;
    return true;
  }
  hitbox(out: Rect): boolean {
    if (!this.harmful) return false;
    out.x = this.x - 8;
    out.y = this.y - 30;
    out.w = 16;
    out.h = 28;
    return true;
  }
  takeHit(hit: Hit): HitResult {
    if (!this.on) return 'none';
    this.onHit(hit);
    return 'blocked';
  }
}

/** A thrown piece of furniture (a book, a picture, a footstool): floats up (the tell), then flies on an arc. */
interface Thrown {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  flying: boolean;
}

/**
 * GRANDPA?: Ben walks into the parlour and the doors slam behind and ahead.
 * Max is standing by the cold fireplace; UMBRA slips into him. Max fights
 * with UMBRA's strength: furniture floated up and thrown (the tell: it lifts
 * and a red arc shows where it'll land), a lunge (arms out, a red lane), and
 * now and then he snuffs a lit lamp (it flickers red first). Ben can't hurt
 * him. Every lamp lit loosens UMBRA's grip (he staggers); all three and
 * UMBRA is burned out of him and sinks through the floor. Gwen's reveal pins
 * the shadow on him for a moment. GRANDPA'S BACK for doing it unhurt.
 */
export class Parlour implements SetPiece {
  private phase: Phase = 'wait';
  private t = 0;
  private move: Move = 'idle';
  private moveT = 0;
  private nextMoveAt = 0;
  private nextSnuffAt = 0;
  private staggerLeft = 0;
  private pinLeft = 0;
  private notGrandpaAt = 0;
  private lungeDir: 1 | -1 = 1;
  private hurtDuring = false;
  private target: Lamp | null = null;
  private readonly body: PossessedMax;
  private readonly thrown: Thrown[] = [];
  private shadow: Phaser.GameObjects.Image | null = null;
  private readonly lamps: Lamp[];
  private lastLit = 0;
  private maxPlaced = false;
  private readonly doors: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: VesperPlan,
    private readonly max: FamilyActor,
    systems: VesperSystems,
    resumeX: number,
  ) {
    const P = plan.parlour;
    this.lamps = P.lamps.map((id) => systems.lamp(id)).filter((l): l is Lamp => l !== undefined);
    this.body = new PossessedMax((h) => this.hitMax(h));
    kit.addTarget(this.body, this.body);
    // Past the parlour: it's done (the lamps are lit by the systems), Max is back to himself and stays here on the radio.
    if (resumeX > P.toX) {
      this.phase = 'done';
      this.placeMax();
      return;
    }
    // Max is placed by the fireplace once Ben nears the parlour (he went ahead to find the fuse box); until then the
    // cold open has him (the same actor walks the road with the family).
  }

  /** Max by the cold fireplace, waiting (he got there first). */
  private placeMax(): void {
    const P = this.plan.parlour;
    this.maxPlaced = true;
    this.max.place(P.maxX * TILE, P.floor * TILE);
    this.max.face(-1);
    this.max.pose('think');
  }

  get cinematic(): boolean {
    return this.phase === 'enter' || this.phase === 'talk' || this.phase === 'out';
  }

  get storyLock(): boolean {
    return this.phase !== 'wait' && this.phase !== 'done';
  }

  update(dtMs: number, _realDtMs: number, controls: Controls): void {
    if (this.phase === 'done' || this.phase === 'wait') {
      if (this.phase === 'wait' && !this.maxPlaced && this.kit.player.x >= (this.plan.parlour.fromX - 8) * TILE) this.placeMax();
      this.max.update(dtMs);
      if (this.phase === 'wait' && this.kit.player.x >= this.plan.parlour.triggerX * TILE && !this.kit.player.dead) {
        if (!this.maxPlaced) this.placeMax();
        this.start();
      }
      return;
    }
    this.t += dtMs;
    const kit = this.kit;
    const p = kit.player;
    const P = CH9_BEATS.parlour;
    this.max.update(dtMs);
    this.body.x = this.max.x;
    this.body.y = this.max.feetY;
    this.updateThrown(dtMs);
    this.updateShadow();
    switch (this.phase) {
      case 'enter':
        if (controls.skip) kit.dialogue.stop(true);
        break;
      case 'fight': {
        // A lamp he's snuffing counts as dark already (it fades out; relit, it counts again).
        const lit = this.litCount();
        if (lit > this.lastLit) {
          // A lamp caught: UMBRA's grip slips. Max staggers, the shadow on him tears.
          this.staggerLeft = P.staggerMs;
          this.cancelMove();
          kit.fx.popText(this.max.x, this.max.feetY - 46, lit === this.lamps.length ? 'BURN!' : 'IT HATES THAT!', PALETTE.umbra);
          kit.fx.burst('ghost', this.max.x, this.max.centerY, 12);
          playSfx(VESPER_SFX.scream, 0.55, 1.3);
          this.max.hold('hurt', 500);
        }
        this.lastLit = lit;
        if (lit >= this.lamps.length) {
          this.exorcise();
          break;
        }
        // Gwen's reveal pins the shadow on him.
        if (p.extraSense > 0 && Math.hypot(p.x - this.max.x, p.centerY - this.max.centerY) < p.extraSense) {
          if (this.pinLeft <= 0) kit.fx.popText(this.max.x, this.max.feetY - 46, 'PINNED!', PALETTE.mana);
          this.pinLeft = P.pinMs;
          this.cancelMove();
        }
        if (this.staggerLeft > 0) this.staggerLeft -= dtMs;
        if (this.pinLeft > 0) this.pinLeft -= dtMs;
        if (this.staggerLeft <= 0 && this.pinLeft <= 0) this.fight(dtMs);
        break;
      }
      case 'out':
        if (this.t >= P.exorciseMs) this.freedTalk();
        break;
    }
  }

  private start(): void {
    const kit = this.kit;
    const P = this.plan.parlour;
    this.phase = 'enter';
    this.t = 0;
    // Both doors slam.
    for (const x of [P.fromX, P.toX]) {
      const rect = { x, y: P.top, w: 1, h: P.floor - P.top };
      kit.seal(rect);
      kit.world.hideHdCells(rect);
      const door = kit.scene.add.image(x * TILE, P.top * TILE, VESPER_ART.door).setOrigin(0, 0).setDepth(DEPTH.terrain + 1);
      this.doors.push(door);
      kit.fx.burst('dust', x * TILE + TILE / 2, P.floor * TILE - 8, 8);
    }
    playSfx(VESPER_SFX.splinter, 0.8, 0.6);
    playSfx(VESPER_SFX.breath, 1, 0.7);
    const p = kit.player;
    p.controlsEnabled = false;
    p.setVelocityX(0);
    kit.setLetterbox(true);
    kit.fx.glitch(500);
    // The shadow pours into him.
    // A dark halo round him (a soft glow, multiplied), with wisps of shadow rising off him while UMBRA holds on.
    this.shadow = kit.scene.add.image(this.max.x, this.max.centerY, TEX.light).setDepth(DEPTH.player - 3).setTint(0x2a1e52).setBlendMode(Phaser.BlendModes.MULTIPLY).setScale(1.2).setAlpha(0.9);
    this.max.pose('surprise');
    this.max.sprite.setTint(0x8a80c0);
    kit.dialogue.play(CH9_POSSESSED, { skippable: true, onDone: () => this.toFight() });
    // Any hit landed on Ben during the fight costs GRANDPA'S BACK.
    EventBus.on('player:health', (e) => {
      if (this.phase === 'fight' && e.delta < 0) this.hurtDuring = true;
    }, this);
  }

  private toFight(): void {
    const kit = this.kit;
    this.phase = 'fight';
    this.t = 0;
    kit.player.controlsEnabled = true;
    kit.setLetterbox(false);
    this.body.on = true;
    this.nextMoveAt = kit.now() + 900;
    this.nextSnuffAt = kit.now() + this.span(CH9_BEATS.parlour.snuffEveryMs);
    this.lastLit = this.litCount();
    this.max.pose('angry');
  }

  /** Lamps burning now (one he's snuffing counts as dark already). A loop: it's asked every frame. */
  private litCount(): number {
    let n = 0;
    for (const l of this.lamps) if (l.lit && l.snuffLeft <= 0) n++;
    return n;
  }

  /** The `i`th lamp burning now. */
  private litLamp(i: number): Lamp | null {
    for (const l of this.lamps) if (l.lit && l.snuffLeft <= 0 && i-- === 0) return l;
    return null;
  }

  private span(r: readonly [number, number]): number {
    return r[0] + Math.random() * (r[1] - r[0]);
  }

  private hitMax(hit: Hit): void {
    const kit = this.kit;
    const now = kit.now();
    if (now < this.notGrandpaAt) return;
    this.notGrandpaAt = now + CH9_BEATS.parlour.notGrandpaMs;
    kit.fx.popText(this.max.x, this.max.feetY - 46, 'NOT GRANDPA!', PALETTE.uiDim);
    void hit;
  }

  private cancelMove(): void {
    if (this.move === 'idle') return;
    this.kit.cancelThreat(this);
    if (this.move === 'snuffTell') this.target = null;
    this.move = 'idle';
    this.body.harmful = false;
    for (const th of this.thrown) if (!th.flying) th.img.destroy();
    for (let i = this.thrown.length - 1; i >= 0; i--) if (!this.thrown[i].flying) this.thrown.splice(i, 1);
    this.nextMoveAt = this.kit.now() + 700;
  }

  private fight(dtMs: number): void {
    const kit = this.kit;
    const now = kit.now();
    const p = kit.player;
    const P = CH9_BEATS.parlour;
    const plan = this.plan.parlour;
    this.moveT += dtMs;
    switch (this.move) {
      case 'idle': {
        // He shambles toward Ben.
        const dx = p.x - this.max.x;
        this.max.face(dx > 0 ? 1 : -1);
        if (Math.abs(dx) > 40) {
          const x = Phaser.Math.Clamp(this.max.x + Math.sign(dx) * P.walkSpeed * (dtMs / 1000), (plan.fromX + 1.5) * TILE, (plan.toX - 0.5) * TILE);
          this.max.place(x, this.max.feetY);
          if (this.max.posing !== 'walk') this.max.pose('walk');
        } else if (this.max.posing !== 'angry') this.max.pose('angry');
        const litNow = this.litCount();
        if (now >= this.nextSnuffAt && litNow > 0) {
          this.target = this.litLamp(Math.floor(Math.random() * litNow));
          this.begin('snuffTell', P.snuffTellMs);
          playSfx(VESPER_SFX.breath, 0.8, 1.2);
        } else if (now >= this.nextMoveAt) {
          if (Math.abs(dx) < 110 && Math.random() < 0.55) {
            this.lungeDir = dx > 0 ? 1 : -1;
            this.begin('lungeTell', P.lungeTellMs);
            this.max.pose('guard');
          } else this.throwSomething();
        }
        break;
      }
      case 'throwTell':
        if (this.moveT >= P.throwTellMs) {
          const th = this.thrown.find((x) => !x.flying);
          if (th) {
            const v = this.arc(th.x, th.y);
            th.vx = v.vx;
            th.vy = v.vy;
            th.flying = true;
            playSfx(VESPER_SFX.breath, 0.6, 1.4);
          }
          this.end();
        } else {
          const th = this.thrown.find((x) => !x.flying);
          if (th) {
            th.y -= (24 * dtMs) / 1000;
            th.img.setPosition(th.x + Math.sin(this.moveT * 0.03) * 1.5, th.y).setRotation(Math.sin(this.moveT * 0.01) * 0.3);
            this.drawArc(th.x, th.y, this.moveT / P.throwTellMs);
          }
        }
        break;
      case 'lungeTell': {
        const k = this.moveT / P.lungeTellMs;
        const len = P.lungeSpeed * (P.lungeMs / 1000);
        kit.telegraph.zone(this.lungeDir > 0 ? this.max.x : this.max.x - len, this.max.feetY - 30, len, 30, TELL.umbra, 0.15 + k * 0.5, 0, this.lungeDir);
        if (this.moveT >= P.lungeTellMs) {
          this.move = 'lunge';
          this.moveT = 0;
          this.body.harmful = true;
          this.max.pose('run');
        }
        break;
      }
      case 'lunge': {
        const x = Phaser.Math.Clamp(this.max.x + this.lungeDir * P.lungeSpeed * (dtMs / 1000), (plan.fromX + 1.5) * TILE, (plan.toX - 0.5) * TILE);
        this.max.place(x, this.max.feetY);
        if (this.moveT >= P.lungeMs) this.end();
        break;
      }
      case 'snuffTell': {
        const l = this.target;
        if (!l || !l.lit) {
          this.end();
          break;
        }
        this.max.pose('point');
        this.max.face(l.x > this.max.x ? 1 : -1);
        // The lamp flickers red: hit Max's arm down? No: get there and stand by it, or relight it after.
        kit.telegraph.circle(l.x, l.ly, 16 + (this.moveT / P.snuffTellMs) * 10, TELL.umbra, 0.3 + (this.moveT / P.snuffTellMs) * 0.5);
        if (this.moveT >= P.snuffTellMs) {
          l.snuff(600);
          kit.fx.popText(l.x, l.ly - 14, 'SNUFFED!', PALETTE.umbra);
          this.target = null;
          this.nextSnuffAt = now + this.span(P.snuffEveryMs);
          this.end();
        }
        break;
      }
    }
  }

  private begin(move: Move, tellMs: number): void {
    this.move = move;
    this.moveT = 0;
    this.kit.threat(this, this.kit.now() + tellMs);
  }

  private end(): void {
    this.move = 'idle';
    this.moveT = 0;
    this.body.harmful = false;
    this.nextMoveAt = this.kit.now() + pace.rest(this.span(CH9_BEATS.parlour.restMs));
    this.max.pose('angry');
  }

  /** A book or a picture frame floats up off the shelves. */
  private throwSomething(): void {
    const kit = this.kit;
    const x = this.max.x + (Math.random() - 0.5) * 40;
    const y = this.max.feetY - 40;
    const img = kit.scene.add.image(x, y, VESPER_ART.portrait).setDepth(DEPTH.props + 2).setScale(0.6).setTint(0xb8a0ff);
    this.thrown.push({ img, x, y, vx: 0, vy: 0, life: 2400, flying: false });
    this.begin('throwTell', CH9_BEATS.parlour.throwTellMs);
    this.max.pose('point');
    playSfx(VESPER_SFX.creak, 0.7, 1.4);
  }

  private arc(x: number, y: number): { vx: number; vy: number } {
    const P = CH9_BEATS.parlour;
    const p = this.kit.player;
    const dx = p.x - x;
    const t = Math.max(0.35, Math.min(1.2, Math.abs(dx) / P.throwSpeed));
    return { vx: dx / t, vy: (p.centerY - y) / t - 0.5 * P.throwGravity * t };
  }

  private drawArc(x0: number, y0: number, k: number): void {
    const P = CH9_BEATS.parlour;
    const v = this.arc(x0, y0);
    let x = x0;
    let y = y0;
    const dt = 0.08;
    for (let i = 0; i < 8; i++) {
      const nx = x + v.vx * dt;
      const ny = y + (v.vy + P.throwGravity * dt * (i + 0.5)) * dt;
      if (i % 2 === 0) this.kit.telegraph.line(x, y, nx, ny, TELL.umbra, 0.2 + k * 0.6, 1);
      x = nx;
      y = ny;
    }
  }

  private updateThrown(dtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    const P = CH9_BEATS.parlour;
    const dt = dtMs / 1000;
    for (let i = this.thrown.length - 1; i >= 0; i--) {
      const th = this.thrown[i];
      if (!th.flying) continue;
      th.vy += P.throwGravity * dt;
      th.x += th.vx * dt;
      th.y += th.vy * dt;
      th.life -= dtMs;
      th.img.setPosition(th.x, th.y).setRotation(th.img.rotation + dt * 8);
      const hitBen = !p.dead && Math.abs(p.x - th.x) < 12 && Math.abs(p.centerY - th.y) < 18;
      if (hitBen) kit.onPlayerHurt(p.takeDamage(P.throwDamage, th.x, 'shot'));
      if (hitBen || th.life <= 0 || kit.world.isSolid(th.x, th.y)) {
        kit.fx.burst('debris', th.x, th.y, 6);
        playSfx(VESPER_SFX.splinter, 0.5, 1.3);
        th.img.destroy();
        this.thrown.splice(i, 1);
      }
    }
  }

  private updateShadow(): void {
    const s = this.shadow;
    if (!s) return;
    const on = this.phase === 'fight' || this.phase === 'enter';
    const grip = on ? 1 - this.lastLit / Math.max(1, this.lamps.length) : 0;
    s.setPosition(this.max.x, this.max.centerY - 4).setAlpha(0.35 + grip * 0.6).setScale(0.9 + grip * 0.5 + Math.sin(this.t * 0.006) * 0.05);
    if (on && Math.floor(this.t / 140) !== Math.floor((this.t - 16) / 140)) this.kit.fx.burst('ghost', this.max.x + (Math.random() - 0.5) * 14, this.max.feetY - 10 - Math.random() * 24, 1);
    // His eyes burn with UMBRA's light.
    if (on) this.kit.lighting.add(this.max.x + this.max.facing * 2, this.max.feetY - 30, 10, 0x9aff9a, 0.9);
  }

  /** All three lit: UMBRA is burned out of him, and sinks through the floor. */
  private exorcise(): void {
    const kit = this.kit;
    this.cancelMove();
    this.phase = 'out';
    this.t = 0;
    this.body.on = false;
    this.body.harmful = false;
    kit.player.controlsEnabled = false;
    kit.player.setVelocityX(0);
    kit.setLetterbox(true);
    kit.fx.glitch(600);
    playSfx(VESPER_SFX.scream, 1, 0.8);
    kit.fx.burst('ghost', this.max.x, this.max.centerY, 30);
    this.max.sprite.clearTint();
    this.max.pose('defeat');
    if (this.shadow) {
      kit.scene.tweens.add({ targets: this.shadow, y: this.max.feetY + 30, alpha: 0, scale: 0.4, duration: 1200, ease: 'Cubic.easeIn' });
    }
    if (!this.hurtDuring) kit.achievement('grandpas-back');
  }

  private freedTalk(): void {
    const kit = this.kit;
    this.phase = 'talk';
    this.max.pose('idle');
    kit.dialogue.play(CH9_FREED, { skippable: true, onDone: () => this.finish() });
  }

  private finish(): void {
    if (this.phase === 'done') return;
    this.phase = 'done';
    const kit = this.kit;
    const P = this.plan.parlour;
    kit.player.controlsEnabled = true;
    kit.setLetterbox(false);
    // The doors swing open again.
    for (const x of [P.fromX, P.toX]) kit.collapse({ x, y: P.top, w: 1, h: P.floor - P.top });
    for (const d of this.doors) kit.scene.tweens.add({ targets: d, alpha: 0, duration: 400, onComplete: () => d.destroy() });
    this.doors.length = 0;
    this.shadow?.destroy();
    this.shadow = null;
    this.max.pose('think');
    EventBus.offContext(this);
  }

  destroy(): void {
    for (const th of this.thrown) th.img.destroy();
    this.shadow?.destroy();
    for (const d of this.doors) d.destroy();
    EventBus.offContext(this);
  }
}
