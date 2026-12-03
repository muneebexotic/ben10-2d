import { TILE } from '../../../../config/constants';
import { CH12_RUN_FADE } from '../../../../config/nightfall';
import type { NightfallPlan } from '../../../../levels/types';
import type { Controls } from '../../../../systems/InputMap';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { IroncrownAlly } from '../ally/IroncrownAlly';
import { CH12_RUN, CH12_RUN_SLOT } from '../lines';
import type { NightfallSystems } from '../NightfallSystems';
import type { RunFlight, RunResult } from '../run/RunRide';

/** The card THE RUN's gold ring pays: it waits on the bay's deck. */
const RUN_CARD = 'ch12-run';

/**
 * THE RUN's door: at the hangar's lip, the lines aboard (the owner's slot,
 * then IRONCROWN's), then across the void into NIGHTFALL's bay: the dropship
 * ride (run/RunRide.ts), or a fade on a browser with no WebGL 2. The ride's
 * gold ring pays the card waiting on the bay's deck; with no ride to fly, the
 * card is simply there.
 */
export class RunGate implements SetPiece {
  private state: 'waiting' | 'talking' | 'crossing' | 'done';
  private flight: RunFlight | null = null;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: NightfallPlan,
    private readonly systems: NightfallSystems,
    private readonly ally: IroncrownAlly,
    resumeX: number,
    /** The ride through the fleet (THE RUN), when there is one: it calls `land` when it's over. */
    private readonly ride: ((land: (result: RunResult) => void) => RunFlight) | null,
  ) {
    this.state = resumeX >= plan.run.landX ? 'done' : 'waiting';
  }

  /** The lines and the fade hold the clock; the ride is play (the clock runs, the pause menu opens). */
  get cinematic(): boolean {
    return this.state === 'talking' || (this.state === 'crossing' && !this.flight);
  }

  /** No misfires mid-ride: the dial stays as it was. */
  get storyLock(): boolean {
    return this.state === 'crossing' && this.flight !== null;
  }

  update(dtMs: number, realDtMs: number, controls: Controls): void {
    if (this.state === 'crossing' && this.flight) {
      this.flight.update(dtMs, realDtMs, controls);
      return;
    }
    if (this.state !== 'waiting') return;
    const p = this.kit.player;
    if (p.x < this.plan.run.x * TILE || !p.grounded || p.dead) return;
    this.start();
  }

  private start(): void {
    const kit = this.kit;
    this.state = 'talking';
    kit.reachCheckpoint('cp-run');
    kit.player.controlsEnabled = false;
    kit.player.setVelocityX(0);
    kit.setLetterbox(true);
    this.systems.rallying = false;
    kit.dialogue.play([...CH12_RUN_SLOT, ...CH12_RUN], { skippable: true, onDone: () => this.cross() });
  }

  private cross(): void {
    if (this.state !== 'talking') return;
    this.state = 'crossing';
    if (this.ride) {
      this.flight = this.ride((result) => this.land(result.prize));
      return;
    }
    const cam = this.kit.scene.cameras.main;
    const F = CH12_RUN_FADE;
    cam.fadeOut(F.outMs, 4, 4, 10);
    this.kit.scene.time.delayedCall(F.outMs + F.holdMs, () => {
      this.land(true);
      cam.fadeIn(F.inMs, 4, 4, 10);
    });
  }

  /** In the bay: Ben and the knight on its deck, the fight back on (and the card, if the gold ring was taken). */
  land(prize = false): void {
    if (this.state === 'done') return;
    this.state = 'done';
    this.flight = null;
    const kit = this.kit;
    const R = this.plan.run;
    const x = (R.landX + 1) * TILE;
    const feetY = R.floor * TILE;
    kit.player.teleport(x, feetY);
    kit.player.controlsEnabled = true;
    kit.setLetterbox(false);
    this.ally.place(x - 34, feetY, 1);
    this.ally.join();
    this.systems.rallying = true;
    this.systems.release();
    kit.fx.burst('dust', x, feetY, 12);
    if (prize) this.payCard();
  }

  /** The card drops onto the deck where the level keeps it. */
  private payCard(): void {
    const card = this.kit.level.entities.find((e) => e.type === 'card' && e.reward === RUN_CARD);
    if (card?.type !== 'card') return;
    this.kit.payReward(RUN_CARD, card.x * TILE + TILE / 2, (card.y - 5) * TILE);
  }

  destroy(): void {
    this.flight?.destroy();
    this.flight = null;
  }
}
