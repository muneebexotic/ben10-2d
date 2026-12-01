import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import { PALETTE } from '../../../../config/palette';
import type { Drone } from '../../../../entities/enemies/Drone';
import type { LanternKind, LanternPlan } from '../../../../levels/types';
import { EventBus } from '../../../../systems/EventBus';
import { playSfx } from '../../../../systems/audio/Sfx';
import { LANTERN_SFX } from '../../../../entities/enemies/lantern/sfx';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { LanternSystems } from '../LanternSystems';
import type { FormRoller } from './FormRoller';
import { CH11_HEART_LINES } from '../lines';

type Room = LanternPlan['rooms'][number];

/** Each room's machines (tiles: x, the row their feet stand on) and its spare roll (tiles). */
const ROOM_CAST: Record<string, { machines: ReadonlyArray<{ kind: LanternKind; x: number; y: number }>; spare: { x: number; y: number } }> = {
  'room-a': {
    machines: [
      { kind: 'tinker', x: 268, y: 38 },
      { kind: 'tinker', x: 271, y: 38 },
      { kind: 'tinker', x: 273, y: 38 },
      { kind: 'lamplighter', x: 269, y: 34 },
    ],
    spare: { x: 259, y: 33 },
  },
  'room-b': {
    machines: [
      { kind: 'tinker', x: 280, y: 38 },
      { kind: 'anvil', x: 283, y: 38 },
      { kind: 'bellows', x: 292, y: 33 },
      { kind: 'tinker', x: 290, y: 33 },
    ],
    spare: { x: 283, y: 34 },
  },
  'room-c': {
    machines: [
      { kind: 'lamplighter', x: 304, y: 33 },
      { kind: 'lamplighter', x: 313, y: 33 },
      { kind: 'anvil', x: 309, y: 38 },
      { kind: 'tinker', x: 306, y: 38 },
      { kind: 'tinker', x: 311, y: 38 },
    ],
    spare: { x: 300, y: 35 },
  },
};

/** How long a spare roll takes to come back (ms) and how close Ben has to get (px). */
const SPARE_BACK_MS = 9000;
const SPARE_REACH = 14;
const GATE_ROWS = 6;

interface Gate {
  x: number;
  rect: { x: number; y: number; w: number; h: number };
  bars: Phaser.GameObjects.Rectangle[];
  shut: boolean;
}

/**
 * THE HEART (Chapter 11's set piece: every transformation is random). Three
 * rooms on the orrery's rings. Walking into one shuts its gates (bars of
 * light) and its machines arrive; they open again when the machines are down.
 * In here the watch has the dial: no timer, no choosing. Every pulse the
 * hologram spins over Ben and slams onto his next form. A spare roll (a
 * floating dial token) rerolls on touch, so no form strands him. Every room is
 * built so any form can clear it.
 */
