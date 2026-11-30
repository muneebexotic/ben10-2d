import type Phaser from 'phaser';
import * as THREE from 'three';

/**
 * The one three.js renderer, drawing into Phaser's own WebGL 2 context (no
 * second canvas). Made the first time a 3D chapter starts and kept for the
 * session: its shader programs are a cache like Phaser's. Each level disposes
 * its own geometry, materials, textures and render targets when it ends.
 *
 * Colour management is off: the game's palette is sRGB and so are the colours
 * given to three.js materials; lighting works on them directly and the result
 * is copied to the screen as is (the world draws into a render target, where
 * three.js would otherwise leave it linear).
 */

let shared: { game: Phaser.Game; renderer: THREE.WebGLRenderer } | null = null;

export function threeAvailable(game: Phaser.Game): boolean {
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer | null)?.gl;
  return typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
}

export function sharedRenderer(game: Phaser.Game): THREE.WebGLRenderer {
  if (shared && shared.game === game) return shared.renderer;
  THREE.ColorManagement.enabled = false;
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl as unknown as WebGL2RenderingContext;
  // Only ever called inside an Extern's draw (WorldLayer), where Phaser rebinds its whole GL state afterwards: making
  // the renderer changes GL state (and uploads a few textures, with Phaser's upload flags off).
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const renderer = new THREE.WebGLRenderer({ canvas: game.canvas, context: gl, antialias: false, stencil: false, depth: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = true;
  // Counts are read after each render (the dev hook and the autobench).
  renderer.info.autoReset = true;
  shared = { game, renderer };
  return renderer;
}

/** Everything a scene graph holds on the GPU, released (a level's world when it ends). */
export function disposeTree(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (!mat) return;
    for (const m of Array.isArray(mat) ? mat : [mat]) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
  });
  if (root instanceof THREE.Scene) {
    if (root.background instanceof THREE.Texture) root.background.dispose();
    root.clear();
  }
}
