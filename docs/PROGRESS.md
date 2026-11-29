# Progress

Short on purpose. Decisions that still apply: [DECISIONS.md](DECISIONS.md). Each finished milestone's full record (what was built, playtest notes, how it was tested): [history/](history/). Performance budget and measurements: [PERFORMANCE.md](PERFORMANCE.md).

## Status

**Milestone 4 part 8 built Chapter 9, Umbra, and closes Act 3** (the dev server opens it whatever the save says). A thunderstorm on Mount Vesper in the HD look: the coast road, the hill path, the caretaker's house, the root cellar and the cave under the hill, the observatory and its dome. The watch tears open in the cold open and the ghost alien's DNA is lost for good (his slot is dark from Chapter 9 on; Chapters 1-8 replay with him). **Light** is the chapter's mechanic: shades are only solid in light (lightning, lamps you light, Heatblast, Gwen's reveal, the sun). Nine bosses: UMBRA is new, in three stages (NIGHTFALL, POSSESSION, FIRST LIGHT). The new characters (UMBRA, shades, gloom crows, rockers, orreries) are original designs painted in code; the family and the older aliens play the drawings the game already has. Act 3 ends with a countdown on the watch and ACT 3 COMPLETE. The full record is [history/milestone-4-part-8-chapter-9.md](history/milestone-4-part-8-chapter-9.md).

**Milestone 4 part 7 built and released Chapter 8, Cacklejack** ([history/milestone-4-part-7-chapter-8.md](history/milestone-4-part-7-chapter-8.md)): Driftwood Bay's boardwalk and CACKLEJACK'S CIRCUS OF FRIGHTS, Ricochet joins the dial.

**Milestone 4 part 6 built Chapter 7, The Plumbers, and opened Act 3 in an HD cartoon look** ([history/milestone-4-part-6-chapter-7.md](history/milestone-4-part-6-chapter-7.md)).

**Also during Chapter 7: a UX pass and bug hunt** over the shared menus and HUD ([history/ux-pass-and-bug-hunt.md](history/ux-pass-and-bug-hunt.md), BUGS.md U1-U11): menus pick a row only on a fresh press, MUSIC and EFFECTS volume sliders, cutscene dialogue a line per press (Enter, Esc or SKIP >> skips), the pause menu says where you are, Chapter 6's Ferris wheel fixed.

Next, when asked: Act 4 (Chapter 10, Forever Knights); the owner's recordings for Chapters 8 and 9 (`midway`, `bigtop`, `cacklejack`; `storm`, `observatory`, `umbra`) and drawings for their casts, if wanted. Proposals waiting for approval are in IDEAS.md (among them the cartoon look for Chapters 1-6 as a Settings choice). Still deferred: Training trials, Chapter 1 Hard Remix, perfect-transform boss counterplay, the no-transform badge; Milestone 7 holds DEEP DIVE ATTACK.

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
- **A blocked punch thunks a few times** (BUGS.md T12, deferred).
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
- **Cards and first drinks pause the game** to show themselves (once per card per file). Settings: NEW FINDS: QUICK turns that into a banner (for speedruns; the benchmarks run with it).

## How to test the latest chapter

**Chapter 9, desktop** (`npm run dev`; Chapter 8's steps are in [history/milestone-4-part-7-chapter-8.md](history/milestone-4-part-7-chapter-8.md)).

1. **Get there:** Chapter Select: UMBRA > PLAY (the dev server opens it whatever the save says). Sections on their own: `?level=ch9&start=<checkpoint>` (see the URL switches).
2. **The cold open:** rain on the coast road, the family walks up and talks; the dial spins by itself, lightning hits the watch, UMBRA tears out of the watch face and unfolds (his portrait in the dialogue box); DNA LOST, the ghost slot is dark (selecting it says DNA LOST!).
3. **The hill path:** shades are see-through in the dark (hits pass: IN THE DARK!); wait for a lightning flash, light a lamp (any hit), go Heatblast or call Gwen's REVEAL and they're solid. Gloom crows rear and dive on a red line. The lightning pine's crown crackles before each bolt (its card at the top: fly, rocket jump or climb).
4. **The house:** rockers rock faster and charge; the attic card is through a crawlspace a tile high (Grey Matter).
5. **The parlour (GRANDPA?):** UMBRA takes Max; hits on him do nothing (NOT GRANDPA!); light the three lamps (he snuffs one now and then, red circle first) and UMBRA is burned out of him. GRANDPA'S BACK for doing it unhurt.
6. **The cellar and the cave:** the wine racks hide a door (Wildmutt or Gwen's REVEAL); the pool's card (swim; Ripjaws is quickest); the old ghost wall's card (Ricochet bounces up through its shell plates); hit the generator's starter until it runs (Upgrade: one zap) and the observatory's door opens.
7. **The observatory:** orreries fling planets on red arcs; the display case's card behind Upgrade's shutter; the high gallery waits for Wildvine.
8. **UMBRA:** NIGHTFALL (only solid in light; hit him hard after his scream); POSSESSION (his eye glints in the telescope, the orrery or the bookcase: hit that one to throw him out); FIRST LIGHT (hit the crank to open the dome, then the mirror to throw the sun along the floor; Diamondhead's shield in the beam throws it too: FIRST LIGHT; when he spreads over the slit, hit his shard). The ending: Max walks in, the watch turns red and counts; then the Act 3 cliffhanger and ACT 3 COMPLETE (the ghost alien's slot dark on the dial).

**Phone (emulated wide phone or real):** the storm and the shades at phone size, the dialogue box with UMBRA's portrait. `?autobench=1` plays THE HILL PATH and FIRST LIGHT too.
