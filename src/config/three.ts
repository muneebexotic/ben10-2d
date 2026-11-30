/** The 3D world layer of Chapters 11-12 (src/three/). Distances are in tiles. */
export const THREE_LAYER = {
  near: 0.5,
  far: 3000,
  /** The resting eye: in front of the lane, a little above the view's middle (floors show their tops). */
  eye: { dist: 30, lift: 3.5, side: 0 },
  /**
   * The world renders into its own target at this fraction of the pixels the camera draws, per quality level (best
   * first), then is copied under the lane. Characters and the HUD stay sharp; the world goes a little soft first.
   */
  resolution: [1, 0.75, 0.55] as readonly number[],
  /** Never wider than this many pixels (a phone at the HD scale draws ~2400 px across). */
  maxWidth: 1600,
  /** Multisampling per quality level. */
  samples: [4, 0, 0] as readonly number[],
} as const;
