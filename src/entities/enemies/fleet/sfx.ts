import { audio } from '../../../systems/audio/AudioEngine';
import type { SoundRecipe } from '../../../systems/audio/Sfx';

const A = audio;

/** Chapter 12's fleet and the Lantern's rally (synthesised, the game's own). */
export const FLEET_SFX: Record<string, SoundRecipe> = {
  /** A trooper's heavy foot. */
  step: (v, p) => {
    A.noise({ duration: 0.05, volume: 0.08 * v, filter: 'lowpass', freq: 500 * p });
    A.tone({ type: 'square', freq: 70 * p, duration: 0.05, volume: 0.04 * v });
  },
  /** The arm cannon charging: a rising electric whine. */
  charge: (v, p) => {
    A.tone({ type: 'sawtooth', freq: 260 * p, freqEnd: 1100 * p, duration: 0.75, volume: 0.05 * v });
    A.tone({ type: 'square', freq: 90 * p, duration: 0.75, volume: 0.025 * v });
  },
  /** One shot of the burst. */
  shot: (v, p) => {
    A.tone({ type: 'square', freq: 900 * p, freqEnd: 180 * p, duration: 0.12, volume: 0.09 * v });
    A.noise({ duration: 0.08, volume: 0.08 * v, filter: 'highpass', freq: 1800 * p });
  },
  /** A shoulder bash landing. */
  bash: (v, p) => {
    A.noise({ duration: 0.16, volume: 0.2 * v, filter: 'lowpass', freq: 900 * p });
    A.tone({ type: 'triangle', freq: 110 * p, freqEnd: 50 * p, duration: 0.2, volume: 0.12 * v });
  },
  /** A pod falling: a descending whistle. */
  whistle: (v, p) => {
    A.tone({ type: 'sine', freq: 1600 * p, freqEnd: 300 * p, duration: 1.0, volume: 0.06 * v });
  },
  /** A pod slamming into the plating. */
  impact: (v, p) => {
    A.noise({ duration: 0.45, volume: 0.3 * v, filter: 'lowpass', freq: 700 * p, freqEnd: 120 * p });
    A.tone({ type: 'triangle', freq: 80 * p, freqEnd: 30 * p, duration: 0.5, volume: 0.18 * v });
  },
  /** The hatch blowing open. */
  hatch: (v, p) => {
    A.noise({ duration: 0.3, volume: 0.2 * v, filter: 'bandpass', freq: 1400 * p, freqEnd: 400 * p, q: 1.5 });
  },
  /** A lens drinking: a low sucking drone. */
  drink: (v, p) => {
    A.tone({ type: 'sine', freq: 140 * p, freqEnd: 90 * p, duration: 1.2, volume: 0.05 * v });
  },
  /** The lens's shutters opening. */
  shutter: (v, p) => {
    for (let i = 0; i < 3; i++) A.noise({ duration: 0.03, volume: 0.08 * v, filter: 'bandpass', freq: (2200 + i * 300) * p, q: 5, when: A.now + i * 0.06 });
    A.tone({ type: 'triangle', freq: 300 * p, freqEnd: 600 * p, duration: 0.6, volume: 0.05 * v });
  },
  /** The lens venting its light. */
  vent: (v, p) => {
    A.noise({ duration: 0.9, volume: 0.16 * v, filter: 'bandpass', freq: 2600 * p, freqEnd: 900 * p, q: 1.2 });
    A.tone({ type: 'sawtooth', freq: 180 * p, duration: 0.9, volume: 0.04 * v });
  },
  /** The Lantern's rally: a bright chime with a ring under it. */
  rally: (v, p) => {
    A.tone({ type: 'sine', freq: 880 * p, duration: 0.5, volume: 0.09 * v });
    A.tone({ type: 'sine', freq: 1320 * p, duration: 0.7, volume: 0.06 * v, when: A.now + 0.05 });
    A.noise({ duration: 0.4, volume: 0.06 * v, filter: 'highpass', freq: 3000 * p });
  },
};
