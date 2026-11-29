import { audio } from '../../../systems/audio/AudioEngine';
import type { SoundRecipe } from '../../../systems/audio/Sfx';

const A = audio;

/** Chapter 9's storm, lamps, machines and the things in the dark (synthesised, the game's own). */
export const VESPER_SFX: Record<string, SoundRecipe> = {
  /** Thunder: a crack, then a long low roll. */
  thunder: (v, p) => {
    A.noise({ duration: 0.18, volume: 0.32 * v, filter: 'highpass', freq: 900 * p });
    A.noise({ duration: 1.6, volume: 0.34 * v, filter: 'lowpass', freq: 220 * p, freqEnd: 70 * p, when: A.now + 0.05 });
    A.tone({ type: 'sine', freq: 52 * p, freqEnd: 34 * p, duration: 1.2, volume: 0.16 * v, when: A.now + 0.05 });
  },
  /** Far-off thunder (indoors): just the roll. */
  rumble: (v, p) => {
    A.noise({ duration: 1.4, volume: 0.22 * v, filter: 'lowpass', freq: 160 * p, freqEnd: 60 * p });
  },
  /** A bolt crackling down (the pine's tell). */
  crackle: (v, p) => {
    for (let i = 0; i < 5; i++) A.noise({ duration: 0.04, volume: 0.12 * v, filter: 'bandpass', freq: (2200 + i * 400) * p, q: 3, when: A.now + i * 0.06 });
  },
  /** A lamp catching: a soft whump and a ring. */
  ignite: (v, p) => {
    A.noise({ duration: 0.16, volume: 0.18 * v, filter: 'lowpass', freq: 900 * p, freqEnd: 300 * p });
    A.tone({ type: 'sine', freq: 660 * p, freqEnd: 990 * p, duration: 0.22, volume: 0.07 * v, when: A.now + 0.04 });
  },
  /** A lamp snuffed (UMBRA blows it out). */
  snuff: (v, p) => {
    A.noise({ duration: 0.3, volume: 0.14 * v, filter: 'bandpass', freq: 600 * p, freqEnd: 200 * p, q: 1 });
  },
  /** The generator's starter cord, and the engine catching. */
  pull: (v, p) => {
    A.noise({ duration: 0.12, volume: 0.16 * v, filter: 'bandpass', freq: 1400 * p, freqEnd: 400 * p, q: 2 });
    A.tone({ type: 'square', freq: 70 * p, freqEnd: 50 * p, duration: 0.2, volume: 0.08 * v, when: A.now + 0.08 });
  },
  engine: (v, p) => {
    for (let i = 0; i < 6; i++) A.tone({ type: 'square', freq: 58 * p + i * 4, duration: 0.09, volume: 0.1 * v, filter: { type: 'lowpass', freq: 500 }, when: A.now + i * 0.08 });
    A.tone({ type: 'sawtooth', freq: 60 * p, freqEnd: 110 * p, duration: 0.6, volume: 0.08 * v, filter: { type: 'lowpass', freq: 700 }, when: A.now + 0.45 });
  },
  /** A shade's hiss (its tell). */
  hiss: (v, p) => {
    A.noise({ duration: 0.4, volume: 0.13 * v, filter: 'bandpass', freq: 3600 * p, freqEnd: 2200 * p, q: 2 });
    A.tone({ type: 'sine', freq: 180 * p, freqEnd: 120 * p, duration: 0.4, volume: 0.05 * v });
  },
  /** A shade burning away in the light. */
  sizzle: (v, p) => {
    A.noise({ duration: 0.5, volume: 0.15 * v, filter: 'highpass', freq: 2600 * p });
    A.tone({ type: 'sine', freq: 420 * p, freqEnd: 120 * p, duration: 0.5, volume: 0.06 * v });
  },
  /** A gloom crow's caw. */
  caw: (v, p) => {
    A.tone({ type: 'sawtooth', freq: 620 * p, freqEnd: 420 * p, duration: 0.18, volume: 0.09 * v, filter: { type: 'bandpass', freq: 1300, q: 2 } });
    A.tone({ type: 'sawtooth', freq: 580 * p, freqEnd: 380 * p, duration: 0.16, volume: 0.08 * v, filter: { type: 'bandpass', freq: 1200, q: 2 }, when: A.now + 0.2 });
  },
  /** A rocking chair's creak. */
  creak: (v, p) => {
    A.tone({ type: 'sawtooth', freq: 180 * p, freqEnd: 240 * p, duration: 0.22, volume: 0.06 * v, filter: { type: 'bandpass', freq: 900, q: 6 } });
  },
  /** Wood splintering. */
  splinter: (v) => {
    A.noise({ duration: 0.25, volume: 0.22 * v, filter: 'bandpass', freq: 1800, q: 1.5 });
    A.tone({ type: 'triangle', freq: 220, freqEnd: 80, duration: 0.2, volume: 0.1 * v });
  },
  /** An orrery spinning up: a rising metal whirr. */
  whirr: (v, p) => {
    A.tone({ type: 'triangle', freq: 300 * p, freqEnd: 900 * p, duration: 0.7, volume: 0.07 * v });
    A.tone({ type: 'sine', freq: 1200 * p, freqEnd: 2400 * p, duration: 0.7, volume: 0.03 * v });
  },
  /** A brass planet bouncing. */
  clank: (v, p) => {
    A.tone({ type: 'triangle', freq: 820 * p, freqEnd: 600 * p, duration: 0.12, volume: 0.08 * v });
    A.tone({ type: 'sine', freq: 1640 * p, duration: 0.08, volume: 0.03 * v });
  },
  /** UMBRA's voice: a low breathy drone under his lines, and his scream. */
  breath: (v, p) => {
    A.noise({ duration: 0.8, volume: 0.1 * v, filter: 'bandpass', freq: 400 * p, freqEnd: 250 * p, q: 3 });
  },
  scream: (v, p) => {
    A.tone({ type: 'sawtooth', freq: 220 * p, freqEnd: 880 * p, duration: 0.9, volume: 0.12 * v, filter: { type: 'bandpass', freq: 1400, q: 1.4 } });
    A.tone({ type: 'sawtooth', freq: 233 * p, freqEnd: 930 * p, duration: 0.9, volume: 0.08 * v, filter: { type: 'bandpass', freq: 1600, q: 1.4 } });
    A.noise({ duration: 0.9, volume: 0.12 * v, filter: 'bandpass', freq: 2400 * p, q: 1 });
  },
  /** The watch tearing open. */
  tear: (v, p) => {
    A.noise({ duration: 0.6, volume: 0.3 * v, filter: 'bandpass', freq: 1600 * p, freqEnd: 300 * p, q: 0.8 });
    A.tone({ type: 'sawtooth', freq: 880 * p, freqEnd: 110 * p, duration: 0.7, volume: 0.12 * v });
  },
  /** The sun hitting something that can't stand it. */
  burn: (v, p) => {
    A.noise({ duration: 0.6, volume: 0.2 * v, filter: 'highpass', freq: 1800 * p });
    A.tone({ type: 'sine', freq: 1200 * p, freqEnd: 300 * p, duration: 0.6, volume: 0.06 * v });
  },
  /** The dome's crank turning a notch. */
  ratchet: (v, p) => {
    for (let i = 0; i < 3; i++) A.tone({ type: 'square', freq: 300 * p, duration: 0.03, volume: 0.07 * v, when: A.now + i * 0.05 });
  },
};
