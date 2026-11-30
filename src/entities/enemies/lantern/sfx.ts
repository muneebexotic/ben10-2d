import { audio } from '../../../systems/audio/AudioEngine';
import type { SoundRecipe } from '../../../systems/audio/Sfx';

const A = audio;

/** Chapter 11's machines and the watch's pulse (synthesised, the game's own). */
export const LANTERN_SFX: Record<string, SoundRecipe> = {
  /** A tinker's legs: tiny metal ticks. */
  skitter: (v, p) => {
    for (let i = 0; i < 3; i++) A.noise({ duration: 0.02, volume: 0.06 * v, filter: 'bandpass', freq: (3400 + i * 500) * p, q: 6, when: A.now + i * 0.035 });
  },
  /** A tinker crouching: a rising whir. */
  whir: (v, p) => {
    A.tone({ type: 'sawtooth', freq: 300 * p, freqEnd: 900 * p, duration: 0.4, volume: 0.05 * v });
  },
  /** A lamp catching red: a thrum building. */
  hum: (v, p) => {
    A.tone({ type: 'triangle', freq: 120 * p, freqEnd: 180 * p, duration: 0.8, volume: 0.09 * v });
    A.tone({ type: 'sine', freq: 480 * p, freqEnd: 720 * p, duration: 0.8, volume: 0.04 * v });
  },
  /** The beam: a hot sizzle. */
  beam: (v, p) => {
    A.noise({ duration: 0.45, volume: 0.16 * v, filter: 'bandpass', freq: 2400 * p, freqEnd: 1600 * p, q: 2 });
    A.tone({ type: 'square', freq: 220 * p, duration: 0.45, volume: 0.04 * v });
  },
  /** A bellows drawing breath. */
  inhale: (v, p) => {
    A.noise({ duration: 0.8, volume: 0.14 * v, filter: 'bandpass', freq: 400 * p, freqEnd: 1200 * p, q: 1 });
  },
  /** The gust. */
  gust: (v, p) => {
    A.noise({ duration: 1.1, volume: 0.22 * v, filter: 'lowpass', freq: 1400 * p, freqEnd: 500 * p });
  },
  /** An anvil's step. */
  stomp: (v, p) => {
    A.tone({ type: 'sine', freq: 70 * p, freqEnd: 40 * p, duration: 0.16, volume: 0.14 * v });
    A.noise({ duration: 0.06, volume: 0.06 * v, filter: 'highpass', freq: 2000 * p });
  },
  /** A hit on armor that doesn't get through. */
  clang: (v, p) => {
    A.tone({ type: 'square', freq: 1180 * p, duration: 0.16, volume: 0.07 * v });
    A.tone({ type: 'sine', freq: 1760 * p, duration: 0.4, volume: 0.05 * v, when: A.now + 0.01 });
  },
  /** The hammer coming down. */
  slam: (v, p) => {
    A.tone({ type: 'sine', freq: 90 * p, freqEnd: 30 * p, duration: 0.5, volume: 0.3 * v });
    A.noise({ duration: 0.3, volume: 0.24 * v, filter: 'lowpass', freq: 1800 * p, freqEnd: 300 * p });
  },
  /** The pulse coming: a rising whine. */
  whine: (v, p) => {
    A.tone({ type: 'sine', freq: 220 * p, freqEnd: 880 * p, duration: 1.05, volume: 0.08 * v });
    A.tone({ type: 'triangle', freq: 110 * p, freqEnd: 440 * p, duration: 1.05, volume: 0.05 * v });
  },
  /** The pulse: a deep heartbeat thud with a ring. */
  pulse: (v, p) => {
    A.tone({ type: 'sine', freq: 62 * p, freqEnd: 38 * p, duration: 0.5, volume: 0.32 * v });
    A.noise({ duration: 0.14, volume: 0.12 * v, filter: 'lowpass', freq: 600 * p });
    A.tone({ type: 'sine', freq: 990 * p, freqEnd: 940 * p, duration: 0.9, volume: 0.05 * v, when: A.now + 0.04 });
  },
  /** A machine waking to a pulse: a beep. */
  beep: (v, p) => {
    A.tone({ type: 'square', freq: 1320 * p, duration: 0.06, volume: 0.04 * v });
    A.tone({ type: 'square', freq: 1760 * p, duration: 0.06, volume: 0.04 * v, when: A.now + 0.08 });
  },
  /** A machine breaking down. */
  breakdown: (v, p) => {
    A.noise({ duration: 0.5, volume: 0.2 * v, filter: 'bandpass', freq: 1200 * p, freqEnd: 300 * p, q: 1.5 });
    A.tone({ type: 'sawtooth', freq: 400 * p, freqEnd: 60 * p, duration: 0.5, volume: 0.06 * v });
  },
};
