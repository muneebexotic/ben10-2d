import type { LevelData } from './types';
import { cellAt, type TileGrid } from './buildLevel';
import { CELL, isSolidCell } from './tiles';

/** Coarse movement envelope in tiles, used to sanity-check level design. */
export interface Capabilities {
  jumpUp: number;
  jumpAcross: number;
  canBurn: boolean;
  /** Can break cracked walls (smash hits). */
  canSmash: boolean;
  /** Can run across water surfaces. */
  canRunWater: boolean;
  /** Can climb walls (and jump off them). */
  canClimb?: boolean;
  /** Senses hidden passages (they open for this form). */
  canSense?: boolean;
  /** Merges with machines (Upgrade): opens security shutters, rides lifts and carts. */
  canMerge?: boolean;
  /** Phases through phase walls (Ghostfreak): bars, sealed doors, haunted walls. */
  canPhase?: boolean;
  /** Bounces laser beams with a crystal shield (Diamondhead): security lasers and receivers. */
  canReflect?: boolean;
  /** One tile tall (Grey Matter): vents and gaps a tile high are open to him. */
  tiny?: boolean;
  /** Swims in water and mutagen (Ripjaws): anywhere in it is somewhere he can be. */
  canSwim?: boolean;
  /** Curls into a ball and rolls (Ricochet): ball gates open to him, kickers and loops carry him. */
  canRoll?: boolean;
  /** Swings from grapple rings (Bramble): a ring in reach above him carries him to a ledge near it, or to the next ring. */
  canSwing?: boolean;
}

/** A vine reaches a ring this many tiles away (BRAMBLE.swing.reach in tiles, rounded down). */
export const SWING_REACH_TILES = 7;
/** From a ring, a fling lands this far either side, and this high above to this far below the ring's row. */
const SWING_LAND = { across: 7, above: 4, below: 8 } as const;

/** Each alien declares its own envelope in its definition (`reach`). */
export const HUMAN_CAPS: Capabilities = { jumpUp: 3, jumpAcross: 4, canBurn: false, canSmash: false, canRunWater: false };

export interface Pos {
  x: number;
  /** Row the feet occupy (one above the surface). */
  y: number;
}

const MAX_FALL = 24;

