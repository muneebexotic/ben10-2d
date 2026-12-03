import { TILE } from '../../../../config/constants';
import { CH12_SHIP } from '../../../../config/nightfall';
import { SHIP_CEILING } from '../../../../levels/chapter12';
import type { LevelData, NightfallPlan } from '../../../../levels/types';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { IroncrownAlly } from '../ally/IroncrownAlly';
import { CH12_BAY, CH12_DOOR_OPEN, CH12_DOOR_START, CH12_LENS } from '../lines';

type DoorState = 'shut' | 'forcing' | 'open';

/**
 * Inside NIGHTFALL: the bay's line, the power doors (IRONCROWN forces each
 * one while Ben holds off the wave that comes for his back), and the
 * Thousand's warning at the first siphon lens. A restart past a door finds
 * it already open.
 */
export class Ship implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private readonly doors: Array<{ id: string; x: number; floor: number; state: DoorState }>;
  private bayed: boolean;
  private lensed: boolean;
  private readonly lensX: number;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: NightfallPlan,
    private readonly ally: IroncrownAlly,
    level: LevelData,
    resumeX: number,
  ) {
    this.doors = plan.doors.map((d) => ({ ...d, state: resumeX > d.x ? 'open' : 'shut' }));
    for (const d of this.doors) if (d.state === 'open') kit.collapse({ x: d.x, y: SHIP_CEILING, w: 1, h: d.floor - SHIP_CEILING });
    this.bayed = resumeX >= plan.shipX + CH12_SHIP.bayLineAt;
    let lensX = Number.POSITIVE_INFINITY;
    for (const e of level.entities) if (e.type === 'fleet' && e.kind === 'lens') lensX = Math.min(lensX, e.x);
    this.lensX = lensX;
    this.lensed = resumeX >= this.lensX - CH12_SHIP.lensLineAt;
  }

  update(): void {
    const kit = this.kit;
    const p = kit.player;
    if (p.dead) return;
    const tx = p.x / TILE;
    if (!this.bayed && tx >= this.plan.shipX + CH12_SHIP.bayLineAt && p.grounded) {
      this.bayed = true;
      kit.dialogue.play(CH12_BAY, { skippable: true });
    }
    if (!this.lensed && tx >= this.lensX - CH12_SHIP.lensLineAt) {
      this.lensed = true;
      kit.dialogue.play(CH12_LENS, { skippable: true });
    }
    for (const d of this.doors) {
      if (d.state !== 'shut') continue;
      if (tx < d.x - CH12_SHIP.doorReach) break;
      this.startDoor(d);
      break;
    }
  }

  private startDoor(d: { id: string; x: number; floor: number; state: DoorState }): void {
    const kit = this.kit;
    d.state = 'forcing';
    kit.dialogue.play(CH12_DOOR_START, { skippable: true });
    const open = () => {
      d.state = 'open';
      kit.dialogue.play(CH12_DOOR_OPEN, { skippable: true });
    };
    if (this.ally.present) this.ally.forceDoor(d.id, d.x, d.floor, open);
    else {
      // No knight (he can't be away in the ship, but just in case): the door gives on its own.
      kit.collapse({ x: d.x, y: SHIP_CEILING, w: 1, h: d.floor - SHIP_CEILING });
      open();
    }
    // The wave comes for his back: troopers marching up from behind, a seeker overhead.
    const floorY = d.floor * TILE;
    const W = CH12_SHIP.wave;
    for (let i = 0; i < W.troopers; i++) kit.spawnDrone('trooper', (d.x - W.behind - i * 2) * TILE, floorY - 18, { roam: true, delayMs: W.gapMs * i });
    for (let i = 0; i < W.seekers; i++) kit.spawnDrone('seeker', (d.x - W.behind + 4) * TILE, floorY - 90, { roam: true, delayMs: W.gapMs * (W.troopers + i) });
  }

  destroy(): void {}
}
