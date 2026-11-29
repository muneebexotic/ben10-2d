import Phaser from 'phaser';
import { DEPTH, GAME_HEIGHT, GAME_WIDTH, TILE } from '../../../../config/constants';
import { CH10_BEATS } from '../../../../config/chapter10';
import type { KeepPlan } from '../../../../levels/types';
import type { Controls } from '../../../../systems/InputMap';
import type { StoryIntro } from '../../../../chapters/types';
import { playSfx } from '../../../../systems/audio/Sfx';
import { KEEP_ART } from '../../../preload/cartoon/keep/keepArt';
import type { StoryKit } from '../../story/StoryKit';
import { CH10_JOB } from './lines';

type Phase = 'board' | 'boat' | 'done';

/** The board's size on screen (it sits under the dialogue box). */
const BOARD_SCALE = 1.05;

/** Where the plan's five stops sit on the board image (board px), in order. */
const STOPS: ReadonlyArray<readonly [number, number]> = [[60, 92], [96, 78], [124, 64], [166, 82], [194, 104]];

/**
 * THE JOB (the cold open, a fresh start only): night on the cliff road over
 * Ravenspire. The plan comes up as a heist board (a parchment map of the keep,
 * the route dotted in red, five stops that light up as Max talks them
 * through). Then the board drops away, the boat with Max and Gwen pulls off
 * round the headland, and Ben is on his own. Any skip jumps to the end.
 */
export class Job implements StoryIntro {
  private phase: Phase = 'board';
  private t = 0;
  private readonly board: Phaser.GameObjects.Container;
  private readonly marks: Phaser.GameObjects.Arc[] = [];
  private readonly boat: Phaser.GameObjects.Image;
  private step = -1;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: KeepPlan,
  ) {
    const p = kit.player;
    const j = plan.job;
    p.teleport(j.benX * TILE, j.floor * TILE);
    p.setFacing(1);
    p.controlsEnabled = false;
    kit.setHud(false);
    kit.setLetterbox(true);
    // The board, fixed to the screen over a dimmed night.
    const scene = kit.scene;
    const dim = scene.add.rectangle(0, 0, GAME_WIDTH * 2, GAME_HEIGHT * 2, 0x05060c, 0.55);
    const img = scene.add.image(0, 0, KEEP_ART.board).setScale(BOARD_SCALE);
    const title = scene.add.text(0, -88, 'THE JOB', { fontFamily: 'monospace', fontSize: '16px', color: '#f2e8c8', stroke: '#2a1a10', strokeThickness: 4 }).setOrigin(0.5).setResolution(3);
    this.board = scene.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 24, [dim, img, title]).setScrollFactor(0).setDepth(DEPTH.fxTop + 5).setAlpha(0);
    for (let i = 0; i < STOPS.length; i++) {
      const [bx, by] = STOPS[i];
      const m = scene.add.circle((bx - 110) * BOARD_SCALE, (by - 65) * BOARD_SCALE, 8, 0xffd84a, 0.0).setStrokeStyle(2, 0xb82a2a, 0);
      const n = scene.add.text((bx - 110) * BOARD_SCALE, (by - 65) * BOARD_SCALE - 14, String(i + 1), { fontFamily: 'monospace', fontSize: '10px', color: '#b82a2a', stroke: '#eadbb4', strokeThickness: 3 }).setOrigin(0.5).setResolution(3);
      this.board.add([m, n]);
      this.marks.push(m);
    }
    scene.tweens.add({ targets: this.board, alpha: 1, duration: 500 });
    this.boat = scene.add.image(j.boatX * TILE, j.seaRow * TILE, KEEP_ART.boat).setOrigin(0.5, 17 / 20).setDepth(DEPTH.decorBack - 1);
    playSfx('holoOn', 0.6, 0.7);
    kit.dialogue.play(CH10_JOB, { skippable: true, onDone: () => this.toBoat() });
  }

  get done(): boolean {
    return this.phase === 'done';
  }

  get cinematic(): boolean {
    return this.phase !== 'done';
  }

  get storyLock(): boolean {
    return this.phase !== 'done';
  }

  update(dtMs: number, _realDtMs: number, controls: Controls): void {
    if (this.phase === 'done') return;
    this.t += dtMs;
    if (controls.skip && this.phase === 'boat') {
      this.finish();
      return;
    }
    if (this.phase === 'board') {
      // The stops light up one after another while Max talks the plan through.
      const s = Math.min(STOPS.length - 1, Math.floor((this.t - 2400) / (CH10_BEATS.job.stepMs * 0.55)));
      if (s > this.step && this.t > 2400) {
        this.step = s;
        const m = this.marks[s];
        m.setFillStyle(0xffd84a, 0.35).setStrokeStyle(2, 0xb82a2a, 1);
        this.kit.scene.tweens.add({ targets: m, scale: { from: 1.8, to: 1 }, duration: 260, ease: 'Back.easeOut' });
        playSfx('stamp', 0.5, 1.2 + s * 0.08);
      }
      return;
    }
    // The boat pulls away round the headland.
    this.boat.x += (CH10_BEATS.job.boatSpeed * dtMs) / 1000;
    this.boat.y = this.plan.job.seaRow * TILE + Math.sin(this.t * 0.004) * 1.2;
    this.kit.lighting.add(this.boat.x + 16, this.boat.y - 14, 26, 0xffd88a, 0.8);
    if (this.t > 1600) this.finish();
  }

  private toBoat(): void {
    if (this.phase !== 'board') return;
    this.phase = 'boat';
    this.t = 0;
    this.kit.scene.tweens.add({ targets: this.board, alpha: 0, y: GAME_HEIGHT, duration: 500, ease: 'Quad.easeIn' });
  }

  private finish(): void {
    if (this.phase === 'done') return;
    this.phase = 'done';
    this.board.destroy();
    this.kit.scene.tweens.add({ targets: this.boat, alpha: 0, duration: 800, onComplete: () => this.boat.destroy() });
    const p = this.kit.player;
    p.controlsEnabled = true;
    this.kit.setHud(true);
    this.kit.setLetterbox(false);
    this.kit.playMusic('manor');
  }

  destroy(): void {
    if (this.board.active) this.board.destroy();
    if (this.boat.active) this.boat.destroy();
  }
}
