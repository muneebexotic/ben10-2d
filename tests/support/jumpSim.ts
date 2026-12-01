import type { FormDefinition } from '../../src/aliens/types';
import { PHYSICS } from '../../src/config/constants';
import { PLAYER } from '../../src/config/player';
import { createMotorState, gravityScale, stepMotor } from '../../src/systems/PlatformerMotor';

const TUNING = { fallMultiplier: PLAYER.fallGravityMultiplier, apexMultiplier: PLAYER.apexGravityMultiplier, apexThreshold: PLAYER.apexThreshold };

/**
 * How high (tiles) a form's feet rise on a plain jump, Jump held, at 60 Hz: the motor, the jump's gravity curve
 * and the form's own gravity, stepped the way Arcade steps it (velocity, then position). Matches the game to a
 * few hundredths of a tile (measured in Training).
 */
export function plainJumpRise(form: FormDefinition): number {
  const st = createMotorState();
  const dt = 1 / 60;
  let vy = 0;
  let y = 0;
  let grounded = true;
  let best = 0;
  for (let i = 0; i < 240; i++) {
    const r = stepMotor(st, { moveX: 0, jumpPressed: i === 1, jumpHeld: true }, form.motor, { vx: 0, vy, grounded }, 1000 / 60);
    vy = Math.min(PLAYER.maxFallSpeed + 200, r.vy + PHYSICS.gravity * gravityScale(r.vy, true, TUNING) * form.feel.gravityScale * dt);
    y += vy * dt;
    grounded = i > 2 && y >= 0;
    if (grounded) {
      y = 0;
      vy = 0;
    }
    best = Math.max(best, -y);
  }
  return best / 16;
}
