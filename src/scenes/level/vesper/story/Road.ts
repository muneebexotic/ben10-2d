import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import { CH9_BEATS } from '../../../../config/chapter9';
import { PALETTE } from '../../../../config/palette';
import type { VesperPlan } from '../../../../levels/types';
import type { Controls } from '../../../../systems/InputMap';
import type { StoryIntro } from '../../../../chapters/types';
import { EventBus } from '../../../../systems/EventBus';
import { flashCamera, shakeCamera } from '../../../../systems/Accessibility';
import { playSfx } from '../../../../systems/audio/Sfx';
import { RigActor } from '../../../../systems/hd/RigActor';
import { castRig } from '../../../preload/cartoon/cast';
import { rigTextureKey } from '../../../preload/cartoon/rig';
import { VESPER_ART } from '../../../preload/cartoon/vesper/keys';
import { VESPER_SFX } from '../../../../entities/enemies/vesper/sfx';
import type { FamilyActor } from '../../family/FamilyActor';
import type { StoryKit } from '../../story/StoryKit';
import type { VesperSystems } from '../VesperSystems';
import { CH9_AFTER, CH9_ROAD, CH9_TORN } from './lines';
import { loseGhost } from './ghost';

type Phase = 'walk' | 'talk' | 'spin' | 'tear' | 'umbra' | 'fly' | 'after' | 'done';

/**
 * The cold open (a fresh start only): rain on the coast road, steam drifting
 * in from the broken-down engine down the road, the family walking up to the
 * foot of the hill. They talk; the watch's dial spins on its own and stops
 * on the ghost alien's slot; lightning hits the watch; something tears out
 * of the watch face and unfolds to three times Ben's height: UMBRA. The slot
 * goes dark (DNA LOST). He thanks Ben for the storm and drifts away up the
 * hill to the observatory. Any skip jumps to the end with all of that done.
 */
