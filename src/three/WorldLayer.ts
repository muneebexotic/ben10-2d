import Phaser from 'phaser';
import * as THREE from 'three';
import { DEPTH } from '../config/constants';
import { THREE_LAYER } from '../config/three';
import { DEV_TOOLS } from '../systems/LaunchParams';
import { disposeTree, sharedRenderer } from './renderer';
import { emptyFrustum, laneFrustum, type LaneEye } from './laneCamera';

/** What the dev hook (`window.__three`) and the autobench read after each frame. */
export interface WorldStats {
  calls: number;
  triangles: number;
  /** CPU ms spent in three.js this frame (state hand-over included). */
  ms: number;
  width: number;
  height: number;
  eye: LaneEye;
  camera: { x: number; y: number; z: number };
}

/**
 * A level's 3D world (Chapters 11-12), drawn under the lane in the level's own
 * frame. An Extern at the bottom of the display list renders the world with
 * three.js into its own target (multisampled, at a resolution the quality
 * level picks), then copies it into whatever Phaser is drawing the camera
 * into (a filter's framebuffer or the canvas) with one blit. Phaser rebinds
 * its own GL state after the Extern, so neither renderer sees the other.
 *
 * The camera frames the lane exactly (`laneFrustum`): the tiles, Ben and every
 * sprite line up with Phaser's camera whatever `eye` does.
 */
export class WorldLayer {
  readonly world = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera();
  readonly eye: LaneEye = { ...THREE_LAYER.eye };
  /** Quality level (0 best): resolution and multisampling. */
  quality = 0;
  readonly stats: WorldStats;
  /** Made on the first draw, inside the Extern, where Phaser rebinds its own GL state right after. */
  private renderer: THREE.WebGLRenderer | null = null;
  private readonly game: Phaser.Game;
  private target: THREE.WebGLRenderTarget | null = null;
  private targetSamples = -1;
  private readonly frustum = emptyFrustum();
  private disposed = false;
  /** Runs right before each render with the camera set (billboards, light follow). */
  onBeforeRender: (() => void) | null = null;
  /**
   * A camera of its own instead of the lane's (a ride seen from behind: THE CROSSING). Its aspect follows the view;
   * nothing on the lane lines up with it, so the scene drawing it shows no lane.
   */
  freeCamera: THREE.PerspectiveCamera | null = null;

  constructor(scene: Phaser.Scene) {
    this.game = scene.game;
    this.stats = { calls: 0, triangles: 0, ms: 0, width: 0, height: 0, eye: this.eye, camera: { x: 0, y: 0, z: 0 } };
    this.camera.matrixAutoUpdate = false;
    const ext = scene.add.extern();
    ext.setDepth(DEPTH.sky - 10);
    (ext as unknown as { render: (r: unknown, ctx: { camera: Phaser.Cameras.Scene2D.Camera }) => void }).render = (_r, ctx) => this.draw(ctx.camera);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.dispose());
    if (DEV_TOOLS) Object.assign(window, { __three: this.stats });
  }

  private draw(cam: Phaser.Cameras.Scene2D.Camera): void {
    if (this.disposed) return;
    const t0 = performance.now();
    const renderer = (this.renderer ??= sharedRenderer(this.game));
    const gl = renderer.getContext() as WebGL2RenderingContext;
    // Where Phaser is drawing this camera right now.
    const dst = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
    const vp = gl.getParameter(gl.VIEWPORT) as Int32Array;
    const vw = vp[2];
    const vh = vp[3];
    const q = Math.min(this.quality, THREE_LAYER.resolution.length - 1);
    const scale = Math.min(THREE_LAYER.resolution[q], THREE_LAYER.maxWidth / Math.max(1, vw));
    const w = Math.max(1, Math.round(vw * scale));
    const h = Math.max(1, Math.round(vh * scale));
    const target = this.ensureTarget(w, h, THREE_LAYER.samples[q]);

    let c: THREE.PerspectiveCamera = this.camera;
    if (this.freeCamera) {
      c = this.freeCamera;
      if (Math.abs(c.aspect - vw / vh) > 1e-3) {
        c.aspect = vw / vh;
        c.updateProjectionMatrix();
      }
      c.updateMatrixWorld(true);
    } else {
      const f = laneFrustum(cam.worldView, this.eye, THREE_LAYER.near, THREE_LAYER.far, this.frustum);
      c.position.set(f.eyeX, f.eyeY, f.eyeZ);
      c.quaternion.identity();
      c.updateMatrix();
      c.updateMatrixWorld(true);
      c.near = f.near;
      c.far = f.far;
      c.projectionMatrix.makePerspective(f.left, f.right, f.top, f.bottom, f.near, f.far);
      c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    }
    this.onBeforeRender?.();

    renderer.resetState();
    // Phaser leaves its own upload flags set; three.js expects the defaults.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    renderer.setRenderTarget(target);
    renderer.render(this.world, c);
    const info = renderer.info.render;
    this.stats.calls = info.calls;
    this.stats.triangles = info.triangles;
    const src = (renderer.properties.get(target) as { __webglFramebuffer?: WebGLFramebuffer }).__webglFramebuffer ?? null;
    renderer.setRenderTarget(null);
    renderer.resetState();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dst);
    gl.blitFramebuffer(0, 0, w, h, vp[0], vp[1], vp[0] + vw, vp[1] + vh, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.stats.ms = performance.now() - t0;
    this.stats.width = w;
    this.stats.height = h;
    this.stats.camera.x = c.position.x;
    this.stats.camera.y = c.position.y;
    this.stats.camera.z = c.position.z;
  }

  /** The render target, remade only when the size or the multisampling changes (a resize or a quality step). */
  private ensureTarget(w: number, h: number, samples: number): THREE.WebGLRenderTarget {
    if (this.target && this.targetSamples === samples) {
      if (this.target.width !== w || this.target.height !== h) this.target.setSize(w, h);
      return this.target;
    }
    this.target?.dispose();
    this.target = new THREE.WebGLRenderTarget(w, h, {
      samples,
      depthBuffer: true,
      stencilBuffer: false,
      generateMipmaps: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    this.targetSamples = samples;
    return this.target;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    disposeTree(this.world);
    this.target?.dispose();
    this.target = null;
    this.onBeforeRender = null;
    if (DEV_TOOLS && (window as unknown as { __three?: unknown }).__three === this.stats) Object.assign(window, { __three: null });
  }
}
