import { describe, expect, it } from 'vitest';
import { allAliens, getForm } from '../src/aliens/registry';
import { nextRepeat, repeatReady, repeatStep, REFERENCE_FRAME_MS } from '../src/systems/Pacing';
import { Combat } from '../src/scenes/level/Combat';
import type { Projectiles } from '../src/entities/Projectiles';
import type { Hit, HitKind, HitResult, Rect } from '../src/entities/types';
import { ShadeBrain } from '../src/entities/enemies/vesper/brains';
import type { Drone } from '../src/entities/enemies/Drone';
import type Phaser from 'phaser';
import { fallCap, fallCapBefore, installReferenceIntegration } from '../src/systems/ReferenceIntegration';
import { ALIEN_DEMOS, type DemoKey, type MoveDemo } from '../src/config/alienFiles';
import { TRAINING_ARENA } from '../src/levels/training';
import { GAME_OVER_TIPS } from '../src/ui/gameOverTips';
import { BAT } from '../src/config/mutants';
import { TRAINING_ENEMIES } from '../src/systems/TrainingState';
import { Omnitrix } from '../src/systems/Omnitrix';
import { plainJumpRise } from './support/jumpSim';
import { AbilityRig } from './support/abilityHarness';

/**
 * The alien pass (BUGS.md, "Alien pass"): each bug found in the forms' moves
 * gets a test here that failed before its fix.
 */

describe('charged and held moves', () => {
  it("Heatblast's charge fizzles when a hit or a cutscene takes the controls (it used to fire the Fire Burst by itself)", () => {
    const rig = new AbilityRig('heatblast');
    rig.run(200);
    for (let i = 0; i < 60; i++) {
      rig.hold({ special: true });
      rig.step();
    }
    expect(rig.player.glowAmount).toBeGreaterThan(0);
    rig.inputEnabled = false;
    rig.hold({});
    rig.run(400);
    expect(rig.rec.blasts).toHaveLength(0);
    expect(rig.player.glowAmount).toBe(0);
    expect(rig.abilities.animOverride?.()).not.toBe('charge');
    // Back in control, a fresh press charges and releases as usual.
    rig.inputEnabled = true;
    for (let i = 0; i < 60; i++) {
      rig.hold({ special: true });
      rig.step();
    }
    rig.hold({});
    rig.step();
    expect(rig.rec.blasts).toHaveLength(1);
  });
});

describe('held repeats keep the 60 Hz beat', () => {
  /** Hits and shots from holding J for four seconds at `hz`. */
  const heldAttacks = (id: string, hz: number): number => {
    const rig = new AbilityRig(id);
    rig.meleeHits = () => 1;
    rig.run(500, 1000 / hz);
    const before = rig.rec.melee.length + rig.rec.shots.length;
    for (let t = 0; t < 4000; t += 1000 / hz) {
      rig.hold({ attack: true });
      rig.step(1000 / hz);
    }
    return rig.rec.melee.length + rig.rec.shots.length - before;
  };

  it('every form repeats its held attack as often at 30, 90, 120 and 144 Hz as at 60 Hz (XLR8 was 8% faster at 120 Hz, 14% slower at 30 fps)', () => {
    for (const id of allAliens().map((a) => a.id)) {
      const at60 = heldAttacks(id, 60);
      for (const hz of [30, 90, 120, 144]) expect(Math.abs(heldAttacks(id, hz) - at60), `${id} at ${hz} Hz`).toBeLessThanOrEqual(1);
    }
  });

  it('at 60 Hz a repeat still comes on the first frame past its interval', () => {
    expect(repeatStep(70)).toBeCloseTo(5 * REFERENCE_FRAME_MS);
    expect(repeatStep(150)).toBeCloseTo(9 * REFERENCE_FRAME_MS);
    expect(repeatStep(165)).toBeCloseTo(10 * REFERENCE_FRAME_MS);
  });

  it('held on, the next one is counted from when this one was due; a fresh press starts a new beat', () => {
    // Due at 100, fired on a late 30 fps frame at 120: the beat holds.
    expect(nextRepeat(100, 120, 70, 33.3)).toBeCloseTo(100 + repeatStep(70));
    // Pressed again long after: from now.
    expect(nextRepeat(100, 900, 70, 16.7)).toBeCloseTo(900 + repeatStep(70));
    // A frame's wobble either side of due still counts as due.
    expect(repeatReady(98.5, 100)).toBe(true);
    expect(repeatReady(95, 100)).toBe(false);
  });
});

