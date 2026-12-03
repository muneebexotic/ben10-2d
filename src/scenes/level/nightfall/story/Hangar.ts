import { TILE } from '../../../../config/constants';
import { NIGHTFALL_WORLD } from '../../../../config/nightfall';
import type { NightfallPlan } from '../../../../levels/types';
import { EventBus } from '../../../../systems/EventBus';
import { playSfx } from '../../../../systems/audio/Sfx';
import { KEEP_SFX } from '../../../../entities/enemies/keep/sfx';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { IroncrownAlly } from '../ally/IroncrownAlly';
import { CH12_GATE_SLOT, CH12_HANGAR, CH12_HANGAR_SLOT } from '../lines';
import type { NightfallSystems } from '../NightfallSystems';
import type { NightfallView } from '../world/view';

/**
 * THE HANGAR: out through the gate, the skiff waits on the hull. Its hold
 * opens and IRONCROWN steps out (he rode in from Ravenspire); he kneels to
 * the oath he swore in Chapter 10 and fights at Ben's side from here.
 * A restart past it: he's already there.
 */
export class Hangar implements SetPiece {
  readonly storyLock = false;
  private state: 'waiting' | 'playing' | 'done';

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: NightfallPlan,
    private readonly systems: NightfallSystems,
    private readonly world: NightfallView,
    private readonly ally: IroncrownAlly,
    resumeX: number,
  ) {
    this.state = resumeX >= plan.hangar.triggerX ? 'done' : 'waiting';
    if (this.state === 'done') ally.join();
  }

  get cinematic(): boolean {
    return this.state === 'playing';
  }

  update(): void {
    if (this.state !== 'waiting') return;
    const p = this.kit.player;
    if (p.x < this.plan.hangar.triggerX * TILE || !p.grounded || p.dead) return;
    this.start();
  }

  private start(): void {
    this.state = 'playing';
    const kit = this.kit;
    kit.player.controlsEnabled = false;
    kit.player.setVelocityX(0);
    kit.setLetterbox(true);
    this.systems.rallying = false;
    this.systems.framing = false;
    this.world.aim(NIGHTFALL_WORLD.eyes.hangar, 1);
    EventBus.on('story:cue', (e) => this.cue(e.cue), kit.scene);
    kit.dialogue.play([...CH12_GATE_SLOT, ...CH12_HANGAR, ...CH12_HANGAR_SLOT], { skippable: true, onDone: () => this.finish() });
  }

  private cue(cue: string): void {
    if (this.state !== 'playing') return;
    const kit = this.kit;
    const H = this.plan.hangar;
    if (cue === 'hold') {
      this.world.skiffHold(true);
      playSfx(KEEP_SFX.clang, 0.8, 0.5);
      const x = (H.skiffX + 1) * TILE;
      this.ally.place(x, H.floor * TILE, -1);
      this.ally.walk(kit.player.x + 30);
      kit.fx.burst('dust', x, H.floor * TILE, 10);
    } else if (cue === 'kneel') {
      this.ally.pose('plant');
      kit.fx.ring(this.ally.x, this.ally.y - 30, 0x5ff0e0, 40, 400, 0.7);
      playSfx(KEEP_SFX.flare, 0.7, 0.8);
    }
  }

  private finish(): void {
    if (this.state === 'done') return;
    this.state = 'done';
    const kit = this.kit;
    kit.player.controlsEnabled = true;
    kit.setLetterbox(false);
    this.world.skiffHold(false);
    this.systems.rallying = true;
    this.systems.release();
    this.ally.join();
  }

  destroy(): void {}
}
