# Progress

Short on purpose. Decisions that still apply: [DECISIONS.md](DECISIONS.md). Each finished milestone's full record (what was built, playtest notes, how it was tested): [history/](history/). Performance budget and measurements: [PERFORMANCE.md](PERFORMANCE.md).

## Status

**Milestone 4 part 11 built and released Chapter 12, Nightfall, the finale** ([history/milestone-4-part-11-chapter-12.md](history/milestone-4-part-11-chapter-12.md)). The fleet's siege of the Lantern under a dimming star, the hangar, the flagship's insides with IRONCROWN fighting at Ben's side (shield wall, shield vault, TEAM-UP!, forced doors), and NIGHTFALL in three stages: THE SIPHON, THE FALL, and ZENITH, where the watch lends Ben an original giant for the face-off. THE RUN crosses to the flagship as a dropship ride (an original ship, the wreck field, the fighter swarm, a gold ring that pays a card). The ending stops the hour with a second to spare. Three achievements: OATH KEPT (first called TAG TEAM), BLACKOUT, KAIJU. Try it: `/?level=ch12&start=cp-run` (the ride) or `&start=cp-zenith` (the last stage). Every check passed before the merge (typecheck, build, 758 tests, the full bench with no regression and no leaks, `qa -- --fuzz` with Chapter 12 in it now). The chapter's own cast is original; it merged once the owner had shown the franchise's email (DECISIONS.md).

**Then a Chapter 12 review** ([history/chapter-12-review.md](history/chapter-12-review.md); BUGS.md N3-N6): the chapter checked against the rules for clearing a level (it follows them: human Ben reaches every checkpoint and the boss, each of the seven cards has its own key, boss tells hold at least 0.9 s) and played headless from every checkpoint. Fixed: the siphon tether and Chapter 11's ring dragged Ben harder on faster screens (now a steady carry at their own speed, the same at any refresh rate); Chapter 12 had no Game Over tips (14 now, a set per boss stage); the dial's carousel covered the countdown in Chapters 11 and 12; FULL DIAL, listed in the design, was never built. Then the owner's four notes (BUGS.md N1, N7-N9): Chapter 5's ore cart ride and Chapter 11's THE CROSSING now cost hearts (a death retries the ride); Chapters 6, 7, 8 and 11 have Game Over tips, with a set for every boss stage and ride; Chapter 12's TAG TEAM achievement is OATH KEPT (the combo says TAG TEAM!); NIGHTFALL's floor is lit enough to read. Last (N11, N12): Chapter 2's hornets and the Armored Drone's rev-up buzz the same at any refresh rate, and a beat still running after a death no longer turns Ben into an alien or puts a hint under Game Over.

**Then the owner's skiff** ([history/milestone-4-part-10-chapter-11.md](history/milestone-4-part-10-chapter-11.md), "Later: the owner's skiff"): Chapter 11's skiff is now the owner's design (`docs/art-refs/skiff-turnaround.webp`), modelled in 3D in code, painted like the drawing and inked. It flies THE CROSSING with its legs folding away at lift-off and stands on them at the dock.

