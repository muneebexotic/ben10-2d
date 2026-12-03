import { ZENITH, ZENITH_FEEL, ZENITH_MOTOR } from '../../config/aliens/zenith';
import { PALETTE } from '../../config/palette';
import type { FormDefinition } from '../types';
import { ZenithAbilities } from './abilities';
import { ZENITH_ANIMS, ZENITH_ASSETS, ZENITH_FRAME, ZENITH_TEX } from './art';
import { ZENITH_MUSIC, zenithTransform } from './audio';

/**
 * ZENITH (Chapter 12's last stage, an original alien): a night-blue giant mapped in gold star lines, brass plates
 * on its shoulders and forearms, a glass chest over a burning core, a ring of light turning round its head. It is
 * not on the dial: the finale gives it for the face-off with NIGHTFALL and takes it back after (unlockChapter 0).
 * J is SUNFIST, K tapped throws ORBIT (a ring that comes back), K held charges NOVA (a beam out of the core).
 */
export const ZENITH_FORM: FormDefinition = {
  id: 'zenith',
  name: 'ZENITH',
  kind: 'alien',
  unlockChapter: 0,
  texture: ZENITH_TEX.sheet,
  animPrefix: 'zenith',
  frame: ZENITH_FRAME,
  body: ZENITH.body,
  scale: ZENITH.scale,
  motor: ZENITH_MOTOR,
  feel: ZENITH_FEEL,
  maxFormHealth: ZENITH.maxFormHealth,
  theme: {
    color: PALETTE.zenith,
    light: PALETTE.zenithGlow,
    dark: PALETTE.zenithDark,
    burst: 'gold',
    shieldLabel: 'CORE',
    slam: 'constellation',
  },
  hudIcon: ZENITH_TEX.icon,
  touchIcons: { attack: ZENITH_TEX.touchAttack, special: ZENITH_TEX.touchSpecial },
  quips: {
    transform: ['ZENITH!'],
    revert: [],
  },
  tips: {
    intro: { id: 'zenith', text: '{J}: SUNFIST  {K}: ORBIT  HOLD {K}: NOVA', ms: 9000, priority: 6, doneAfter: { action: 'nova', count: 1 } },
  },
  moves: [
    'HOLD {J}: SUNFIST. JAB, CROSS, HAYMAKER',
    '{K}: ORBIT. THE RING GOES OUT, COMES BACK',
    'HOLD {K}: CHARGE THE CORE. LET GO: NOVA',
    'A FULL CHARGE HITS HARDEST',
  ],
  audio: { transform: zenithTransform, music: ZENITH_MUSIC },
  art: { assets: ZENITH_ASSETS, anims: ZENITH_ANIMS },
  reach: { jumpUp: 5, jumpAcross: 5, canBurn: false, canSmash: false, canRunWater: false },
  damageScale: { shot: 0.8, contact: 0.8 },
  createAbilities: () => new ZenithAbilities(),
};
