import { CH12_STORY, RALLY } from '../../../../config/nightfall';
import { FLEET_SFX } from '../../../../entities/enemies/fleet/sfx';
import { EventBus } from '../../../../systems/EventBus';
import { playSfx } from '../../../../systems/audio/Sfx';
import type { StoryIntro } from '../../../../chapters/types';
import type { StoryKit } from '../../story/StoryKit';
import { formatCountdown } from '../../lantern/countdown';
import { CH12_OPEN_ALL, CH12_RALLY } from '../lines';
import type { NightfallSystems } from '../NightfallSystems';
import type { NightfallView } from '../world/view';

const GOLD = 0xffd27a;

/**
 * THE DIMMING (a fresh start): the eye pulls up from the siege to the sky
 * full of ships while the Thousand speaks; the hour starts, the star dims,
 * the pods fall, and the Lantern's first rally comes soon after control
 * returns. The owner's slot lines play after the Thousand's.
 */
export class ColdOpen implements StoryIntro {
  private finished = false;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: NightfallSystems,
    world: NightfallView,
  ) {
    kit.player.controlsEnabled = false;
    kit.setHud(false);
    kit.setLetterbox(true);
    systems.showHour(false);
    systems.framing = false;
    world.aim(CH12_STORY.openEye, 0.5);
    EventBus.on('story:cue', (e) => this.cue(e.cue), kit.scene);
    kit.dialogue.play(CH12_OPEN_ALL, { skippable: true, onDone: () => this.finish() });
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
    if (this.finished) return;
    const kit = this.kit;
    const p = kit.player;
    if (cue === 'hour') {
      this.systems.hour = CH12_STORY.hour;
      this.systems.showHour(true);
      kit.fx.popText(p.x, p.y - 56, formatCountdown(CH12_STORY.hour), GOLD, 1.3);
      for (let i = 0; i < 3; i++) kit.scene.time.delayedCall(i * 300, () => playSfx('beep', 0.7, 1.2));
    } else if (cue === 'dim') {
      playSfx(FLEET_SFX.drink, 0.8, 0.6);
    } else if (cue === 'pods') {
      playSfx(FLEET_SFX.whistle, 0.7, 0.8);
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
    this.systems.showHour(true);
    this.systems.release();
    // The first rally lands soon after: the Lantern joins the fight.
    this.systems.rallying = true;
    this.systems.rallyIn(RALLY.firstMs);
    this.systems.onRally = () => {
      this.systems.onRally = null;
      kit.dialogue.play(CH12_RALLY, { skippable: true });
    };
    kit.playMusic('mine');
  }

  destroy(): void {}
}
