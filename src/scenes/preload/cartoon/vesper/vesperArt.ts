import type Phaser from 'phaser';
import { TILE } from '../../../../config/constants';
import { makeHdImage, makeHdSheet } from '../hdTexture';
import { INK, LINE, mix, type Paint, shadeOf } from '../paint';
import { VESPER_ART } from './keys';

/**
 * Chapter 9's world art (HD, painted in code): the storm over Mount Vesper
 * (sky, clouds, the far hills and the observatory on its summit, rain,
 * lightning), the hill path (pines, the lightning pine, the weather
 * station's ruin, the caretaker's porch), the house (wallpaper, furniture,
 * lamps), the root cellar and the cave (stone, glow-worms, timbers, the
 * generator), the observatory's hall and its dome (brass, star charts, the
 * great telescope, the big mirror, the crank) and the dawn. Everything is
 * this game's own design.
 */
export { VESPER_ART };

/** Lamp frames: dark, lit. */
export const LAMP_FRAME = { off: 0, on: 1 } as const;

const STORM = { top: 0x080a18, mid: 0x161c36, low: 0x262c4c, horizon: 0x343a5c, cloud: 0x1c2038, cloudLight: 0x3a4068, cloudDark: 0x0e1022 } as const;
const PINE = { dark: 0x0e1a1e, mid: 0x18282c, wet: 0x3a5a62 } as const;
const WOOD = { light: 0xa87a52, mid: 0x7a5236, dark: 0x4a301e } as const;
const BRASS = { light: 0xf2d27a, mid: 0xc89a3a, dark: 0x7a5a1a } as const;
const GLOW = { lamp: 0xffd88a, cave: 0xfff2c8, worm: 0x7af0ff } as const;

// ---------------------------------------------------------------- The storm

function sky(p: Paint, w: number, h: number): void {
  p.fill(p.rrect(0, 0, w, h, 0), { linear: [0, 0, 0, h], stops: [[0, STORM.top], [0.5, STORM.mid], [0.82, STORM.low], [1, STORM.horizon]] });
  // Heavy cloud masses, darker underneath, brushed with a little light on top.
  for (let i = 0; i < 26; i++) {
    const x = (Math.sin(i * 51.3) * 0.5 + 0.5) * w;
    const y = 20 + (Math.sin(i * 17.9 + 2) * 0.5 + 0.5) * h * 0.55;
    const rx = 40 + (i % 5) * 16;
    const ry = 12 + (i % 3) * 6;
    p.fill(p.ellipse(x, y, rx, ry), mix(STORM.cloudDark, STORM.cloud, (i % 4) / 4), 0.7);
    p.fill(p.ellipse(x - rx * 0.2, y - ry * 0.45, rx * 0.6, ry * 0.35), STORM.cloudLight, 0.18);
  }
}

/** A band of low storm cloud (wraps side to side: the billows stay off its edges, the base runs the whole width). */
function clouds(p: Paint, w: number, h: number): void {
  p.fill(p.rrect(0, h * 0.55, w, h * 0.45, 0), { linear: [0, h * 0.55, 0, h], stops: [[0, STORM.cloud, 0], [0.4, STORM.cloud, 0.85], [1, STORM.cloudDark, 0.95]] });
  for (let i = 0; i < 16; i++) {
    const x = 30 + (i / 15) * (w - 60);
    const y = h * 0.55 + Math.sin(i * 2.3) * 8;
    const r = 22 + (i % 4) * 7;
    p.fill(p.circle(x, y, r), mix(STORM.cloud, STORM.cloudDark, (i % 3) / 3), 0.9);
    p.fill(p.ellipse(x - r * 0.25, y - r * 0.55, r * 0.55, r * 0.25), STORM.cloudLight, 0.22);
  }
}

/** The far hills (wraps): layered ridges. */
function hills(p: Paint, w: number, h: number): void {
  const ridge = (base: number, amp: number, k: number, color: number) => {
    const pts: number[] = [0, h];
    for (let x = 0; x <= w; x += 20) pts.push(x, base - Math.abs(Math.sin((x / w) * Math.PI * k)) * amp - Math.sin(x * 0.07) * 4);
    pts.push(w, h);
    p.fill(p.poly(pts), color);
  };
  ridge(h * 0.45, 26, 2, 0x1c223a);
  ridge(h * 0.62, 18, 3, 0x141a2c);
  ridge(h * 0.8, 10, 5, 0x0e1220);
}

/** Mount Vesper's summit far off: the observatory's dome against the clouds, a single window. Origin at its foot. */
function obsFar(p: Paint): void {
  // Its own hill, a shade lighter than the sky so the summit reads.
  p.fill(p.poly([-98, 0, -60, -20, -24, -38, 22, -42, 60, -24, 100, 0]), 0x2a3252);
  p.line([-60, -20, -24, -38, 22, -42, 60, -24], 0.8, 0x4a5478, false, 0.6);
  // The tower and the dome with its slit.
  p.fill(p.rrect(-10, -66, 22, 26, 0), 0x1c2238);
  p.fill(p.poly([-14, -66, -12, -76, -2, -84, 8, -84, 16, -76, 18, -66]), 0x262c48);
  p.fill(p.rrect(1, -84, 3, 18, 0), 0x0a0c16);
  p.fill(p.rrect(-26, -52, 16, 12, 0), 0x1a2034);
  p.glow(-18, -46, 6, GLOW.lamp, 0.5);
  p.fill(p.rrect(-20, -48, 3, 3, 0.4), GLOW.lamp, 0.9);
}

/** Pines against the sky (wraps): dark spires with a wet sheen. */
function pines(p: Paint, w: number, h: number): void {
  for (let i = 0; i < 22; i++) {
    const x = 8 + (i / 21) * (w - 16) + Math.sin(i * 5.1) * 6;
    const th = 50 + ((i * 37) % 50);
    const tw = 12 + ((i * 13) % 8);
    const pts: number[] = [x, h - th];
    for (let k = 1; k <= 5; k++) {
      const y = h - th + (th * k) / 5;
      const spread = (tw * k) / 5;
      pts.push(x + spread, y - 2, x + spread * 0.55, y - 2);
    }
    pts.push(x + 2, h, x - 2, h);
    for (let k = 5; k >= 1; k--) {
      const y = h - th + (th * k) / 5;
      const spread = (tw * k) / 5;
      pts.push(x - spread * 0.55, y - 2, x - spread, y - 2);
    }
    p.fill(p.poly(pts), i % 2 ? PINE.dark : PINE.mid);
  }
  p.fill(p.rrect(0, h - 6, w, 6, 0), PINE.dark);
}

/** Rain: thin slanted streaks (tiles side by side and top to bottom). */
function rain(p: Paint, w: number, h: number): void {
  for (let i = 0; i < 140; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * w;
    const y = (Math.sin(i * 78.233) * 0.5 + 0.5) * h;
    const len = 7 + (i % 4) * 3;
    p.line([x, y, x - len * 0.28, y + len], 0.35 + (i % 3) * 0.12, 0xc8d8ff, false, 0.22 + (i % 5) * 0.06);
  }
}

