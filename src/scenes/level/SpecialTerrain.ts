import type Phaser from 'phaser';
import { RollGate } from '../../entities/props/RollGate';
import { GrappleRing } from '../../entities/props/GrappleRing';
import { BRAMBLE } from '../../config/aliens/bramble';
import { playSfx } from '../../systems/audio/Sfx';
import { damp } from '../../systems/Pacing';
import { TILE } from '../../config/constants';
import { RICOCHET } from '../../config/aliens/ricochet';
import type { Player } from '../../entities/Player';
import type { Projectiles } from '../../entities/Projectiles';
import { GlassFloor } from '../../entities/museum/GlassFloor';
import { HiddenDoor } from '../../entities/museum/HiddenDoor';
import { Puddles } from '../../entities/museum/Puddles';
import { Vines } from '../../entities/museum/Vines';
import type { EntitySpawn, LevelData } from '../../levels/types';
import { autotile, cellAt, type TileGrid } from '../../levels/buildLevel';
import { CELL, isSolidCell } from '../../levels/tiles';
import type { Fx } from '../../systems/Fx';
import type { Lighting } from '../../systems/Lighting';
import type { Combat } from './Combat';
import type { LevelWorld } from './LevelWorld';

export interface SpecialTerrainDeps {
  scene: Phaser.Scene;
  level: LevelData;
  world: LevelWorld;
  fx: Fx;
  lighting: Lighting;
  combat: Combat;
  projectiles: Projectiles;
  player: Player;
  /** The tileset hidden doors are disguised as. */
  tilesKey: string;
  /** Aliens on the dial (a ball gate only shows once the alien it waits for is). */
  aliens: readonly string[];
  onSecretFound(id: string): void;
}

/**
 * The tiles a hidden door's cells would show if they were ordinary terrain:
 * fill the door with whatever it's set into (rock or ground, by majority of
 * its neighbours) and autotile, so it matches the wall around it.
 */
function disguise(grid: TileGrid, door: Extract<EntitySpawn, { type: 'hiddenDoor' }>): number[][] {
  let ground = 0;
  let rock = 0;
  for (let y = door.y - 1; y <= door.y + door.h; y++) {
    for (let x = door.x - 1; x <= door.x + door.w; x++) {
      const c = cellAt(grid, x, y);
      if (c === CELL.GROUND) ground++;
      else if (c === CELL.ROCK) rock++;
    }
  }
  const fill = ground > rock ? CELL.GROUND : CELL.ROCK;
  const cells = grid.cells.map((row) => [...row]);
  for (let y = door.y; y < door.y + door.h; y++) for (let x = door.x; x < door.x + door.w; x++) if (!isSolidCell(cells[y][x])) cells[y][x] = fill;
  const frames = autotile({ width: grid.width, height: grid.height, cells });
  return Array.from({ length: door.h }, (_, j) => Array.from({ length: door.w }, (_, i) => frames[door.y + j][door.x + i]));
}

/**
 * Terrain that changes during play: hidden doors a sensing form opens,
 * mutant vines fire burns away, skylight glass a big smash breaks, and the
 * mutagen puddles spit leaves behind. Each blocks like terrain until it's gone.
 */
export class SpecialTerrain {
  readonly doors: HiddenDoor[] = [];
  readonly vines: Vines[] = [];
  readonly glass: GlassFloor[] = [];
  readonly gates: RollGate[] = [];
  readonly rings: GrappleRing[] = [];
  /** The ball's speed a moment ago (a bounce into a ceiling gate stops dead before the gate is checked). */
  private recentSpeed = 0;
  readonly puddles: Puddles;

