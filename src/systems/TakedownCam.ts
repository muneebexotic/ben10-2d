import Phaser from 'phaser';
import { TAKEDOWN_CAM } from '../config/keep';

/** The last takedown's frames, for the pause menu's TAKEDOWN CAM (a three-panel strip). */
export interface TakedownReplay {
  /** A canvas texture: the slots side by side, named `f0`... (`f0` the SNEAK frame, then the takedown's). */
  key: string;
  /** The slots to play, in order: the SNEAK frame, the hit and him lying there; or the hit, a beat later and him lying there. */
  order: readonly string[];
  /** Whether the strip opens on the SNEAK frame. */
  sneak: boolean;
  frames: number;
  frameW: number;
  frameH: number;
  /** Which takedown of the run it was. */
  count: number;
}

let current: TakedownReplay | null = null;

/** The last complete takedown replay this run, or null. */
export function takedownReplay(): TakedownReplay | null {
  return current;
}

/**
 * Chapter 10's takedown cam: when a guard goes down silently, three frames of
 * the screen round the spot (the hit, a beat later, him lying there) are read
 * straight off the frame buffer into one reused canvas: no image encoding, no
 * new texture per takedown, nothing per frame between takedowns. The pause
 * menu plays them back; SAVE PICTURE makes a PNG of the strip then.
 */
export class TakedownCam {
  private texture: Phaser.Textures.CanvasTexture | null = null;
  private pixels: Uint8Array | null = null;
  private image: ImageData | null = null;
  private fw = 0;
  private fh = 0;
  private startedAt = 0;
  private next = -1;
  private count = 0;
  private wx = 0;
  private wy = 0;
  private listening = false;
  /** A SNEAK frame is wanted on the next frame drawn (and when the last one was taken, where). */
  private preWanted = false;
  private preAt = -Infinity;
  private preX = 0;
  private readonly onPost = () => this.capture();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly key: string = TAKEDOWN_CAM.textureKey,
  ) {}

  private get renderer(): Phaser.Renderer.WebGL.WebGLRenderer | null {
    const r = this.scene.game.renderer;
    return r instanceof Phaser.Renderer.WebGL.WebGLRenderer ? r : null;
  }

  /** Ben just got into takedown position at world (x, y): the SNEAK frame (at most every `pre.everyMs`; not mid-takedown). */
  sneak(x: number, y: number): void {
    const now = performance.now();
    if (this.next >= 0 || now - this.preAt < TAKEDOWN_CAM.pre.everyMs) return;
    this.preAt = now;
    this.preX = x;
    this.wx = x;
    this.wy = y;
    this.preWanted = true;
    this.listen();
  }

  /** A takedown at world (x, y): start rolling (a new one replaces one still being taken). */
  roll(x: number, y: number, count: number): void {
    this.wx = x;
    this.wy = y;
    this.count = count;
    this.startedAt = performance.now();
    this.next = 0;
    this.preWanted = false;
    this.listen();
  }

  private listen(): void {
    const r = this.renderer;
    if (!r || r.contextLost || this.listening) return;
    r.on(Phaser.Renderer.Events.POST_RENDER, this.onPost);
    this.listening = true;
  }

  /** After a frame is drawn (the buffer still holds it): take the frame that's due, if one is. */
  private capture(): void {
    if (this.preWanted) {
      this.preWanted = false;
      if (!this.grab(0)) this.preAt = -Infinity;
      if (this.next < 0) this.stop();
      return;
    }
    if (this.next < 0) return this.stop();
    if (performance.now() - this.startedAt < TAKEDOWN_CAM.atMs[this.next]) return;
    if (!this.grab(this.next + 1)) return this.stop();
    this.next++;
    if (this.next >= TAKEDOWN_CAM.atMs.length) {
      this.texture!.refresh();
      // Opens on the SNEAK frame if one was taken just before, near here.
      const sneak = performance.now() - this.preAt < TAKEDOWN_CAM.pre.freshMs && Math.abs(this.preX - this.wx) < 120;
      const order = sneak ? ['f0', 'f1', `f${TAKEDOWN_CAM.atMs.length}`] : TAKEDOWN_CAM.atMs.map((_, i) => `f${i + 1}`);
      current = { key: this.key, order, sneak, frames: order.length, frameW: this.fw, frameH: this.fh, count: this.count };
      this.preAt = -Infinity;
      this.stop();
    }
  }

  /** Reads the screen round the spot into slot `slot`. False if it can't (no buffers for this size). */
  private grab(slot: number): boolean {
    const r = this.renderer;
    if (!r) return false;
    const gl = r.gl;
    const cam = this.scene.cameras.main;
    const scale = this.scene.game.scale;
    const ratio = gl.drawingBufferWidth / Math.max(1, scale.width);
    const fw = Math.round(TAKEDOWN_CAM.view.w * ratio);
    const fh = Math.round(TAKEDOWN_CAM.view.h * ratio);
    if (!this.ensure(fw, fh)) return false;
    // The spot on screen (game px), the window round it kept inside the camera's viewport.
    const sx = (this.wx - cam.worldView.x) * cam.zoom + cam.x;
    const sy = (this.wy - cam.worldView.y) * cam.zoom + cam.y;
    const vx = Math.min(Math.max(sx - TAKEDOWN_CAM.view.w / 2, cam.x), cam.x + cam.width - TAKEDOWN_CAM.view.w);
    const vy = Math.min(Math.max(sy - TAKEDOWN_CAM.view.h * 0.62, cam.y), cam.y + cam.height - TAKEDOWN_CAM.view.h);
    const bx = Math.max(0, Math.min(gl.drawingBufferWidth - fw, Math.round(vx * ratio)));
    const by = Math.max(0, Math.min(gl.drawingBufferHeight - fh, gl.drawingBufferHeight - Math.round(vy * ratio) - fh));
    const px = this.pixels!;
    gl.readPixels(bx, by, fw, fh, gl.RGBA, gl.UNSIGNED_BYTE, px);
    // GL rows run bottom-up: flip them into the image, every pixel opaque.
    const data = this.image!.data;
    const row = fw * 4;
    for (let y = 0; y < fh; y++) data.set(px.subarray((fh - 1 - y) * row, (fh - y) * row), y * row);
    for (let i = 3; i < data.length; i += 4) data[i] = 255;
    this.texture!.context.putImageData(this.image!, slot * fw, 0);
    return true;
  }

  /** The canvas and buffers for frames this size (made once; again only if the screen's resolution changed). */
  private ensure(fw: number, fh: number): boolean {
    if (fw <= 0 || fh <= 0) return false;
    if (this.texture && this.fw === fw && this.fh === fh) return true;
    // Slot 0 the SNEAK frame, then one per takedown frame.
    const n = TAKEDOWN_CAM.atMs.length + 1;
    // A SNEAK frame taken at another size is gone with the old canvas.
    if (this.texture) this.preAt = -Infinity;
    const textures = this.scene.textures;
    if (textures.exists(this.key)) textures.remove(this.key);
    current = null;
    const tex = textures.createCanvas(this.key, fw * n, fh);
    if (!tex) return false;
    for (let i = 0; i < n; i++) tex.add(`f${i}`, 0, i * fw, 0, fw, fh);
    this.texture = tex;
    this.fw = fw;
    this.fh = fh;
    this.pixels = new Uint8Array(fw * fh * 4);
    this.image = tex.context.createImageData(fw, fh);
    return true;
  }

  private stop(): void {
    this.next = -1;
    this.preWanted = false;
    if (this.listening) this.renderer?.off(Phaser.Renderer.Events.POST_RENDER, this.onPost);
    this.listening = false;
  }

  /** The level is ending: the replay and its texture go with it. */
  destroy(): void {
    this.stop();
    if (current?.key === this.key) current = null;
    if (this.texture && this.scene.textures.exists(this.key)) this.scene.textures.remove(this.key);
    this.texture = null;
    this.pixels = null;
    this.image = null;
  }
}