export class Road implements StoryIntro {
  private phase: Phase = 'walk';
  private t = 0;
  private umbra: RigActor | null = null;
  private readonly steam: Phaser.GameObjects.Image[] = [];
  private ux = 0;
  private uy = 0;
  private lost = false;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: VesperPlan,
    private readonly max: FamilyActor,
    private readonly systems: VesperSystems,
  ) {
    const r = plan.road;
    const p = kit.player;
    p.teleport(r.startX * TILE, r.floor * TILE);
    p.controlsEnabled = false;
    p.scriptedMove = 1;
    kit.setHud(false);
    kit.setLetterbox(true);
    systems.stormOn = false;
    const g = kit.gwen;
    if (g) {
      g.join(false, (r.startX - 1.6) * TILE);
      g.actor.runTo((r.stopX - 1.6) * TILE, CH9_BEATS.gwenFollow * 0.75);
    }
    max.place((r.startX - 3.4) * TILE, r.floor * TILE);
    max.runTo((r.stopX - 3.4) * TILE, CH9_BEATS.gwenFollow * 0.75, () => max.face(1), 'walk');
    // Steam from the engine down the road (off to the left, out of sight), drifting in on the wind.
    for (let i = 0; i < 4; i++) this.steam.push(kit.scene.add.image(-20, r.floor * TILE - 20, VESPER_ART.steam, String(i % 2)).setDepth(DEPTH.decor).setAlpha(0));
  }

  get done(): boolean {
    return this.phase === 'done';
  }

  get cinematic(): boolean {
    return this.phase !== 'done';
  }

  get storyLock(): boolean {
    return this.phase !== 'done';
  }

  update(dtMs: number, _realDtMs: number, controls: Controls): void {
    if (this.phase === 'done') return;
    this.t += dtMs;
    const kit = this.kit;
    const p = kit.player;
    const B = CH9_BEATS.road;
    this.max.update(dtMs);
    this.updateSteam();
    if (controls.skip && this.phase !== 'talk' && this.phase !== 'umbra' && this.phase !== 'after') {
      this.finish();
      return;
    }
    switch (this.phase) {
      case 'walk':
        if (p.x >= this.plan.road.stopX * TILE || this.t > B.walkMs) {
          p.scriptedMove = 0;
          p.setVelocityX(0);
          this.phase = 'talk';
          kit.dialogue.play(CH9_ROAD, { skippable: true, onDone: () => this.toPhase('spin') });
        }
        break;
      case 'spin':
        // The dial spins on its own and stops on the ghost slot.
        if (Math.floor(this.t / 140) !== Math.floor((this.t - dtMs) / 140)) {
          EventBus.emit('omnitrix:hesitating', { alienId: 'ghostfreak', ms: 160 });
          playSfx('uiMove', 0.6, 1 + (this.t / B.spinMs) * 0.8);
        }
        kit.lighting.add(p.x + p.facing * 6, p.centerY, 20 + (this.t / B.spinMs) * 30, PALETTE.omnitrix, 1);
        if (this.t >= B.spinMs) this.bolt();
        break;
      case 'tear': {
        // He unfolds out of the watch face: tiny at first, then to his full height over Ben.
        const k = Math.min(1, this.t / B.tearMs);
        const e = 1 - (1 - k) * (1 - k);
        const u = this.umbra!;
        this.ux = p.x + 34 * e;
        this.uy = p.y - 10 * e;
        u.container.setPosition(this.ux, this.uy).setScale(Math.max(0.05, B.umbraScale * e)).setAlpha(Math.min(1, k * 3));
        kit.lighting.add(this.ux, this.uy - 60 * e, 40 + 60 * e, 0xb8a0ff, 1);
        if (k >= 0.35 && !this.lost) this.loseSlot();
        if (k >= 1) {
          this.phase = 'umbra';
          u.play('talk');
          kit.dialogue.play(CH9_TORN, { skippable: true, onDone: () => this.toPhase('fly') });
        }
        break;
      }
      case 'umbra':
        kit.lighting.add(this.ux, this.uy - 90, 120, 0xb8a0ff, 0.9);
        break;
      case 'fly': {
        // Away up the hill to the observatory.
        const u = this.umbra!;
        this.ux += (B.flySpeed * dtMs) / 1000;
        this.uy -= (B.flyRise * dtMs) / 1000;
        u.container.setPosition(this.ux, this.uy).setAlpha(Math.max(0, 1 - this.t / 2600));
        kit.lighting.add(this.ux, this.uy - 80, 90, 0xb8a0ff, Math.max(0, 1 - this.t / 2600));
        if (this.t > 2600) {
          u.container.setVisible(false);
          this.phase = 'after';
          kit.dialogue.play(CH9_AFTER, { skippable: true, onDone: () => this.finish() });
        }
        break;
      }
    }
    this.umbra?.update(dtMs);
  }

  private toPhase(phase: Phase): void {
    this.phase = phase;
    this.t = 0;
  }

  /** Lightning hits the watch: the flash, the crack, the thing tearing out of it. */
  private bolt(): void {
    const kit = this.kit;
    const p = kit.player;
    this.systems.strike(p.x);
    flashCamera(kit.scene.cameras.main, 260, 220, 255, 220);
    shakeCamera(kit.scene.cameras.main, 500, 0.012);
    kit.fx.glitch(900);
    kit.fx.burst('green', p.x + p.facing * 6, p.centerY, 24);
    kit.fx.burst('spark', p.x, p.centerY - 10, 16);
    playSfx(VESPER_SFX.thunder, 1, 0.9);
    playSfx(VESPER_SFX.tear, 1);
    kit.time.hitStop(180);
    p.storyPose = 'lookHands';
    const u = new RigActor(kit.scene, castRig('umbra'), rigTextureKey('umbra'));
    u.container.setDepth(DEPTH.boss).setPosition(p.x, p.y).setScale(0.05).setAlpha(0);
    u.play('scream', true);
    this.umbra = u;
    this.toPhase('tear');
  }

  /** The ghost slot cracks and goes dark. */
  private loseSlot(): void {
    if (this.lost) return;
    this.lost = true;
    loseGhost(this.kit, true);
  }

  private updateSteam(): void {
    const f = this.plan.road.floor * TILE;
    for (let i = 0; i < this.steam.length; i++) {
      const k = ((this.t * 0.00025 + i / this.steam.length) % 1 + 1) % 1;
      this.steam[i].setPosition(-10 + k * 120, f - 18 - k * 40).setAlpha(Math.sin(k * Math.PI) * 0.6).setScale(1 + k);
    }
  }

  private finish(): void {
    if (this.phase === 'done') return;
    this.phase = 'done';
    const kit = this.kit;
    kit.dialogue.stop(false);
    this.loseSlot();
    const p = kit.player;
    p.scriptedMove = null;
    p.storyPose = null;
    p.controlsEnabled = true;
    kit.setHud(true);
    kit.setLetterbox(false);
    this.systems.stormOn = true;
    this.umbra?.destroy();
    this.umbra = null;
    for (const s of this.steam) s.destroy();
    this.steam.length = 0;
    // Max heads up the hill to the house ahead of them (they'll find him in the parlour).
    this.max.runTo(this.plan.parlour.maxX * TILE, 90, () => this.max.hide(), 'walk');
  }

  destroy(): void {
    this.umbra?.destroy();
    for (const s of this.steam) s.destroy();
  }
}
