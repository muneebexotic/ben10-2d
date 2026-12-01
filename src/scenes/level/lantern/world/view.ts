import type { Backdrop } from '../../../../chapters/types';
import type { LaneEye } from '../../../../three/laneCamera';

/**
 * What Chapter 11's story asks of the world around the lane: the 3D Lantern (LanternWorld), or on a browser with no
 * WebGL 2 the flat stand-in (FlatLanternWorld), where the camera moves are no-ops.
 */
export interface LanternView extends Backdrop {
  /** Drawn in 3D (THE CROSSING needs it; without it the chapter starts at the dock). */
  readonly has3D: boolean;
  pulse: number;
  readonly inside: boolean;
  aim(eye: LaneEye, ease?: number): void;
  snapEye(eye: LaneEye): void;
  follow(x: number, y: number): void;
  setInside(inside: boolean): void;
  setDark(on: boolean): void;
  showFleet(): void;
}
