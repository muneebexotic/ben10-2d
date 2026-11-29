import Phaser from 'phaser';
import { DEPTH, FX } from '../config/constants';
import { PALETTE as P } from '../config/palette';
import { TEX } from '../scenes/preload/assetKeys';
import type { Lighting } from './Lighting';
import type { TimeController } from './TimeController';
import { a11y, shakeCamera } from './Accessibility';
import { quality } from './Quality';
import { perf } from './PerfSwitches';
import { frameScale } from './Pacing';
import { pixelText } from '../ui/text';
import { FONT_SIZE } from '../ui/PixelFont';

export type BurstKind =
  | 'spark'
  | 'fire'
  | 'smoke'
  | 'green'
  | 'debris'
  | 'red'
  | 'blue'
  | 'dust'
  | 'splash'
  | 'ember'
  | 'leaf'
  | 'gold'
  | 'white'
  | 'magma'
  | 'slime'
  | 'stink'
  | 'goo'
  | 'mutagen'
  | 'sense'
  | 'circuit'
  | 'volt'
  | 'pixel'
  | 'crystal'
  | 'ghost'
  | 'scan'
  | 'mana'
  | 'stone'
  | 'bubble';

type EmitterConfig = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;

const PRESETS: Record<BurstKind, { texture: string; config: EmitterConfig; depth?: number }> = {
  spark: {
    texture: TEX.spark,
    config: { lifespan: { min: 180, max: 380 }, speed: { min: 80, max: 240 }, scale: { start: 1, end: 0 }, gravityY: 400, color: [P.white, P.fire1, P.fire2], blendMode: 'ADD' },
  },
  fire: {
    texture: TEX.soft,
    config: { lifespan: { min: 250, max: 520 }, speed: { min: 20, max: 110 }, scale: { start: 0.9, end: 0 }, gravityY: -120, color: [P.fire0, P.fire1, P.fire2, P.fire3, P.fire4], colorEase: 'quad.out', blendMode: 'ADD' },
  },
  magma: {
    texture: TEX.px,
    config: { lifespan: { min: 300, max: 700 }, speed: { min: 60, max: 200 }, scale: { start: 1.5, end: 0.5 }, gravityY: 500, color: [P.fire0, P.fire2, P.fire3], blendMode: 'ADD' },
  },
  smoke: {
    texture: TEX.smoke,
    config: { lifespan: { min: 600, max: 1100 }, speed: { min: 10, max: 50 }, scale: { start: 0.6, end: 2 }, alpha: { start: 0.45, end: 0 }, gravityY: -30, tint: 0x3a3848 },
    depth: DEPTH.fx - 1,
  },
  green: {
    texture: TEX.soft,
    config: { lifespan: { min: 300, max: 700 }, speed: { min: 40, max: 220 }, scale: { start: 0.7, end: 0 }, color: [P.white, P.omnitrixGlow, P.omnitrix, P.omnitrixDark], blendMode: 'ADD' },
  },
  debris: {
    texture: TEX.debrisBits,
    config: { frame: [0, 1, 2, 3], lifespan: { min: 500, max: 900 }, speed: { min: 60, max: 220 }, angle: { min: 200, max: 340 }, gravityY: 600, rotate: { min: -360, max: 360 }, scale: { start: 1, end: 0.6 } },
  },
  red: {
    texture: TEX.spark,
    config: { lifespan: { min: 180, max: 400 }, speed: { min: 60, max: 200 }, scale: { start: 1, end: 0 }, gravityY: 200, color: [P.white, P.enemyGlow, P.enemy], blendMode: 'ADD' },
  },
  blue: {
    texture: TEX.spark,
    config: { lifespan: { min: 250, max: 600 }, speed: { min: 40, max: 200 }, scale: { start: 1.2, end: 0 }, color: [P.white, P.jammer, P.jammerDark], blendMode: 'ADD' },
  },
  dust: {
    texture: TEX.smoke,
    config: { lifespan: { min: 250, max: 450 }, speed: { min: 15, max: 60 }, angle: { min: 180, max: 360 }, scale: { start: 0.35, end: 0.9 }, alpha: { start: 0.5, end: 0 }, tint: 0x8a7a8a, gravityY: -10 },
  },
  splash: {
    texture: TEX.px,
    config: { lifespan: { min: 300, max: 600 }, speed: { min: 60, max: 180 }, angle: { min: 230, max: 310 }, gravityY: 700, scale: { start: 1.5, end: 0.5 }, color: [P.white, P.water2, P.water1] },
  },
  ember: {
    texture: TEX.ember,
    config: { lifespan: { min: 600, max: 1400 }, speed: { min: 10, max: 40 }, angle: { min: 240, max: 300 }, scale: { start: 1, end: 0 }, gravityY: -25, color: [P.fire0, P.fire1, P.fire2, P.fire3], blendMode: 'ADD' },
  },
  leaf: {
    texture: TEX.leaf,
    config: { lifespan: { min: 800, max: 1400 }, speed: { min: 30, max: 90 }, gravityY: 80, rotate: { min: -180, max: 180 }, color: [P.grass1, P.grass0, P.grass2] },
  },
  gold: {
    texture: TEX.spark,
    config: { lifespan: { min: 300, max: 800 }, speed: { min: 30, max: 160 }, scale: { start: 1.3, end: 0 }, color: [P.white, P.gold, P.goldDark], blendMode: 'ADD' },
  },
  white: {
    texture: TEX.soft,
    config: { lifespan: { min: 200, max: 400 }, speed: { min: 60, max: 180 }, scale: { start: 0.5, end: 0 }, blendMode: 'ADD' },
  },
  // Stinkfly's goo: sticky blobs that drip.
  slime: {
    texture: TEX.px,
    config: { lifespan: { min: 300, max: 700 }, speed: { min: 30, max: 140 }, gravityY: 520, scale: { start: 1.6, end: 0.6 }, color: [P.slime, P.slime, P.slimeDark] },
  },
  // Stink clouds: slow, wobbling green-yellow puffs.
  stink: {
    texture: TEX.smoke,
    config: { lifespan: { min: 700, max: 1300 }, speed: { min: 6, max: 30 }, scale: { start: 0.5, end: 1.8 }, alpha: { start: 0.55, end: 0 }, gravityY: -12, tint: [0xa8c43a, 0x7f9a2a, 0xc8d84a] },
    depth: DEPTH.fx - 1,
  },
  // Mutant creatures pop into goo (no explosions: they're animals).
  goo: {
    texture: TEX.px,
    config: { lifespan: { min: 350, max: 800 }, speed: { min: 60, max: 210 }, angle: { min: 190, max: 350 }, gravityY: 640, scale: { start: 2, end: 0.6 }, color: [P.mutagenGlow, P.mutagen, P.mutagenDark] },
  },
  mutagen: {
    texture: TEX.soft,
    config: { lifespan: { min: 300, max: 800 }, speed: { min: 10, max: 70 }, scale: { start: 0.6, end: 0 }, gravityY: -40, color: [P.mutagenGlow, P.mutagen, P.mutagenDark], blendMode: 'ADD' },
  },
  // Wildmutt's senses: warm motes drifting off whatever he picks up.
  sense: {
    texture: TEX.spark,
    config: { lifespan: { min: 400, max: 900 }, speed: { min: 8, max: 40 }, scale: { start: 1, end: 0 }, gravityY: -30, color: [P.white, 0xffd08a, 0xff9a3c], blendMode: 'ADD' },
  },
  // Upgrade's nanotech: square green bits that skitter off and blink out.
  circuit: {
    texture: TEX.px,
    config: { lifespan: { min: 200, max: 520 }, speed: { min: 50, max: 190 }, scale: { start: 1.4, end: 0.4 }, gravityY: 120, color: [P.white, P.upgradeGlow, P.upgrade, P.upgradeDark], blendMode: 'ADD' },
  },
  // Kevin's stolen power: crackling purple sparks.
  volt: {
    texture: TEX.spark,
    config: { lifespan: { min: 140, max: 360 }, speed: { min: 90, max: 260 }, scale: { start: 1.2, end: 0 }, color: [P.white, P.kevin, P.kevinDark], blendMode: 'ADD' },
  },
  // Diamondhead: glints of crystal that fall and sparkle out.
  crystal: {
    texture: TEX.px,
    config: { lifespan: { min: 280, max: 680 }, speed: { min: 50, max: 200 }, scale: { start: 1.6, end: 0.4 }, gravityY: 360, color: [P.white, P.diamondheadGlow, P.diamondhead, P.diamondheadDark], blendMode: 'ADD' },
  },
  // Ghostfreak: cold wisps that drift up and fade.
  ghost: {
    texture: TEX.smoke,
    config: { lifespan: { min: 500, max: 1000 }, speed: { min: 6, max: 34 }, scale: { start: 0.4, end: 1.3 }, alpha: { start: 0.5, end: 0 }, gravityY: -22, tint: [P.ghostfreakGlow, P.ghostfreak, 0xc8a8ff] },
    depth: DEPTH.fx - 1,
  },
  // Grey Matter's ANALYZE: green data bits that zip outward and blink off.
  scan: {
    texture: TEX.px,
    config: { lifespan: { min: 180, max: 420 }, speed: { min: 70, max: 220 }, scale: { start: 1.2, end: 0.4 }, color: [P.white, P.greymatterGlow, P.greymatter, P.greymatterDark], blendMode: 'ADD' },
  },
  // Gwen's magic (and Hex's): pink motes of mana that swirl up and fade.
  // Bubbles under water: they wobble up and fade.
  bubble: {
    texture: TEX.bubble,
    config: { lifespan: { min: 500, max: 1100 }, speedX: { min: -14, max: 14 }, speedY: { min: -50, max: -20 }, gravityY: -70, scale: { start: 0.7, end: 1.1 }, alpha: { start: 0.85, end: 0 }, tint: 0xd8f4ff },
  },
  mana: {
    texture: TEX.spark,
    config: { lifespan: { min: 300, max: 760 }, speed: { min: 30, max: 140 }, scale: { start: 1.3, end: 0 }, gravityY: -60, color: [P.white, P.manaGlow, P.mana, P.manaDark], blendMode: 'ADD' },
  },
  // Charmcaster's rock creatures: pink-grey grit and pebbles that fall.
  stone: {
    texture: TEX.px,
    config: { lifespan: { min: 260, max: 620 }, speed: { min: 50, max: 190 }, scale: { start: 1.6, end: 0.8 }, gravityY: 520, color: [0xd8b8b0, 0xa88a86, 0x7a605e, 0x4a3a3a] },
  },
  // Arcade pixels: chunky squares in every screen colour (an arcade cabinet's GAME OVER).
  pixel: {
    texture: TEX.px,
    config: { lifespan: { min: 300, max: 700 }, speed: { min: 60, max: 220 }, scale: { start: 2, end: 1 }, gravityY: 260, color: [P.neonPink, P.neonBlue, P.gold, P.omnitrix, P.white] },
  },
};

