import { describe, expect, it } from 'vitest';
import { allAliens } from '../src/aliens/registry';
import { nextRepeat, repeatReady, repeatStep, REFERENCE_FRAME_MS } from '../src/systems/Pacing';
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
