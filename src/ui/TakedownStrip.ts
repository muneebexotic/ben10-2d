import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants';
import { PALETTE } from '../config/palette';
import { playSfx } from '../systems/audio/Sfx';
import { inputMode } from '../systems/InputMode';
import { replayPicture, type TakedownReplay } from '../systems/TakedownCam';
import { pixelText } from './text';
import { COVER_W, COVER_X } from './view';

/** Each panel's caption, tilt and how long it holds in the playback. */
const PANELS = [
  { caption: 'WHACK!', tilt: -0.035 },
  { caption: 'TAKEDOWN!', tilt: 0.025 },
  { caption: 'Z Z Z', tilt: -0.02 },
] as const;
/** With a SNEAK frame first, the captions tell it as a story. */
const SNEAK_CAPTIONS = ['SNEAK...', 'WHACK!', 'Z Z Z'] as const;
const DIM = 0x8088a0;
const PANEL_W = 184;
const GAP = 14;
const STRIP_Y = 150;

/**
 * The pause menu's TAKEDOWN CAM: the last takedown as a three-panel comic
 * strip (the panels slam in one by one, then the one in play lights up in
 * turn), stamped with its number. SAVE PICTURE shares the strip as a PNG
 * where the device can, otherwise downloads it. ESC or BACK closes it.
 */