/** Lightning bolts (frames: three shapes). Origin at the top middle; 240 tall. */
function bolt(p: Paint, frame: number): void {
  const pts: number[] = [0, 0];
  let x = 0;
  const seg = 12;
  for (let i = 1; i <= seg; i++) {
    x += Math.sin(i * (2.1 + frame) + frame * 4) * 14;
    pts.push(x, (i / seg) * 240);
  }
  p.line(pts, 9, 0x8a9aff, false, 0.18);
  p.line(pts, 4, 0xc8d4ff, false, 0.5);
  p.line(pts, 1.6, 0xffffff, false, 1);
  // A fork or two.
  for (const k of [3 + frame, 7]) {
    const bx = pts[k * 2];
    const by = pts[k * 2 + 1];
    const dir = k % 2 ? 1 : -1;
    const fork = [bx, by, bx + dir * 12, by + 18, bx + dir * 8, by + 30, bx + dir * 20, by + 46];
    p.line(fork, 3, 0xc8d4ff, false, 0.4);
    p.line(fork, 1, 0xffffff, false, 0.9);
  }
}

function mist(p: Paint, w: number, h: number): void {
  for (let i = 0; i < 9; i++) p.fill(p.ellipse(20 + i * (w - 40) / 8, h / 2 + Math.sin(i) * 4, 46, 10), 0x8a94b8, 0.12);
}

/** The dawn sky (the end of the night): violet up top to gold at the horizon, the sun's edge rising. */
function dawn(p: Paint, w: number, h: number): void {
  p.fill(p.rrect(0, 0, w, h, 0), { linear: [0, 0, 0, h], stops: [[0, 0x2a2a5a], [0.45, 0x8a4a7a], [0.72, 0xf08a5a], [1, 0xffd88a]] });
  p.glow(w * 0.6, h, 160, 0xfff2b0, 0.75);
  p.fill(p.circle(w * 0.6, h + 10, 34), { radial: [w * 0.6, h, 4, w * 0.6, h + 10, 34], stops: [[0, 0xffffff], [1, 0xffe08a]] });
  for (let i = 0; i < 6; i++) p.fill(p.ellipse(60 + i * 110, h * (0.35 + (i % 3) * 0.1), 70, 5), 0xffb0a0, 0.3);
}

// ---------------------------------------------------------------- The road and the hill

/** A road guardrail section, 64 wide. Origin at its foot, left. */
function guardrail(p: Paint): void {
  for (const x of [6, 38]) p.shape(p.rrect(x, -14, 3, 14, 0.4), { fill: 0x5a6070, ink: LINE * 0.6 });
  p.shape(p.rrect(0, -13, 64, 5, 1.2), { fill: { linear: [0, -13, 0, -8], stops: [[0, 0xc8d0dc], [1, 0x7a8294]] }, ink: LINE * 0.8 });
  p.line([0, -11.6, 64, -11.6], 0.4, 0xffffff, false, 0.5);
}

/** A green road sign: the observatory's dome and an arrow up the hill. Origin at its foot. */
function sign(p: Paint): void {
  for (const x of [-10, 9]) p.shape(p.rrect(x, -26, 2.2, 26, 0.4), { fill: 0x6a7080, ink: LINE * 0.5 });
  const board = p.rrect(-18, -50, 38, 26, 2);
  p.shape(board, { fill: 0x1a6a3a, ink: LINE });
  p.stroke(p.rrect(-16, -48, 34, 22, 1.4), 0xe8f0e0, 0.8);
  p.fill(p.poly([-10, -32, -10, -38, -6, -43, 0, -45, 6, -43, 10, -38, 10, -32]), 0xe8f0e0);
  p.fill(p.rrect(-1, -45, 2, 7, 0), 0x1a6a3a);
  p.fill(p.poly([12, -40, 16, -36, 12, -32]), 0xe8f0e0);
  p.line([6, -36, 13, -36], 1.2, 0xe8f0e0);
}

/**
 * The lightning pine: a tall lone pine, scorched at its crown. Its trunk stands at the origin; its boughs reach the
 * ledges the level puts at 64, 128 and 192 px up (the branches are the ledges' tiles; these are the needles round them).
 */
function pine(p: Paint): void {
  p.shape(p.poly([-4, 0, -2.6, -300, 2.6, -300, 4, 0]), { fill: { linear: [-4, 0, 4, 0], stops: [[0, 0x3a2418], [1, 0x6a4430]] }, ink: LINE });
  for (let y = -20; y > -290; y -= 18) p.line([-2, y, 1, y - 5], 0.5, 0x2a1a10, false, 0.6);
  const tiers = [[-64, 40], [-128, 34], [-192, 28], [-246, 20], [-292, 12]] as const;
  for (const [y, s] of tiers) {
    const bough = p.poly([0, y - s * 1.4, s, y + 4, s * 0.4, y + 1, s * 0.7, y + 10, -s * 0.7, y + 10, -s * 0.4, y + 1, -s, y + 4]);
    p.shape(bough, { fill: { linear: [0, y - s, 0, y + 10], stops: [[0, PINE.wet], [0.5, PINE.mid], [1, PINE.dark]] }, ink: LINE });
  }
  // The crown, burnt black where the storm keeps hitting it.
  p.fill(p.poly([-6, -292, 0, -312, 6, -292]), 0x0a0a0e);
  p.line([0, -300, -3, -306, 1, -310], 0.7, 0xff9a3a, false, 0.6);
}

function bush(p: Paint): void {
  for (const [x, y, r] of [[-10, -6, 8], [0, -9, 10], [10, -6, 8]] as const) p.shape(p.circle(x, y, r), { fill: { linear: [0, -18, 0, 0], stops: [[0, PINE.wet], [1, PINE.dark]] }, ink: LINE * 0.7 });
}

function rock(p: Paint): void {
  const r = p.smooth([-14, 0, -12, -8, -4, -13, 6, -12, 13, -6, 14, 0]);
  p.shape(r, { fill: { linear: [0, -13, 0, 0], stops: [[0, 0x5a5a64], [1, 0x2c2c34]] }, ink: LINE });
  p.line([-6, -10, -1, -12, 4, -11], 0.5, 0x8a8a96, false, 0.5);
  p.fill(p.ellipse(4, -4, 3, 1.4), 0x3a4a3a, 0.6);
}

/** The fallen pine's root ball at the end of its log. Origin at its foot. */
function log(p: Paint): void {
  p.shape(p.smooth([-14, 0, -16, -14, -8, -24, 4, -22, 14, -12, 12, 0]), { fill: 0x3a2a1e, ink: LINE });
  for (const a of [0.4, 1.2, 2.2, 2.9]) p.line([0, -12, Math.cos(a) * 16, -12 - Math.sin(a) * 14], 1.2, 0x2a1a10);
  p.fill(p.circle(0, -12, 5), 0x7a5a3a);
  p.stroke(p.circle(0, -12, 3), 0x5a3a24, 0.6);
}

function fence(p: Paint): void {
  for (const x of [2, 24, 46]) p.shape(p.rrect(x, -20, 3, 20, 0.6), { fill: WOOD.mid, ink: LINE * 0.6 });
  for (const y of [-16, -8]) p.shape(p.rrect(0, y, 48, 2.4, 0.6), { fill: WOOD.light, ink: LINE * 0.6 });
}

