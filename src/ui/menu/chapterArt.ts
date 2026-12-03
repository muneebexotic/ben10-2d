import Phaser from 'phaser';
import { getAlien, hasAlien } from '../../aliens/registry';
import { PALETTE } from '../../config/palette';
import type { ChapterInfo } from '../../levels/chapters';
import { TEX } from '../../scenes/preload/assetKeys';
import { CH5_TEX } from '../../scenes/preload/bounty/keys';
import { ensureArt } from '../../scenes/preload/generate';
import { chapterLoaded, chapterModule, loadChapter } from '../../chapters/registry';
import { SILHOUETTE_KEYS, type SilhouetteId } from '../../scenes/preload/silhouettes';
import { seededRng } from '../../systems/Rng';
import { pixelText } from '../text';

/** Rim colour per act on locked cards. */
export const ACT_COLORS: Record<number, number> = {
  1: PALETTE.omnitrix,
  2: PALETTE.fire2,
  3: PALETTE.jammer,
  4: PALETTE.enemy,
};

const SHADOW = 0x090b16;

/**
 * The picture window on a chapter card. Open chapters get a little diorama;
 * locked ones show who's coming as solid silhouettes with a coloured rim.
 * Everything is placed around (0, 0), the window's centre, and kept inside w x h.
 */
export function chapterArt(scene: Phaser.Scene, chapter: ChapterInfo, open: boolean, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const bg = scene.add.graphics();
  const out: Phaser.GameObjects.GameObject[] = [bg];
  if (open && chapter.number === 1) {
    out.push(...campCrash(scene, bg, w, h));
  } else if (open && chapter.number === 2) {
    out.push(...roadTrip(scene, bg, w, h));
  } else if (open && chapter.number === 3) {
    out.push(...museumNight(scene, bg, w, h));
  } else if (open && chapter.number === 4) {
    out.push(...arcadeDusk(scene, bg, w, h));
  } else if (open && chapter.number === 5) {
    out.push(...silverSpur(scene, bg, w, h));
  } else if (open && chapter.number === 7) {
    out.push(...plumbersDeep(scene, bg, w, h));
  } else if (open && chapter.number === 6) {
    out.push(...seafrontFair(scene, bg, w, h));
  } else if (open && chapter.number === 8) {
    out.push(...circusPier(scene, bg, w, h));
  } else if (open && chapter.number === 9) {
    out.push(...mountVesper(scene, bg, w, h));
  } else if (open && chapter.number === 10) {
    out.push(...ravenspire(scene, bg, w, h));
  } else if (open && chapter.number === 11) {
    out.push(...theLantern(scene, bg, w, h));
  } else {
    const rim = ACT_COLORS[chapter.act] ?? PALETTE.omnitrix;
    bg.fillGradientStyle(0x05070f, 0x05070f, 0x141a33, 0x141a33, 1).fillRect(-w / 2, -h / 2, w, h);
    out.push(scene.add.image(0, h * 0.1, TEX.light).setScale(2.2, 1.2).setTint(rim).setAlpha(0.22).setBlendMode(Phaser.BlendModes.ADD));
    out.push(...cast(scene, chapter.cast, rim, w, h));
  }
  const frame = scene.add.graphics();
  frame.lineStyle(1, PALETTE.uiPanelLight, 1).strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
  out.push(frame);
  return out;
}

/** Chapter 7's window, the owner's painting (docs/art-refs/ch7-card-painting.webp) made the window's size (public/assets/stills). */
const CH7_CARD = 'ch7-card';
const CH7_CARD_URL = 'assets/stills/ch7-card.png';
/** The deep sea it fades from while the picture loads (the painting's own edge colour). */
const CH7_SEA = 0x0e2c3c;

/**
 * Chapter 7's window: the Plumber base on the floor of the Arabian Sea, the
 * glass car with the family coming down, Ripjaws, and DEEPMAW's lure in the
 * dark. The picture loads the first time the card is built.
 */
function plumbersDeep(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  g.fillStyle(CH7_SEA, 1).fillRect(-w / 2, -h / 2, w, h);
  const slot = scene.add.container(0, 0);
  const place = () => {
    if (!slot.active || !scene.textures.exists(CH7_CARD)) return;
    slot.add(scene.add.image(0, 0, CH7_CARD).setDisplaySize(w, h));
  };
  if (scene.textures.exists(CH7_CARD)) place();
  else {
    scene.load.image(CH7_CARD, `${import.meta.env.BASE_URL}${CH7_CARD_URL}`);
    scene.load.once(`filecomplete-image-${CH7_CARD}`, place);
    scene.load.start();
  }
  return [slot];
}

