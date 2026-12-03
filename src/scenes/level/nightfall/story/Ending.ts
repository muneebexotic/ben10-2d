import { EventBus } from '../../../../systems/EventBus';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { NightfallSystems } from '../NightfallSystems';
import type { BossLink } from './BossLink';

/**
 * After NIGHTFALL falls, the level's outro plays CH12_OUTRO_ALL (the Thousand and IRONCROWN; the owner's slots
 * either side). Its cues land here: 'stop' stops the hour with a second to spare and the star brightens back;
 * 'green' hands back the form the last stage lent.
 */
export class Ending implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;

  constructor(
    kit: StoryKit,
    private readonly systems: NightfallSystems,
    private readonly link: BossLink,
  ) {
    EventBus.on('story:cue', (e) => this.cue(e.cue), kit.scene);
  }

  private cue(cue: string): void {
    if (cue === 'stop') this.systems.stop();
    else if (cue === 'green') this.link.endLoan();
  }

  update(): void {}

  destroy(): void {}
}
