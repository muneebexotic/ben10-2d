/**
 * Gameplay and effects were tuned at 60 frames per second, and some of them
 * are written per frame: a 30% chance of a smoke puff each frame, damping a
 * velocity by 0.85 each frame, closing 6% of a gap each frame. On a 120 Hz
 * screen those happen twice as often per second (enemies brake harder, trails
 * spawn twice the particles); at 30 fps half as often.
 *
 * The Level reports the real length of each frame once, first thing in its
 * update. These helpers then turn a per-60Hz-frame number into the same rate
 * per second at any refresh rate. At 60 Hz they give exactly the old numbers,
 * and they follow real time like the per-frame code did (they keep running
 * through hit-stop and slow motion, as before).
 */
export const REFERENCE_FRAME_MS = 1000 / 60;

/** Frame times on a 60 Hz screen wobble by a few percent; within this they count as exactly one frame. */
const SNAP = 0.05;

let scale = 1;

/** Call once per frame with the real (unscaled) frame length. */
export function setFrameLength(realDtMs: number): void {
  const s = Math.max(0, realDtMs) / REFERENCE_FRAME_MS;
  scale = Math.abs(s - 1) < SNAP ? 1 : s;
}

/** This frame's length in 60 Hz frames (1 at 60 Hz, 0.5 at 120 Hz, 2 at 30 fps). */
export function frameScale(): number {
  return scale;
}

/** A per-60Hz-frame probability, as this frame's chance. */
export function chance(perFrame: number, rng: () => number = Math.random): boolean {
  return rng() < perFrame * scale;
}

/** `value * perFrame` once per 60 Hz frame of real time. */
export function damp(value: number, perFrame: number): number {
  return value * Math.pow(perFrame, scale);
}

/** Moves `value` toward `target` by `perFrame` of the remaining gap per 60 Hz frame. */
export function approach(value: number, target: number, perFrame: number): number {
  return target + (value - target) * Math.pow(1 - perFrame, scale);
}

/** A per-60Hz-frame amount (e.g. "+0.5 each frame") for this frame. */
export function perFrame(amount: number): number {
  return amount * scale;
}

/** Frame times wobble by a fraction of a millisecond: a repeat this close to due counts as due. */
const REPEAT_SLACK_MS = 2;

/**
 * Moves that repeat while a button is held (auto-fire, flurries) were tuned at
 * 60 Hz, where one with a 70 ms interval comes on the first frame past it:
 * every 5 frames, 83 ms. Scheduled from whichever frame fired, the same move
 * came every 75 ms at 120 Hz and every 100 ms at 30 fps (XLR8's flurry 8%
 * stronger on a 120 Hz phone, 14% weaker on a struggling one). These keep the
 * 60 Hz beat at any refresh rate: the interval in whole 60 Hz frames, counted
 * from when the last one was due (not from a late frame), so slow frames
 * catch up instead of falling behind.
 */
export function repeatStep(intervalMs: number): number {
  return Math.ceil(intervalMs / REFERENCE_FRAME_MS - 1e-6) * REFERENCE_FRAME_MS;
}

/** A held repeat scheduled for `due` may fire at `now`. */
export function repeatReady(now: number, due: number): boolean {
  return now >= due - REPEAT_SLACK_MS;
}

/**
 * When the next repeat is due, once one fires at `now` (`due` is when it was due,
 * `frameMs` this frame's length). Held on, it fired on the first frame it could,
 * so it keeps the beat; a fresh press starts a new beat from now.
 */
export function nextRepeat(due: number, now: number, intervalMs: number, frameMs: number): number {
  const late = now - due;
  const onBeat = late >= -REPEAT_SLACK_MS && late < frameMs;
  return (onBeat ? due : now) + repeatStep(intervalMs);
}
