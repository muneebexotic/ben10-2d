# Milestone 4 part 8: Chapter 9, Umbra (Act 3's finale)

Act 3's last chapter, in the HD cartoon look: a thunderstorm on Mount Vesper an hour before dawn. Built in one session (2026-11-28/29), together with a visual bug hunt over the earlier chapters (the first section).

Chapter 9's new characters are original designs painted in code (DECISIONS.md, "Act 3 / Chapter 9"): **UMBRA** (the shadow that rode in the watch inside the ghost DNA), the shades, the gloom crows, the rockers and the orreries. The family and the older aliens play the drawings the game already has; no new pictures of the show's characters were made (the cold open has UMBRA tear out of the watch face itself, and the Act 3 cliffhanger is a scene of places with the family's voices as captions).

## The visual bug hunt (before the chapter)

A QA sweep of every menu, checkpoint and HUD state at desktop and phone sizes (0 text issues, 0 page errors), then a look at every screenshot:

- **Chapter 8's back walls were striped every four tiles.** The funhouse wallpaper had a dark band baked into the bottom of each 64-px panel, and the big top's canvas a top-to-bottom gradient in each panel, so stacked panels showed a seam every four tiles across the whole funhouse, maze and big top. Both now shade across the panel only (folds and stitching in the canvas), and the funhouse's blank grey poster is a proper circus bill.
- **Chapter Select showed mystery silhouettes on open chapters.** Chapters 6 and 8 had no window art of their own, so once open they still showed a dark silhouette and a "?". They now have scenes like the others: Karachi's seafront fair at night (the Ferris wheel turning, kites, a pink palace dome) and the big top on the pier (bulbs chasing, the lighthouse beam sweeping). Chapter 9 has its own (Mount Vesper in the storm under an eclipse).
- **A locked card's "?" overlapped tall silhouettes** (Max's head on Chapter 7's card). It now sits in the window's top-left corner.
- Looked at and kept: the pale-blue silhouette Ben flickers to in Act 3 when he's hit (a deliberate, readable blink frame, DECISIONS.md), the dark lower screen on the pier (it's the pier's underside).

## What was built

**The level** (`levels/chapter9.ts`, decor `levels/chapter9Decor.ts`): 400 x 50 tiles. The coast road (the cold open), the hill path (trail lamps, shades, gloom crows, a fallen pine over a dip, the lightning pine and its card, the weather station's ruin, the porch), the caretaker's house (rockers in the hall, the stairs to a landing, a crawlspace a tile high to the attic card, the parlour), the root cellar (wine racks hiding a door and a card) and the cave under it (glow-worms, the flooded pool and its card, the old ghost wall's pocket behind shell plates, the generator and its door), the observatory's hall (a climb of iron galleries, orreries, the display case behind Upgrade's shutter, the high gallery for Wildvine) and the dome (an antechamber, then a 40-tile arena). Seven cards (album 60-66), eight checkpoints (two hidden, the boss's stages).

**HD art** (`scenes/preload/cartoon/vesper/`): four tile sets (wet hillside, the house's boards over plaster, cave rock, the observatory's tiled floor over brass), the storm (sky, low cloud, far hills with the observatory on its summit, pines, rain sheets, lightning bolts, mist, the dawn), every prop (`vesperArt.ts`: guardrail, road sign, the lightning pine, the station, the porch and house front, lamps in four looks with lit and dark frames, wallpaper with windows on the storm, wainscot, bookcases, a grandfather clock, the fireplace, armchairs, chandeliers, wine racks, barrels, glow-worms, stalactites, mine timbers, the generator, the observatory's panels, star charts, cabinets, the great telescope and its tube, the mirror, the crank, the slit's shutters, a sunbeam) and the backdrop (`scenes/level/vesper/VesperBackdrop.ts`). UMBRA's portrait is painted from his rig.

**The chapter's systems** (`scenes/level/vesper/VesperSystems.ts`, numbers in `config/vesper.ts`):
- **Light**: one function says how lit any spot is (`vesperEnv.lightAt`): lightning (everything for half a second; dimmer through the windows; none underground), lit lamps, Heatblast and his fireballs, Gwen's reveal, the sun. Shades and UMBRA are judged by it.
- **The storm**: a bolt every 5-8 s outdoors and in the dome, every 8-12 s through the windows indoors; the flash goes through `Accessibility.flashCamera` (Reduce Flashing softens it, not the light); thunder a beat later.
- **Lamps**: any hit lights one (LIT!) and it stays lit; a shade that drifts into its circle burns and backs off. LIGHTS ON for lighting every one yourself. The observatory's come on with the generator.
- **The lightning pine**: its crown crackles and a red column runs down the trunk, then the bolt.
- **The generator**: four pulls on its starter (a smash counts two, Upgrade's zap starts it at once); its door slides up and the observatory's lamps come on one after another; Max calls on the radio.
- **The pool**: an Act 3 tank (Chapter 7's water: every form swims).
- **DNA LOST** (`OmnitrixController.lose`): the ghost alien's slot goes dark and cracked on the dial (the carousel greys it, its pip is a crack, picking it says DNA LOST!), from the cold open on.

**Enemies** (`entities/enemies/vesper/brains.ts`, rigs `characters/vesper/cast.ts`): shades (see-through in the dark, IN THE DARK! when hit there; eyes flare red and they rear before a claw; solid and slow in light, burning in a lamp's circle), gloom crows (perch, rear with a red line, dive, flap back), rockers (rock faster, tipped back with red eyes, then tumble across the floor; dazed at a wall; double from behind), orreries (a planet glows red and spins up on a red arc, then flies).

**Story** (`scenes/level/vesper/story/`): the cold open (rain, steam from the engine down the road, the family's lines, the dial spinning by itself, the bolt, UMBRA unfolding out of the watch face to three times Ben's height, DNA LOST, his lines, away up the hill), GRANDPA? in the parlour (the doors slam, UMBRA takes Max: a dark halo and wisps; furniture floated and thrown on red arcs, a lunge on a red lane, lamps snuffed now and then; Ben's hits: NOT GRANDPA!; three lamps lit and UMBRA is burned out of him; GRANDPA'S BACK if unhurt; Max's lines on what UMBRA wants and fears), the generator's radio call, and music zones (the manor's theme on the hill and indoors, the mine's underground).

**UMBRA** (`entities/bosses/umbra/`, numbers `config/umbra.ts`, rig `characters/vesper/umbra.ts`): NIGHTFALL (SHADOW LASH along a red floor lane, PHASE RUSH across the dome through a red lane, THE SCREAM with its red corona and ring then SPENT, VANISH with only his eye glinting; a quarter damage in the dark), POSSESSION (into the telescope, its tube sweeping the floor; the orrery, three planets on red targets; the bookcase, toppling over a red zone; his eye glints in the one he's in; hit it to throw him out, DAZED; shades join), FIRST LIGHT (dawn; the crank opens the slit, the sunbeam burns him, the mirror throws the sun along the floor, Diamondhead's shield in the beam throws it where he faces (FIRST LIGHT); he spreads over the slit and his shard is open). Then SUNRISE!: the dome swings open, he burns down to a wisp into the floor, Max walks in, the watch turns red and counts.

**Act 3's ending** (`scenes/actEnd/VesperCliffhanger.ts`): Mount Vesper at sunrise with the family's voices, then black, the watch's hourglass growing red, a countdown from 72:00:00 and SELF-DESTRUCT SEQUENCE: ARMED; Act 4's title THE OMNITRIX; ACT 3 COMPLETE with the sun rising behind the dial, the ghost alien's place on it dark and cracked.

**Shared changes:** `DroneBrain.immuneTo` (a hit that passes through, with its word); the planet projectile; the "lost" list on the Omnitrix tick; the reachability model opens the generator's door; Chapter Select's windows for Chapters 6, 8 and 9.

## How it was tested

- `npm run typecheck`, `npm run build`, `npm test` (633 tests: `tests/chapter9.test.ts`: layout, story order, the parlour's doors and lamps, the generator's door, the arena's width and machinery, the manifest, cards and achievements, every checkpoint and card reachable with the pool swum, each secret wanting its alien, human Ben able to walk to the dome, UMBRA's stages, damage rules, moves, crank, beam and mirror, the ending's cues, every pose a line names, the countdown).
- Played in headless Chromium at every section (`?at=`) and from every checkpoint: the cold open beat by beat, the parlour fight, the cave's pool (swimming works), all three boss stages.
- `npm run qa -- --fuzz` at all three sizes: 0 text issues, 0 page errors; 97 fuzz runs (every checkpoint of every chapter, Chapter 9's nine included, and every boss knocked through its phases to defeat, UMBRA's three stages included), 0 failures. A Chapter 9-only run before it found the shades and crows missing the idle animation every enemy plays as it spawns (fixed). The Act 3 ending's screenshots: sunrise, ACT 3 COMPLETE with the dark slot; the QA script's second key press skipped the countdown (the script now presses once).
- `npm run bench -- --base=7d43e14` (the main before the session): no regression at 4x and no leaks; Chapter 9's two scenes under main's heaviest. Chapter 9's rigs are painted only when it enters (they had joined every HD chapter's load). PERFORMANCE.md, "Chapter 9 check".
- Bugs found and fixed on the way: a 66-tile dome put Ben off the screen with the camera locked on the arena (now 40 tiles with an antechamber); Max vanished from the cold open (the parlour grabbed the shared actor at load; he now walks the road and is placed in the parlour when Ben nears it); the lash arm reached out at shoulder height over a floor-level danger lane (it now rakes the floor); the hidden door's disguise drew pixel tiles in an HD chapter (HD wine racks cover it and fade when it opens); the possession's shadow read as a dark wedge (now a halo with wisps); a stage retry's health rounded up onto the previous stage's edge; the generator's door wasn't known to the reachability model; brick showing in a cave pocket; a lamp in front of the fireplace; a too-dark first pass (the ambients were raised).

## How to test it

See PROGRESS.md, "How to test the latest chapter".

## What's left

- The owner's recordings for `storm`, `observatory` and `umbra`, if wanted (the chapter plays existing tracks).
- Tuning with real players: UMBRA's health and windows (`config/umbra.ts`), the shades and the light (`config/vesper.ts`), the parlour (`config/chapter9.ts`).
- Act 4 (Chapter 10, Forever Knights) is next.
