import type { Backdrop } from '../../../../chapters/types';
import type { LaneEye } from '../../../../three/laneCamera';

/** Where the view is: the Lantern's inside under siege, the shell's outside, the flagship's insides, or the fight's stages. */
export type NightfallZone = 'inner' | 'shell' | 'ship' | 'fall' | 'zenith';

/**
 * What Chapter 12's story asks of the world around the lane: the 3D world (NightfallWorld), or on a browser with no
 * WebGL 2 the flat stand-in (FlatNightfallWorld), where the camera moves are no-ops.
 */
export interface NightfallView extends Backdrop {
  /** Drawn in 3D (THE RUN needs it; without it the ride is skipped). */
  readonly has3D: boolean;
  /** 0..1: the Lantern's rally light right now (gold), set every frame by the chapter's systems. */
  pulse: number;
  /** 0..1: how much of the star's light the siphon has drunk (the inside and the flagship dim with it). */
  dim: number;
  readonly zone: NightfallZone;
  aim(eye: LaneEye, ease?: number): void;
  snapEye(eye: LaneEye): void;
  follow(x: number, y: number): void;
  /** The story moves the view (the boss's stages); otherwise the camera's side of the gate and the ship decides. */
  setZone(zone: NightfallZone | null): void;
  /** The skiff's hold opens (IRONCROWN steps out) or it lifts off for THE RUN. */
  skiffHold(open: boolean): void;
}
