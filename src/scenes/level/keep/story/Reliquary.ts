import Phaser from 'phaser';
import { DEPTH, TILE } from '../../../../config/constants';
import { CH10_BEATS } from '../../../../config/chapter10';
import { SQUIRE } from '../../../../config/keep';
import { PALETTE } from '../../../../config/palette';
import type { KeepPlan, KeepKind } from '../../../../levels/types';
import type { Controls } from '../../../../systems/InputMap';
import type { Drone } from '../../../../entities/enemies/Drone';
import { keepEnv } from '../../../../entities/enemies/keep/kit';
import { KEEP_SFX } from '../../../../entities/enemies/keep/sfx';
import { playSfx } from '../../../../systems/audio/Sfx';
import { KEEP_ART, RELIQUARY_FRAME } from '../../../preload/cartoon/keep/keepArt';
import type { SetPiece, StoryKit } from '../../story/StoryKit';
import type { UnlockBeat } from '../../story/UnlockBeat';
import type { KeepSystems } from '../KeepSystems';
import { CH10_SEARCH, CH10_TRAP } from './lines';

type Stage = 'wait' | 'trap' | 'scan' | 'beat' | 'fight' | 'search' | 'done';

/** Who closes in when the trap springs (one each from the plan's spots). */
const TRAP_KNIGHTS: readonly KeepKind[] = ['squire', 'squire', 'shieldbearer'];

/**
 * The reliquary in the cloister garden (Bramble's discovery). Ben walks into
 * the garden and the trap springs: the cloister's portcullises slam, its bell
 * rings and three knights close in. The watch scans the glass seed in the
 * reliquary (NEW DNA DETECTED), the seed bursts and Bramble comes out of the
 * flagstones in a storm of thorns. With the knights down the gates lift, and
 * then a patrol comes through the garden searching while Ben stands rooted
 * among the shrubs: walk right past him and it's WAS THAT BUSH ALWAYS THERE?
 * A replay with Bramble on the dial plays the trap and the search without the
 * discovery; a run resumed past it finds the reliquary burst.
 */
export class Reliquary implements SetPiece {
  private stage: Stage = 'wait';
  private t = 0;
  private readonly img: Phaser.GameObjects.Image;
  private readonly x: number;
  private readonly floor: number;
  private knights: Drone[] = [];
  private searcher: Drone | null = null;
  private bushDone = false;
  private burstShown = false;

  constructor(
    private readonly kit: StoryKit,
    private readonly plan: KeepPlan,
    private readonly beat: UnlockBeat | null,
    private readonly systems: KeepSystems,
    resumeX: number,
  ) {
    const r = plan.reliquary;
    this.x = r.x * TILE + TILE / 2;
    this.floor = r.floor * TILE;
    this.img = kit.scene.add.image(this.x, this.floor, KEEP_ART.reliquary, RELIQUARY_FRAME.sealed).setOrigin(0.5, 47 / 48).setDepth(DEPTH.decorBack + 2).setScale(1.3);
    if (resumeX > r.triggerX) {
      this.img.setFrame(RELIQUARY_FRAME.burst);
      this.burstShown = true;
      this.stage = 'done';
    }
  }

  get cinematic(): boolean {
    return this.stage === 'trap' || this.stage === 'scan';
  }

  get storyLock(): boolean {
    return this.stage === 'trap' || this.stage === 'scan' || this.stage === 'beat';
  }

  update(dtMs: number, _realDtMs: number, _controls: Controls): void {
    const kit = this.kit;
    const p = kit.player;
    this.t += dtMs;
    if (this.stage !== 'done' && this.stage !== 'wait') this.glow();
    switch (this.stage) {
      case 'wait':
        this.glow();
        if (p.x >= this.plan.reliquary.triggerX * TILE && !p.dead) this.spring();
        break;
      case 'trap':
        if (this.t >= CH10_BEATS.reliquary.trapMs && this.knights.length === 0) this.spawnKnights();
        break;
      case 'scan': {
        // The watch's beam reaches out to the seed; it cracks, then bursts.
        const k = Math.min(1, this.t / CH10_BEATS.reliquary.scanMs);
        kit.fx.beam(p.x + p.facing * 4, p.centerY, this.x, this.floor - 36, PALETTE.omnitrix, 1 + k * 2, 60);
        if (k >= 1) this.burst();
        break;
      }
      case 'fight':
        // The gates lift on their own (ALL CLEAR) once the trap's knights are down; then the search.
        if (this.knights.every((d) => !d.alive) && this.t > 1200) {
          this.knights = [];
          if (this.t > 2600) this.startSearch();
        } else if (this.knights.some((d) => d.alive)) this.t = 0;
        break;
      case 'search':
        this.watchSearch();
        break;
    }
  }