describe('blocked hits', () => {
  /** A real Combat with no projectiles in flight, and one target that only fire hurts (a barricade). */
  const barricadeCombat = () => {
    const projectiles = { onBurst: null, forEachActive: () => {}, kill: () => {}, reflect: () => {}, redirect: () => {}, spawn: () => {}, burst: () => {} };
    const combat = new Combat(projectiles as unknown as Projectiles, { onTargetHit: () => {}, onPlayerHurt: () => {}, onParry: () => {} }, { isSolid: () => false });
    const target = {
      alive: true,
      countsAsEnemy: false,
      thunks: 0,
      hurtbox(out: Rect) {
        out.x = 104;
        out.y = 170;
        out.w = 30;
        out.h = 30;
        return true;
      },
      accepts: (kind: HitKind) => kind === 'fire',
      takeHit(hit: Hit): HitResult {
        if (hit.kind !== 'fire') {
          this.thunks++;
          return 'blocked';
        }
        return 'hit';
      },
    };
    combat.addTarget(target);
    return { combat, target };
  };

  for (const hz of [60, 120]) {
    it(`Ben's punch on a barricade thunks once a punch at ${hz} Hz (BUGS.md T12: every frame of the punch)`, () => {
      const rig = new AbilityRig('ben');
      const { combat, target } = barricadeCombat();
      rig.useCombat(combat);
      rig.run(200, 1000 / hz);
      rig.hold({ attack: true });
      rig.step(1000 / hz);
      rig.hold({});
      rig.run(400, 1000 / hz);
      expect(target.thunks).toBe(1);
    });
  }

  it("a hit-stop in the middle of Ben's punch doesn't replay the blocked thunk", () => {
    const rig = new AbilityRig('ben');
    const { combat, target } = barricadeCombat();
    rig.useCombat(combat);
    rig.run(200);
    rig.hold({ attack: true });
    rig.step();
    rig.hold({});
    rig.step();
    rig.step();
    for (let i = 0; i < 30; i++) rig.step(0);
    rig.run(300);
    expect(target.thunks).toBe(1);
  });

  it("a punch that lands still lands once, on the first frame it reaches (a normal punch is unchanged)", () => {
    const rig = new AbilityRig('ben');
    let hits = 0;
    rig.meleeHits = () => ++hits && 1;
    rig.run(200);
    rig.hold({ attack: true });
    rig.step();
    rig.hold({});
    rig.run(400);
    expect(hits).toBe(1);
  });
});

describe('Stinkfly in the water', () => {
  it('flying into the water ends the flight: no wings, buzzing or stamina spent while he swims', () => {
    const rig = new AbilityRig('stinkfly');
    rig.run(200);
    // Jump, then jump again in the air: flight.
    rig.hold({ jump: true });
    rig.player.launch(-300);
    rig.step();
    expect(rig.abilities.tryAirJump?.(rig.ctx)).toBe(true);
    rig.run(100);
    expect(rig.abilities.animOverride?.()).toBe('fly');
    // Into a tank: he swims now.
    rig.player.swimming = true;
    rig.player.submerged = true;
    const sounds = rig.rec.sounds;
    const stamina = rig.abilities.meter?.()?.value ?? 0;
    for (let i = 0; i < 120; i++) {
      rig.hold({ jump: i % 20 < 10 });
      rig.step();
    }
    expect(rig.abilities.gravityScale?.(rig.ctx) ?? null).toBeNull();
    expect(rig.abilities.animOverride?.() ?? null).toBeNull();
    expect(rig.rec.sounds).toBe(sounds);
    expect(rig.abilities.meter?.()?.value ?? 0).toBeGreaterThanOrEqual(stamina);
    expect(rig.rec.pops).not.toContain('TIRED!');
  });
});

describe("Chapter 9's light", () => {
  it("Heatblast's fire lights what it hits: a shade outside his glow takes a Fire Burst, a rocket blast or a lit stink cloud", () => {
    const shade = new ShadeBrain();
    const dark = { memo: { lit: 0 } } as unknown as Drone;
    const hit = (kind: HitKind): Hit => ({ damage: 4, kind, x: 0, y: 0, knockback: 0 });
    for (const kind of ['fire', 'burst', 'rocket'] as const) expect(shade.immuneTo(dark, hit(kind)), kind).toBeNull();
    // Anything else still needs light.
    for (const kind of ['melee', 'smash', 'slime', 'tech'] as const) expect(shade.immuneTo(dark, hit(kind)), kind).toBe('IN THE DARK!');
  });
});