/** Chapter 1's window: the camp at night, the RV, the campfire, Ben, and the green meteor coming down. */
function campCrash(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const ground = h / 2 - 10;
  g.fillGradientStyle(PALETTE.sky0, PALETTE.sky0, PALETTE.sky3, PALETTE.sky3, 1).fillRect(left, top, w, h);
  const rng = seededRng(7);
  for (let i = 0; i < 26; i++) {
    g.fillStyle(PALETTE.star, 0.4 + rng() * 0.6).fillRect(Math.round(left + rng() * w), Math.round(top + rng() * h * 0.55), 1, 1);
  }
  // Two rows of pines.
  for (const [color, base, size, step] of [
    [PALETTE.pineFar, ground - 6, 16, 13],
    [PALETTE.pineMid, ground + 2, 22, 19],
  ] as const) {
    g.fillStyle(color, 1);
    for (let x = left - 6; x < w / 2 + 12; x += step) {
      const s = size * (0.75 + rng() * 0.4);
      g.fillTriangle(x, base, x + s * 0.45, base - s, x + s * 0.9, base);
    }
  }
  g.fillStyle(PALETTE.grass0, 1).fillRect(left, ground, w, 3);
  g.fillStyle(PALETTE.dirt0, 1).fillRect(left, ground + 3, w, h / 2 - ground - 3);

  const out: Phaser.GameObjects.GameObject[] = [];
  out.push(scene.add.image(w / 2 - 20, top + 14, TEX.moon).setScale(0.5));
  out.push(scene.add.image(left + 36, ground, TEX.rv).setOrigin(0.5, 1).setScale(0.6));
  out.push(scene.add.image(left + 82, ground, TEX.tent, 0).setOrigin(0.5, 1).setScale(0.6));
  const fireGlow = scene.add.image(left + 108, ground - 4, TEX.light).setScale(0.7).setTint(PALETTE.fire2).setAlpha(0.45).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: fireGlow, alpha: 0.25, yoyo: true, repeat: -1, duration: 260, ease: 'Sine.easeInOut' });
  out.push(fireGlow, scene.add.image(left + 108, ground, TEX.campfire).setOrigin(0.5, 1).setScale(0.7));
  out.push(scene.add.sprite(left + 132, ground, TEX.ben, 0).setOrigin(0.5, 27 / 28).setFlipX(true));

  // The Omnitrix pod streaks across the sky, again and again.
  const streak = scene.add.image(0, 0, TEX.streak).setTint(PALETTE.omnitrix).setScale(1.6, 2).setBlendMode(Phaser.BlendModes.ADD);
  const head = scene.add.image(0, 0, TEX.soft).setTint(PALETTE.omnitrixGlow).setScale(0.5).setBlendMode(Phaser.BlendModes.ADD);
  const fall = { t: 0 };
  const place = () => {
    const x = left + 10 + fall.t * (w - 40);
    const y = top + 6 + fall.t * (h * 0.5);
    streak.setPosition(x - 20, y - 8).setRotation(Math.atan2(h * 0.5, w - 40)).setAlpha(Math.sin(fall.t * Math.PI));
    head.setPosition(x, y).setAlpha(Math.sin(fall.t * Math.PI));
  };
  place();
  scene.tweens.add({ targets: fall, t: 1, duration: 1300, repeat: -1, repeatDelay: 1800, onUpdate: place });
  out.push(streak, head);
  return out;
}

/** Chapter 2's window: the Rustbucket tearing down the highway at sunset, Ben on the roof, a convoy rig on its tail. */
function roadTrip(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const road = h / 2 - 12;
  g.fillGradientStyle(PALETTE.sunsetTop, PALETTE.sunsetTop, PALETTE.sunsetLow, PALETTE.sunsetLow, 1).fillRect(left, top, w, road - top);
  const out: Phaser.GameObjects.GameObject[] = [];
  out.push(scene.add.image(left + w * 0.7, road - 18, TEX.sun).setScale(0.5));
  // Mesas against the sun.
  const mesas = scene.add.graphics();
  mesas.fillStyle(PALETTE.mesa1, 1);
  for (const [x0, x1, hh] of [[-0.5, -0.22, 24], [-0.05, 0.2, 18], [0.3, 0.5, 28]] as const) {
    mesas.fillRect(left + (x0 + 0.5) * w, road - hh, (x1 - x0) * w, hh);
    mesas.fillTriangle(left + (x0 + 0.5) * w - 6, road, left + (x0 + 0.5) * w, road - hh, left + (x0 + 0.5) * w, road);
  }
  mesas.fillStyle(PALETTE.mesa0, 1).fillRect(left, road - 4, w, 4);
  out.push(mesas);
  // The road, its lane dashes rushing past.
  g.fillStyle(PALETTE.asphalt1, 1).fillRect(left, road, w, h / 2 - road);
  g.fillStyle(PALETTE.asphalt2, 1).fillRect(left, road, w, 1);
  const dashes = scene.add.tileSprite(0, road + 5, w, 4, TEX.roadCap).setTilePosition(0, 5);
  scene.tweens.add({ targets: dashes, tilePositionX: 64, duration: 380, repeat: -1 });
  out.push(dashes);
  // Speed lines.
  for (let i = 0; i < 3; i++) {
    const line = scene.add.rectangle(w / 2, top + 10 + i * 14, 18, 1, PALETTE.white, 0.6);
    scene.tweens.add({ targets: line, x: left - 20, duration: 520, delay: i * 170, repeat: -1 });
    out.push(line);
  }
  const rv = scene.add.sprite(6, road + 4, TEX.rustbucket, 0).setOrigin(0.5, 1).setScale(0.42).play('rustbucket-drive');
  scene.tweens.add({ targets: rv, y: rv.y - 1, yoyo: true, repeat: -1, duration: 140 });
  const ben = scene.add.sprite(6 + 4, road + 4 - 68 * 0.42 + 4, TEX.ben, 0).setOrigin(0.5, 1).setScale(0.55);
  scene.tweens.add({ targets: ben, y: ben.y - 1, yoyo: true, repeat: -1, duration: 140 });
  const truck = scene.add.sprite(left + 26, road + 5, TEX.convoy, 0).setOrigin(0.5, 1).setScale(0.42).play('convoy-drive');
  scene.tweens.add({ targets: truck, x: truck.x + 8, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
  const glare = scene.add.image(left + 46, road - 6, TEX.light).setScale(0.4).setTint(PALETTE.enemy).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD);
  out.push(truck, glare, rv, ben);
  return out;
}

/** Chapter 3's window: the museum under the moon, mutagen leaking from the doors, KING CROAK with Animo on its head squaring up to Ben. */
function museumNight(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const floor = h / 2 - 8;
  g.fillGradientStyle(PALETTE.sky0, PALETTE.sky0, PALETTE.hall2, PALETTE.hall2, 1).fillRect(left, top, w, floor - top);
  const rng = seededRng(3);
  for (let i = 0; i < 18; i++) {
    g.fillStyle(PALETTE.star, 0.3 + rng() * 0.6).fillRect(Math.round(left + rng() * w), Math.round(top + rng() * h * 0.4), 1, 1);
  }
  // A skyline behind the museum.
  g.fillStyle(PALETTE.hall1, 1);
  for (let x = left; x < w / 2; x += 9 + Math.round(rng() * 8)) {
    const bh = 14 + Math.round(rng() * 18);
    g.fillRect(x, floor - bh, 8 + Math.round(rng() * 6), bh);
  }
  g.fillStyle(PALETTE.marble1, 1).fillRect(left, floor, w, h / 2 - floor);
  g.fillStyle(PALETTE.marble2, 1).fillRect(left, floor, w, 1);

  const out: Phaser.GameObjects.GameObject[] = [];
  out.push(scene.add.image(left + 26, top + 15, TEX.moon).setScale(0.45));
  out.push(scene.add.image(-6, floor + 1, TEX.museumFacade).setOrigin(0.5, 1).setScale(0.4));
  // Mutagen glowing out of the doors.
  const glow = scene.add.image(-6, floor - 8, TEX.light).setScale(0.9, 0.55).setTint(PALETTE.mutagen).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: glow, alpha: 0.2, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });
  out.push(glow);
  // Bats across the moon.
  for (let i = 0; i < 2; i++) {
    const bat = scene.add.sprite(left + 8, top + 12 + i * 9, TEX.bat, 0).setScale(0.6).play('bat-idle');
    scene.tweens.add({ targets: bat, x: w / 2 + 12, duration: 3400, delay: i * 500, repeat: -1, repeatDelay: 1400 });
    out.push(bat);
  }
  // KING CROAK, with Animo riding, facing Ben.
  const fs = 0.38;
  const fx = w / 2 - 30;
  const frog = scene.add.sprite(fx, floor + 2, TEX.frog, 0).setOrigin(0.5, 1).setScale(fs).setFlipX(true).play('frog-idle');
  const animo = scene.add.sprite(fx + 6 * fs, floor + 2 - 56 * fs, TEX.animo, 2).setOrigin(0.5, 1).setScale(0.6).setFlipX(true);
  scene.tweens.add({ targets: animo, y: animo.y - 1, yoyo: true, repeat: -1, duration: 500 });
  const ooze = scene.add.image(fx, floor - 10, TEX.light).setScale(0.8).setTint(PALETTE.mutagen).setAlpha(0.3).setBlendMode(Phaser.BlendModes.ADD);
  out.push(ooze, frog, animo);
  out.push(scene.add.sprite(left + 40, floor + 1, TEX.ben, 0).setOrigin(0.5, 27 / 28));
  return out;
}

