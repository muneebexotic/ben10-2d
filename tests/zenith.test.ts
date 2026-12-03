import { describe, expect, it } from 'vitest';
import { aliensUnlockedBy, allAliens, getAlien, getForm, hasAlien, storyForms } from '../src/aliens/registry';
import { ZENITH_FORM } from '../src/aliens/zenith';
import { ZENITH } from '../src/config/aliens/zenith';
import { formatControls } from '../src/systems/controlLabels';
import { ghostForms } from '../src/systems/Ghost';
import { AbilityRig } from './support/abilityHarness';

describe('ZENITH, the story form Chapter 12 lends', () => {
  it('is a form the game knows but never on the dial, never unlocked by a chapter, never saved', () => {
    expect(storyForms()).toContain(ZENITH_FORM);
    expect(allAliens()).not.toContain(ZENITH_FORM);
    expect(hasAlien('zenith')).toBe(true);
    expect(getAlien('zenith')).toBe(ZENITH_FORM);
    expect(getForm('zenith')).toBe(ZENITH_FORM);
    expect(ZENITH_FORM.unlockChapter).toBe(0);
    for (let ch = 0; ch <= 12; ch++) expect(aliensUnlockedBy(ch)).not.toContain('zenith');
  });

  it('a ghost can wear it: it comes after the dial, so older ghosts keep their indices', () => {
    const forms = ghostForms();
    expect(forms.slice(0, allAliens().length + 1)).toEqual(['ben', ...allAliens().map((a) => a.id)]);
    expect(forms[forms.length - 1]).toBe('zenith');
  });

  it('is complete data with its own colour, name slam, textures and anims', () => {
    const z = ZENITH_FORM;
    expect(z.kind).toBe('alien');
    expect(z.maxFormHealth).toBeGreaterThan(0);
    expect(z.quips.transform).toEqual(['ZENITH!']);
    expect(z.tips.intro).toBeDefined();
    expect(z.audio.music).not.toBeNull();
    for (const a of allAliens()) {
      expect(a.theme.color, a.id).not.toBe(z.theme.color);
      expect(a.theme.slam, a.id).not.toBe(z.theme.slam);
    }
    const keys = z.art.assets.map((a) => a.key);
    for (const key of [z.texture, z.hudIcon, z.touchIcons.attack, z.touchIcons.special]) expect(keys).toContain(key);
    const anims = z.art.anims.map((a) => a.key);
    for (const name of ['idle', 'run', 'jump', 'fall', 'hurt', 'fistA', 'fistB', 'fistC', 'throw', 'charge', 'nova']) expect(anims).toContain(`zenith-${name}`);
  });

  it('its tip fits a phone and its moves fit the pause column, with known tokens', () => {
    expect(formatControls(ZENITH_FORM.tips.intro!.text, 'touch').length).toBeLessThanOrEqual(58);
    for (const move of ZENITH_FORM.moves) {
      expect(formatControls(move, 'touch').length, move).toBeLessThanOrEqual(50);
      expect(formatControls(move, 'keyboard'), move).not.toMatch(/[{}]/);
    }
  });

  it('SUNFIST: held J runs jab, cross, haymaker, and the haymaker hits hardest and shoves', () => {
    const rig = new AbilityRig('zenith');
    rig.meleeHits = () => 1;
    rig.run(100);
    for (let t = 0; t < 900; t += 1000 / 60) {
      rig.hold({ attack: true });
      rig.step();
    }
    const dmg = rig.rec.melee.map((m) => m.damage);
    expect(dmg.slice(0, 3)).toEqual([...ZENITH.sunfist.damage]);
    expect(rig.rec.melee[2].heavy).toBe(true);
    expect(rig.rec.melee[2].knockback).toBeGreaterThan(rig.rec.melee[0].knockback);
  });

  it('SUNFIST repeats as often at 30, 120 and 144 Hz as at 60 Hz', () => {
    const punches = (hz: number) => {
      const rig = new AbilityRig('zenith');
      rig.run(100, 1000 / hz);
      for (let t = 0; t < 4000; t += 1000 / hz) {
        rig.hold({ attack: true });
        rig.step(1000 / hz);
      }
      return rig.rec.melee.length;
    };
    const at60 = punches(60);
    for (const hz of [30, 120, 144]) expect(Math.abs(punches(hz) - at60), `${hz} Hz`).toBeLessThanOrEqual(1);
  });

  it('K tapped throws the ring (it pierces and turns back); K held fires NOVA, harder the longer it charged', () => {
    const tap = new AbilityRig('zenith');
    tap.run(100);
    tap.hold({ special: true });
    tap.step();
    tap.hold({});
    tap.step();
    expect(tap.rec.shots).toHaveLength(1);
    expect(tap.rec.shots[0].kind).toBe('orbit');
    expect(tap.rec.shots[0].pierce).toBe(true);
    expect(tap.rec.shots[0].returnMs).toBe(ZENITH.orbit.outMs);
    expect(tap.count('orbit')).toBe(1);

    const novaDamage = (holdMs: number) => {
      const rig = new AbilityRig('zenith');
      rig.run(100);
      for (let t = 0; t < holdMs; t += 1000 / 60) {
        rig.hold({ special: true });
        rig.step();
      }
      rig.hold({});
      rig.step();
      expect(rig.rec.shots).toHaveLength(0);
      expect(rig.count('nova')).toBe(1);
      return rig.rec.melee[rig.rec.melee.length - 1].damage;
    };
    const short = novaDamage(ZENITH.nova.minMs + 50);
    const full = novaDamage(ZENITH.nova.chargeMs + 200);
    expect(full).toBeCloseTo(ZENITH.nova.damage);
    expect(short).toBeLessThan(full);
    expect(short).toBeGreaterThanOrEqual(ZENITH.nova.minDamage);
  });

  it('charging slows it down and shows the charge pose; it arrives with a strike when swapped in', () => {
    const rig = new AbilityRig('zenith');
    rig.run(100);
    for (let t = 0; t < ZENITH.nova.minMs + 100; t += 1000 / 60) {
      rig.hold({ special: true });
      rig.step();
    }
    expect(rig.abilities.speedMultiplier?.()).toBe(ZENITH.nova.chargeSpeed);
    expect(rig.abilities.animOverride?.()).toBe('charge');

    const swap = new AbilityRig('zenith');
    swap.blastHits = () => 2;
    swap.run(100);
    swap.abilities.onSwapIn?.(swap.ctx);
    expect(swap.count('swapStrike')).toBe(1);
  });
});
