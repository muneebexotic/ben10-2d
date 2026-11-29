import { TILE } from '../../../../config/constants';
import { KEEP_RADIO } from '../../../../config/keep';
import type { ChapterStory } from '../../../../chapters/types';
import type { TrackName } from '../../../../systems/audio/Music';
import type { Controls } from '../../../../systems/InputMap';
import { keepEnv } from '../../../../entities/enemies/keep/kit';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { UnlockBeat } from '../../story/UnlockBeat';
import type { Line } from '../../story/Dialogue';
import { KeepSystems } from '../KeepSystems';
import { Job } from './Job';
import { CH10_RADIO, CH10_SPINE, CH10_WALL } from './lines';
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

/**
 * Max and Gwen on the radio from the boat: a line as Ben passes each spot (once a run), and their chatter now and
 * then in a calm stretch (no alarm, no knight close, nothing else being said, the castle still asleep).
 */
class Radio implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private readonly calls: Array<{ x: number; lines: readonly Line[]; done: boolean }>;
  private chatterIn: number = KEEP_RADIO.firstMs;
  private chatterIndex = 0;

  constructor(
    private readonly kit: StoryKit,
    private readonly systems: KeepSystems,
    resumeX: number,
  ) {
    this.calls = [
      { x: 77, lines: CH10_WALL, done: resumeX > 77 },
      { x: 336, lines: CH10_SPINE, done: resumeX > 336 },
    ];
  }

  update(dtMs: number, _realDtMs: number, _controls: Controls): void {
    const kit = this.kit;
    const px = kit.player.x / TILE;
    for (const c of this.calls) {
      // Never over the story's own lines (the vault's): the call waits until they're done.
      if (c.done || px < c.x || kit.dialogue.playing || this.systems.radioHold) continue;
      c.done = true;
      kit.dialogue.play(c.lines, { skippable: true });
    }
    if (keepEnv.awake || this.chatterIndex >= CH10_RADIO.length) return;
    if (this.systems.anyAlarm || kit.dialogue.playing || kit.player.dead) {
      this.chatterIn = Math.max(this.chatterIn, KEEP_RADIO.firstMs / 2);
      return;
    }
    this.chatterIn -= dtMs;
    if (this.chatterIn > 0) return;
    const E = KEEP_RADIO.everyMs;
    this.chatterIn = E[0] + Math.random() * (E[1] - E[0]);
    if (kit.nearestEnemy(kit.player.x, kit.player.y, KEEP_RADIO.quietRange)) {
      // A knight close by: try again soon.
      this.chatterIn = KEEP_RADIO.firstMs / 2;
      return;
    }
    const line = CH10_RADIO[this.chatterIndex++];
    kit.dialogue.say(line.who, line.text, line.ms);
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
      new Radio(kit, systems, resumeX),
    ],
  };
}
