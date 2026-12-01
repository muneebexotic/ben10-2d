import Phaser from 'phaser';
import { DEPTH } from '../../../../config/constants';
import { PALETTE } from '../../../../config/palette';
import { allAliens, getAlien, hasAlien } from '../../../../aliens/registry';
import { LANTERN_SFX } from '../../../../entities/enemies/lantern/sfx';
import { EventBus } from '../../../../systems/EventBus';
import { playSfx } from '../../../../systems/audio/Sfx';
import type { StoryKit } from '../../story/StoryKit';
import { rollForm, rollSpin } from './roll';

/** The hologram's spin: how many ticks, the first tick's gap and the last's (ms): it slows down, then slams. */
const TICKS = 14;
const FIRST_GAP = 34;
const LAST_GAP = 120;
const RING = 30;
const SLOTS = 7;

/**
 * The watch choosing Ben's form (THE HEART, LONGWATCH's LIGHTS OUT): a big
 * hologram of the dial spins over his head, ticking through the forms he can
 * be, slows, and slams onto the next one; then the watch turns him into it.
 * The spin is the tell: the form shows about 0.8 s before he changes.
 */
export class FormRoller {
  private readonly root: Phaser.GameObjects.Container;
  private readonly icons: Phaser.GameObjects.Image[] = [];
  private readonly ring: Phaser.GameObjects.Arc;
  private readonly glow: Phaser.GameObjects.Arc;
  private spin: string[] = [];
  private step = 0;
  private stepT = 0;
  private pick: string | null = null;
  private landT = -1;
  /** Forms rolled in a row without leaving the room (FIVE IN A ROOM counts them). */
  readonly seen = new Set<string>();

  constructor(private readonly kit: StoryKit) {
    const scene = kit.scene;
    this.glow = scene.add.circle(0, 0, RING + 14, PALETTE.omnitrix, 0.12).setBlendMode(Phaser.BlendModes.ADD);
    this.ring = scene.add.circle(0, 0, RING + 6, 0x000000, 0).setStrokeStyle(2, PALETTE.omnitrix, 0.9);
    const parts: Phaser.GameObjects.GameObject[] = [this.glow, this.ring];
    for (let i = 0; i < SLOTS; i++) {
      const img = scene.add.image(0, 0, getAlien(allAliens()[0].id).hudIcon).setTint(PALETTE.omnitrix).setBlendMode(Phaser.BlendModes.ADD);
      this.icons.push(img);
      parts.push(img);
    }
    this.root = scene.add.container(0, 0, parts).setDepth(DEPTH.worldUi - 2).setVisible(false);
  }

  /** The forms the watch can pick from: on the dial and not lost. */
  candidates(): string[] {
    const o = this.kit.omni.omnitrix;
    return allAliens()
      .map((a) => a.id)
      .filter((id) => hasAlien(id) && this.kit.hasAlien(id) && !o.isBlocked(id));
  }

  get spinning(): boolean {
    return this.pick !== null;
  }

  /** Starts a roll now (a pulse, or a spare roll picked up). */
  roll(): void {
    if (this.pick !== null) return;
    const list = this.candidates();
    const current = this.kit.player.form.id;
    const pick = rollForm(list, list.includes(current) ? current : null, Math.random);
    if (!pick) return;
    this.pick = pick;
    this.spin = rollSpin(list, pick, TICKS);
    this.step = 0;
    this.stepT = 0;
    this.landT = -1;
    this.root.setVisible(true).setAlpha(1).setScale(0.6);
    this.kit.scene.tweens.add({ targets: this.root, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.show(this.spin[0]);
  }

  private show(centre: string): void {
    const list = this.candidates();
    const at = Math.max(0, list.indexOf(centre));
    for (let i = 0; i < SLOTS; i++) {
      const off = i - Math.floor(SLOTS / 2);
      const id = list[(at + off + list.length * 4) % list.length] ?? centre;
      const a = (off / SLOTS) * Math.PI * 2 - Math.PI / 2;
      const img = this.icons[i];
      img.setTexture(getAlien(id).hudIcon).setPosition(Math.cos(a) * RING, Math.sin(a) * RING * 0.55);
      img.setAlpha(off === 0 ? 1 : 0.35).setScale(off === 0 ? 1.5 : 0.85);
    }
  }

  update(dtMs: number): void {
    if (this.pick === null) return;
    const p = this.kit.player;
    this.root.setPosition(p.x, p.y - 64);
    if (this.landT >= 0) {
      this.landT += dtMs;
      if (this.landT >= 260) this.finish();
      return;
    }
    this.stepT += dtMs;
    const gap = FIRST_GAP + (LAST_GAP - FIRST_GAP) * (this.step / TICKS) ** 2;
    if (this.stepT < gap) return;
    this.stepT = 0;
    this.step++;
    this.show(this.spin[Math.min(this.step, this.spin.length - 1)]);
    playSfx('tick', 0.6, 1 + this.step * 0.04);
    if (this.step >= this.spin.length - 1) {
      // The slam: the pick big and bright.
      this.landT = 0;
      this.icons[Math.floor(SLOTS / 2)].setTint(0xffffff);
      this.kit.scene.tweens.add({ targets: this.root, scale: { from: 1.25, to: 1 }, duration: 200, ease: 'Quad.easeOut' });
      this.kit.fx.flash(p.x, p.y - 64, PALETTE.omnitrix, 50, 200, 0.6);
      playSfx(LANTERN_SFX.slam, 0.6, 1.5);
    }
  }

  private finish(): void {
    const pick = this.pick;
    this.pick = null;
    this.icons[Math.floor(SLOTS / 2)].setTint(PALETTE.omnitrix);
    this.kit.scene.tweens.add({ targets: this.root, alpha: 0, duration: 200, onComplete: () => this.root.setVisible(false) });
    if (!pick || this.kit.player.dead) return;
    this.kit.omni.forceInto(pick);
    this.seen.add(pick);
    EventBus.emit('hud:banner', { title: getAlien(pick).name, color: PALETTE.omnitrix, durationMs: 700, style: 'slam' });
  }

  destroy(): void {
    this.root.destroy();
  }
}
