import { describe, expect, it } from 'vitest';

const SOURCES = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('source rules', () => {
  it('reads the sources', () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThan(100);
  });

  it('frame names are compared as strings on both sides', () => {
    // Generated sheets name their frames with numbers, so `frame.name !== '8'`
    // is always true. That broke an arcade cabinet's fire-once check and made
    // the Act 1 ending's clunk play every frame. Compare `String(x.frame.name)`.
    const bad: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) {
      text.split('\n').forEach((line, i) => {
        if (/\.frame\.name\s*[!=]==?/.test(line)) bad.push(`${file}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it('keys that pick, skip or go back ignore a held key\'s repeats', () => {
    // Browsers repeat a held key's keydown and Phaser passes the repeats to `keydown-X` listeners. A jump or
    // hold-to-fire attack held as Ben went down picked Game Over's RETRY unseen; a held Esc backed out of
    // Settings and then the pause menu; a held J spun the Spell Engine's pipes and closed a card reveal unread.
    // A file that binds Enter, Space, J, X, Esc, P or Backspace (or any key) must check `.repeat`.
    const PICK = /keydown-(ENTER|SPACE|J|X|ESC|P|BACKSPACE)\b|keydown-\$\{|on\(\s*'keydown'\s*,/;
    const PICK_KEYS = /'(ENTER|SPACE|J|X|ESC|P|BACKSPACE)'/;
    // Unlocking audio on any key is fine to repeat.
    const ALLOWED = ['/systems/Settings.ts'];
    const bad: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) {
      if (ALLOWED.some((a) => file.endsWith(a)) || text.includes('.repeat')) continue;
      text.split('\n').forEach((line, i) => {
        if (!PICK.test(line)) return;
        // A template binding (`keydown-${key}`) only counts when its key list has a pick key.
        if (line.includes('keydown-${') && !PICK_KEYS.test(line)) return;
        bad.push(`${file}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it("set pieces and bosses drag Ben with `carry`, never a kick added to his speed every frame", () => {
    // Ben's motor keeps his speed from frame to frame and eases it toward the stick, so a kick added every frame
    // builds up: NIGHTFALL's siphon tether ran away at 60 Hz and dragged twice as hard at 120 Hz, and LONGWATCH's
    // turning ring did the same past 60 Hz. `player.carry(px)` moves him without touching his speed. A push that
    // scales with the frame's length (`dt`) is an acceleration, the same at any rate (Chapter 8's spinning drum).
    const KICK = /setVelocityX\(\s*\w+\.vx\s*[+-](?!.*\bdt)/;
    const bad: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) {
      if (!/\/src\/(scenes\/level|entities\/bosses)\//.test(file)) continue;
      text.split('\n').forEach((line, i) => {
        if (KICK.test(line)) bad.push(`${file}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it('enemies buzz and shake with `buzz` (a function of time), never a random kick to their speed every frame', () => {
    // Chapter 3's hornets and the Armored Drone's rev-up did: how much they shook or drifted hung on the frame's
    // length. A random kick behind `chance(...)` is a rare jolt, paced the same at any refresh rate (the eel's).
    const KICK = /\b(vx|vy|kx|ky)\s*\+=\s*\(\s*(Math\.random|rng)\(\)/;
    const bad: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) {
      if (!/\/src\/entities\//.test(file)) continue;
      text.split('\n').forEach((line, i) => {
        if (KICK.test(line) && !/\bchance\(/.test(line)) bad.push(`${file}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it("the rides hurt Ben with `rideHit`: a plain hit is swallowed while they hold the controls (BUGS.md N1)", () => {
    const RIDES = ['story/bounty/MineDive.ts', 'lantern/crossing/Crossing.ts', 'nightfall/run/RunRide.ts'];
    for (const ride of RIDES) {
      const entry = Object.entries(SOURCES).find(([file]) => file.endsWith(`/src/scenes/level/${ride}`));
      expect(entry, ride).toBeDefined();
      const text = entry![1];
      expect(text, ride).toMatch(/\.rideHit\(/);
      expect(text, ride).not.toMatch(/\.takeDamage\(/);
    }
  });

  it('scene event listeners are removed when the scene shuts down', () => {
    // Phaser keeps a scene's `events` listeners when the scene stops and starts again, so a listener added in
    // create() piles up: one more per pause, per visit to Settings or the title (Settings ran its bar redraw
    // once per past visit, every frame). Every `.events.on(Phaser.Scenes.Events.X` needs an `.events.off(` of
    // the same event in that file (or use `once`, or the scene's own update()).
    const bad: string[] = [];
    for (const [file, text] of Object.entries(SOURCES)) {
      for (const m of text.matchAll(/\.events\.on\(Phaser\.Scenes\.Events\.(\w+)/g)) {
        if (!text.includes(`.events.off(Phaser.Scenes.Events.${m[1]}`)) bad.push(`${file}: ${m[1]}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('level enemies', () => {
  it('every kind of enemy a level places has a case in the spawner (Chapter 9\'s were silently never spawned)', async () => {
    const { STORY_LEVELS } = await import('./support/levels');
    const spawner = SOURCES['../src/scenes/level/Spawner.ts'];
    const types = new Set<string>();
    for (const level of STORY_LEVELS) for (const e of level.entities) if ('kind' in e && e.type !== 'boss' && e.type !== 'decor' && e.type !== 'mirror') types.add(e.type);
    for (const t of types) expect(spawner.includes(`case '${t}'`), t).toBe(true);
  });
});
