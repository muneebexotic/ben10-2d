import Phaser from 'phaser';
import { PALETTE } from '../config/palette';
import { pixelText } from './text';

/** Where the dial sits (UIScene's OmnitrixDial) and the ring's radius round it. */
const DIAL_Y = 32;
const RING_R = 25;
const TEXT_Y = 78;

/**
 * The watch's self-destruct countdown (Chapter 11), under the Omnitrix dial:
 * the time left in red, and a red ring round the dial that fills before each
 * pulse and flashes when it lands. Driven by `hud:countdown`; hidden when its
 * text is null.
 */
export class CountdownHud {
  private readonly text: Phaser.GameObjects.BitmapText;
  private readonly ring: Phaser.GameObjects.Graphics;
  private left = 0;
  private warn = 0;
  private flash = 0;
  private drawnWarn = -1;
  private drawnFlash = -1;

  constructor(scene: Phaser.Scene) {
    this.text = pixelText(scene, 8, TEXT_Y, '', { color: PALETTE.enemy, depth: 410 }).setVisible(false);
    this.ring = scene.add.graphics().setDepth(409).setVisible(false);
  }

  setLeft(left: number): void {
    this.left = left;
    this.text.setX(left + 8);
    this.drawnWarn = -1;
  }

  set(text: string | null, warn: number, pulse: boolean): void {
    const on = text !== null;
    this.text.setVisible(on);
    this.ring.setVisible(on);
    if (!on) return;
    if (this.text.text !== text) this.text.setText(text);
    this.warn = warn;
    if (pulse) this.flash = 1;
  }

  setVisible(visible: boolean): void {
    if (!visible) {
      this.text.setVisible(false);
      this.ring.setVisible(false);
    }
  }

  update(dtMs: number): void {
    if (!this.ring.visible) return;
    this.flash = Math.max(0, this.flash - dtMs / 450);
    // Only redrawn while it changes (the ring fills during a warning, then the flash fades).
    const w = Math.round(this.warn * 40) / 40;
    const f = Math.round(this.flash * 20) / 20;
    if (w === this.drawnWarn && f === this.drawnFlash) return;
    this.drawnWarn = w;
    this.drawnFlash = f;
    const g = this.ring.clear();
    const cx = this.left + 30;
    if (w > 0) {
      g.lineStyle(3, PALETTE.enemy, 0.9);
      g.beginPath();
      g.arc(cx, DIAL_Y, RING_R, -Math.PI / 2, -Math.PI / 2 + w * Math.PI * 2, false);
      g.strokePath();
    }
    if (f > 0) {
      g.lineStyle(2 + f * 4, 0xff6a5a, f);
      g.strokeCircle(cx, DIAL_Y, RING_R + (1 - f) * 10);
    }
    this.text.setAlpha(0.75 + f * 0.25);
  }
}
