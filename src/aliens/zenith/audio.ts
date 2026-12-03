import { audio } from '../../systems/audio/AudioEngine';
import type { MusicLayerSpec } from '../../systems/audio/Music';
import type { SoundRecipe } from '../../systems/audio/Sfx';

const A = audio;

/** A deep bell struck under the boom, a choir-like swell of sines, a ring of light spinning up. */
export const zenithTransform: SoundRecipe = (v) => {
  A.tone({ type: 'sine', freq: 55, freqEnd: 52, duration: 1.2, volume: 0.24 * v });
  for (const [f, d] of [[220, 0], [277, 0.06], [330, 0.12], [440, 0.18]] as const) A.tone({ type: 'sine', freq: f, duration: 0.9, volume: 0.05 * v, when: A.now + d });
  A.tone({ type: 'triangle', freq: 600, freqEnd: 1800, duration: 0.5, volume: 0.04 * v, when: A.now + 0.2 });
  A.noise({ duration: 0.6, volume: 0.08 * v, filter: 'bandpass', freq: 600, freqEnd: 3000, q: 0.7 });
};

/** SUNFIST: a heavy whump with a bright crack on top (`p` rises through the combo). */
export const sunfistHit: SoundRecipe = (v, p) => {
  A.tone({ type: 'sine', freq: 120 * p, freqEnd: 50 * p, duration: 0.16, volume: 0.26 * v });
  A.noise({ duration: 0.05, volume: 0.14 * v, filter: 'highpass', freq: 2600 * p });
};

/** ORBIT: a whirring ring flung away. */
export const orbitThrow: SoundRecipe = (v, p) => {
  A.tone({ type: 'triangle', freq: 900 * p, freqEnd: 1400 * p, duration: 0.25, volume: 0.07 * v });
  A.noise({ duration: 0.2, volume: 0.06 * v, filter: 'bandpass', freq: 1800 * p, freqEnd: 3600 * p, q: 3 });
};

/** NOVA charging: a hum rising with the charge (one short pulse, played on a beat while held). */
export const novaHum: SoundRecipe = (v, p) => {
  A.tone({ type: 'sawtooth', freq: 90 * p, freqEnd: 110 * p, duration: 0.18, volume: 0.05 * v, filter: { type: 'lowpass', freq: 700 * p } });
};

/** NOVA fired: a roar of light. */
export const novaFire: SoundRecipe = (v, p) => {
  A.tone({ type: 'sawtooth', freq: 160 * p, freqEnd: 60 * p, duration: 0.6, volume: 0.1 * v, filter: { type: 'lowpass', freq: 1800 } });
  A.tone({ type: 'sine', freq: 60, freqEnd: 40, duration: 0.5, volume: 0.28 * v });
  A.noise({ duration: 0.55, volume: 0.18 * v, filter: 'bandpass', freq: 3000, freqEnd: 900, q: 0.6 });
};

/**
 * Vast and slow: a sine pad lead doubled an octave down, a glassy triangle arpeggio like turning stars, heavy toms
 * on the beat.
 */
export const ZENITH_MUSIC: MusicLayerSpec = {
  arp: { wave: 'triangle', volume: 0.035, octave: 2, length: 0.4, filter: 4200 },
  lead: { wave: 'sine', volume: 0.08, octave: 0, length: 1, filter: 0, double: { wave: 'sine', volume: 0.04, octave: -1, length: 1, filter: 0, detune: 3 } },
  toms: { steps: [0, 4, 8, 12], volume: 0.1 },
};
