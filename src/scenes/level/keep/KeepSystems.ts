import Phaser from 'phaser';
import { DEPTH, FX, TILE } from '../../../config/constants';
import { KEEP_ALARM, KEEP_DISTRACT, KEEP_HIDE, KEEP_SIGHT, KEEP_TORCH, KEEP_UNSEEN, SHADOW_RUN, TAKEDOWN, TAKEDOWN_CAM } from '../../../config/keep';
import { PALETTE } from '../../../config/palette';
import { activeDifficultyId } from '../../../systems/Difficulty';
import { formatTime } from '../../../systems/RunStats';
import { cameraZoom } from '../../../systems/CameraZoom';
import { keepEnv, makeNoise, resetKeepEnv } from '../../../entities/enemies/keep/kit';
import { KEEP_SFX } from '../../../entities/enemies/keep/sfx';
import { visibilityOf } from '../../../entities/enemies/keep/sight';
import type { GuardView } from '../../../entities/enemies/keep/brains';
import type { Drone } from '../../../entities/enemies/Drone';
import type { Damageable, Hit, HitResult, Rect } from '../../../entities/types';
import type { EntitySpawn, KeepKind } from '../../../levels/types';
import { castRig } from '../../preload/cartoon/cast';
import { rigTextureKey } from '../../preload/cartoon/rig';
import { KEEP_ART, KEEP_ORIGIN, TORCH_ART, TORCH_FRAME } from '../../preload/cartoon/keep/keepArt';
import { RigActor } from '../../../systems/hd/RigActor';
import { TakedownCam } from '../../../systems/TakedownCam';
import { playSfx } from '../../../systems/audio/Sfx';
import { EventBus } from '../../../systems/EventBus';
import { lineOfSight } from '../../../entities/enemies/brainKit';
import { Tanks } from '../plumber/water/Tanks';
import type { SetPiece, StoryKit } from '../story/StoryKit';
import type { Controls } from '../../../systems/InputMap';

type TorchSpawn = Extract<EntitySpawn, { type: 'torch' }>;
type HideSpawn = Extract<EntitySpawn, { type: 'hideSpot' }>;
type WardSpawn = Extract<EntitySpawn, { type: 'ward' }>;
type SeekerSpawn = Extract<EntitySpawn, { type: 'seeker' }>;

/** A torch: any hit snuffs it (fire relights it); a guard who notices relights it. */
class Torch implements Damageable {
  readonly countsAsEnemy = false;
  readonly img: Phaser.GameObjects.Image;
  readonly x: number;
  readonly foot: number;
  readonly flameY: number;
  lit = true;
  private readonly box: Rect;

  constructor(
    scene: Phaser.Scene,
    readonly spawn: TorchSpawn,
    private readonly onChange: (t: Torch, by: Hit | null) => void,
  ) {
    const art = TORCH_ART[spawn.look];
    this.x = spawn.x * TILE + TILE / 2;
    // A post stands on row y; a wall torch's bracket is at the bottom of row y.
    this.foot = spawn.look === 'post' ? spawn.y * TILE : (spawn.y + 1) * TILE;
    this.flameY = this.foot - art.flameY;
    this.img = scene.add.image(this.x, this.foot, art.key, TORCH_FRAME.lit).setOrigin(art.ox, art.oy).setDepth(DEPTH.decorBack + 1);
    this.box = { x: this.x - KEEP_TORCH.hitW / 2, y: this.flameY - KEEP_TORCH.hitH / 2, w: KEEP_TORCH.hitW, h: KEEP_TORCH.hitH };
  }

  get alive(): boolean {
    return true;
  }

  hurtbox(out: Rect): boolean {
    out.x = this.box.x;
    out.y = this.box.y;
    out.w = this.box.w;
    out.h = this.box.h;
    return true;
  }

  takeHit(hit: Hit): HitResult {
    const fire = hit.kind === 'fire' || hit.kind === 'burst' || hit.kind === 'rocket';
    if (fire && !this.lit) this.set(true, hit);
    else if (!fire && this.lit) this.set(false, hit);
    return 'none';
  }

  set(lit: boolean, by: Hit | null): void {
    if (this.lit === lit) return;
    this.lit = lit;
    this.img.setFrame(lit ? TORCH_FRAME.lit : TORCH_FRAME.out);
    this.onChange(this, by);
  }
}

interface HideSpot {
  x0: number;
  x1: number;
  floor: number;
  img: Phaser.GameObjects.Image;
}