  constructor(private readonly d: SpecialTerrainDeps) {
    const { scene, level, world, fx, combat, player } = d;
    for (const e of level.entities) {
      if (e.type === 'hiddenDoor') {
        const door = new HiddenDoor(scene, e.id, e.x, e.y, e.w, e.h, fx, d.tilesKey, disguise(world.grid, e));
        world.addSolid(door.rect);
        scene.physics.add.collider(player.zone, door.body);
        door.onOpened = () => {
          world.removeSolid(door.rect);
          d.onSecretFound(e.id);
        };
        this.doors.push(door);
      } else if (e.type === 'vines') {
        const v = new Vines(scene, e.id, e.x, e.y, e.w, e.h, fx);
        combat.addTarget(v);
        scene.physics.add.collider(player.zone, v.body);
        this.vines.push(v);
      } else if (e.type === 'rollGate') {
        // Until the alien it waits for is on the dial, the rock stays plain rock.
        if (e.requires && !d.aliens.includes(e.requires)) continue;
        this.gates.push(new RollGate(scene, e.id, e.x, e.y, e.w, e.h));
      } else if (e.type === 'grapple') {
        // Like a ball gate: a ring waiting for an alien not on the dial yet isn't there.
        if (e.requires && !d.aliens.includes(e.requires)) continue;
        this.rings.push(new GrappleRing(scene, e.id, e.x, e.y, e.look));
      } else if (e.type === 'glassFloor') {
        const g = new GlassFloor(scene, e.id, e.x, e.y, e.w, fx);
        world.addSolid(g.rect);
        combat.addTarget(g);
        scene.physics.add.collider(player.zone, g.body);
        g.onBroken = () => world.removeSolid(g.rect);
        this.glass.push(g);
      }
    }
    this.puddles = new Puddles(scene);
    combat.addHazard(this.puddles);
    // Enemy mutagen spit that hits the floor leaves a stinging puddle.
    d.projectiles.onImpact = (p) => {
      if (p.kind !== 'spit' || p.team !== 'enemy') return;
      const floor = world.groundBelow(p.x, p.y - 4);
      if (floor - p.y < TILE * 1.5 && world.liquidAt(p.x, floor) === null) this.puddles.spill(p.x, floor);
    };
  }

  /** A rolling ball that hits a gate hard enough (rolling into it, or bouncing up under it) breaks through. */
  private updateGates(): void {
    const p = this.d.player;
    const cfg = RICOCHET.gate;
    const speed = Math.hypot(p.vx, p.vy);
    this.recentSpeed = Math.max(speed, damp(this.recentSpeed, cfg.speedMemory));
    if (!p.rolling || this.recentSpeed < cfg.breakSpeed) return;
    const by = p.centerY;
    for (const g of this.gates) {
      if (g.broken || !g.touches(p.x, by, cfg.reach)) continue;
      g.break();
      const r = g.rect;
      this.d.world.clearCells({ x: r.x / TILE, y: r.y / TILE, w: r.w / TILE, h: r.h / TILE });
      this.d.fx.burst('debris', r.x + r.w / 2, r.y + r.h / 2, 16);
      this.d.fx.burst('spark', r.x + r.w / 2, r.y + r.h / 2, 10);
      this.d.fx.shake(cfg.shake, cfg.shakeMs);
      this.d.fx.popText(r.x + r.w / 2, r.y - 10, 'BREAKTHROUGH!', 0xe8884a);
      playSfx('rockBreak');
    }
  }

  /** The ring Bramble's vine would catch from (x, y) (see `WorldApi.grapple`). */
  nearestGrapple(x: number, y: number, reach: number, facing: 1 | -1): { x: number; y: number } | null {
    let best: GrappleRing | null = null;
    let bestScore = Infinity;
    for (const r of this.rings) {
      const dx = r.x - x;
      const dy = r.y - y;
      const d = Math.hypot(dx, dy);
      // Above the hand, within reach, and not far behind him.
      if (d > reach || dy > -BRAMBLE.swing.minAbove || dx * facing < -BRAMBLE.swing.behind) continue;
      // Prefer rings ahead and close.
      const score = d - dx * facing * 0.35;
      if (score < bestScore) {
        bestScore = score;
        best = r;
      }
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  update(dtMs: number): void {
    if (this.gates.length > 0) this.updateGates();
    const p = this.d.player;
    if (this.rings.length > 0) {
      const vine = p.form.id === 'bramble';
      const target = vine ? this.nearestGrapple(p.x, p.y - BRAMBLE.swing.handY, BRAMBLE.swing.reach, p.facing) : null;
      for (const r of this.rings) r.update(dtMs, target !== null && r.x === target.x && r.y === target.y);
    }
    for (const door of this.doors) door.update(dtMs, p.x, p.centerY, p.senseRadius);
    for (const v of this.vines) v.update(dtMs);
    this.puddles.update(dtMs, this.d.lighting);
  }

  /** A door some set piece opens itself. */
  openDoor(id: string): void {
    this.doors.find((door) => door.id === id)?.openNow();
  }
}
