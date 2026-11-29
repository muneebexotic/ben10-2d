import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/constants';
import { PALETTE } from '../config/palette';
import { TEX } from '../scenes/preload/assetKeys';
import { formatTime } from '../systems/RunStats';
import { pixelText } from './text';

/** Top-right: run timer, drones destroyed and Sumo Slammers cards found. */
export class StatsCorner {
  private readonly time: Phaser.GameObjects.BitmapText;
  private readonly kills: Phaser.GameObjects.BitmapText;
  private readonly cards: Phaser.GameObjects.Image[] = [];
  private readonly droneIcon: Phaser.GameObjects.Image;
  /** A challenge running this run (SHADOW RUN), under the cards. */
  private readonly tag: Phaser.GameObjects.BitmapText;
  private tagOn = false;
  private visible = false;
  /** Frame x of the screen's right edge (moves out on wide screens). */
  private right = GAME_WIDTH;

  constructor(private readonly scene: Phaser.Scene, totalCards: number) {
    this.time = pixelText(scene, GAME_WIDTH - 8, 7, '0:00.00', { originX: 1, color: PALETTE.white });
    this.kills = pixelText(scene, GAME_WIDTH - 8, 20, '0', { originX: 1, color: PALETTE.enemyGlow });
    this.droneIcon = scene.add.image(GAME_WIDTH - 30, 24, TEX.droneIcon);
    this.tag = pixelText(scene, GAME_WIDTH - 8, 49, '', { originX: 1, color: PALETTE.white });
    this.setTotalCards(totalCards);
    this.setVisible(false);
  }

  /** Moves the corner to the screen's right edge (wide screens). */
  setRight(right: number): void {
    this.right = right;
    this.time.setX(right - 8);
    this.kills.setX(right - 8);
    this.tag.setX(right - 8);
    this.droneIcon.setX(right - 14 - this.kills.width);
    this.layoutCards();
  }

  private layoutCards(): void {
    const total = this.cards.length;
    this.cards.forEach((c, i) => c.setX(this.right - 12 - (total - 1 - i) * 10));
  }

  /** One slot per card that exists this run (secret vault cards appear once their alien is unlocked). */
  private setTotalCards(total: number): void {
    if (total === this.cards.length) return;
    for (const c of this.cards) c.destroy();
    this.cards.length = 0;
    for (let i = 0; i < total; i++) {
      this.cards.push(this.scene.add.image(0, 40, TEX.cardIcon, 0).setVisible(this.visible));
    }
    this.layoutCards();
  }

  setVisible(v: boolean): void {
    this.visible = v;
    this.time.setVisible(v);
    this.kills.setVisible(v);
    this.droneIcon.setVisible(v);
    this.tag.setVisible(v && this.tagOn);
    for (const c of this.cards) c.setVisible(v);
  }

  /** The challenge line: shown steady, cleared, or (lost) flashed red and faded out. */
  setTag(text: string | null, color: number = PALETTE.white, lost = false): void {
    this.scene.tweens.killTweensOf(this.tag);
    this.tagOn = text !== null;
    this.tag.setText(text ?? '').setTint(lost ? PALETTE.enemy : color).setAlpha(1).setScale(1);
    this.tag.setVisible(this.visible && this.tagOn);
    if (!lost || !this.tagOn) return;
    this.tag.setScale(1.6);
    this.scene.tweens.add({ targets: this.tag, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: this.tag,
      alpha: 0,
      delay: 2400,
      duration: 600,
      onComplete: () => {
        this.tagOn = false;
        this.tag.setVisible(false);
      },
    });
  }

  /** Slots past `reachable` are cards behind an alien you don't have yet: shown faded, a promise for later. */
  set(timeMs: number, kills: number, cards: number, totalCards: number, reachable = totalCards): void {
    this.setTotalCards(totalCards);
    this.time.setText(formatTime(timeMs));
    this.kills.setText(String(kills));
    this.droneIcon.setX(this.right - 14 - this.kills.width);
    for (let i = 0; i < this.cards.length; i++) this.cards[i].setFrame(i < cards ? 1 : 0).setAlpha(i < Math.max(cards, reachable) ? 1 : 0.3);
  }

  /** Gold timer while ahead of your best at the last split. */
  setPace(ahead: boolean | null): void {
    this.time.setTint(ahead ? PALETTE.gold : PALETTE.white);
  }

  cardPop(index: number): void {
    const c = this.cards[index];
    if (!c) return;
    c.setScale(3);
    this.scene.tweens.add({ targets: c, scale: 1, duration: 500, ease: 'Bounce.easeOut' });
  }
}
