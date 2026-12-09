import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../config/constants';
import { CH7_HD } from '../../../config/chapter7';
import { cameraZoom } from '../../../systems/CameraZoom';
import { CH11_STORY, LANTERN_WORLD } from '../../../config/lantern';
import { PALETTE } from '../../../config/palette';
import type { ChapterStory, StoryIntro } from '../../../chapters/types';
import { lanternEnv } from '../../../entities/enemies/lantern/kit';
import { LANTERN_SFX } from '../../../entities/enemies/lantern/sfx';
import type { LanternPlan } from '../../../levels/types';
import { EventBus } from '../../../systems/EventBus';
import type { TrackName } from '../../../systems/audio/Music';
import { playSfx } from '../../../systems/audio/Sfx';
import type { Line } from '../story/Dialogue';
import type { SetPiece, StoryKit } from '../story/StoryKit';
import type { UnlockBeat } from '../story/UnlockBeat';
import { formatCountdown } from './countdown';
import { FormRoller } from './heart/FormRoller';
import { Crossing } from './crossing/Crossing';
import { Heart } from './heart/Heart';
import { LanternSystems } from './LanternSystems';
import { loseGhost } from '../vesper/story/ghost';
import { CH11_DOCK, CH11_FIRST_PULSE, CH11_FURNACES, CH11_RADIO, CH11_REVEAL, CH11_TUBE } from './lines';
import type { LanternView } from './world/view';

/** The dock (the cold open, a fresh start only): the skiff has landed on the shell; the watch skips; the first pulse. */
class Dock implements StoryIntro {
  private finished = false;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: LanternSystems,
  ) {
    const p = kit.player;
    p.controlsEnabled = false;
    kit.setHud(false);
    kit.setLetterbox(true);
    systems.showCountdown(false);
    EventBus.on('story:cue', (e) => this.cue(e.cue), kit.scene);
    kit.dialogue.play(CH11_DOCK, { skippable: true, onDone: () => this.finish() });
  }

  get done(): boolean {
    return this.finished;
  }

  get cinematic(): boolean {
    return !this.finished;
  }

  get storyLock(): boolean {
    return !this.finished;
  }

  private cue(cue: string): void {
    const kit = this.kit;
    const p = kit.player;
    if (cue === 'echo') playSfx(LANTERN_SFX.slam, 0.3, 0.4);
    else if (cue === 'skip') {
      // Time runs strange this close to the star: the watch jumps sixteen hours.
      this.systems.countdown = CH11_STORY.countdownAfterSkip;
      this.systems.showCountdown(true);
      kit.fx.glitch(500);
      kit.fx.popText(p.x, p.y - 50, formatCountdown(CH11_STORY.countdownAfterSkip), PALETTE.enemy, 1.3);
      for (let i = 0; i < 3; i++) kit.scene.time.delayedCall(i * 260, () => playSfx('beep', 0.8, 1.6));
    }
  }

  update(): void {}

  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    const kit = this.kit;
    kit.player.controlsEnabled = true;
    kit.setHud(true);
    kit.setLetterbox(false);
    this.systems.showCountdown(true);
    if (this.systems.countdown > CH11_STORY.countdownAfterSkip) this.systems.countdown = CH11_STORY.countdownAfterSkip;
    // The first pulse lands soon after: the machines wake.
    this.systems.pulsing = true;
    this.systems.pulseIn(1800);
    const first = this.systems.onPulse;
    this.systems.onPulse = () => {
      this.systems.onPulse = first;
      kit.dialogue.play(CH11_FIRST_PULSE, { skippable: true });
    };
    kit.playMusic('mine');
  }

  destroy(): void {}
}

