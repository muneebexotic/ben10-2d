/** Shared combat contracts between the player, enemies, props and the Level's combat system. */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 'smash' is a heavy blow (Four Arms): the only thing that breaks cracked walls and armour.
 * 'slime' is sticky goo (Stinkfly): weak, but it gums enemies up (see `Hit.slowMs`).
 * 'tech' is Upgrade's nanotech (his eye laser, a takeover): machines take extra, and its stuns only short out machines.
 */
export type HitKind = 'melee' | 'fire' | 'burst' | 'rocket' | 'reflect' | 'transform' | 'smash' | 'slime' | 'tech';

export interface Hit {
  damage: number;
  kind: HitKind;
  /** Where the hit came from, for knockback direction and effects. */
  x: number;
  y: number;
  knockback: number;
  heavy?: boolean;
  /** Knocks drones out of the sky for this long (they can be picked up while down). */
  stunMs?: number;
  /** Gums the target up: it moves and attacks slower for this long, and enough goo sticks it in place. */
  slowMs?: number;
  /** Upgrade merged into it: a machine overloads and blows up (see `Damageable.hackable`). */
  hack?: boolean;
  /** Ghostfreak's scream: the target panics and flees for this long (ms). */
  fear?: number;
  /** The projectile that landed it (a crystal shard, a reflected claw blast), when it was a shot. */
  shot?: string;
  /** A rolling ball landed it (Ricochet curled up): ball gates only open to these. */
  roll?: boolean;
  /** Out of hiding (Bramble rooted as a shrub): a guard who hasn't seen him goes down in one (a takedown). */
  ambush?: boolean;
  /** A snag (Bramble's lash): tears a knight's shield away. */
  snag?: boolean;
  /** Dealt by an ally fighting at Ben's side (Chapter 12's IRONCROWN), not by Ben. */
  ally?: boolean;
}

export type HitResult = 'none' | 'hit' | 'killed' | 'blocked';

/** Anything the player can damage: drones, the boss, barricades, the jammer. */
export interface Damageable {
  readonly alive: boolean;
  /** Writes the current hurtbox into `out`; returns false when it cannot be hit right now. */
  hurtbox(out: Rect): boolean;
  takeHit(hit: Hit): HitResult;
  /** Lets fire-only or melee-only targets ignore other hit kinds. */
  accepts?(kind: HitKind): boolean;
  /** Enemies count toward stats and combos; props do not. */
  readonly countsAsEnemy: boolean;
  /** Damage the last hit actually dealt after armour and multipliers (Training damage numbers). */
  readonly lastDamage?: number;
  /** Aim assist ignores it (Hornets scramble targeting). */
  readonly evasive?: boolean;
  /** Thrown objects stop on it instead of bowling through (bosses, big machines). */
  readonly stopsThrows?: boolean;
  /** A machine Upgrade can take over right now (robots, Vilgax's drones). */
  readonly hackable?: boolean;
  /** Panicking from Ghostfreak's scream right now. */
  readonly frightened?: boolean;
  /** Grey Matter analysed it (a boss can show what's coming: Hex's next Charm). */
  onAnalyzed?(): void;
}

/** Something a strong alien can pick up and throw: a stunned drone, a boulder. */
export interface Liftable {
  /** Can be picked up right now. */
  readonly liftable: boolean;
  /** Object height in pixels (how high it sits over the carrier's head). */
  readonly height: number;
  liftBox(out: Rect): boolean;
  /** Picked up: stop behaving on its own. */
  lift(): void;
  /** Follows the carrier every frame. */
  carry(x: number, bottomY: number, facing: 1 | -1): void;
  /** In flight after a throw (Combat moves it). */
  fly(x: number, y: number, angle: number): void;
  /** The throw ended (hit something or the ground): break, explode, or settle. */
  shatter(x: number, y: number): void;
  /** Its own hurtbox, so a thrown drone never hits itself. */
  readonly self?: Damageable;
  /** Heavy things hit harder when thrown (a truck): the throw's damage is at least this. */
  readonly impactDamage?: number;
}

/** Anything that hurts the player on contact. */
export interface Hazard {
  readonly active: boolean;
  hitbox(out: Rect): boolean;
  readonly damage: number;
  /** Called after the player was actually damaged by this hazard. */
  onHitPlayer?(): void;
}

/** Fire of any kind (fireballs, bursts, rocket blasts): what sets stink clouds off, and light in the dark (Chapter 9). */
export function isFlame(kind: HitKind): boolean {
  return kind === 'fire' || kind === 'burst' || kind === 'rocket';
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function circleRect(cx: number, cy: number, r: number, b: Rect): boolean {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w));
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy <= r * r;
}

export function rectCenterX(r: Rect): number {
  return r.x + r.w / 2;
}

export function rectCenterY(r: Rect): number {
  return r.y + r.h / 2;
}
