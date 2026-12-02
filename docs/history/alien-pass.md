# Alien pass (bug hunt on the forms, after Chapter 11)

The owner asked for every form's powers and every move to work in every situation the game puts it in, feel right, and do what the game says it does: Ben and the twelve aliens, the Omnitrix itself (transform, swap, timeout, cooldown, misfires, perfect transforms and swaps, every way of turning the dial, the HUD's timer), and every promise the game makes about a form (unlock card traits, ALIEN FILES, Training, Game Over tips). Fixes only: no rebalancing and no new moves. The bugs are in `BUGS.md` ("Alien pass", A1-A16 and T12), the decisions in `DECISIONS.md` ("Alien pass").

## How the forms were checked

The audit matrix was every form's moves (J, K, the Up variants, the air variants, holds, charges, passives, movement, the swap-in) against every situation (ground, air, water, a wall, a vent, a moving platform; each enemy family and boss; each chapter where the form is on the dial), the Omnitrix's own rules, and the cross-cutting rules (form changes mid-move and at every story moment, death, respawn and restart, hit-stop, 30 to 144 Hz, touch, and each chapter's rules about forms: Chapter 9's light, Chapter 10's sight, Chapter 11's bellows, anvils and THE HEART).

- **Reading** each ability against its config and the Player, Omnitrix, TransformSequence and Combat code, looking for the families BUGS.md already knew (one-off cues fired every frame, numbers compared with text, triggers that re-fire under hit-stop, things not cleaned up).
- **A harness for abilities** (`tests/support/abilityHarness.ts`): any form's abilities driven frame by frame without Phaser (a fake body over a flat floor, a combat that records every hit, controls set per frame, or the real `Combat` with a stand-in for its projectiles). Three sweeps over every form came out of it: the same held attack at 30, 60, 90, 120 and 144 Hz (A9), every hold with the controls taken away halfway (A8), and every move through 40 frozen frames (T12).
- **Headless repros** of anything that needed the real game (the wind-up races, demos, jumps), with a small runner against a QA build.
- **Measurements in Training**: each form's real jump height, and whether it climbs a solid ledge and a one-way platform four rows up and a trench three rows deep (A6, A7).
- **The QA part** (`npm run qa -- --parts=aliens`, below), which found the ALIEN FILES faults (A4, A5) and the slow-sink drift (A10).

## What was found and fixed

By severity: 6 major (A1-A6), 10 minor (A7-A15 and T12), and one minor deferred (A16); no critical ones. Every one reproduced first (a failing test, or a headless repro for the scene-level ones), then fixed and checked again.

- **The wind-up races (A1).** The transformation's wind-up took Ben's controls and set its form when it ended, whatever had happened during it: a story revert left him an alien with the watch in cooldown (never timing out), a Heart roll left him the old alien while the watch and HUD said the new one, and a cutscene that started in the wind-up lost its hold on him. All three reproduced headless; the wind-up now holds him with its own flag and stands down if the watch moved on. The QA part checks all three.
- **Chapter 9 and fire (A2).** The Fire Burst reaches 88 px, Heatblast's glow 72; shades at its edge said IN THE DARK! and UMBRA took a quarter. A flame hit now counts as light.
- **Diamondhead's platforms (A3)** vanished under Ben on a timeout; they now flicker their warning first.
- **ALIEN FILES (A4, A5).** The QA part plays every demo and checks the move it shows. Five swap-in demos failed every other loop (the swap lockout), Ripjaws' water demos began with a pit respawn (Ben was put in the pool before his wind-up ended), a slow start let the bot's clock run ahead of Ben, and three demo scripts never showed their move (Four Arms' lift, RIP DASH from the ledge, Bramble's swing).
- **Capabilities (A6, A7).** Four Arms, Bramble, Ripjaws and Upgrade jumped 2-4 px short of the solid ledge their Capabilities promise; their jumps are 2-4% stronger. XLR8's up-dash, Ricochet's bounces and Ghostfreak's jump were counted short; the model has the true numbers, which only changed one level claim (XLR8 goes over Chapter 4's depot wall, which is allowed).
- **Frame rate (A9, A10, A15).** Held attacks repeated on the frame grid; glides and slow sinks fell faster on slow frames; a bellows' pop rolled dice every frame. All now follow 60 Hz at any refresh rate (60 Hz itself is unchanged).
- **Smaller things:** a charge that fired when a hit took the controls (A8), Stinkfly flying under water (A11), a vent's broken shield never reverting (A12), Ricochet's and Bramble's swap-ins without SWAP STRIKE! (A13), the bat tip's one glob (A14), and T12's thunks.

## Checked and fine