  private glow(): void {
    if (this.stage === 'done' || this.burstShown) return;
    this.kit.lighting.add(this.x, this.floor - 36, 40 + Math.sin(this.t * 0.004) * 6, 0xb88aff, 0.9);
  }

  private spring(): void {
    const kit = this.kit;
    this.stage = 'trap';
    this.t = 0;
    this.systems.trap('ward-cloister');
    playSfx(KEEP_SFX.bell, 0.8);
    const p = kit.player;
    p.controlsEnabled = false;
    p.setVelocityX(0);
    kit.setLetterbox(true);
    kit.dialogue.play(CH10_TRAP, { skippable: true, onDone: () => this.afterLines() });
  }

  private spawnKnights(): void {
    const r = this.plan.reliquary;
    this.knights = r.knights.map((tx, i) => {
      const kind = TRAP_KNIGHTS[i % TRAP_KNIGHTS.length];
      const x = tx * TILE + TILE / 2;
      const d = this.kit.spawnDrone(kind, x, this.floor - 14, { roam: true, delayMs: 2200, brain: { facing: x < this.kit.player.x ? 1 : -1 } });
      this.kit.fx.burst('dust', x, this.floor, 8);
      return d;
    });
  }

  private afterLines(): void {
    if (this.stage !== 'trap') return;
    if (this.knights.length === 0) this.spawnKnights();
    // A replay with Bramble already on the dial: straight into the fight.
    if (!this.beat || this.beat.done) {
      this.burst();
      return;
    }
    this.stage = 'scan';
    this.t = 0;
    playSfx('dnaScan', 0.9);
  }

  private burst(): void {
    const kit = this.kit;
    this.img.setFrame(RELIQUARY_FRAME.burst);
    this.burstShown = true;
    kit.fx.burst('leaf', this.x, this.floor - 30, 24);
    kit.fx.ring(this.x, this.floor - 30, 0x8ae86a, 60, 500);
    kit.fx.spikes(this.x, this.floor, 60, 0x4a9a34);
    kit.fx.shake(0.008, 260);
    playSfx('rockBreak', 0.8, 0.8);
    const done = () => {
      kit.setLetterbox(false);
      kit.player.controlsEnabled = true;
      this.stage = 'fight';
      this.t = 0;
    };
    if (this.beat && !this.beat.done) {
      this.stage = 'beat';
      kit.setLetterbox(false);
      this.beat.start(done);
    } else done();
  }

  private startSearch(): void {
    const kit = this.kit;
    const r = this.plan.reliquary;
    this.stage = 'search';
    this.t = 0;
    // A calm guard comes through the garden from the far side, walking his search up and down.
    const half = Math.max(1, Math.round((r.searchTo - r.searchFrom) / 2));
    const x = (r.searchFrom + half) * TILE + TILE / 2;
    this.searcher = kit.spawnDrone('squire', x, this.floor - SQUIRE.body.height / 2, { delayMs: 1500, brain: { facing: -1, patrol: half } });
    kit.dialogue.play(CH10_SEARCH, { skippable: true });
    if (kit.hasAlien('bramble')) kit.tutorial.tip('ch10-root', 'AS BRAMBLE, HOLD {DOWN} STANDING STILL: ROOT. NOTHING SEES A SHRUB', 6000, 7);
  }

  /** The searching guard walks right past Bramble rooted as a shrub: WAS THAT BUSH ALWAYS THERE? */
  private watchSearch(): void {
    const s = this.searcher;
    if (!s || !s.alive || s.memo.alert === 1) {
      if (this.t > 2000) this.stage = 'done';
      return;
    }
    const p = this.kit.player;
    if (this.bushDone || !p.cloaked || p.form.id !== 'bramble') return;
    if (Math.abs(p.x - s.x) < 22 && Math.abs(p.y - (s.y + s.brain.body.height / 2)) < 10 && keepEnv.hidden) {
      this.bushDone = true;
      this.kit.fx.popText(s.x, s.y - 30, '...WAS THAT BUSH ALWAYS THERE?', 0xffe08a);
      this.kit.achievement('bush');
    }
  }

  destroy(): void {
    this.img.destroy();
  }
}
