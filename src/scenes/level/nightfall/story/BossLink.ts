import { CH12_GOALS, CH12_ZENITH, NIGHTFALL_WORLD } from '../../../../config/nightfall';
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
 * crawl while the fight is on. The last stage lends Ben ZENITH (an original
 * giant, never on the dial) for the face-off and takes it back once the
 * flagship is gone.
 */
export class BossLink implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private stage = -1;
  private lent = false;
  /** Ms Ben has stood human during the last stage. */
  private humanMs = 0;
  /** ZENITH's core broke during the last stage (KAIJU is lost). */
  private coreBroke = false;
  private paid = false;
  private blackout = false;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: NightfallSystems,
    private readonly world: NightfallView,
  ) {}

  update(dt: number): void {
    const boss = fleetEnv.boss;
    if (!boss) {
      if (this.lent) this.giveBack();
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
      if (this.stage === 2 && !this.lent && !boss.dying) this.lend();
    }
    if (this.lent && !boss.dying) this.keepZenith(dt);
    // BLACKOUT: the lenses opened every shutter of the siphon core.
    if (!this.blackout && boss.shutters >= CH12_GOALS.shutters) {
      this.blackout = true;
      this.kit.achievement('blackout');
    }
    // KAIJU: the colossus fell with ZENITH's core never broken in its stage.
    if (boss.dying && this.lent && !this.coreBroke && !this.paid) {
      this.paid = true;
      this.kit.achievement('kaiju');
    }
    // The tether drags Ben toward the chest at `pull` px/s, on top of whatever his own feet do (as Chapter 11's
    // turning ring), and stops him there. A carry, not a kick to his speed: his motor would keep a kick and build on it
    // every frame, so the drag grew with the refresh rate (and ran away at 60 Hz).
    const p = this.kit.player;
    if (boss.pull > 0 && !p.dead) {
      const gap = boss.pullX - p.x;
      p.carry(Math.sign(gap) * Math.min(Math.abs(gap), (boss.pull * dt) / 1000));
    }
  }

  private lend(): void {
    this.lent = true;
    this.humanMs = 0;
    this.coreBroke = false;
    this.paid = false;
    this.kit.omni.lend(CH12_ZENITH.form);
  }

  /** Reverted in the last stage (the core broke): after a beat, the watch puts him back in. */
  private keepZenith(dt: number): void {
    const p = this.kit.player;
    if (p.dead || p.form.kind !== 'human') {
      this.humanMs = 0;
      return;
    }
    this.coreBroke = true;
    this.humanMs += dt;
    if (this.humanMs >= CH12_ZENITH.reforceMs) {
      this.humanMs = 0;
      this.kit.omni.forceInto(CH12_ZENITH.form);
    }
  }

  /** The ending hands the lent form back (its light leaves him) without waiting for the arena to clear. */
  endLoan(): void {
    if (this.lent) this.giveBack();
  }

  private giveBack(): void {
    this.lent = false;
    this.kit.omni.giveBack(CH12_ZENITH.form);
  }

  destroy(): void {}
}
