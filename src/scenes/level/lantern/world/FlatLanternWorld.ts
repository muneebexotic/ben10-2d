import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import { PALETTE } from '../../../../config/palette';
import type { LanternView } from './view';

/**
 * Chapter 11 on a browser with no WebGL 2 (three.js needs it): the lane's own
 * tiles stay visible over a plain sky (deep violet outside the gate, warm haze
 * inside), the pulse tints the sky, and the 3D camera's moves do nothing. The
 * chapter plays the same; THE CROSSING is skipped (the skiff has landed).
 */
export class FlatLanternWorld implements LanternView {
  readonly has3D = false;
  pulse = 0;
  inside: boolean;
  private readonly sky: Phaser.GameObjects.Rectangle;
  private readonly tint: Phaser.GameObjects.Rectangle;
  private dark = 0;
  private darkTarget = 0;

  constructor(scene: Phaser.Scene, gateX: number) {
    const { width, height } = scene.scale;
    this.inside = scene.cameras.main.scrollX / TILE > gateX;
    this.sky = scene.add.rectangle(0, 0, width * 2, height * 2, 0x1a1030, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.sky);
    this.tint = scene.add.rectangle(0, 0, width * 2, height * 2, PALETTE.enemy, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.sky + 1);
    this.paint();
  }

  private paint(): void {
    const base = Phaser.Display.Color.ValueToColor(this.inside ? 0xe8c890 : 0x1a1030);
    const k = 1 - this.dark * 0.8;
    this.sky.setFillStyle(Phaser.Display.Color.GetColor(base.red * k, base.green * k, base.blue * k), 1);
  }

  aim(): void {}

  snapEye(): void {}

  follow(): void {}

  setInside(inside: boolean): void {
    if (inside === this.inside) return;
    this.inside = inside;
    this.paint();
  }

  setDark(on: boolean): void {
    this.darkTarget = on ? 1 : 0;
  }

  showFleet(): void {}

  update(_camera: Phaser.Cameras.Scene2D.Camera, dtMs: number): void {
    if (this.dark !== this.darkTarget) {
      this.dark += (this.darkTarget - this.dark) * Math.min(1, dtMs / 600);
      if (Math.abs(this.dark - this.darkTarget) < 0.01) this.dark = this.darkTarget;
      this.paint();
    }
    this.tint.setFillStyle(PALETTE.enemy, this.pulse * 0.18);
  }
}
