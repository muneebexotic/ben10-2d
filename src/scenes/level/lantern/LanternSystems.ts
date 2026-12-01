import { TILE } from '../../../config/constants';
import { CH11_STORY, LANTERN_PULSE, LANTERN_WORLD } from '../../../config/lantern';
import { PALETTE } from '../../../config/palette';
import { lanternEnv, resetLanternEnv } from '../../../entities/enemies/lantern/kit';
import { LANTERN_SFX } from '../../../entities/enemies/lantern/sfx';
import type { LanternPlan, LevelData } from '../../../levels/types';
import { a11y } from '../../../systems/Accessibility';
import { EventBus } from '../../../systems/EventBus';
import { playSfx } from '../../../systems/audio/Sfx';
import type { SetPiece, StoryKit } from '../story/StoryKit';
import type { LanternView } from './world/view';
import { formatCountdown, stretchAt } from './countdown';

type LaunchSpawn = Extract<LevelData['entities'][number], { type: 'launcher' }>;

/**
 * Chapter 11's systems, running the whole level: the watch's countdown and its
 * pulse (every beat it tells every machine in earshot where Ben stood, and
 * tints the world red), the bellows' gust, THE LEAP's tube, the switch from
 * the shell's outside to the inside at the gate, and the camera's framing per
 * stretch. The story's set pieces drive the rest through it.
 */
