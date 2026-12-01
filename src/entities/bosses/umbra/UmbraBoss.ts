import Phaser from 'phaser';
import { CH7_HD } from '../../../config/chapter7';
import { UMBRA as U, type UmbraMove } from '../../../config/umbra';
import { CHAPTER_9 } from '../../../levels/chapter9';
import { DEPTH, FX, TILE } from '../../../config/constants';
import { PALETTE } from '../../../config/palette';
import { TELL } from '../../../config/tells';
import { castRig } from '../../../scenes/preload/cartoon/cast';
import { rigTextureKey } from '../../../scenes/preload/cartoon/rig';
import { VESPER_ART } from '../../../scenes/preload/cartoon/vesper/keys';
import { TEX } from '../../../scenes/preload/assetKeys';
import { MAX_FRAME, MAX_FRAMES } from '../../../scenes/preload/family';
import { FamilyActor } from '../../../scenes/level/family/FamilyActor';
import { talker } from '../../../scenes/level/plumber/story/talkers';
import { cameraZoom } from '../../../systems/CameraZoom';
import { pace } from '../../../systems/Difficulty';
import { EventBus } from '../../../systems/EventBus';
import { RigActor } from '../../../systems/hd/RigActor';
import { playSfx } from '../../../systems/audio/Sfx';
import { LIT, vesperEnv } from '../../enemies/vesper/kit';
import { VESPER_SFX } from '../../enemies/vesper/sfx';
import { isFlame, type Damageable, type Hazard, type Hit, type HitResult, type Liftable, type Rect } from '../../types';
import type { ArenaBoss } from '../ArenaBoss';
import type { BossWorld } from '../HunterDrone';
import { UMBRA_AGAIN, UMBRA_COVER_TAUNTS, UMBRA_FIRST_LIGHT, UMBRA_INTRO, UMBRA_POSSESSION } from './lines';
import { beamWidth, crankStep, damageMultiplier, moveAt, rayDirection, stageFor, stageStartHp, type UmbraStage } from './rules';

type State = 'intro' | 'idle' | 'tell' | 'act' | 'recover' | 'spent' | 'fade' | 'hidden' | 'dive' | 'possess' | 'dazed' | 'cover' | 'transition' | 'dying' | 'dead';
const STAGE_NAMES = ['NIGHTFALL', 'POSSESSION', 'FIRST LIGHT'] as const;
const SLIT_TOP = 6 * TILE;
/** What the furniture he's wearing is tinted with. */
const POSSESSED_TINT = 0xb8a0ff;
/** The telescope's tube: its length from the pivot, and its angle lying on the floor on the right (the pivot is 80 px up). */
const TUBE_LEN = 156;
const TUBE_DOWN = Math.asin(80 / TUBE_LEN);

/** A box the fight moves every frame: something to hit, something that hurts to touch, or both. */
class Part implements Damageable, Hazard {
  readonly countsAsEnemy = true;
  readonly stopsThrows = true;
  lastDamage = 0;
  on = false;
  harmful = false;
  x = 0;
  y = 0;
  constructor(
    public w: number,
    public h: number,
    public damage: number,
    private readonly onHit: ((hit: Hit) => HitResult) | null,
    readonly enemy = true,
  ) {}
  get alive(): boolean {
    return this.on;
  }
  get active(): boolean {
    return this.harmful;
  }
  hurtbox(out: Rect): boolean {
    if (!this.on || !this.onHit) return false;
    out.x = this.x - this.w / 2 - 2;
    out.y = this.y - this.h / 2 - 2;
    out.w = this.w + 4;
    out.h = this.h + 4;
    return true;
  }
  hitbox(out: Rect): boolean {
    if (!this.harmful) return false;
    out.x = this.x - this.w / 2 + 3;
    out.y = this.y - this.h / 2 + 3;
    out.w = Math.max(2, this.w - 6);
    out.h = Math.max(2, this.h - 6);
    return true;
  }
  takeHit(hit: Hit): HitResult {
    if (!this.on || !this.onHit) return 'none';
    return this.onHit(hit);
  }
}

/** A machine in the dome he can wear (stage 2): the telescope, the orrery, a bookcase. */
type PropId = 'telescope' | 'orrery' | 'bookcase';
interface Prop {
  id: PropId;
  x: number;
  part: Part;
  /** Its eye-glint point (where he shows he's in it). */
  eyeY: number;
}

/**
 * UMBRA under the dome (Chapter 9's boss, an original villain): a living
 * eclipse that rode in the watch inside the ghost DNA and tore it out. One
 * bar, three stages, each a hidden checkpoint. He's only solid in light.
 *
 * 1. NIGHTFALL: the moves he took from the ghost DNA, aimed at Ben: SHADOW
 *    LASH (an arm along the floor on a red lane), PHASE RUSH (see-through,
 *    a dash across a red lane), THE SCREAM (his corona flares red, a ring of
 *    sound; then he's spent and open) and VANISH (gone but for an eye's glint).
 *    In the dark hits barely scratch him; lightning, Heatblast and Gwen's
 *    reveal make him solid.
 * 2. POSSESSION: he dives into the telescope (its tube sweeps the floor), the
 *    orrery (planets on red arcs) or a bookcase (it topples); his eye shows
 *    which. Hit that one to throw him out, dazed. Shades join.
 * 3. FIRST LIGHT: dawn. The crank opens the dome's slit and a beam of sun
 *    falls in; he burns in it. Hit the big mirror and it throws the sun along
 *    the floor; Diamondhead's shield in the beam throws it where he faces. He
 *    spreads himself over the beam to blot it out: his shard is open below.
 */
