import { audio } from '../../../systems/audio/AudioEngine';
import type { SoundRecipe } from '../../../systems/audio/Sfx';

const A = audio;

/** Chapter 10's keep: steel, bells, torches, the guards' voices as sounds (synthesised, the game's own). */
export const KEEP_SFX: Record<string, SoundRecipe> = {
  /** A guard's "huh?": a short rising hum. */
  huh: (v, p) => {
    A.tone({ type: 'triangle', freq: 220 * p, freqEnd: 330 * p, duration: 0.22, volume: 0.1 * v });
  },
  /** "!": a sharp sting. */
  spotted: (v, p) => {
    A.tone({ type: 'square', freq: 880 * p, freqEnd: 1320 * p, duration: 0.12, volume: 0.08 * v, filter: { type: 'lowpass', freq: 3000 } });
    A.tone({ type: 'square', freq: 1320 * p, duration: 0.16, volume: 0.07 * v, when: A.now + 0.12, filter: { type: 'lowpass', freq: 3000 } });
  },
  /** The alarm bell: a big bronze toll. */
  bell: (v, p) => {
    for (const [f, vol] of [[220, 0.2], [440, 0.09], [586, 0.06], [880, 0.04]] as const) A.tone({ type: 'sine', freq: f * p, freqEnd: f * p * 0.99, duration: 1.8, volume: vol * v, attack: 0.004 });
    A.noise({ duration: 0.05, volume: 0.12 * v, filter: 'bandpass', freq: 2400 * p, q: 2 });
  },
  /** ALL CLEAR: two soft descending chimes. */
  clear: (v, p) => {
    A.tone({ type: 'sine', freq: 660 * p, duration: 0.3, volume: 0.08 * v });
    A.tone({ type: 'sine', freq: 495 * p, duration: 0.45, volume: 0.08 * v, when: A.now + 0.18 });
  },
  /** A shield blocks: a ringing clang. */
  clang: (v, p) => {
    A.tone({ type: 'triangle', freq: 1240 * p, freqEnd: 1180 * p, duration: 0.3, volume: 0.1 * v, attack: 0.002 });
    A.tone({ type: 'triangle', freq: 1860 * p, duration: 0.18, volume: 0.05 * v, attack: 0.002 });
    A.noise({ duration: 0.05, volume: 0.14 * v, filter: 'highpass', freq: 3000 });
  },
  /** A takedown: a muffled thump and a little whistle of stars. */
  takedown: (v, p) => {
    A.noise({ duration: 0.12, volume: 0.24 * v, filter: 'lowpass', freq: 600 * p, freqEnd: 200 });
    A.tone({ type: 'sine', freq: 90 * p, freqEnd: 50 * p, duration: 0.18, volume: 0.2 * v });
    A.tone({ type: 'sine', freq: 1600 * p, freqEnd: 900 * p, duration: 0.3, volume: 0.04 * v, when: A.now + 0.12 });
  },
  /** A torch going out: a hiss. */
  snuff: (v, p) => {
    A.noise({ duration: 0.35, volume: 0.14 * v, filter: 'bandpass', freq: 1800 * p, freqEnd: 600 * p, q: 1 });
  },
  /** A torch catching. */
  light: (v, p) => {
    A.noise({ duration: 0.25, volume: 0.14 * v, filter: 'lowpass', freq: 1200 * p, freqEnd: 400 * p });
  },
  /** A portcullis slamming down. */
  gate: (v, p) => {
    for (let i = 0; i < 6; i++) A.noise({ duration: 0.03, volume: 0.08 * v, filter: 'bandpass', freq: 1800 * p, q: 3, when: A.now + i * 0.04 });
    A.noise({ duration: 0.4, volume: 0.3 * v, filter: 'lowpass', freq: 500 * p, freqEnd: 120, when: A.now + 0.26 });
    A.tone({ type: 'sine', freq: 70 * p, freqEnd: 40 * p, duration: 0.3, volume: 0.24 * v, when: A.now + 0.26 });
  },
  /** A crossbow: the twang and the bolt's hiss. */
  crossbow: (v, p) => {
    A.tone({ type: 'triangle', freq: 180 * p, freqEnd: 120 * p, duration: 0.12, volume: 0.14 * v });
    A.noise({ duration: 0.2, volume: 0.1 * v, filter: 'highpass', freq: 2600 * p, freqEnd: 4000 });
  },
  /** Cranking the crossbow back. */
  crank: (v, p) => {
    for (let i = 0; i < 4; i++) A.noise({ duration: 0.02, volume: 0.06 * v, filter: 'bandpass', freq: 2400 * p, q: 5, when: A.now + i * 0.09 });
  },
  /** A sentinel waking: plates shuddering, a rising hum. */
  wake: (v, p) => {
    for (let i = 0; i < 5; i++) A.noise({ duration: 0.04, volume: 0.08 * v, filter: 'bandpass', freq: 900 * p, q: 3, when: A.now + i * 0.07 });
    A.tone({ type: 'sawtooth', freq: 60 * p, freqEnd: 240 * p, duration: 0.7, volume: 0.05 * v, filter: { type: 'lowpass', freq: 900 } });
  },
  /** Heavy steel footsteps. */
  clank: (v, p) => {
    A.noise({ duration: 0.05, volume: 0.1 * v, filter: 'bandpass', freq: 1400 * p, q: 4 });
  },
  /** A blade's swish. */
  swish: (v, p) => {
    A.noise({ duration: 0.14, volume: 0.12 * v, filter: 'bandpass', freq: 1200 * p, freqEnd: 3600 * p, q: 1.4 });
  },
  /** The vault's seal and the castle waking: a deep boom. */
  boom: (v, p) => {
    A.noise({ duration: 0.8, volume: 0.34 * v, filter: 'lowpass', freq: 400 * p, freqEnd: 60 });
    A.tone({ type: 'sine', freq: 48 * p, freqEnd: 30 * p, duration: 0.9, volume: 0.3 * v });
  },
  /** The forge flaring. */
  flare: (v, p) => {
    A.noise({ duration: 0.5, volume: 0.22 * v, filter: 'bandpass', freq: 500 * p, freqEnd: 1600 * p, q: 0.8 });
  },
  /** The Starglass: a crystal hum. */
  glass: (v, p) => {
    for (const f of [880, 1320, 1760]) A.tone({ type: 'sine', freq: f * p, duration: 1.2, volume: 0.04 * v, attack: 0.08 });
  },
};
