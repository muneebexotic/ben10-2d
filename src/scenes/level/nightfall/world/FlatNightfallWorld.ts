import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import type { NightfallView, NightfallZone } from './view';

const SKY: Record<NightfallZone, number> = { inner: 0xe8c890, shell: 0x1a1030, ship: 0x14101e, fall: 0x1a1030, zenith: 0x1a1030 };

/**
 * Chapter 12 on a browser with no WebGL 2 (three.js needs it): the lane's own
 * tiles stay visible over a plain sky per stretch (warm haze inside the
 * Lantern, dimming; deep violet outside; near-black in the flagship), the
 * rally tints it gold, and the 3D camera's moves do nothing. THE RUN is skipped.
 */
export class FlatNightfallWorld implements NightfallView {
  readonly has3D = false;
  pulse = 0;
  dim = 0;
  zone: NightfallZone;
  private forced: NightfallZone | null = null;
  private readonly sky: Phaser.GameObjects.Rectangle;
  private readonly tint: Phaser.GameObjects.Rectangle;
  private painted = -1;

  constructor(
    scene: Phaser.Scene,
    private readonly gateX: number,
    private readonly shipX: number,
  ) {
    const { width, height } = scene.scale;
    this.zone = this.zoneAt(scene.cameras.main.scrollX / TILE);
    this.sky = scene.add.rectangle(0, 0, width * 2, height * 2, SKY[this.zone], 1).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.sky);
    this.tint = scene.add.rectangle(0, 0, width * 2, height * 2, 0xffd27a, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.sky + 1);
  }

  private zoneAt(tx: number): NightfallZone {
    return tx < this.gateX + 2 ? 'inner' : tx < this.shipX ? 'shell' : 'ship';
  }

  aim(): void {}

  snapEye(): void {}

  follow(): void {}

  skiffHold(): void {}

  setZone(zone: NightfallZone | null): void {
    this.forced = zone;
    if (zone) this.zone = zone;
  }

  update(camera: Phaser.Cameras.Scene2D.Camera): void {
    if (!this.forced) this.zone = this.zoneAt((camera.worldView.x + camera.worldView.width / 2) / TILE);
    const k = this.zone === 'inner' ? 1 - this.dim * 0.5 : 1;
    const key = SKY[this.zone] + Math.round(k * 100);
    if (key !== this.painted) {
      this.painted = key;
      const base = Phaser.Display.Color.ValueToColor(SKY[this.zone]);
      this.sky.setFillStyle(Phaser.Display.Color.GetColor(base.red * k, base.green * k, base.blue * k), 1);
    }
    this.tint.setFillStyle(0xffd27a, this.pulse * 0.16);
  }
}
