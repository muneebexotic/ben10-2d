import { CROSSING as C } from '../../../../config/crossing';
import { PALETTE } from '../../../../config/palette';
import type { StoryIntro } from '../../../../chapters/types';
import { LANTERN_SFX } from '../../../../entities/enemies/lantern/sfx';
import { EventBus } from '../../../../systems/EventBus';
import type { Controls } from '../../../../systems/InputMap';
import { playSfx } from '../../../../systems/audio/Sfx';
import type { StoryKit } from '../../story/StoryKit';
import { CH11_LAUNCH } from '../lines';
import { CROSSING_SCENE, type CrossingView } from './CrossingScene';
import { buildCourse, startRide, stepRide, type RideEvent } from './rules';

/** The lift-off at the start (ms): the skiff climbs out of Ravenspire's dawn before the stick takes over. */
const LAUNCH_MS = 2600;

/**
 * THE CROSSING (Chapter 11's opening set piece): the Vigil's skiff, its
 * lifeboat kept four hundred years, flies Ben from Ravenspire to the Lantern.
 * The stick steers inside a box ahead of the camera; J fires the form's ride
 * bolt, K its guard (a moment of plowing through anything). Rocks in the
 * debris always leave a gap; wardens mark where each shot will land with a
 * red ring a tell ahead. Hits cost hearts (a death retries the ride); every
 * few rings give one back. Then it hands over to the dock (`next`).
 */
export class Crossing implements StoryIntro {
  private readonly state = startRide();
  private readonly course = buildCourse(Math.random);
  private readonly view: CrossingView;
  private readonly events: RideEvent[] = [];
  private t = 0;
  private flying = true;
  private after: StoryIntro | null = null;

  constructor(
    private readonly kit: StoryKit,
    private readonly next: () => StoryIntro,
  ) {
    const p = kit.player;
    p.controlsEnabled = false;
    this.view = { state: this.state, course: this.course, color: PALETTE.omnitrix, bolts: [], launch: 0 };
    kit.scene.scene.launch(CROSSING_SCENE, { view: this.view });
    kit.setWorldHidden(true);
    kit.setHud(true);
    kit.reachCheckpoint('cp-crossing');
    kit.playMusic('dive');
    kit.dialogue.play(CH11_LAUNCH, { skippable: true });
  }

  get done(): boolean {
    return this.after?.done ?? false;
  }

  get cinematic(): boolean {
    return this.flying ? false : (this.after?.cinematic ?? false);
  }

  get storyLock(): boolean {
    return this.flying || (this.after?.storyLock ?? false);
  }

  update(dtMs: number, realDtMs: number, controls: Controls): void {
    if (!this.flying) {
      this.after?.update(dtMs, realDtMs, controls);
      return;
    }
    const kit = this.kit;
    const p = kit.player;
    this.t += dtMs;
    this.view.launch = Math.min(1, this.t / LAUNCH_MS);
    this.view.color = p.form.ride?.color ?? PALETTE.omnitrix;
    if (p.dead) return;
    const steering = this.t >= LAUNCH_MS * 0.6;
    const input = {
      x: steering ? (controls.right ? 1 : 0) - (controls.left ? 1 : 0) : 0,
      y: steering ? (controls.up ? 1 : 0) - (controls.down ? 1 : 0) : 0,
      bolt: steering && (controls.attackPressed || controls.attackHeld),
      guard: steering && controls.specialPressed,
    };
    this.events.length = 0;
    stepRide(this.state, this.course, input, dtMs, this.events);
    for (const e of this.events) {
      switch (e.type) {
        case 'hit': {
          const outcome = p.takeDamage(C.damage, p.x);
          kit.onPlayerHurt(outcome);
          kit.fx.shake(0.008, 220);
          playSfx(LANTERN_SFX.clang, 0.9, 0.6);
          break;
        }
        case 'ring':
          playSfx('tick', 0.9, 1.6 + (this.state.rings % 5) * 0.1);
          if (e.heal) {
            p.heal(1);
            EventBus.emit('hud:banner', { title: 'RINGS! +1 HEART', color: PALETTE.omnitrix, durationMs: 900, style: 'soft' });
          }
          break;
        case 'smash':
          playSfx(LANTERN_SFX.breakdown, 0.5, 1.2);
          break;
        case 'bolt':
          this.view.bolts.push({ x: e.x, y: e.y, t: this.state.t });
          if (this.view.bolts.length > 12) this.view.bolts.shift();
          playSfx('laser', 0.3, 1.2);
          break;
        case 'guard':
          playSfx(LANTERN_SFX.whine, 0.5, 1.8);
          break;
        case 'fire':
          playSfx(LANTERN_SFX.hum, 0.5, 1.4);
          break;
        case 'done':
          this.land();
          break;
      }
    }
  }

  /** The skiff docks on the Lantern's shell: the level's world comes back and the dock's cold open takes over. */
  private land(): void {
    const kit = this.kit;
    this.flying = false;
    if (kit.scene.scene.isActive(CROSSING_SCENE)) kit.scene.scene.stop(CROSSING_SCENE);
    kit.setWorldHidden(false);
    if (this.state.hits === 0) kit.achievement('flight-school');
    EventBus.emit('hud:banner', { title: 'THE LANTERN', subtitle: `RINGS ${this.state.rings}  SMASHED ${this.state.kills}`, color: PALETTE.lantern, durationMs: 1800, style: 'boss' });
    this.after = this.next();
  }

  destroy(): void {
    if (this.kit.scene.scene.isActive(CROSSING_SCENE) || this.kit.scene.scene.isPaused(CROSSING_SCENE)) this.kit.scene.scene.stop(CROSSING_SCENE);
    this.kit.setWorldHidden(false);
    this.after?.destroy();
  }
}
