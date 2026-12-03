import { TILE } from '../../../../config/constants';
import { CH12_RUN_FADE } from '../../../../config/nightfall';
import type { NightfallPlan } from '../../../../levels/types';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { IroncrownAlly } from '../ally/IroncrownAlly';
import { CH12_RUN, CH12_RUN_SLOT } from '../lines';
import type { NightfallSystems } from '../NightfallSystems';

/**
 * THE RUN's door: at the hangar's lip, the lines aboard (the owner's slot,
 * then IRONCROWN's), then across the void into NIGHTFALL's bay. Until the
 * ride is built (and on a browser with no WebGL 2) the crossing is a fade;
 * `ride` takes over when it's given one.
 */
export class RunGate implements SetPiece {
  readonly storyLock = false;
  private state: 'waiting' | 'talking' | 'crossing' | 'done';

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: NightfallPlan,
    private readonly systems: NightfallSystems,
    private readonly ally: IroncrownAlly,
    resumeX: number,
    /** The ride through the fleet (THE RUN), when there is one: it calls `land` when it's over. */
    private readonly ride: ((land: () => void) => void) | null,
  ) {
    this.state = resumeX >= plan.run.landX ? 'done' : 'waiting';
  }

  get cinematic(): boolean {
    return this.state === 'talking' || this.state === 'crossing';
  }

  update(): void {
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
      this.ride(() => this.land());
      return;
    }
    const cam = this.kit.scene.cameras.main;
    const F = CH12_RUN_FADE;
    cam.fadeOut(F.outMs, 4, 4, 10);
    this.kit.scene.time.delayedCall(F.outMs + F.holdMs, () => {
      this.land();
      cam.fadeIn(F.inMs, 4, 4, 10);
    });
  }

  /** In the bay: Ben and the knight on its deck, the fight back on. */
  land(): void {
    if (this.state === 'done') return;
    this.state = 'done';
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
  }

  destroy(): void {}
}