**Then an alien pass** ([history/alien-pass.md](history/alien-pass.md); BUGS.md A1-A16): every form's moves, the Omnitrix and the forms' promises checked against each other, 16 bugs fixed (T12's thunk among them) and one deferred. Among them: the transformation's wind-up could leave Ben an alien the watch had already reverted, Heatblast's Fire Burst did nothing to Chapter 9's shades at its edge, Diamondhead's platforms vanished under him on a timeout, five ALIEN FILES demos failed every other loop and three never showed their move, four forms jumped short of their Capabilities, and held attacks and glides changed with the refresh rate. A new QA part drives every form through every move: `npm run qa -- --parts=aliens`.

**Milestone 4 part 10 built Chapter 11, Self-Destruct: the game's first chapter in 3D** ([history/milestone-4-part-10-chapter-11.md](history/milestone-4-part-10-chapter-11.md); the dev server opens it whatever the save says). Ben flies the Vigil's skiff to THE LANTERN, a hollow world of brass round a captive star where the watch was made. three.js draws the world inside Phaser's own canvas (the game now runs on WebGL 2) while gameplay stays on the same lane as every chapter. THE CROSSING (a flight from behind), the shell, the gate's reveal (the land curving up into the sky), the inner wall, THE LEAP across the hollow, THE HEART (every pulse the watch rolls Ben's form), LONGWATCH in three stages, the Thousand. The watch's **pulse** is the mechanic: every beat tells the machines where Ben is. Original cast (machines, LONGWATCH, the Thousand); the family and older aliens play their existing drawings.

**Milestone 4 part 9 built Chapter 10, The Iron Vigil, and opens Act 4** (the dev server opens it whatever the save says). A night heist on Ravenspire Keep, an island castle built over a crashed starship, in the HD look: the cliff road, the causeway at low tide, the bailey, the cloister garden, the great hall, the vault in the wreck, the escape and the Starforge. **Stealth** is the chapter's mechanic: guards see along their lantern cones, a "?" fills while they see Ben (each form shows differently), hiding spots, torches to put out, takedowns from behind; being seen rings the ward's alarm (a harder fight, never a restart). **BRAMBLE** joins the dial (thorn lash and snag, seed bombs, the vine swing on grapple rings, rooting into a shrub); rings appear by the older chapters' vine cards once he's on the dial. Ten bosses: IRONCROWN is new, in three stages (THE CHALLENGE, THE FORGE, STARFALL). The new characters are original designs painted in code. Before the chapter, a visual bug hunt over Act 3: Chapter 8's big top has its own picture, Chapter 9's grass no longer grows indoors, and **Chapter 9's level enemies now spawn** (they never did). The full record is [history/milestone-4-part-9-chapter-10.md](history/milestone-4-part-9-chapter-10.md).

**Then Chapter 10's ideas were applied** (approved by the owner; same record): **thrown distractions** (anything Ben fires or throws that lands makes a noise a calm guard walks over to check), the **SHADOW RUN** (every full run is timed from the start to the Starglass until the first alarm; the best per difficulty shows on the chapter card), the **TAKEDOWN CAM** (the last takedown as a three-panel comic strip in the pause menu, SAVE PICTURE to keep or share it), **Bramble's rings and vine cards in Chapters 2 and 6** (album 74 and 75), and **IRONCROWN's oath** in the ending (the Vigil will stand with Ben). Fixed on the way: Max and Gwen's radio chatter was written but never played; a banner that arrives during dialogue no longer hides under the box.

**Milestone 4 part 8 built Chapter 9, Umbra, and closed Act 3** ([history/milestone-4-part-8-chapter-9.md](history/milestone-4-part-8-chapter-9.md)): a storm on Mount Vesper, light as the mechanic, the ghost alien's DNA lost.

**Milestone 4 part 7 built and released Chapter 8, Cacklejack** ([history/milestone-4-part-7-chapter-8.md](history/milestone-4-part-7-chapter-8.md)): Driftwood Bay's boardwalk and CACKLEJACK'S CIRCUS OF FRIGHTS, Ricochet joins the dial.

**Milestone 4 part 6 built Chapter 7, The Plumbers, and opened Act 3 in an HD cartoon look** ([history/milestone-4-part-6-chapter-7.md](history/milestone-4-part-6-chapter-7.md)).

**Also during Chapter 7: a UX pass and bug hunt** over the shared menus and HUD ([history/ux-pass-and-bug-hunt.md](history/ux-pass-and-bug-hunt.md), BUGS.md U1-U11): menus pick a row only on a fresh press, MUSIC and EFFECTS volume sliders, cutscene dialogue a line per press (Enter, Esc or SKIP >> skips), the pause menu says where you are, Chapter 6's Ferris wheel fixed.

Next, when asked: the owner's recordings for Chapters 8 to 10 and drawings for their casts, if wanted (Chapter 12's open slots are listed in its history). Proposals waiting for approval are in IDEAS.md (among them the cartoon look for Chapters 1-6 as a Settings choice). Still deferred: Training trials, Chapter 1 Hard Remix, perfect-transform boss counterplay, the no-transform badge; Milestone 7 holds DEEP DIVE ATTACK.

## How to run

Play it: https://ben10.muscodes.com (Vercel builds every push to `main`; https://ben10-2d.vercel.app serves the same build).

```
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run typecheck
npm test
npm run bench      # performance gate: this build against a build of current main, plus the leak check (docs/PERFORMANCE.md)
npm run qa         # screenshot sweep and text checks at 3 screen sizes (add -- --fuzz for random play at every checkpoint and every boss fight)
npm run qa -- --parts=aliens   # the alien pass: every form through every move, form changes mid-move, every chapter (history/alien-pass.md)
```

URL switches for playtesting:

| Switch | Effect |
|---|---|
| `?start=cp-cliff` | Start at a checkpoint (`cp-cliff`, `cp-nest`, `cp-arena`; `cp-ravine`). A practice run on the last-played file (cards and clears count, best times and splits don't); without a file nothing is saved |
| `?level=ch2` | Play Chapter 2 directly (a practice run). Combine with `&start=`: `cp-canyon`, `cp-river`, `cp-island` (Easy only), `cp-farbank`, `cp-convoy` (straight onto the RV roof), `cp-truckstop`, `cp-arena` (ROADBREAKER) |
| `?level=ch3` | Play Chapter 3 directly (a practice run). Combine with `&start=`: `cp-hall` (Easy and Normal), `cp-mammals`, `cp-dark` (the blackout), `cp-shaft` (Easy only), `cp-upper` (Easy and Normal), `cp-atrium`, `cp-lockdown`, `cp-lab` (Easy and Normal), `cp-frog` (KING CROAK) |
| `?level=ch4` | Play Chapter 4 directly (a practice run). Combine with `&start=`: `cp-arcade` (Easy and Normal), `cp-lair`, `cp-highscore` (Easy and Normal), `cp-station` (Easy and Normal), `cp-line`, `cp-turn`, `cp-depot` (Easy and Normal), `cp-kevin` (KEVIN 11) |
| `?level=ch5` | Play Chapter 5 directly (a practice run). Combine with `&start=`: `cp-street`, `cp-hotel`, `cp-minehead`, `cp-tunnels`, `cp-crystals` (Easy and Normal), `cp-jail`, `cp-dive` (THE DEEP DIVE), `cp-cavern`, `cp-lift`, `cp-hunters` (THE HUNTERS) |
| `?level=ch6` | Play Chapter 6 directly (a practice run). Combine with `&start=`: `cp-fair`, `cp-palace` (Easy only), `cp-hall`, `cp-library`, `cp-cellar`, `cp-cage`, `cp-tunnel`, `cp-engine` (the Spell Engine), `cp-engine-2` (its second half, Easy only), `cp-wrap` (THE TOWER WRAP), `cp-towertop` (HEX AND CHARMCASTER) |
| `?level=ch7` | Play Chapter 7 directly (a practice run). Combine with `&start=`: `cp-docking`, `cp-flooded`, `cp-reactor`, `cp-sea`, `cp-pump`, `cp-tank3`, `cp-containment`, `cp-moonpool`, `cp-drydock` (DEEPMAW's second stage), `cp-maelstrom` (his third) |
| `?level=ch8` | Play Chapter 8 directly (a practice run). Combine with `&start=`: `cp-midway`, `cp-barrel`, `cp-loop` (Easy and Normal), `cp-maze`, `cp-heart` (Easy only), `cp-backstage` (Easy and Normal), `cp-bigtop` (CACKLEJACK), `cp-highwire` (his second stage), `cp-bighead` (his third) |
| `?level=ch9` | Play Chapter 9 directly (a practice run). Combine with `&start=`: `cp-hill`, `cp-house` (Easy and Normal), `cp-parlour` (GRANDPA?), `cp-cave` (Easy and Normal), `cp-observatory`, `cp-dome` (UMBRA), `cp-possession` (his second stage), `cp-firstlight` (his third) |
| `?level=ch10` | Play Chapter 10 directly (a practice run). Combine with `&start=`: `cp-causeway`, `cp-bailey` (Easy and Normal), `cp-cloister`, `cp-hall` (Easy and Normal), `cp-vault`, `cp-escape` (Easy and Normal), `cp-starforge` (IRONCROWN), `cp-forge` (his second stage), `cp-starfall` (his third) |
| `?level=ch11` | Play Chapter 11 directly (a practice run). Combine with `&start=`: `cp-crossing` (THE CROSSING), `cp-shell`, `cp-gate` (Easy and Normal), `cp-inner`, `cp-furnaces` (Easy and Normal), `cp-heart` (THE HEART), `cp-longwatch` (LONGWATCH), `cp-turning` (his second stage), `cp-lightsout` (his third) |
| `?ctx=webgl1` | Run on WebGL 1 (how the game ran before Chapter 11): Chapter 11 falls back to flat tiles and skips THE CROSSING |
| `?training=1` | Straight into Omnitrix Training (with the last file's aliens and difficulty) |
| `?aliens=fourarms,xlr8` | Adds aliens to the dial (a practice run). With Four Arms the Chapter 1 vault card spawns and counts; `?aliens=diamondhead,ghostfreak` opens the older chapters' new secrets |
| `?mute=1` | Start muted |
| `?debug=1` | Physics bodies plus a readout: position, quality level (`Q0` best to `Q2`), and the frame meter (CPU per frame, FPS, 1% low, heap, render targets). What to look for on a phone is in `docs/PERFORMANCE.md` |
| `?autobench=1` | The on-device benchmark: plays every heavy scene by itself and ends on a report to copy (`docs/PERFORMANCE.md`). `?autobench=report` shows the last report |
| `?gallery=1&per=12&page=0` | Every generated texture, for reviewing or replacing art. `?gallery=1&key=fourarms&scale=6&from=0` shows one sheet's frames large |
| `?at=<tile x>` | Dev builds only: spawn Ben anywhere with the watch |
| `?god=1` | Dev and bench builds only: Ben can't take damage from hits |

## Controls

| Action | Keys | Touch |
|---|---|---|
| Move | A/D or arrows | Left thumb stick (appears wherever your thumb lands on the left side) |
| Jump (hold for higher) | Space / W / Up | JUMP |
| Drop through a platform | Down + Jump | Stick down + JUMP |
| Attack | J (or X) | ATTACK |
| Special | K (or C) | SPECIAL |
| Aim up / upward variants | Hold Up while attacking or using the special | Stick up |
| Omnitrix dial | Q / E, or 1-9 to pick an alien directly | Swipe sideways on the Omnitrix button; hold it for the radial dial, slide onto an alien and let go |
| Transform, or **swap** while transformed (with a different alien selected) | T | Tap the Omnitrix button (it reads SWAP!) |
| Gwen's spells (once she knows them) | G: SHIELD, Up+G: STUN, Down+G: REVEAL | The Gwen button (hold it for the spell picker) |
| Pause (Training: training menu) | Esc / P | II button (top centre) |
| Menus | Arrows / WASD, Enter, Esc (back); S opens Settings on Chapter Select | Tap a card to pick it, tap again to confirm; swipe or tap the arrows on Chapter Select; BACK in the top-left |
| Cutscene dialogue | Any key reads on (finishes the line, then the next); Enter or Esc skips the scene | Tap to read on; SKIP >> (bottom-right) skips the scene |
| Skip a cinematic without dialogue | Any key | Tap anywhere |
| Mute | M | Title or pause menu (Settings: MUSIC and EFFECTS volumes) |

What ATTACK and SPECIAL do depends on the form (the touch buttons change icon with it):

| Form | ATTACK (J) | SPECIAL (K) | Extra |
|---|---|---|---|
| Ben | Punch (parries lasers) | Dodge roll (untouchable while rolling) | |
| Heatblast | Fireballs (hold to auto-fire) | Hold, release: Fire Burst | Jump in mid-air: rocket jump, hold to glide |
| XLR8 | Hold: blur strikes, every 6th is a kick | Dash through enemies (Up: upward dash) | Run full speed to cross water |
| Four Arms | Punch, punch, haymaker. Up: overhead clap. Next to a downed drone, boulder or the dummy: lift, then J again to throw (Up: lob) | Ground slam with shockwaves. In the air: meteor drop | |
| Wildmutt | Hold: claw rakes, every 3rd a double rake | Pounce (Up: high pounce); landing on an enemy from above is a POUNCE! | Push into a wall to climb, Jump to leap off. Senses reveal invisible enemies and hidden doors |
| Stinkfly | Slime glob (slows; 3 quick ones gum an enemy in place) | Stink cloud (fire sets it off) | Jump in mid-air: fly (hold to climb, release to hover, Down to dive) until the wings tire |
| Upgrade | Eye laser (hold; Up aims high, Down in the air aims low; every 4th is a triple) | Merge: a puddle that flows into a machine and possesses it (K again ejects) or takes over a robot | Possessed: a turret aims and fires with J, a cart drives with left/right (J: horn), lifts and shutters work on their own |
| Ghostfreak | Tentacle lash (hold; every 3rd reaches further and drags) | Hold: phase (through phase walls, enemies and shots; can't attack). Phased and still: invisible | Floats down slowly. Swap-in scream frightens enemies |
| Diamondhead | Crystal shards (hold; every 3rd a fan; Up aims high) | Hold: crystal shield, reflects shots and laser beams (Up/Down while holding tilts it; with the shield up, W and Up only tilt, Space jumps; a bounced beam finds a receiver it nearly meets). Up+K: a crystal platform (two at a time) | Swap-in crystal spikes |
| Grey Matter | Bite (hold; every 3rd hops and chomps) | ANALYZE: marks a weak point for a few seconds; any alien hits it x3 | One tile tall: vents and gaps a tile high. Swap-in: everything nearby gets a weak point |
| Ripjaws | Bite (hold; every 3rd a lunging CHOMP) | In water: RIP DASH, a torpedo that bites through a line. On land: tail whip | The fastest swimmer. On land he hops and the Omnitrix runs down 2.5x as fast |
| Ricochet | Shell bash (hold; every 3rd a SHELL SLAM). Rolling: SPIN BOOST | Curl up and roll (K again uncurls): speed builds and keeps; fast rolls smash; walls: BONK | Rolling, Jump bounces; Jump right as he lands is a PERFECT BOUNCE (three in a row the highest). Down in the air: SHELL DROP |
| Bramble | Thorn lash (hold; every 3rd a SNAG that yanks foes in and tears shields away; Up lashes overhead) | Seed bomb: sticks where it lands, then bursts into thorns | Jump in mid-air by a grapple ring: swing (left/right pump, up/down climb, Jump lets go). Down standing still: root into a shrub nothing sees; attacking out of it is an AMBUSH |

**The funhouse (Chapter 8):** bounce pads throw anyone high (a ball higher); bumpers kick; a ball fast enough rides kicker ramps and the loop; angled mirrors fire a ball off at a right angle; in the maze a mirror that lights up is a door and a reflection that moves wrong is a hole.

**Swimming (Chapter 7, every form):** the stick or arrows swim any way, Jump strokes upward (at the surface: jumps out). Under water the breath meter runs down; air pockets and bubble vents refill it. Heavy forms (Four Arms, Diamondhead) sink and walk the bottom.

**THE SPELL ENGINE (Chapter 6's puzzle):** arrows or WASD move, Enter/Space/J acts; on touch, tap the pieces (the pendulum: tap anywhere). **THE TOWER WRAP:** left/right run round the tower, Jump, J swats rocklings and gargoyles.

**ALIEN FILES** (title screen): left/right pick an alien, up/down a move (the window plays it), Enter is TRY IT (Training as that alien).

**THE DEEP DIVE (Chapter 5's 3D ride):** left/right switch tracks, Jump hops, Down ducks, J attacks what's ahead, K is the alien's ride special (rocket jump, brace, slow time, sniff, fly, merge, phase, shield), T transforms and swaps as usual.

On-screen controls show only on touch devices (Settings → TOUCH CONTROLS: AUTO / ON / OFF). In AUTO, pressing a key hides them and touching the screen brings them back.

## Known issues and limitations

- **Not tuned by hand.** Difficulty was tuned by reasoning, scripted playtests and a reachability test, not by human players. Boss HP (120), drone counts and the jammer ravine may need tuning after real playtests. All numbers are in `src/config/`.
- **Touch controls are untested on real hardware.** They were tested with emulated phones and multi-touch in headless Chromium. Button sizes and positions live in `config/touch.ts`.
- **Measured on one phone.** Every heavy scene runs at 60 FPS and Q0 on the owner's Android phone (Mali-G78, 60 Hz); other GPUs (Adreno, PowerVR, iOS) and 90/120 Hz screens haven't been measured. `?autobench=1` on any phone gives the same report.
- **Rooting as Bramble on touch** needs the stick pushed nearly straight down (BUGS.md A16, deferred).
- **Boot generates the shared art in code:** about 3.3 s from a cold start to the title screen at 4x CPU throttle. A chapter's own art can be made when it loads instead (Chapter 5's is); the first load of Chapter 5 pays for it behind the fade. `docs/PERFORMANCE.md`.
- **iOS Safari can't go fullscreen** or lock orientation from a web page; the game still fits the screen with the browser bars visible. Adding it to the home screen (web manifest) gives a fullscreen landscape launch.
- **Phones wider than 21.6:9 still get thin side bars** (the view stops growing at 864 px wide so level design stays readable).
- **Settings' difficulty details line** is long; on the smallest phones it reads small.
- **Zoom shimmer.** The camera zoom punch on transform briefly shows pixel shimmer, because `pixelArt` rendering doesn't zoom by integer steps.
- **No gamepad support yet** (deferred).
- **XLR8, Four Arms, the Armored Drone and the Hornet are tuned by scripted playtests,** not by people. Headless Chromium runs the game at about a third of real speed, so feel (XLR8's speed, Four Arms' weight, hit-stop lengths) needs a human pass. All numbers are in `config/aliens/` and `config/enemies.ts`.
- **Difficulty pacing is tuned by reasoning, not playtests.** Hard Chapter 1 in particular (two checkpoints, relentless drones) may need a pass. All numbers are in `config/difficulty.ts`.
- **KEVIN 11 with damage on is unproven.** The scripted player (it walks at him, punches, swaps on a timer, jumps only at incoming shots) reached Chapter Complete on every difficulty with damage off, but with damage on it lost every attempt on Normal (21 in all, at 170 and at 150 HP), usually with Kevin at a quarter to a half of his health. It never reads a tell or uses the coils on purpose, so people should do much better, but play him by hand first. Levers in `config/kevin.ts`: `KEVIN.maxHp`, `COPY_RULES` (how much a copy resists its own alien), `RELIANCE` (how fast copies level up), `COPY_MOVES.fire`.
- **THE HUNTERS with damage on is unproven.** The scripted player cleared the chapter on every difficulty with damage off, but with damage on (Normal) it didn't beat the boss in 12 attempts: Kraab fell in 9 of them once it kept its distance, then 7 attempts ended up the shaft to Sixsix's salvos (one every 2.6-3.4 s, 950 ms tell) and 2 at Tetrax. It never jumps over Kraab or watches the missiles come in, so people should do much better, but play it by hand first. Levers: `SIXSIX.boss.salvoEveryMs` and `salvo` in `config/hunters.ts`, `MISSILE.damage` in `config/bounty.ts`. Resuming at the stage you died in is a proposal in IDEAS.md.
- **Ghostfreak's whispers and hesitation** (a 40% chance at timeout to hold on 0.9-1.9 s) are by design; if the hesitation reads as a bug to players, `GHOSTFREAK.hesitate` in `config/aliens/ghostfreak.ts`.
- **Saves live in one browser:** no cloud sync or export yet (see IDEAS.md).
- **Training options reset** when the game is reloaded (they aren't saved).
- **Each chapter's own tuning notes** (what to check first with real players, and where its numbers live) are in its history file: [Chapter 2](history/milestone-4-part-1-chapter-2.md), [3](history/milestone-4-part-2-chapter-3.md), [4](history/milestone-4-part-3-chapter-4.md), [5](history/milestone-4-part-4-chapter-5.md), [6](history/milestone-5-chapter-6.md), [7](history/milestone-4-part-6-chapter-7.md).
- **HEX AND CHARMCASTER with damage on is unproven.** God-mode runs beat him on every difficulty; the damage-on bot reached him with one death but didn't beat him in 7 minutes (it brawls inside the bodies, or spaced out deals too little). Play him by hand first. Levers in `config/hexBoss.ts`: `maxHp`, `contactDamage`, `hex.guardMultiplier`, `both.cataclysm`.
- **Chapter 6 is tuned by scripted playtests, not people.** HEX AND CHARMCASTER's health (120) and phase thresholds, the gargoyles' dive, the golem's slam and the tower's foes are the first things to check. Numbers: `config/hexBoss.ts`, `config/magic.ts`, `config/tower.ts`, `config/gwen.ts`.
- **THE TOWER WRAP and the Spell Engine need a human feel pass** (headless runs at about a third of real speed): the climb's run and jump, the gusts, and the pendulum's windows on a phone (`config/tower.ts`, `PENDULUM` in `scenes/engine/rules.ts`).
- **The romanised Urdu was written carefully but not checked by a native speaker;** every word and its gloss is in `config/urdu.ts`.
- **ALIEN FILES' demos are scripted inputs**, so a demo can look clumsy after an alien is retuned (`config/alienFiles.ts`); the window shows the real game.
- **Chapter 7 is tuned by scripted playtests, not people.** DEEPMAW (120 HP, `config/deepmaw.ts`), swimming and breath (`config/swim.ts`) and Ripjaws (`config/aliens/ripjaws.ts`) are the first things to check. Max and Kevin still have stand-ins for a few poses Chapter 7 doesn't use (`docs/ART_COVERAGE.md`).
- **Chapter 8 is tuned by scripted playtests, not people.** CACKLEJACK (120 HP, `config/cacklejack.ts`), the roll's feel (`config/aliens/ricochet.ts`) and the funhouse's toys (`config/circus.ts`) are the first things to check. Max's arm-out guard borrows the drawing his hurt plays (ART_COVERAGE.md). Its music is Chapter 6's fair and clockwork tracks and the shared boss theme until the owner's recordings arrive. Chapter 7's chute and Chapter 6's heavy-door corridor don't open for Ricochet yet (IDEAS.md).
- **Chapter 9 is tuned by scripted playtests, not people.** UMBRA (150 HP, `config/umbra.ts`), the shades and the light that makes them solid (`config/vesper.ts`: `SHADE`, `VESPER_LIGHT`, `VESPER_LAMPS`, `VESPER_STORM`) and the parlour's possession (`config/chapter9.ts`) are the first things to check. Its music is Chapter 6's manor and Chapter 5's mine tracks and the shared boss theme until the owner's recordings arrive.
- **Chapter 10 is tuned by scripted playtests, not people.** The guards' sight (`config/keep.ts`: `KEEP_SIGHT`, `FORM_VISIBILITY`, `KEEP_ALARM`, `TAKEDOWN`), IRONCROWN (160 HP, `config/ironcrown.ts`) and Bramble's swing (`config/aliens/bramble.ts`) are the first things to check. Its music is the manor, mine and subway tracks and the shared boss theme until the owner's recordings arrive.
- **Chapter 11 is tuned by scripted playtests, not people,** and its 3D hasn't been measured on the phone yet: run `?autobench=1` (THE CROSSING, THE HEART and LIGHTS OUT are in it). First to check: the pulse's beat (`CH11_STORY.pulseEvery` in `config/lantern.ts`), the machines (`config/lantern.ts`), THE CROSSING's density (`config/crossing.ts`), LONGWATCH (170 HP, `config/longwatch.ts`). Its music is borrowed tracks until the owner's recordings arrive.
- **Chapter 11 needs WebGL 2 for its 3D world;** without it the chapter plays on flat tiles and skips THE CROSSING.
- **Cards and first drinks pause the game** to show themselves (once per card per file). Settings: NEW FINDS: QUICK turns that into a banner (for speedruns; the benchmarks run with it).

## How to test the latest chapter

**Chapter 11, desktop** (`npm run dev`; Chapter 10's steps are in [history/milestone-4-part-9-chapter-10.md](history/milestone-4-part-9-chapter-10.md)).

1. **Get there:** Chapter Select: SELF-DESTRUCT > PLAY (the dev server opens it). Sections on their own: `?level=ch11&start=<checkpoint>`.
2. **THE CROSSING:** the skiff lifts out of Ravenspire's dawn and the camera follows from behind. Arrows steer, J fires bolts (in your form's colour), K guards. Rocks always leave a gap; a red ring shows where a warden's shot will land: leave it. Fly through rings (five give a heart back).
3. **The dock:** the cold open; the watch skips to 31:00:00 (the countdown under the dial). The first pulse: the ring round the dial fills with a whine, the world flushes red, every machine turns toward you. Move between the beats.
4. **The shell:** tinkers (crouch, red lens, hop), the lamplighter on its post (a red dashed line, then the beam: get behind cover), the cracked hull plate (Four Arms or a rolling Ricochet: a card), an anvil (CLANG! off its face plate; get behind it or hit hard).
5. **The gate:** walk through the doorway: the inside appears and the camera pulls back as the land rises into the sky.
6. **The inner wall:** the gear tower, the coolant pool under its grate ({DOWN}+{JUMP}: a card), the bellows' gusts (Four Arms and Diamondhead don't budge, a rooted Bramble neither), the vent (Grey Matter: a card), the ring over the furnaces (Bramble: a card on a high ledge), the crane's shutter (Upgrade: a card).
7. **THE LEAP:** stand still on the tube's glowing pad: it fires you across the hollow (a card floats high over the arc for Stinkfly or Heatblast).
8. **THE HEART:** the dial spins on its own over your head and slams onto your next form, every pulse. Each room's gates shut until its machines are down; a green dial token is a spare roll.
9. **LONGWATCH:** aim for the lamp (his coat turns most hits); every third sweep overheats it. THE TURNING drifts you along the ring; LIGHTS OUT is dark but for the pulse, and the pulse rolls your form. The ending: the Thousand, the star dimming, the fleet.

**Phone (emulated wide phone or real):** the countdown under the dial, the hologram at phone size, THE CROSSING's steering on the touch stick. `?autobench=1` plays THE CROSSING, THE HEART and LIGHTS OUT.
