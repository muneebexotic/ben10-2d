import { TILE } from '../../../config/constants';
import { CH12_END, CH12_STORY, NIGHTFALL_WORLD, RALLY, TROOPER } from '../../../config/nightfall';
import { fleetEnv, resetFleetEnv } from '../../../entities/enemies/fleet/kit';
import { FLEET_SFX } from '../../../entities/enemies/fleet/sfx';
import type { NightfallPlan } from '../../../levels/types';
import { a11y } from '../../../systems/Accessibility';
import { EventBus } from '../../../systems/EventBus';
import { playSfx } from '../../../systems/audio/Sfx';
import { formatCountdown, stretchAt } from '../lantern/countdown';
import type { SetPiece, StoryKit } from '../story/StoryKit';
import type { NightfallView } from './world/view';

/** The rally's gold. */
const GOLD = 0xffd27a;

/**
 * Chapter 12's systems, running the whole level: the Thousand's hour (story
 * time on the HUD, never a fail timer), the star dimming as it runs down,
 * the Lantern's rally pulse (Chapter 11's pulse turned round: every beat
 * stuns the fleet's machines near Ben), the breachers' troopers stepping out,
 * the void under the hangar, and the eye's framing per stretch.
 */
export class NightfallSystems implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  /** Story seconds left in the hour. */
  hour: number;
  /** The rally beats (false: before the cold open hands over, and while a cinematic holds it). */
  rallying: boolean;
  /** The eye's framing follows the stretch (false while a set piece aims it). */
  framing = true;
  /** Called on every rally (the cold open's first-rally line). */
  onRally: (() => void) | null = null;
  private nextRallyIn: number = RALLY.firstMs;
  private warned = false;
  private rallyLight = 0;
  private stretch = '';
  private hudShown = true;
  /** The HUD line is sent again only when its second or the warning ring moves. */
  private shownSecond = -1;
  private shownWarn = -1;
  /** Ms since the hour stopped (the ending); -1 while it still runs. */
  private dawn = -1;
  private dimAtStop = 0;

  constructor(
    private readonly kit: StoryKit,
    private readonly world: NightfallView,
    private readonly plan: NightfallPlan,
    resumeX: number,
    fresh: boolean,
  ) {
    resetFleetEnv();
    this.hour = stretchAt(CH12_STORY.at, resumeX).left;
    this.rallying = !fresh;
    fleetEnv.deploy = (x, feetY, count) => this.deploy(x, feetY, count);
    this.frame(true);
  }

  /** Hide the hour (a cinematic, the ending) or show it again. */
  showHour(on: boolean): void {
    this.hudShown = on;
    this.shownSecond = -1;
    if (!on) EventBus.emit('hud:countdown', { text: null, warn: 0, pulse: false });
  }

  /** The ending: the countdown stops with a second to spare, and the star starts to brighten back. */
  stop(): void {
    if (this.dawn >= 0) return;
    this.dawn = 0;
    this.rallying = false;
    this.hour = CH12_STORY.floor;
    this.dimAtStop = this.world.dim;
    if (this.hudShown) EventBus.emit('hud:countdown', { text: `STOPPED ${formatCountdown(this.hour)}`, warn: 0, pulse: true });
  }

  update(dtMs: number, realDtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    const tx = p.x / TILE;
    if (this.dawn >= 0) {
      this.dawn += realDtMs;
      const k = Math.min(1, this.dawn / CH12_END.dawnMs);
      this.world.dim = this.dimAtStop + (CH12_END.dimTo - this.dimAtStop) * k;
      this.world.follow(p.x, p.y - 12);
      this.frame(false);
      return;
    }
    const rate = stretchAt(CH12_STORY.rate, tx).rate;
    this.hour = Math.max(CH12_STORY.floor, this.hour - (rate * realDtMs) / 1000);
    this.world.dim = 1 - this.hour / CH12_STORY.hour;
    this.updateRally(dtMs, tx);
    this.world.follow(p.x, p.y - 12);
    this.world.pulse = this.rallyLight * (a11y.reduceFlashing ? 0.35 : 1);
    this.updateVoid();
    this.frame(false);
    this.showLine(false);
  }

  private showLine(pulse: boolean): void {
    if (!this.hudShown) return;
    const second = Math.floor(this.hour);
    const warn = Math.round(this.warnFill() * 20) / 20;
    if (!pulse && second === this.shownSecond && warn === this.shownWarn) return;
    this.shownSecond = second;
    this.shownWarn = warn;
    EventBus.emit('hud:countdown', { text: `HOLD THEM ${formatCountdown(this.hour)}`, warn, pulse });
  }

  private warnFill(): number {
    if (!this.rallying) return 0;
    const w = RALLY.warnMs;
    return this.nextRallyIn < w ? 1 - this.nextRallyIn / w : 0;
  }

  private updateRally(dtMs: number, tx: number): void {
    this.rallyLight = Math.max(0, this.rallyLight - dtMs / RALLY.fadeMs);
    if (!this.rallying || this.kit.player.dead) return;
    this.nextRallyIn -= dtMs;
    if (!this.warned && this.nextRallyIn <= RALLY.warnMs) {
      this.warned = true;
      playSfx(FLEET_SFX.rally, 0.35, 0.7);
    }
    if (this.nextRallyIn > 0) return;
    this.nextRallyIn = stretchAt(RALLY.every, tx).ms;
    this.warned = false;
    this.rally();
  }

  /** The Lantern rallies now: every machine of the fleet within reach of Ben is stunned. */
  rally(): void {
    const kit = this.kit;
    const p = kit.player;
    const R = fleetEnv.rally;
    R.id++;
    R.x = p.x;
    R.y = p.y - 12;
    R.reach = RALLY.reachPx;
    this.rallyLight = 1;
    playSfx(FLEET_SFX.rally, 0.9);
    kit.fx.ring(p.x, p.y - 14, GOLD, RALLY.reachPx, 600, 0.75);
    kit.fx.ring(p.x, p.y - 14, 0xffffff, RALLY.reachPx * 0.45, 380, 0.5);
    kit.fx.light(p.x, p.y - 14, 110, GOLD, 520, 1);
    kit.fx.shake(0.003, 140);
    this.showLine(true);
    this.onRally?.();
  }

  /** Resets the beat (a story moment wants a rally soon, or none for a while). */
  rallyIn(ms: number): void {
    this.nextRallyIn = ms;
    this.warned = ms <= RALLY.warnMs;
  }

  /** A breacher opens: its troopers step out either side of the hatch. */
  private deploy(x: number, feetY: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dx = side * (14 + Math.floor(i / 2) * 18);
      this.kit.spawnDrone('trooper', x + dx, feetY - TROOPER.body.height / 2, { roam: true, delayMs: 120 * i });
    }
  }

  /** The void between the hangar and the flagship: a fall is caught and put back on the hangar's lip. */
  private updateVoid(): void {
    const kit = this.kit;
    const p = kit.player;
    const run = this.plan.run;
    if (p.dead || p.y < (run.floor + 4) * TILE) return;
    if (p.x < (run.x + 1) * TILE || p.x > run.landX * TILE) return;
    kit.rescue((run.x - 1) * TILE, this.plan.hangar.floor * TILE);
  }

  /** The eye's resting place for the stretch Ben is in (the siege, the hangar, the flagship). */
  private frame(snap: boolean): void {
    if (!this.framing && !snap) return;
    const tx = this.kit.player.x / TILE;
    const name = tx >= this.plan.shipX ? 'ship' : tx >= this.plan.gate.x ? 'hangar' : 'siege';
    if (name === this.stretch && !snap) return;
    this.stretch = name;
    const eye = NIGHTFALL_WORLD.eyes[name];
    if (snap) this.world.snapEye(eye);
    else this.world.aim(eye);
  }

  /** Go back to framing by stretch (after a set piece aimed the eye). */
  release(): void {
    this.framing = true;
    this.stretch = '';
  }

  destroy(): void {
    fleetEnv.deploy = null;
    fleetEnv.shield = null;
    EventBus.emit('hud:countdown', { text: null, warn: 0, pulse: false });
  }
}