/** A ward of the keep: its alarm, its gates, its reinforcements, and whether Ben crossed it unseen. */
interface Ward {
  spawn: WardSpawn;
  from: number;
  to: number;
  alarm: boolean;
  clearAt: number;
  bellAt: number;
  rang: boolean;
  passed: boolean;
  /** No ALL CLEAR before this (game ms): a trap's knights are still on their way in. */
  holdUntil: number;
  gates: Array<{ rect: { x: number; y: number; w: number; h: number }; img: Phaser.GameObjects.Image; shut: boolean }>;
}

interface Seeker {
  spawn: SeekerSpawn;
  x: number;
  y: number;
  img: Phaser.GameObjects.Image;
  beam: Phaser.GameObjects.Image;
  aimX: number;
  meter: number;
}

/** Where each knight's lantern hangs while he lies knocked out. */
const DOWN_SCALE: Readonly<Record<KeepKind, number>> = { squire: 1, shieldbearer: 1, arbalist: 1, sentinel: 1 };

/**
 * Chapter 10's systems (Ravenspire Keep): the stealth rules every guard is
 * judged by (`keepEnv`: how visible Ben is, hidden or not, torchlight, line
 * of sight), the torches (snuffed by any hit, relit by guards or fire), the
 * hiding spots, the wards (an alarm shuts a ward's portcullises, wakes its
 * sentinels and brings reinforcements; ALL CLEAR when the alerted are down;
 * UNSEEN for crossing a ward without one), the vault's seeker lights, the
 * guards' lantern cones and suspicion meters, knights left lying where they
 * went down (ZZZ), the trapdoor's disguise and the rock pool.
 */
