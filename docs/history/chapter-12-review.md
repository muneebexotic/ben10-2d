# Chapter 12 review (after its release)

The owner asked for Chapter 12's bugs and UI issues to be fixed, and for a verdict: is the chapter good enough, does it follow the game's rules for clearing a level, and does it keep play interesting while doing so. Fixes only, inside the chapter's scope: no new art, no rebalancing beyond what a bug forced. The bugs are in `BUGS.md` ("Chapter 12 review", N3-N6), the decisions in `DECISIONS.md` ("Chapter 12 review").

## How it was checked

- **Against the design.** The level (`levels/chapter12.ts`), its config, the set pieces, the fleet's brains, IRONCROWN and the boss, read against GAME_DESIGN.md's Chapter 12 section and the rules every chapter follows (checkpoints per difficulty, cards gated by forms, human Ben can always clear the level, boss tells, retries at a stage).
- **Played headless.** A bot started at each of the six checkpoints and walked, fought and jumped to the next with long key holds (the headless build runs at about 14 FPS). Where it couldn't make a climb it was nudged forward and the nudge was logged. Every run reached the next checkpoint or the boss hall with no page errors. The nudges were all at climbs a scripted walker can't time (the toppled tower, the lift housing, the duct, the bulkhead) or at IRONCROWN's door, where the bot didn't wait for him. A hand check of each of those climbs, holding jump fully, cleared it: the pod crater looked like a trap at first, but a full jump rises 3.58 tiles and gets out.
- **The QA sweep** (`npm run qa -- --fuzz`): screenshots and text checks at three screen sizes, random play at every checkpoint, and the boss pass, which knocked NIGHTFALL through its three stages to defeat.
- **The drags** were simulated at 30, 60, 90, 120 and 144 Hz once reading the tether's code raised the question (`tests/pullDrift.test.ts`).

## Verdict

**It follows the rules for clearing a level.**
- Every checkpoint and the boss can be reached by human Ben alone (the unit tests walk the reachability model from each checkpoint).
- The checkpoints match the design. SIEGE, HANGAR, THE RUN and NIGHTFALL are on every difficulty, THE GATES and THE SPINE on Easy and Normal, and the boss's three stages each restart at their own checkpoint.
- Boss tells last at least 0.9 s on every difficulty.
- The first two stages take any form. The third is ZENITH's, and the watch lends it.
- No card blocks the way: each of the seven sits off the main route behind a different key: a smash (the tower), Upgrade (the lift), the ride's gold ring, Grey Matter (the duct), IRONCROWN's shield vault (or a flier), Bramble's ring (the reactor) and Ricochet (the bulkhead).

**It keeps play interesting.** The chapter changes what Ben is doing every minute or two:
- the siege on foot under the dimming star;
- the hangar;
- THE RUN as a ride;
- the flagship's corridors, with IRONCROWN as a second fighter. TEAM-UP! rewards hitting what he hits, his shield wall and shield vault are moves only he has, and he forces the doors;
- three different boss stages, the last one as a giant.

