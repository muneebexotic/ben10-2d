import { PALETTE } from '../../../config/palette';
import { TEX } from '../../preload/assetKeys';
import { WILDMUTT_TEX } from '../../../aliens/wildmutt/art';
import { GHOSTFREAK_TEX } from '../../../aliens/ghostfreak/art';
import { CH5_TEX } from '../../preload/bounty/keys';
import { CH6_TEX } from '../../preload/karachi/keys';
import { HD_PORTRAITS } from '../../preload/cartoon/portraitKeys';

export type CastId =
  | 'max' | 'gwen' | 'ben' | 'vilgax' | 'animo' | 'wildmutt' | 'kevin' | 'stranger' | 'sixsix' | 'kraab' | 'tetrax' | 'ghostfreak'
  | 'hex' | 'charmcaster' | 'rauf' | 'rafiq' | 'zain'
  | 'deepmaw' | 'korr'
  | 'cacklejack' | 'ironjaw' | 'tangle'
  | 'umbra'
  | 'ironcrown' | 'squire'
  | 'longwatch' | 'thousand';

export interface CastMember {
  name: string;
  color: number;
  portrait: string;
  /** Pitch of the typewriter voice blips. */
  voicePitch: number;
}

/** Who can speak in dialogue: name tag colour, portrait and voice. */
export const CAST: Record<CastId, CastMember> = {
  max: { name: 'GRANDPA MAX', color: PALETTE.max, portrait: TEX.portraitMax, voicePitch: 0.72 },
  gwen: { name: 'GWEN', color: PALETTE.gwen, portrait: TEX.portraitGwen, voicePitch: 1.4 },
  ben: { name: 'BEN', color: PALETTE.omnitrix, portrait: TEX.portraitBen, voicePitch: 1.15 },
  vilgax: { name: 'VILGAX', color: PALETTE.enemy, portrait: TEX.portraitVilgax, voicePitch: 0.55 },
  animo: { name: 'DR. ANIMO', color: PALETTE.animo, portrait: TEX.portraitAnimo, voicePitch: 0.8 },
  /** Ben as Wildmutt: he can only growl, so the box subtitles him. */
  wildmutt: { name: 'WILDMUTT', color: 0xff9a3c, portrait: WILDMUTT_TEX.portrait, voicePitch: 0.5 },
  kevin: { name: 'KEVIN', color: PALETTE.kevin, portrait: TEX.portraitKevinGrin, voicePitch: 1.05 },
  /** Kevin before he gives his name (the Act 1 ending's shadowy portrait). */
  stranger: { name: '???', color: PALETTE.kevin, portrait: TEX.portraitKevin, voicePitch: 1.05 },
  /** Sixsix only speaks in clicks: the box subtitles him. */
  sixsix: { name: 'SIXSIX', color: PALETTE.sixsix, portrait: CH5_TEX.portraitSixsix, voicePitch: 1.6 },
  kraab: { name: 'KRAAB', color: PALETTE.kraab, portrait: CH5_TEX.portraitKraab, voicePitch: 0.75 },
  tetrax: { name: 'TETRAX', color: PALETTE.tetrax, portrait: CH5_TEX.portraitTetrax, voicePitch: 0.65 },
  /** The thing in the watch (whispers at the very end). */
  ghostfreak: { name: '...', color: PALETTE.ghostfreakEye, portrait: GHOSTFREAK_TEX.portrait, voicePitch: 0.45 },
  // Chapter 6 (Karachi).
  hex: { name: 'HEX', color: PALETTE.hex, portrait: CH6_TEX.portraitHex, voicePitch: 0.6 },
  charmcaster: { name: 'CHARMCASTER', color: PALETTE.charmcaster, portrait: CH6_TEX.portraitCharmcaster, voicePitch: 1.2 },
  rauf: { name: 'RAUF', color: 0xffc070, portrait: CH6_TEX.portraitRauf, voicePitch: 0.8 },
  rafiq: { name: 'RAFIQ', color: 0x6ab8f0, portrait: CH6_TEX.portraitRafiq, voicePitch: 0.9 },
  zain: { name: 'ZAIN', color: PALETTE.omnitrix, portrait: CH6_TEX.portraitZain, voicePitch: 1.6 },
  // Chapter 7 (the Plumber base): portraits painted from their rigs.
  deepmaw: { name: 'DEEPMAW', color: PALETTE.deepmaw, portrait: HD_PORTRAITS.deepmaw, voicePitch: 0.5 },
  // The owner's drawing as a hologram (cartoon/plumber/korr.ts).
  korr: { name: 'MAGISTER KORR', color: 0x58d8de, portrait: HD_PORTRAITS.korr, voicePitch: 0.6 },
  // Chapter 8 (the circus): portraits painted from their rigs.
  cacklejack: { name: 'CACKLEJACK', color: PALETTE.cacklejack, portrait: HD_PORTRAITS.cacklejack, voicePitch: 1.3 },
  ironjaw: { name: 'IRONJAW', color: 0xd8324a, portrait: HD_PORTRAITS.ironjaw, voicePitch: 0.5 },
  tangle: { name: 'THE TANGLE', color: 0x3ac8c0, portrait: HD_PORTRAITS.tangle, voicePitch: 1.5 },
  // Chapter 9: UMBRA, the thing that rode in the watch (his portrait painted from his rig).
  umbra: { name: 'UMBRA', color: PALETTE.umbra, portrait: HD_PORTRAITS.umbra, voicePitch: 0.4 },
  // Chapter 10: the Iron Vigil's Grand Marshal and one of his squires (portraits painted from their rigs).
  ironcrown: { name: 'IRONCROWN', color: PALETTE.vigil, portrait: HD_PORTRAITS.ironcrown, voicePitch: 0.45 },
  squire: { name: 'SQUIRE', color: 0xd04a58, portrait: HD_PORTRAITS.squire, voicePitch: 1 },
  // Chapter 11: the Lantern's watchman (painted from his rig) and the watch's makers (a swarm of lights, painted in code).
  longwatch: { name: 'LONGWATCH', color: PALETTE.lantern, portrait: HD_PORTRAITS.longwatch, voicePitch: 0.38 },
  thousand: { name: 'THE THOUSAND', color: 0xfff0b0, portrait: HD_PORTRAITS.thousand, voicePitch: 1.8 },
};

export function isCastId(id: string): id is CastId {
  return id in CAST;
}
