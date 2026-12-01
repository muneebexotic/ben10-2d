import { describe, expect, it } from 'vitest';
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