type Pooled = Phaser.GameObjects.Image;

/** Particles, sprite flashes, rings, screen shake and hit-stop in one place. */
export class Fx {
  private readonly emitters = new Map<BurstKind, Phaser.GameObjects.Particles.ParticleEmitter>();
  private readonly pool: Pooled[] = [];
  private readonly cracks: Pooled[] = [];
  private readonly texts: Phaser.GameObjects.BitmapText[] = [];
  /** Ropes drawn this frame (Bramble's vine): cleared before every update. */
  private ropes: Phaser.GameObjects.Graphics | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly lighting: Lighting,
    private readonly time: TimeController,
  ) {
    const clearRopes = () => this.ropes?.clear();
    scene.events.on(Phaser.Scenes.Events.PRE_UPDATE, clearRopes);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.PRE_UPDATE, clearRopes));
    for (const kind of Object.keys(PRESETS) as BurstKind[]) {
      const preset = PRESETS[kind];
      const emitter = scene.add.particles(0, 0, preset.texture, { ...preset.config, emitting: false });
      emitter.setDepth(preset.depth ?? DEPTH.fx);
      this.emitters.set(kind, emitter);
    }
  }

  /** Particle counts shrink automatically on devices that can't hold the frame rate. */
  burst(kind: BurstKind, x: number, y: number, count: number): void {
    if (!perf.particles) return;
    const n = quality.scaleCount(count);
    if (n > 0) this.emitters.get(kind)?.explode(n, x, y);
  }

  /** A few particles every call; use for trails. */
  trail(kind: BurstKind, x: number, y: number, count = 1): void {
    if (!perf.particles) return;
    const n = quality.scaleCount(count);
    if (n > 0) this.emitters.get(kind)?.emitParticleAt(x, y, n);
  }

  /**
   * A trail emitted every frame: `count` particles per 60 Hz frame, so the same
   * number per second at any refresh rate (and exactly `trail` at 60 Hz).
   */
  stream(kind: BurstKind, x: number, y: number, count = 1): void {
    if (!perf.particles) return;
    const n = quality.scaleCount(count * frameScale());
    if (n > 0) this.emitters.get(kind)?.emitParticleAt(x, y, n);
  }

  setTimeScale(scale: number): void {
    for (const e of this.emitters.values()) e.timeScale = scale;
  }

  shake(intensity: number, durationMs = 180): void {
    shakeCamera(this.scene.cameras.main, durationMs, intensity);
  }

  hitStop(ms: number): void {
    this.time.hitStop(ms);
  }

  light(x: number, y: number, radius: number, color: number, durationMs: number, intensity = 1): void {
    this.lighting.flash(x, y, radius, color, durationMs, intensity);
  }

  /** Expanding ring (shockwaves, transform pulse, pickups). */
  ring(x: number, y: number, color: number, toRadius: number, durationMs: number, alpha = 0.9): void {
    const img = this.take(TEX.ring, x, y, color, DEPTH.fx);
    img.setScale(0.1).setAlpha(alpha);
    this.scene.tweens.add({
      targets: img,
      scale: (toRadius * 2) / 64,
      alpha: 0,
      duration: durationMs,
      ease: 'Cubic.easeOut',
      onComplete: () => this.release(img),
    });
  }

  /** Soft additive bloom that pops and fades. */
  flash(x: number, y: number, color: number, radius: number, durationMs: number, alpha = 1): void {
    if (!perf.fx) return;
    const img = this.take(TEX.light, x, y, color, DEPTH.fxTop);
    img.setScale((radius * 2) / 64 * 0.4).setAlpha(alpha);
    this.scene.tweens.add({
      targets: img,
      scale: (radius * 2) / 64,
      alpha: 0,
      duration: durationMs,
      ease: 'Quad.easeOut',
      onComplete: () => this.release(img),
    });
  }

  rays(x: number, y: number, color: number, radius: number, durationMs: number): void {
    if (!perf.fx) return;
    const img = this.take(TEX.rays, x, y, color, DEPTH.fx);
    img.setScale(0.2).setAlpha(1).setAngle(Math.random() * 360);
    this.scene.tweens.add({
      targets: img,
      scale: (radius * 2) / 128,
      angle: img.angle + 40,
      alpha: 0,
      duration: durationMs,
      ease: 'Cubic.easeOut',
      onComplete: () => this.release(img),
    });
  }

  slowMo(scale: number, durationMs: number, recoverMs = 250): void {
    this.time.slowMo(scale, durationMs, recoverMs);
  }

  /** Floating world text that rises and fades (pooled). */
  popText(x: number, y: number, text: string, color: number, scale = 1): void {
    let t = this.texts.find((it) => !it.visible);
    if (!t) {
      t = pixelText(this.scene, 0, 0, '', { originX: 0.5, originY: 1, depth: DEPTH.worldUi });
      this.texts.push(t);
    }
    const label = t;
    // The pixel font only reads at whole-number sizes (1.4x turned WRECKED! into noise): words rest at 1x or 2x.
    const size = scale > 1 ? 2 : 1;
    label.setText(text).setPosition(Math.round(x), Math.round(y)).setTint(color).setFontSize(FONT_SIZE * size).setAlpha(1).setScale(1.6).setVisible(true);
    this.scene.tweens.add({ targets: label, scale: 1, duration: 140, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: label,
      y: y - 20,
      alpha: 0,
      delay: 260,
      duration: 520,
      ease: 'Quad.easeIn',
      onComplete: () => label.setVisible(false),
    });
  }

  /** A speed line that shoots backwards from (x, y): `dir` is the way the runner is moving. */
  speedLine(x: number, y: number, dir: 1 | -1, color: number): void {
    const img = this.take(TEX.streak, x, y, color, DEPTH.fx);
    img.setOrigin(dir > 0 ? 1 : 0, 0.5).setFlipX(dir < 0).setScale(0.4, 1).setAlpha(0.9);
    this.scene.tweens.add({
      targets: img,
      x: x - dir * (30 + Math.random() * 30),
      scaleX: 1 + Math.random() * 0.8,
      alpha: 0,
      duration: 160 + Math.random() * 80,
      ease: 'Quad.easeOut',
      onComplete: () => {
        img.setOrigin(0.5, 0.5).setFlipX(false);
        this.release(img);
      },
    });
  }

  /** A straight beam that flares and fades: a white core inside a coloured glow (lasers, Kevin's absorb). */
  beam(x0: number, y0: number, x1: number, y1: number, color: number, width: number, ms: number): void {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    // The whitePx texture is 4x4: scale it into a line `len` long.
    for (const [tint, w, alpha] of [[color, width * 2.2, 0.55], [P.white, Math.max(1, width * 0.6), 1]] as const) {
      const img = this.take(TEX.whitePx, mx, my, tint, DEPTH.fxTop);
      img.setRotation(angle).setScale(len / 4, w / 4).setAlpha(alpha);
      this.scene.tweens.add({
        targets: img,
        alpha: 0,
        scaleY: (w * 0.3) / 4,
        duration: ms,
        ease: 'Quad.easeIn',
        onComplete: () => {
          img.setRotation(0);
          this.release(img);
        },
      });
    }
  }

  /**
   * A rope for this frame only (Bramble's vine): a dark outline, a coloured core and a few leaves along a slight
   * sag. Call it every frame the rope should show.
   */
  rope(x0: number, y0: number, x1: number, y1: number, color: number, width: number): void {
    if (!this.ropes) this.ropes = this.scene.add.graphics().setDepth(DEPTH.player - 1);
    const g = this.ropes;
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + Math.min(6, Math.hypot(x1 - x0, y1 - y0) * 0.04);
    for (const [w, c] of [[width + 2, 0x1a1422], [width, color]] as const) {
      g.lineStyle(w, c, 1).beginPath().moveTo(x0, y0);
      g.lineTo(mx, my).lineTo(x1, y1).strokePath();
    }
    g.fillStyle(0x8ae86a, 1);
    for (const t of [0.3, 0.55, 0.8]) {
      const lx = t < 0.5 ? x0 + (mx - x0) * t * 2 : mx + (x1 - mx) * (t - 0.5) * 2;
      const ly = t < 0.5 ? y0 + (my - y0) * t * 2 : my + (y1 - my) * (t - 0.5) * 2;
      g.fillEllipse(lx + 1.5, ly, 3, 1.6);
    }
  }

  /** A crack decal on the ground that lingers, then fades. */
  crack(x: number, feetY: number, size: number): void {
    let img = this.cracks.find((c) => !c.visible);
    if (!img) {
      if (this.cracks.length >= FX.maxCracks) img = this.cracks.shift();
      else img = this.scene.add.image(0, 0, TEX.crack);
      if (!img) return;
      this.cracks.push(img);
    } else {
      this.cracks.splice(this.cracks.indexOf(img), 1);
      this.cracks.push(img);
    }
    this.scene.tweens.killTweensOf(img);
    const k = 0.5 + size * 0.9;
    img.setPosition(x, feetY - 1).setOrigin(0.5, 0).setScale(k * (Math.random() < 0.5 ? -1 : 1), Math.min(1.3, k)).setAlpha(1).setVisible(true).setDepth(DEPTH.terrain + 2);
    this.scene.tweens.add({ targets: img, alpha: 0, delay: FX.crackLingerMs, duration: 700, onComplete: () => img.setVisible(false) });
  }

  /** Crystal spikes burst out of the ground either side of `x`, hold a moment and crumble (Diamondhead). */
  spikes(x: number, feetY: number, radius: number, color: number): void {
    const count = Math.max(4, Math.round(radius / 12));
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dx = side * (8 + (Math.floor(i / 2) / Math.ceil(count / 2)) * radius);
      const img = this.take(TEX.crystalSpike, x + dx, feetY + 2, color, DEPTH.props + 1);
      img.setFrame(i % 3).setBlendMode(Phaser.BlendModes.NORMAL).setOrigin(0.5, 1).setScale(1, 0.1).setAlpha(1).setFlipX(side < 0);
      this.scene.tweens.add({ targets: img, scaleY: 0.8 + Math.random() * 0.5, duration: 90, delay: Math.abs(dx) * 0.8, ease: 'Back.easeOut' });
      this.scene.tweens.add({
        targets: img,
        alpha: 0,
        scaleY: 0.2,
        delay: 420 + Math.abs(dx) * 0.8,
        duration: 260,
        ease: 'Quad.easeIn',
        onComplete: () => {
          img.setFrame(0).setOrigin(0.5, 0.5).setFlipX(false);
          this.release(img);
        },
      });
    }
  }

  /**
   * The picture tears for a moment (Ghostfreak arriving): bars of the view
   * jump sideways in ghostly colours and the camera twitches. With Reduce
   * Flashing it's a single soft shimmer instead.
   */
  glitch(ms: number): void {
    if (!perf.fx) return;
    const cam = this.scene.cameras.main;
    const v = cam.worldView;
    const soft = a11y.reduceFlashing;
    const bars = soft ? 1 : 5;
    for (let i = 0; i < bars; i++) {
      const h = soft ? v.height : 6 + Math.random() * 22;
      const y = soft ? v.centerY : v.y + Math.random() * v.height;
      const img = this.take(TEX.whitePx, v.centerX + (soft ? 0 : (Math.random() - 0.5) * 30), y, i % 2 === 0 ? P.ghostfreak : P.ghostfreakEye, DEPTH.fxTop + 2);
      img.setScale(v.width / 4, h / 4).setAlpha(soft ? 0.12 : 0.22);
      this.scene.tweens.add({
        targets: img,
        x: img.x + (soft ? 0 : (Math.random() - 0.5) * 60),
        alpha: 0,
        delay: soft ? 0 : Math.random() * ms * 0.5,
        duration: soft ? ms : ms * 0.5,
        ease: soft ? 'Sine.easeInOut' : 'Stepped',
        easeParams: soft ? undefined : [3],
        onComplete: () => this.release(img),
      });
    }
    if (!soft) this.shake(FX.shakeLight, ms * 0.6);
  }

  /** Composite explosion: the workhorse for drone deaths and big hits. */
  explosion(x: number, y: number, size: 'small' | 'medium' | 'big'): void {
    const k = size === 'small' ? 1 : size === 'medium' ? 1.7 : 3;
    this.burst('fire', x, y, Math.round(14 * k));
    this.burst('spark', x, y, Math.round(10 * k));
    this.burst('smoke', x, y, Math.round(5 * k));
    this.burst('debris', x, y, Math.round(5 * k));
    this.flash(x, y, P.fire1, 18 * k, 260);
    this.ring(x, y, P.fire2, 22 * k, 300, 0.7);
    this.light(x, y, 70 * k, P.fire2, 360 + 120 * k, 1);
    this.shake(size === 'small' ? FX.shakeLight : size === 'medium' ? FX.shakeMedium : FX.shakeHeavy, 150 + 80 * k);
  }

  /** A mutant creature bursting: goo, a green flash and a puff of mutagen (the animal version of an explosion). */
  splat(x: number, y: number, size: 'small' | 'medium' | 'big'): void {
    const k = size === 'small' ? 1 : size === 'medium' ? 1.7 : 3;
    this.burst('goo', x, y, Math.round(16 * k));
    this.burst('mutagen', x, y, Math.round(8 * k));
    this.burst('smoke', x, y, Math.round(2 * k));
    this.flash(x, y, P.mutagenGlow, 14 * k, 220);
    this.ring(x, y, P.mutagen, 20 * k, 280, 0.6);
    this.light(x, y, 60 * k, P.mutagen, 320 + 100 * k, 0.9);
    this.shake(size === 'small' ? FX.shakeLight : size === 'medium' ? FX.shakeMedium : FX.shakeHeavy, 120 + 70 * k);
  }

  private take(texture: string, x: number, y: number, tint: number, depth: number): Pooled {
    let img = this.pool.pop();
    if (!img) img = this.scene.add.image(0, 0, texture);
    img.setTexture(texture).setPosition(x, y).setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth).setVisible(true).setActive(true);
    return img;
  }

  private release(img: Pooled): void {
    img.setVisible(false).setActive(false);
    this.pool.push(img);
  }
}
