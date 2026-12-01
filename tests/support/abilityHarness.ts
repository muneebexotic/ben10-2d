import { getForm } from '../../src/aliens/registry';
import type { AbilityContext, CombatApi, FormAbilities, FormDefinition, FxApi, PlayerHandle, ShotSpec, WorldApi } from '../../src/aliens/types';
import type { Hit, Rect } from '../../src/entities/types';
import type { Controls } from '../../src/systems/InputMap';

/**
 * Drives one form's abilities without Phaser: a fake player (a body with
 * simple gravity over a flat floor), a combat stub that records every hit and
 * shot, effects that only count what was asked of them, and controls the
 * test sets frame by frame. Enough to catch a move that fires twice, never
 * stops, or leaves state behind when the form changes.
 */

export function blankControls(): Controls {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    jumpHeld: false,
    jumpByUp: false,
    attackPressed: false,
    attackHeld: false,
    specialPressed: false,
    specialHeld: false,
    specialReleased: false,
    dialPrev: false,
    dialNext: false,
    dialPick: null,
    transform: false,
    transformLeadMs: 0,
    pause: false,
    confirm: false,
    skip: false,
    anyPressed: false,
    spellPressed: false,
    spellPick: null,
  };
}

export class FakePlayer implements PlayerHandle {
  x = 100;
  y = 200;
  facing: 1 | -1 = 1;
  vx = 0;
  vy = 0;
  grounded = true;
  onWater = false;
  swimming = false;
  submerged = false;
  blockedLeft = false;
  blockedRight = false;
  hidden = false;
  animRate = 1;
  glowAmount = 0;
  invulnMs = 0;
  get centerY(): number {
    return this.y - 11;
  }
  setVelocity(vx: number, vy: number): void {
    this.vx = vx;
    this.vy = vy;
  }
  setVelocityX(vx: number): void {
    this.vx = vx;
  }
  setVelocityY(vy: number): void {
    this.vy = vy;
  }
  setFacing(dir: 1 | -1): void {
    this.facing = dir;
  }
  launch(vy: number): void {
    this.vy = vy;
    this.grounded = false;
  }
  squash(): void {}
  setInvulnerable(ms: number): void {
    this.invulnMs = Math.max(this.invulnMs, ms);
  }
  glow(_color: number, amount: number): void {
    this.glowAmount = amount;
  }
  afterimage(): void {}
  ride(x: number, feetY: number): void {
    this.x = x;
    this.y = feetY;
    this.vx = 0;
    this.vy = 0;
  }
  setHidden(hidden: boolean): void {
    this.hidden = hidden;
  }
  setAnimRate(scale: number): void {
    this.animRate = scale;
  }
}

export interface Recorded {
  melee: Hit[];
  blasts: Array<{ x: number; y: number; radius: number; hit: Hit }>;
  shots: ShotSpec[];
  hitStops: number[];
  pops: string[];
  notes: string[];
  sounds: number;
  /** Crystal platforms shattered on the spot, and ones let go (they flicker, then shatter). */
  platformsBroken: number[];
  platformsLetGo: number[];
}

export class AbilityRig {
  readonly player = new FakePlayer();
  controls = blankControls();
  now = 0;
  inputEnabled = true;
  /** What every melee and blast reports back (how many targets it hit). */
  meleeHits: (area: Rect, hit: Hit) => number = () => 0;
  /** What every blast reports back. */
  blastHits: (radius: number, hit: Hit) => number = () => 0;
  solid: (x: number, y: number) => boolean = () => false;
  readonly rec: Recorded = { melee: [], blasts: [], shots: [], hitStops: [], pops: [], notes: [], sounds: 0, platformsBroken: [], platformsLetGo: [] };
  readonly form: FormDefinition;
  abilities: FormAbilities;
  /** The combat the form talks to: a recorder by default, or a real `Combat` (`useCombat`). */
  combat!: CombatApi;
  /** Where the floor is (feet y): the fake body lands on it. */
  floorY = 200;
  gravity = 1100;
  readonly ctx: AbilityContext;

