/** The value in a by-stretch table for tile x (rows sorted by `from`). */
export function stretchAt<T extends { from: number }>(table: readonly T[], x: number): T {
  let pick = table[0];
  for (const row of table) if (x >= row.from) pick = row;
  return pick;
}

/** 31:04:12 (hours, minutes, seconds of story time). */
export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const two = (n: number) => (n < 10 ? `0${n}` : String(n));
  return `${two(h)}:${two(m)}:${two(sec)}`;
}
