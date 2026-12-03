import { describe, expect, it } from 'vitest';
import { ZENITH, ZENITH_FEEL, ZENITH_MOTOR } from '../src/config/aliens/zenith';
import { PHYSICS } from '../src/config/constants';
import { NIGHTFALL_BOSS as B } from '../src/config/nightfallBoss';
import { coreMultiplier, moveAt, stageFloor, stageFor, stageStartHp, type NightfallStage } from '../src/entities/bosses/nightfall/rules';

describe("NIGHTFALL's stages", () => {
  it('one bar, three stages: the siphon, the fall, ZENITH', () => {
    expect(stageFor(1)).toBe(0);
    expect(stageFor(0.61)).toBe(0);
    expect(stageFor(0.6)).toBe(1);
    expect(stageFor(0.26)).toBe(1);
    expect(stageFor(0.25)).toBe(2);
    expect(stageFor(0)).toBe(2);
  });

  it('a retry from a hidden checkpoint starts inside its stage', () => {
    for (const s of [0, 1, 2] as NightfallStage[]) expect(stageFor(stageStartHp(s) / B.maxHp)).toBe(s);
    expect(stageStartHp(0)).toBe(B.maxHp);
  });

  it('no stage is skipped: a stage can only be knocked down to where the next begins', () => {
    expect(stageFloor(0)).toBe(stageStartHp(1));
    expect(stageFloor(1)).toBe(stageStartHp(2));
    expect(stageFloor(2)).toBe(0);
    for (const s of [0, 1] as NightfallStage[]) expect(stageFor(stageFloor(s) / B.maxHp)).toBe(s + 1);
  });

  it('each stage cycles its own moves, any count', () => {
    expect(moveAt(0, 0)).toBe(B.siphon.moves[0]);
    expect(moveAt(1, B.fall.moves.length)).toBe(B.fall.moves[0]);
    expect(moveAt(2, -1)).toBe(B.zenith.moves[B.zenith.moves.length - 1]);
    expect(B.zenith.moves).toContain('siphon');
  });

  it("the siphon core is armoured until the lenses go: each one opens a shutter, three open it fully", () => {
    expect(coreMultiplier(0)).toBeCloseTo(B.armour);
    expect(coreMultiplier(1)).toBeGreaterThan(coreMultiplier(0));
    expect(coreMultiplier(2)).toBeGreaterThan(coreMultiplier(1));
    expect(coreMultiplier(3)).toBe(1);
    expect(coreMultiplier(9)).toBe(1);
    expect(coreMultiplier(-2)).toBeCloseTo(B.armour);
  });

  it('every move is telegraphed for at least most of a second, on every difficulty', () => {
    const tells = [B.siphon.clamp.tellMs, B.siphon.sweep.tellMs, B.fall.vent.tellMs, B.fall.swat.tellMs, B.zenith.cannon.tellMs, B.zenith.stomp.tellMs, B.zenith.siphon.tellMs];
    for (const t of tells) expect(t).toBeGreaterThanOrEqual(800);
  });
});

describe("the last stage fits ZENITH's size", () => {
  const Z = B.zenith;
  const apex = (ZENITH_MOTOR.jumpVelocity * ZENITH_MOTOR.jumpVelocity) / (2 * PHYSICS.gravity * ZENITH_FEEL.gravityScale);

  it('the cannon lane hits ZENITH standing, and a jump clears it', () => {
    const laneBottom = Z.cannon.y - Z.cannon.height / 2;
    const laneTop = Z.cannon.y + Z.cannon.height / 2;
    expect(laneBottom).toBeLessThan(ZENITH.body.height);
    expect(apex).toBeGreaterThan(laneTop);
  });

  it('the open chest is in reach of a standing NOVA and a standing SUNFIST', () => {
    const chestBottom = Z.chest.y - Z.chest.h / 2;
    expect(ZENITH.nova.atY + ZENITH.nova.height / 2).toBeGreaterThan(chestBottom);
    expect(ZENITH.sunfist.atY + ZENITH.sunfist.height / 2).toBeGreaterThan(chestBottom);
  });

  it("the siphon's grab point sits inside a punch, and tearing free fits in the grab with J held", () => {
    expect(Z.siphon.grab.ahead).toBeLessThan(ZENITH.sunfist.reach);
    expect(Math.abs(Z.siphon.grab.atY - ZENITH.sunfist.atY)).toBeLessThan(ZENITH.sunfist.height / 2);
    // Held J punches every interval (the haymaker waits half again): the mashes must fit well inside the hold.
    const perCombo = ZENITH.sunfist.intervalMs * 3.5;
    const needMs = (Z.siphon.mashes / 3) * perCombo;
    expect(needMs).toBeLessThan(Z.siphon.holdMs * 0.85);
  });
});
