import Phaser from 'phaser';
import { DEPTH, GAME_HEIGHT, GAME_MAX_WIDTH, TILE } from '../../../config/constants';
import { KEEP_DECOR } from '../../../levels/chapter10Decor';
import { keepOutdoorsAt } from '../../../levels/chapter10';
import type { LevelData } from '../../../levels/types';
import { cellAt } from '../../../levels/buildLevel';
import { CELL } from '../../../levels/tiles';
import { KEEP_ART, KEEP_ORIGIN } from '../../preload/cartoon/keep/keepArt';
import type { LevelWorld } from '../LevelWorld';
import { StaticCuller } from '../StaticCuller';
import type { Backdrop } from '../../../chapters/types';
import { approach } from '../../../systems/Pacing';

const PANEL = 4;

function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Which back wall a stretch of the keep has, by tile x and the panel's top row (null: open sky behind). */
function wallAt(x: number, y: number): { key: string; frame: number } | null {
  if (x < 82) return null;
  // The wreck: hull plating, a conduit of light now and then, machinery along the floor.
  if (x >= 284) {
    if (y >= 36) return { key: KEEP_ART.wallHull, frame: 3 };
    const r = hash(x, y);
    return { key: KEEP_ART.wallHull, frame: r < 0.18 ? 1 : r > 0.86 ? 2 : 0 };
  }
  // The great hall: oak wainscot low, tall windows and the Vigil's shields above.
  if (x >= 208) {
    if (y >= 32) return { key: KEEP_ART.wallHall, frame: 3 };
    const r = hash(x, y);
    return { key: KEEP_ART.wallHall, frame: y <= 24 && r < 0.35 ? 1 : r > 0.82 ? 2 : 0 };
  }
  // The bailey and the cloister: the keep's curtain walls behind the yard (sky above them), arrow slits, moss low.
  const top = x >= 166 && x < 193 ? 20 : x >= 150 ? 16 : 12;
  if (y < top) return null;
  if (y >= 36) return { key: KEEP_ART.wallStone, frame: 3 };
  const r = hash(x, y);
  return { key: KEEP_ART.wallStone, frame: r < 0.16 ? 1 : 0 };
}

/**
 * Chapter 10's backdrop (HD): a big moon over the sea, clouds, the headlands
 * down the coast, Ravenspire Keep on its sea stack across the water (seen
 * from the cliff road and the causeway), surf along the causeway; then the
 * keep's own walls: the curtain wall behind the bailey and the cloister, the
 * hall's panelling, the wreck's hull. The furniture is placed from
 * `chapter10Decor.ts`.
 */
export class KeepBackdrop implements Backdrop {
  private readonly sky: Phaser.GameObjects.Image;
  private readonly clouds: Phaser.GameObjects.Image[] = [];
  private readonly sea: Phaser.GameObjects.Image[] = [];
  private readonly cliffs: Phaser.GameObjects.Image[] = [];
  private readonly foam: Phaser.GameObjects.Image[] = [];
  private readonly far: Phaser.GameObjects.Image;
  private readonly culler = new StaticCuller();
  private time = 0;
  private outside = 1;