export function blockedCells(level: LevelData, caps: Capabilities): Set<string> {
  const blocked = new Set<string>();
  // Chapter 6: past the lesson where Gwen learns REVEAL, her circle opens hidden doors for anyone.
  const revealFrom = level.story?.magic?.lessons.find((l) => l.spell === 'reveal')?.x ?? Infinity;
  for (const e of level.entities) {
    if (e.type === 'barricade' && !caps.canBurn) {
      for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${y}`);
    }
    if (e.type === 'crackedWall' && !caps.canSmash) {
      for (let y = e.y; y < e.y + e.h; y++) blocked.add(`${e.x},${y}`);
    }
    if (e.type === 'hiddenDoor' && !caps.canSense && e.x < revealFrom) {
      for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${y}`);
    }
    if (e.type === 'vines' && !caps.canBurn) {
      for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${y}`);
    }
    // Skylight glass is a floor for everyone but a smasher (a meteor drop goes straight through).
    if (e.type === 'glassFloor' && !caps.canSmash) {
      for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${e.y}`);
    }
    if (e.type === 'techDoor' && !caps.canMerge) {
      for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${y}`);
    }
    // A lift pad and a parked cart are solid blocks; only a speeding cart breaks its barrier.
    if (e.type === 'lift') for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${e.y - 1}`);
    if (e.type === 'cart') {
      for (let x = e.x; x < e.x + CART_TILES; x++) for (let y = e.y - 2; y < e.y; y++) blocked.add(`${x},${y}`);
      if (e.barrier && !caps.canMerge) for (let y = e.barrier.y; y < e.barrier.y + e.barrier.h; y++) blocked.add(`${e.barrier.x},${y}`);
    }
    // Walls only Ghostfreak walks through, and crystal gates a bounced laser opens (Diamondhead's shield).
    if (e.type === 'phaseWall' && !caps.canPhase) {
      for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${y}`);
    }
    if (e.type === 'crystalGate' && !caps.canReflect) {
      for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) blocked.add(`${x},${y}`);
    }
    // Chapter 8's maze: glass is a wall (a lying mirror is an opening; a door opens as Ben comes near), and an
    // angled mirror is a solid block to everyone.
    if (e.type === 'mirror' && e.kind === 'real') for (let y = e.y; y < e.y + e.h; y++) blocked.add(`${e.x},${y}`);
    if (e.type === 'deflector') blocked.add(`${e.x},${e.y}`);
  }
  return blocked;
}

/**
 * Solid tiles that open up during play: cracked rock a dynamite crate clears
 * (fire lights it), and the shaft wall the lift crashes through (for anyone:
 * it's the story).
 */
export function openedCells(level: LevelData, caps: Capabilities): Set<string> {
  const opened = new Set<string>();
  const open = (r: { x: number; y: number; w: number; h: number }) => {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) opened.add(`${x},${y}`);
  };
  for (const e of level.entities) if (e.type === 'dynamite' && e.breaks && caps.canBurn) open(e.breaks);
  const wall = level.story?.bounty?.hunters.wall;
  if (wall) open(wall);
  // Chapter 6: the Rustbucket knocks the palace gate in.
  const gate = level.story?.magic?.gate;
  if (gate) open({ x: gate.gateX, y: gate.top, w: 2, h: gate.floor - gate.top });
  // A rolling ball breaks a ball gate (Ricochet).
  if (caps.canRoll) for (const e of level.entities) if (e.type === 'rollGate') open(e);
  // Chapter 8: the barrel's far door (Ricochet smashes out) and the heart's wall (Gwen freed) open in the story.
  const circus = level.story?.circus;
  if (circus) open(circus.heart.exit);
  // Chapter 9: the generator under the hill opens its door into the observatory (anyone can start it).
  const vesper = level.story?.vesper;
  if (vesper) open(vesper.generator.gate);
  // Chapter 10: taking the Starglass blows the vault's breach open (anyone can take it).
  const keep = level.story?.keep;
  if (keep) open(keep.vault.breach);
  return opened;
}

/** The grid with `opened` cells cleared (a copy; the original is untouched). */
function withOpened(grid: TileGrid, opened: Set<string>): TileGrid {
  if (opened.size === 0) return grid;
  const cells = grid.cells.map((row) => row.slice());
  for (const key of opened) {
    const [x, y] = key.split(',').map(Number);
    if (cells[y] && x >= 0 && x < grid.width) cells[y][x] = CELL.EMPTY;
  }
  return { ...grid, cells };
}

/** A rail cart is this many tiles wide. */
export const CART_TILES = 3;

/**
 * Rides a merging form can take (Upgrade): from standing on (or beside) a lift
 * pad or a cart to where the ride drops it off.
 */
function rides(level: LevelData, caps: Capabilities): Array<{ from: (p: Pos) => boolean; to: Pos }> {
  const out: Array<{ from: (p: Pos) => boolean; to: Pos }> = [];
  // THE DEEP DIVE: the runaway cart from the station at the end of the tunnels down to the crystal cavern (anyone).
  const dive = level.story?.bounty?.dive;
  if (dive) out.push({ from: (p) => p.x >= dive.triggerX && p.x <= dive.cartX + 2 && p.y === dive.floor - 1, to: { x: dive.landX, y: dive.landY - 1 } });
  // THE TOWER WRAP: out of the clock room's door and up the outside of the tower to its top (anyone).
  const tower = level.story?.magic?.tower;
  if (tower) out.push({ from: (p) => p.x >= tower.x && p.x <= tower.x + 1 && p.y === tower.floor - 1, to: { x: tower.endX, y: tower.endY - 1 } });
  // A curled ball rides the funhouse's toys (Chapter 8) and bounces up into ball gates.
  if (caps.canRoll) {
    for (const e of level.entities) {
      if ((e.type === 'deflector' || e.type === 'kicker') && e.to) {
        const to = e.to;
        const reach = e.type === 'kicker' ? -e.dir * 4 : -4;
        const lo = Math.min(e.x, e.x + reach);
        const hi = Math.max(e.x, e.x + reach);
        // Rolling into it along the floor beside it (a deflector sits on the floor row; a kicker's foot is the floor).
        out.push({ from: (p) => p.x >= lo && p.x <= hi && (p.y === e.y - 1 || (e.type === 'deflector' && p.y === e.y)), to: { x: to.x, y: to.y - 1 } });
      } else if (e.type === 'loop') {
        out.push({ from: (p) => Math.abs(p.x - e.x) <= 2 && p.y === e.y - 1, to: { x: e.x, y: e.y - 2 * e.r - 2 } });
      } else if (e.type === 'rollGate') {
        // Bouncing up from the floor under it (a few rows below).
        out.push({ from: (p) => p.x >= e.x && p.x < e.x + e.w && p.y > e.y + e.h && p.y <= e.y + e.h + 7, to: { x: e.x + Math.floor(e.w / 2), y: e.y } });
      }
    }
  }
  if (!caps.canMerge) return out;
  for (const e of level.entities) {
    if (e.type === 'lift') {
      for (let x = e.x; x < e.x + e.w; x++) out.push({ from: (p) => p.x === x && p.y === e.y - 2, to: { x, y: e.toY - 1 } });
    } else if (e.type === 'cart') {
      out.push({ from: (p) => p.x >= e.x - 1 && p.x <= e.x + CART_TILES && p.y >= e.y - 3 && p.y <= e.y - 1, to: { x: e.exit.x, y: e.exit.y } });
    }
  }
  return out;
}

function isWater(level: LevelData, x: number, y: number): boolean {
  return level.water.some((w) => x >= w.x && x < w.x + w.w && y >= w.surface);
}

/** Water a swimmer can be anywhere in (tar is too sticky, a live rail too deadly). */
function isSwimWater(level: LevelData, x: number, y: number): boolean {
  return level.water.some((w) => x >= w.x && x < w.x + w.w && y >= w.surface && w.kind !== 'tar' && w.kind !== 'rail');
}

/** The top row of a water span counts as a floor for forms that can run on water (tar is too sticky, a live rail too deadly). */
function isWaterSurface(level: LevelData, x: number, y: number): boolean {
  return level.water.some((w) => x >= w.x && x < w.x + w.w && y === w.surface && w.kind !== 'tar' && w.kind !== 'rail');
}

function isOpen(grid: TileGrid, blocked: Set<string>, x: number, y: number): boolean {
  if (x < 0 || x >= grid.width || y < 0) return false;
  const c = cellAt(grid, x, y);
  return (c === CELL.EMPTY || c === CELL.PLATFORM) && !blocked.has(`${x},${y}`);
}

export function isStandable(level: LevelData, grid: TileGrid, blocked: Set<string>, x: number, y: number, caps?: Capabilities): boolean {
  if (!isOpen(grid, blocked, x, y) || (!caps?.tiny && !isOpen(grid, blocked, x, y - 1))) return false;
  if (cellAt(grid, x, y) === CELL.PLATFORM) return false;
  if (isWater(level, x, y)) return caps?.canSwim === true && isSwimWater(level, x, y);
  if (caps?.canRunWater && isWaterSurface(level, x, y + 1)) return true;
  const below = cellAt(grid, x, y + 1);
  return isSolidCell(below) || below === CELL.PLATFORM || blocked.has(`${x},${y + 1}`);
}

function headroom(grid: TileGrid, blocked: Set<string>, x: number, y: number, rise: number, tiny = false): boolean {
  for (let k = 1; k <= rise + (tiny ? 0 : 1); k++) {
    const c = cellAt(grid, x, y - k);
    if (isSolidCell(c) || blocked.has(`${x},${y - k}`)) return false;
  }
  return true;
}

/** Breadth-first search over standable cells. Returns every reachable position key. */
/** `swung`, when given, collects the ids of the grapple rings the vine can catch on the way. */
export function reachableFrom(level: LevelData, baseGrid: TileGrid, start: Pos, caps: Capabilities, swungOut?: Set<string>): Set<string> {
  const grid = withOpened(baseGrid, openedCells(level, caps));
  const blocked = blockedCells(level, caps);
  const machineRides = rides(level, caps);
  const seen = new Set<string>();
  const queue: Pos[] = [];
  if (isStandable(level, grid, blocked, start.x, start.y, caps)) {
    seen.add(`${start.x},${start.y}`);
    queue.push(start);
  }

  const solidAt = (x: number, y: number) => isSolidCell(cellAt(grid, x, y)) || blocked.has(`${x},${y}`);
  const visit = (p: Pos) => {
    const key = `${p.x},${p.y}`;
    if (seen.has(key)) return;
    seen.add(key);
    queue.push(p);
  };

  // Bramble's vine: every ring that can be reached from a ring reached before (a chain of swings).
  const rings = caps.canSwing ? level.entities.filter((e): e is Extract<typeof e, { type: 'grapple' }> => e.type === 'grapple') : [];
  const swung = new Set<number>();
  const inReach = (ax: number, ay: number, bx: number, by: number) => by < ay && Math.hypot(bx - ax, by - ay) <= SWING_REACH_TILES;
  const swing = (i: number) => {
    if (swung.has(i)) return;
    swung.add(i);
    const r = rings[i];
    swungOut?.add(r.id);
    for (let dy = -SWING_LAND.above; dy <= SWING_LAND.below; dy++) {
      for (let dx = -SWING_LAND.across; dx <= SWING_LAND.across; dx++) {
        if (isStandable(level, grid, blocked, r.x + dx, r.y + dy, caps)) visit({ x: r.x + dx, y: r.y + dy });
      }
    }
    for (let j = 0; j < rings.length; j++) if (j !== i && Math.hypot(rings[j].x - r.x, rings[j].y - r.y) <= SWING_REACH_TILES) swing(j);
  };

  while (queue.length > 0) {
    const { x, y } = queue.shift()!;
    for (const r of machineRides) if (r.from({ x, y })) visit(r.to);
    // A jump's height (the vine leaves from his hand, two rows over his feet) plus the vine's reach.
    for (let i = 0; i < rings.length; i++) if (!swung.has(i) && inReach(x, y - 2 - Math.min(2, caps.jumpUp), rings[i].x, rings[i].y)) swing(i);
    // Climbers go up any wall beside them, can jump off it at any height, and pull up onto the top.
    if (caps.canClimb) {
      for (const d of [-1, 1]) {
        let cy = y;
        while (cy > 0 && (solidAt(x + d, cy) || solidAt(x + d, cy - 1)) && isOpen(grid, blocked, x, cy - 1) && isOpen(grid, blocked, x, cy - 2) && !isWater(level, x, cy - 1)) {
          cy--;
          visit({ x, y: cy });
          if (!solidAt(x + d, cy - 1) && isStandable(level, grid, blocked, x + d, cy - 1, caps)) visit({ x: x + d, y: cy - 1 });
        }
      }
    }
    // A swimmer can drop any distance into water: falling in is safe for him.
    if (caps.canSwim) {
      for (let dx = -(caps.jumpAcross + 1); dx <= caps.jumpAcross + 1; dx++) {
        const nx = x + dx;
        if (!pathClear(grid, blocked, x, y, nx, y, 0, caps.tiny)) continue;
        let ny = y;
        while (ny < grid.height - 1 && isOpen(grid, blocked, nx, ny + 1) && !isSwimWater(level, nx, ny + 1)) ny++;
        if (isSwimWater(level, nx, ny + 1) && isOpen(grid, blocked, nx, ny + 1)) visit({ x: nx, y: ny + 1 });
      }
    }
    const up = Math.max(caps.jumpUp, padJump(level, x, y, caps));
    for (let dy = -up; dy <= MAX_FALL; dy++) {
      const across = dy <= 0 ? caps.jumpAcross + 1 : caps.jumpAcross + 1 + Math.ceil(dy / 2);
      if (dy < 0 && !headroom(grid, blocked, x, y, -dy, caps.tiny)) continue;
      for (let dx = -across; dx <= across; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        const key = `${nx},${ny}`;
        if (seen.has(key)) continue;
        if (!isStandable(level, grid, blocked, nx, ny, caps)) continue;
        if (!pathClear(grid, blocked, x, y, nx, ny, dy, caps.tiny)) continue;
        seen.add(key);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return seen;
}

/** Rows a bounce pad under (x, y) throws this form (0: not on a pad). A ball goes higher. */
function padJump(level: LevelData, x: number, y: number, caps: Capabilities): number {
  for (const e of level.entities) {
    if (e.type !== 'bouncePad' || y !== e.y - 1 || x < e.x || x > e.x + 1) continue;
    const power = e.power * (caps.canRoll ? 1.25 : 1);
    // Capped by the body's top speed (640 px/s), under gravity (1150 px/s²), less a row for the body itself.
    const v = Math.min(power, 640);
    return Math.max(0, Math.floor((v * v) / (2 * 1150) / 16) - 1);
  }
  return 0;
}

/** Rejects moves that would pass through solid walls at the traversal height. */
function pathClear(grid: TileGrid, blocked: Set<string>, x0: number, y0: number, x1: number, y1: number, dy: number, tiny = false): boolean {
  const solidAt = (x: number, y: number) => isSolidCell(cellAt(grid, x, y)) || blocked.has(`${x},${y}`);
  // A tiny body travels through the row its feet are in; everyone else needs the row above too.
  const topRow = Math.min(y0, y1) - (tiny ? 0 : 1);
  const step = x1 > x0 ? 1 : -1;
  for (let x = x0; x !== x1; x += step) {
    if (solidAt(x + step, topRow)) return false;
  }
  // The landing column must be open between the traversal height and the landing spot (no falling through roofs).
  if (dy !== 0) {
    for (let y = topRow; y <= y1; y++) if (solidAt(x1, y)) return false;
  }
  return true;
}

export function canReach(level: LevelData, grid: TileGrid, start: Pos, goal: (p: Pos) => boolean, caps: Capabilities): boolean {
  for (const key of reachableFrom(level, grid, start, caps)) {
    const [x, y] = key.split(',').map(Number);
    if (goal({ x, y })) return true;
  }
  return false;
}