/**
 * The strip as a PNG to keep or share: the three frames side by side under a title bar. Made only when the player
 * asks (the pause menu's SAVE PICTURE).
 */
export function replayPicture(textures: Phaser.Textures.TextureManager, replay: TakedownReplay, title: string): Promise<Blob | null> {
  const src = textures.get(replay.key).getSourceImage() as HTMLCanvasElement;
  const pad = Math.round(replay.frameH * 0.06);
  const bar = Math.round(replay.frameH * 0.22);
  const canvas = document.createElement('canvas');
  canvas.width = replay.frameW * replay.frames + pad * (replay.frames + 1);
  canvas.height = replay.frameH + pad * 2 + bar;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#9aff6a';
  ctx.font = `bold ${Math.round(bar * 0.55)}px monospace`;
  ctx.textBaseline = 'middle';
  ctx.fillText(title, pad, pad + bar / 2);
  for (let i = 0; i < replay.frames; i++) {
    const x = pad + i * (replay.frameW + pad);
    const y = pad + bar;
    const slot = Number(replay.order[i].slice(1));
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(x - 2, y - 2, replay.frameW + 4, replay.frameH + 4);
    ctx.drawImage(src, slot * replay.frameW, 0, replay.frameW, replay.frameH, x, y, replay.frameW, replay.frameH);
  }
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
