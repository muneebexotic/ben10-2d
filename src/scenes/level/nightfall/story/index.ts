import { TILE } from '../../../../config/constants';
import type { ChapterStory } from '../../../../chapters/types';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { UnlockBeat } from '../../story/UnlockBeat';
import { MusicZones } from '../../lantern/story';
import { IroncrownAlly } from '../ally/IroncrownAlly';
import { allAliens } from '../../../../aliens/registry';
import { CH12_GOALS, CH12_ZENITH } from '../../../../config/nightfall';
import { EventBus } from '../../../../systems/EventBus';
import { CH12_TEAMUP } from '../lines';
import { NightfallSystems } from '../NightfallSystems';
import type { NightfallView } from '../world/view';
import { BossLink } from './BossLink';
import { ColdOpen } from './ColdOpen';
import { Ending } from './Ending';
import { Hangar } from './Hangar';
import { RunGate } from './RunGate';
import { RunRide } from '../run/RunRide';
import { Ship } from './Ship';

/** IRONCROWN, run every frame (the team-up's first line the first time it lands). */
class AllyPiece implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;

  constructor(readonly ally: IroncrownAlly) {}

  update(dtMs: number): void {
    this.ally.update(dtMs);
  }

  destroy(): void {
    this.ally.destroy();
  }
}

/** Chapter 12's story: its systems, IRONCROWN, and its set pieces in play order. */
export function buildNightfallStory(world: NightfallView) {
  return (kit: StoryKit, resumePx: number, _unlockBeats: ReadonlyMap<string, UnlockBeat>): ChapterStory => {
    const resumeX = resumePx / TILE;
    const plan = kit.level.story?.nightfall;
    const fresh = !kit.continuing && kit.startCheckpoint === null;
    if (!plan) return { intro: null, pieces: [] };
    const systems = new NightfallSystems(kit, world, plan, resumeX, fresh);
    let spoke = false;
    const ally = new IroncrownAlly(kit, {
      onTeamUp: () => {
        // OATH KEPT: counted over this attempt (a retry from a checkpoint starts the count again).
        if (ally.teamUp.count >= CH12_GOALS.teamUps) kit.achievement('tag-team');
        if (spoke) return;
        spoke = true;
        kit.dialogue.play(CH12_TEAMUP, { skippable: true });
      },
    });
    // FULL DIAL: every form on this run's dial, and ZENITH, at least once (kept in the run's stats, so a checkpoint
    // retry or a resume keeps what's done).
    const fullDial = [...allAliens().filter((a) => kit.hasAlien(a.id)).map((a) => a.id), CH12_ZENITH.form];
    EventBus.on(
      'alien:transformed',
      (e) => {
        const used = kit.runStats().formsUsed;
        if (used.includes(e.alienId)) return;
        used.push(e.alienId);
        if (fullDial.every((id) => used.includes(id))) kit.achievement('full-dial');
      },
      kit.scene,
    );
    const intro = fresh ? new ColdOpen(kit, systems, world) : null;
    const music = new MusicZones(kit, [
      { x: 0, track: 'mine' },
      { x: plan.gate.x, track: 'engine' },
      { x: plan.shipX, track: 'hunters' },
    ]);
    if (!fresh) kit.playMusic(resumeX >= plan.shipX ? 'hunters' : resumeX >= plan.gate.x ? 'engine' : 'mine');
    const link = new BossLink(kit, systems, world);
    return {
      intro,
      pieces: [
        systems,
        music,
        ...(intro ? [intro] : []),
        new Hangar(kit, plan, systems, world, ally, resumeX),
        new RunGate(kit, plan, systems, ally, resumeX, world.has3D ? (land) => new RunRide(kit, land) : null),
        new Ship(kit, plan, ally, kit.level, resumeX),
        link,
        new Ending(kit, systems, link),
        new AllyPiece(ally),
      ],
    };
  };
}