The countdown (HOLD THEM) keeps the pressure on without ever ending a run. Six of the cards each need a different form or IRONCROWN (the seventh is the ride's gold ring), so a full clear uses most of the dial, and FULL DIAL (now built) rewards that.

**Where it falls short of the design, by choice:**
- The swim card in the coolant pool was cut.
- The SHIELD VAULT gates one card, not two.

Both were decisions in the build (`history/milestone-4-part-11-chapter-12.md`). FULL DIAL was simply missing and is now built (N6).

## What was fixed

- **N3, the drags (major).** NIGHTFALL's siphon tether (in the last stage, ZENITH) and Chapter 11's turning ring pushed Ben by adding to his speed every frame. His motor keeps that speed between frames, so the push piled up: the tether ran away (about 380 px in a second, for a 70 px/s pull) and both got harder on faster screens. Both now carry him at their own speed (`Player.carry`), the same at any refresh rate. Feel at 60 Hz:
  - The tether draws ZENITH in steadily, and he can walk away from it slowly. Tearing free is still the answer.
  - The ring carries a standing Ben at 52 px/s (was about 26). Walking against it he still makes about 80 px/s instead of being nearly pinned.
- **N4, Game Over tips (major).** Chapter 12 had none of its own. It now has 14: five for the whole chapter (the troopers' red lines, the rally ring, the pods, the siphon lenses, TEAM-UP!) and a set for each boss stage. Tips can now be tied to checkpoints, so the tips about the tether and NOVA only show after a death in ZENITH's stage.
- **N5, the HUD (minor).** Turning the dial while a countdown shows (Chapters 11 and 12) put the alien carousel on the countdown's line. The carousel now drops under it.
- **N6, FULL DIAL (minor).** Built: every form on the run's dial plus ZENITH, in one run. The forms used are kept in RunStats, so a retry or a resume doesn't wipe them.

## Notes for the owner (all fixed next, below)

- **N1** still waits for your call: the older rides' hits never cost a heart.
- **Game Over tips:** Chapters 6, 7, 8 and 11 have none of their own (they show the general ones). Worth a pass like Chapter 12's.
- **A name clash:** the results screen's BEST TAG TEAM stat (the combo counter, every chapter) and Chapter 12's TAG TEAM achievement (team-ups with IRONCROWN) are different things with one name.
- **The reactor hall's floor** reads very dark in screenshots. It is playable; a lighter floor would read better.
- **The hornets** add a random jitter every frame (`hornet.ts`), so their shake hangs on the refresh rate. Cosmetic. (This note first said Chapter 3 and "more on a faster screen": they are Chapter 2's, and a hornet shook less on a faster screen; see below.)

## Then: the four notes, fixed

The owner asked for the first four notes above to be fixed (BUGS.md N1, N7-N10).

- **The older rides' hits (N1).** Chapter 5's ore cart ride (THE DEEP DIVE; BUGS.md had it as Chapter 9) and Chapter 11's THE CROSSING now hurt Ben through `rideHit`, as THE RUN does.
  - Played headless with no input. THE CROSSING took Ben from 5 hearts to Game Over in about 40 s of play. RETRY restarted the ride at full hearts with its 3D view running.
  - The cart ride did the same, and RETRY put Ben back at the station, before the cart.
  - The Game Over screen draws over both rides' 3D views.
  - The cart ride now stops where it is once Ben is down, so it can't carry on to the cavern's checkpoint behind him.
  - The cart's own hit-stop and hurt sound went, since the hit brings its own.
- **Hints over Game Over (N10).** Found during that test: the cart's control hint stayed on the HUD under Game Over's tip, because hints clear on a timer that stops with the level. The HUD now clears its hints when Ben dies.
- **Game Over tips (N7).** Chapters 6, 7, 8 and 11 have tips about their own enemies' tells and answers. Each boss stage has its own set: HEX AND CHARMCASTER at the tower top, DEEPMAW's LIGHTS OUT, DRY DOCK and MAELSTROM, CACKLEJACK's BIG TOP, HIGH WIRE and BIG HEAD, and LONGWATCH's three stages with THE HEART. THE CROSSING and the cart ride have sets too. Every tip was checked against the enemy's or boss's code, and they use the names the screen shows.
- **OATH KEPT (N8).** Chapter 12's TAG TEAM achievement is renamed. The combo's TAG TEAM! (and BEST TAG TEAM on the results screen) stay as they are in every chapter. The save id is unchanged.
- **NIGHTFALL's floor (N9).** It wasn't only the reactor hall: the whole interior's floor was near black. The plating's front and the light from below are lighter now, checked in screenshots of the bay, the corridors, the reactor hall and the boss hall.

## Then: the hornets (N11), and a transform after death (N12)

The owner asked for the last note too, and for everything to go to main.

- **The hornets' buzz (N11).** They live in Chapter 2 (the river waves and the hauler stage), not Chapter 3. Each frame a hornet's speed got a random kick on top of its steering. Steering pulls it back to its path, so the shake's size was set by the frame's length: about 0.9 px at 60 Hz, 0.6 px at 120 Hz (less on a faster screen, not more as the note said). In the game, at the headless runner's short frames, main's hornets shook 0.36 px.
  - Now they sway along `buzz`, a wave in time (two waves that never line up, offset per hornet). `buzzSpeed` gives the speed that carries a hornet from last frame's point on the wave to this frame's, so the steps add up to the same sway at any rate. `HORNET.buzz`: up to 1.4 px across and 0.8 px up and down, the old buzz's size at 60 Hz. In the game the new buzz measured 0.83 px across and 0.61 px up and down (RMS), against 0.88 and 0.59 for the old one at 60 Hz by the model. The buzz stops for the telegraph, as before, so the hold before a strike still reads.
  - The same kick was in the Armored Drone's rev-up for a ram, on its knockback, which has nothing pulling it back: it drifted several pixels off its mark, further on a faster screen. It now shakes in place along the same wave, growing as the rev builds (`ARMORED.ramRevShake`).
  - `tests/enemyBuzz.test.ts` plays both at 60, 120 and 144 Hz. A source rule keeps a random kick to an entity's speed out of every frame (a rare jolt behind `chance(...)`, as the eel's, is fine).
- **A transform after death (N12).** Found while measuring the hornets: a probe Ben fell into the river during XLR8's discovery, and the beat went on and turned his body into XLR8 under Game Over, with XLR8's controls tip on the HUD under Game Over's tip (N10 clears the hints up when Ben dies, but this one came after). The Omnitrix now refuses a forced transform on a fallen Ben, and the HUD takes no new hints until it's reset. Replayed: Game Over shows only its own tip, RETRY restarts at the river checkpoint with full hearts and XLR8 not yet found, and walking into the discovery alive still turns Ben into XLR8.

## Checks

- `npm run typecheck`, `npm run build` and `npm test` (765 tests) pass.
- `npm run qa -- --fuzz` passes: no page errors and no text issues at three screen sizes. The fuzz ran 131 checkpoints and boss fights, all twelve bosses knocked through their phases to defeat, with 0 failures.
- `npm run bench` did not finish in the first pass. The container restarted during the first run, and the second hit the session's two-hour limit for a background job after the QA sweep. The rows that did finish (Chapters 1 to 3, first round of two) were within the usual run-to-run spread, either way.

After the four notes were fixed (run apart, so neither hit the two-hour limit):

- `npm run typecheck`, `npm run build` and `npm test` (767 tests) pass.
- `npm run qa -- --fuzz` passes: no page errors and no text issues at three screen sizes (the new tips included), 131 checkpoints and boss fights fuzzed (THE DEEP DIVE and THE CROSSING among them, now that their hits count), all twelve bosses knocked through their phases to defeat, 0 failures.
- `npm run bench`, the whole branch against main (1376922): the full run (two rounds) flagged seven scenarios: ch1-forest and ch2-convoy (p95), ch3-blackout (mean +40%), ch10-bailey and ch11-crossing (p99), ch11-lightsout (p95, p99) and the stress test's longest GC pause. About half of all scenarios ran faster than main (ch4-kevin -16.6%, ch10-bailey -14.3%, ch6-hex -11.9%), and none of the branch's changes adds work to a frame in Chapters 1 to 3 or 10. Rerun alone over four rounds, as `docs/PERFORMANCE.md` says (`--only=... --rounds=4`): **no regression against main, and no leaks**. ch1-forest -12.2%, ch2-convoy +5.4%, ch3-blackout +7.3%, ch10-bailey -1.3%, ch11-crossing +6.6%, ch11-lightsout +4.7%, stress +0.7%. Leak check (full run) flat over seven cycles: 64 listeners, 429 textures, no held sounds, heap 16.8 to 18.7 MB.

After the hornets' buzz and the fallen-Ben guard (N11, N12):

- `npm run typecheck`, `npm run build` and `npm test` (771 tests in 74 files) pass.
- `npm run qa -- --fuzz` passes: no page errors and no text issues at three screen sizes, 131 checkpoints and boss fights fuzzed (Chapter 2's river and truck stop among them, hornets and all), all twelve bosses knocked through their phases to defeat, 0 failures.
- `npm run bench`, the whole branch against main (1376922). The full run (two rounds) flagged seven scenarios: ch1-boss (p95, one GC pause), ch4-arcade and ch4-station (mean, p95), ch7-maelstrom (p99), ch10-bailey (p95, p99), ch12-ship (p95) and ch12-zenith (mean, p99). Main's own rounds were as far apart (ch10-bailey's p99: 275 ms in round 1, 76 ms in round 2), and no hornet or Armored Drone flies in Chapters 4, 7, 10 or 12. Chapter 2, where the hornets fly, ran faster than main (ch2-convoy -37.4%, ch2-boss -21.2%). Rerun alone over four rounds: **no regression against main, and no leaks**. ch1-boss -20.2%, ch4-arcade -1.8%, ch4-station +3%, ch7-maelstrom +0.8%, ch10-bailey -15.5%, ch12-ship +3.3%, ch12-zenith +1%. Leak check (full run) flat over seven cycles: 64 listeners, 429 textures, no held sounds in the menu, heap 17 to 18.9 MB.

## How to test it

- The tether: `/?level=ch12&start=cp-zenith`. Let the siphon's tether catch ZENITH: he slides toward the chest steadily, and tapping J tears him free. Walking away while caught works, slowly.
- The ring: `/?level=ch11&start=cp-turning`. Stand still and the ring carries Ben along. Walk against it and he still makes headway.
- The HUD: `/?level=ch12&start=cp-siege`, then turn the dial while HOLD THEM shows. The carousel sits under the countdown.
- The tips: die at `cp-siphon`, `cp-fall` and `cp-zenith`. Each shows its own stage's tips; anywhere else in the chapter, the five general ones.
- The rides: `/?level=ch5&start=cp-dive` and `/?level=ch11&start=cp-crossing`. Let the obstacles hit: hearts drop, Game Over shows the ride's tips, and RETRY starts the ride again.
- The floor: `/?level=ch12&start=cp-spine`, then walk right into the reactor hall.
- The hornets: `/?level=ch2&start=cp-river`, then walk right over the water until the first wave comes. They hover with a small, even buzz that stops for the hold before a strike. On a 120 Hz or 144 Hz screen they should look the same as on 60 Hz.
- A death during a discovery: `/?level=ch2&start=cp-river`, then walk into the river as XLR8's discovery starts. Game Over shows only its own tip, and Ben stays Ben. RETRY puts him back at the river with XLR8 still to find.
- `npm test` covers the drags (`pullDrift`), the tips (`gameOverTips`, now every chapter and stage), RunStats' forms (`difficulty`), the rides' hits (`sourceRules`) and the buzz at three refresh rates (`enemyBuzz`).
