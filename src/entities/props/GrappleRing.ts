import type Phaser from 'phaser';
import { DEPTH, TILE } from '../../config/constants';

/**
 * An iron ring Bramble's vine catches (Chapter 10 on, and in older chapters once
 * he's on the dial): a ring on a bracket, a chain link, or a crook of branch.
 * Drawn as vectors so it looks the same in the pixel chapters and the HD ones.
 * In reach of Bramble it glints, so the player knows the vine will catch it.
 */
export class GrappleRing {
  readonly x: number;
  readonly y: number;
  private readonly art: Phaser.GameObjects.Graphics;
  private readonly glint: Phaser.GameObjects.Graphics;
  private t = Math.random() * 1000;

  constructor(
    scene: Phaser.Scene,
    readonly id: string,
    tx: number,
    ty: number,
    look: 'ring' | 'chain' | 'branch' = 'ring',
  ) {
    this.x = tx * TILE + TILE / 2;
    this.y = ty * TILE + TILE / 2;
    const g = scene.add.graphics().setDepth(DEPTH.terrain + 1);
    const { x, y } = this;
    if (look === 'branch') {
      // A crooked bough with a knot the vine wraps round.
      g.lineStyle(4, 0x1a1422, 1).lineBetween(x - 9, y - 3, x + 9, y + 2);
      g.lineStyle(2.4, 0x7a5236, 1).lineBetween(x - 9, y - 3, x + 9, y + 2);
      g.fillStyle(0x1a1422, 1).fillCircle(x, y, 3.4);
      g.fillStyle(0x9a6a44, 1).fillCircle(x, y, 2.4);
      g.fillStyle(0x5a8a3a, 1).fillCircle(x + 7, y - 1, 1.8).fillCircle(x - 6, y - 4, 1.6);
    } else {
      // The bracket (or a chain up into the dark), then the iron ring.
      if (look === 'chain') {
        for (let k = 1; k <= 4; k++) {
          g.lineStyle(1.6, 0x1a1422, 1).strokeEllipse(x, y - 6 - k * 5, 3, 5);
          g.lineStyle(0.8, 0x8a8ea0, 1).strokeEllipse(x, y - 6 - k * 5, 3, 5);
        }
      } else {
        g.fillStyle(0x1a1422, 1).fillRect(x - 2.5, y - 10, 5, 6);
        g.fillStyle(0x5a5e70, 1).fillRect(x - 1.5, y - 9, 3, 4);
      }
      g.lineStyle(3.4, 0x1a1422, 1).strokeCircle(x, y, 4.6);
      g.lineStyle(1.8, 0x8a8ea0, 1).strokeCircle(x, y, 4.6);
      g.lineStyle(0.8, 0xd8dcea, 0.9).beginPath().arc(x, y, 4.6, Math.PI * 1.1, Math.PI * 1.5).strokePath();
    }
    this.art = g;
    this.glint = scene.add.graphics().setDepth(DEPTH.terrain + 2).setVisible(false);
  }

  /** In reach of Bramble's vine (`on`): it glints green. */
  update(dtMs: number, on: boolean): void {
    this.t += dtMs;
    this.glint.setVisible(on);
    if (!on) return;
    const k = 0.5 + Math.sin(this.t * 0.008) * 0.5;
    this.glint.clear();
    this.glint.lineStyle(1.2, 0x9aff6a, 0.35 + k * 0.5).strokeCircle(this.x, this.y, 7 + k * 2);
  }

  destroy(): void {
    this.art.destroy();
    this.glint.destroy();
  }
}