/** The weather station's ruin: a shack with a sagging roof (its roof is a ledge 64 px up), an anemometer, a broken window. Origin at its foot. */
function station(p: Paint): void {
  const shack = p.poly([-48, 0, -48, -60, 46, -60, 46, 0]);
  p.shape(shack, { fill: { linear: [0, -60, 0, 0], stops: [[0, 0x4a4a5a], [1, 0x2a2a36]] }, ink: LINE });
  p.within(shack, () => {
    for (let x = -46; x < 46; x += 8) p.line([x, -60, x, 0], 0.5, 0x1a1a24, false, 0.6);
  });
  p.shape(p.rrect(-20, -44, 18, 14, 1), { fill: 0x0e1220, ink: LINE * 0.8 });
  p.line([-20, -44, -10, -36, -6, -42], 0.6, 0xc8d8ff, false, 0.6);
  p.shape(p.rrect(10, -36, 18, 36, 1), { fill: WOOD.dark, ink: LINE * 0.8 });
  // The anemometer on its mast, one cup gone.
  p.line([30, -64, 30, -96], 1.4, 0x8a90a0);
  p.line([22, -96, 38, -96], 0.9, 0x8a90a0);
  for (const x of [22, 38]) p.shape(p.circle(x, -95, 2.2), { fill: 0xc8d0dc, ink: LINE * 0.5 });
}

/**
 * The caretaker's house from the porch: clapboard and a bay window behind the porch, the porch's posts and its roof
 * (a ledge five rows up), the front door at the right edge. Origin at the door's foot (the house's front wall).
 */
function porch(p: Paint): void {
  // The house's front wall above and behind the porch, up to the gable.
  const wallPath = p.poly([-200, 0, -200, -250, -100, -330, 0, -250, 0, 0]);
  p.shape(wallPath, { fill: { linear: [0, -330, 0, 0], stops: [[0, 0x3a3048], [1, 0x241e30]] }, ink: LINE * 1.2 });
  p.within(wallPath, () => {
    for (let y = -320; y < 0; y += 7) p.line([-200, y, 0, y], 0.5, 0x16121e, false, 0.7);
  });
  // An attic window, dark, and a lit one that's gone out.
  p.shape(p.circle(-100, -270, 14), { fill: 0x0e1220, ink: LINE });
  p.line([-114, -270, -86, -270], 0.8, 0x3a3048).line([-100, -284, -100, -256], 0.8, 0x3a3048);
  for (const x of [-170, -120]) {
    p.shape(p.rrect(x, -200, 30, 44, 2), { fill: { linear: [x, -200, x, -156], stops: [[0, 0x1c2440], [1, 0x0e1220]] }, ink: LINE });
    p.line([x + 15, -200, x + 15, -156], 0.8, 0x3a3048).line([x, -178, x + 30, -178], 0.8, 0x3a3048);
  }
  // The porch roof: an eave over the posts, five rows up.
  p.shape(p.poly([-150, -80, -150, -86, 6, -92, 6, -80]), { fill: 0x2a2234, ink: LINE });
  for (let x = -146; x < 4; x += 10) p.line([x, -80, x, -74], 0.8, 0xc8c0b0, false, 0.8);
  for (const x of [-140, -60]) p.shape(p.rrect(x - 3, -80, 6, 80, 1), { fill: { linear: [x - 3, 0, x + 3, 0], stops: [[0, 0xd8d0c0], [1, 0x8a8478]] }, ink: LINE });
  // The railing.
  p.shape(p.rrect(-150, -26, 84, 3, 0.8), { fill: 0xd8d0c0, ink: LINE * 0.7 });
  for (let x = -146; x < -66; x += 7) p.line([x, -23, x, 0], 1.2, 0xb8b0a0);
  // The front door's frame at the house wall (the door itself is the opening in the wall).
  p.shape(p.rrect(-10, -100, 10, 100, 0), { fill: 0x2a2234, ink: LINE });
  p.shape(p.rrect(-4, -104, 22, 8, 1), { fill: 0x3a3048, ink: LINE * 0.8 });
}

/** Steam from the broken-down engine down the road (frames: two puffs). Origin at its middle. */
function steam(p: Paint, frame: number): void {
  for (let i = 0; i < 4; i++) p.fill(p.circle(-8 + i * 5 + frame * 2, Math.sin(i + frame) * 3, 6 + (i % 2) * 2), 0xd8dce8, 0.35);
}

// ---------------------------------------------------------------- Lamps (frames: off, on). Origin at the foot.

function lampTrail(p: Paint, on: number): void {
  p.shape(p.rrect(-2, -50, 4, 50, 0.8), { fill: WOOD.mid, ink: LINE * 0.7 });
  p.shape(p.rrect(-2, -50, 12, 3, 0.6), { fill: WOOD.dark, ink: LINE * 0.6 });
  p.line([8, -47, 8, -42], 0.6, INK);
  if (on) p.glow(8, -35, 22, GLOW.lamp, 0.7);
  const glass = p.rrect(4, -42, 8, 11, 1.6);
  p.shape(glass, { fill: on ? { radial: [8, -36, 1, 8, -36, 7], stops: [[0, 0xffffff], [0.5, 0xffe8a8], [1, 0xf2b84a]] } : 0x2a3040, ink: LINE * 0.8 });
  p.shape(p.poly([3, -42, 8, -46, 13, -42]), { fill: 0x2a2234, ink: LINE * 0.6 });
  p.fill(p.rrect(3.5, -31.5, 9, 1.8, 0.4), 0x2a2234);
}

function lampHouse(p: Paint, on: number): void {
  p.shape(p.rrect(-1, -34, 2, 34, 0.4), { fill: BRASS.dark, ink: LINE * 0.5 });
  p.shape(p.ellipse(0, -1, 6, 1.6), { fill: BRASS.mid, ink: LINE * 0.6 });
  if (on) p.glow(0, -34, 20, GLOW.lamp, 0.65);
  const shade = p.poly([-8, -32, -5, -44, 5, -44, 8, -32]);
  p.shape(shade, { fill: on ? { linear: [0, -44, 0, -32], stops: [[0, 0xfff2c8], [1, 0xf2c27a]] } : 0x6a3a4a, ink: LINE * 0.8 });
  if (!on) p.line([-6, -36, 6, -36], 0.5, 0x4a2a34, false, 0.8);
}

function lampCave(p: Paint, on: number): void {
  for (const [x0, x1] of [[-8, -1], [8, 1], [0, 0]] as const) p.line([x0, 0, x1, -26], 1.2, 0x5a6070);
  p.shape(p.rrect(-6, -36, 12, 10, 2), { fill: 0xd8a83a, ink: LINE * 0.8 });
  if (on) p.glow(0, -31, 24, GLOW.cave, 0.65);
  p.shape(p.circle(0, -31, 3.6), { fill: on ? 0xffffff : 0x3a4050, ink: LINE * 0.6 });
  for (const x of [-2.4, 0, 2.4]) p.line([x, -35, x, -27], 0.4, INK, false, 0.8);
}

function lampBrass(p: Paint, on: number): void {
  p.shape(p.rrect(-1.6, -42, 3.2, 42, 1), { fill: { linear: [-1.6, 0, 1.6, 0], stops: [[0, BRASS.light], [1, BRASS.dark]] }, ink: LINE * 0.6 });
  p.shape(p.ellipse(0, -1, 7, 1.8), { fill: BRASS.mid, ink: LINE * 0.6 });
  if (on) p.glow(0, -46, 22, 0xfff2c8, 0.7);
  p.shape(p.circle(0, -46, 5), { fill: on ? { radial: [-1, -48, 0.5, 0, -46, 5], stops: [[0, 0xffffff], [1, 0xffe0a0]] } : 0x2a3040, ink: LINE * 0.7, gloss: { x: -1.6, y: -48, rx: 1.4, ry: 0.8, alpha: 0.6 } });
}

