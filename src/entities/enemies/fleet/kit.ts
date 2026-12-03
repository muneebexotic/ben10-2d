/**
 * What Chapter 12's fleet knows of the chapter around it, set by its systems
 * (scenes/level/nightfall/): the Lantern's last rally pulse (it stuns every
 * machine in reach), IRONCROWN's shield (a trooper's burst stops on it), and
 * the hook a breacher calls when it opens on troopers.
 */
export interface FleetEnv {
  /** The last rally pulse: its count (0: none yet), where Ben stood, and how far it carried (px). */
  rally: { id: number; x: number; y: number; reach: number };
  /** IRONCROWN's shield, raised (null: not here, or lowered): the box shots stop in. */
  shield: { x: number; y: number; w: number; h: number } | null;
  /** The last shot lined up on Ben (a trooper's aim, a seeker's tell): where from, and when (game ms; -1: none). */
  aim: { x: number; y: number; at: number };
  /** A breacher opens: troopers step out at (x, feet y). */
  deploy: ((x: number, feetY: number, count: number) => void) | null;
  /** Siphon lenses broken this attempt (BLACKOUT wants every one). */
  lensesBroken: number;
}

export const fleetEnv: FleetEnv = { rally: { id: 0, x: 0, y: 0, reach: 0 }, shield: null, aim: { x: 0, y: 0, at: -1 }, deploy: null, lensesBroken: 0 };

export function resetFleetEnv(): void {
  fleetEnv.rally.id = 0;
  fleetEnv.shield = null;
  fleetEnv.aim.at = -1;
  fleetEnv.deploy = null;
  fleetEnv.lensesBroken = 0;
}
