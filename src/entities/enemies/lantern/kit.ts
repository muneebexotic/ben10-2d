/**
 * What Chapter 11's machines know of the chapter around them, set by its
 * systems (scenes/level/lantern/): the watch's last pulse (every machine in
 * earshot turns toward where Ben stood) and the bellows' gust (the systems
 * push Ben, unless his form is too heavy or rooted).
 */
export interface LanternEnv {
  /** The last pulse: its count (0: none yet), where Ben stood, and when (game ms). */
  pulse: { id: number; x: number; y: number; at: number };
  /** A bellows blowing from (x, y) toward `dir` this frame: the systems shove Ben if he's in it. */
  gust: ((x: number, y: number, dir: 1 | -1, length: number, height: number, push: number) => void) | null;
  /** LONGWATCH's fight, for the chapter's systems: his stage (0-2), the ring rolling under Ben (px/s), the star shuttered. */
  boss: { stage: number; drift: number; dark: boolean; down: boolean; lampX: number; lampY: number } | null;
}

export const lanternEnv: LanternEnv = { pulse: { id: 0, x: 0, y: 0, at: -Infinity }, gust: null, boss: null };

export function resetLanternEnv(): void {
  lanternEnv.pulse.id = 0;
  lanternEnv.pulse.at = -Infinity;
  lanternEnv.gust = null;
  lanternEnv.boss = null;
}