/** Chapter 4's window: the GAME ZONE at dusk, neon buzzing, Ben and Kevin face to face, Kevin's hand crackling purple. */
function arcadeDusk(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const floor = h / 2 - 8;
  g.fillGradientStyle(PALETTE.duskTop, PALETTE.duskTop, PALETTE.duskLow, PALETTE.duskLow, 1).fillRect(left, top, w, floor - top);
  const rng = seededRng(11);
  for (let i = 0; i < 12; i++) g.fillStyle(PALETTE.star, 0.3 + rng() * 0.5).fillRect(Math.round(left + rng() * w), Math.round(top + rng() * h * 0.3), 1, 1);
  // The skyline, windows lit.
  g.fillStyle(0x1a1430, 1);
  for (let x = left; x < w / 2; x += 10 + Math.round(rng() * 8)) {
    const bh = 18 + Math.round(rng() * 22);
    const bw = 9 + Math.round(rng() * 6);
    g.fillStyle(0x1a1430, 1).fillRect(x, floor - bh, bw, bh);
    for (let wy = floor - bh + 3; wy < floor - 4; wy += 5) if (rng() < 0.4) g.fillStyle(0xffd890, 0.7).fillRect(x + 2 + Math.round(rng() * (bw - 4)), wy, 1, 2);
  }
  g.fillStyle(PALETTE.concrete1, 1).fillRect(left, floor, w, h / 2 - floor);
  g.fillStyle(PALETTE.hazard, 1).fillRect(left, floor, w, 1);
  const out: Phaser.GameObjects.GameObject[] = [];
  out.push(scene.add.image(4, floor + 1, TEX.arcadeFront).setOrigin(0.5, 1).setScale(0.42));
  const neon = scene.add.image(4, floor - 30, TEX.light).setScale(1.1, 0.6).setTint(PALETTE.neonPink).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: neon, alpha: 0.15, yoyo: true, repeat: -1, duration: 90, repeatDelay: 1800 });
  out.push(neon);
  out.push(scene.add.sprite(left + 34, floor + 1, TEX.ben, 0).setOrigin(0.5, 27 / 28));
  const kx = w / 2 - 32;
  const kevin = scene.add.sprite(kx, floor + 1, TEX.kevinActor, 8).setOrigin(0.5, 36 / 36).setFlipX(true);
  const spark = scene.add.image(kx - 9, floor - 20, TEX.light).setScale(0.35).setTint(PALETTE.kevin).setAlpha(0.8).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: spark, scale: 0.5, alpha: 0.4, yoyo: true, repeat: -1, duration: 260 });
  out.push(kevin, spark);
  return out;
}