export class LanternSystems implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  /** Seconds of story time left on the watch. */
  countdown: number;
  /** The pulse beats (false: before the dock's story starts it, and while a cinematic holds it). */
  pulsing: boolean;
  /** Called on every pulse (THE HEART rolls the dial on it). */
  onPulse: (() => void) | null = null;
  /** The eye's framing follows the stretch (false while a set piece aims it). */
  framing = true;
  private nextPulseIn: number = LANTERN_PULSE.firstMs;
  private warned = false;
  private pulseLight = 0;
  private gusted = false;
  /** When a form the gust can't move may say NOT BUDGING! again (story ms). */
  private budgeSayAt = 0;
  private readonly launcher: LaunchSpawn | null;
  private launchHeld = 0;
  private flying = false;
  /** THE LEAP's horizontal speed (px/s), held every frame of the flight. */
  private flyVx = 0;
  private stretch = '';
  private hudShown = true;

  constructor(
    private readonly kit: StoryKit,
    private readonly world: LanternView,
    plan: LanternPlan,
    resumeX: number,
    fresh: boolean,
  ) {
    resetLanternEnv();
    this.countdown = fresh ? CH11_STORY.countdownArrive : stretchAt(CH11_STORY.countdownAt, resumeX).left;
    this.pulsing = !fresh;
    this.launcher = (kit.level.entities.find((e) => e.type === 'launcher') as LaunchSpawn | undefined) ?? null;
    lanternEnv.gust = (x, y, dir, length, height, push) => this.gust(x, y, dir, length, height, push);
    // A restart past the gate starts inside.
    if (resumeX > plan.gate.x) world.setInside(true);
    this.frame(true);
  }

  /** The time until the next pulse (ms), for set pieces that want to say something before it. */
  get untilPulse(): number {
    return this.nextPulseIn;
  }

  /** Hide the countdown (a cinematic, the ending) or show it again. */
  showCountdown(on: boolean): void {
    this.hudShown = on;
    if (!on) EventBus.emit('hud:countdown', { text: null, warn: 0, pulse: false });
  }

  update(dtMs: number, realDtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    const tx = p.x / TILE;
    // The countdown runs on story time, faster the nearer the star.
    const rate = stretchAt(CH11_STORY.countdownRate, tx).rate;
    this.countdown = Math.max(CH11_STORY.countdownFloor, this.countdown - (rate * realDtMs) / 1000);
    this.updatePulse(dtMs, tx);
    this.world.follow(p.x, p.y - 12);
    this.world.pulse = this.pulseLight * (a11y.reduceFlashing ? 0.35 : 1);
    this.updateLeap(dtMs);
    this.frame(false);
    if (this.hudShown) EventBus.emit('hud:countdown', { text: `SELF-DESTRUCT ${formatCountdown(this.countdown)}`, warn: this.warnFill(), pulse: false });
    this.gusted = false;
  }

  private warnFill(): number {
    if (!this.pulsing) return 0;
    const w = LANTERN_PULSE.warnMs;
    return this.nextPulseIn < w ? 1 - this.nextPulseIn / w : 0;
  }

  private updatePulse(dtMs: number, tx: number): void {
    this.pulseLight = Math.max(0, this.pulseLight - dtMs / LANTERN_PULSE.fadeMs);
    if (!this.pulsing || this.kit.player.dead) return;
    this.nextPulseIn -= dtMs;
    if (!this.warned && this.nextPulseIn <= LANTERN_PULSE.warnMs) {
      this.warned = true;
      playSfx(LANTERN_SFX.whine, 0.6);
    }
    if (this.nextPulseIn > 0) return;
    this.nextPulseIn = stretchAt(CH11_STORY.pulseEvery, tx).ms;
    this.warned = false;
    this.pulse();
  }

  /** The watch pulses now: every machine in earshot hears where Ben is. */
  pulse(): void {
    const kit = this.kit;
    const p = kit.player;
    const P = lanternEnv.pulse;
    P.id++;
    P.x = p.x;
    P.y = p.y - 12;
    P.at = kit.now();
    this.pulseLight = 1;
    playSfx(LANTERN_SFX.pulse, 0.9);
    kit.fx.ring(p.x, p.y - 14, PALETTE.enemy, LANTERN_PULSE.heardPx * 0.5, 650, 0.7);
    kit.fx.light(p.x, p.y - 14, 90, 0xff3a3a, 500, 1);
    kit.fx.shake(0.003, 140);
    EventBus.emit('hud:countdown', { text: `SELF-DESTRUCT ${formatCountdown(this.countdown)}`, warn: 0, pulse: true });
    this.onPulse?.();
  }

  /** Resets the beat (a story moment wants a pulse soon, or none for a while). */
  pulseIn(ms: number): void {
    this.nextPulseIn = ms;
    this.warned = ms <= LANTERN_PULSE.warnMs;
  }

  /** A bellows' gust this frame: shoves Ben back unless his form is too heavy or he's rooted. */
  private gust(x: number, y: number, dir: 1 | -1, length: number, height: number, push: number): void {
    if (this.gusted) return;
    const p = this.kit.player;
    const x0 = dir > 0 ? x : x - length;
    if (p.x < x0 || p.x > x0 + length || Math.abs(p.centerY - y) > height / 2 + 8) return;
    if (CH11_STORY.heavyForms.includes(p.form.id) || p.cloaked) {
      // Now and then while the gust blows (on a timer: the bellows call every frame, at any refresh rate).
      const now = this.kit.now();
      if (now >= this.budgeSayAt) {
        this.budgeSayAt = now + CH11_STORY.notBudgingEveryMs;
        this.kit.fx.popText(p.x, p.y - 34, 'NOT BUDGING!', 0xffd88a);
      }
      return;
    }
    this.gusted = true;
    // Strongest at the nozzle, fading toward the gust's end.
    const k = 1 - Math.abs(p.x - x) / length;
    p.setVelocityX(dir * push * (0.55 + 0.45 * k));
  }

  /** THE LEAP: stand in the tube and it fires Ben across the hollow to the Heart. Fall short and the net catches him. */
  private updateLeap(dtMs: number): void {
    const L = this.launcher;
    if (!L) return;
    const kit = this.kit;
    const p = kit.player;
    if (this.flying) {
      // A ballistic arc: the controls are off and the speed across is held (the motor would bleed it away).
      p.setVelocityX(this.flyVx);
      if (p.grounded && p.x > (L.x + 4) * TILE) {
        this.flying = false;
        this.framing = true;
        p.controlsEnabled = true;
        p.setVelocityX(0);
        kit.fx.burst('dust', p.x, p.y, 10);
        kit.fx.shake(0.004, 160);
      }
    }
    // Into the hollow below the tube's floor: caught and put back.
    if (p.y >= (L.y + CH11_STORY.leapCatchRows) * TILE && p.x > (L.x + 2) * TILE && p.x < (L.toX - 3) * TILE) {
      this.flying = false;
      this.framing = true;
      p.controlsEnabled = true;
      kit.rescue((L.x - 2) * TILE, L.y * TILE);
      return;
    }
    const inTube = p.grounded && Math.abs(p.x - (L.x + 0.5) * TILE) < TILE * 0.9 && Math.abs(p.y - L.y * TILE) < 4;
    if (!inTube || this.flying || !p.inputEnabled) {
      this.launchHeld = 0;
      return;
    }
    this.launchHeld += dtMs;
    if (this.launchHeld === dtMs) playSfx(LANTERN_SFX.whine, 0.5, 1.4);
    if (this.launchHeld < CH11_STORY.leapChargeMs) return;
    this.launchHeld = 0;
    this.fire(L);
  }

  private fire(L: LaunchSpawn): void {
    const kit = this.kit;
    const p = kit.player;
    // A ballistic arc from the tube to the landing, peaking `leapApex` tiles over the higher end.
    const g = 1150;
    const x0 = p.x;
    const y0 = p.y;
    const x1 = (L.toX + 0.5) * TILE;
    const y1 = L.toY * TILE;
    const peak = Math.min(y0, y1) - CH11_STORY.leapApex * TILE;
    const up = Math.sqrt(2 * g * (y0 - peak));
    const tUp = up / g;
    const tDown = Math.sqrt((2 * (y1 - peak)) / g);
    const vx = (x1 - x0) / (tUp + tDown);
    p.setVelocity(vx, -up);
    p.launch(-up, false);
    p.controlsEnabled = false;
    this.flyVx = vx;
    this.flying = true;
    this.framing = false;
    this.world.aim(CH11_STORY.leapEye, 1.4);
    playSfx(LANTERN_SFX.slam, 0.8, 1.6);
    kit.fx.burst('spark', p.x, p.y, 14);
    kit.fx.ring(p.x, p.y, 0xffd27a, 60, 400);
    kit.fx.shake(0.006, 220);
  }

  /** The eye's resting place for the stretch Ben is in (inside, the Heart, the shell). */
  private frame(snap: boolean): void {
    if (!this.framing && !snap) return;
    const tx = this.kit.player.x / TILE;
    const name = !this.world.inside ? 'shell' : tx >= 252 ? 'heart' : 'inner';
    if (name === this.stretch && !snap) return;
    this.stretch = name;
    const eye = LANTERN_WORLD.eyes[name];
    if (snap) this.world.snapEye(eye);
    else this.world.aim(eye);
  }

  /** Go back to framing by stretch (after a set piece aimed the eye). */
  release(): void {
    this.framing = true;
    this.stretch = '';
  }

  destroy(): void {
    lanternEnv.gust = null;
    EventBus.emit('hud:countdown', { text: null, warn: 0, pulse: false });
  }
}
