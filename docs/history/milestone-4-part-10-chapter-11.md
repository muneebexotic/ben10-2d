# Milestone 4 part 10: Chapter 11, Self-Destruct (the game's first chapter in 3D)

Act 4's second chapter: the Vigil's skiff flies Ben from Ravenspire to THE LANTERN, a hollow world of brass and glass round a captive star, where the watch was made. Built over two sessions (2026-11-30 to 2026-12-01) from the owner's plan page ("Chapters 11 and 12 in three.js"); the owner handed every call over ("you're on your own, do as you wish"), so the five calls the plan waited on were taken as planned (DECISIONS.md, "Act 4 / Chapter 11").

Chapter 11's new characters are original designs made in code: the Lantern's machines (tinkers, lamplighters, bellows, anvils), **LONGWATCH** (its brass watchman, a lighthouse lamp-room for a head), **THE THOUSAND** (the watch's makers, a swarm of tiny lights), the Vigil's **SKIFF**, the guard drones, and the fleet in the ending (wedge-shaped ships). The family and the older aliens play the drawings the game already has; no new pictures of the show's characters were made (Max and Gwen stay with the skiff and talk on the radio; in THE CROSSING Ben rides below deck and the prow glows in his form's colour).

## How 3D fits (the architecture)

- **One canvas, WebGL 2.** The game now makes its own context: WebGL 2 where the browser has it (three.js needs it), else WebGL 1 (`?ctx=webgl1` forces it). A spike before the build drew the title and Chapters 5, 6, 7 and 10 the same on both. The autobench's GPU timer learnt WebGL 2's timer extension, and its draw count includes instanced draws.
- **The world layer** (`src/three/WorldLayer.ts`): an Extern at the bottom of the level's display list renders the 3D world with three.js into its own multisampled target, then blits it into whatever framebuffer Phaser is drawing the camera into (a filter's or the canvas). Phaser's Extern rebinds its GL state afterwards. three.js's renderer is made lazily inside that Extern (made outside, it moved GL state Phaser had cached and Phaser drew with no shader). The world renders at a quality-dependent resolution (capped at 1600 px across): characters and the HUD stay sharp.
- **The lane stays exact** (`src/three/laneCamera.ts`, tested): the 3D camera frames the plane z = 0 with an off-axis frustum, so the tiles, Ben and every sprite line up with Phaser's camera to the pixel wherever the eye sits (pulled back, lifted, lowered to look up, off to one side). Gameplay is unchanged: tiles, Arcade physics, Player, abilities, enemies, reachability.
- **Phaser keeps drawing every character** (the HD rigs); three.js draws the world: terrain built from the level's solids (`src/three/terrain.ts`, tested: every cell once), surfaces, props, light. A free-camera mode serves THE CROSSING.
- **Without WebGL 2** the chapter uses a flat stand-in for its world (the lane's own tiles over a plain sky) and starts at the dock.

## What was built

**The Lantern's world** (`scenes/level/lantern/world/`, numbers `config/lantern.ts`): outside, the shell's hull curving away under open space, stars, a nebula, a far ringed planet, the gate's ring and the skiff at its berth; inside, the land curving up in front and overhead into a warm haze (a cylinder seen from within, painted by a small shader), gear towers whose toothed gears turn, pylons under the lane's gantry, the captive star, the orrery's three rings, THE LEAP's launch tube. Toon shading (a three-band ramp), plating painted on a canvas.

**The level** (`levels/chapter11.ts`): 372 x 46 tiles. The dock and THE SHELL (a cracked hull plate, a breach, the lamplighter's post), the gate (the reveal), THE INNER WALL (a gear tower, the coolant pool under a grate, the bellows' rise, the vent, the furnace gantry and pit with a ring above, the crane's housing), THE LEAP's tube over the void, THE HEART's three rooms, LONGWATCH's 44-tile ring. Six cards (album 76-81), nine checkpoints (three hidden: the crossing's and the boss's two stages).

**The pulse and the countdown** (`scenes/level/lantern/LanternSystems.ts`): the watch's self-destruct countdown under the dial (a new HUD piece, `hud:countdown`), on story time and faster the nearer the star (it never reaches zero in play). The pulse beats on a warned rhythm (a rising whine, a ring filling round the dial): every machine in earshot heads for where Ben stood, the world flushes red (less under Reduce Flashing). The beat quickens deeper in.

**The machines** (`entities/enemies/lantern/`, rigs `characters/lantern/cast.ts`): tinkers (in threes; crouch with a red lens, then hop), lamplighters (a red dashed line where the beam will burn, stopped by cover, then the beam), bellows (swell with red arrows down the gust, then shove; heavy forms and a rooted Bramble don't budge; soft while inhaling), anvils (armored face plate: CLANG! on light front hits; the hammer rises over a red zone and red lines along the floor, then a slam and a shockwave; Upgrade takes them over).

**THE CROSSING** (`scenes/level/lantern/crossing/`, numbers `config/crossing.ts`): the opening ride. The skiff seen from behind, from Ravenspire's dawn over the sea into space, a debris field, the Lantern's guard drones, its dock. The stick steers in a box; J fires the form's bolt (in its ride colour), K its guard. Rules are pure and tested (every rock wave leaves a gap; leaving each red ring dodges every shot). Hits cost hearts, five rings give one back, a death retries the ride. FLIGHT SCHOOL for no scratch.

**The gate's reveal**: through the doorway into the light, the inside appears, the eye pulls far back and low so the land rises into the sky, the doorway shuts behind (the outside is gone once Ben's in).

**THE LEAP**: stand on the tube's pad and it fires Ben on a ballistic arc across the hollow (the camera pulls back), landing at the Heart; a fall is caught. A card floats high over the arc for a mid-air boost.

**THE HEART** (`scenes/level/lantern/heart/`): every transformation is random. Three rooms whose gates (bars of light) shut until their machines are down; no timer, and every pulse a hologram of the dial (the HUD's own icons) spins over Ben, slows and slams onto his next form (tested: always a different form he can be; never the ghost alien, whose slot stays dark). A spare roll in each room. RANDOM ACCESS (all three without a hit), FIVE IN A ROOM.

**LONGWATCH** (`entities/bosses/longwatch/`, rig `characters/lantern/longwatch.ts`, numbers `config/longwatch.ts`): THE WATCHMAN (LAMP SWEEP along the floor after a red line, KEY SLAM after a red zone, STRIDE; every third sweep overheats the lamp: white-hot, open), THE TURNING (the ring drifts under Ben, tinkers drop in, LUNGE down a red lane), LIGHTS OUT (the star shuttered, only the pulse lights the ring, every pulse rolls Ben's form; his tells glow red in the dark). His coat turns most hits; his lamp takes them. The camera pulls back for the ring. LIGHTS OUT achievement.

**Story** (`scenes/level/lantern/story.ts`, `lines.ts`): the lift-off lines, the dock's cold open (the watch skips sixteen hours), the first pulse, the reveal, the radio, the Heart's lines, the ending (the Thousand pour out of LONGWATCH's lamp and gather into a face of light; they can stop the countdown at the Heart, but the star dims: a fleet has followed the broadcast). Music borrows existing tracks until recordings arrive (the mine, the spell engine, the hunters' drive, the dive, the shared boss theme).

**Chapter Select**: its window (the Lantern in space, the skiff, the pulse rippling out).

**A fix for every chapter:** a dialogue line said before the HUD is listening (a cold open spoken during the level's create) is sent again when the HUD reports ready. Chapter 11's cold open lost its first line to this; earlier chapters were only lucky with their timing.

## Playtest notes (headless Chromium)

- The 3D pass costs about 0.5-1 ms of CPU a frame in headless Chromium (6-27 draws, 3,000-27,000 triangles in the level; more in THE CROSSING). The phone's `?autobench=1` hasn't run yet.
- Playing it found and fixed: the dialogue box missing in the cold open (above), the roll landing on the ghost alien in a practice run, the gate's ring and the shell's wall drawn in front of the doorway, the reveal's first zoom (0.6) outrunning the lightmap (now 1.0, with the eye doing the rest), THE LEAP's speed bled away by the motor (now ballistic), a wall of uncarved tiles in front of the tube, the crossing's rider picture missing outside Chapter 5 (Ben now rides below deck).
- Reachability tests found four level bugs: the hull blister's climb a row too high, its cracked plate and the crane's shutter walled inside solid rock, the doorway through the shell solid halfway.
- The full QA sweep passed at all three sizes (desktop, phone, small): about 1,200 screenshots with no text issues and no page errors, and random play at all 119 checkpoints and boss fights (Chapter 11's included) with no failures. One flag on the way was a long sweep's screenshot landing on Chapter Select's CLEARED! stamp, which sits over its card on purpose; the text check now skips texts marked as overlays.
- Not tuned by people yet: the pulse's beat (`CH11_STORY.pulseEvery`), the machines (`config/lantern.ts`), the crossing's density (`config/crossing.ts`), LONGWATCH's health and multipliers (`config/longwatch.ts`).

## What's not built (cut or left for later)

- The camera swinging round corners (the plan's cut list): the eye's moves (pull-backs, the reveal, the leap, the boss's stages) do that job.
- Outlines on 3D objects (toon shading alone), except the skiff since the owner's drawing of it (below).
- Per-form ride specials in THE CROSSING (every form gets the same guard; the bolt takes its ride colour).

## How to test

See PROGRESS.md, "How to test the latest chapter".

## Later: the owner's skiff

The owner sent a turnaround of the skiff (front, side, back, top) and an angled render; both are in `docs/art-refs/` (`skiff-turnaround.webp`, `skiff-render.webp`). The ribbed hull made in code is replaced by a 3D model of that design (DECISIONS.md, "The owner's skiff"):

- **The model** (`scenes/level/lantern/world/skiff/`): a cream and teal shuttle about 12 units long. A lofted hull with a blunt nose and chin grille, a cabin with the wraparound windscreen, a side window and a skylight, two engine pods high on the tail (a fan in each intake, stepped nozzles), swept wings with amber lamps on the tips, intakes under the wing roots, lamps on the nose's cheeks, a hatch in the tail, six landing legs (cream covers on the middle pair). `model.ts` is geometry only (tested in Node); `paint.ts` paints the atlas; `Skiff.ts` puts it together with its ink outline (`three/inkHull.ts`), the legs and the exhaust.
- **THE CROSSING:** seen from behind, engines burning cyan; the legs fold away as it climbs off the pad. Shown at 0.4 of full size so its wings clear the rings.
- **The dock:** standing on its legs on the deck behind the lane, turned a little toward the eye, engines idling.
- **Chapter Select:** Chapter 11's card draws the new ship side-on.
- **Cost:** two draws for the ship (paint and ink), two more for the legs while they are down and a sprite per engine, where the old skiff took 17; about 6,200 triangles (as many again for the ink), built once per level.
- **Tests** (`tests/skiff.test.ts`): its size and footing, no face inside out, the legs folding under the hull, the wings clearing a ring, the dock placement behind the lane, the outline pushing a box out evenly.

How to test: `?level=ch11&start=cp-crossing` (the lift-off with the legs folding, then the ride from behind) and `?level=ch11&start=cp-shell` (the skiff at the dock, left of Ben). Chapter Select's Chapter 11 card shows it small.

