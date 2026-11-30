import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PHYSICS } from './constants';
import { snapGameWidth } from '../systems/PixelScale';
import type { ContextVariant } from '../systems/PerfSwitches';

/** The WebGL context attributes Phaser asks for (Phaser 4 always requests a depth buffer). */
export const CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: false,
  depth: true,
  stencil: true,
  antialias: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: 'high-performance',
  desynchronized: false,
  failIfMajorPerformanceCaveat: false,
};

/**
 * The game's WebGL context, made here instead of by Phaser: WebGL 2 where the browser has it (three.js draws
 * Chapters 11-12's worlds into the same context, and needs WebGL 2), else WebGL 1. Phaser 4 runs unchanged on
 * either. The autobench's variants (`?ctx=desync`, `?ctx=lean`) change the attributes. Null if the browser
 * refuses both, and Phaser tries on its own.
 */
function gameContext(variant: ContextVariant): { canvas: HTMLCanvasElement; context: WebGLRenderingContext } | null {
  const attrs: WebGLContextAttributes =
    variant === 'desync'
      ? { ...CONTEXT_ATTRIBUTES, desynchronized: true }
      : variant === 'lean'
        ? { ...CONTEXT_ATTRIBUTES, depth: false, stencil: false }
        : CONTEXT_ATTRIBUTES;
  try {
    const canvas = document.createElement('canvas');
    const context = (variant === 'webgl1' ? null : canvas.getContext('webgl2', attrs)) ?? canvas.getContext('webgl', attrs);
    return context ? { canvas, context: context as WebGLRenderingContext } : null;
  } catch {
    return null;
  }
}

/** The game runs on WebGL 2 (Chapters 11-12 can draw their 3D worlds). */
export function hasWebGL2(game: Phaser.Game): boolean {
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer | null)?.gl;
  return typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
}

export function createGameConfig(scenes: Phaser.Types.Scenes.SceneType[], variant: ContextVariant = 'default'): Phaser.Types.Core.GameConfig {
  const custom = gameContext(variant);
  return {
    type: Phaser.WEBGL,
    parent: 'game',
    ...(custom ? { canvas: custom.canvas, context: custom.context as unknown as CanvasRenderingContext2D } : {}),
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#04060f',
    render: {
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      powerPreference: 'high-performance',
    },
    // EXPAND: the height stays 360 and wide screens get a wider view instead of side bars.
    // index.html keeps #game between 16:9 and 2.4:1 (GAME_MAX_WIDTH), so tablets letterbox
    // and ultra-wide windows pillarbox. (Phaser's min/max would clamp the CSS size instead.)
    scale: {
      mode: Phaser.Scale.EXPAND,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Whole-pixel game width on every screen (see PixelScale.ts).
    callbacks: { preBoot: snapGameWidth },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: PHYSICS.gravity },
        // The Level scene steps physics itself so hit-stop and slow motion stay smooth.
        fixedStep: false,
        customUpdate: true,
        debug: false,
      },
    },
    fps: { target: 60 },
    // Sound is the game's own Web Audio engine (systems/audio). Phaser's sound manager went unused but still
    // opened a second AudioContext, an extra audio thread running silently all session on a phone.
    audio: { noAudio: true },
    // Stick, jump and attack at the same time, plus a spare finger.
    input: { activePointers: 4 },
    disableContextMenu: true,
    scene: scenes,
  };
}