/** The gate: through the shell into the light, the reveal of the inside, the iris shutting behind. */
class Gate implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private passed: boolean;
  private revealLeft = 0;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: LanternPlan,
    private readonly systems: LanternSystems,
    private readonly world: LanternView,
    resumeX: number,
  ) {
    this.passed = resumeX > plan.gate.x;
    if (this.passed) this.shut();
  }

  update(dtMs: number): void {
    const kit = this.kit;
    if (this.revealLeft > 0) {
      this.revealLeft -= dtMs;
      if (this.revealLeft <= 0) {
        this.systems.release();
        this.zoomTo(CH7_HD.zoom, 1300);
      }
      return;
    }
    if (this.passed || kit.player.x / TILE < this.plan.gate.triggerX) return;
    this.passed = true;
    // Into the light: the inside appears, the camera pulls back and low so the land rises into the sky.
    this.world.setInside(true);
    kit.fx.flash(kit.player.x, kit.player.y - 20, 0xfff2c8, 260, 600, 0.9);
    kit.fx.light(kit.player.x, kit.player.y - 20, 200, 0xffe2a0, 1500, 1);
    playSfx(LANTERN_SFX.gust, 0.6, 1.3);
    this.systems.framing = false;
    this.world.snapEye({ dist: 14, lift: 2, side: 0 });
    this.world.aim(LANTERN_WORLD.eyes.reveal, 0.9);
    // The lane shrinks as the camera pulls out: the world (which frames the lane exactly) opens up around it.
    this.zoomTo(CH11_STORY.revealZoom, 1500);
    this.revealLeft = CH11_STORY.revealMs;
    kit.dialogue.play(CH11_REVEAL, { skippable: true });
    kit.playMusic('engine');
    kit.reachCheckpoint('cp-inner');
    this.shut();
  }

  private zoomTo(zoom: number, ms: number): void {
    const cam = this.kit.scene.cameras.main;
    cameraZoom.base = zoom;
    this.kit.scene.tweens.add({ targets: cam, zoom, duration: ms, ease: 'Sine.InOut' });
  }

  /** The doorway closes behind Ben (one way: the outside is gone once he's in). */
  private shut(): void {
    this.kit.seal({ x: this.plan.gate.x - 4, y: this.plan.gate.floor - 8, w: 1, h: 6 });
  }

  destroy(): void {
    cameraZoom.base = CH7_HD.zoom;
  }
}

/** Max and Gwen on the radio from the skiff: a line as Ben passes each spot, their chatter in calm stretches. */
class Radio implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private readonly calls: Array<{ x: number; lines: readonly Line[]; done: boolean }>;
  private chatterIn = 24000;
  private chatterIndex = 0;

  constructor(
    private readonly kit: StoryKit,
    resumeX: number,
  ) {
    this.calls = [
      { x: 158, lines: CH11_FURNACES, done: resumeX > 158 },
      { x: 220, lines: CH11_TUBE, done: resumeX > 220 },
    ];
  }

  update(dtMs: number): void {
    const kit = this.kit;
    const px = kit.player.x / TILE;
    for (const c of this.calls) {
      if (c.done || px < c.x || kit.dialogue.playing) continue;
      c.done = true;
      kit.dialogue.play(c.lines, { skippable: true });
    }
    if (this.chatterIndex >= CH11_RADIO.length || kit.dialogue.playing || px > 250) return;
    this.chatterIn -= dtMs;
    if (this.chatterIn > 0) return;
    if (kit.nearestEnemy(kit.player.x, kit.player.y, 220)) {
      this.chatterIn = 6000;
      return;
    }
    this.chatterIn = 30000;
    const line = CH11_RADIO[this.chatterIndex++];
    kit.dialogue.say(line.who, line.text, line.ms);
  }

  destroy(): void {}
}

/** The music turns as Ben goes deeper (only when he crosses into another zone). Chapter 12 reuses it. */
export class MusicZones implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private zone: number;

  constructor(
    private readonly kit: StoryKit,
    private readonly zones: ReadonlyArray<{ x: number; track: TrackName }>,
  ) {
    this.zone = this.zoneAt(kit.player.x);
  }

  private zoneAt(px: number): number {
    let z = 0;
    for (let i = 0; i < this.zones.length; i++) if (px >= this.zones[i].x * TILE) z = i;
    return z;
  }

  update(): void {
    const z = this.zoneAt(this.kit.player.x);
    if (z === this.zone) return;
    this.zone = z;
    this.kit.playMusic(this.zones[z].track);
  }

  destroy(): void {}
}