export class TakedownStrip {
  private readonly root: Phaser.GameObjects.Container;
  private readonly panels: Phaser.GameObjects.Container[] = [];
  private readonly buttons: Phaser.GameObjects.BitmapText[] = [];
  private readonly status: Phaser.GameObjects.BitmapText;
  private focus = 1;
  private lit = 0;
  private timer: Phaser.Time.TimerEvent | null = null;
  /** Keys count only after this: the press that opened the strip reaches its listener too. */
  private armedAt = 0;
  private readonly onKey = (e: KeyboardEvent) => this.key(e);

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly replay: TakedownReplay,
    private readonly place: string,
    private readonly onClose: () => void,
  ) {
    const items: Phaser.GameObjects.GameObject[] = [];
    // Swallows taps meant for the menu underneath.
    const blocker = scene.add.rectangle(COVER_X, 0, COVER_W, GAME_HEIGHT, 0x05070f, 1).setOrigin(0, 0).setInteractive();
    items.push(blocker);
    items.push(pixelText(scene, GAME_WIDTH / 2, 40, 'TAKEDOWN CAM', { scale: 3, originX: 0.5, originY: 0.5, color: 0x9aff6a }));
    items.push(pixelText(scene, GAME_WIDTH / 2, 62, `${place}  -  TAKEDOWN #${replay.count}`, { originX: 0.5, originY: 0.5, color: PALETTE.cream }));

    const panelH = Math.round((PANEL_W * replay.frameH) / replay.frameW);
    const total = PANEL_W * replay.frames + GAP * (replay.frames - 1);
    for (let i = 0; i < replay.frames; i++) {
      const p = PANELS[i] ?? PANELS[PANELS.length - 1];
      const caption = replay.sneak ? (SNEAK_CAPTIONS[i] ?? p.caption) : p.caption;
      const x = GAME_WIDTH / 2 - total / 2 + PANEL_W / 2 + i * (PANEL_W + GAP);
      const frame = scene.add.rectangle(0, 0, PANEL_W + 6, panelH + 6, 0xf2f2f2);
      const shot = scene.add.image(0, 0, replay.key, replay.order[i]).setDisplaySize(PANEL_W, panelH);
      const tag = scene.add.rectangle(-PANEL_W / 2 + 4, -panelH / 2 + 4, 0, 14, 0x10121c, 0.9).setOrigin(0, 0);
      const cap = pixelText(scene, -PANEL_W / 2 + 9, -panelH / 2 + 11, caption, { originY: 0.5, color: caption === 'WHACK!' || caption === 'TAKEDOWN!' ? 0x9aff6a : PALETTE.white });
      tag.setSize(cap.width + 10, 14);
      const c = scene.add.container(x, STRIP_Y, [frame, shot, tag, cap]).setRotation(p.tilt).setAlpha(0).setScale(1.25);
      this.panels.push(c);
      items.push(c);
      scene.tweens.add({ targets: c, alpha: 1, scale: 1, duration: 200, delay: 120 + i * 190, ease: 'Back.easeOut', onStart: () => playSfx('tick', 1, 0.9 + i * 0.12) });
    }
    // The stamp across the last panel.
    const stamp = pixelText(scene, GAME_WIDTH / 2 + total / 2 - 30, STRIP_Y + panelH / 2 + 4, `#${replay.count}`, { scale: 3, originX: 0.5, originY: 0.5, color: 0x9aff6a });
    stamp.setRotation(-0.18).setAlpha(0).setScale(2.4);
    scene.tweens.add({ targets: stamp, alpha: 1, scale: 1, duration: 220, delay: 120 + replay.frames * 190 + 80, ease: 'Back.easeOut' });
    items.push(stamp);

    const by = 256;
    ['SAVE PICTURE', 'BACK'].forEach((label, i) => {
      const x = GAME_WIDTH / 2 + (i === 0 ? -70 : 70);
      const t = pixelText(scene, x, by, label, { scale: 2, originX: 0.5, originY: 0.5, color: PALETTE.uiDim });
      const zone = scene.add.zone(x, by, 150, 30).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        this.setFocus(i);
        this.activate();
      });
      this.buttons.push(t);
      items.push(t, zone);
    });
    this.status = pixelText(scene, GAME_WIDTH / 2, 282, '', { originX: 0.5, originY: 0.5, color: PALETTE.gold });
    items.push(this.status);
    if (inputMode.current !== 'touch') items.push(pixelText(scene, GAME_WIDTH / 2, 300, '[LEFT]/[RIGHT] PICK   [ENTER] OK   [ESC] BACK', { originX: 0.5, originY: 0.5, color: PALETTE.uiDim }));
    this.root = scene.add.container(0, 0, items).setDepth(100);
    this.setFocus(1);
    // The playback: each panel lights in turn, the others dim.
    this.timer = scene.time.addEvent({ delay: 700, startAt: 0, loop: true, callback: () => this.step() });
    this.armedAt = scene.time.now + 150;
    scene.input.keyboard?.on('keydown', this.onKey);
    playSfx('uiSelect');
  }

  /** The playback: the panel in play lit (and a touch bigger), the others dimmed. */
  private step(): void {
    this.lit = (this.lit + 1) % this.panels.length;
    this.panels.forEach((p, i) => {
      const on = i === this.lit;
      const [frame, shot] = p.list as [Phaser.GameObjects.Rectangle, Phaser.GameObjects.Image];
      frame.setFillStyle(on ? 0xf2f2f2 : DIM);
      shot.setTint(on ? 0xffffff : DIM);
      if (p.alpha === 1) p.setScale(on ? 1.04 : 1);
    });
  }

  private key(e: KeyboardEvent): void {
    if (e.repeat || this.scene.time.now < this.armedAt) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') this.setFocus(0);
    else if (e.key === 'ArrowRight' || e.key === 'd') this.setFocus(1);
    else if (e.key === 'Enter' || e.key === ' ') this.activate();
  }

  private setFocus(i: number): void {
    if (i !== this.focus) playSfx('uiMove');
    this.focus = i;
    this.buttons.forEach((b, j) => b.setTint(j === i ? PALETTE.white : PALETTE.uiDim));
  }

  private activate(): void {
    if (this.focus === 1) return this.close();
    playSfx('uiSelect');
    this.status.setText('...');
    void replayPicture(this.scene.textures, this.replay, `BEN 10: OMNITRIX SUMMER  -  ${this.place}  -  TAKEDOWN #${this.replay.count}`).then((blob) => this.deliver(blob));
  }

  /** The phone's share sheet with the picture where it can take one, otherwise a download. */
  private deliver(blob: Blob | null): void {
    if (!this.root.active) return;
    if (!blob) {
      this.status.setText('COULD NOT MAKE THE PICTURE');
      return;
    }
    const name = `takedown-${this.replay.count}.png`;
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean; share?: (d: { files: File[]; title?: string }) => Promise<void> };
    try {
      const file = new File([blob], name, { type: 'image/png' });
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        nav.share({ files: [file], title: 'Takedown!' }).then(
          () => this.root.active && this.status.setText('SHARED!'),
          () => this.root.active && this.status.setText(''),
        );
        return;
      }
    } catch {
      // No File constructor or no sharing: download instead.
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    this.status.setText('SAVED!');
  }

  get open(): boolean {
    return this.root.active;
  }

  close(): void {
    if (!this.root.active) return;
    playSfx('uiBack');
    this.scene.input.keyboard?.off('keydown', this.onKey);
    this.timer?.remove();
    this.timer = null;
    for (const p of this.panels) this.scene.tweens.killTweensOf(p);
    this.root.destroy();
    this.onClose();
  }
}
