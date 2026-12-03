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
  /** A big attack is coming from x (game ms; -1: none): IRONCROWN plants his shield between it and Ben. */
  brace: { x: number; at: number; holdMs: number };
  /** NIGHTFALL's fight, for the chapter's story: its stage, whether it's going down, and a pull on Ben (px/s toward `pullX`; 0: none). */
  /** NIGHTFALL while it fights: its stage, the siphon's pull, and how many core shutters the lenses have opened. */
  boss: { stage: number; dying: boolean; pull: number; pullX: number; shutters: number } | null;
  /** A breacher opens: troopers step out at (x, feet y). */
  deploy: ((x: number, feetY: number, count: number) => void) | null;
  /** Siphon lenses broken this attempt (BLACKOUT wants every one). */
  lensesBroken: number;
}

export const fleetEnv: FleetEnv = { rally: { id: 0, x: 0, y: 0, reach: 0 }, shield: null, aim: { x: 0, y: 0, at: -1 }, brace: { x: 0, at: -1, holdMs: 0 }, boss: null, deploy: null, lensesBroken: 0 };

export function resetFleetEnv(): void {
  fleetEnv.rally.id = 0;
  fleetEnv.shield = null;
  fleetEnv.aim.at = -1;
  fleetEnv.brace.at = -1;
  fleetEnv.boss = null;
  fleetEnv.deploy = null;
  fleetEnv.lensesBroken = 0;
}