/**
 * LONGWATCH's stages reach out into the chapter: THE TURNING rolls the ring under Ben (a drift) and pulls the
 * camera back; LIGHTS OUT shutters the star (dark) and every pulse rolls Ben's form, as in the Heart.
 */
class BossLink implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private stage = -1;
  private dark = false;
  /** Damage Ben had taken when LIGHTS OUT began (LIGHTS OUT: none more by the end). */
  private darkFrom = -1;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: LanternSystems,
    private readonly world: LanternView,
    private readonly roller: FormRoller,
    private readonly arena: { from: number; to: number },
  ) {}

  update(dtMs: number): void {
    const env = lanternEnv.boss;
    if (!env) return;
    const kit = this.kit;
    const p = kit.player;
    if (env.stage !== this.stage && !env.down) {
      this.stage = env.stage;
      this.systems.framing = false;
      this.world.aim(env.stage >= 1 ? { dist: 64, lift: 6, side: 0 } : { dist: 40, lift: 4, side: 0 }, 1.2);
      if (env.stage === 2) {
        this.darkFrom = kit.runStats().damageTaken;
        this.systems.onPulse = () => this.roller.roll();
        kit.omni.omnitrix.setTimerFrozen(true);
        this.systems.pulseIn(1500);
      }
    }
    if (env.dark !== this.dark) {
      this.dark = env.dark;
      this.world.setDark(env.dark);
      kit.setDarkness(env.dark ? { fromX: this.arena.from * TILE, toX: this.arena.to * TILE } : null);
    }
    // The ring carries him at `drift` px/s while he stands on it, on top of his own feet (a carry, not a kick to his
    // speed: his motor kept a kick and built on it, so the drift grew with the refresh rate).
    if (env.drift !== 0 && p.grounded && !p.dead) p.carry((env.drift * dtMs) / 1000);
    this.roller.update(dtMs);
    if (env.down && this.stage !== 99) {
      if (this.darkFrom >= 0 && kit.runStats().damageTaken === this.darkFrom) kit.achievement('lights-out');
      this.stage = 99;
      this.systems.onPulse = null;
      this.systems.pulsing = false;
      kit.omni.omnitrix.setTimerFrozen(false);
    }
  }

  destroy(): void {}
}

