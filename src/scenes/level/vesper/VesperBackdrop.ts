import Phaser from 'phaser';
import { DEPTH, GAME_HEIGHT, GAME_MAX_WIDTH, TILE } from '../../../config/constants';
import { VESPER_DECOR } from '../../../levels/chapter9Decor';
import { VESPER_OUTDOORS } from '../../../levels/chapter9';
import type { LevelData } from '../../../levels/types';
import { cellAt } from '../../../levels/buildLevel';
import { CELL } from '../../../levels/tiles';
import { VESPER_ART, VESPER_ORIGIN } from '../../preload/cartoon/vesper/vesperArt';
import type { LevelWorld } from '../LevelWorld';
import { StaticCuller } from '../StaticCuller';
import type { Backdrop } from '../../../chapters/types';
import { approach } from '../../../systems/Pacing';
import { vesperEnv } from '../../../entities/enemies/vesper/kit';
import { VESPER_STORM } from '../../../config/vesper';

const PANEL = 4;

function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Which back wall a stretch of Mount Vesper has (indoors), by tile x and the panel's top row. */
function wallAt(x: number, y: number): { key: string; frame: number } {
  if (x >= 342) return { key: VESPER_ART.wallDome, frame: hash(x, y) < 0.12 ? 1 : 0 };
  // The observatory: brass panels, shelves built in along the bottom, a tall window or a star chart now and then up high.
  if (x >= 251) {
    if (y >= 40) return { key: VESPER_ART.wallObs, frame: 3 };
    const r = hash(x, y);
    return { key: VESPER_ART.wallObs, frame: y < 32 && r < 0.18 ? 1 : r > 0.9 ? 2 : 0 };
  }
  // The root cellar is brick (176-204, above the crack); everything under the hill is rock.
  if (x >= 176 && x < 204 && y < 36) return { key: VESPER_ART.wallCave, frame: 3 };
  if (x >= 176) return { key: VESPER_ART.wallCave, frame: hash(x, y) < 0.35 ? 2 : hash(x, y) < 0.6 ? 1 : 0 };
  // The house: wainscot along the bottom of each room, wallpaper above, a window on the storm now and then.
  if (y === 24) return { key: VESPER_ART.wallHouse, frame: 3 };
  const r = hash(x, y);
  return { key: VESPER_ART.wallHouse, frame: r < 0.22 ? 2 : x >= 150 ? 1 : 0 };
}

/**
 * Chapter 9's backdrop (HD): a storm sky over Mount Vesper, low cloud, the
 * far hills with the observatory on the summit, pines, rain, lightning that
 * cracks down and lights the clouds, mist along the road, and at the end the
 * dawn. Indoors, painted back walls (the house's wallpaper and wainscot, the
 * cellar's brick, the cave's rock, the observatory's brass and the dome's
 * ribs). The furniture is placed from `chapter9Decor.ts`.
 */
export class VesperBackdrop implements Backdrop {
  private readonly sky: Phaser.GameObjects.Image;
  private readonly dawn: Phaser.GameObjects.Image;
  private readonly clouds: Phaser.GameObjects.Image[] = [];
  private readonly hills: Phaser.GameObjects.Image[] = [];
  private readonly pines: Phaser.GameObjects.Image[] = [];
  private readonly mist: Phaser.GameObjects.Image[] = [];
  private readonly rain: Phaser.GameObjects.Image[] = [];
  private readonly far: Phaser.GameObjects.Image;
  private readonly bolt: Phaser.GameObjects.Image;
  private readonly culler = new StaticCuller();
  private time = 0;
  private boltN = 0;
  private boltLeft = 0;
  private boltX = 0;
  /** How much of the outdoors shows (0 deep indoors, 1 under the open sky). */
  private outside = 1;