export class Heart implements SetPiece {
  readonly cinematic = false;
  readonly storyLock = false;
  private readonly gates = new Map<string, { l: Gate; r: Gate }>();
  private readonly cleared = new Set<string>();
  private active: Room | null = null;
  private machines: Drone[] = [];
  private readonly spares: Array<{ x: number; y: number; img: Phaser.GameObjects.Arc; backAt: number }> = [];
  private inHeart = false;
  private hits = 0;
  private hitAtStart = 0;
  private said = false;
  /** Five forms in one room (FIVE IN A ROOM). */
  private formsHere = new Set<string>();

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: LanternPlan,
    private readonly systems: LanternSystems,
    private readonly roller: FormRoller,
    resumeX: number,
  ) {
    for (const r of plan.rooms) {
      // Rooms Ben has already passed (a restart further on) stay cleared.
      if (resumeX > r.to) this.cleared.add(r.id);
      this.gates.set(r.id, { l: this.makeGate(r.gateL, r.floor), r: this.makeGate(r.gateR, r.floor) });
      const s = ROOM_CAST[r.id].spare;
      const img = kit.scene.add.circle(s.x * TILE + TILE / 2, s.y * TILE - 10, 7, PALETTE.omnitrix, 0.8).setStrokeStyle(2, 0xffffff, 0.9).setDepth(DEPTH.pickups);
      this.spares.push({ x: s.x * TILE + TILE / 2, y: s.y * TILE - 10, img, backAt: 0 });
    }
    void this.plan;
  }

  private makeGate(x: number, floor: number): Gate {
    const scene = this.kit.scene;
    const bars: Phaser.GameObjects.Rectangle[] = [];
    for (let i = 0; i < 3; i++) {
      bars.push(scene.add.rectangle(x * TILE + 3 + i * 5, (floor - GATE_ROWS) * TILE, 2, GATE_ROWS * TILE, 0x6af0e0, 0).setOrigin(0, 0).setDepth(DEPTH.props).setBlendMode(Phaser.BlendModes.ADD));
    }
    return { x, rect: { x, y: floor - GATE_ROWS, w: 1, h: GATE_ROWS }, bars, shut: false };
  }

  private setGate(g: Gate, shut: boolean): void {
    if (g.shut === shut) return;
    g.shut = shut;
    if (shut) this.kit.seal(g.rect);
    else this.kit.collapse(g.rect);
    for (const b of g.bars) this.kit.scene.tweens.add({ targets: b, fillAlpha: shut ? 0.85 : 0, duration: shut ? 160 : 400 });
    playSfx(shut ? LANTERN_SFX.clang : LANTERN_SFX.beep, 0.7, shut ? 0.6 : 0.9);
  }

  update(dtMs: number): void {
    const kit = this.kit;
    const p = kit.player;
    const tx = p.x / TILE;
    const first = this.plan.rooms[0];
    const last = this.plan.rooms[this.plan.rooms.length - 1];
    const inside = tx >= first.from && tx < last.to + 1;
    if (inside !== this.inHeart) this.enterHeart(inside);
    this.roller.update(dtMs);
    if (!inside) return;
    // Walking into a room: its gates shut, its machines arrive.
    if (!this.active) {
      const room = this.plan.rooms.find((r) => !this.cleared.has(r.id) && tx > r.from + 1.5 && tx < r.to - 0.5);
      if (room) this.startRoom(room);
    } else if (this.machines.every((m) => !m.alive)) this.clearRoom(this.active);
    for (const s of this.spares) {
      const ready = kit.now() >= s.backAt;
      s.img.setVisible(ready);
      if (!ready) continue;
      s.img.setScale(1 + Math.sin(kit.now() * 0.008) * 0.12);
      kit.lighting.add(s.x, s.y, 22, PALETTE.omnitrix, 0.8);
      if (Math.hypot(p.x - s.x, p.y - 12 - s.y) < SPARE_REACH && !this.roller.spinning) {
        s.backAt = kit.now() + SPARE_BACK_MS;
        kit.fx.popText(s.x, s.y - 12, 'SPARE ROLL!', PALETTE.omnitrix);
        this.roller.roll();
      }
    }
    if (this.active) for (const id of this.roller.seen) this.formsHere.add(id);
    if (this.formsHere.size >= 5) {
      kit.achievement('five-in-a-room');
      this.formsHere.clear();
    }
  }

  private enterHeart(inside: boolean): void {
    this.inHeart = inside;
    const kit = this.kit;
    kit.omni.omnitrix.setTimerFrozen(inside);
    this.systems.onPulse = inside ? () => this.roller.roll() : null;
    if (inside) {
      this.hitAtStart = kit.runStats().damageTaken;
      if (!this.said) {
        this.said = true;
        kit.dialogue.play(CH11_HEART_LINES, { skippable: true });
      }
      // The watch takes over at once: Ben goes in as whatever it picks.
      if (!this.roller.spinning) this.roller.roll();
    }
  }

  private startRoom(room: Room): void {
    const kit = this.kit;
    this.active = room;
    this.formsHere.clear();
    this.roller.seen.clear();
    const g = this.gates.get(room.id)!;
    this.setGate(g.l, true);
    this.setGate(g.r, true);
    this.machines = ROOM_CAST[room.id].machines.map((m, i) => kit.spawnDrone(m.kind, m.x * TILE + TILE / 2, m.y * TILE - 20, { roam: true, delayMs: 200 + i * 220 }));
    EventBus.emit('hud:banner', { title: 'THE HEART', color: PALETTE.lantern, durationMs: 900, style: 'soft' });
    this.systems.pulseIn(1800);
  }

  private clearRoom(room: Room): void {
    const kit = this.kit;
    this.cleared.add(room.id);
    this.active = null;
    this.machines = [];
    const g = this.gates.get(room.id)!;
    this.setGate(g.l, false);
    this.setGate(g.r, false);
    kit.fx.popText(kit.player.x, kit.player.y - 50, 'ROOM CLEAR!', PALETTE.lantern, 1.2);
    // RANDOM ACCESS: all three rooms without a hit.
    if (this.cleared.size === this.plan.rooms.length && (kit.runStats().damageTaken) === this.hitAtStart) kit.achievement('random-access');
    void this.hits;
  }

  destroy(): void {
    this.kit.omni.omnitrix.setTimerFrozen(false);
    this.roller.destroy();
  }
}
