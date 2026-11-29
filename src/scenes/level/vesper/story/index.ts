import { TILE } from '../../../../config/constants';
import { CH9_BEATS } from '../../../../config/chapter9';
import type { ChapterStory } from '../../../../chapters/types';
import type { TrackName } from '../../../../systems/audio/Music';
import type { Controls } from '../../../../systems/InputMap';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import { plumberMax } from '../../plumber/story/actors';
import { talker, Talkers } from '../../plumber/story/talkers';
import { VesperSystems } from '../VesperSystems';
import { loseGhost } from './ghost';
import { CH9_POWER } from './lines';
import { Parlour } from './Parlour';
import { Road } from './Road';

/**
 * The music turns as Ben goes between the hill, the cave and the buildings (only when he crosses into another
 * zone, so the boss's own music in the dome is never touched). Zones are in order of their left edge (tiles).
 */
class MusicZones implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private zone: number;

  constructor(
    private readonly kit: StoryKit,
    private readonly zones: ReadonlyArray<{ x: number; track: TrackName }>,
  ) {
    this.zone = this.zoneAt(kit.player.x);
  }

  private zoneAt(px: number): number {
    let z = 0;
    for (let i = 0; i < this.zones.length; i++) if (px >= this.zones[i].x * TILE) z = i;
    return z;
  }

  update(): void {
    const z = this.zoneAt(this.kit.player.x);
    if (z === this.zone) return;
    this.zone = z;
    this.kit.playMusic(this.zones[z].track);
  }

  destroy(): void {}
}

/** Max on the radio once the generator runs (he stayed in the parlour). */
class Radio implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private lineAt = -1;

  constructor(
    private readonly kit: StoryKit,
    systems: VesperSystems,
  ) {
    systems.onPower = () => {
      this.lineAt = kit.now() + CH9_BEATS.power.lineDelayMs;
    };
  }

  update(_dtMs: number, _realDtMs: number, _controls: Controls): void {
    if (this.lineAt < 0 || this.kit.now() < this.lineAt) return;
    this.lineAt = -1;
    this.kit.dialogue.play(CH9_POWER, { skippable: true });
  }

  destroy(): void {}
}

/** Chapter 9's story: the storm, the lamps and the generator, and its set pieces in play order. */
export function buildVesperStory(kit: StoryKit, resumePx: number): ChapterStory {
  // The level hands over where play resumes in pixels; Chapter 9's pieces work in tiles (0: a fresh start).
  const resumeX = resumePx / TILE;
  const talkers = new Talkers(kit);
  if (kit.gwen) talker(kit.scene, 'gwen', kit.gwen.actor);
  const systems = new VesperSystems(kit, resumeX);
  const plan = kit.level.story?.vesper;
  if (!plan) return { intro: null, pieces: [talkers, systems] };
  const max = plumberMax(kit);
  const fresh = !kit.continuing && kit.startCheckpoint === null;
  const intro = fresh ? new Road(kit, plan, max, systems) : null;
  // A checkpoint start: the watch already tore open (the slot is dark), and Gwen is at Ben's side.
  if (!fresh) {
    loseGhost(kit, false);
    kit.gwen?.join(false, resumeX * TILE - 24);
  }
  const music = new MusicZones(kit, [
    { x: 0, track: 'manor' },
    { x: 178, track: 'mine' },
    { x: 251, track: 'manor' },
  ]);
  return {
    intro,
    pieces: [talkers, systems, music, ...(intro ? [intro] : []), new Parlour(kit, plan, max, systems, resumeX), new Radio(kit, systems)],
  };
}