  constructor(scene: Phaser.Scene, level: LevelData, world: LevelWorld) {
    this.sky = scene.add.image(0, 0, VESPER_ART.sky).setDisplaySize(GAME_MAX_WIDTH * 1.3, GAME_HEIGHT * 1.4).setScrollFactor(0).setDepth(DEPTH.sky);
    this.dawn = scene.add.image(0, 0, VESPER_ART.dawn).setDisplaySize(GAME_MAX_WIDTH * 1.3, GAME_HEIGHT * 1.4).setScrollFactor(0).setDepth(DEPTH.sky + 0.5).setAlpha(0);
    this.bolt = scene.add.image(0, 0, VESPER_ART.bolt, '0').setOrigin(0.5, 2 / 250).setScrollFactor(0).setDepth(DEPTH.sky + 1).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    // The bands wrap round as the camera moves (fixed to the screen, shifted by hand: no tiling of HD textures).
    for (let i = 0; i < 3; i++) this.clouds.push(scene.add.image(0, 0, VESPER_ART.clouds).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.sky + 2));
    for (let i = 0; i < 3; i++) this.hills.push(scene.add.image(0, 0, VESPER_ART.hills).setOrigin(0, 1).setScrollFactor(0).setDepth(DEPTH.mountains));
    this.far = scene.add.image(0, 0, VESPER_ART.obsFar).setOrigin(0.5, 0.99).setScrollFactor(0).setDepth(DEPTH.mountains + 1).setScale(1.2);
    for (let i = 0; i < 4; i++) this.pines.push(scene.add.image(0, 0, VESPER_ART.pines).setOrigin(0, 1).setScrollFactor(0).setDepth(DEPTH.pinesFar));
    for (let i = 0; i < 4; i++) this.mist.push(scene.add.image(0, 0, VESPER_ART.mist).setOrigin(0, 0.5).setScrollFactor(0).setDepth(DEPTH.fog));
    // Rain over everything outdoors (a 4x3 grid of sheets in screen space, falling and sliding).
    for (let i = 0; i < 12; i++) this.rain.push(scene.add.image(0, 0, VESPER_ART.rain).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH.fog + 1).setBlendMode(Phaser.BlendModes.ADD));

    // Back walls wherever an indoor room is open behind them.
    for (let py = 0; py < level.height; py += PANEL) {
      for (let px = 0; px < level.width; px += PANEL) {
        if (VESPER_OUTDOORS.some((o) => px + PANEL > o.from && px < o.to)) continue;
        if (!this.anyOpen(world, px, py)) continue;
        const w = wallAt(px, py);
        this.culler.add(scene.add.image(px * TILE, py * TILE, w.key, w.frame).setOrigin(0, 0).setDepth(DEPTH.decorBack - 4).setTint(0xa0a0c0));
      }
    }

    for (const d of VESPER_DECOR) {
      const o = VESPER_ORIGIN[d.key] ?? { x: 0.5, y: d.hang ? 0 : 1 };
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
    // The dome's slit shows the sky too (the storm, then the dawn), so the sky stays up there.
    const out = VESPER_OUTDOORS.some((o) => tileX > o.from - 8 && tileX < o.to + 8);
    const dome = tileX > 342;
    this.outside = approach(this.outside, out ? 1 : 0, 0.05);
    const sky = Math.max(this.outside, dome ? 1 : 0);
    const flash = vesperEnv.flash;
    this.sky.setPosition(cx, cy).setVisible(sky > 0.02).setTint(flash > 0 ? Phaser.Display.Color.GetColor(200 + 55 * flash, 200 + 55 * flash, 255) : 0xffffff);
    this.dawn.setPosition(cx, cy).setVisible(vesperEnv.dawn > 0.01).setAlpha(vesperEnv.dawn);
    // Bolts: a new one comes down where the storm put it, for a few frames.
    if (vesperEnv.bolt.n !== this.boltN) {
      this.boltN = vesperEnv.bolt.n;
      this.boltLeft = VESPER_STORM.boltShowMs;
      this.boltX = vesperEnv.bolt.x;
      this.bolt.setFrame(String(this.boltN % 3)).setFlipX(this.boltN % 2 === 1);
    }
    if (this.boltLeft > 0) {
      this.boltLeft -= dtMs;
      // A screen-fixed image is zoomed about the screen's middle: place it where the world x shows, from the top edge.
      const sx = this.boltX - view.x + cx - cx / camera.zoom;
      this.bolt.setVisible(sky > 0.1).setPosition(sx, cy - cy / camera.zoom - 6).setScale(1.2, (camera.height * 0.7) / 240 / camera.zoom).setAlpha(Math.min(1, this.boltLeft / 60) * sky);
    } else this.bolt.setVisible(false);
    const show = this.outside > 0.02;
    const horizon = cy + 30 - (view.centerY - 34 * TILE) * 0.05;
    const cloudShift = (view.x * 0.12 + this.time * 0.008) % 640;
    for (let i = 0; i < this.clouds.length; i++) {
      this.clouds[i].setVisible(sky > 0.02).setPosition(i * 640 - cloudShift - 40, -10).setAlpha(sky).setTint(flash > 0 ? 0xc8d0ff : 0xffffff);
    }
    const hillShift = (view.x * 0.22) % 600;
    for (let i = 0; i < this.hills.length; i++) this.hills[i].setVisible(show).setPosition(i * 600 - hillShift - 40, horizon + 40).setAlpha(this.outside);
    // The observatory up on its summit, a little ahead of the road (it slides past as the family climbs toward it).
    this.far.setVisible(show).setPosition(cx + 180 - view.x * 0.05, horizon - 18).setAlpha(this.outside);
    const pineShift = (view.x * 0.45) % 400;
    for (let i = 0; i < this.pines.length; i++) this.pines[i].setVisible(show).setPosition(i * 400 - pineShift - 40, horizon + 100).setAlpha(this.outside);
    const mistShift = (view.x * 0.6 + this.time * 0.01) % 320;
    for (let i = 0; i < this.mist.length; i++) this.mist[i].setVisible(show).setPosition(i * 320 - mistShift - 40, horizon + 96).setAlpha(0.8 * this.outside);
    // Rain: the sheets fall and slide with the wind, in screen space; it eases off at dawn.
    const rainAlpha = this.outside * (1 - vesperEnv.dawn) * VESPER_STORM.rainAlpha;
    const fall = (this.time * VESPER_STORM.rainFall) % 180;
    const slide = (this.time * VESPER_STORM.rainSlide + view.x * 0.2) % 320;
    for (let i = 0; i < this.rain.length; i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      this.rain[i].setVisible(rainAlpha > 0.02).setPosition(col * 320 - slide, row * 180 + fall - 180).setAlpha(rainAlpha).setScale(1);
    }
    this.culler.update(view);
  }
}