// ---------------------------------------------------------------- Indoor back walls (64x64 panels)

/** The house (frames: striped wallpaper, damask, a window on the storm, wainscot). */
function wallHouse(p: Paint, frame: number): void {
  const s = 4 * TILE;
  p.fill(p.rrect(0, 0, s, s, 0), 0x2e2238);
  if (frame === 0) for (let x = 0; x < s; x += 8) p.fill(p.rrect(x, 0, 3, s, 0), 0x3a2a46, 0.9);
  if (frame === 1) {
    for (let y = 0; y < s; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < s; x += 16) {
      p.fill(p.smooth([x + 8, y + 1, x + 13, y + 8, x + 8, y + 15, x + 3, y + 8]), 0x3e2c4a, 0.9);
      p.fill(p.circle(x + 8, y + 8, 1.2), 0x5a4466, 0.8);
    }
  }
  if (frame === 2) {
    for (let x = 0; x < s; x += 8) p.fill(p.rrect(x, 0, 3, s, 0), 0x3a2a46, 0.9);
    const glass = p.rrect(16, 8, 32, 46, 3);
    p.shape(glass, { fill: { linear: [16, 8, 16, 54], stops: [[0, 0x1c2844], [1, 0x0c1222]] }, ink: LINE * 1.2 });
    p.within(glass, () => {
      for (let i = 0; i < 14; i++) p.line([18 + i * 2.4, 8 + (i * 7) % 30, 17 + i * 2.4, 14 + (i * 7) % 30], 0.4, 0xa8b8e0, false, 0.5);
    });
    p.line([32, 8, 32, 54], 1, 0x4a3a40).line([16, 30, 48, 30], 1, 0x4a3a40);
    p.shape(p.rrect(12, 54, 40, 3, 0.6), { fill: WOOD.mid, ink: LINE * 0.6 });
    for (const x of [10, 44]) p.fill(p.rrect(x, 6, 10, 48, 0), 0x5a1a2a, 0.85);
  }
  if (frame === 3) {
    // Wainscot: wood panels to waist height, the chair rail across the top of the panel.
    p.fill(p.rrect(0, 16, s, s - 16, 0), { linear: [0, 16, 0, s], stops: [[0, WOOD.mid], [1, WOOD.dark]] });
    for (const x of [4, 36]) p.stroke(p.rrect(x, 22, 24, 36, 1.4), shadeOf(WOOD.dark, 0.3), 0.8);
    p.fill(p.rrect(0, 14, s, 4, 0), WOOD.light);
    p.line([0, 18, s, 18], 0.6, INK, false, 0.8);
    for (let x = 0; x < s; x += 8) p.fill(p.rrect(x, 0, 3, 14, 0), 0x3a2a46, 0.9);
  }
}

/** Stone and rock (frames: cave rock, rock with roots, rock with glow-worm specks, cellar brick). */
function wallCave(p: Paint, frame: number): void {
  const s = 4 * TILE;
  if (frame === 3) {
    p.fill(p.rrect(0, 0, s, s, 0), 0x2a2630);
    for (let y = 0; y < s; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < s; x += 16) p.shape(p.rrect(x + 0.6, y + 0.6, 14.8, 6.8, 1.2), { fill: mix(0x3a3440, 0x4a4250, ((x + y) % 3) / 3), ink: 0.4 });
    return;
  }
  p.fill(p.rrect(0, 0, s, s, 0), 0x1c2230);
  for (let i = 0; i < 9; i++) {
    const x = (Math.sin(i * 7.7 + frame) * 0.5 + 0.5) * s;
    const y = (Math.sin(i * 3.3 + frame * 2) * 0.5 + 0.5) * s;
    p.fill(p.ellipse(x, y, 10 + (i % 3) * 4, 6 + (i % 2) * 3, i), mix(0x242a3a, 0x2e3446, (i % 3) / 3), 0.9);
  }
  if (frame === 1) for (const x of [12, 40]) p.line([x, 0, x + 3, 14, x - 2, 26, x + 2, 40], 0.9, 0x3a2a1e, true, 0.8);
  if (frame === 2) for (let i = 0; i < 12; i++) p.fill(p.circle((i * 23) % s, (i * 37) % s, 0.7), GLOW.worm, 0.7);
}

/** The observatory's hall (frames: brass-riveted panel, an arched window on the storm, a star chart, bookshelves built in). */
function wallObs(p: Paint, frame: number): void {
  const s = 4 * TILE;
  p.fill(p.rrect(0, 0, s, s, 0), 0x22263a);
  p.stroke(p.rrect(2, 2, s - 4, s - 4, 2), 0x34384e, 1);
  for (const [x, y] of [[5, 5], [s - 5, 5], [5, s - 5], [s - 5, s - 5]] as const) p.fill(p.circle(x, y, 1.1), BRASS.mid, 0.8);
  if (frame === 1) {
    const arch = p.poly([16, 56, 16, 22, 20, 12, 32, 6, 44, 12, 48, 22, 48, 56]);
    p.shape(arch, { fill: { linear: [0, 6, 0, 56], stops: [[0, 0x2a3458], [1, 0x101628]] }, ink: LINE * 1.2 });
    p.within(arch, () => {
      for (let i = 0; i < 10; i++) p.line([20 + i * 3, 10 + (i * 11) % 34, 19 + i * 3, 16 + (i * 11) % 34], 0.4, 0xa8b8e0, false, 0.5);
    });
    p.stroke(arch, BRASS.mid, 1);
    p.line([32, 6, 32, 56], 0.8, BRASS.dark).line([16, 34, 48, 34], 0.8, BRASS.dark);
  }
  if (frame === 2) {
    p.shape(p.circle(32, 32, 22), { fill: 0x141a30, ink: LINE });
    p.stroke(p.circle(32, 32, 22), BRASS.mid, 1);
    p.stroke(p.circle(32, 32, 14), 0x4a5480, 0.5);
    const stars = [[24, 22], [30, 18], [38, 24], [42, 34], [34, 40], [26, 38], [20, 30]] as const;
    for (let i = 0; i < stars.length - 1; i++) p.line([stars[i][0], stars[i][1], stars[i + 1][0], stars[i + 1][1]], 0.4, 0x8a9ad8, false, 0.7);
    for (const [x, y] of stars) p.fill(p.star(x, y, 1.6, 0.6, 4), 0xf0f0ff);
  }
  if (frame === 3) {
    for (const y of [14, 32, 50]) {
      p.fill(p.rrect(4, y, s - 8, 2.4, 0), WOOD.dark);
      for (let x = 6; x < s - 8; x += 3.4) p.fill(p.rrect(x, y - 11 + ((x * 7) % 4), 2.8, 11 - ((x * 7) % 4), 0.4), mix(0x6a2a3a, 0x2a4a6a, (x * 13) % 1));
    }
  }
}

