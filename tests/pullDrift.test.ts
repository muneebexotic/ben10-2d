import { describe, expect, it } from 'vitest';
import { getForm } from '../src/aliens/registry';
import { HUMAN_FORM } from '../src/aliens/human';
import { NIGHTFALL_BOSS } from '../src/config/nightfallBoss';
import { LONGWATCH } from '../src/config/longwatch';
import { createMotorState, stepMotor, type MotorStats } from '../src/systems/PlatformerMotor';

/**
 * A drag on Ben (NIGHTFALL's siphon tether, LONGWATCH's turning ring). His motor keeps his speed between frames and
 * eases it toward the stick, so the old drag, a kick added to his speed every frame, built up inside the motor: the
 * tether ran away even at 60 Hz and dragged twice as hard at 120 Hz. The drag is now a carry (`Player.carry`): his
 * feet do what they would, and the drag moves him on top at its own speed.
 */
type Drag = 'kick' | 'carry';

/** How far Ben moves in `seconds` at `hz`, stick held at `moveX`, under a drag of `speed` px/s. */
function travel(motor: MotorStats, speed: number, hz: number, moveX: -1 | 0 | 1, drag: Drag, seconds = 1): number {
  const dtMs = 1000 / hz;
  const st = createMotorState();
  let vx = 0;
  let x = 0;
  for (let i = 0; i < Math.round(seconds * hz); i++) {
    const r = stepMotor(st, { moveX, jumpPressed: false, jumpHeld: false }, motor, { vx, vy: 0, grounded: true }, dtMs);
    vx = drag === 'kick' ? r.vx + speed * 0.5 : r.vx;
    x += (vx * dtMs) / 1000 + (drag === 'carry' ? (speed * dtMs) / 1000 : 0);
  }
  return x;
}

describe('a drag on Ben is the same at any refresh rate', () => {
  const zenith = getForm('zenith').motor;
  const pull = NIGHTFALL_BOSS.zenith.siphon.pull;

  it('the old kick to his speed was not (the tether ran away, faster at 120 Hz)', () => {
    const at60 = travel(zenith, pull, 60, 0, 'kick');
    expect(at60).toBeGreaterThan(pull * 2);
    expect(travel(zenith, pull, 120, 0, 'kick')).toBeGreaterThan(at60 * 1.5);
  });

  it("NIGHTFALL's tether drags ZENITH at its own speed, standing or walking either way", () => {
    for (const moveX of [0, -1, 1] as const) {
      const at60 = travel(zenith, pull, 60, moveX, 'carry');
      for (const hz of [30, 90, 120, 144]) expect(Math.abs(travel(zenith, pull, hz, moveX, 'carry') - at60), `${hz} Hz, stick ${moveX}`).toBeLessThan(2);
    }
    // Standing, he's dragged at the tether's speed; walking away he still gets away, slowly.
    expect(travel(zenith, pull, 60, 0, 'carry')).toBeCloseTo(pull, 0);
    expect(travel(zenith, pull, 60, -1, 'carry')).toBeLessThan(0);
  });

  it("LONGWATCH's ring carries human Ben at its own speed on top of his feet, at any rate", () => {
    const human = HUMAN_FORM.motor;
    const drift = LONGWATCH.turning.drift;
    // The old kick: twice as far standing at 144 Hz as at 60 Hz.
    expect(travel(human, drift, 144, 0, 'kick')).toBeGreaterThan(travel(human, drift, 60, 0, 'kick') * 2);
    for (const moveX of [0, -1, 1] as const) {
      const at60 = travel(human, drift, 60, moveX, 'carry');
      for (const hz of [30, 90, 120, 144]) expect(Math.abs(travel(human, drift, hz, moveX, 'carry') - at60), `${hz} Hz, stick ${moveX}`).toBeLessThan(2);
    }
    expect(travel(human, drift, 60, 0, 'carry')).toBeCloseTo(drift, 0);
    // Against it he still walks (slower); with it, faster.
    expect(travel(human, drift, 60, -1, 'carry')).toBeLessThan(-40);
    expect(travel(human, drift, 60, 1, 'carry')).toBeGreaterThan(human.runSpeed);
  });
});