Upgrade timing out in every machine; Ghostfreak's phase ending in a phase wall; THE HEART and vents; Chapter 10's per-form sight; Chapter 11's anvils and Upgrade's takeover; the Gwen button and touch; every unlock card, ALIEN FILES line and Game Over tip about a form; Ghostfreak's hesitation and whispers (by design, as the owner said). The QA part's form-change section left nothing behind in 288 changes (every form, six mid-moves, four kinds of change). The full list is under BUGS.md's "Alien pass" table.

## The QA part

`npm run qa -- --parts=aliens` (`scripts/qa/aliens.mjs`) runs four sections on the first size given (`--alien-parts=demos,changes,races,chapters`) and a fifth, touch, on the first touch size (phone, by default):

- **demos:** every ALIEN FILES demo (one per line of each alien's moves) played by its bot in Training. It fails if the move never reports itself (the level's ability notes; passives are checked from samples instead: XLR8 on the water, Ghostfreak's sink, Grey Matter's body, Ripjaws swimming) or if Ben isn't free afterwards.
- **changes:** each form in the middle of a move (J held, K held, Up+K, in the air, K in the air, Down) swapped, timed out, broken and killed. Afterwards Ben must be visible and unfaded, his body the form's size, gravity on out of the water, nothing locked, phased or held, the camera's zoom back, and the HUD's form his. Over each form's run: no held sound left playing as Ben, no shot left in flight, no event listeners added.
- **races:** a cutscene, a story revert and a roll during the wind-up.
- **chapters:** three checkpoints of every chapter, each form on the dial doing J held, K, K held, Up+J, Up+K, a double jump and Down there; the same checks, plus page errors and a long hit-stop.
- **touch** (on the first touch size): real multi-touch through the DevTools protocol, the left thumb on the stick and the right on a button: every form's ATTACK and SPECIAL held, the stick variants (Four Arms' clap, Diamondhead's platform by the trench, XLR8's up-dash, Wildmutt's high pounce, Bramble's root), a jump in the air (Heatblast's rocket, Stinkfly's wings), and, with Gwen along on a replay, ATTACK and SPECIAL pressed on the side nearest her button still punch and roll and cast nothing.

By default the changes rotate (each form meets each change once) and the dial is shared out across a chapter's checkpoints; `--alien-full` runs everything. `--aliens=` and `--levels=` narrow it.

## How to test

1. **Wind-up:** Training, pick Heatblast, press T and (in the console of a dev build) `__level.omni.forceRevert('forced')` within a quarter second: Ben stays Ben and the watch recharges. In Chapter 11's Heart, press T just before a roll lands: Ben becomes what the dial says.
2. **Chapter 9:** `?level=ch9&start=cp-hill&aliens=heatblast`, charge a full Fire Burst with a shade about five tiles away in the dark: it lands.
3. **Diamondhead:** Training, grow a platform over the trench, stand on it and let the watch run out: it flickers for a second before it goes.
4. **ALIEN FILES:** every alien's every move; watch two loops of each swap-in, RIP DASH (in the pool), Four Arms' LIFT, THEN THROW and Bramble's VINE SWING (catch, pump, fling).
5. **Jumps:** Training as Four Arms or Bramble, run at the raised ledge on the right (four rows): a plain jump makes it. As Ripjaws, drop into the trench and jump out.
6. **Frame rate (a 120 Hz phone, or a throttled one):** XLR8's held flurry, Stinkfly's and Heatblast's glides, Ghostfreak's sink: the same as at 60 Hz.
7. **T12:** as Ben, punch a barricade in Chapter 1: one thunk a punch.
8. **Touch:** each form's Up variants with the stick up, the holds on the buttons, Bramble's root with the stick straight down.
9. `npm test` (`tests/alienPass.test.ts`, `tests/alienPassLevel.test.ts`) and `npm run qa -- --parts=aliens` (the desktop sections, then the touch section on the phone size).

## Verification

On the final tree: `npm run typecheck`, `npm run build` and `npm test` (66 files, 713 tests) pass. `npm run qa -- --fuzz` at desktop, 20:9 phone and small phone: no text issues, no page errors, 119 fuzz checkpoints and boss fights without a failure (every boss knocked through its phases to defeat). The alien part: all 56 demos, the races, every form's form changes, 33 chapter checkpoints and the touch section (every form and the Gwen button) pass. One full run stopped once on a level that didn't come up within a minute at a chapter checkpoint (headless, under load); the same section passed in full twice before and once after with step-by-step logging, and the part now reports such a checkpoint (with the game's scenes and state) instead of stopping. `npm run bench`: the full run flagged three scenes among others swinging both ways by up to 16%; rerun alone over four rounds, no regression and no leaks (PERFORMANCE.md, "Alien pass check").