/** The dome's inside (frames: riveted ribs, ribs with a porthole). */
function wallDome(p: Paint, frame: number): void {
  const s = 4 * TILE;
  // Curved steel plates between ribs: one rib a panel (the panels tile into a ribbed dome).
  p.fill(p.rrect(0, 0, s, s, 0), { linear: [0, 0, s, 0], stops: [[0, 0x181c2e], [0.5, 0x22263a], [1, 0x181c2e]] });
  p.fill(p.rrect(0, 0, 6, s, 0), 0x2c3048);
  p.line([5.5, 0, 5.5, s], 0.5, 0x3e4260, false, 0.8);
  for (let y = 4; y < s; y += 8) p.fill(p.circle(3, y, 0.9), 0x6a7090);
  for (const y of [21, 42]) p.line([6, y, s, y], 0.5, 0x10131f, false, 0.7);
  if (frame === 1) {
    p.shape(p.circle(19, 30, 8), { fill: 0x0e1424, ink: LINE });
    p.stroke(p.circle(19, 30, 8), BRASS.mid, 1.4);
  }
}

// ---------------------------------------------------------------- Furniture and fittings

function bookcase(p: Paint): void {
  p.shape(p.rrect(-16, -56, 32, 56, 1), { fill: WOOD.dark, ink: LINE });
  for (const y of [-42, -28, -14]) {
    p.fill(p.rrect(-14, y, 28, 2, 0), WOOD.light);
    for (let x = -13; x < 12; x += 3) p.fill(p.rrect(x, y - 11 + ((x * 5 + y) & 3), 2.6, 11 - ((x * 5 + y) & 3), 0.3), [0x6a2a3a, 0x2a4a6a, 0x3a5a2a, 0x8a6a2a][(x + 20) % 4]);
  }
}

function clock(p: Paint): void {
  p.shape(p.rrect(-8, -60, 16, 60, 2), { fill: { linear: [-8, 0, 8, 0], stops: [[0, WOOD.mid], [1, WOOD.dark]] }, ink: LINE });
  p.shape(p.circle(0, -48, 6), { fill: 0xf0e8d8, ink: LINE * 0.8 });
  p.line([0, -48, 0, -52], 0.6, INK).line([0, -48, 3, -48], 0.6, INK);
  p.shape(p.rrect(-4, -36, 8, 26, 1), { fill: 0x1a1220, ink: LINE * 0.6 });
  p.line([0, -34, 0, -18], 0.5, BRASS.mid);
  p.fill(p.circle(0, -17, 2.4), BRASS.light);
}

/** The parlour's fireplace (frames: cold, burning). Origin at its foot. */
function fireplace(p: Paint, on: number): void {
  p.shape(p.rrect(-30, -50, 60, 50, 1), { fill: 0x5a4a52, ink: LINE });
  p.shape(p.rrect(-34, -54, 68, 6, 1), { fill: WOOD.mid, ink: LINE });
  const mouth = p.poly([-18, 0, -18, -26, -12, -34, 12, -34, 18, -26, 18, 0]);
  p.shape(mouth, { fill: 0x0e0a10, ink: LINE });
  if (on) {
    p.glow(0, -10, 30, 0xff9a3a, 0.7);
    for (const [x, h] of [[-8, 16], [0, 22], [8, 14]] as const) p.fill(p.smooth([x - 5, 0, x, -h, x + 5, 0]), { linear: [0, -h, 0, 0], stops: [[0, 0xfff2a0], [1, 0xf25a1a]] });
  }
  p.fill(p.rrect(-14, -3, 28, 3, 1), 0x3a2418);
}

function armchair(p: Paint): void {
  p.shape(p.rrect(-13, -26, 26, 20, 4), { fill: 0x5a1a2a, ink: LINE });
  p.shape(p.rrect(-15, -16, 30, 10, 3), { fill: 0x6a2232, ink: LINE });
  for (const x of [-12, 10]) p.fill(p.rrect(x, -6, 2, 6, 0.4), WOOD.dark);
}

function rug(p: Paint): void {
  p.shape(p.rrect(-40, -4, 80, 4, 1.4), { fill: 0x6a2a3a, ink: LINE * 0.6 });
  for (let x = -36; x < 38; x += 8) p.fill(p.poly([x, -2, x + 2, -3.4, x + 4, -2, x + 2, -0.6]), 0xd8a83a, 0.8);
}

/** A chandelier hanging from its chain (origin at the ceiling). */
function chandelier(p: Paint): void {
  p.line([0, 0, 0, 12], 0.7, BRASS.dark);
  p.shape(p.ellipse(0, 16, 16, 3), { fill: BRASS.mid, ink: LINE * 0.7 });
  for (const x of [-14, -7, 0, 7, 14]) {
    p.line([x, 15, x, 10], 0.8, 0xf0e8d8);
    p.fill(p.circle(x, 22, 1.4), 0xc8d8ff, 0.7);
  }
}

/** A painting: a dark landscape with the observatory on its hill. */
function portrait(p: Paint): void {
  p.shape(p.rrect(-12, -30, 24, 30, 1), { fill: BRASS.mid, ink: LINE });
  p.fill(p.rrect(-9, -27, 18, 24, 0), { linear: [0, -27, 0, -3], stops: [[0, 0x2a3458], [1, 0x101420]] });
  p.fill(p.poly([-9, -6, -4, -12, 2, -10, 9, -14, 9, -3, -9, -3]), 0x0a0e18);
  p.fill(p.poly([2, -10, 2, -14, 4, -16, 6, -14, 6, -10]), 0x1c2238);
}

/** A tall door that slams shut (the parlour's), 12 rows high. Origin at the top left. */
function door(p: Paint): void {
  const h = 12 * TILE;
  p.shape(p.rrect(0.5, 0, TILE - 1, h, 1), { fill: { linear: [0, 0, TILE, 0], stops: [[0, WOOD.mid], [1, WOOD.dark]] }, ink: LINE });
  for (let y = 10; y < h - 10; y += 46) p.stroke(p.rrect(3, y, TILE - 6, 38, 1), shadeOf(WOOD.dark, 0.3), 0.7);
  p.fill(p.circle(TILE - 4, h * 0.55, 1.4), BRASS.light);
}

/** Wine racks (64 wide, 64 tall). */
function racks(p: Paint): void {
  p.fill(p.rrect(0, 0, 64, 64, 0), 0x2a1e1a);
  for (let y = 4; y < 64; y += 10) for (let x = 4; x < 64; x += 10) {
    p.stroke(p.rrect(x, y, 9, 9, 0), WOOD.dark, 0.8);
    if ((x * 3 + y) % 4 !== 0) p.fill(p.circle(x + 4.5, y + 4.5, 3), 0x2a4a2a, 0.9);
  }
}

function barrel(p: Paint): void {
  p.shape(p.smooth([-9, 0, -10, -11, -9, -22, 9, -22, 10, -11, 9, 0]), { fill: { linear: [-10, 0, 10, 0], stops: [[0, WOOD.dark], [0.5, WOOD.mid], [1, WOOD.dark]] }, ink: LINE });
  for (const y of [-18, -4]) p.line([-9.6, y, 9.6, y], 1, 0x3a3a44);
}

/** Glow-worm threads hanging from a cave ceiling (frames: two shimmers). Origin at the ceiling. */
function glowworms(p: Paint, frame: number): void {
  for (let i = 0; i < 14; i++) {
    const x = 2 + i * 4.4;
    const len = 8 + ((i * 7 + frame * 3) % 24);
    p.line([x, 0, x + Math.sin(i) * 0.8, len], 0.3, 0xa8f0ff, false, 0.45);
    p.glow(x, len, 3, GLOW.worm, (i + frame) % 2 ? 0.9 : 0.5);
  }
}

