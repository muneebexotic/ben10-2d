import type Phaser from 'phaser';
import { DEPTH, TILE } from '../../config/constants';

/**
 * An iron ring Bramble's vine catches (Chapter 10 on, and in older chapters once
 * he's on the dial): a ring on a bracket, a chain link, or a crook of branch.
 * Drawn as vectors so it looks the same in the pixel chapters and the HD ones.
 * In reach of Bramble it glints, so the player knows the vine will catch it.
 */
type Look = 'ring' | 'chain' | 'branch';

/** The baked texture: its size (world px) and where the ring's centre sits in it; drawn at RES x for the HD zoom. */
const BOX = { w: 24, h: 40, cx: 12, cy: 32 };
const RES = 4;

/**
 * The look's texture, painted once per game (a Graphics object is re-tessellated every frame it's drawn, even
 * unchanged, so the rings are baked to images: a dozen of them in Chapter 10 were the chapter's biggest allocator).
 */
function ringTexture(scene: Phaser.Scene, look: Look): string {
  const key = `grapple-${look}`;
  if (scene.textures.exists(key)) return key;
  const g = scene.make.graphics({}, false);
  const s = RES;
  const x = BOX.cx * s;
  const y = BOX.cy * s;
  if (look === 'branch') {
    // A crooked bough with a knot the vine wraps round.
    g.lineStyle(4 * s, 0x1a1422, 1).lineBetween(x - 9 * s, y - 3 * s, x + 9 * s, y + 2 * s);
    g.lineStyle(2.4 * s, 0x7a5236, 1).lineBetween(x - 9 * s, y - 3 * s, x + 9 * s, y + 2 * s);
    g.fillStyle(0x1a1422, 1).fillCircle(x, y, 3.4 * s);
    g.fillStyle(0x9a6a44, 1).fillCircle(x, y, 2.4 * s);
    g.fillStyle(0x5a8a3a, 1).fillCircle(x + 7 * s, y - 1 * s, 1.8 * s).fillCircle(x - 6 * s, y - 4 * s, 1.6 * s);
  } else {
    // The bracket (or a chain up into the dark), then the iron ring.
    if (look === 'chain') {
      for (let k = 1; k <= 4; k++) {
        g.lineStyle(1.6 * s, 0x1a1422, 1).strokeEllipse(x, y - (6 + k * 5) * s, 3 * s, 5 * s);
        g.lineStyle(0.8 * s, 0x8a8ea0, 1).strokeEllipse(x, y - (6 + k * 5) * s, 3 * s, 5 * s);
      }
    } else {
      g.fillStyle(0x1a1422, 1).fillRect(x - 2.5 * s, y - 10 * s, 5 * s, 6 * s);
      g.fillStyle(0x5a5e70, 1).fillRect(x - 1.5 * s, y - 9 * s, 3 * s, 4 * s);
    }
    g.lineStyle(3.4 * s, 0x1a1422, 1).strokeCircle(x, y, 4.6 * s);
    g.lineStyle(1.8 * s, 0x8a8ea0, 1).strokeCircle(x, y, 4.6 * s);
    g.lineStyle(0.8 * s, 0xd8dcea, 0.9).beginPath().arc(x, y, 4.6 * s, Math.PI * 1.1, Math.PI * 1.5).strokePath();
  }
  g.generateTexture(key, BOX.w * s, BOX.h * s);
  g.destroy();
  return key;
}

export class GrappleRing {
  readonly x: number;
  readonly y: number;
  private readonly art: Phaser.GameObjects.Image;
  private readonly glint: Phaser.GameObjects.Graphics;
  private t = Math.random() * 1000;

  constructor(
    scene: Phaser.Scene,
    readonly id: string,
    tx: number,
    ty: number,
    look: Look = 'ring',
  ) {
    this.x = tx * TILE + TILE / 2;
    this.y = ty * TILE + TILE / 2;
    this.art = scene.add
      .image(this.x, this.y, ringTexture(scene, look))
      .setOrigin(BOX.cx / BOX.w, BOX.cy / BOX.h)
      .setScale(1 / RES)
      .setDepth(DEPTH.terrain + 1);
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
