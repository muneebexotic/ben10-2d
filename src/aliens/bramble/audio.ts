import { audio } from '../../systems/audio/AudioEngine';
import type { MusicLayerSpec } from '../../systems/audio/Music';
import type { SoundRecipe } from '../../systems/audio/Sfx';

const A = audio;

/** Wood creaking as it grows over the boom, a rush of leaves and a deep hollow knock. */
export const brambleTransform: SoundRecipe = (v) => {
  A.tone({ type: 'sawtooth', freq: 70, freqEnd: 140, duration: 0.6, volume: 0.06 * v, filter: { type: 'lowpass', freq: 600 } });
  for (let i = 0; i < 6; i++) A.tone({ type: 'triangle', freq: 300 + i * 70, freqEnd: 240 + i * 60, duration: 0.05, volume: 0.05 * v, when: A.now + 0.05 + i * 0.06 });
  A.noise({ duration: 0.5, volume: 0.14 * v, filter: 'bandpass', freq: 3200, freqEnd: 1400, q: 0.8, when: A.now + 0.1 });
  A.tone({ type: 'sine', freq: 140, freqEnd: 70, duration: 0.25, volume: 0.22 * v, when: A.now + 0.32 });
};

/** THORN LASH: a whip's swish and crack. */
export const lashCrack: SoundRecipe = (v, p) => {
  A.noise({ duration: 0.1, volume: 0.12 * v, filter: 'bandpass', freq: 1200 * p, freqEnd: 4200 * p, q: 1.2 });
  A.noise({ duration: 0.03, volume: 0.2 * v, filter: 'highpass', freq: 3000 * p, when: A.now + 0.08 });
};

/** SNAG: the crack, then a tearing rip as the thorns bite and pull. */
export const snagRip: SoundRecipe = (v, p) => {
  lashCrack(v, p);
  A.noise({ duration: 0.18, volume: 0.16 * v, filter: 'bandpass', freq: 900 * p, freqEnd: 300 * p, q: 2, when: A.now + 0.09 });
  A.tone({ type: 'triangle', freq: 180 * p, freqEnd: 90 * p, duration: 0.12, volume: 0.12 * v, when: A.now + 0.1 });
};

/** A seed bomb popped off his back: a plucked pod. */
export const seedPop: SoundRecipe = (v, p) => {
  A.tone({ type: 'sine', freq: 420 * p, freqEnd: 700 * p, duration: 0.07, volume: 0.12 * v });
  A.noise({ duration: 0.04, volume: 0.06 * v, filter: 'bandpass', freq: 2200, q: 3 });
};

/** Thorns bursting out of the floor (the swap-in). */
export const thornBurst: SoundRecipe = (v) => {
  for (let i = 0; i < 6; i++) A.noise({ duration: 0.05, volume: (0.16 - i * 0.02) * v, filter: 'bandpass', freq: 1800 + i * 400, q: 3, when: A.now + i * 0.035 });
  A.tone({ type: 'triangle', freq: 110, freqEnd: 60, duration: 0.3, volume: 0.18 * v });
};

/** Roots going in (or pulling up): a slow woody creak. */
export const rootCreak: SoundRecipe = (v, p) => {
  A.tone({ type: 'sawtooth', freq: 90 * p, freqEnd: 70 * p, duration: 0.3, volume: 0.05 * v, filter: { type: 'lowpass', freq: 500 } });
  A.noise({ duration: 0.2, volume: 0.06 * v, filter: 'lowpass', freq: 700 * p, freqEnd: 300 });
};

/** The vine catching a ring: a taut thwip and a clink. */
export const vineCatch: SoundRecipe = (v, p) => {
  A.noise({ duration: 0.08, volume: 0.12 * v, filter: 'bandpass', freq: 2600 * p, freqEnd: 900 * p, q: 2 });
  A.tone({ type: 'triangle', freq: 1300 * p, freqEnd: 1250 * p, duration: 0.12, volume: 0.05 * v, when: A.now + 0.06 });
};

/** Letting go: a springy twang. */
export const vineRelease: SoundRecipe = (v, p) => {
  A.tone({ type: 'triangle', freq: 220 * p, freqEnd: 440 * p, duration: 0.14, volume: 0.1 * v });
  A.noise({ duration: 0.06, volume: 0.06 * v, filter: 'highpass', freq: 2400 });
};

/**
 * Woody: a plucked triangle arpeggio like a harp of twigs, a soft sine lead
 * doubled by a breathy square, and hollow toms like knocking on a trunk.
 */
export const BRAMBLE_MUSIC: MusicLayerSpec = {
  arp: { wave: 'triangle', volume: 0.04, octave: 1, length: 0.25, filter: 3000 },
  lead: { wave: 'sine', volume: 0.07, octave: 0, length: 1, filter: 0, double: { wave: 'square', volume: 0.01, octave: 0, length: 0.6, filter: 1400, detune: 6 } },
  toms: { steps: [2, 6, 10, 14], volume: 0.08 },
};
