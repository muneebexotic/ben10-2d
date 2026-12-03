import { THE_RUN as R, THE_RUN_VIEW as V } from '../../../../config/run';
import { PALETTE } from '../../../../config/palette';
import { FLEET_SFX } from '../../../../entities/enemies/fleet/sfx';
import { EventBus } from '../../../../systems/EventBus';
import type { Controls } from '../../../../systems/InputMap';
import { playSfx } from '../../../../systems/audio/Sfx';
import { buildCourse, startRide, stepRide, type RideEvent } from '../../lantern/crossing/rules';
import type { StoryKit } from '../../story/StoryKit';
import { RUN_SCENE, type RunBolt, type RunView } from './RunScene';

/** How a run went: whether the gold ring was taken (it pays the hidden card in the bay), and the tally. */
export interface RunResult {
  prize: boolean;
  rings: number;
  smashed: number;
  hits: number;
}

/** The ride as RunGate drives it: stepped each frame, taken down with the level. */
export interface RunFlight {
  update(dtMs: number, realDtMs: number, controls: Controls): void;
  destroy(): void;
}

const BOLTS = 12;

/**
 * THE RUN (Chapter 12): the dropship flies Ben and IRONCROWN out of the
 * Lantern's hangar, across the wreck field and through the fighter swarm,
 * into NIGHTFALL's bay. THE CROSSING's rules (crossing/rules.ts) on THE RUN's
 * numbers: the stick steers inside a box ahead of the camera, J fires the
 * form's ride bolt, K its guard. Hits cost hearts (a death retries from the
 * hangar); every few rings give one back; the gold ring pays the hidden
 * card. Ben waits out the ride parked out of sight at the hangar's lip.
 */
export class RunRide implements RunFlight {
  private readonly state = startRide();
  private readonly course = buildCourse(Math.random, R);
  private readonly view: RunView;
  private readonly events: RideEvent[] = [];
  private readonly bolts: RunBolt[] = [];
  private nextBolt = 0;
  private t = 0;
  private dockMs = -1;
  private prize = false;
  private readonly parkX: number;
  private readonly parkFeet: number;
  private over = false;

  constructor(
    private readonly kit: StoryKit,
    private readonly onLand: (result: RunResult) => void,
  ) {
    const p = kit.player;
    this.parkX = p.x;
    this.parkFeet = p.body.bottom;
    p.controlsEnabled = false;
    p.setVelocityX(0);
    p.visual.setHidden(true);
    for (let i = 0; i < BOLTS; i++) this.bolts.push({ x: 0, y: 0, t: -1e9 });
    this.view = { state: this.state, course: this.course, color: PALETTE.omnitrix, bolts: this.bolts, launch: 0, dock: 0 };
    kit.setLetterbox(false);
    kit.setHud(true);
    kit.scene.scene.launch(RUN_SCENE, { view: this.view });
    kit.setWorldHidden(true);
    EventBus.emit('hud:banner', { title: 'THE RUN', subtitle: 'TO THE FLAGSHIP', color: PALETTE.omnitrix, durationMs: 1600, style: 'slam' });
  }

  update(dtMs: number, _realDtMs: number, controls: Controls): void {
    if (this.over) return;
    const kit = this.kit;
    const p = kit.player;
    this.view.color = p.form.ride?.color ?? PALETTE.omnitrix;
    if (p.dead) return;
    // The bay's doors close round the ship, then the deck.
    if (this.dockMs >= 0) {
      this.dockMs += dtMs;
      this.view.dock = Math.min(1, this.dockMs / V.dockMs);
      if (this.dockMs >= V.dockMs) this.land();
      return;
    }
    this.t += dtMs;
    this.view.launch = Math.min(1, this.t / V.launchMs);
    const steering = this.view.launch >= V.steerAt;
    const input = {
      x: steering ? (controls.right ? 1 : 0) - (controls.left ? 1 : 0) : 0,
      y: steering ? (controls.up ? 1 : 0) - (controls.down ? 1 : 0) : 0,
      bolt: steering && (controls.attackPressed || controls.attackHeld),
      guard: steering && controls.specialPressed,
    };
    this.events.length = 0;
    stepRide(this.state, this.course, input, dtMs, this.events, R);
    for (const e of this.events) {
      switch (e.type) {
        case 'hit': {
          const outcome = p.rideHit(R.damage);
          kit.onPlayerHurt(outcome);
          if (!p.dead) p.teleport(this.parkX, this.parkFeet);
          playSfx(FLEET_SFX.impact, 0.9, 0.9);
          break;
        }
        case 'ring':
          if (e.ring.prize) {
            this.prize = true;
            playSfx('tickets', 1, 1.2);
            EventBus.emit('hud:banner', { title: 'GOLD RING!', subtitle: 'A CARD WAITS IN THE BAY', color: V.prize.color, durationMs: 1400, style: 'soft' });
            break;
          }
          playSfx('tick', 0.9, 1.6 + (this.state.rings % 5) * 0.1);
          if (e.heal) {
            p.heal(1);
            EventBus.emit('hud:banner', { title: 'RINGS! +1 HEART', color: PALETTE.omnitrix, durationMs: 900, style: 'soft' });
          }
          break;
        case 'smash':
          playSfx(FLEET_SFX.impact, 0.5, 1.4);
          break;
        case 'bolt': {
          const b = this.bolts[this.nextBolt];
          this.nextBolt = (this.nextBolt + 1) % BOLTS;
          b.x = e.x;
          b.y = e.y;
          b.t = this.state.t;
          playSfx('laser', 0.3, 1.2);
          break;
        }
        case 'guard':
          playSfx(FLEET_SFX.charge, 0.5, 1.8);
          break;
        case 'fire':
          playSfx(FLEET_SFX.shot, 0.5, 1.3);
          break;
        case 'done':
          this.dockMs = 0;
          break;
      }
    }
  }

  /** Into the bay: the level's world comes back, Ben with it, and the gate puts him on the deck. */
  private land(): void {
    this.over = true;
    const kit = this.kit;
    this.stopScene();
    kit.setWorldHidden(false);
    kit.player.visual.setHidden(false);
    const s = this.state;
    EventBus.emit('hud:banner', { title: "NIGHTFALL'S BAY", subtitle: `RINGS ${s.rings}  SMASHED ${s.kills}`, color: PALETTE.omnitrix, durationMs: 1800, style: 'boss' });
    this.onLand({ prize: this.prize, rings: s.rings, smashed: s.kills, hits: s.hits });
  }

  private stopScene(): void {
    const sc = this.kit.scene.scene;
    if (sc.isActive(RUN_SCENE) || sc.isPaused(RUN_SCENE)) sc.stop(RUN_SCENE);
  }

  destroy(): void {
    if (this.over) return;
    this.over = true;
    this.stopScene();
    this.kit.setWorldHidden(false);
    this.kit.player.visual.setHidden(false);
  }
}