  constructor(formId: string) {
    this.form = getForm(formId);
    this.abilities = this.form.createAbilities();
    const rec = this.rec;
    const rig = this;
    this.combat = {
      melee: (area, hit) => {
        rec.melee.push({ ...hit });
        return rig.meleeHits(area, hit);
      },
      meleeOnce: (area, hit) => {
        rec.melee.push({ ...hit });
        return rig.meleeHits(area, hit);
      },
      forget: () => {},
      parry: () => 0,
      deflect: () => 0,
      shoot: (spec) => {
        rec.shots.push(spec);
      },
      aimAssist: (_x, _y, angle) => angle,
      blast: (x, y, radius, hit) => {
        rec.blasts.push({ x, y, radius, hit: { ...hit } });
        return rig.blastHits(radius, hit);
      },
      mark: () => 0,
      markedPoints: () => [],
      strikeMarked: (_key, hit) => rig.meleeHits({ x: 0, y: 0, w: 0, h: 0 }, hit),
      groundWave: () => {},
      lift: () => null,
      hurl: () => {},
      gas: () => {},
      hack: () => null,
      analyze: () => null,
      analyzeAround: (_x, _y, radius) => rig.blastHits(radius, { damage: 0, kind: 'melee', x: 0, y: 0, knockback: 0 }),
    };
    const noop = () => {};
    const fx: FxApi = {
      burst: noop,
      trail: noop,
      stream: noop,
      ring: noop,
      flash: noop,
      rays: noop,
      light: noop,
      frameLight: noop,
      shake: noop,
      hitStop: (ms) => rec.hitStops.push(ms),
      slowMo: noop,
      popText: (_x, _y, text) => rec.pops.push(text),
      speedLine: noop,
      beam: noop,
      rope: noop,
      crack: noop,
      spikes: noop,
      glitch: noop,
      comicFreeze: noop,
    };
    let platformId = 0;
    const world: WorldApi = {
      isSolid: (x, y) => rig.solid(x, y),
      groundBelow: () => rig.floorY,
      merge: () => null,
      growPlatform: () => ++platformId,
      breakPlatform: (id) => rec.platformsBroken.push(id),
      letGoPlatform: (id) => rec.platformsLetGo.push(id),
      grapple: () => null,
    };
    this.ctx = {
      get controls() {
        return rig.controls;
      },
      player: this.player,
      get combat() {
        return rig.combat;
      },
      fx,
      world,
      sfx: () => {
        rec.sounds++;
      },
      get now() {
        return rig.now;
      },
      get inputEnabled() {
        return rig.inputEnabled;
      },
      notify: (a) => rec.notes.push(a),
    };
    this.abilities.onEnter?.(this.ctx);
  }

  /** Talk to this combat instead of the recorder (a real `Combat` with stand-in projectiles). */
  useCombat(combat: CombatApi): void {
    this.combat = combat;
  }

  /** Sets this frame's held keys; presses are the keys that weren't held last frame. */
  hold(keys: Partial<Record<'left' | 'right' | 'up' | 'down' | 'jump' | 'attack' | 'special', boolean>>): void {
    const was = this.controls;
    const c = blankControls();
    c.left = !!keys.left;
    c.right = !!keys.right;
    c.up = !!keys.up;
    c.down = !!keys.down;
    c.jumpHeld = !!keys.jump;
    c.jumpPressed = !!keys.jump && !was.jumpHeld;
    c.attackHeld = !!keys.attack;
    c.attackPressed = !!keys.attack && !was.attackHeld;
    c.specialHeld = !!keys.special;
    c.specialPressed = !!keys.special && !was.specialHeld;
    c.specialReleased = was.specialHeld && !c.specialHeld;
    this.controls = c;
  }

  /** One frame: the abilities, then a crude body step (gravity unless the form holds it, a flat floor). */
  step(dtMs = 1000 / 60): void {
    this.now += dtMs;
    const wasGrounded = this.player.grounded;
    this.abilities.update(this.ctx, dtMs);
    const p = this.player;
    const g = this.abilities.gravityScale?.(this.ctx);
    if (!p.swimming) p.vy += this.gravity * (g ?? 1) * (dtMs / 1000);
    const maxFall = this.abilities.maxFallSpeed?.(this.ctx);
    if (maxFall != null && p.vy > maxFall) p.vy = maxFall;
    p.x += p.vx * (dtMs / 1000);
    p.y += p.vy * (dtMs / 1000);
    if (p.y >= this.floorY && !p.swimming) {
      p.y = this.floorY;
      if (p.vy > 0) p.vy = 0;
      p.grounded = true;
    } else p.grounded = false;
    if (p.grounded && !wasGrounded) this.abilities.onLand?.(this.ctx, 0.5);
    // Controls are read once a frame: presses don't repeat.
    this.controls.jumpPressed = false;
    this.controls.attackPressed = false;
    this.controls.specialPressed = false;
    this.controls.specialReleased = false;
  }

  run(ms: number, dtMs = 1000 / 60): void {
    for (let t = 0; t < ms; t += dtMs) this.step(dtMs);
  }

  /** The form leaves (a swap, a timeout, a death). */
  exit(): void {
    this.abilities.onExit?.(this.ctx);
  }

  count(action: string): number {
    return this.rec.notes.filter((n) => n === action).length;
  }
}
