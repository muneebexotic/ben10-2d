import { TILE } from '../../../../config/constants';
import type { ChapterStory } from '../../../../chapters/types';
import type { TrackName } from '../../../../systems/audio/Music';
import type { Controls } from '../../../../systems/InputMap';
import { keepEnv } from '../../../../entities/enemies/keep/kit';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { UnlockBeat } from '../../story/UnlockBeat';
import type { Line } from '../../story/Dialogue';
import { KeepSystems } from '../KeepSystems';
import { Job } from './Job';
import { CH10_SPINE, CH10_WALL } from './lines';
import { Reliquary } from './Reliquary';
import { Vault } from './Vault';

/**
 * The music turns as Ben goes from the castle's stone into the wreck (only when he crosses into another zone, and not
 * once the castle is awake: the vault's alarm brings its own). Zones are in order of their left edge (tiles).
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
    if (!keepEnv.awake) this.kit.playMusic(this.zones[z].track);
  }

  destroy(): void {}
}

/** Max and Gwen on the radio from the boat: a line as Ben passes each spot (once a run). */
class Radio implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private readonly calls: Array<{ x: number; lines: readonly Line[]; done: boolean }>;

  constructor(
    private readonly kit: StoryKit,
    resumeX: number,
  ) {
    this.calls = [
      { x: 77, lines: CH10_WALL, done: resumeX > 77 },
      { x: 336, lines: CH10_SPINE, done: resumeX > 336 },
    ];
  }

  update(_dtMs: number, _realDtMs: number, _controls: Controls): void {
    const px = this.kit.player.x / TILE;
    for (const c of this.calls) {
      if (c.done || px < c.x) continue;
      c.done = true;
      this.kit.dialogue.play(c.lines, { skippable: true });
    }
  }

  destroy(): void {}
}

/** Chapter 10's story: the keep's stealth systems, and its set pieces in play order. */
export function buildKeepStory(kit: StoryKit, resumePx: number, unlockBeats: ReadonlyMap<string, UnlockBeat>): ChapterStory {
  // The level hands over where play resumes in pixels; Chapter 10's pieces work in tiles (0: a fresh start).
  const resumeX = resumePx / TILE;
  const systems = new KeepSystems(kit, resumeX);
  const plan = kit.level.story?.keep;
  if (!plan) return { intro: null, pieces: [systems] };
  const fresh = !kit.continuing && kit.startCheckpoint === null;
  const intro = fresh ? new Job(kit, plan) : null;
  const music = new MusicZones(kit, [
    { x: 0, track: 'manor' },
    { x: 284, track: 'mine' },
  ]);
  return {
    intro,
    pieces: [
      systems,
      music,
      ...(intro ? [intro] : []),
      new Reliquary(kit, plan, unlockBeats.get('bramble') ?? null, systems, resumeX),
      new Vault(kit, plan, systems, resumeX),
      new Radio(kit, resumeX),
    ],
  };
}