function stalactite(p: Paint): void {
  p.shape(p.poly([-7, 0, 7, 0, 2, 18, 0, 30, -2, 18]), { fill: { linear: [0, 0, 0, 30], stops: [[0, 0x3a4256], [1, 0x6a7290]] }, ink: LINE * 0.8 });
}

/** A mine's timber frame: two posts and a beam (64 wide, 96 tall). Origin at its foot, left. */
function timber(p: Paint): void {
  for (const x of [2, 56]) p.shape(p.rrect(x, -96, 6, 96, 0.6), { fill: { linear: [x, 0, x + 6, 0], stops: [[0, WOOD.mid], [1, WOOD.dark]] }, ink: LINE });
  p.shape(p.rrect(0, -98, 64, 7, 0.6), { fill: WOOD.mid, ink: LINE });
}

/** The observatory's generator (frames: dead, running). Origin at its foot. */
function generator(p: Paint, on: number): void {
  p.shape(p.rrect(-26, -34, 52, 34, 3), { fill: { linear: [0, -34, 0, 0], stops: [[0, 0x6a7a5a], [1, 0x3a4a32]] }, ink: LINE });
  for (let x = -20; x < 0; x += 4) p.line([x, -28, x, -8], 0.9, 0x2a3424);
  // The pull-starter's handle and cord.
  p.line([16, -34, 20, -42], 0.8, INK);
  p.shape(p.rrect(16, -46, 10, 4, 1.4), { fill: 0xd83a2a, ink: LINE * 0.7 });
  // The gauge: needle down, or up and a green light.
  p.shape(p.circle(12, -20, 6), { fill: 0xf0e8d8, ink: LINE * 0.8 });
  p.line([12, -20, on ? 16 : 7, on ? -24 : -17], 0.8, 0xd8324a);
  if (on) p.glow(-16, -40, 8, 0x7aff7a, 0.8);
  p.shape(p.circle(-16, -40, 2.2), { fill: on ? 0x9aff9a : 0x2a3424, ink: LINE * 0.5 });
  p.line([-16, -38, -16, -34], 0.8, INK);
  for (const x of [-22, 18]) p.fill(p.rrect(x, -2, 6, 4, 1), 0x1a1a1a);
}

/** The generator's door into the observatory: iron bars, six rows. Origin at the top left. */
function gate(p: Paint): void {
  const h = 6 * TILE;
  p.fill(p.rrect(1, 0, TILE - 2, h, 0), 0x0e1018, 0.5);
  for (const x of [3, 8, 13]) p.shape(p.rrect(x - 1.2, 0, 2.4, h, 0.6), { fill: 0x5a6070, ink: LINE * 0.6 });
  for (const y of [8, h / 2, h - 8]) p.shape(p.rrect(0.5, y - 1.5, TILE - 1, 3, 0.6), { fill: 0x7a8090, ink: LINE * 0.6 });
}

function cabinet(p: Paint): void {
  p.shape(p.rrect(-15, -40, 30, 40, 1), { fill: WOOD.dark, ink: LINE });
  p.shape(p.rrect(-12, -36, 24, 18, 1), { fill: { linear: [-12, -36, 12, -18], stops: [[0, 0x3a4a6a], [1, 0x1a2030]] }, ink: LINE * 0.7 });
  // A sextant and a little globe behind the glass.
  p.stroke(p.circle(-4, -26, 4), BRASS.light, 0.8);
  p.line([-4, -26, -4, -30], 0.6, BRASS.light);
  p.shape(p.circle(6, -25, 3.4), { fill: 0x3a6aa8, ink: LINE * 0.5 });
  for (const y of [-14, -6]) p.fill(p.rrect(-12, y, 24, 6, 0.6), WOOD.mid);
}

function starmap(p: Paint): void {
  p.shape(p.rrect(-40, -60, 80, 60, 1), { fill: 0x1a2a4a, ink: LINE });
  p.stroke(p.rrect(-37, -57, 74, 54, 1), BRASS.mid, 0.8);
  p.stroke(p.ellipse(0, -30, 30, 22), 0x4a5a90, 0.6);
  for (let i = 0; i < 26; i++) p.fill(p.star(-34 + ((i * 29) % 68), -54 + ((i * 17) % 48), 1 + (i % 2) * 0.6, 0.4, 4), 0xe8e8ff, 0.9);
  for (let i = 0; i < 6; i++) p.line([-30 + i * 10, -48 + (i % 2) * 8, -20 + i * 10, -40 - (i % 3) * 4], 0.4, 0x8a9ad8, false, 0.6);
}

/** The display case's front glass (a tile wide, five rows). Origin at the top left. */
function caseGlass(p: Paint): void {
  const h = 5 * TILE;
  p.shape(p.rrect(1, 0, TILE - 2, h, 0.6), { fill: { linear: [0, 0, TILE, h], stops: [[0, 0xa8c8f0, 0.35], [1, 0x3a5a8a, 0.25]] }, ink: LINE });
  p.line([4, 6, 9, 24], 0.8, 0xffffff, false, 0.4);
}

// ---------------------------------------------------------------- The dome

/** The great telescope's mount: a pier with a brass yoke. Origin at its foot. */
function telescope(p: Paint): void {
  p.shape(p.poly([-34, 0, -24, -40, 24, -40, 34, 0]), { fill: { linear: [0, -40, 0, 0], stops: [[0, 0x4a4e66], [1, 0x262a3a]] }, ink: LINE * 1.2 });
  p.shape(p.rrect(-28, -46, 56, 8, 2), { fill: BRASS.mid, ink: LINE });
  p.shape(p.poly([-18, -46, -10, -78, 10, -78, 18, -46]), { fill: { linear: [-18, 0, 18, 0], stops: [[0, BRASS.light], [0.5, BRASS.mid], [1, BRASS.dark]] }, ink: LINE });
  p.shape(p.circle(0, -80, 8), { fill: BRASS.dark, ink: LINE });
  p.fill(p.circle(0, -80, 3), BRASS.light);
}

/** The telescope's tube (its pivot at the origin, pointing right). */
function tube(p: Paint): void {
  const body = p.poly([-30, -9, 150, -14, 150, 14, -30, 9]);
  p.shape(body, { fill: { linear: [0, -14, 0, 14], stops: [[0, 0xe8ecf4], [0.45, 0xa8b0c4], [1, 0x5a6078]] }, ink: LINE * 1.2 });
  for (const x of [10, 60, 110]) p.shape(p.rrect(x, -13, 8, 26, 1), { fill: BRASS.mid, ink: LINE * 0.8 });
  p.shape(p.ellipse(150, 0, 4, 15), { fill: 0x1a2a4a, ink: LINE });
  p.fill(p.ellipse(150, -4, 2, 6), 0x8aa8ff, 0.6);
  p.shape(p.rrect(-40, -6, 12, 12, 2), { fill: BRASS.dark, ink: LINE });
}