/** Chapter 5's window: Silver Spur under a full moon, the water tower, and Sixsix's targeting laser on Ben in the street. */
function silverSpur(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const floor = h / 2 - 8;
  g.fillGradientStyle(PALETTE.sky0, PALETTE.sky0, 0x3a3a6a, 0x3a3a6a, 1).fillRect(left, top, w, floor - top);
  const rng = seededRng(5);
  for (let i = 0; i < 18; i++) g.fillStyle(PALETTE.star, 0.3 + rng() * 0.6).fillRect(Math.round(left + rng() * w), Math.round(top + rng() * h * 0.45), 1, 1);
  const out: Phaser.GameObjects.GameObject[] = [];
  out.push(scene.add.image(left + 30, top + 18, TEX.moon).setScale(0.8));
  // False-front buildings along the street, a window or two lit, and the water tower.
  const town = scene.add.graphics();
  const fronts: ReadonlyArray<readonly [number, number, number]> = [[-0.5, 0.16, 30], [-0.3, 0.14, 24], [0.16, 0.15, 34], [0.33, 0.17, 26]];
  for (const [x0, fw, fh] of fronts) {
    const x = left + (x0 + 0.5) * w;
    town.fillStyle(0x2a1c1a, 1).fillRect(x, floor - fh, fw * w, fh);
    town.fillStyle(0x3a2622, 1).fillRect(x, floor - fh, fw * w, 2);
    if (rng() < 0.8) town.fillStyle(0xffd890, 0.75).fillRect(x + 4, floor - fh + 9, 3, 3);
  }
  const tx = left + w * 0.56;
  town.fillStyle(0x24181a, 1).fillRect(tx - 9, floor - 40, 18, 12);
  town.lineStyle(1, 0x24181a, 1).lineBetween(tx - 7, floor - 28, tx - 10, floor).lineBetween(tx + 7, floor - 28, tx + 10, floor).lineBetween(tx - 8, floor - 14, tx + 8, floor - 14);
  town.fillStyle(0x2e2a2a, 1).fillRect(left, floor, w, h / 2 - floor);
  town.fillStyle(0x4a3a30, 1).fillRect(left, floor, w, 1);
  out.push(town);
  const benX = left + w * 0.32;
  out.push(scene.add.sprite(benX, floor + 1, TEX.ben, 0).setOrigin(0.5, 27 / 28));
  // Sixsix hovers top right; his drone's laser blinks on Ben.
  const sx = w / 2 - 22;
  const sy = top + 22;
  const slot = scene.add.container(0, 0);
  withWindowArt(scene, 'ch5', () => {
    const sixsix = scene.add.sprite(sx, sy, CH5_TEX.sixsix).setOrigin(0.5, 0.5).setScale(0.8).setFlipX(true).play('sixsix-fly');
    scene.tweens.add({ targets: sixsix, y: sy + 3, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' });
    slot.add(sixsix);
  }, slot);
  const laser = scene.add.graphics();
  laser.lineStyle(1, PALETTE.enemy, 0.9).lineBetween(sx - 8, sy + 4, benX, floor - 14);
  laser.fillStyle(PALETTE.enemy, 0.9).fillCircle(benX, floor - 14, 2);
  scene.tweens.add({ targets: laser, alpha: 0.25, yoyo: true, repeat: -1, duration: 160, repeatDelay: 500 });
  out.push(laser, slot);
  return out;
}

/**
 * A window whose villain lives in the chapter's chunk: drawn now if the chunk is in,
 * else as soon as it arrives (Chapter Select fetches the focused chapter ahead anyway),
 * unless the window has gone by then.
 */
function withWindowArt(scene: Phaser.Scene, levelId: string, draw: () => void, owner: Phaser.GameObjects.GameObject): void {
  const ready = () => {
    const art = chapterModule(levelId).windowArt;
    if (art) ensureArt(scene, art);
    draw();
  };
  if (chapterLoaded(levelId)) {
    ready();
    return;
  }
  loadChapter(levelId).then(
    () => {
      if (owner.active && owner.scene) ready();
    },
    () => undefined,
  );
}

/** Up to two mystery silhouettes, side by side, standing on the window's floor. */
function cast(scene: Phaser.Scene, ids: readonly string[], rim: number, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const out: Phaser.GameObjects.GameObject[] = [];
  const floor = h / 2 - 4;
  const spread = ids.length > 1 ? w * 0.26 : 0;
  ids.forEach((id, i) => {
    const x = ids.length > 1 ? (i === 0 ? -spread : spread) : 0;
    if (id === 'omnitrix') {
      out.push(...selfDestruct(scene, h));
      return;
    }
    if (id === 'umbra') {
      out.push(...eclipse(scene, x, -4, Math.min(28, h * 0.22), rim));
      return;
    }
    if (id === 'nightfall') {
      out.push(...nightfallCard(scene, w, h, rim));
      return;
    }
    const tex = textureFor(id);
    if (!tex) return;
    const fit = id === 'greymatter' ? 1 : Math.min(2, (h - 10) / tex.h);
    const giant = id === 'waybig';
    const scale = giant ? 1.7 : fit;
    // Way Big doesn't fit: he stands below the window and only his head and shoulders show.
    const base = giant ? floor + 30 : floor;
    // Texture rows that would spill out of the window, top and bottom.
    const crop = giant
      ? { top: Math.max(0, Math.ceil((-h / 2 - (base - tex.h * scale)) / scale)), bottom: Math.max(0, Math.ceil((base - h / 2) / scale)) }
      : null;
    // Rim light first (offset copies), then the solid shadow on top.
    for (const [dx, dy] of [[-1, -1], [1, -1]]) {
      out.push(silhouette(scene, tex, x + dx, base + dy, scale, rim, 0.9, crop));
    }
    out.push(silhouette(scene, tex, x, base, scale, SHADOW, 1, crop));
    if (id === 'greymatter') out.push(pixelText(scene, x + 10, floor - 18, '?', { originX: 0.5, originY: 0.5, color: rim }));
  });
  // The question mark sits in the window's top-left corner, clear of the tallest silhouette (the lock is top right).
  if (!ids.includes('omnitrix') && !ids.includes('nightfall')) out.push(pixelText(scene, -w / 2 + 12, -h / 2 + 12, '?', { scale: 2, originX: 0.5, originY: 0.5, color: rim }).setAlpha(0.7));
  return out;
}

function silhouette(
  scene: Phaser.Scene,
  tex: { key: string; frame: number; h: number },
  x: number,
  floor: number,
  scale: number,
  color: number,
  alpha: number,
  crop: { top: number; bottom: number } | null,
): Phaser.GameObjects.Image {
  const img = scene.add
    .image(x, floor, tex.key, tex.frame)
    .setOrigin(0.5, 1)
    .setScale(scale)
    .setTint(color)
    .setTintMode(Phaser.TintModes.FILL)
    .setAlpha(alpha);
  // Keep only the rows inside the window.
  if (crop) img.setCrop(0, crop.top, img.width, tex.h - crop.top - crop.bottom);
  return img;
}

/** A registered alien uses its real sprite; future ones their drawn silhouette; plus Vilgax. */
function textureFor(id: string): { key: string; frame: number; h: number } | null {
  if (hasAlien(id)) {
    const a = getAlien(id);
    return { key: a.texture, frame: 0, h: a.frame.h };
  }
  if (id === 'vilgax') return { key: TEX.vilgax, frame: 0, h: 76 };
  if (id in SILHOUETTE_KEYS) {
    const key = SILHOUETTE_KEYS[id as SilhouetteId];
    const heights: Record<SilhouetteId, number> = {
      wildmutt: 26, stinkfly: 30, upgrade: 34, diamondhead: 38, ghostfreak: 35, greymatter: 11,
      ripjaws: 35, ricochet: 33, bramble: 36, waybig: 64, kevin: 30,
    };
    return { key, frame: 0, h: heights[id as SilhouetteId] };
  }
  return null;
}

/** Chapter 6's window: Karachi's seafront fair at night, the Ferris wheel turning, kites up, the sea and a palace dome. */
function seafrontFair(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const floor = h / 2 - 8;
  g.fillGradientStyle(0x10143a, 0x10143a, 0x5a2a5a, 0x5a2a5a, 1).fillRect(left, top, w, h);
  const out: Phaser.GameObjects.GameObject[] = [];
  const rng = seededRng(6);
  for (let i = 0; i < 16; i++) g.fillStyle(PALETTE.star, 0.3 + rng() * 0.5).fillRect(Math.round(left + rng() * w), Math.round(top + rng() * h * 0.4), 1, 1);
  out.push(scene.add.image(left + w - 26, top + 16, TEX.moon).setScale(0.6));
  const land = scene.add.graphics();
  // The sea along the horizon, a pink palace dome far off, the fair's lights in a string.
  land.fillStyle(0x1a2a5a, 1).fillRect(left, floor - 26, w, 12);
  land.fillStyle(0x6a8ad8, 0.5).fillRect(left, floor - 26, w, 1);
  land.fillStyle(0xd88aa8, 1).fillRect(left + w * 0.72, floor - 40, 20, 14);
  land.fillStyle(0xe8a0b8, 1).fillCircle(left + w * 0.72 + 10, floor - 40, 8);
  land.fillStyle(0x2a1e2e, 1).fillRect(left, floor - 14, w, h / 2 - floor + 14);
  const colors = [0xffd890, 0xff8ad8, 0x7ae0ff, 0x9aff7a];
  for (let i = 0; i < 18; i++) land.fillStyle(colors[i % 4], 0.9).fillRect(left + 6 + i * (w / 18), floor - 22 + Math.sin(i * 0.8) * 2, 2, 2);
  out.push(land);
  // The Ferris wheel, turning.
  const cx = left + w * 0.3;
  const cy = floor - 46;
  const wheel = scene.add.graphics();
  wheel.lineStyle(1, 0xffd890, 0.9).strokeCircle(0, 0, 30);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    wheel.lineBetween(0, 0, Math.cos(a) * 30, Math.sin(a) * 30);
    wheel.fillStyle(colors[i % 4], 1).fillRect(Math.cos(a) * 30 - 2, Math.sin(a) * 30 - 2, 4, 4);
  }
  wheel.setPosition(cx, cy);
  scene.tweens.add({ targets: wheel, angle: 360, duration: 16000, repeat: -1 });
  const legs = scene.add.graphics();
  legs.lineStyle(2, 0x6a4a5a, 1).lineBetween(cx, cy, cx - 16, floor - 14).lineBetween(cx, cy, cx + 16, floor - 14);
  out.push(legs, wheel);
  // Kites on their strings.
  for (const [kx, ky, c] of [[0.55, 0.22, 0xff8a3a], [0.64, 0.12, 0x7ae0ff], [0.86, 0.3, 0x9aff7a]] as const) {
    const k = scene.add.graphics();
    const x = left + w * kx;
    const y = top + h * ky;
    k.fillStyle(c, 1).fillTriangle(x, y - 5, x - 4, y, x + 4, y).fillTriangle(x - 4, y, x + 4, y, x, y + 6);
    k.lineStyle(1, 0xffffff, 0.35).lineBetween(x, y + 6, x - 14, floor - 14);
    scene.tweens.add({ targets: k, y: 3, yoyo: true, repeat: -1, duration: 1300 + kx * 900, ease: 'Sine.InOut' });
    out.push(k);
  }
  return out;
}

/** Chapter 8's window: the circus's big top on the pier at night, strings of bulbs chasing, the lighthouse's beam over the bay. */
function circusPier(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const floor = h / 2 - 10;
  g.fillGradientStyle(0x0e0a26, 0x0e0a26, 0x5a2a5a, 0x5a2a5a, 1).fillRect(left, top, w, h);
  const out: Phaser.GameObjects.GameObject[] = [];
  const rng = seededRng(8);
  for (let i = 0; i < 14; i++) g.fillStyle(PALETTE.star, 0.3 + rng() * 0.5).fillRect(Math.round(left + rng() * w), Math.round(top + rng() * h * 0.4), 1, 1);
  out.push(scene.add.image(left + 24, top + 16, TEX.moon).setScale(0.6));
  // The bay and the lighthouse, its beam sweeping.
  const bay = scene.add.graphics();
  bay.fillStyle(0x1a1a3a, 1).fillRect(left, floor - 24, w, 24);
  const lx = left + w * 0.86;
  bay.fillStyle(0xe8e0e8, 1).fillRect(lx - 3, floor - 50, 6, 26);
  bay.fillStyle(0xd8324a, 1).fillRect(lx - 3, floor - 44, 6, 4).fillRect(lx - 3, floor - 34, 6, 4);
  bay.fillStyle(0xfff2b0, 1).fillRect(lx - 3, floor - 54, 6, 4);
  out.push(bay);
  const beam = scene.add.graphics();
  beam.fillStyle(0xfff2b0, 0.18).fillTriangle(0, 0, -150, -14, -150, 14);
  beam.setPosition(lx, floor - 52).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: beam, angle: { from: -18, to: 18 }, yoyo: true, repeat: -1, duration: 2400, ease: 'Sine.InOut' });
  out.push(beam);
  // The big top: red and cream stripes, a pennant.
  const tx = left + w * 0.42;
  const tent = scene.add.graphics();
  tent.fillStyle(0xf4e8d0, 1).fillTriangle(tx, floor - 62, tx - 46, floor - 22, tx + 46, floor - 22);
  tent.fillStyle(0xd8324a, 1);
  for (let i = 0; i < 6; i++) tent.fillTriangle(tx, floor - 62, tx - 46 + i * 16, floor - 22, tx - 38 + i * 16, floor - 22);
  tent.fillStyle(0xf4e8d0, 1).fillRect(tx - 46, floor - 22, 92, 14);
  tent.fillStyle(0xd8324a, 1);
  for (let i = 0; i < 6; i++) tent.fillRect(tx - 46 + i * 16, floor - 22, 8, 14);
  tent.fillStyle(0x1a0c28, 1).fillRect(tx - 6, floor - 18, 12, 10);
  tent.lineStyle(1, 0xf4e8d0, 1).lineBetween(tx, floor - 62, tx, floor - 72);
  tent.fillStyle(0x9aff3a, 1).fillTriangle(tx, floor - 72, tx + 8, floor - 69, tx, floor - 66);
  // The pier.
  tent.fillStyle(0x6e4e34, 1).fillRect(left, floor - 8, w, 3);
  tent.fillStyle(0x2c2230, 1).fillRect(left, floor - 5, w, h / 2 - floor + 5);
  for (let x = left + 6; x < left + w; x += 22) tent.fillRect(x, floor - 5, 3, 14);
  out.push(tent);
  // Strings of bulbs, chasing.
  const bulbs: Phaser.GameObjects.Rectangle[] = [];
  const bcolors = [0xffd890, 0xff6a8a, 0x7ae0ff, 0x9aff3a];
  for (let i = 0; i < 22; i++) {
    const bx = left + 6 + i * ((w - 12) / 21);
    const by = top + 30 + Math.abs(Math.sin((i / 21) * Math.PI * 2)) * 10;
    const b = scene.add.rectangle(bx, by, 2, 2, bcolors[i % 4]);
    bulbs.push(b);
    out.push(b);
  }
  // Odd and even bulbs blink in turn (tweens, like every window's motion: they go with the window).
  scene.tweens.add({ targets: bulbs.filter((_, i) => i % 2 === 0), alpha: 0.3, yoyo: true, repeat: -1, duration: 380, hold: 0, ease: 'Stepped' });
  scene.tweens.add({ targets: bulbs.filter((_, i) => i % 2 === 1), alpha: { from: 0.3, to: 1 }, yoyo: true, repeat: -1, duration: 380, ease: 'Stepped' });
  return out;
}

