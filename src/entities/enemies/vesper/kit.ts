/**
 * What Chapter 9's enemies and its boss know beyond the drone world, filled
 * in by the chapter's systems (`VesperSystems`): how lit a spot is (shades
 * and UMBRA are only solid in light), the lightning, and Ben's reveal.
 */
export interface VesperEnv {
  /**
   * How lit (x, y) is, 0 (dark) to 1: lamps, Heatblast and his fire, Gwen's reveal, lightning, the sun.
   * Null outside Chapter 9.
   */
  lightAt: ((x: number, y: number) => number) | null;
  /** Inside a lit lamp's circle (a shade burns there and won't go in). */
  inLampLight: ((x: number, y: number) => boolean) | null;
  /** The lightning right now, 0..1 (a flash lights everything for a heartbeat). */
  flash: number;
  /** Something lights up the world at game time `until` (a scream's own glare, the sun). */
  sunUntil: number;
  /** The last bolt: where it came down (world x) and a count that goes up with each one (the sky draws it). */
  bolt: { x: number; n: number };
  /** The dawn, 0 (night) to 1 (sunrise): the sky turns and the dome's slit lets the sun in. */
  dawn: number;
  /** The boss holds the storm off (dawn in the dome). */
  stormOff: boolean;
}

export const vesperEnv: VesperEnv = { lightAt: null, inLampLight: null, flash: 0, sunUntil: -Infinity, bolt: { x: 0, n: 0 }, dawn: 0, stormOff: false };

/** Back to the start (a level ending, or a new one starting). */
export function resetVesperEnv(): void {
  vesperEnv.lightAt = null;
  vesperEnv.inLampLight = null;
  vesperEnv.flash = 0;
  vesperEnv.sunUntil = -Infinity;
  vesperEnv.bolt.n = 0;
  vesperEnv.dawn = 0;
  vesperEnv.stormOff = false;
}

/** A spot counts as lit for a shade at this much light. */
export const LIT = 0.45;

/** How lit a spot is (0 outside Chapter 9: everything counts as lit there, so the enemies stay fair anywhere they're spawned). */
export function lightAt(x: number, y: number): number {
  return vesperEnv.lightAt ? vesperEnv.lightAt(x, y) : 1;
}
