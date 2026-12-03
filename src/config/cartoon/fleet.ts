import type { CartoonManifest } from './types';

/**
 * Chapter 12's fleet (original designs, painted in code). Charcoal plate and
 * indigo armour with red lights; every red light burns brighter for the tell.
 */

/**
 * TROOPER (the owner's robot, docs/art-refs/trooper-turnaround.webp): charcoal plating over black joints, indigo
 * armour on the shoulders, forearms, thighs, shins and toes, a smooth helmet with a red visor slit and round ear
 * discs, red chevron vents on the chest, an arm cannon on the right forearm with two red light strips, chunky feet.
 */
export const TROOPER_CARTOON: CartoonManifest = {
  id: 'trooper',
  name: 'TROOPER',
  sheets: [{ texture: 'fleet-trooper', frame: { w: 44, h: 54, feetY: 53 } }],
  colors: {
    plate: 0x4a4a56, plateLight: 0x6e6e7e, plateDark: 0x2c2c36, joint: 0x16161c,
    armor: 0x4a3c86, armorLight: 0x7262b8, armorDark: 0x2a2056,
    red: 0xff2a2a, redHot: 0xffb0a0, redDim: 0x8a1a1e,
  },
  clips: {
    idle: 'standing ready, the cannon arm low', walk: 'marching, heavy feet', aim: 'cannon raised level, visor and cannon lights burning (the tell)',
    fire: 'recoiling from a shot, muzzle flash', bashTell: 'shoulder dropped, leaning back (the tell)', bash: 'driving forward shoulder first',
    dazed: 'slumped, the visor flickering', hurt: 'knocked back',
  },
};

/** SEEKER: a small hovering wedge of black plate with indigo fins and one red eye; a thruster glows under its tail. */
export const SEEKER_CARTOON: CartoonManifest = {
  id: 'seeker',
  name: 'SEEKER',
  sheets: [{ texture: 'fleet-seeker', frame: { w: 30, h: 22, feetY: 11 } }],
  colors: { hull: 0x3a3a48, hullLight: 0x62627a, hullDark: 0x1e1e28, fin: 0x4a3c86, finLight: 0x7262b8, eye: 0xff3a3a, eyeHot: 0xffd0c0, thrust: 0xff6a4a },
  clips: { idle: 'hovering, fins trimming', tell: 'nose down, eye blazing (the tell)', fire: 'kicked back by its shot', dazed: 'tumbling, sparking' },
};

/** BREACHER: a boarding pod: a heavy charcoal capsule with indigo ribs and red seams, its nose a hatch that blows open. */
export const BREACHER_CARTOON: CartoonManifest = {
  id: 'breacher',
  name: 'BREACHER',
  sheets: [{ texture: 'fleet-breacher', frame: { w: 44, h: 48, feetY: 47 } }],
  colors: { hull: 0x3e3e4c, hullLight: 0x666678, hullDark: 0x22222c, rib: 0x4a3c86, ribLight: 0x7262b8, seam: 0xff2a2a, seamHot: 0xffb0a0, inside: 0x0e0c14 },
  clips: { idle: 'planted in the floor, steaming, seams pulsing', fall: 'streaking down, flames round its nose', open: 'hatch blown open', dazed: 'dented, sparking' },
};

/** SIPHON LENS: a hovering ring of black plate round a great glass lens; it drinks light, then its shutters open and it vents. */
export const LENS_CARTOON: CartoonManifest = {
  id: 'lens',
  name: 'SIPHON LENS',
  sheets: [{ texture: 'fleet-lens', frame: { w: 36, h: 36, feetY: 18 } }],
  colors: { ring: 0x34344a, ringLight: 0x5a5a78, ringDark: 0x1a1a26, glass: 0xffe2a0, glassDeep: 0xb88a3a, shutter: 0x4a3c86, red: 0xff2a2a },
  clips: { idle: 'drinking: light spirals into the lens', tell: 'shutters opening, red rim (the tell)', vent: 'shutters open, venting', dazed: 'cracked, dark' },
};
