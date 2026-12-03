import { NIGHTFALL_WORLD } from '../../../../config/nightfall';
import { fleetEnv } from '../../../../entities/enemies/fleet/kit';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { NightfallSystems } from '../NightfallSystems';
import type { NightfallView, NightfallZone } from '../world/view';

const ZONES: readonly NightfallZone[] = ['ship', 'fall', 'zenith'];
const EYES = [NIGHTFALL_WORLD.eyes.siphon, NIGHTFALL_WORLD.eyes.fall, NIGHTFALL_WORLD.eyes.zenith] as const;

/**
 * NIGHTFALL's stages reach out into the chapter: each moves the 3D world (the
 * reactor hall, the colossus's back, the face-off) and pulls the eye further
 * out; the siphon's tether drags Ben toward the chest; the hour slows to a
 * crawl while the fight is on.
 */
export class BossLink implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private stage = -1;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: NightfallSystems,
    private readonly world: NightfallView,
  ) {}

  update(): void {
    const boss = fleetEnv.boss;
    if (!boss) {
      if (this.stage >= 0) {
        this.stage = -1;
        this.world.setZone(null);
        this.systems.release();
      }
      return;
    }
    if (boss.stage !== this.stage) {
      this.stage = boss.stage;
      this.systems.framing = false;
      this.world.setZone(ZONES[Math.max(0, Math.min(2, this.stage))]);
      this.world.aim(EYES[Math.max(0, Math.min(2, this.stage))], 0.6);
    }
    // The tether drags Ben toward the chest, on top of whatever his own feet do (as Chapter 11's ring drift).
    const p = this.kit.player;
    if (boss.pull > 0 && !p.dead) {
      const dir = boss.pullX < p.x ? -1 : 1;
      p.setVelocityX(p.vx + dir * boss.pull * 0.5);
    }
  }

  destroy(): void {}
}
