import type { Rng } from '../../../../systems/Rng';

/**
 * THE HEART's roll: the watch picks Ben's next form on every pulse. Any form
 * he can be (on the dial, not lost) except the one he is, so it always
 * changes; with only one to choose from, that one.
 */
export function rollForm(candidates: readonly string[], current: string | null, rng: Rng): string | null {
  if (candidates.length === 0) return null;
  const pool = candidates.length > 1 ? candidates.filter((c) => c !== current) : candidates;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
}

/** The order the dial hologram ticks through before it lands (a full turn or two, ending on `pick`). */
export function rollSpin(candidates: readonly string[], pick: string, ticks: number): string[] {
  if (candidates.length === 0) return [];
  const start = (candidates.indexOf(pick) - (ticks % candidates.length) + candidates.length * 4) % candidates.length;
  const out: string[] = [];
  for (let i = 0; i <= ticks; i++) out.push(candidates[(start + i) % candidates.length]);
  return out;
}
