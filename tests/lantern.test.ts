import { describe, expect, it } from 'vitest';
import { rollForm, rollSpin } from '../src/scenes/level/lantern/heart/roll';
import { formatCountdown, stretchAt } from '../src/scenes/level/lantern/countdown';
import { CH11_STORY } from '../src/config/lantern';

describe("Chapter 11's watch", () => {
  it('rolls a different form every pulse, from the forms Ben can be', () => {
    const forms = ['heatblast', 'fourarms', 'xlr8', 'bramble'];
    let current: string | null = 'heatblast';
    let seed = 1;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const next = rollForm(forms, current, rng);
      expect(next).not.toBe(current);
      expect(forms).toContain(next);
      seen.add(next!);
      current = next;
    }
    expect(seen.size).toBe(forms.length);
    expect(rollForm(['xlr8'], 'xlr8', rng)).toBe('xlr8');
    expect(rollForm([], null, rng)).toBeNull();
  });

  it('the dial hologram ticks through the forms and lands on the pick', () => {
    const forms = ['a', 'b', 'c', 'd', 'e'];
    for (const pick of forms) {
      const spin = rollSpin(forms, pick, 12);
      expect(spin).toHaveLength(13);
      expect(spin.at(-1)).toBe(pick);
      for (let i = 1; i < spin.length; i++) expect(forms.indexOf(spin[i])).toBe((forms.indexOf(spin[i - 1]) + 1) % forms.length);
    }
  });

  it('reads the countdown as hours, minutes and seconds, and never lets it reach zero in play', () => {
    expect(formatCountdown(31 * 3600)).toBe('31:00:00');
    expect(formatCountdown(9 * 60 + 59)).toBe('00:09:59');
    expect(CH11_STORY.countdownFloor).toBeGreaterThan(0);
    expect(stretchAt(CH11_STORY.pulseEvery, 0).ms).toBeGreaterThan(stretchAt(CH11_STORY.pulseEvery, 260).ms);
  });
});
