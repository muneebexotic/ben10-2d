import Phaser from 'phaser';
import { DEPTH, FX, TILE } from '../../../../config/constants';
import { CH10_BEATS } from '../../../../config/chapter10';
import type { KeepPlan } from '../../../../levels/types';
import type { Controls } from '../../../../systems/InputMap';
import { EventBus } from '../../../../systems/EventBus';
import { playSfx } from '../../../../systems/audio/Sfx';
import { KEEP_SFX } from '../../../../entities/enemies/keep/sfx';
import { KEEP_ART } from '../../../preload/cartoon/keep/keepArt';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { KeepSystems } from '../KeepSystems';
import { CH10_GLASS } from './lines';

type Stage = 'wait' | 'grab' | 'done';

/**
 * The vault in the wreck: the Starglass floats over its pedestal. Taking it
 * seals the vault behind Ben, every bell in the keep rings, IRONCROWN's voice
 * fills the castle, the hull's far wall blows open and the knights pour in
 * through the breach: the castle is awake (stealth in, loud out). NOT EVEN A
 * WHISPER if no alarm rang on the way here. A run resumed past it starts with
 * all of that done.
 */
export class Vault implements SetPiece {
  private stage: Stage = 'wait';
  private t = 0;
  private bells = 0;
  private readonly glass: Phaser.GameObjects.Image;
  private readonly gx: number;
  private readonly gy: number;
  private readonly seal: Phaser.GameObjects.Image;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: KeepPlan,
    private readonly systems: KeepSystems,
    resumeX: number,
  ) {
    const v = plan.vault;
    const scene = kit.scene;
    this.gx = v.glassX * TILE + TILE / 2;
    const floor = v.floor * TILE;
    scene.add.image(this.gx, floor, KEEP_ART.pedestal).setOrigin(0.5, 31 / 32).setDepth(DEPTH.props);
    this.gy = floor - 46;
    this.glass = scene.add.image(this.gx, this.gy, KEEP_ART.starglass).setDepth(DEPTH.props + 1);
    this.seal = scene.add.image(v.seal.x * TILE, v.seal.y * TILE, KEEP_ART.portcullis).setOrigin(0, 0).setDisplaySize(TILE, v.seal.h * TILE).setDepth(DEPTH.terrain + 1).setVisible(false);
    if (resumeX > v.glassX) {
      // Past it: the Starglass is Ben's, the vault sealed, the breach open, the castle awake.
      this.glass.setVisible(false);
      this.sealVault(true);
      kit.collapse(v.breach);
      systems.wakeCastle();
      this.stage = 'done';
    }
  }

  get cinematic(): boolean {
    return false;
  }

  get storyLock(): boolean {
    return this.stage === 'grab';
  }

  update(dtMs: number, _realDtMs: number, _controls: Controls): void {
    const kit = this.kit;
    this.t += dtMs;
    if (this.stage === 'wait') {
      // It hums over its pedestal.
      this.glass.setY(this.gy + Math.sin(this.t * 0.003) * 2).setRotation(Math.sin(this.t * 0.002) * 0.1);
      kit.lighting.add(this.gx, this.gy, 36 + Math.sin(this.t * 0.006) * 4, 0xb8fff4, 1);
      const p = kit.player;
      if (!p.dead && Math.abs(p.x - this.gx) < 14 && Math.abs(p.centerY - this.gy) < 34) this.grab();
      return;
    }
    if (this.stage !== 'grab') return;
    // The bells, one after another.
    if (this.bells < CH10_BEATS.vault.bells && this.t >= this.bells * CH10_BEATS.vault.bellGapMs) {
      this.bells++;
      playSfx(KEEP_SFX.bell, 1, 1 - this.bells * 0.08);
      kit.fx.shake(FX.shakeLight, 200);
    }
  }

  private grab(): void {
    const kit = this.kit;
    const p = kit.player;
    this.stage = 'grab';
    this.t = 0;
    // Into Ben's hands with a flash.
    kit.scene.tweens.add({ targets: this.glass, x: p.x, y: p.centerY, scale: 0.4, alpha: 0, duration: 380, ease: 'Quad.easeIn' });
    kit.fx.burst('crystal', this.gx, this.gy, 16);
    kit.fx.ring(this.gx, this.gy, 0xb8fff4, 50, 500);
    playSfx(KEEP_SFX.glass, 1);
    kit.fx.popText(p.x, p.y - 44, 'THE STARGLASS!', 0xb8fff4);
    if (this.systems.quiet && kit.runStats().fullRun) kit.achievement('whisper');
    const shadow = this.systems.finishShadow();
    // The vault's own lights go dead (no more sneaking): the bells, the seal behind him, then the breach ahead.
    // Ben keeps control: IRONCROWN's voice fills the castle while he runs.
    this.systems.wakeCastle();
    kit.scene.time.delayedCall(CH10_BEATS.vault.sealMs, () => this.sealVault(false));
    kit.scene.time.delayedCall(CH10_BEATS.vault.breachMs, () => this.loud());
    kit.dialogue.play(CH10_GLASS, { skippable: true, onDone: shadow ? () => this.systems.shadowBanner() : undefined });
  }

  private sealVault(instant: boolean): void {
    const s = this.plan.vault.seal;
    this.kit.world.fillCells({ x: s.x, y: s.y, w: 1, h: s.h }, false);
    this.seal.setVisible(true);
    if (instant) return;
    this.seal.setY((s.y - s.h) * TILE);
    this.kit.scene.tweens.add({ targets: this.seal, y: s.y * TILE, duration: 280, ease: 'Bounce.easeOut' });
    playSfx(KEEP_SFX.gate, 1);
  }

  /** The breach: the hull's far wall blows in and the castle comes for him. */
  private loud(): void {
    if (this.stage !== 'grab') return;
    const kit = this.kit;
    const b = this.plan.vault.breach;
    kit.collapse(b);
    const bx = b.x * TILE + TILE;
    const by = (b.y + b.h / 2) * TILE;
    kit.fx.burst('debris', bx, by, 24);
    kit.fx.burst('spark', bx, by, 14);
    kit.fx.shake(FX.shakeHeavy, 500);
    playSfx(KEEP_SFX.boom, 1);
    this.systems.wakeCastle();
    EventBus.emit('hud:banner', { title: 'THE CASTLE IS AWAKE', color: 0xff4a4a, durationMs: 1600, style: 'slam' });
    const floor = this.plan.vault.floor * TILE;
    for (const [kind, dx] of [['squire', 40], ['squire', 70], ['sentinel', 100]] as const) {
      this.kit.spawnDrone(kind, bx + dx, floor - 16, { roam: true, delayMs: 1600, brain: { facing: -1 } });
    }
    kit.playMusic('subway');
    this.stage = 'done';
  }

  destroy(): void {
    this.glass.destroy();
  }
}