export class UmbraBoss implements ArenaBoss {
  readonly name = U.name;
  readonly subtitle = U.subtitle;
  readonly maxHp = U.maxHp;
  readonly phase2Title = STAGE_NAMES[1];
  readonly defeatTitle = 'SUNRISE!';
  readonly endingInArena = true;
  readonly countsAsEnemy = true;
  readonly extraTargets: readonly Damageable[];
  readonly extraHazards: readonly Hazard[];
  readonly liftables: readonly Liftable[] = [];
  readonly damage = 0;
  readonly active = false;
  hp: number = U.maxHp;
  lastDamage = 0;
  private stage: UmbraStage = 0;
  private state: State = 'intro';
  private stateT = 0;
  private restMs = 0;
  private move: UmbraMove = 'lash';
  private count = 0;
  private x: number;
  private y: number;
  private facing: 1 | -1 = -1;
  private clip = 'idle';
  private alpha = 1;
  private flashLeft = 0;
  private darkPopAt = 0;
  private readonly actor: RigActor;
  private readonly body: Part;
  private readonly lash: Part;
  private readonly ring: Part;
  private readonly sweep: Part;
  private readonly topple: Part;
  private readonly crankPart: Part;
  private readonly mirrorPart: Part;
  private readonly left: number;
  private readonly right: number;
  private readonly floorY: number;
  private readonly midX: number;
  // A move's aim.
  private dir: 1 | -1 = 1;
  private fromX = 0;
  private toX = 0;
  private hiddenFor = 0;
  // Stage 2: the props and the one he's in.
  private readonly props: Prop[];
  private inProp: Prop | null = null;
  private lastProp: PropId | null = null;
  private propHp = 0;
  private propState: 'idle' | 'tell' | 'act' = 'idle';
  private propT = 0;
  private propNextAt = 0;
  private propStay = 0;
  private readonly tubeImg: Phaser.GameObjects.Image;
  private readonly telescopeImg: Phaser.GameObjects.Image;
  private tubeAngle = -1.75;
  private sweepFrom = 0;
  private sweepTo = 0;
  /** The telescope's slam has landed (its dust and shake, once). */
  private slammed = false;
  private readonly orrery: RigActor;
  private readonly bookcase: Phaser.GameObjects.Image;
  private bookAngle = 0;
  // Stage 3: the slit, the beam, the mirror's ray.
  private open = 0;
  private crankAt = 0;
  private readonly crankImg: Phaser.GameObjects.Image;
  private readonly mirrorImg: Phaser.GameObjects.Image;
  private readonly beamImg: Phaser.GameObjects.Image;
  private readonly rayImg: Phaser.GameObjects.Image;
  private readonly shutters: Phaser.GameObjects.Image[] = [];
  private rayLeft = 0;
  private rayDir: 1 | -1 = 1;
  private rayX = 0;
  private rayFromShield = false;
  private rayReadyAt = 0;
  private nextCoverAt = 0;
  private covering = false;
  // The ending.
  private readonly max: FamilyActor;
  private maxIn = false;
  private redLeft = 0;
  private readonly slitX: number;
  private readonly crankX: number;
  private readonly mirrorX: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly w: BossWorld,
    x: number,
  ) {
    this.left = w.arena.left;
    this.right = w.arena.right;
    this.floorY = w.arena.floorY;
    this.midX = (this.left + this.right) / 2;
    const plan = CHAPTER_9.story!.vesper!.dome;
    this.slitX = plan.slitX * TILE + TILE / 2;
    this.crankX = plan.crankX * TILE + TILE / 2;
    this.mirrorX = plan.mirrorX * TILE + TILE / 2;
    const orreryX = plan.orreryX * TILE + TILE / 2;
    const bookcaseX = plan.bookcaseX * TILE + TILE / 2;
    this.x = x;
    this.y = this.floorY - U.hover;
    this.actor = new RigActor(scene, castRig('umbra'), rigTextureKey('umbra'));
    this.actor.container.setDepth(DEPTH.boss).setScale(U.scale);
    this.body = new Part(U.body.width, U.body.height, U.contactDamage, (h) => this.hitBody(h));
    this.lash = new Part(U.lash.reach, U.lash.height, U.lash.damage, null);
    this.ring = new Part(10, 10, U.scream.damage, null);
    this.sweep = new Part(40, 30, U.possession.sweep.damage, null);
    this.topple = new Part(U.possession.topple.width, U.possession.topple.height, U.possession.topple.damage, null);
    this.crankPart = new Part(34, 50, 0, (h) => this.hitCrank(h), false);
    this.mirrorPart = new Part(26, 52, 0, (h) => this.hitMirror(h), false);

    // The dome's machinery: the great telescope in the middle, the orrery on the left, a bookcase on the right.
    const tx = this.slitX;
    this.telescopeImg = scene.add.image(tx, this.floorY, VESPER_ART.telescope).setOrigin(0.5, 91 / 92).setDepth(DEPTH.decorBack + 2);
    this.tubeImg = scene.add.image(tx, this.floorY - 80, VESPER_ART.tube).setOrigin(44 / 200, 0.5).setDepth(DEPTH.decorBack + 3).setRotation(this.tubeAngle);
    this.orrery = new RigActor(scene, castRig('orrery'), rigTextureKey('orrery'));
    this.orrery.container.setDepth(DEPTH.decorBack + 3).setScale(1.7).setPosition(orreryX, this.floorY);
    this.orrery.play('idle');
    this.bookcase = scene.add.image(bookcaseX, this.floorY, VESPER_ART.bookcase).setOrigin(0.5, 57 / 58).setDepth(DEPTH.decorBack + 3).setScale(1.3);
    this.props = [
      { id: 'telescope', x: tx, part: new Part(60, 70, 0, (h) => this.hitProp('telescope', h)), eyeY: this.floorY - 80 },
      { id: 'orrery', x: orreryX, part: new Part(50, 70, 0, (h) => this.hitProp('orrery', h)), eyeY: this.floorY - 40 },
      { id: 'bookcase', x: bookcaseX, part: new Part(44, 76, 0, (h) => this.hitProp('bookcase', h)), eyeY: this.floorY - 50 },
    ];
    // Stage 3's machinery: the crank on the right wall, the mirror on its stand under the slit, the beam and the ray.
    scene.add.image(this.crankX, this.floorY, VESPER_ART.crankBase).setOrigin(0.5, 61 / 62).setDepth(DEPTH.props);
    this.crankImg = scene.add.image(this.crankX, this.floorY - 35, VESPER_ART.crank).setDepth(DEPTH.props + 1);
    scene.add.image(this.mirrorX, this.floorY, VESPER_ART.mirrorStand).setOrigin(0.5, 41 / 42).setDepth(DEPTH.props);
    this.mirrorImg = scene.add.image(this.mirrorX, this.floorY - 44, VESPER_ART.mirror).setDepth(DEPTH.props + 1).setRotation(0.6);
    this.beamImg = scene.add.image(this.slitX, SLIT_TOP, VESPER_ART.sunbeam).setOrigin(0.5, 0).setDepth(DEPTH.props + 3).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    this.rayImg = scene.add.image(0, 0, VESPER_ART.sunbeam).setOrigin(0.5, 0).setDepth(DEPTH.props + 3).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    for (const s of [-1, 1]) this.shutters.push(scene.add.image(this.slitX + s * 2, 0, VESPER_ART.slit).setOrigin(s < 0 ? 1 : 0, 0).setDepth(DEPTH.terrain + 1));
    this.extraTargets = [this.body, ...this.props.map((p) => p.part), this.crankPart, this.mirrorPart];
    this.extraHazards = [this.body, this.lash, this.ring, this.sweep, this.topple];

    // Max is in the parlour on the radio; he walks in for the ending.
    this.max = talker(scene, 'max', new FamilyActor(scene, { texture: TEX.max, prefix: 'max', frameWidth: MAX_FRAME.w, frameHeight: MAX_FRAME.h, feetY: MAX_FRAME.feetY, frames: MAX_FRAMES, handHeight: 18 }, DEPTH.player - 2));
    // The ending plays on the outro's lines (chapter9.ts): listeners die with the scene (LevelScene's offContext).
    EventBus.on('story:cue', (e) => this.onCue(e.cue), scene);
    // The dome is wider than a screen at the chapter's zoom: the camera pulls back for the fight.
    cameraZoom.base = CH7_HD.arenaZoom;
    scene.tweens.add({ targets: scene.cameras.main, zoom: CH7_HD.arenaZoom, duration: 700, ease: 'Sine.InOut' });
    this.syncProps();
    if (w.resumeStage) this.resume(w.resumeStage as UmbraStage);
    else this.intro();
  }

  // ------------------------------------------------------------ ArenaBoss

  get phase(): number {
    return this.stage;
  }

  get alive(): boolean {
    return this.state !== 'dying' && this.state !== 'dead';
  }

  get defeated(): boolean {
    return !this.alive;
  }

  get introducing(): boolean {
    return this.state === 'intro';
  }

  hurtbox(): boolean {
    return false;
  }

  hitbox(): boolean {
    return false;
  }

  takeHit(): HitResult {
    return 'none';
  }

  // ------------------------------------------------------------ Start

  private intro(): void {
    this.set('intro');
    // He pours down out of the dark under the slit and unfolds.
    this.x = this.midX + 90;
    this.alpha = 0;
    this.clip = 'talk';
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 900 });
    playSfx(VESPER_SFX.breath, 1, 0.6);
    const go = () => {
      this.w.holdPlayer?.(false);
      this.banner();
      this.toIdle(700);
    };
    if (this.w.dialogue && this.w.introSeen === false) {
      this.w.holdPlayer?.(true);
      this.w.dialogue(UMBRA_INTRO, go);
    } else {
      this.w.dialogue?.(UMBRA_AGAIN, () => undefined);
      this.scene.time.delayedCall(U.introMs, go);
    }
  }

  private resume(stage: UmbraStage): void {
    this.stage = stage;
    this.hp = stageStartHp(stage);
    this.banner();
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    this.enterStage(stage);
  }

  private banner(): void {
    EventBus.emit('hud:banner', { title: STAGE_NAMES[this.stage], color: PALETTE.umbra, durationMs: 1400, style: 'boss' });
  }

  private set(s: State): void {
    this.state = s;
    this.stateT = 0;
  }

  private toIdle(restMs: number): void {
    this.set('idle');
    this.restMs = pace.rest(restMs);
    this.lash.harmful = false;
    this.ring.harmful = false;
    this.alpha = 1;
  }

  private rest(): number {
    return U.restMs[0] + Math.random() * (U.restMs[1] - U.restMs[0]);
  }

  // ------------------------------------------------------------ Light

  /** Lit where he is: lamps, Heatblast, Gwen's reveal, lightning, the sun (`vesperEnv.lightAt`), or burning in the beam. */
  private get lit(): boolean {
    const cy = this.y - U.body.height / 2;
    return (vesperEnv.lightAt?.(this.x, cy) ?? 1) >= LIT || this.inBeam();
  }

  private inBeam(): boolean {
    if (this.stage !== 2 || this.covering) return false;
    const w = beamWidth(this.open);
    return w > 0 && Math.abs(this.x - this.slitX) < w / 2 + U.body.width / 3;
  }

  // ------------------------------------------------------------ Hits

  private hitBody(hit: Hit): HitResult {
    if (this.state === 'intro' || this.state === 'transition' || this.state === 'dive' || this.state === 'possess') return 'none';
    // Mid-rush he's see-through: hits pass through.
    if (this.state === 'act' && this.move === 'rush') return 'none';
    // Fire lights what it touches: Heatblast's burst or rocket blast lands in full past his own glow.
    const lit = this.lit || isFlame(hit.kind);
    if (this.state === 'hidden' && !lit) return 'none';
    const mult = damageMultiplier({ lit, spent: this.state === 'spent', dazed: this.state === 'dazed', covering: this.state === 'cover' && this.stateT >= U.firstLight.coverTellMs });
    if (mult <= U.multiplier.dark) {
      if (this.w.now >= this.darkPopAt) {
        this.darkPopAt = this.w.now + 700;
        this.w.fx.popText(this.x, this.y - U.body.height - 10, 'IN THE DARK!', PALETTE.uiDim);
      }
      this.w.tip('umbra-dark', 'HE\'S ONLY SOLID IN THE LIGHT: HIT HIM IN A LIGHTNING FLASH, AS HEATBLAST, OR IN GWEN\'S REVEAL', 5000);
    } else if (mult >= U.multiplier.shard) this.w.fx.popText(this.x, this.y - U.body.height - 10, this.state === 'cover' ? 'THE SHARD!' : 'DAZED!', 0x9aff7a);
    return this.hurt(hit, hit.damage * mult);
  }

  private hurt(hit: { x: number; y: number }, dmg: number): HitResult {
    this.lastDamage = dmg;
    this.hp = Math.max(0, this.hp - dmg);
    this.flashLeft = 80;
    this.w.fx.burst('ghost', hit.x, hit.y, dmg >= 3 ? 8 : 4);
    this.w.fx.burst('green', hit.x, hit.y, 2);
    playSfx('droneHit', 0.7, 0.8);
    return this.afterDamage() ? 'killed' : 'hit';
  }

  /** After his health dropped: the next stage (one at a time) or the end. True when he's beaten. */
  private afterDamage(): boolean {
    this.w.onHealth(this.hp / this.maxHp, this.stage);
    if (this.hp <= 0) {
      this.die();
      return true;
    }
    const want = Math.min(stageFor(this.hp / this.maxHp), this.stage + 1) as UmbraStage;
    if (want > this.stage && this.alive && this.state !== 'transition') this.beginStage(want);
    return false;
  }

  /** The sun burning him (no hit: a steady loss). */
  private burn(dps: number, dtMs: number): void {
    if (!this.alive || this.state === 'transition') return;
    this.hp = Math.max(0, this.hp - (dps * dtMs) / 1000);
    this.flashLeft = 40;
    if (Math.random() < 0.3) this.w.fx.burst('smoke', this.x + (Math.random() - 0.5) * 30, this.y - Math.random() * 80, 1);
    this.afterDamage();
  }

  private hitProp(id: PropId, hit: Hit): HitResult {
    if (this.stage !== 1 || this.state !== 'possess' || this.inProp?.id !== id) return 'none';
    this.propHp -= hit.damage;
    this.w.fx.burst('spark', hit.x, hit.y, 5);
    playSfx('punchHit', 0.6, 0.8);
    if (this.propHp <= 0) this.eject();
    return 'hit';
  }

  private hitCrank(hit: Hit): HitResult {
    if (this.stage !== 2 || !this.alive || this.state === 'transition') return 'none';
    if (this.w.now < this.crankAt) return 'hit';
    this.crankAt = this.w.now + U.firstLight.crankGapMs;
    const before = this.open;
    this.open = Math.min(1, this.open + crankStep(hit.kind, hit.heavy === true));
    playSfx(VESPER_SFX.ratchet, 0.9, 0.8 + this.open * 0.4);
    this.w.fx.burst('spark', this.crankX, this.floorY - 35, 6);
    this.crankImg.setRotation(this.crankImg.rotation + 1.2);
    if (before < 0.25 && this.open >= 0.25) this.w.fx.popText(this.slitX, this.floorY - 120, 'SUNLIGHT!', 0xffe08a);
    if (this.open >= 1 && before < 1) this.w.fx.popText(this.crankX - 20, this.floorY - 70, 'WIDE OPEN!', 0xffe08a);
    return 'hit';
  }

  private hitMirror(hit: Hit): HitResult {
    if (this.stage !== 2 || !this.alive || this.state === 'transition') return 'none';
    if (this.w.now < this.rayReadyAt) return 'hit';
    if (beamWidth(this.open) <= 0) {
      this.w.fx.popText(this.mirrorX, this.floorY - 70, 'NO SUN YET!', PALETTE.uiDim);
      this.w.tip('umbra-crank', 'TURN THE CRANK BY THE WALL TO OPEN THE DOME', 4000);
      return 'hit';
    }
    this.fireRay(rayDirection(hit.x, this.mirrorX), this.mirrorX, false);
    return 'hit';
  }

  /** A ray of sun along the floor from `x` toward `dir`. */
  private fireRay(dir: 1 | -1, x: number, shield: boolean): void {
    this.rayDir = dir;
    this.rayX = x;
    this.rayLeft = U.firstLight.rayMs;
    this.rayFromShield = shield;
    this.rayReadyAt = this.w.now + U.firstLight.rayReadyMs;
    this.mirrorImg.setRotation(dir > 0 ? 0.6 : -0.6);
    playSfx(VESPER_SFX.burn, 1, 1.2);
    this.w.fx.shake(FX.shakeLight, 200);
  }

  // ------------------------------------------------------------ Stages

  private beginStage(stage: UmbraStage): void {
    this.stage = stage;
    this.w.reachStage?.(stage);
    if (stage === 1) this.w.onPhase2();
    this.banner();
    this.w.cancelThreat();
    this.lash.harmful = false;
    this.ring.harmful = false;
    this.leaveProp();
    this.set('transition');
    this.clip = 'hurt';
    this.alpha = 1;
    this.w.dialogue?.(stage === 1 ? UMBRA_POSSESSION : UMBRA_FIRST_LIGHT, () => undefined);
    this.scene.time.delayedCall(U.transitionMs, () => this.enterStage(stage));
  }

  private enterStage(stage: UmbraStage): void {
    if (!this.alive) return;
    if (stage === 1) {
      this.spawnShades(2);
      this.toIdle(600);
      this.count = 0;
    } else if (stage === 2) {
      // Dawn: the storm stops, the sky turns, the sun waits on the other side of the slit.
      vesperEnv.stormOff = true;
      this.scene.tweens.add({ targets: vesperEnv, dawn: 0.75, duration: 2400 });
      this.nextCoverAt = this.w.now + 6000;
      this.toIdle(600);
      this.count = 0;
      this.w.tip('umbra-dawn', 'OPEN THE DOME WITH THE CRANK, THEN HIT THE MIRROR TO THROW THE SUN AT HIM', 5000);
    } else this.toIdle(500);
  }

  private spawnShades(n: number): void {
    for (let i = 0; i < n && this.w.aliveAdds() < U.possession.maxShades; i++) {
      const x = i % 2 === 0 ? this.left + 30 : this.right - 30;
      this.w.spawnAdd('shade', x, this.floorY - 30);
      this.w.fx.burst('ghost', x, this.floorY - 30, 10);
    }
  }

  // ------------------------------------------------------------ Frame

  update(dtMs: number): void {
    this.stateT += dtMs;
    this.flashLeft = Math.max(0, this.flashLeft - dtMs);
    switch (this.state) {
      case 'intro':
      case 'transition':
        break;
      case 'dying':
        this.updateDying();
        break;
      case 'dead':
        break;
      default:
        if (this.stage === 1) this.updatePossession(dtMs);
        else this.updateFight(dtMs);
    }
    if (this.stage === 2) this.updateSun(dtMs);
    this.updateProps(dtMs);
    this.syncBody();
    this.render(dtMs);
  }

  /** Stages 1 and 3 (and stage 2 between possessions): his moves. */
  private updateFight(dtMs: number): void {
    const p = this.w.player;
    switch (this.state) {
      case 'idle': {
        this.drift(dtMs);
        this.clip = 'idle';
        if (this.stage === 2 && this.w.now >= this.nextCoverAt && !this.covering) {
          this.startCover();
          break;
        }
        if (this.stateT >= this.restMs) this.startMove(moveAt(this.stage, this.count++));
        break;
      }
      case 'tell':
        this.tell();
        break;
      case 'act':
        this.act(dtMs);
        break;
      case 'recover':
        this.clip = 'idle';
        if (this.stateT >= (this.move === 'lash' ? U.lash.recoverMs : U.rush.recoverMs)) this.toIdle(this.rest());
        break;
      case 'spent':
        this.clip = 'spent';
        if (this.stateT >= pace.punish(U.scream.spentMs)) this.toIdle(this.rest());
        break;
      case 'fade':
        this.alpha = Math.max(0, 1 - this.stateT / U.vanish.fadeMs);
        this.clip = 'vanish';
        if (this.stateT >= U.vanish.fadeMs) {
          this.set('hidden');
          this.hiddenFor = U.vanish.hiddenMs[0] + Math.random() * (U.vanish.hiddenMs[1] - U.vanish.hiddenMs[0]);
        }
        break;
      case 'hidden': {
        // Creeping up on Ben, all but invisible: the eye glints now and then; light shows him.
        const dx = p.x - this.x;
        this.x += Math.sign(dx) * Math.min(Math.abs(dx), (U.vanish.creepSpeed * dtMs) / 1000);
        this.facing = dx < 0 ? -1 : 1;
        this.alpha = this.lit ? 0.55 : 0.04;
        this.clip = 'idle';
        if (Math.floor(this.stateT / U.vanish.glintEveryMs) !== Math.floor((this.stateT - dtMs) / U.vanish.glintEveryMs)) {
          this.w.lighting.flash(this.x + this.facing * 4, this.y - 96 * U.scale * 0.62, 20, 0x7dff5a, 220);
        }
        if (this.stateT >= this.hiddenFor) {
          // Out of nowhere beside him, into a lash.
          this.x = Phaser.Math.Clamp(p.x - this.facing * 70, this.left + U.wallGap, this.right - U.wallGap);
          this.facing = p.x < this.x ? -1 : 1;
          this.alpha = 1;
          this.w.fx.burst('ghost', this.x, this.y - 50, 12);
          playSfx(VESPER_SFX.breath, 0.8, 1.3);
          this.startMove('lash');
        }
        break;
      }
      case 'dazed':
        this.clip = 'hurt';
        if (this.stateT >= pace.punish(U.possession.dazedMs)) this.toIdle(this.rest());
        break;
      case 'cover':
        this.updateCover(dtMs);
        break;
      default:
        break;
    }
  }

  /** Keeps a little way off Ben, facing him, never pinned against a wall. */
  private drift(dtMs: number): void {
    const p = this.w.player;
    this.facing = p.x < this.x ? -1 : 1;
    let want = p.x < this.midX ? p.x + U.keepOff : p.x - U.keepOff;
    want = Phaser.Math.Clamp(want, this.left + U.wallGap, this.right - U.wallGap);
    // In stage 3 he keeps out of the sunbeam.
    if (this.stage === 2) {
      const bw = beamWidth(this.open) / 2 + U.body.width;
      if (Math.abs(want - this.slitX) < bw) want = this.slitX + (want < this.slitX ? -bw : bw);
    }
    const d = want - this.x;
    if (Math.abs(d) > 4) this.x += Math.sign(d) * Math.min(Math.abs(d), (U.driftSpeed * dtMs) / 1000);
    this.y = this.floorY - U.hover + Math.sin(this.w.now * 0.002) * 4;
  }

  private startMove(move: UmbraMove): void {
    const p = this.w.player;
    // A scream never twice in a row (the list says so), and never with Ben out of reach of its ring.
    if (move === 'scream' && Math.abs(p.x - this.x) > U.scream.radius * 1.6) move = 'lash';
    this.move = move;
    this.facing = p.x < this.x ? -1 : 1;
    this.dir = this.facing;
    if (move === 'vanish') {
      this.set('fade');
      playSfx(VESPER_SFX.breath, 0.7, 0.8);
      return;
    }
    if (move === 'rush') {
      this.fromX = this.x;
      this.toX = this.dir > 0 ? this.right - U.wallGap : this.left + U.wallGap;
    }
    this.set('tell');
    const tellMs = move === 'lash' ? U.lash.tellMs : move === 'rush' ? U.rush.tellMs : U.scream.tellMs;
    this.w.threat(this.w.now + tellMs);
    playSfx(move === 'scream' ? VESPER_SFX.breath : VESPER_SFX.hiss, 0.8, move === 'scream' ? 0.6 : 0.8);
  }

  private tell(): void {
    const k = Math.min(1, this.stateT / (this.move === 'lash' ? U.lash.tellMs : this.move === 'rush' ? U.rush.tellMs : U.scream.tellMs));
    if (this.move === 'lash') {
      // A red lane along the floor, the length of his reach.
      this.clip = 'windup';
      const x0 = this.dir > 0 ? this.x : this.x - U.lash.reach;
      this.w.telegraph.zone(x0, this.floorY - U.lash.height, U.lash.reach, U.lash.height, TELL.umbra, 0.15 + k * 0.55, this.stateT * 0.01, this.dir);
      if (k >= 1) {
        this.set('act');
        playSfx(VESPER_SFX.hiss, 1, 0.5);
      }
    } else if (this.move === 'rush') {
      // He flickers; a red lane across the dome to the far wall.
      this.clip = 'windup';
      this.alpha = 0.5 + Math.sin(this.stateT * 0.05) * 0.3;
      const a = Math.min(this.fromX, this.toX);
      this.w.telegraph.zone(a, this.y - U.body.height * 0.8, Math.abs(this.toX - this.fromX), U.body.height * 0.8, TELL.umbra, 0.12 + k * 0.5, this.stateT * 0.01, this.dir);
      if (k >= 1) {
        this.set('act');
        playSfx(VESPER_SFX.breath, 1, 1.6);
      }
    } else {
      // The corona flares red and a ring shows how far the scream carries.
      this.clip = 'scream';
      this.w.telegraph.circle(this.x, this.y - U.body.height / 2, U.scream.radius * (0.4 + 0.6 * k), TELL.umbra, 0.2 + k * 0.6);
      this.w.lighting.add(this.x, this.y - U.body.height, 60 + k * 50, 0xff4a5a, 0.9);
      if (k >= 1) {
        this.set('act');
        playSfx(VESPER_SFX.scream, 1, 1);
        this.w.fx.shake(FX.shakeMedium, 400);
        this.w.fx.glitch(300);
      }
    }
  }

  private act(dtMs: number): void {
    if (this.move === 'lash') {
      this.clip = 'lash';
      const L = this.lash;
      L.harmful = this.stateT < U.lash.hitMs;
      L.x = this.x + (this.dir * U.lash.reach) / 2;
      L.y = this.floorY - U.lash.height / 2;
      if (this.stateT >= U.lash.hitMs + 200) {
        L.harmful = false;
        this.set('recover');
      }
    } else if (this.move === 'rush') {
      this.clip = 'rush';
      this.alpha = 0.45;
      const step = (U.rush.speed * dtMs) / 1000;
      this.x += this.dir * step;
      if (Math.random() < 0.6) this.w.fx.burst('ghost', this.x - this.dir * 20, this.y - 40, 1);
      if ((this.dir > 0 && this.x >= this.toX) || (this.dir < 0 && this.x <= this.toX)) {
        this.x = this.toX;
        this.alpha = 1;
        this.set('recover');
      }
    } else {
      // The ring of sound goes out; then he's spent.
      const k = Math.min(1, this.stateT / U.scream.growMs);
      const R = U.scream.radius * k;
      const r = this.ring;
      r.harmful = k < 1;
      r.x = this.x;
      r.y = this.y - U.body.height / 2;
      r.w = R * 1.6;
      r.h = R * 1.6;
      this.w.telegraph.circle(this.x, this.y - U.body.height / 2, R, TELL.umbra, 0.8 * (1 - k));
      if (k >= 1) {
        r.harmful = false;
        this.set('spent');
        this.w.tip('umbra-spent', 'AFTER HIS SCREAM HE\'S SPENT: HIT HIM NOW, LIGHT OR NO LIGHT', 4000);
      }
    }
  }

  // ------------------------------------------------------------ Stage 2: POSSESSION

  private updatePossession(dtMs: number): void {
    switch (this.state) {
      case 'idle':
        this.drift(dtMs);
        this.clip = 'idle';
        // Between possessions: one move, then into the furniture.
        if (this.stateT >= this.restMs) {
          if (this.count % 2 === 0) this.startDive();
          else this.startMove(this.count % 4 === 1 ? 'lash' : 'rush');
          this.count++;
        }
        break;
      case 'dive': {
        const target = this.inProp;
        if (!target) {
          this.toIdle(500);
          break;
        }
        const k = Math.min(1, this.stateT / U.possession.diveMs);
        this.x = this.fromX + (target.x - this.fromX) * k;
        this.y = this.floorY - U.hover - Math.sin(k * Math.PI) * 60;
        this.alpha = 1 - k;
        this.clip = 'rush';
        if (k >= 1) {
          this.set('possess');
          this.propHp = U.possession.propHp;
          this.propState = 'idle';
          this.propNextAt = this.w.now + 900;
          this.propStay = 0;
          this.w.fx.burst('ghost', target.x, target.eyeY, 14);
          playSfx(VESPER_SFX.breath, 0.9, 0.9);
        }
        break;
      }
      case 'possess':
        this.alpha = 0;
        this.propStay += dtMs;
        if (this.propStay >= U.possession.stayMs && this.propState === 'idle') {
          // Bored of this one: into another.
          this.startDive();
        }
        break;
      default:
        this.updateFight(dtMs);
    }
  }

  private startDive(): void {
    const choices = this.props.filter((p) => p.id !== this.lastProp && p.id !== this.inProp?.id);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    this.leaveProp();
    this.inProp = pick;
    this.lastProp = pick.id;
    this.fromX = this.x;
    this.set('dive');
    this.spawnShades(1);
  }

  private leaveProp(): void {
    const prop = this.inProp;
    this.inProp = null;
    this.propState = 'idle';
    this.sweep.harmful = false;
    this.topple.harmful = false;
    if (prop?.id === 'telescope') this.scene.tweens.add({ targets: this, tubeAngle: -1.75, duration: 500 });
    if (prop?.id === 'bookcase' && this.bookAngle !== 0) this.scene.tweens.add({ targets: this, bookAngle: 0, duration: 400 });
    if (prop) this.w.cancelThreat();
  }

  /** Thrown out of the thing he was in: dazed in front of it. */
  private eject(): void {
    const prop = this.inProp;
    if (!prop) return;
    this.leaveProp();
    this.x = Phaser.Math.Clamp(prop.x + (this.w.player.x < prop.x ? -40 : 40), this.left + U.wallGap, this.right - U.wallGap);
    this.y = this.floorY - U.hover;
    this.alpha = 1;
    this.set('dazed');
    this.w.fx.popText(this.x, this.floorY - 120, 'THROWN OUT!', 0x9aff7a);
    this.w.fx.burst('ghost', this.x, this.floorY - 50, 20);
    this.w.fx.shake(FX.shakeMedium, 250);
    playSfx(VESPER_SFX.scream, 0.7, 1.5);
  }

  /** The possessed thing's attacks, and its look (the tube, the orrery's arms, the bookcase). */
  private updateProps(dtMs: number): void {
    const prop = this.state === 'possess' ? this.inProp : null;
    if (prop) {
      this.propT += dtMs;
      // His eye glints from inside it.
      this.w.lighting.add(prop.x, prop.eyeY, 16 + Math.sin(this.w.now * 0.01) * 4, 0x7dff5a, 1);
      if (this.propState === 'idle' && this.w.now >= this.propNextAt) this.propTell(prop);
      else if (this.propState === 'tell') this.propTelling(prop);
      else if (this.propState === 'act') this.propActing(prop, dtMs);
    }
    this.syncProps(dtMs);
  }

  private propTell(prop: Prop): void {
    const P = U.possession;
    this.propState = 'tell';
    this.propT = 0;
    const tellMs = prop.id === 'telescope' ? P.sweep.tellMs : prop.id === 'orrery' ? P.planets.tellMs : P.topple.tellMs;
    this.w.threat(this.w.now + tellMs);
    if (prop.id === 'telescope') {
      // It rears straight up and shakes, then slams down onto Ben's side of the floor (through the upper half of its
      // arc only: the tube never passes through the floor).
      const right = this.w.player.x >= prop.x;
      this.sweepFrom = -Math.PI / 2;
      this.sweepTo = right ? TUBE_DOWN : -Math.PI - TUBE_DOWN;
      this.scene.tweens.add({ targets: this, tubeAngle: this.sweepFrom, duration: P.sweep.tellMs * 0.5, ease: 'Sine.Out' });
      playSfx(VESPER_SFX.creak, 0.9, 0.6);
    } else if (prop.id === 'orrery') {
      this.orrery.play('spin', true);
      playSfx(VESPER_SFX.whirr, 0.8, 0.8);
    } else playSfx(VESPER_SFX.creak, 0.9, 0.5);
  }

  private propTelling(prop: Prop): void {
    const P = U.possession;
    const tellMs = prop.id === 'telescope' ? P.sweep.tellMs : prop.id === 'orrery' ? P.planets.tellMs : P.topple.tellMs;
    const k = Math.min(1, this.propT / tellMs);
    if (prop.id === 'telescope') {
      // The red zone where the tube will land, on Ben's side; the tube shakes as it rears.
      const dir = this.sweepTo > this.sweepFrom ? 1 : -1;
      const len = P.sweep.length;
      this.w.telegraph.zone(dir > 0 ? prop.x + 24 : prop.x - len, this.floorY - 36, len - 24, 36, TELL.umbra, 0.15 + k * 0.5, this.propT * 0.01, dir);
      if (this.propT > P.sweep.tellMs * 0.5) this.tubeAngle = this.sweepFrom + Math.sin(this.propT * 0.06) * 0.05;
    } else if (prop.id === 'orrery') {
      const p = this.w.player;
      for (let i = 0; i < P.planets.count; i++) {
        const tx = p.x + (i - 1) * 50;
        this.w.telegraph.target(tx, this.floorY - 6, 14, TELL.umbra, 0.25 + k * 0.6);
      }
    } else {
      // The bookcase leans: a red zone in front of it (toward the middle of the dome).
      this.bookAngle = -0.12 * k;
      const wdt = P.topple.width;
      this.w.telegraph.zone(prop.x - wdt, this.floorY - P.topple.height, wdt, P.topple.height, TELL.umbra, 0.15 + k * 0.55, this.propT * 0.01, -1);
    }
    if (k >= 1) {
      this.propState = 'act';
      this.propT = 0;
      if (prop.id === 'orrery') this.flingPlanets(prop);
      if (prop.id === 'bookcase') {
        playSfx(VESPER_SFX.splinter, 1, 0.5);
        this.scene.tweens.add({ targets: this, bookAngle: -Math.PI / 2, duration: P.topple.ms, ease: 'Quad.In', onComplete: () => this.w.fx.shake(FX.shakeMedium, 250) });
      }
    }
  }

  private propActing(prop: Prop, dtMs: number): void {
    const P = U.possession;
    if (prop.id === 'telescope') {
      // The slam: fast down (eased in), then it lies there a moment before it lifts.
      const slamMs = P.sweep.ms * 0.45;
      const k = Math.min(1, this.propT / slamMs);
      this.tubeAngle = this.sweepFrom + (this.sweepTo - this.sweepFrom) * k * k;
      const px = prop.x;
      const py = this.floorY - 80;
      // The far half of the tube is what hurts, as it comes down and just after it lands.
      this.sweep.harmful = k > 0.55 && this.propT < slamMs + 220;
      this.sweep.x = px + Math.cos(this.tubeAngle) * TUBE_LEN * 0.72;
      this.sweep.y = py + Math.sin(this.tubeAngle) * TUBE_LEN * 0.72;
      if (k >= 1 && !this.slammed) {
        this.slammed = true;
        this.w.fx.shake(FX.shakeMedium, 250);
        this.w.fx.burst('dust', px + Math.cos(this.tubeAngle) * TUBE_LEN, this.floorY - 4, 12);
        playSfx(VESPER_SFX.splinter, 1, 0.5);
      }
      if (this.propT >= P.sweep.ms) this.endPropAct();
    } else if (prop.id === 'orrery') {
      if (this.propT >= 400) {
        this.orrery.play('idle', true);
        this.endPropAct();
      }
    } else {
      const down = this.propT >= P.topple.ms * 0.8 && this.propT < P.topple.ms + 260;
      this.topple.harmful = down;
      this.topple.x = prop.x - P.topple.width / 2;
      this.topple.y = this.floorY - P.topple.height / 2;
      if (this.propT >= P.topple.ms + P.topple.standMs) {
        this.scene.tweens.add({ targets: this, bookAngle: 0, duration: 500 });
        this.endPropAct();
      }
    }
    void dtMs;
  }

  private endPropAct(): void {
    this.propState = 'idle';
    this.slammed = false;
    this.sweep.harmful = false;
    this.topple.harmful = false;
    const r = U.possession.actEveryMs;
    this.propNextAt = this.w.now + pace.rest(r[0] + Math.random() * (r[1] - r[0]));
    if (this.inProp?.id === 'telescope') this.scene.tweens.add({ targets: this, tubeAngle: -1.75, duration: 600 });
  }

  private flingPlanets(prop: Prop): void {
    const P = U.possession.planets;
    const p = this.w.player;
    const y0 = this.floorY - 60;
    for (let i = 0; i < P.count; i++) {
      const tx = p.x + (i - 1) * 50;
      const dx = tx - prop.x;
      const t = Math.max(0.45, Math.min(1.3, Math.abs(dx) / P.speed));
      const vx = dx / t;
      const vy = (this.floorY - 6 - y0) / t - 0.5 * P.gravity * t;
      this.w.projectiles.spawn('planet', 'enemy', prop.x, y0, vx, vy, P.damage, 2400, 5, { gravity: P.gravity });
    }
    playSfx(VESPER_SFX.clank, 1, 0.7);
  }

  private syncProps(dtMs = 0): void {
    const t = this.props[0];
    t.part.on = this.stage === 1 && this.state === 'possess' && this.inProp?.id === 'telescope';
    t.part.x = t.x;
    t.part.y = this.floorY - 50;
    this.tubeImg.setRotation(this.tubeAngle);
    const o = this.props[1];
    o.part.on = this.stage === 1 && this.state === 'possess' && this.inProp?.id === 'orrery';
    o.part.x = o.x;
    o.part.y = this.floorY - 35;
    const b = this.props[2];
    b.part.on = this.stage === 1 && this.state === 'possess' && this.inProp?.id === 'bookcase' && this.bookAngle > -0.3;
    b.part.x = b.x;
    b.part.y = this.floorY - 38;
    this.bookcase.setRotation(this.bookAngle);
    // The possessed thing is tinted with him.
    const worn = this.state === 'possess' ? (this.inProp?.id ?? null) : null;
    this.tubeImg.setTint(worn === 'telescope' ? POSSESSED_TINT : 0xffffff);
    this.telescopeImg.setTint(worn === 'telescope' ? POSSESSED_TINT : 0xffffff);
    this.bookcase.setTint(worn === 'bookcase' ? POSSESSED_TINT : 0xffffff);
    this.orrery.setTint(worn === 'orrery' ? POSSESSED_TINT : -1, Phaser.TintModes.MULTIPLY);
    this.orrery.update(dtMs);
    this.crankPart.on = this.stage === 2 && this.alive;
    this.crankPart.x = this.crankX;
    this.crankPart.y = this.floorY - 30;
    this.mirrorPart.on = this.stage === 2 && this.alive;
    this.mirrorPart.x = this.mirrorX;
    this.mirrorPart.y = this.floorY - 30;
  }

  // ------------------------------------------------------------ Stage 3: FIRST LIGHT

  private startCover(): void {
    this.covering = true;
    this.set('cover');
    this.w.threat(this.w.now + U.firstLight.coverTellMs);
    this.w.dialogue?.([{ who: 'umbra', text: UMBRA_COVER_TAUNTS[this.count % UMBRA_COVER_TAUNTS.length], ms: 1400 }], () => undefined);
    playSfx(VESPER_SFX.scream, 0.6, 0.7);
  }

  private updateCover(dtMs: number): void {
    const F = U.firstLight;
    const k = Math.min(1, this.stateT / F.coverTellMs);
    // He climbs into the beam and spreads himself over it, his shard open underneath.
    this.x += (this.slitX - this.x) * Math.min(1, dtMs / 200);
    this.y = this.floorY - U.hover - 50 * k;
    this.clip = 'cover';
    if (this.stateT >= F.coverTellMs) {
      this.open = Math.max(0, this.open - (F.coverClose * dtMs) / F.coverMs);
      this.w.lighting.add(this.x, this.y - 30, 40, 0x7dff5a, 0.9);
    }
    if (this.stateT >= F.coverTellMs + F.coverMs) {
      this.covering = false;
      this.nextCoverAt = this.w.now + pace.rest(F.coverEveryMs[0] + Math.random() * (F.coverEveryMs[1] - F.coverEveryMs[0]));
      this.toIdle(500);
    }
  }

  private updateSun(dtMs: number): void {
    const F = U.firstLight;
    // The shutters slide apart as the slit opens; the beam falls through it.
    const gap = 6 + this.open * 30;
    this.shutters[0].setX(this.slitX - gap);
    this.shutters[1].setX(this.slitX + gap);
    const bw = this.covering && this.stateT >= F.coverTellMs ? 0 : beamWidth(this.open);
    const bottom = this.covering ? this.y - 80 : this.floorY;
    this.beamImg.setAlpha(bw > 0 ? Math.min(1, bw / 30) * vesperEnv.dawn : 0).setScale(bw / 40, (bottom - SLIT_TOP) / 256);
    if (bw > 0) {
      this.w.lighting.add(this.slitX, this.floorY - 40, 40 + bw, 0xffe8b0, 1);
      // He burns in it.
      if (this.alive && this.inBeam()) {
        this.burn(F.beamBurnDps, dtMs);
        this.clip = 'burn';
        if (Math.random() < 0.02) playSfx(VESPER_SFX.burn, 0.5, 1.4);
      }
    }
    // Diamondhead's shield in the beam throws the sun where he faces.
    const mirror = this.w.playerMirror?.();
    const p = this.w.player;
    if (mirror && bw > 0 && this.rayLeft <= 0 && this.w.now >= this.rayReadyAt && Math.abs(p.x - this.slitX) < bw / 2 + 6) {
      this.fireRay(mirror.x >= p.x ? 1 : -1, p.x, true);
    }
    if (this.rayLeft > 0) {
      this.rayLeft -= dtMs;
      const k = Math.max(0, this.rayLeft / F.rayMs);
      const len = this.rayDir > 0 ? this.right - this.rayX : this.rayX - this.left;
      const cy = this.floorY - F.rayHeight / 2 - 4;
      this.rayImg.setVisible(true).setPosition(this.rayX, cy).setRotation(this.rayDir > 0 ? -Math.PI / 2 : Math.PI / 2).setScale((F.rayHeight / 40) * (0.6 + 0.4 * k), len / 256).setAlpha(0.95 * k);
      for (let x = 0; x < len; x += 60) this.w.lighting.add(this.rayX + this.rayDir * x, cy, 46, 0xfff2c8, k);
      const along = (this.x - this.rayX) * this.rayDir;
      if (this.alive && !this.covering && along > 0 && along < len && this.state !== 'possess') {
        this.burn(F.rayDps, dtMs);
        this.clip = 'burn';
        if (this.rayFromShield) {
          this.rayFromShield = false;
          this.w.achievement?.('first-light');
          this.w.fx.popText(this.x, this.floorY - 140, 'FIRST LIGHT!', 0xffe08a);
        }
      }
      if (this.rayLeft <= 0) this.rayImg.setVisible(false);
    }
  }

  // ------------------------------------------------------------ The end

  private die(): void {
    this.set('dying');
    this.w.cancelThreat();
    this.lash.harmful = false;
    this.ring.harmful = false;
    this.sweep.harmful = false;
    this.topple.harmful = false;
    this.leaveProp();
    this.covering = false;
    this.alpha = 1;
    // The dome swings wide open and the sun floods in.
    this.open = 1;
    this.stage = 2;
    vesperEnv.stormOff = true;
    vesperEnv.sunUntil = Infinity;
    this.scene.tweens.add({ targets: vesperEnv, dawn: 1, duration: 1600 });
    this.w.fx.shake(FX.shakeHeavy, 600);
    playSfx(VESPER_SFX.scream, 1, 0.6);
    playSfx(VESPER_SFX.burn, 1, 0.8);
  }

  private updateDying(): void {
    const t = this.stateT;
    this.clip = t < 900 ? 'burn' : 'defeat';
    // He burns down to a wisp that slips into a crack in the floor.
    if (t >= 900) {
      const k = Math.min(1, (t - 900) / (U.dyingMs - 900));
      this.y = this.floorY - U.hover + 40 * k;
      this.alpha = 1 - k * 0.9;
      if (Math.random() < 0.3) this.w.fx.burst('ghost', this.x, this.y - 30, 2);
    }
    if (t >= U.dyingMs) {
      this.alpha = 0;
      this.w.fx.burst('ghost', this.x, this.floorY - 6, 16);
      this.set('dead');
      this.w.onDefeated(this.x, this.floorY - 40);
    }
  }

  private onCue(cue: string): void {
    if (this.alive) return;
    if (cue === 'max' && !this.maxIn) {
      // Max walks in from the dome's door, off the radio at last.
      this.maxIn = true;
      this.max.place(this.left - 2 * TILE, this.floorY);
      this.max.runTo(this.w.player.x - 50, U.maxWalk, () => this.max.face(1), 'walk');
    } else if (cue === 'red') {
      // The watch turns red and starts counting.
      this.redLeft = 6000;
      const p = this.w.player;
      this.w.fx.popText(p.x, p.y - 50, '71:59:59', PALETTE.enemy);
      for (let i = 0; i < 3; i++) this.scene.time.delayedCall(i * 380, () => playSfx('beep', 0.8, 1.4));
    }
  }

  // ------------------------------------------------------------ Drawing

  private syncBody(): void {
    const b = this.body;
    const out = this.state === 'dive' || this.state === 'possess' || this.state === 'intro' || this.state === 'transition';
    b.on = this.alive && !out;
    // He only hurts to touch when he's solid and on the attack (never while spent, dazed or burning).
    b.harmful = b.on && this.state !== 'spent' && this.state !== 'dazed' && this.state !== 'hidden' && !(this.state === 'act' && this.move === 'scream') && this.clip !== 'burn';
    if (this.state === 'act' && this.move === 'rush') b.harmful = true;
    b.x = this.x;
    b.y = this.y - U.body.height / 2;
  }

  private render(dtMs: number): void {
    const a = this.actor;
    const c = a.container;
    c.setPosition(this.x, this.y).setAlpha(this.alpha);
    c.scaleX = U.scale * (this.facing < 0 ? -1 : 1);
    c.scaleY = U.scale;
    if (a.clipName !== this.clip) a.play(this.clip);
    a.update(dtMs);
    a.setTint(this.flashLeft > 0 ? 0xffffff : -1, this.flashLeft > 0 ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    // His corona lights the dark round him (more as he screams).
    if (this.alive && this.alpha > 0.3) this.w.lighting.add(this.x, this.y - U.body.height * 0.95, 34, this.state === 'tell' && this.move === 'scream' ? 0xff4a5a : 0xb8a0ff, 0.7 * this.alpha);
    if (this.redLeft > 0) {
      this.redLeft -= dtMs;
      const p = this.w.player;
      this.w.lighting.add(p.x, p.centerY, 30 + Math.sin(this.w.now * 0.02) * 8, PALETTE.enemy, 1);
    }
    this.max.update(dtMs);
  }
}