export class KeepSystems implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  readonly torches: Torch[] = [];
  private readonly spots: HideSpot[] = [];
  readonly wards: Ward[] = [];
  private readonly seekers: Seeker[] = [];
  private readonly cones: Phaser.GameObjects.Image[] = [];
  private readonly meters: Phaser.GameObjects.Graphics;
  private readonly hiddenIcon: Phaser.GameObjects.Text;
  private readonly bodies: Array<{ actor: RigActor; t: number; zzz: Phaser.GameObjects.Text }> = [];
  private readonly shields: Array<{ img: Phaser.GameObjects.Image; vy: number; floor: number; t: number }> = [];
  private readonly trapdoors: Array<{ img: Phaser.GameObjects.Image; x: number; y: number; open: boolean }> = [];
  private readonly tanks: Tanks | null = null;
  private now = 0;
  private stillMs = 0;
  private relighting = new Set<string>();
  private noiseReadyAt = 0;
  /** Distractions made this run. */
  distractions = 0;
  /** Alarms raised (any ward, any time) since this level started. */
  alarms = 0;
  /** No alarm from the causeway to the vault yet (NOT EVEN A WHISPER). Kept in the run's stats: a checkpoint restart doesn't undo it. */
  quiet: boolean;
  /** A SHADOW RUN is still on (a full run, no alarm yet, the Starglass still on its pedestal). */
  private shadowLive: boolean;
  /** The Starglass is Ben's (alarms after it don't count against the run). */
  private glassTaken: boolean;
  /** The finished SHADOW RUN's line for its banner, until it's shown. */
  private shadowLine: string | null = null;
  private radioHoldUntil = 0;
  /** Three frames of each takedown for the pause menu's TAKEDOWN CAM. */
  private readonly cam: TakedownCam;
  /** Ben was in takedown position last frame (and when the SNEAK frame was last asked for). */
  private sneakReady = false;
  private sneakAt = 0;
  /** Wards crossed without an alarm this run (the results). */
  unseen = 0;
  /** A ward's alarm rang or cleared (the story listens). */
  onAlarm: ((ward: string, on: boolean) => void) | null = null;
  /** A takedown (the run's count so far). */
  onTakedown: ((count: number) => void) | null = null;

  constructor(
    private readonly kit: StoryKit,
    resumeX: number,
  ) {
    const scene = kit.scene;
    keepEnv.active = true;
    this.cam = new TakedownCam(scene);
    const stats = kit.runStats();
    this.quiet = stats.alarms === 0;
    const glassX = kit.level.story?.keep?.vault.glassX ?? Infinity;
    this.glassTaken = resumeX > glassX;
    this.shadowLive = this.quiet && stats.fullRun && !stats.mixedDifficulty && !this.glassTaken;
    if (this.shadowLive) EventBus.emit('hud:runTag', { text: 'SHADOW RUN', color: SHADOW_RUN.color });
    else if (stats.shadowMs !== null) EventBus.emit('hud:runTag', { text: `SHADOW ${formatTime(stats.shadowMs)}`, color: SHADOW_RUN.doneColor });
    for (const e of kit.level.entities) {
      if (e.type === 'torch') {
        const t = new Torch(scene, e, (torch, by) => this.torchChanged(torch, by));
        this.torches.push(t);
        kit.addTarget(t);
      } else if (e.type === 'hideSpot') {
        this.spots.push(this.makeSpot(scene, e));
      } else if (e.type === 'ward') {
        this.wards.push(this.makeWard(scene, e, resumeX));
      } else if (e.type === 'seeker') {
        const x = e.x * TILE + TILE / 2;
        const y = e.y * TILE;
        const img = scene.add.image(x, y, KEEP_ART.seeker).setOrigin(0.5, 0).setDepth(DEPTH.decorBack + 2);
        const beam = scene.add.image(x, y + 12, KEEP_ART.beam).setOrigin(0.5, 0).setDepth(DEPTH.props + 2).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7);
        this.seekers.push({ spawn: e, x, y: y + 12, img, beam, aimX: e.from * TILE, meter: 0 });
      } else if (e.type === 'hiddenDoor') {
        // The trapdoor's flagstones over the hidden door (the shared door draws its disguise in pixel tiles, under this).
        const img = scene.add.image(e.x * TILE, e.y * TILE, KEEP_ART.trapdoor).setOrigin(0, 0).setDepth(DEPTH.terrain + 1.5);
        this.trapdoors.push({ img, x: e.x * TILE + TILE, y: e.y * TILE + 4, open: false });
      }
    }
    if (kit.level.entities.some((e) => e.type === 'tank')) {
      this.tanks = new Tanks(scene, kit.level, kit.fx, (tx, ty) => !kit.world.isSolid(tx * TILE + 1, ty * TILE + 1));
      kit.setWater(this.tanks);
    }
    for (let i = 0; i < 10; i++) this.cones.push(scene.add.image(0, 0, KEEP_ART.cone).setOrigin(0, 0.5).setDepth(DEPTH.lightmap + 1).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
    this.meters = scene.add.graphics().setDepth(DEPTH.fxTop);
    this.hiddenIcon = scene.add.text(0, 0, 'HIDDEN', { fontFamily: 'monospace', fontSize: '7px', color: '#9aff9a' }).setOrigin(0.5, 1).setDepth(DEPTH.fxTop).setVisible(false).setResolution(3);

    keepEnv.clear = (x0, y0, x1, y1) => lineOfSight(kit.droneWorld, x0, y0, x1, y1);
    keepEnv.torchlitAt = (x, y) => this.torchlit(x, y);
    keepEnv.alarmAt = (x) => this.wardAt(x)?.alarm ?? false;
    keepEnv.raiseAlarm = (d) => this.raise(d.x);
    keepEnv.deadTorch = (x, y, range) => this.deadTorch(x, y, range);
    keepEnv.relight = (id) => this.torches.find((t) => t.spawn.id === id)?.set(true, null);
    keepEnv.releaseTorch = (id) => this.relighting.delete(id);
    // Anything Ben fires or throws that lands makes a noise a calm guard comes to check (a distraction).
    kit.projectiles.onLanded = (x, y) => this.distract(x, y);
    kit.combat.onThrowLand = (x, y) => this.distract(x, y);
    keepEnv.onDown = (d, takedown) => this.down(d, takedown);
    keepEnv.pop = (x, y, text, color) => kit.fx.popText(x, y, text, color);
    keepEnv.dropShield = (x, y, f) => this.dropShield(x, y, f);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      resetKeepEnv();
      EventBus.emit('hud:runTag', { text: null });
      kit.projectiles.onLanded = null;
      kit.combat.onThrowLand = null;
    });
  }

  // ------------------------------------------------------------ Building

  private makeSpot(scene: Phaser.Scene, e: HideSpawn): HideSpot {
    const x0 = e.x * TILE;
    const x1 = (e.x + e.w) * TILE;
    const key = e.look === 'rocks' ? KEEP_ART.rock : e.look === 'hay' ? KEEP_ART.hay : e.look === 'tapestry' ? KEEP_ART.tapestry : e.look === 'barrels' ? KEEP_ART.barrels : KEEP_ART.shrub;
    const o = KEEP_ORIGIN[key] ?? { x: 0.5, y: 1 };
    // In front of Ben: standing in it, he's behind it.
    const img = scene.add.image((x0 + x1) / 2, e.y * TILE + 1, key).setOrigin(o.x, o.y).setDepth(DEPTH.player + 2);
    return { x0, x1, floor: e.y * TILE, img };
  }

  private makeWard(scene: Phaser.Scene, e: WardSpawn, resumeX: number): Ward {
    const gates = e.gates.map((g) => {
      const img = scene.add.image(g.x * TILE, g.y * TILE - g.h * TILE, KEEP_ART.portcullis).setOrigin(0, 0).setDepth(DEPTH.terrain + 1).setDisplaySize(TILE, g.h * TILE).setVisible(false);
      return { rect: { x: g.x, y: g.y, w: 1, h: g.h }, img, shut: false };
    });
    // A ward behind a resumed run was crossed already (no UNSEEN for it, no alarm in it).
    return { spawn: e, from: e.from * TILE, to: e.to * TILE, alarm: false, clearAt: 0, bellAt: 0, rang: false, passed: resumeX >= e.to, holdUntil: 0, gates };
  }

  // ------------------------------------------------------------ Queries

  private torchlit(x: number, y: number): boolean {
    const r2 = KEEP_TORCH.radius * KEEP_TORCH.radius;
    for (let i = 0; i < this.torches.length; i++) {
      const t = this.torches[i];
      if (!t.lit) continue;
      const dx = t.x - x;
      const dy = t.flameY - y;
      if (dx * dx + dy * dy < r2) return true;
    }
    return false;
  }

  private wardAt(x: number): Ward | null {
    for (let i = 0; i < this.wards.length; i++) {
      const w = this.wards[i];
      if (x >= w.from && x < w.to) return w;
    }
    return null;
  }

  private deadTorch(x: number, y: number, range: number): { id: string; x: number; y: number } | null {
    for (const t of this.torches) {
      if (t.lit || this.relighting.has(t.spawn.id)) continue;
      if (Math.abs(t.x - x) < range && Math.abs(t.flameY - y) < 80) {
        this.relighting.add(t.spawn.id);
        return { id: t.spawn.id, x: t.x, y: t.foot };
      }
    }
    return null;
  }

  /** Ben is hidden right now: still in a hiding spot (long enough), or rooted as a shrub (cloaked). */
  get hidden(): boolean {
    return keepEnv.hidden;
  }

  // ------------------------------------------------------------ Events

  private torchChanged(t: Torch, by: Hit | null): void {
    const kit = this.kit;
    if (t.lit) {
      this.relighting.delete(t.spawn.id);
      playSfx(KEEP_SFX.light, 0.7);
      kit.fx.burst('fire', t.x, t.flameY, 5);
    } else {
      playSfx(KEEP_SFX.snuff, 0.8);
      kit.fx.burst('smoke', t.x, t.flameY, 6);
      if (by) kit.fx.popText(t.x, t.flameY - 12, 'SNUFFED!', 0xc8d0e8);
    }
  }

  /**
   * Something Ben fired or threw landed at (x, y): a noise (once per `cooldownMs`), shown as a faint ring as far as
   * it carries. Guards who hear it and haven't seen Ben walk over to look.
   */
  private distract(x: number, y: number): void {
    if (keepEnv.awake || this.now < this.noiseReadyAt) return;
    this.noiseReadyAt = this.now + KEEP_DISTRACT.cooldownMs;
    makeNoise(x, y, this.kit.droneWorld.now, KEEP_DISTRACT.range, KEEP_DISTRACT.vertical, true);
    this.distractions++;
    this.kit.fx.ring(x, y, KEEP_DISTRACT.ringColor, KEEP_DISTRACT.range * 0.5, KEEP_DISTRACT.ringMs);
  }

  /** Any ward's alarm ringing right now. */
  get anyAlarm(): boolean {
    for (let i = 0; i < this.wards.length; i++) if (this.wards[i].alarm) return true;
    return false;
  }

  /** The story springs a trap in a ward: its gates slam and its alarm rings (not counted against Ben). */
  trap(wardId: string): void {
    const w = this.wards.find((x) => x.spawn.id === wardId);
    if (!w || w.alarm) return;
    w.alarm = true;
    w.bellAt = 0;
    w.clearAt = 0;
    w.holdUntil = this.now + 4000;
    this.shutGates(w, true);
    this.kit.fx.shake(FX.shakeLight, 220);
  }

  /** The alarm in the ward at world x (a guard saw Ben, or a seeker did). */
  raise(x: number): void {
    const w = this.wardAt(x);
    if (!w || w.alarm) return;
    w.alarm = true;
    w.rang = true;
    w.bellAt = 0;
    w.holdUntil = this.now + KEEP_ALARM.reinforceMs + 600;
    this.alarms++;
    if (!this.glassTaken && this.quiet) {
      this.quiet = false;
      this.kit.runStats().alarms++;
      if (this.shadowLive) {
        this.shadowLive = false;
        EventBus.emit('hud:runTag', { text: 'SHADOW RUN LOST', lost: true });
      }
    }
    EventBus.emit('hud:banner', { title: 'ALARM!', color: PALETTE.enemy, durationMs: 1100, style: 'slam' });
    this.kit.fx.shake(FX.shakeLight, 200);
    // The ward's portcullises drop (not on Ben's head: a gate he's standing in waits for him to move).
    this.kit.scene.time.delayedCall(320, () => this.shutGates(w, true));
    // Reinforcements march in from the ward's far end.
    const id = activeDifficultyId();
    const n = KEEP_ALARM.reinforcements[id === 'easy' ? 0 : id === 'hard' ? 2 : 1];
    const p = this.kit.player;
    this.kit.scene.time.delayedCall(KEEP_ALARM.reinforceMs, () => {
      if (!w.alarm) return;
      const fromRight = p.x < (w.from + w.to) / 2;
      for (let i = 0; i < n; i++) {
        const sx = Math.max(w.from + 24, Math.min(w.to - 24, p.x + (fromRight ? 1 : -1) * (180 + i * 30)));
        const floor = this.kit.world.groundBelow(sx, p.y - 40);
        this.kit.spawnDrone('squire', sx, floor - 13, { roam: true });
        this.kit.fx.burst('dust', sx, floor, 6);
      }
    });
    this.onAlarm?.(w.spawn.id, true);
  }

  private shutGates(w: Ward, shut: boolean): void {
    const p = this.kit.player;
    for (const g of w.gates) {
      if (g.shut === shut) continue;
      const gx = g.rect.x * TILE;
      if (shut && p.x > gx - 10 && p.x < gx + TILE + 10) continue;
      g.shut = shut;
      if (shut) {
        this.kit.world.fillCells(g.rect, false);
        g.img.setVisible(true).setY((g.rect.y - g.rect.h) * TILE);
        this.kit.scene.tweens.add({ targets: g.img, y: g.rect.y * TILE, duration: 260, ease: 'Bounce.easeOut' });
        playSfx(KEEP_SFX.gate, 0.9);
      } else {
        this.kit.collapse(g.rect);
        this.kit.scene.tweens.add({ targets: g.img, y: (g.rect.y - g.rect.h) * TILE, duration: 900, ease: 'Sine.easeInOut', onComplete: () => g.img.setVisible(false) });
      }
    }
  }

  /** A knight went down: he lies there knocked out (ZZZ), then fades. A takedown gets its moment. */
  private down(d: Drone, takedown: boolean): void {
    const kit = this.kit;
    const kind = d.brain.kind as KeepKind;
    const feet = d.y + d.brain.body.height / 2;
    const actor = new RigActor(kit.scene, castRig(kind), rigTextureKey(kind));
    actor.container.setDepth(DEPTH.enemies - 1).setPosition(d.x, feet).setScale((d.sprite.flipX ? -1 : 1) * DOWN_SCALE[kind], DOWN_SCALE[kind]);
    actor.play('ko');
    const zzz = kit.scene.add.text(d.x, feet - 22, 'Z z z', { fontFamily: 'monospace', fontSize: '8px', color: '#c8d0ff' }).setOrigin(0.5, 1).setDepth(DEPTH.fxTop).setResolution(3);
    this.bodies.push({ actor, t: 0, zzz });
    if (!takedown) return;
    const stats = kit.runStats();
    stats.takedowns++;
    kit.fx.popText(d.x, d.y - 30, 'TAKEDOWN!', 0x9aff6a);
    kit.fx.hitStop(TAKEDOWN.hitStopMs);
    kit.fx.shake(FX.shakeLight, 120);
    playSfx(KEEP_SFX.takedown, 1);
    // The camera leans in for a beat.
    const cam = kit.scene.cameras.main;
    kit.scene.tweens.add({ targets: cam, zoom: cameraZoom.base * (1 + TAKEDOWN.zoom), duration: TAKEDOWN.zoomMs / 2, yoyo: true, ease: 'Sine.easeOut', onComplete: () => cam.setZoom(cameraZoom.base) });
    this.cam.roll(d.x, feet - 16, stats.takedowns);
    this.onTakedown?.(stats.takedowns);
    if (stats.takedowns >= 10) kit.achievement('nighty-night');
  }

  private dropShield(x: number, y: number, facing: 1 | -1): void {
    const img = this.kit.scene.add.image(x, y - 6, KEEP_ART.kite).setDepth(DEPTH.props).setScale(0.55).setRotation(facing * 0.4);
    const floor = this.kit.world.groundBelow(x, y);
    this.shields.push({ img, vy: -120, floor, t: 0 });
  }

  // ------------------------------------------------------------ Frame

  update(dtMs: number, _realDtMs: number, _controls: Controls): void {
    const kit = this.kit;
    this.now += dtMs;
    const p = kit.player;
    // How Ben looks to a guard: his form, hidden or not.
    keepEnv.visibility = visibilityOf(p.form.id, p.vx, p.rolling);
    this.stillMs = p.grounded && Math.abs(p.vx) < KEEP_HIDE.stillSpeed ? this.stillMs + dtMs : 0;
    let inSpot = false;
    for (const s of this.spots) if (p.x > s.x0 + 2 && p.x < s.x1 - 2 && Math.abs(p.y - s.floor) < 6) inSpot = true;
    keepEnv.hidden = p.cloaked || (inSpot && this.stillMs >= KEEP_HIDE.settleMs);
    this.hiddenIcon.setVisible(keepEnv.hidden && !keepEnv.awake).setPosition(p.x, p.y - 34);
    // Torches flicker light round them.
    for (const t of this.torches) {
      if (!t.lit) continue;
      const k = 0.9 + Math.sin(this.now * 0.013 + t.x) * 0.06 + Math.sin(this.now * 0.031 + t.x * 0.7) * 0.04;
      kit.lighting.add(t.x, t.flameY, KEEP_TORCH.radius * k, KEEP_TORCH.color, KEEP_TORCH.intensity);
    }
    this.watchForSneak();
    this.updateWards(dtMs);
    this.updateSeekers(dtMs);
    this.drawGuards();
    this.updateBodies(dtMs);
    for (const tr of this.trapdoors) {
      if (tr.open || kit.world.isSolid(tr.x, tr.y)) continue;
      tr.open = true;
      kit.scene.tweens.add({ targets: tr.img, alpha: 0, duration: 400 });
    }
    this.tanks?.update(dtMs, kit.scene.cameras.main.worldView);
  }

  /**
   * Ben just got into takedown position (close behind a guard who hasn't seen him, or out of hiding beside one):
   * the takedown cam takes its SNEAK frame, in case a takedown follows.
   */
  private watchForSneak(): void {
    const p = this.kit.player;
    let ready = false;
    let gx = 0;
    if (!keepEnv.awake && !p.dead) {
      const R = TAKEDOWN_CAM.pre;
      for (const d of keepEnv.guards) {
        if (!d.alive || d.downed || d.memo.alert === 1 || (d.memo.sus ?? 0) > TAKEDOWN.maxSuspicion) continue;
        const dx = p.x - d.x;
        if (Math.abs(dx) > R.range || Math.abs(p.y - (d.y + d.brain.body.height / 2)) > R.dy) continue;
        const behind = dx * (d.sprite.flipX ? -1 : 1) < -TAKEDOWN.behind;
        if (behind || keepEnv.hidden) {
          ready = true;
          gx = d.x;
          break;
        }
      }
    }
    // On getting into position, and now and then while he lurks there (the frame stays fresh for the strike).
    const now = this.now;
    if (ready && (!this.sneakReady || now - this.sneakAt >= TAKEDOWN_CAM.pre.refreshMs)) {
      this.sneakAt = now;
      this.cam.sneak((p.x + gx) / 2, p.y - 16);
    }
    this.sneakReady = ready;
  }

  private updateWards(dtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    for (const w of this.wards) {
      // Crossing a ward without an alarm: UNSEEN.
      if (!w.passed && p.x >= w.to) {
        w.passed = true;
        if (!w.rang && !keepEnv.awake) {
          kit.fx.popText(p.x, p.y - 44, `UNSEEN! +${KEEP_UNSEEN.score}`, 0x9aff6a);
          this.unseen++;
          playSfx(KEEP_SFX.clear, 0.7, 1.2);
        }
      }
      if (!w.alarm) continue;
      // Gates that waited for Ben to step out of them.
      for (const g of w.gates) {
        if (g.shut) continue;
        this.shutGates(w, true);
        break;
      }
      w.bellAt -= dtMs;
      if (w.bellAt <= 0) {
        w.bellAt = KEEP_ALARM.bellEveryMs;
        playSfx(KEEP_SFX.bell, 0.55);
      }
      // ALL CLEAR once no alerted knight in the ward is still up.
      let up = 0;
      for (const d of keepEnv.guards) if (d.alive && d.x >= w.from - 40 && d.x < w.to + 40 && (d.brain.kind === 'sentinel' ? d.memo.awake === 1 : d.memo.alert === 1)) up++;
      if (up > 0 || this.now < w.holdUntil) {
        w.clearAt = 0;
        continue;
      }
      w.clearAt += dtMs;
      if (w.clearAt >= KEEP_ALARM.clearMs) {
        w.alarm = false;
        this.shutGates(w, false);
        EventBus.emit('hud:banner', { title: 'ALL CLEAR', color: 0x9aff6a, durationMs: 1000, style: 'slam' });
        playSfx(KEEP_SFX.clear, 0.9);
        this.onAlarm?.(w.spawn.id, false);
      }
    }
  }

  private updateSeekers(dtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    for (const s of this.seekers) {
      const e = s.spawn;
      const k = 0.5 - 0.5 * Math.cos((this.now / e.periodMs) * Math.PI * 2);
      s.aimX = (e.from + (e.to - e.from) * k) * TILE + TILE / 2;
      const floor = kit.world.groundBelow(s.aimX, s.y + 4);
      const len = floor - s.y;
      const angle = Math.atan2(s.aimX - s.x, len);
      s.beam.setRotation(-angle).setScale(1, len / 200).setVisible(!keepEnv.awake);
      if (keepEnv.awake) continue;
      // In the beam: a narrow cone from the lamp to the floor (only timing gets past), with nothing solid in the way.
      const pdx = p.x - s.x;
      const pdy = p.centerY - s.y;
      const off = Math.abs(Math.atan2(pdx, pdy) - angle);
      const clear = keepEnv.clear;
      const seen = !p.dead && pdy > 0 && off < KEEP_SIGHT.seeker.halfAngle && Math.hypot(pdx, pdy) < len + 20 && (clear === null || clear(s.x, s.y, p.x, p.centerY));
      s.meter = seen ? Math.min(1, s.meter + dtMs / KEEP_SIGHT.seeker.fillMs) : Math.max(0, s.meter - dtMs / 1200);
      s.beam.setTint(s.meter > 0 ? 0xff6a5a : 0xffffff).setAlpha(0.55 + s.meter * 0.4);
      if (s.meter >= 1) {
        s.meter = 0;
        kit.fx.popText(p.x, p.y - 40, 'SPOTTED!', PALETTE.enemy);
        playSfx(KEEP_SFX.spotted, 0.9);
        this.raise(p.x);
      }
    }
  }

  /** Each guard's lantern cone (warm; yellow when suspicious) and his meter ("?" filling, "!" when he's seen enough). */
  private drawGuards(): void {
    const g = this.meters;
    g.clear();
    let i = 0;
    const view = this.kit.scene.cameras.main.worldView;
    for (const d of keepEnv.guards) {
      if (!d.alive) continue;
      if (d.x < view.x - 160 || d.x > view.right + 160) continue;
      const brain = d.brain as unknown as { view?: (d: Drone) => GuardView | null };
      const v = brain.view?.(d) ?? null;
      if (v && i < this.cones.length && !keepEnv.awake) {
        const c = this.cones[i++];
        const e = v.eye;
        c.setVisible(true).setPosition(e.x, e.y).setScale((e.facing < 0 ? -1 : 1) * (e.range / 150), (Math.tan(e.halfAngle) * e.range * 2) / 70).setRotation(e.facing * (e.tilt ?? 0));
        c.setTint(v.mood === 1 ? 0xffe04a : 0xffd88a).setAlpha(v.mood === 1 ? 0.75 : 0.5);
        // His lantern lights the ground round him too (it's a real light: it shows him, and what's near him).
        this.kit.lighting.add(e.x, e.y, 34, 0xffc86a, 0.75);
      }
      const sus = d.memo.sus ?? 0;
      if (d.memo.alert === 1 || sus <= 0.02 || keepEnv.awake) continue;
      // The "?" bubble over his head, filling from the bottom.
      const x = d.x;
      const y = d.y - d.brain.body.height / 2 - 12;
      g.fillStyle(0x10121c, 0.8).fillRoundedRect(x - 4, y - 9, 8, 10, 2);
      g.fillStyle(sus >= KEEP_SIGHT.suspicious ? 0xffc83a : 0xfff2c8, 1).fillRect(x - 3, y - 8 + 8 * (1 - sus), 6, 8 * sus);
      g.lineStyle(1, 0x10121c, 1).strokeRoundedRect(x - 4, y - 9, 8, 10, 2);
    }
    for (; i < this.cones.length; i++) this.cones[i].setVisible(false);
  }

  private updateBodies(dtMs: number): void {
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i];
      b.t += dtMs;
      b.actor.update(dtMs);
      b.zzz.setY(b.zzz.y - dtMs * 0.004).setAlpha(b.t < 1200 ? 1 : Math.max(0, 1 - (b.t - 1200) / 600));
      if (b.t > 1400) b.actor.container.setAlpha(Math.max(0, 1 - (b.t - 1400) / 600));
      if (b.t > 2000) {
        b.actor.destroy();
        b.zzz.destroy();
        this.bodies.splice(i, 1);
      }
    }
    for (let i = this.shields.length - 1; i >= 0; i--) {
      const s = this.shields[i];
      s.t += dtMs;
      s.vy += 900 * (dtMs / 1000);
      const ny = s.img.y + s.vy * (dtMs / 1000);
      if (ny >= s.floor - 6) {
        s.img.setY(s.floor - 6).setRotation(Math.PI / 2);
        s.vy = 0;
      } else s.img.setY(ny);
      if (s.t > 2600) s.img.setAlpha(Math.max(0, 1 - (s.t - 2600) / 600));
      if (s.t > 3200) {
        s.img.destroy();
        this.shields.splice(i, 1);
      }
    }
  }

  /** Takedowns this run (kept in the run's stats). */
  get takedowns(): number {
    return this.kit.runStats().takedowns;
  }

  /**
   * Ben took the Starglass: a SHADOW RUN if no alarm rang on the way (the run clock now, saved if it's the file's
   * fastest). Returns whether it was one.
   */
  finishShadow(): boolean {
    this.glassTaken = true;
    if (!this.shadowLive) return false;
    this.shadowLive = false;
    const kit = this.kit;
    const stats = kit.runStats();
    stats.shadowMs = stats.timeMs;
    const previous = kit.recordShadowRun(stats.shadowMs, stats.takedowns);
    const td = `${stats.takedowns} TAKEDOWN${stats.takedowns === 1 ? '' : 'S'}`;
    const best = previous !== null && stats.shadowMs < previous.ms ? '  -  NEW BEST!' : '';
    this.shadowLine = `${formatTime(stats.shadowMs)}  -  ${td}${best}`;
    // Right away: a word over Ben and the line under the timer. The banner waits for the vault's dialogue (`shadowBanner`).
    kit.fx.popText(kit.player.x, kit.player.y - 60, 'SHADOW RUN!', SHADOW_RUN.doneColor);
    EventBus.emit('hud:runTag', { text: `SHADOW ${formatTime(stats.shadowMs)}`, color: SHADOW_RUN.doneColor });
    if (stats.takedowns === 0) kit.achievement('nobody-was-here');
    return true;
  }

  /** The SHADOW RUN's banner: its time, its takedowns, a new best (once the vault's dialogue is done with the top of the screen). */
  shadowBanner(): void {
    if (this.shadowLine === null) return;
    EventBus.emit('hud:banner', { title: 'SHADOW RUN!', subtitle: this.shadowLine, color: SHADOW_RUN.doneColor, durationMs: SHADOW_RUN.bannerMs, style: 'slam' });
    this.shadowLine = null;
    this.radioHoldUntil = this.now + SHADOW_RUN.bannerMs + 400;
  }

  /** The radio keeps quiet a moment (a banner has the top of the screen). */
  get radioHold(): boolean {
    return this.now < this.radioHoldUntil;
  }

  /** The whole castle wakes (the vault): every ward's alarm is moot, cones go out, every knight hunts. */
  wakeCastle(): void {
    keepEnv.awake = true;
    for (const w of this.wards) {
      w.passed = true;
      w.alarm = false;
      this.shutGates(w, false);
    }
  }

  destroy(): void {
    this.cam.destroy();
    this.tanks?.destroy();
    for (const b of this.bodies) {
      b.actor.destroy();
      b.zzz.destroy();
    }
    this.bodies.length = 0;
  }
}