/** The big mirror's disc (pivots at its middle). */
function mirror(p: Paint): void {
  const disc = p.ellipse(0, 0, 6, 22);
  p.shape(disc, { fill: { linear: [-6, -22, 6, 22], stops: [[0, 0xf0f4ff], [0.5, 0x9ab0e0], [1, 0xe0e8ff]] }, ink: LINE * 1.2 });
  p.stroke(disc, BRASS.mid, 1.6);
  p.line([-2, -14, 2, -4], 0.8, 0xffffff, false, 0.8);
}

/** The mirror's stand. Origin at its foot. */
function mirrorStand(p: Paint): void {
  p.shape(p.poly([-14, 0, -6, -6, 6, -6, 14, 0]), { fill: 0x3a3e54, ink: LINE });
  p.shape(p.rrect(-2.4, -34, 4.8, 30, 1), { fill: BRASS.dark, ink: LINE * 0.8 });
  p.shape(p.poly([-10, -34, -8, -40, 8, -40, 10, -34]), { fill: BRASS.mid, ink: LINE * 0.8 });
}

/** The dome's crank wheel (turns about its middle). */
function crank(p: Paint): void {
  p.stroke(p.circle(0, 0, 20), INK, 4.4);
  p.stroke(p.circle(0, 0, 20), 0xd8324a, 2.6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    p.line([0, 0, Math.cos(a) * 19, Math.sin(a) * 19], 2.2, INK).line([0, 0, Math.cos(a) * 19, Math.sin(a) * 19], 1.2, 0xb82a3a);
  }
  p.shape(p.circle(0, 0, 4), { fill: BRASS.mid, ink: LINE });
  p.shape(p.circle(18, 0, 3), { fill: BRASS.light, ink: LINE * 0.7 });
}

/** The crank's gearbox on the dome wall. Origin at its foot. */
function crankBase(p: Paint): void {
  p.shape(p.rrect(-12, -60, 24, 60, 2), { fill: { linear: [0, -60, 0, 0], stops: [[0, 0x4a4e66], [1, 0x262a3a]] }, ink: LINE });
  for (let i = 0; i < 5; i++) p.fill(p.circle(0, -52 + i * 11, 2.6), BRASS.dark);
  p.shape(p.rrect(-16, -40, 32, 10, 1), { fill: BRASS.mid, ink: LINE * 0.8 });
}

/** One of the slit's shutters (they slide apart as the dome opens). 48 wide, 96 tall; origin at the top left. */
function slit(p: Paint): void {
  p.shape(p.rrect(0, 0, 48, 96, 1), { fill: { linear: [0, 0, 48, 0], stops: [[0, 0x3a3e58], [1, 0x22263a]] }, ink: LINE });
  for (let y = 10; y < 96; y += 14) p.line([2, y, 46, y], 0.6, 0x14182a);
  for (let y = 6; y < 96; y += 14) for (const x of [6, 42]) p.fill(p.circle(x, y, 0.9), 0x6a7090);
}

/** A shaft of sunlight (added; drawn tall and stretched by the boss). Origin at its top middle. */
function sunbeam(p: Paint): void {
  p.fill(p.poly([-14, 0, 14, 0, 34, 256, -34, 256]), { linear: [-34, 0, 34, 0], stops: [[0, 0xffe0a0, 0], [0.3, 0xffe8b0, 0.55], [0.5, 0xffffff, 0.8], [0.7, 0xffe8b0, 0.55], [1, 0xffe0a0, 0]] });
}

// ---------------------------------------------------------------- Effects and projectiles

/** An orrery's planet (frames: ringed gold, red, blue). Middle origin. */
function planet(p: Paint, frame: number): void {
  const c = [0xf2c24a, 0xd8504a, 0x4a8ad8][frame];
  p.shape(p.circle(0, 0, 4), { fill: { radial: [-1.4, -1.4, 0.4, 0, 0, 4], stops: [[0, mix(c, 0xffffff, 0.6)], [1, c]] }, ink: LINE * 0.7 });
  if (frame === 0) p.stroke(p.ellipse(0, 0, 6.4, 1.8, -0.3), 0xf8e8b0, 0.7);
}

function feather(p: Paint): void {
  p.fill(p.smooth([0, -4, 1.4, 0, 0, 4, -1.4, 0]), 0x1a1a2a);
  p.line([0, -4, 0, 4], 0.3, 0x5a5a7a);
}

/** A shade's wisp as it burns away (frames: two). Middle origin. */
function wisp(p: Paint, frame: number): void {
  p.fill(p.smooth([-5, 4, -3, -2 - frame, 0, -7, 3, -2 + frame, 5, 4, 0, 2]), 0x14102a, 0.85);
  p.fill(p.circle(0, -2, 1.2), 0xc8c0ff, 0.6);
}

/** UMBRA's stolen shard of ghost DNA (glowing green). Middle origin. */
function shard(p: Paint): void {
  p.glow(0, 0, 10, 0x7dff5a, 0.7);
  p.shape(p.poly([0, -8, 4, -2, 2, 8, -3, 6, -4, -3]), { fill: { linear: [0, -8, 0, 8], stops: [[0, 0xd8ffc8], [1, 0x3ad83a]] }, ink: LINE * 0.8 });
  p.line([-1, -4, 1, 3], 0.5, 0xffffff, false, 0.8);
}

function splinter(p: Paint): void {
  p.shape(p.poly([-4, -1, 4, -1.6, 3, 1.4, -4, 1]), { fill: WOOD.light, ink: LINE * 0.5 });
}