/** UMBRA (Chapter 9) as Chapter Select shows him: an eclipse, a black disc in a burning corona, one green crescent of an eye. */
function eclipse(scene: Phaser.Scene, x: number, y: number, r: number, rim: number): Phaser.GameObjects.GameObject[] {
  const glow = scene.add.image(x, y, TEX.light).setScale(r / 18).setTint(0xb8a0ff).setAlpha(0.45).setBlendMode(Phaser.BlendModes.ADD);
  const g = scene.add.graphics();
  g.fillStyle(0xe8e0ff, 0.9);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r1 = r + 3 + (i % 3) * 2;
    g.fillTriangle(x + Math.cos(a - 0.16) * r, y + Math.sin(a - 0.16) * r, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a + 0.16) * r, y + Math.sin(a + 0.16) * r);
  }
  g.fillStyle(0x05040c, 1).fillCircle(x, y, r);
  g.lineStyle(1, rim, 0.8).strokeCircle(x, y, r);
  g.fillStyle(0x7dff5a, 1).fillEllipse(x + r * 0.15, y - r * 0.1, r * 0.7, r * 0.18);
  scene.tweens.add({ targets: glow, alpha: 0.2, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
  return [glow, g];
}

/**
 * Chapter 9's window: Mount Vesper in the storm, the observatory on its summit with its slit lit, rain, a bolt
 * cracking down, and an eclipse hanging in the clouds over the dome.
 */
function mountVesper(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const floor = h / 2 - 6;
  g.fillGradientStyle(0x080a18, 0x080a18, 0x2a3052, 0x2a3052, 1).fillRect(left, top, w, h);
  const out: Phaser.GameObjects.GameObject[] = [];
  const rng = seededRng(9);
  // Storm clouds, kept inside the window (every window's art stays within its w x h).
  const clouds = scene.add.graphics();
  for (let i = 0; i < 8; i++) {
    const cw = 36 + rng() * 24;
    const cx = left + cw / 2 + 2 + rng() * (w - cw - 4);
    clouds.fillStyle(i % 2 ? 0x1c2038 : 0x262a48, 0.95).fillEllipse(cx, top + 10 + rng() * h * 0.2, cw, 10 + rng() * 6);
  }
  out.push(clouds);
  // The hill and the observatory on its summit, its slit lit.
  const ex = w * 0.14;
  const summit = top + h * 0.5;
  const hill = scene.add.graphics();
  hill.fillStyle(0x2e3456, 1).fillTriangle(left, floor, ex - 4, summit, left + w, floor);
  hill.lineStyle(1, 0x4a5278, 1).lineBetween(left + 20, floor - 6, ex - 4, summit).lineBetween(ex - 4, summit, left + w - 20, floor - 6);
  hill.fillStyle(0x10132a, 1).fillRect(left, floor, w, h / 2 - floor);
  hill.fillStyle(0x3a4064, 1).fillRect(ex - 13, summit - 14, 18, 14);
  hill.fillStyle(0x4a5078, 1).fillCircle(ex - 4, summit - 14, 10);
  hill.fillStyle(0xffd890, 1).fillRect(ex - 5, summit - 24, 2, 10);
  hill.fillStyle(0xffd890, 0.8).fillRect(ex - 11, summit - 9, 3, 3);
  out.push(hill);
  // The eclipse hanging over the dome.
  out.push(...eclipse(scene, ex + 46, top + 22, 10, 0xb8a0ff));
  const fore = scene.add.graphics();
  // Pines along the bottom.
  fore.fillStyle(0x0a0e18, 1);
  for (let i = 0; i < 12; i++) {
    const px = left + 8 + i * ((w - 16) / 11);
    fore.fillTriangle(px, floor - 18 - (i % 3) * 6, px - 7, floor + 2, px + 7, floor + 2);
  }
  out.push(fore);
  // Rain, and a bolt that cracks down now and then.
  const rain = scene.add.graphics();
  rain.lineStyle(1, 0xa8b8e8, 0.35);
  for (let i = 0; i < 40; i++) {
    const rx = left + rng() * w;
    const ry = top + rng() * h;
    rain.lineBetween(rx, ry, rx - 2, ry + 6);
  }
  out.push(rain);
  const bolt = scene.add.graphics();
  const bx = left + w * 0.3;
  bolt.lineStyle(2, 0xffffff, 1);
  bolt.beginPath();
  bolt.moveTo(bx, top);
  for (let i = 1; i <= 6; i++) bolt.lineTo(bx + (i % 2 ? 6 : -4), top + i * ((floor - top) / 6) * 0.8);
  bolt.strokePath();
  bolt.setAlpha(0);
  scene.tweens.add({ targets: bolt, alpha: { from: 1, to: 0 }, duration: 260, repeat: -1, repeatDelay: 2600 });
  out.push(bolt);
  return out;
}

/**
 * Chapter 10's window: Ravenspire Keep on its sea stack under a big moon, its windows lit, the causeway
 * across the water with one guard's lantern swinging along it (a cone of warm light that sweeps).
 */
function ravenspire(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  const sea = top + h * 0.62;
  g.fillGradientStyle(0x070b1e, 0x070b1e, 0x24346a, 0x24346a, 1).fillRect(left, top, w, sea - top);
  g.fillGradientStyle(0x2a5a82, 0x2a5a82, 0x081626, 0x081626, 1).fillRect(left, sea, w, h / 2 - sea);
  const out: Phaser.GameObjects.GameObject[] = [];
  const rng = seededRng(10);
  const sky = scene.add.graphics();
  for (let i = 0; i < 24; i++) sky.fillStyle(0xffffff, 0.4 + rng() * 0.5).fillRect(left + rng() * w, top + rng() * (sea - top) * 0.7, 1, 1);
  // The moon, and its path on the water.
  const mx = left + w * 0.78;
  sky.fillStyle(0xb8c8ff, 0.18).fillCircle(mx, top + 18, 16);
  sky.fillStyle(0xeef2ff, 1).fillCircle(mx, top + 18, 9);
  sky.fillStyle(0xb8c0e0, 0.6).fillCircle(mx - 3, top + 16, 2).fillCircle(mx + 3, top + 21, 1.5);
  for (let i = 0; i < 8; i++) sky.fillStyle(0xd8e8ff, 0.6 - i * 0.06).fillRect(mx - 4 - i, sea + 2 + i * 3, 8 + i * 2, 1);
  out.push(sky);
  // The keep on its stack: walls, two towers with cones, the spire, lit windows.
  const k = scene.add.graphics();
  const kx = left + w * 0.42;
  k.fillStyle(0x14182c, 1).fillTriangle(kx - 40, sea + 2, kx - 26, sea - 22, kx + 42, sea + 2);
  k.fillStyle(0x1c2038, 1).fillRect(kx - 26, sea - 34, 52, 14);
  for (let x = kx - 26; x < kx + 26; x += 6) k.fillRect(x, sea - 37, 4, 3);
  for (const [tx, tt] of [[kx - 30, sea - 50], [kx + 20, sea - 46]] as const) {
    k.fillStyle(0x1c2038, 1).fillRect(tx, tt, 10, sea - 20 - tt);
    k.fillStyle(0x262a48, 1).fillTriangle(tx - 2, tt, tx + 5, tt - 12, tx + 12, tt);
  }
  k.fillStyle(0x1c2038, 1).fillRect(kx - 4, sea - 58, 8, 26);
  k.fillStyle(0x262a48, 1).fillTriangle(kx - 6, sea - 58, kx, sea - 78, kx + 6, sea - 58);
  k.fillStyle(0x4ae8d8, 1).fillRect(kx - 1, sea - 82, 2, 3);
  k.fillStyle(0xffd88a, 1);
  for (const [wx, wy] of [[kx - 26, sea - 44], [kx + 23, sea - 38], [kx - 1, sea - 48], [kx - 14, sea - 28], [kx + 8, sea - 28]] as const) k.fillRect(wx, wy, 2, 3);
  out.push(k);
  // The causeway, and a guard's lantern swinging along it.
  const c = scene.add.graphics();
  c.fillStyle(0x2e3446, 1).fillRect(left, sea + 10, w, 4);
  c.fillStyle(0x0c1020, 1).fillRect(left, sea + 14, w, h / 2 - sea - 14);
  out.push(c);
  const lx = left + w * 0.7;
  const cone = scene.add.triangle(lx, sea + 6, 0, 0, -38, -9, -38, 9, 0xffd88a, 0.28).setOrigin(0, 0).setBlendMode(Phaser.BlendModes.ADD);
  const lamp = scene.add.circle(lx, sea + 6, 1.5, 0xffd88a, 1);
  scene.tweens.add({ targets: [cone, lamp], x: lx - 30, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  out.push(cone, lamp);
  return out;
}

/**
 * Chapter 11's window: the Lantern hanging in space (a brass sphere banded with light, its gate glowing), the
 * Vigil's skiff flying in with its cyan wake, and the watch's red pulse ringing out across the stars.
 */
function theLantern(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, w: number, h: number): Phaser.GameObjects.GameObject[] {
  const left = -w / 2;
  const top = -h / 2;
  g.fillGradientStyle(0x05060f, 0x05060f, 0x1a1030, 0x1a1030, 1).fillRect(left, top, w, h);
  const out: Phaser.GameObjects.GameObject[] = [];
  const rng = seededRng(11);
  const sky = scene.add.graphics();
  for (let i = 0; i < 40; i++) sky.fillStyle(0xffffff, 0.3 + rng() * 0.6).fillRect(left + rng() * w, top + rng() * h, 1, 1);
  // A violet band of nebula.
  sky.fillStyle(0x6a3ab8, 0.12).fillEllipse(0, top + h * 0.3, w * 1.2, h * 0.3);
  out.push(sky);
  // The Lantern: a brass sphere, three bands of light, the star's glow through its gate.
  const lx = left + w * 0.62;
  const ly = top + h * 0.46;
  const r = h * 0.34;
  out.push(scene.add.image(lx, ly, TEX.light).setScale(2.4).setTint(0xffd27a).setAlpha(0.25).setBlendMode(Phaser.BlendModes.ADD));
  const sphere = scene.add.graphics();
  sphere.fillStyle(0x6a4a22, 1).fillCircle(lx, ly, r);
  sphere.fillStyle(0x9a6a32, 1).fillCircle(lx - r * 0.18, ly - r * 0.18, r * 0.82);
  sphere.fillStyle(0xc8923e, 1).fillCircle(lx - r * 0.3, ly - r * 0.3, r * 0.5);
  sphere.lineStyle(1.5, 0xffd27a, 0.9);
  for (const k of [-0.45, 0, 0.45]) sphere.strokeEllipse(lx, ly + k * r, r * 2 * Math.sqrt(1 - k * k), r * 0.36);
  sphere.fillStyle(0xfff2c8, 1).fillCircle(lx + r * 0.32, ly + r * 0.1, r * 0.14);
  out.push(sphere);
  out.push(scene.add.image(lx + r * 0.32, ly + r * 0.1, TEX.light).setScale(0.6).setTint(0xfff2c8).setBlendMode(Phaser.BlendModes.ADD));
  // The skiff flying in from the left, its wake.
  const sx = left + w * 0.2;
  const sy = top + h * 0.66;
  // The owner's design side-on: a cream hull, the dark windscreen, a teal flash, the engine pod high at the tail.
  const skiff = scene.add.graphics();
  skiff.fillStyle(0x5af0e8, 0.35).fillTriangle(sx - 30, sy - 2, sx - 10, sy - 5, sx - 10, sy);
  skiff.fillStyle(0xdccdb2, 1).beginPath();
  const hull: Array<[number, number]> = [[11, 1], [7, -2], [3, -4], [-7, -4], [-8, 2], [9, 3]];
  hull.forEach(([x, y], i) => (i === 0 ? skiff.moveTo(sx + x, sy + y) : skiff.lineTo(sx + x, sy + y)));
  skiff.closePath().fillPath();
  skiff.fillStyle(0x0e3441, 1).fillTriangle(sx + 3, sy - 4, sx + 8, sy - 1, sx + 3, sy - 1);
  skiff.fillStyle(0x2c7a76, 1).fillTriangle(sx - 1, sy - 1, sx + 2, sy - 1, sx - 1, sy + 3);
  skiff.fillStyle(0xdccdb2, 1).fillRect(sx - 10, sy - 6, 7, 4);
  skiff.fillStyle(0x2c7a76, 1).fillRect(sx - 9, sy - 6, 2, 4);
  skiff.fillStyle(0x2a2e31, 1).fillRect(sx - 11, sy - 6, 1, 4);
  skiff.fillStyle(0x2a2e31, 1).fillRect(sx - 7, sy + 2, 15, 1);
  skiff.fillStyle(0xf7b02a, 1).fillRect(sx + 6, sy + 1, 2, 1);
  out.push(skiff);
  scene.tweens.add({ targets: skiff, x: 6, y: -4, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  // The watch's pulse: a red ring rippling out across the frame, on a beat.
  const ring = scene.add.circle(sx, sy, 6, 0x000000, 0).setStrokeStyle(1.5, PALETTE.enemy, 0.9);
  scene.tweens.add({ targets: ring, scale: { from: 0.4, to: 9 }, alpha: { from: 0.9, to: 0 }, duration: 1600, repeat: -1, ease: 'Quad.easeOut' });
  out.push(ring);
  return out;
}

/** Chapter 11: no silhouette, just the Omnitrix glowing red with a countdown. */
function selfDestruct(scene: Phaser.Scene, h: number): Phaser.GameObjects.GameObject[] {
  const glow = scene.add.image(0, -4, TEX.light).setScale(1.4).setTint(PALETTE.enemy).setAlpha(0.4).setBlendMode(Phaser.BlendModes.ADD);
  const watch = scene.add.image(0, -4, TEX.hourglass).setScale(0.7).setTint(PALETTE.enemy);
  const count = pixelText(scene, 0, h / 2 - 10, '00:10', { originX: 0.5, originY: 0.5, color: PALETTE.enemy });
  scene.tweens.add({ targets: [glow, watch], alpha: { from: 1, to: 0.35 }, yoyo: true, repeat: -1, duration: 500 });
  return [glow, watch, count];
}

/**
 * Chapter 12's window (original designs): the Lantern's star going dim behind the flagship NIGHTFALL, a black wedge
 * with red seams, its siphon a thin beam drinking the light; the fleet as specks; the hour on the floor of the window.
 */
function nightfallCard(scene: Phaser.Scene, w: number, h: number, rim: number): Phaser.GameObjects.GameObject[] {
  const sx = w * 0.12;
  const sy = -h * 0.12;
  const r = Math.min(26, h * 0.2);
  const glow = scene.add.image(sx, sy, TEX.light).setScale(r / 14).setTint(0xffd27a).setAlpha(0.5).setBlendMode(Phaser.BlendModes.ADD);
  const g = scene.add.graphics();
  g.fillStyle(0xfff0c8, 0.95).fillCircle(sx, sy, r);
  g.fillStyle(0x0a0814, 0.35).fillCircle(sx, sy, r);
  const rng = seededRng(12);
  g.fillStyle(0xff3048, 0.8);
  for (let i = 0; i < 22; i++) g.fillRect(-w / 2 + 6 + rng() * (w - 12), -h / 2 + 4 + rng() * h * 0.45, 1, 1);
  // The wedge: long and low, its nose to the left, crossing the star.
  const nx = -w * 0.42;
  const ny = h * 0.06;
  const tx = w * 0.44;
  g.fillStyle(0x05040c, 1).fillTriangle(nx, ny, tx, ny - h * 0.2, tx, ny + h * 0.08);
  g.lineStyle(1, 0xff3048, 0.9).lineBetween(nx + 6, ny, tx - 2, ny - h * 0.06);
  g.lineStyle(1, rim, 0.7).strokeTriangle(nx, ny, tx, ny - h * 0.2, tx, ny + h * 0.08);
  // The siphon: a thin beam from the ship's spine up into the star.
  const beam = scene.add.graphics();
  beam.lineStyle(2, 0xff6a7a, 0.8).lineBetween(sx - r * 0.2, ny - h * 0.08, sx, sy + r * 0.4);
  const count = pixelText(scene, 0, h / 2 - 10, '00:00:01', { originX: 0.5, originY: 0.5, color: 0xffd27a });
  scene.tweens.add({ targets: [glow, beam], alpha: { from: 0.9, to: 0.3 }, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.InOut' });
  return [glow, g, beam, count];
}