describe("Diamondhead's platforms", () => {
  it('changing form (a timeout over a pit) lets his platforms go with their warning flicker instead of breaking them under him', () => {
    const rig = new AbilityRig('diamondhead');
    rig.run(200);
    rig.hold({ up: true, special: true });
    rig.step();
    rig.hold({});
    rig.run(500);
    rig.hold({ up: true, special: true });
    rig.step();
    rig.hold({});
    rig.step();
    expect(rig.count('platform')).toBe(2);
    rig.exit();
    expect(rig.rec.platformsBroken).toEqual([]);
    expect(rig.rec.platformsLetGo).toHaveLength(2);
  });
});

describe('swap-in moves', () => {
  it('every form that arrives with a hit reports it, so the HUD says SWAP STRIKE! (Ricochet and Bramble never did)', () => {
    for (const a of allAliens()) {
      const rig = new AbilityRig(a.id);
      rig.blastHits = () => 2;
      rig.meleeHits = () => 2;
      rig.run(100);
      rig.abilities.onSwapIn?.(rig.ctx);
      rig.run(600);
      // Stinkfly's arrival is a spray of shots (they land later, on their own); everyone else knows at once.
      if (a.id === 'stinkfly') expect(rig.count('swap'), a.id).toBe(1);
      else expect(rig.count('swapStrike'), a.id).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('glides and slow falls', () => {
  /**
   * A body sinking at a form's slow fall (Ghostfreak, Heatblast's glide, Stinkfly gliding): the Player's cap before
   * the step, then Arcade's step (gravity, then the move) through the 60 Hz path correction. Returns its speed (px/s).
   */
  const sinkSpeed = (hz: number, maxFall: number, gravity: number): number => {
    const dt = 1 / hz;
    const body = { velocity: { x: 0, y: 0 }, position: { x: 0, y: 0 }, directControl: false } as unknown as Phaser.Physics.Arcade.Body & { fallCap?: number };
    const world = {
      updateMotion: (b: typeof body, delta: number) => {
        b.velocity.y += gravity * delta;
      },
    } as unknown as Phaser.Physics.Arcade.World;
    installReferenceIntegration(world);
    let y0 = 0;
    for (let i = 0; i < hz * 3; i++) {
      if (i === hz * 2) y0 = body.position.y;
      body.velocity.y = Math.min(body.velocity.y, fallCapBefore(maxFall, gravity, dt * 1000));
      body.fallCap = fallCap(maxFall, gravity);
      world.updateMotion(body, dt);
      body.position.y += body.velocity.y * dt;
    }
    return body.position.y - y0;
  };

  for (const [name, maxFall, gravity] of [['Ghostfreak', 115, 1150 * 0.75 * 1.5], ['Stinkfly gliding', 105, 1150 * 1.5], ['Heatblast gliding', 140, 1150 * 1.5]] as const) {
    it(`${name} sinks as fast at 30, 90, 120 and 144 Hz as at 60 Hz (a slow frame sank him faster, a fast screen slower)`, () => {
      const at60 = sinkSpeed(60, maxFall, gravity);
      // At 60 Hz it is what it always was: the cap plus one frame of gravity.
      expect(at60).toBeCloseTo(maxFall + gravity / 60, 0);
      for (const hz of [30, 90, 120, 144]) expect(sinkSpeed(hz, maxFall, gravity), `${hz} Hz`).toBeCloseTo(at60, 0);
    });
  }
});

describe('ALIEN FILES demos show their move', () => {
  /** How many separate presses of `key` a demo makes (held across steps, it's one press). */
  const presses = (demo: MoveDemo, key: DemoKey): number => {
    let n = 0;
    let was = false;
    for (const st of demo.steps) {
      const on = st.keys.includes(key);
      if (on && !was) n++;
      was = on;
    }
    return n;
  };

  it('a move done "{JUMP} IN THE AIR" gets a second jump press in the air (Bramble\'s swing held one jump through both steps and never caught the ring)', () => {
    for (const a of allAliens()) {
      a.moves.forEach((line, i) => {
        if (!/\{JUMP\} IN THE AIR/.test(line)) return;
        // A jump, then the press in the air; a swing also lets go with a third.
        expect(presses(ALIEN_DEMOS[a.id][i], 'jump'), `${a.id}: ${line}`).toBeGreaterThanOrEqual(/SWING/.test(line) ? 3 : 2);
      });
    }
  });

  it("Ripjaws' water demos start in the pool, not on the ledge over it (RIP DASH started dry and showed a tail whip)", () => {
    const pool = TRAINING_ARENA.water[0];
    for (const i of [2, 3]) {
      const x = ALIEN_DEMOS.ripjaws[i].x;
      expect(x >= pool.x && x < pool.x + pool.w, `move ${i} at ${x}`).toBe(true);
      for (const p of TRAINING_ARENA.platforms) expect(x >= p.x && x < p.x + p.w, `move ${i} at ${x} is on the platform at ${p.x}`).toBe(false);
    }
  });
});

describe("the game's promises about the forms", () => {
  it('the Game Over tip says how many globs of slime ground a mutant bat (it said one; it takes two)', () => {
    const words = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR'];
    const tip = GAME_OVER_TIPS.find((t) => /MUTANT BAT/.test(t.text) && /SLIME/.test(t.text));
    expect(tip).toBeDefined();
    expect(tip!.text).toContain(`${words[BAT.slimeGroundsAt]} QUICK GLOBS`);
    // Training's line for the bat says the same.
    expect(TRAINING_ENEMIES.find((e) => e.kind === 'bat')!.hint).toContain(`${words[BAT.slimeGroundsAt]} GLOBS`);
  });
});

describe('Grey Matter in a vent (no room to change back)', () => {
  const watch = (cramped: { on: boolean }) =>
    new Omnitrix({ transformDurationMs: 10_000, cooldownMs: 5_000, warningMs: 5_000, wrongTransformChance: 0, swapEnabled: true, swapCostMs: 3_000, cramped: () => cramped.on }, ['greymatter', 'fourarms']);

  it('a timeout in a vent waits, says so once, and changes him back as soon as he is out', () => {
    const room = { on: false };
    const o = watch(room);
    o.select('greymatter');
    o.transform();
    room.on = true;
    const events = [...o.update(10_000), ...o.update(500), ...o.update(500)];
    expect(events.filter((e) => e.type === 'cramped')).toHaveLength(1);
    expect(o.state).toBe('active');
    room.on = false;
    expect(o.update(16).some((e) => e.type === 'reverted')).toBe(true);
  });

  it('a shield broken in a vent changes him back as soon as he is out (it was forgotten: he carried on with no shield)', () => {
    const room = { on: false };
    const o = watch(room);
    o.select('greymatter');
    o.transform();
    room.on = true;
    expect(o.revert('damage')).toEqual([]);
    expect(o.update(500)).toEqual([]);
    room.on = false;
    const out = o.update(16);
    expect(out.find((e) => e.type === 'reverted')).toEqual({ type: 'reverted', alienId: 'greymatter', reason: 'damage' });
    expect(o.state).toBe('cooldown');
  });

  it('a waiting revert is dropped when something else changes him first (a swap out of the vent, a story revert)', () => {
    const room = { on: true };
    const o = watch(room);
    o.select('greymatter');
    o.transform();
    o.revert('damage');
    room.on = false;
    o.select('fourarms');
    o.forceInto('fourarms');
    expect(o.update(16).some((e) => e.type === 'reverted')).toBe(false);
    expect(o.activeAlienId).toBe('fourarms');
  });
});

describe('Capabilities match the forms', () => {
  // Forms whose reach comes from their plain jump (the others' comes from a move: Heatblast's rocket, Stinkfly's
  // wings, Diamondhead's platforms, Wildmutt's high pounce, XLR8's up-dash, Ricochet's bounces).
  const PLAIN = ['ben', 'fourarms', 'upgrade', 'ghostfreak', 'greymatter', 'ripjaws', 'bramble'];

  it("each form's plain jump clears the solid ledge its Capabilities promise (Four Arms and Bramble fell 2-4 px short of 4 rows, Ripjaws 3 px short of 3)", () => {
    for (const id of PLAIN) {
      const form = getForm(id);
      // A solid ledge needs the feet over its top (a one-way platform is more forgiving: Arcade settles a body that
      // overlaps its top); 3.95 rows is the least the game was seen to manage, so 0.02 to spare.
      expect(plainJumpRise(form), `${id}: jumpUp ${form.reach.jumpUp}`).toBeGreaterThanOrEqual(form.reach.jumpUp + 0.02);
    }
  });
});
