import Phaser from 'phaser';
import type { Cliffhanger } from '../../chapters/types';
import { VESPER_END as V } from '../../config/actEnd';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/constants';
import { PALETTE } from '../../config/palette';
import { playSfx } from '../../systems/audio/Sfx';
import { pixelText } from '../../ui/text';
import { COVER_W, COVER_X } from '../../ui/view';
import { TEX } from '../preload/assetKeys';

type Part = 'dawn' | 'black' | 'watch' | 'done';

/** Each speaker's caption colour (light enough to read on the dawn). */
const WHO: Record<string, number> = { GWEN: PALETTE.gwen, BEN: PALETTE.omnitrix, MAX: 0xff9a8a };
const HORIZON = 250;

/** "71:59:59" for a count of seconds. */
export function countdownText(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/**
 * Act 3's last scene (Chapter 9), drawn in the menus' pixel style: Mount
 * Vesper at sunrise, the observatory's dome open on the summit, the storm
 * rolling off over the sea while the family's voices say it's over. Then the
 * beeping: black, a red glow, the watch's hourglass filling the screen, a
 * countdown from 72 hours, and SELF-DESTRUCT SEQUENCE: ARMED. The title smash
 * after it is Act 4's: THE OMNITRIX. The ACT COMPLETE screen after it has the
 * sun climbing over the hills.
 */
export class VesperCliffhanger implements Cliffhanger {
  readonly title = { text: 'THE OMNITRIX', color: PALETTE.enemy };
  readonly stage: Phaser.GameObjects.Container;
  private part: Part = 'dawn';
  private t = 0;
  private said = -1;
  private readonly caption: Phaser.GameObjects.BitmapText;
  private readonly sun: Phaser.GameObjects.Arc;
  private readonly clouds: Phaser.GameObjects.Graphics;
  private watch: Phaser.GameObjects.Container | null = null;
  private glass: Phaser.GameObjects.Image | null = null;
  private count: Phaser.GameObjects.BitmapText | null = null;
  private armed: Phaser.GameObjects.BitmapText | null = null;
  private lastBeep = -1;
  private typed = 0;

  constructor(private readonly scene: Phaser.Scene) {
    const items: Phaser.GameObjects.GameObject[] = [];
    const sky = this.dawnBackdrop(items, 0);
    this.sun = sky.sun;
    this.clouds = sky.clouds;
    this.caption = pixelText(scene, GAME_WIDTH / 2, 334, '', { originX: 0.5, originY: 0.5, color: PALETTE.cream, maxWidth: 560, align: 'center' });
    items.push(this.caption);
    this.stage = scene.add.container(0, 0, items);
  }

  /**
   * The dawn over Mount Vesper: a sky turning from violet to gold, the sun's edge, the storm's last clouds drifting
   * off, the hills, the observatory with its dome open on the summit, the coast road below. Returns the moving parts.
   */
  private dawnBackdrop(items: Phaser.GameObjects.GameObject[], sunUp: number): { sun: Phaser.GameObjects.Arc; clouds: Phaser.GameObjects.Graphics } {
    const scene = this.scene;
    const g = scene.add.graphics();
    const bands = [0x2a2a5a, 0x4a3a72, 0x7a4a7a, 0xb85a6a, 0xf08a5a, 0xffc07a];
    const bandH = HORIZON / bands.length;
    bands.forEach((c, i) => g.fillStyle(c, 1).fillRect(COVER_X, i * bandH, COVER_W, bandH + 1));
    items.push(g);
    const glow = scene.add.image(GAME_WIDTH * 0.62, HORIZON, TEX.light).setScale(4, 2).setTint(0xffd890).setAlpha(0.6).setBlendMode(Phaser.BlendModes.ADD);
    items.push(glow);
    const sun = scene.add.circle(GAME_WIDTH * 0.62, HORIZON + 20 - sunUp, 26, 0xffe8a0, 1);
    items.push(sun);
    // The storm's last clouds, drifting away.
    const clouds = scene.add.graphics();
    clouds.fillStyle(0x3a2a4a, 0.85);
    for (let i = 0; i < 7; i++) clouds.fillEllipse(COVER_X + 40 + i * 110, 60 + (i % 3) * 22, 150, 26);
    clouds.fillStyle(0xffa08a, 0.35);
    for (let i = 0; i < 7; i++) clouds.fillEllipse(COVER_X + 30 + i * 110, 70 + (i % 3) * 22, 120, 8);
    items.push(clouds);
    // The hills, the summit and the observatory, its dome's slit wide open.
    const h = scene.add.graphics();
    h.fillStyle(0x3a2e4e, 1);
    h.fillPoints(
      [
        { x: COVER_X, y: HORIZON + 10 },
        { x: COVER_X + 120, y: HORIZON - 30 },
        { x: 250, y: HORIZON - 70 },
        { x: 330, y: HORIZON - 84 },
        { x: 420, y: HORIZON - 50 },
        { x: COVER_X + COVER_W, y: HORIZON + 4 },
        { x: COVER_X + COVER_W, y: GAME_HEIGHT },
        { x: COVER_X, y: GAME_HEIGHT },
      ].map((v) => new Phaser.Math.Vector2(v.x, v.y)),
      true,
    );
    h.fillStyle(0x2a2238, 1).fillRect(300, HORIZON - 118, 36, 36);
    h.fillStyle(0x34304a, 1).fillCircle(318, HORIZON - 118, 22);
    h.fillStyle(0xffe0a0, 1).fillRect(315, HORIZON - 140, 6, 22);
    h.fillStyle(0xffe0a0, 0.8).fillRect(286, HORIZON - 104, 6, 6);
    // The coast road winding round the foot of the hill, and the sea.
    h.fillStyle(0x1e1a2a, 1).fillRect(COVER_X, HORIZON + 40, COVER_W, GAME_HEIGHT - HORIZON - 40);
    h.fillStyle(0x4a4a5e, 1).fillRect(COVER_X, HORIZON + 46, COVER_W, 6);
    h.fillStyle(0xffd890, 0.5);
    for (let x = COVER_X + 10; x < COVER_X + COVER_W; x += 28) h.fillRect(x, HORIZON + 48, 12, 1);
    items.push(h);
    // Pines in the foreground.
    const p = scene.add.graphics();
    p.fillStyle(0x161220, 1);
    for (let i = 0; i < 16; i++) {
      const x = COVER_X + i * 52 + (i % 3) * 9;
      const top = HORIZON + 10 - (i % 4) * 14;
      p.fillTriangle(x, top, x - 16, HORIZON + 64, x + 16, HORIZON + 64);
    }
    items.push(p);
    return { sun, clouds };
  }

  update(dtMs: number): boolean {
    this.t += dtMs;
    switch (this.part) {
      case 'dawn':
        this.updateDawn(dtMs);
        return false;
      case 'black':
        if (this.t >= V.blackMs) this.toWatch();
        return false;
      case 'watch':
        this.updateWatch();
        return false;
      default:
        return true;
    }
  }

  skip(): boolean {
    if (this.part === 'dawn') {
      this.toBlack();
      return false;
    }
    if (this.part === 'black') {
      this.toWatch();
      return false;
    }
    this.part = 'done';
    return true;
  }

  private updateDawn(dtMs: number): void {
    // The sun climbs, the clouds drift off.
    this.sun.y -= dtMs * 0.004;
    this.clouds.x += dtMs * 0.01;
    const next = V.lines[this.said + 1];
    if (next && this.t >= next.at) {
      this.said++;
      this.caption.setText(next.who ? `${next.who}: ${next.text}` : next.text).setTint(next.who ? WHO[next.who] : PALETTE.cream).setAlpha(0);
      this.scene.tweens.add({ targets: this.caption, alpha: 1, duration: 200 });
      // The first beep under Ben's last line.
      if (this.said === V.lines.length - 1) playSfx('beep', 0.7, 1.4);
    }
    if (this.t >= V.dawnMs) this.toBlack();
  }

  private toBlack(): void {
    this.part = 'black';
    this.t = 0;
    for (const o of this.stage.list) (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(false);
    this.stage.add(this.scene.add.rectangle(COVER_X, 0, COVER_W, GAME_HEIGHT, 0x000000).setOrigin(0, 0));
  }

  /** The watch face: the hourglass glowing red, growing to fill the screen, the count under it. */
  private toWatch(): void {
    const scene = this.scene;
    this.part = 'watch';
    this.t = 0;
    const glow = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, TEX.light).setScale(3).setTint(PALETTE.enemy).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
    const ring = scene.add.circle(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 70).setStrokeStyle(6, 0x5a0a14, 1).setFillStyle(0x12060a, 1);
    this.glass = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, TEX.hourglass).setTint(PALETTE.enemy).setScale(0.6);
    this.count = pixelText(scene, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 78, countdownText(V.countFrom), { scale: 3, originX: 0.5, originY: 0.5, color: PALETTE.enemy });
    this.armed = pixelText(scene, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 118, '', { originX: 0.5, originY: 0.5, color: PALETTE.cream });
    this.watch = scene.add.container(0, 0, [glow, ring, this.glass, this.count, this.armed]).setScale(0.6).setAlpha(0);
    this.stage.add(this.watch);
    scene.tweens.add({ targets: this.watch, scale: 1, alpha: 1, duration: V.growMs, ease: 'Sine.Out' });
    scene.tweens.add({ targets: glow, alpha: 0.6, yoyo: true, repeat: -1, duration: V.beepEveryMs / 2 });
  }

  private updateWatch(): void {
    const tick = Math.floor(this.t / V.beepEveryMs);
    if (tick !== this.lastBeep) {
      this.lastBeep = tick;
      playSfx('beep', 0.8, 1.3);
      this.count?.setText(countdownText(V.countFrom - tick - 1));
      if (this.glass) {
        this.glass.setScale(0.72);
        this.scene.tweens.add({ targets: this.glass, scale: 0.6, duration: 260 });
      }
    }
    if (this.t >= V.armedAt && this.armed) {
      const text = 'SELF-DESTRUCT SEQUENCE: ARMED';
      const n = Math.min(text.length, Math.floor((this.t - V.armedAt) / V.typeMs));
      if (n !== this.typed) {
        this.typed = n;
        this.armed.setText(text.slice(0, n));
      }
    }
    if (this.t >= V.watchMs) this.part = 'done';
  }

  /** ACT 3 COMPLETE's backdrop: the sun climbing over the hills, motes of light drifting up. */
  finale(): (dtMs: number) => void {
    const scene = this.scene;
    const items: Phaser.GameObjects.GameObject[] = [];
    const { sun, clouds } = this.dawnBackdrop(items, 40);
    scene.add.container(0, 0, items);
    const motes = Array.from({ length: 24 }, () => scene.add.image(0, 0, TEX.px).setScale(2).setTint(0xffe8a0).setBlendMode(Phaser.BlendModes.ADD).setVisible(false).setDepth(1));
    let next = 200;
    return (dtMs: number) => {
      sun.y = Math.max(HORIZON - 70, sun.y - dtMs * 0.003);
      clouds.x += dtMs * 0.006;
      next -= dtMs;
      if (next <= 0) {
        next = V.moteEveryMs[0] + Math.random() * (V.moteEveryMs[1] - V.moteEveryMs[0]);
        const m = motes.find((x) => !x.visible);
        if (m) m.setPosition(COVER_X + Math.random() * COVER_W, GAME_HEIGHT - 20).setAlpha(0.9).setVisible(true);
      }
      for (const m of motes) {
        if (!m.visible) continue;
        m.y -= dtMs * 0.03;
        m.x += Math.sin(m.y * 0.05) * 0.2;
        m.alpha -= dtMs * 0.00035;
        if (m.alpha <= 0 || m.y < 0) m.setVisible(false);
      }
    };
  }
}