/** Paints every Chapter 9 world texture (once per key). */
export function makeVesperArt(scene: Phaser.Scene, res: number): void {
  const A = VESPER_ART;
  const soft = Math.min(res, 2);
  makeHdImage(scene, A.sky, 640, 360, soft, (p) => sky(p, 640, 360));
  makeHdImage(scene, A.clouds, 640, 120, soft, (p) => clouds(p, 640, 120));
  makeHdImage(scene, A.hills, 600, 120, soft, (p) => hills(p, 600, 120));
  makeHdImage(scene, A.obsFar, 200, 100, res, obsFar, { x: 100, y: 99 });
  makeHdImage(scene, A.pines, 400, 110, soft, (p) => pines(p, 400, 110));
  makeHdImage(scene, A.rain, 320, 180, soft, (p) => rain(p, 320, 180));
  makeHdSheet(scene, A.bolt, 90, 250, 3, soft, bolt, { x: 45, y: 2 });
  makeHdImage(scene, A.mist, 320, 40, soft, (p) => mist(p, 320, 40));
  makeHdImage(scene, A.dawn, 640, 360, soft, (p) => dawn(p, 640, 360));
  makeHdImage(scene, A.guardrail, 64, 16, res, guardrail, { x: 0, y: 15 });
  makeHdImage(scene, A.sign, 40, 52, res, sign, { x: 20, y: 51 });
  makeHdImage(scene, A.pine, 96, 320, res, pine, { x: 48, y: 318 });
  makeHdImage(scene, A.bush, 40, 20, res, bush, { x: 20, y: 19 });
  makeHdImage(scene, A.rock, 32, 16, res, rock, { x: 16, y: 15 });
  makeHdImage(scene, A.log, 36, 28, res, log, { x: 18, y: 27 });
  makeHdImage(scene, A.fence, 50, 22, res, fence, { x: 0, y: 21 });
  makeHdImage(scene, A.station, 100, 100, res, station, { x: 50, y: 99 });
  makeHdImage(scene, A.porch, 214, 336, res, porch, { x: 202, y: 334 });
  makeHdSheet(scene, A.steam, 36, 24, 2, soft, steam, { x: 18, y: 12 });
  makeHdSheet(scene, A.lampTrail, 40, 60, 2, res, lampTrail, { x: 16, y: 59 });
  makeHdSheet(scene, A.lampHouse, 44, 66, 2, res, lampHouse, { x: 22, y: 65 });
  makeHdSheet(scene, A.lampCave, 50, 60, 2, res, lampCave, { x: 25, y: 59 });
  makeHdSheet(scene, A.lampBrass, 48, 72, 2, res, lampBrass, { x: 24, y: 71 });
  makeHdSheet(scene, A.wallHouse, 64, 64, 4, soft, wallHouse);
  makeHdSheet(scene, A.wallCave, 64, 64, 4, soft, wallCave);
  makeHdSheet(scene, A.wallObs, 64, 64, 4, soft, wallObs);
  makeHdSheet(scene, A.wallDome, 64, 64, 2, soft, wallDome);
  makeHdImage(scene, A.bookcase, 34, 58, res, bookcase, { x: 17, y: 57 });
  makeHdImage(scene, A.clock, 18, 62, res, clock, { x: 9, y: 61 });
  makeHdSheet(scene, A.fireplace, 70, 56, 2, res, fireplace, { x: 35, y: 55 });
  makeHdImage(scene, A.armchair, 32, 28, res, armchair, { x: 16, y: 27 });
  makeHdImage(scene, A.rug, 82, 6, res, rug, { x: 41, y: 5 });
  makeHdImage(scene, A.chandelier, 36, 26, res, chandelier, { x: 18, y: 1 });
  makeHdImage(scene, A.portrait, 26, 32, res, portrait, { x: 13, y: 31 });
  makeHdImage(scene, A.door, TILE, 12 * TILE, res, door);
  makeHdImage(scene, A.racks, 64, 64, soft, racks);
  makeHdImage(scene, A.barrel, 22, 24, res, barrel, { x: 11, y: 23 });
  makeHdSheet(scene, A.glowworms, 64, 36, 2, soft, glowworms);
  makeHdImage(scene, A.stalactite, 16, 32, res, stalactite, { x: 8, y: 0 });
  makeHdImage(scene, A.timber, 64, 100, res, timber, { x: 0, y: 99 });
  makeHdSheet(scene, A.generator, 60, 50, 2, res, generator, { x: 30, y: 49 });
  makeHdImage(scene, A.gate, TILE, 6 * TILE, res, gate);
  makeHdImage(scene, A.cabinet, 32, 42, res, cabinet, { x: 16, y: 41 });
  makeHdImage(scene, A.starmap, 82, 62, res, starmap, { x: 41, y: 61 });
  makeHdImage(scene, A.caseGlass, TILE, 5 * TILE, res, caseGlass);
  makeHdImage(scene, A.telescope, 72, 92, res, telescope, { x: 36, y: 91 });
  makeHdImage(scene, A.tube, 200, 34, res, tube, { x: 44, y: 17 });
  makeHdImage(scene, A.mirror, 18, 48, res, mirror, { x: 9, y: 24 });
  makeHdImage(scene, A.mirrorStand, 30, 42, res, mirrorStand, { x: 15, y: 41 });
  makeHdImage(scene, A.crank, 50, 50, res, crank, { x: 25, y: 25 });
  makeHdImage(scene, A.crankBase, 34, 62, res, crankBase, { x: 17, y: 61 });
  makeHdImage(scene, A.slit, 48, 96, soft, slit);
  makeHdImage(scene, A.sunbeam, 70, 256, soft, sunbeam, { x: 35, y: 0 });
  makeHdSheet(scene, A.planet, 14, 10, 3, res, planet, { x: 7, y: 5 });
  makeHdImage(scene, A.feather, 4, 9, res, feather, { x: 2, y: 4.5 });
  makeHdSheet(scene, A.wisp, 12, 14, 2, res, wisp, { x: 6, y: 8 });
  makeHdImage(scene, A.shard, 22, 22, res, shard, { x: 11, y: 11 });
  makeHdImage(scene, A.splinter, 10, 4, res, splinter, { x: 5, y: 2 });
}

/** Where each placed prop's foot (or hanging point) is, as a fraction of its image (matches the paint origins above). */
export const VESPER_ORIGIN: Readonly<Record<string, { x: number; y: number }>> = {
  [VESPER_ART.guardrail]: { x: 0, y: 15 / 16 },
  [VESPER_ART.sign]: { x: 0.5, y: 51 / 52 },
  [VESPER_ART.pine]: { x: 0.5, y: 318 / 320 },
  [VESPER_ART.bush]: { x: 0.5, y: 19 / 20 },
  [VESPER_ART.rock]: { x: 0.5, y: 15 / 16 },
  [VESPER_ART.log]: { x: 0.5, y: 27 / 28 },
  [VESPER_ART.fence]: { x: 0, y: 21 / 22 },
  [VESPER_ART.station]: { x: 0.5, y: 99 / 100 },
  [VESPER_ART.porch]: { x: 202 / 214, y: 334 / 336 },
  [VESPER_ART.bookcase]: { x: 0.5, y: 57 / 58 },
  [VESPER_ART.clock]: { x: 0.5, y: 61 / 62 },
  [VESPER_ART.fireplace]: { x: 0.5, y: 55 / 56 },
  [VESPER_ART.armchair]: { x: 0.5, y: 27 / 28 },
  [VESPER_ART.rug]: { x: 0.5, y: 5 / 6 },
  [VESPER_ART.chandelier]: { x: 0.5, y: 1 / 26 },
  [VESPER_ART.portrait]: { x: 0.5, y: 31 / 32 },
  [VESPER_ART.racks]: { x: 0, y: 0 },
  [VESPER_ART.barrel]: { x: 0.5, y: 23 / 24 },
  [VESPER_ART.glowworms]: { x: 0, y: 0 },
  [VESPER_ART.stalactite]: { x: 0.5, y: 0 },
  [VESPER_ART.timber]: { x: 0, y: 99 / 100 },
  [VESPER_ART.cabinet]: { x: 0.5, y: 41 / 42 },
  [VESPER_ART.starmap]: { x: 0.5, y: 61 / 62 },
  [VESPER_ART.telescope]: { x: 0.5, y: 91 / 92 },
  [VESPER_ART.mirrorStand]: { x: 0.5, y: 41 / 42 },
  [VESPER_ART.crankBase]: { x: 0.5, y: 61 / 62 },
  [VESPER_ART.obsFar]: { x: 0.5, y: 99 / 100 },
};

/** The lamp art for each look. */
export const LAMP_ART: Readonly<Record<'trail' | 'house' | 'cave' | 'brass', { key: string; ox: number; oy: number; lightY: number }>> = {
  trail: { key: VESPER_ART.lampTrail, ox: 16 / 40, oy: 59 / 60, lightY: 36 },
  house: { key: VESPER_ART.lampHouse, ox: 0.5, oy: 65 / 66, lightY: 38 },
  cave: { key: VESPER_ART.lampCave, ox: 0.5, oy: 59 / 60, lightY: 31 },
  brass: { key: VESPER_ART.lampBrass, ox: 0.5, oy: 71 / 72, lightY: 46 },
};