  constructor(scene: Phaser.Scene, level: LevelData, world: LevelWorld) {
    this.sky = scene.add.image(0, 0, KEEP_ART.sky).setDisplaySize(GAME_MAX_WIDTH * 1.3, GAME_HEIGHT * 1.4).setScrollFactor(0).setDepth(DEPTH.sky);
    for (let i = 0; i < 3; i++) this.clouds.push(scene.add.image(0, 0, KEEP_ART.clouds).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.sky + 1).setAlpha(0.9));
    for (let i = 0; i < 3; i++) this.sea.push(scene.add.image(0, 0, KEEP_ART.sea).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.mountains - 1));
    for (let i = 0; i < 3; i++) this.cliffs.push(scene.add.image(0, 0, KEEP_ART.cliffs).setOrigin(0, 1).setScrollFactor(0).setDepth(DEPTH.mountains));
    this.far = scene.add.image(0, 0, KEEP_ART.keepFar).setOrigin(0.5, 155 / 156).setScrollFactor(0).setDepth(DEPTH.mountains + 1).setScale(1.3);
    for (let i = 0; i < 4; i++) this.foam.push(scene.add.image(0, 0, KEEP_ART.foam).setOrigin(0, 1).setDepth(DEPTH.decorBack - 2).setAlpha(0.8));

    // Back walls wherever the keep stands behind an open room.
    for (let py = 0; py < level.height; py += PANEL) {
      for (let px = 0; px < level.width; px += PANEL) {
        const w = wallAt(px, py);
        if (!w || !this.anyOpen(world, px, py)) continue;
        this.culler.add(scene.add.image(px * TILE, py * TILE, w.key, w.frame).setOrigin(0, 0).setDepth(DEPTH.decorBack - 4).setTint(0xa8a4c0));
      }
    }

    for (const d of KEEP_DECOR) {
      const o = KEEP_ORIGIN[d.key] ?? { x: 0.5, y: d.hang ? 0 : 1 };
      const img = scene.add
        .image(d.x * TILE + (d.dx ?? 0), d.y * TILE, d.key, d.frame)
        .setOrigin(o.x, o.y)
        .setDepth(d.front ? DEPTH.decor : DEPTH.decorBack)
        .setFlipX(d.flip === true);
      if (d.scale) img.setScale(d.scale);
      if (d.alpha !== undefined) img.setAlpha(d.alpha);
      this.culler.add(img);
    }
  }

  private anyOpen(world: LevelWorld, px: number, py: number): boolean {
    for (let y = py; y < py + PANEL; y++) for (let x = px; x < px + PANEL; x++) if (cellAt(world.grid, x, y) === CELL.EMPTY || cellAt(world.grid, x, y) === CELL.PLATFORM) return true;
    return false;
  }

  update(camera: Phaser.Cameras.Scene2D.Camera, dtMs: number): void {
    this.time += dtMs;
    const view = camera.worldView;
    const cx = camera.width / 2;
    const cy = camera.height / 2;
    const tileX = view.centerX / TILE;
    const out = keepOutdoorsAt(tileX, 8);
    this.outside = approach(this.outside, out ? 1 : 0, 0.05);
    const show = this.outside > 0.02;
    this.sky.setPosition(cx, cy).setVisible(show).setAlpha(this.outside);
    const horizon = cy + 24 - (view.centerY - 32 * TILE) * 0.05;
    const cloudShift = (view.x * 0.08 + this.time * 0.006) % 640;
    for (let i = 0; i < this.clouds.length; i++) this.clouds[i].setVisible(show).setPosition(i * 640 - cloudShift - 40, -10).setAlpha(0.9 * this.outside);
    // The sea and the headlands: only down the coast, before the keep's walls close round.
    const coast = tileX < 100;
    const seaShift = (view.x * 0.1) % 640;
    for (let i = 0; i < this.sea.length; i++) this.sea[i].setVisible(show && coast).setPosition(i * 640 - seaShift - 40, horizon).setAlpha(this.outside);
    const cliffShift = (view.x * 0.18) % 600;
    for (let i = 0; i < this.cliffs.length; i++) this.cliffs[i].setVisible(show && coast).setPosition(i * 600 - cliffShift - 40, horizon + 4).setAlpha(this.outside * 0.95);
    // Ravenspire across the water: ahead of the road, closer as the causeway goes on.
    const k = Math.max(0, Math.min(1, tileX / 80));
    this.far.setVisible(show && coast).setPosition(cx + 110 - view.x * 0.04 - k * 30, horizon + 6).setScale(0.85 + k * 0.35).setAlpha(this.outside);
    // Surf breaking along the causeway's foot (world space, it moves with the level).
    const swell = Math.sin(this.time * 0.0016) * 3;
    for (let i = 0; i < this.foam.length; i++) this.foam[i].setVisible(tileX < 90).setPosition(24 * TILE + i * 320, 41 * TILE + swell).setAlpha(0.55 + Math.sin(this.time * 0.002 + i) * 0.15);
    this.culler.update(view);
  }
}