/** The ending's cues (CH11_OUTRO): the lamp opens, the Thousand pour out and gather, the star dims, the fleet. */
class Ending implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private readonly motes: Phaser.GameObjects.Arc[] = [];
  private gather = false;
  private t = 0;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: LanternSystems,
    private readonly world: LanternView,
  ) {
    EventBus.on('story:cue', (e) => this.cue(e.cue), kit.scene);
  }

  private cue(cue: string): void {
    const kit = this.kit;
    const env = lanternEnv.boss;
    const lx = env?.lampX ?? kit.player.x + 60;
    const ly = env?.lampY ?? kit.player.y - 90;
    if (cue === 'open') {
      // A thousand tiny lights pour out of the lamp.
      for (let i = 0; i < 90; i++) {
        const m = kit.scene.add.circle(lx, ly, 0.8 + Math.random() * 1.4, Math.random() < 0.3 ? 0xffffff : 0xffe2a0, 1).setDepth(DEPTH.fxTop).setBlendMode(Phaser.BlendModes.ADD);
        const a = Math.random() * Math.PI * 2;
        kit.scene.tweens.add({ targets: m, x: lx + Math.cos(a) * (30 + Math.random() * 60), y: ly - 20 + Math.sin(a) * (20 + Math.random() * 40), duration: 900 + Math.random() * 600, ease: 'Quad.easeOut', delay: i * 12 });
        this.motes.push(m);
      }
      kit.fx.light(lx, ly, 120, 0xffe2a0, 2000, 1);
      playSfx(LANTERN_SFX.whine, 0.6, 2);
    } else if (cue === 'gather') this.gather = true;
    else if (cue === 'hold') {
      kit.fx.popText(kit.player.x, kit.player.y - 50, 'HOLDING...', 0xffe2a0);
      this.systems.countdown = Math.max(this.systems.countdown, 9 * 3600);
    } else if (cue === 'dim') this.world.setDark(true);
    else if (cue === 'fleet') {
      this.world.showFleet();
      playSfx(LANTERN_SFX.breakdown, 0.6, 0.4);
    } else if (cue === 'count') {
      kit.fx.popText(kit.player.x, kit.player.y - 56, formatCountdown(this.systems.countdown), PALETTE.enemy, 1.3);
      for (let i = 0; i < 3; i++) kit.scene.time.delayedCall(i * 380, () => playSfx('beep', 0.8, 1.4));
    }
  }

  update(dtMs: number): void {
    if (!this.gather) return;
    this.t += dtMs;
    // The swarm gathers into a face over the ring: two bright eyes, a soft mouth.
    const env = lanternEnv.boss;
    const cx = (env?.lampX ?? this.kit.player.x) - 30;
    const cy = (env?.lampY ?? this.kit.player.y - 90) - 30;
    this.motes.forEach((m, i) => {
      const k = i / this.motes.length;
      const ring = i % 3 === 0;
      const tx = ring ? cx + Math.cos(k * Math.PI * 2) * 36 : k < 0.33 ? cx - 12 : k < 0.66 ? cx + 12 : cx - 16 + (k - 0.66) * 96;
      const ty = ring ? cy + Math.sin(k * Math.PI * 2) * 42 : k < 0.66 ? cy - 8 : cy + 16 + Math.sin((k - 0.66) * 9) * 3;
      m.x += (tx + Math.sin(this.t * 0.003 + i) * 1.5 - m.x) * Math.min(1, dtMs / 300);
      m.y += (ty + Math.cos(this.t * 0.004 + i) * 1.5 - m.y) * Math.min(1, dtMs / 300);
    });
  }

  destroy(): void {
    for (const m of this.motes) m.destroy();
  }
}

/** Chapter 11's story: the Lantern's systems and its set pieces in play order. */
export function buildLanternStory(world: LanternView) {
  return (kit: StoryKit, resumePx: number, _unlockBeats: ReadonlyMap<string, UnlockBeat>): ChapterStory => {
    const resumeX = resumePx / TILE;
    const plan = kit.level.story?.lantern;
    const fresh = !kit.continuing && kit.startCheckpoint === null;
    if (!plan) return { intro: null, pieces: [] };
    // The ghost alien's DNA has been gone since Chapter 9: his slot stays dark (a practice run's dial may still list him).
    loseGhost(kit, false);
    const systems = new LanternSystems(kit, world, plan, resumeX, fresh);
    const roller = new FormRoller(kit);
    // A fresh start flies THE CROSSING, then the dock's cold open; a death in the ride retries it (its checkpoint).
    const ride = world.has3D && (fresh || kit.startCheckpoint === 'cp-crossing');
    const intro = ride ? new Crossing(kit, () => new Dock(kit, systems)) : fresh ? new Dock(kit, systems) : null;
    const boss = kit.level.entities.find((e) => e.type === 'boss');
    const arena = boss && boss.type === 'boss' ? { from: boss.arenaFrom, to: boss.arenaTo } : { from: 324, to: 368 };
    const music = new MusicZones(kit, [
      { x: 0, track: 'mine' },
      { x: plan.gate.x, track: 'engine' },
      { x: plan.rooms[0].from, track: 'hunters' },
    ]);
    if (!ride) kit.playMusic(resumeX >= plan.rooms[0].from ? 'hunters' : resumeX >= plan.gate.x ? 'engine' : 'mine');
    return {
      intro,
      pieces: [
        systems,
        music,
        ...(intro ? [intro] : []),
        new Gate(kit, plan, systems, world, resumeX),
        new Radio(kit, resumeX),
        new Heart(kit, plan, systems, roller, resumeX),
        new BossLink(kit, systems, world, roller, arena),
        new Ending(kit, systems, world),
      ],
    };
  };
}
