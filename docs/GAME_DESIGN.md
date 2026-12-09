# Ben 10: Omnitrix Summer (working title)

A 2D pixel-art side-scrolling action platformer based on the original Ben 10 series. Plays instantly in the browser on desktop and mobile.

Tech: Phaser 4 (4.2.x, WebGL, Arcade Physics), TypeScript, Vite, Vitest, deployed on Vercel. See CLAUDE.md for the stack rules.

## Design Pillars

1. **Instant fun:** player transforms within the first 10 seconds. No tutorial walls, teach through play.
2. **Every alien solves something:** each alien has combat AND traversal/puzzle uses. Levels are designed around switching.
3. **Chaos is content:** the Omnitrix misfiring (wrong alien) is a core feature, not a bug. It creates funny, clip-worthy moments.
4. **Nostalgia payoffs:** references, easter eggs and iconic moments from the show.
5. **Shareable:** clip export, daily challenges and duels are designed in from the start, even if built later.

## Core Loop

Explore level > hit obstacle or enemy > pick the right alien > transform > timer runs down > revert to human Ben > survive cooldown > repeat. Chapters end in a boss fight.

## Controls (desktop)

| Action | Key |
|---|---|
| Move | A/D or Arrow keys |
| Jump | Space / W / Up |
| Attack | J |
| Special ability | K |
| Cycle Omnitrix dial | Q / E |
| Transform | T |
| Pause | Esc |

Mobile (built early, in the Chapter 1 polish pass): a floating thumb stick on the left, Jump / Attack / Special on the right, and a transform button styled like the Omnitrix (tap to transform, swipe to turn the dial). Landscape only; portrait shows a "turn your phone" screen.

## The Omnitrix System

- Human Ben: weak melee, can jump, cannot do alien traversal.
- Dial through unlocked aliens with Q/E, press T to transform.
- **Transform timer:** alien lasts X seconds (by difficulty). Watch beeps and flashes red in the last 5 seconds.
- **Cooldown:** after timing out, Ben is human for Y seconds. Watch shows red.
- **Wrong transformation:** chance (by difficulty) that the Omnitrix gives a random different alien. Show a big comedic reaction ("Aw man, not this guy!"). Mid-transformation swaps misfire too, at half the chance, never into the alien Ben already is. Never during the tutorial transform, story intros or boss entrances. After a misfire the next swap is a cheap, guaranteed fix, or the first KO as the wrong alien earns time back.
- Transform effect: green flash, brief invulnerability, short camera zoom.
- Taking heavy damage as an alien can force an early revert.

## Alien Roster

| Alien | Combat | Traversal / Puzzle | Unlock |
|---|---|---|---|
| Heatblast | Fireballs, fire burst | Melt ice, rocket jump | Ch 1 |
| Four Arms | Heavy punch, ground slam | Lift/throw heavy objects, break walls | Ch 2 |
| XLR8 | Rapid strikes | Dash across gaps, run on water | Ch 2 |
| Wildmutt | Pounce, claw | Senses reveal hidden paths/enemies, wall climb | Ch 3 |
| Stinkfly | Slime shot (slows enemies) | Limited flight | Ch 3 |
| Upgrade | Eye laser, robot takeovers | Merge with machines: turrets, cabinets, doors, lifts, carts | Ch 4 |
| Diamondhead | Crystal shards | Reflect lasers, create crystal platforms | Ch 5 |
| Ghostfreak | Scare attack | Phase through walls, invisibility | Ch 5 (lost in Ch 9) |
| Grey Matter | Weak bite | Tiny size, crawl through vents, find weak points | Ch 6 |
| Ripjaws | Bite, tail whip | Fast underwater swimming (timer drains faster on land) | Ch 7 |
| Ricochet | Shell bash, rolling charge | Roll with momentum, bounce, ricochet off walls and mirrors, smash barriers | Ch 8 |
| Bramble (an original alien, Chapter 10) | Thorn lash, seed bombs | Vine swing on grapple rings, root into a shrub to hide | Ch 10 |
| ZENITH (an original giant, Chapter 12) | Sunfist, Orbit, Nova | Finale only | Ch 12 |

## Characters

- **Ben Tennyson:** player. 10 years old, cocky, funny.
- **Gwen Tennyson:** support. Starts as commentary/hints, gains spells in Ch 6 (shield, stun, reveal). Later: optional co-op player 2.
- **Grandpa Max:** mentor, Rustbucket driver, hint giver. Revealed as a Plumber in Ch 7.
- **Kevin 11:** rival. Absorbs energy and alien powers. Recurring boss; a forced alliance and playable Kevin wait for the post-game (Chapter 12's partner is IRONCROWN instead).

## Story: 4 Acts, 12 Chapters

### Act 1: The Summer Begins
- **Ch 1, Camp Crash:** Ben finds the Omnitrix in the woods. Vilgax's drones attack the camp. Unlock Heatblast. *Set piece: first transformation.* Boss: large drone.
- **Ch 2, Road Trip:** Rustbucket driving segment, Max intro. Unlock Four Arms, XLR8. *Set piece: chasing a runaway truck.*
- **Ch 3, Dr. Animo:** mutant animals at a museum. Unlock Wildmutt, Stinkfly. *Boss: giant mutant frog.*

### Act 2: Rivals and Hunters
- **Ch 4, Kevin 11:** meet Kevin at an arcade. Ally turns rival. Unlock Upgrade. *Set piece: Kevin absorbs your current alien and uses it against you.*
- **Ch 5, Bounty Hunters:** Sixsix, Tetrax and Kraab hunt Ben. Unlock Diamondhead, Ghostfreak. *Set piece: forced wrong transformation while cornered.*
- **Ch 6, Magic (Karachi):** Hex and Charmcaster. Gwen gains spells. Unlock Grey Matter. *Set piece: Grey Matter puzzle inside a spell machine (a clock tower's clockwork).*

### Act 3: Secrets
- **Ch 7, The Plumbers:** Max revealed as a secret alien cop. Unlock Ripjaws. *Set piece: underwater Plumber base.*
- **Ch 8, Cacklejack:** haunted circus. Unlock Ricochet. *Set piece: funhouse mirror maze.*
- **Ch 9, Umbra:** something that rode inside the ghost DNA escapes the Omnitrix in a thunderstorm, and the ghost alien's DNA goes with it: his slot is dark for good. *Boss: UMBRA, fighting with the moves you used to have.* (An original villain: see the Chapter 9 plan.)

### Act 4: The Omnitrix
- **Ch 10, The Iron Vigil:** castle infiltration, stealth sections. Unlock Bramble. (An original order of knights and an original alien: see the Chapter 10 plan.)
- **Ch 11, Self-Destruct:** the Omnitrix starts a countdown that could destroy the universe. Race to find its makers in the Lantern, a hollow world round a star. *Set piece: every transformation is random.* (An original cast, and the game's first chapter in 3D: see the Chapter 11 plan.)
- **Ch 12, Nightfall:** at the Lantern, where Vilgax's fleet followed the watch's broadcast. Multi-phase final boss (NIGHTFALL, his flagship; he is heard, never seen). IRONCROWN keeps his oath in an uneasy team-up. ZENITH, an original giant, unlocks for the last phase. *Set piece: kaiju-scale fight.* (An original cast: see the Chapter 12 plan.)

### Post-game
- Secret Ben 10,000 future chapter
- Kevin playable in free play
- Fusion Lab and Daily Omnitrix fully unlocked

## Act 2 plan: Rivals and Hunters

Act 2 is about Ben realising he's not the only one with power. Rivals copy him, hunters chase him, and magic is something the Omnitrix can't solve alone. By the end, Gwen becomes a real fighter.

Act 1 taught the dial one alien at a time. Act 2 attacks the player's habits: Kevin punishes leaning on one alien, the hunters punish standing still and the watch itself, and magic needs Gwen as much as the watch. Each chapter ends on a hook into the next: Kevin escapes swearing revenge, Tetrax leaves a hint about Grandpa Max, and the Act 2 ending reveals Max's secret.

### Rules for all of Act 2

- Every new alien gets a discovery moment, unique sounds, colours, music layer and title slam.
- Every chapter has secrets gated by future aliens, and new aliens open older secrets ("SECRET WAITING!").
- Misfires blocked during story moments.
- Every set piece has its own checkpoint on all difficulties.
- Boss: readable tells, switching rewarded not required, multiple phases.
- Splits, medals, achievements, card album entries, ghost runs, jokes for every new alien pair, all working for new content.
- Every chapter must pass the performance budget in docs/PERFORMANCE.md (npm run bench).

### Chapter 4: Kevin 11

**Setting.** One evening in a run-down downtown: Main Street, the GAME ZONE arcade (the arcade from the Act 1 ending, half its cabinets still dead), its laser tag arena, and under the city the abandoned subway LINE 11 and the power substation it feeds. Dusk outside turning to night; neon and arcade glow inside; the subway lit by work lights and sparks. Theme `city`, music: `arcade` (bouncy chiptune), `subway` (dark, driving), `kevin` (boss).

**Story beats.**
1. **Cold open** (picks up from the Act 1 cliffhanger). The Rustbucket is parked on Main Street; ROADBREAKER fried its alternator and Max needs the night to fix it. Gwen: Ben will find trouble. Ben finds the GAME ZONE.
2. **Meet Kevin.** A lonely kid in a two-tone shirt holds every high score in the place ("KEV"). He knows Ben from the news ("THE KID WITH THE WATCH"), shows off his own trick (he touches a cabinet, drinks its power, throws it as a bolt), and Ben is thrilled: someone else like him. Kevin: "WANNA SEE SOMETHING REALLY COOL?"
3. **Chaos together.** Kevin dumps stolen power into the arcade's breaker: every game turns on at once, free credits for everyone... and the arcade's animatronic mascot band, the TOKEN TOONS, wakes up wrong. Kevin follows Ben as an AI buddy for the first half of the chapter: he fights alongside (absorbing from cabinets, throwing bolts), cheers, trash-talks, and reacts to each alien ("THE FIRE GUY! DO THE FIRE GUY AGAIN!"). The player should like him.
4. **Upgrade.** Kevin's surge overloads the LASER LAIR (the laser tag arena): the doors seal and the tag turrets start firing real lasers. Ben is pinned behind cover, every alien he picks gets lit up, and the watch finds new DNA. Upgrade flows across the floor into the nearest turret and turns it on the others. Kevin watches through the glass and goes quiet: "YOU CAN BECOME... A MACHINE?"
5. **The high score.** Kevin dares Ben to beat his SUMO SLAMMERS record. Upgrade merges into the cabinet: a short playable mini-game. Win and Kevin's smile slips ("YOU CHEATED. WITH THE WATCH."); lose and he gloats. Either way: "I KNOW A PLACE WITH WAY MORE JUICE."
6. **Line 11.** An abandoned subway line ("THEY CLOSED LINE 11 BEFORE I WAS BORN. THE THIRD RAIL'S STILL LIVE."). Kevin drains the third rail; the station goes dark bank by bank, and he gets greedier with every gulp: "WITH YOUR WATCH WE COULD RUN THIS WHOLE TOWN." / "THAT'S NOT WHAT IT'S FOR." / "...SAYS WHO?"
7. **The turn (set piece).** In the substation Kevin finally asks for the watch, and takes what he can: he grabs Ben and absorbs whatever alien Ben is (if Ben is human, Kevin's surge sets the watch off and absorbs that). Ben reverts, the stolen alien's dial slot goes dark ("DNA STOLEN"), and Kevin turns into a twisted purple copy of it and fights Ben with its powers. Beat the copy and the DNA blows back into the watch; Kevin, overloaded, flees down the tunnel: "I'VE GOT A TASTE NOW, TENNYSON."
8. **The chase down the power line.** Kevin is the enemy now: he runs ahead, drains the work lights, flings sparks and overcharges the maintenance robots.
9. **Boss: KEVIN 11** in the substation's main hall.
10. **Ending.** Kevin blows all the stolen power out, de-powered and furious, and escapes on a passing train: "THIS ISN'T OVER, TENNYSON! NEXT TIME I'M TAKING ALL OF IT!" Gwen and Max arrive. Gwen: "SO. MAKE A NEW FRIEND?" Ben: "WORST. PLAYDATE. EVER." Max: "SOME PEOPLE SEE POWER AND ONLY WANT MORE OF IT. REMEMBER THAT." Kevin stays a recurring rival (Act 3 return, the forced team-up in Chapter 12).

**Level sections** (about 425 x 40 tiles, left to right):

| Section | What happens | Checkpoint (densities) |
|---|---|---|
| Main Street (0-38) | Opening cinematic, storefronts, a card on a rooftop sign (flight or a rocket jump) | none |
| GAME ZONE (38-112) | Meet Kevin, the breaker, TOKEN TOON animatronics with Kevin as a buddy; cabinets, prize counter, skee-ball, the claw machine (Grey Matter card), the band stage (Wildmutt's hidden door card) | GAME ZONE (Easy, Normal) |
| LASER LAIR (112-162) | Sealed in, turrets go live, Upgrade's discovery, turret takeover, a dead lift to a catwalk card, a dead security shutter out | LASER LAIR (all) |
| HIGH SCORE ALLEY (162-200) | The SUMO SLAMMERS cabinet challenge (card + achievement), GAME OVER cabinets against a mascot ambush, stairs down | HIGH SCORE (Easy, Normal) |
| Rosewood Station (200-262) | Platforms over the live track bed, track-bots, transit turrets, trains roaring through (horn and headlight first), Kevin drains the third rail | ROSEWOOD STATION (Easy, Normal) |
| The maintenance line (262-300) | Upgrade drives a maintenance cart along the live rail and rams the barricade at the end | MAINTENANCE LINE (all) |
| The turn (300-334) | Kevin absorbs Ben's alien and fights with it | THE TURN (all) |
| Power depot (334-388) | Kevin hostile: sparks, overcharged track-bots, lifts and shutters, a cracked wall (Four Arms card), the security laser (Diamondhead card), the sealed room (Ghostfreak card) | POWER DEPOT (Easy, Normal) |
| Kevin 11's arena (388-424) | The substation's main hall, two tesla coils, scaffolds | KEVIN 11 (all) |

**Enemies.**

| Enemy | Behaviour | Best answer |
|---|---|---|
| TOKEN TOON mascot | Lumbering animatronic: raises its cymbals with flashing eyes (the tell), then smashes the floor (a short shockwave each way) | Anyone; Upgrade takes it over |
| Laser turret | Fixed. A laser sight sweeps onto Ben and locks (the tell), then a three-shot burst. Laser tag turrets in the arena, transit security turrets in the subway | Upgrade merges in and uses it; anyone can wreck it |
| Track-bot | Wheeled maintenance robot: revs its grinder in a shower of sparks (the tell), then charges along the floor. Overcharged by Kevin later: faster, leaves a short electric trail | Jump it and hit its back; Upgrade takes it over |
| Spark | Kevin's spare power, flung at Ben after the turn: a crackling wisp that drifts closer, flashes, then zaps | Anything; Heatblast and Upgrade from range |
| Kevin's copies | The turn and the boss | Switch aliens |

Upgrade's takeover makes every machine enemy (mascots, turrets, track-bots, and Vilgax's drones in older chapters) a bomb: merge in, it shakes with green circuitry, then blows up and hits everything around it.

**Alien unlock: Upgrade** ("LIVING TECH. MACHINES ARE HIS PLAYGROUND."). Black liquid-metal body with green circuits and one round eye.
- **J: eye laser.** An instant beam (hold to keep firing, every fourth beam is a triple). Machines take extra.
- **K: MERGE.** He melts into a fast puddle that slides along the floor (untouchable while flowing). Into a machine prop: he possesses it. Into a machine enemy: takeover. Into nothing: he pops back up.
- **Swap-in:** a splash of nanites that shorts out every machine enemy nearby.
- **Possession** (the alien timer keeps running; K ejects):
  - Turret: aim and fire (J), the turret takes the hits for him.
  - Arcade cabinet: GAME OVER! The screen blasts a cone of pixels (damage and stun), then the cabinet is spent.
  - SUMO SLAMMERS cabinet: the mini-game.
  - Security shutter: it rolls up for good (only Upgrade opens these).
  - Lift: rides up and stays up.
  - Maintenance cart: drive it along its rail (it rams enemies and barricades).
  - Tesla coil (boss arena): discharge it into Kevin.
- Discovery: the LASER LAIR, forced (never a misfire), NEW DNA DETECTED card, a glitch-boot title slam, digital sound set and a chiptune-arpeggio music layer. Kevin's reaction seeds the turn.

**Mini-game: SUMO SLAMMERS.** A 30-second retro bout on the cabinet's screen against KEV's sumo: mash ATTACK to push the meter, and when KEV raises his arms (the tell) press SPECIAL to sidestep his big shove for a swing toward the ring edge. Three rounds, each harder. Win all three to beat KEV's high score: a holo card and the NEW HIGH SCORE achievement. Works on touch (tap the right half to push, the left to sidestep). Freezes the level while it runs.

**Set piece: the turn.** Covered above. Mechanically: Kevin's copy uses the copied alien's attack set at copy level II, the copied alien is locked on the dial until the copy is beaten, and the watch is recharged by the story so the player always has something else to switch to. Checkpoint on every difficulty.

**Boss: KEVIN 11.** He copies the aliens Ben uses; the more Ben relies on one alien, the stronger Kevin's copy of it gets, so switching often is the counterplay.
- **Reliance** per alien: damage that alien deals Kevin plus time spent as it in the fight; it decays while Ben uses something else. Reliance sets the copy level: I, II or III. A **copy meter** under the boss bar shows every alien's icon with Kevin's copy level in pips, so the player can see the problem building.
- **Phase 1, COPYCAT (100-60%).** Base Kevin throws bolt volleys and tries an absorb lunge (if it catches Ben transformed, Kevin copies that alien one level higher and drains alien time). Every so often he scans Ben (a beam connects for most of a second: the tell) and becomes a purple copy of Ben's current alien at its reliance level, using that alien's attacks for a while: copy-Heatblast fireballs (II: a spread, III: plus a fire pillar), copy-Four Arms leap slams with shockwaves, copy-XLR8 telegraphed dashes, copy-Wildmutt pounces on a target marker, copy-Stinkfly flying slime volleys, copy-Upgrade possessing the coils.
- **Damage rules** (pure, unit-tested): the copied alien does little to its own copy (60% at I, 40% at II, 20% at III, "PERFECT COPY"); any other alien does full damage; the first hit from a different alien soon after he copies is OUT OF SYNC (a stagger and extra damage). Human Ben's punches do normal damage and parry his bolts.
- **Phase 2, OVERCHARGE (60-25%).** Kevin drains the coils: telegraphed arcs sweep the floor (striped danger band, then the bolt). Upgrade can merge into a coil and discharge it into Kevin (OVERLOAD). Kevin now switches between the copies of Ben's two most-used aliens himself.
- **Phase 3, KEVIN 11 (25-0%).** He absorbs every copy at once and becomes the unstable hybrid from the show, wearing a piece of each alien he copied (an arm, a wing, a flame). He uses each copied alien's attacks at its level and resists each in proportion; aliens he barely copied hurt most. Every few attacks he overloads (UNSTABLE!): open, and taking extra. The final phase is literally built from how the player fought.
- Any alien can still win; switching is just much faster. Tells are the same length on every difficulty; rests and punish windows follow the difficulty.
- Defeat: POWERED DOWN!, then the escape above.

**Secrets** (8 cards: 5 reachable in Chapter 4, 3 for later aliens).
- Reachable now: Main Street's rooftop sign (flight or a rocket jump), behind the band stage (Wildmutt's senses), the LASER LAIR catwalk (Upgrade's lift), the SUMO SLAMMERS high score (the reward), the power depot's cracked wall (Four Arms).
- For later aliens (silhouette hints): inside the claw machine (Grey Matter: "I'D HAVE TO BE TINY TO GET IN THERE"), past the substation's security laser (Diamondhead: "IF ONLY I COULD BOUNCE THAT LASER BACK"), a sealed room with no door (Ghostfreak: "NO DOOR. NO WAY IN. ...UNLESS I COULD WALK THROUGH WALLS").
- **Upgrade opens older secrets:** a dead Vilgax supply hatch by Chapter 1's crash site, the truck stop's dead garage door in Chapter 2, and the museum's security room in Chapter 3. Each chapter gains a card and shows SECRET WAITING! once Upgrade is on the dial.

**Achievements:** NEW HIGH SCORE (beat KEV's record), HOSTILE TAKEOVER (take over 15 machines), NOTHING TO COPY (beat KEVIN 11 before any of his copies reaches level III).

### Chapter 5: Bounty Hunters (plan only)

**Setting.** Silver Spur, an 1880s ghost town turned roadside attraction, at night under a full moon, and the Diamond Deep mine under it: the town's main street, the jail and the haunted hotel, the mine's rail tunnels, and a cavern of giant crystals at the bottom. One location, three hunters working it from three sides: the sky, the ground and the deep. Music: `ghosttown` (spaghetti-western chiptune), `mine` (percussive, echoing), `hunters` (boss).

**Story beats.**
1. **Cold open on Vilgax's ship** (portrait dialogue over a hologram): Vilgax, two machines down, hires professionals. **Sixsix** (armoured, jetpack, wrist blades and shoulder cannons; speaks only in clicks, subtitled "(SIXSIX SAYS SOMETHING RUDE)"), **Kraab** (a crab-armoured braggart with a claw cannon: "THE BOY'S AS GOOD AS CAUGHT, MY LORD!") and **Tetrax Shard** (a Petrosapien made of crystal, cool and honourable: "I DON'T DO THIS FOR FREE, VILGAX."). The bounty: the boy, alive, with the watch.
2. **Silver Spur.** Max wants the gold-panning tour; the town is empty, the saloon doors creak. Sixsix strikes first from the sky.
3. **Sixsix's hunt (main street).** His tracker drones paint Ben with a red targeting laser; a missile salvo follows a beat later unless Ben breaks line of sight behind a building or kills the drone. He lands for short duels (fast blade combos, then back into the sky).
4. **Ghostfreak.** Sixsix's energy net drags Ben into the old jail cell and seals it; no alien can break the bars without destroying the net's generator outside. The watch finds new DNA: **Ghostfreak** phases through the bars and the wall. He must feel slightly wrong: whispered lines in the corner of the screen ("LET ME OUT... LET ME STAY..."), the screen glitching when he arrives, and moments where he resists switching back (at timeout, a chance that he holds on for a second or two with a whisper: "NOT YET..."). Foreshadows Chapter 9.
5. **The haunted hotel.** Ghostfreak's showcase: locked rooms he phases through, Sixsix's drones that lose him while he's invisible.
6. **Kraab's hunt (the mine).** Kraab burrows (a crack line races along the floor toward Ben: the tell) and erupts claw-first; his claw cannon charges with a long glow. Mine carts (Upgrade drives them), dynamite crates (fire sets them off and opens cracked rock), falling rocks with dust tells.
7. **Diamondhead.** At the bottom of the mine Ben falls into the crystal cavern; Kraab's cannon charges on one side, Tetrax blocks the other. The watch reads the crystals: **Diamondhead** reflects Kraab's blast straight back at him (REFLECTED!). Tetrax notices: "A PETROSAPIEN? ...INTERESTING."
8. **Set piece: the forced misfire while cornered.** All three hunters corner Ben on the mine's lift platform. Ben picks the obvious answer to block the volley and the watch, scripted, misfires anyway (the one deliberate break of the "story moments never misfire" rule, and the only one in Act 2): the wrong alien, a beat of comedy (Kraab: "HA! IT'S A DUD!", Sixsix's laughing clicks), then 15 seconds to survive with it before the FIX swap comes back. The misfire is picked so it can be survived with skill (Ghostfreak phasing through the volley, XLR8 outrunning it), and the IMPROVISED! bonus is the intended clip. Checkpoint on every difficulty.
9. **Boss: THE HUNTERS** in the crystal cavern and up through the mine head.
10. **Ending.** Kraab is buried in a cave-in up to his eyestalks, Sixsix crashes into the water tower, and Tetrax, beaten, sees Ben spare Kraab and refuses the bounty: "A WARRIOR WITH HONOR. VILGAX DID NOT TELL ME THAT." Leaving, he says one more thing: "ASK YOUR GRANDFATHER WHERE HE LEARNED TO FIGHT LIKE THAT." (Act 3 setup.) Vilgax's hologram rages over the rubble. Last beat: the dial clicks to Ghostfreak on its own for a frame, and a whisper: "SOON..."

**Level sections:** the RV at the town gate > main street (Sixsix's hunt, cover between buildings) > the jail (Ghostfreak's discovery) > the haunted hotel (phase walls, invisibility, the drones) > the mine head and rail tunnels (Kraab's hunt, carts, dynamite) > the deep shafts > the crystal cavern (Diamondhead's discovery, crystal platforms, the laser puzzle) > the lift (the forced misfire) > the hunters' arena. Checkpoints on every difficulty at the jail, the crystal cavern, the lift and the boss.

**Enemies.** Tracker drones (Sixsix's: hover, paint Ben for a missile salvo; killing one breaks the lock), crab-bots (Kraab's: scuttle in, burrow and pinch; shelled, flip them), crystal sentries (Tetrax's: crystal spikes that fire shard volleys; Diamondhead absorbs shards to recharge), plus hazards: missiles with ground markers, falling rocks, dynamite, the mine's security lasers.

**Alien unlocks.**
- **Diamondhead** ("ROCK SOLID. LITERALLY."): J fires crystal shards; K raises a crystal shield that reflects lasers and shots back (hold to face it); Up+K grows a crystal platform where he aims (two at a time, they shatter after a while); swap-in: crystal spikes erupt around him. Traversal: crystal platforms over gaps and up shafts; puzzles: reflect security lasers onto receivers to open gates. Strongest against the hunters' lasers and missiles; weak to smash.
- **Ghostfreak** ("SOMETHING IN THE WATCH IS WATCHING YOU."): J lashes with his chest tentacles; K phases (intangible: through phase walls, enemies and shots, unable to attack; standing still while phased turns him invisible and enemies lose track); he floats down slowly; swap-in: a scream that frightens enemies for a moment. The wrongness: whispers, glitches, the hesitant revert.
- Both get discovery moments, sounds, colours, music layers and title slams (Diamondhead's name shatters in like glass; Ghostfreak's fades in backwards and twitches).

**Boss: THE HUNTERS** (multi-phase, each falls differently).
- **Phase 1: Kraab** on the cavern floor. A shelled front (like the brute: only smash breaks it), burrowing ambushes with crack-line tells, and the claw cannon (Diamondhead reflects it for big damage). Sixsix strafes in now and then. **Falls:** the cavern ceiling comes down on him (a Four Arms throw or a reflected blast into the cracked pillar speeds it up).
- **Phase 2: Sixsix** in the air up the mine head. He flies, paints Ben and fires salvos; Stinkfly's flight, Diamondhead's platforms and Heatblast's or Upgrade's range reach him; slime or a reflected missile damages his jetpack. **Falls:** the jetpack sputters and he crashes into the water tower.
- **Phase 3: Tetrax**, an honourable duel on the mine head. Crystal on crystal: Diamondhead's shards barely scratch him, Four Arms' smash cracks him, fire heats his crystal for a combo. He telegraphs every strike with a crystal glint. **Falls:** at low health he yields (not killed), and the ending plays.
- Switching rewarded: each hunter has a weakness a different alien exploits; any alien can finish the fight slowly.

**Secrets.** For later aliens: a mouse hole in the saloon wall (Grey Matter), the flooded lower shaft (Ripjaws), a mine-cart loop only a rolling ball survives (Ricochet, Chapter 8). New aliens open older secrets: Diamondhead reflects Chapter 4's substation laser, Ghostfreak walks into Chapter 4's sealed room, and each adds one more: Ghostfreak phases into the museum's sealed exhibit vault (Chapter 3), Diamondhead reflects the jammer's beam onto a hidden receiver (Chapter 1).

**Achievements (plan):** REFLECTED (send 25 shots back as Diamondhead), BOO! (frighten 20 enemies as Ghostfreak), CLUTCH MISFIRE (survive the forced misfire without taking a hit), BOUNTY VOID (beat the Hunters).

### Chapter 6: Magic (Karachi)

The story, characters, Gwen's arc, Grey Matter, the Spell Engine and the boss are the original plan's; the owner moved the chapter to **Karachi, Pakistan** (DECISIONS.md, Milestone 4 part 5). Stylised pixel art inspired by real places, never exact replicas.

**Why the Tennysons are in Karachi.** The cold open shows a port crane lowering the Rustbucket off a cargo ship at Karachi Port at dusk. Max: "AN OLD NAVY FRIEND OWED ME A FAVOR. A BERTH ON A CARGO SHIP, NO QUESTIONS ASKED." Ben: "WE SHIPPED AN RV ACROSS AN OCEAN AND NOBODY THINKS THAT'S WEIRD?" The navy friend is the first thread of the Act 3 reveal: the Plumbers' underwater base sits in the Arabian Sea off Karachi, and the ending's call comes from there. **Hex** is touring his magic show here because the **Charms of Bezel** are on loan to a travelling exhibition, ANCIENT WONDERS, set up in a tent on the seafront.

**Setting and route** (one night, west to east across the city; each place inspired by, not a copy of, a real one):

| Section | Inspired by | What happens |
|---|---|---|
| The fair | Sea View / Clifton beach at night | A seafront fun-fair: camel and horse rides, balloon sellers, chai and bun kebab stalls, a Ferris wheel, kites, the sea breeze, and THE GREAT HEXO's big tent next to the ANCIENT WONDERS exhibition |
| The pink palace | Mohatta Palace, Clifton (pink sandstone, domes, arches, jharokha balconies, gardens) | Hex's rented manor. The Rustbucket rams its gate. Enchanted armour in the halls; Gwen learns SHIELD |
| The library wing | Frere Hall (Gothic arches, a painted ceiling, tall shelves) | Floating books, gargoyles; Gwen learns STUN |
| The old basements | The palace's cellars and a hidden tunnel under the old city towards Kharadar | Hex's illusions, hidden passages; Gwen learns REVEAL. Charmcaster's warded cage: Grey Matter. Then the tunnel (vents, rocklings, Max with a fire extinguisher) |
| The Spell Engine | The clock mechanism inside a stone clock tower inspired by Merewether Tower | Grey Matter's puzzle in the gears and pendulum of the clock itself |
| THE TOWER WRAP | The clock tower's outside | A climb around the tower in 3D: the tower turns as Ben circles it (below) |
| The tower top | Night skyline: the port cranes, the harbour lights, the city | HEX AND CHARMCASTER |
| The harbour | Keamari / the waterfront looking out at the Arabian Sea | The Act 2 ending |

**Landmarks and respect.** Mosques, Mazar-e-Quaid and other religious or national monuments appear only as distant skyline silhouettes (Mazar-e-Quaid's white dome lit at night, a single-dome mosque), never as a battleground, a magic site or anything that can be hit, damaged or stood on. Battlegrounds and magic sites are civic places: the fair, the palace, the library, the clock tower, the port, and the Manora lighthouse across the harbour, whose beam sweeps the tower top. No real graveyards, tombs or shrines anywhere (the "catacombs" are cellars and a tunnel). Signs are in English and romanised Urdu; no Urdu script is drawn (the pixel font has none, and invented script is never used).

**Karachi flavour in play, not just backdrops.** Hand-painted truck art and colourful buses, rickshaws and chingchis, kites in the sky, crows on wires, the sea breeze (Stinkfly drifts with it on the beach), a busy evening crowd that scatters when trouble starts, chai dhabas, street-food carts and shop signs. **Mr. Smoothy is replaced in this chapter by street-side chai and juice stalls** (the same pickup: a cup of chai or a glass of fresh juice). Some Sumo Slammers cards hide in Karachi spots (a camel's saddle, a kite stuck on a palace dome, the top of a truck-art bus...).

**Side characters** (original, short warm lines in English with light romanised Urdu, always clear from context or subtitled): **Rauf the chai-wala** at the fair ("CHAI PEE LO, BHAI! (HAVE SOME TEA!)"), **Rafiq the rickshaw driver** who knows the "haunted pink palace" ("EVERYONE SAYS IT'S HAUNTED, YAAR. ...YOU'RE GOING IN? SHABASH!"), and **Zain**, a kid who is a huge fan of "the kid with the watch" ("BEN BHAI! IS IT REALLY YOU? DO THE FIRE GUY!").

**Music** with a local flavour on top of the chiptune style: `fair` (qawwali-style handclaps, a harmonium-like lead, dhol rhythm), `manor` (harpsichord in a minor key with a sitar-like lead), `engine` (clockwork ticks and a slow pendulum bass), `hex` (the boss: dhol and a driving lead).

**Story beats.**
1. **Cold open:** the Rustbucket swung ashore at Karachi Port, then Sea View at night. The family at the fair (Max's chai, Gwen's guidebook, Ben's bun kebab). THE GREAT HEXO's show: Hex, the "great magician", makes the exhibition's Charms of Bezel float into his tent "for the finale". His niece **Charmcaster** grabs them for real; the crowd scatters, her rocklings tumble out of the tent, and Hex's spell animates the fair (kites dive-bomb, the balloon seller's balloons float off). In the chaos one Charm skids to Gwen's feet and glows for her.
2. **Grandpa Max's bigger role.** Rafiq points them to the pink palace; Max drives the Rustbucket through its gate (a short ramming cinematic) and comes in with them. He handles himself too well (a fire extinguisher against rocklings, knowing which runes not to touch): "GRANDPA, WHERE'D YOU LEARN THAT?" / "...THE NAVY." He holds the stairs in the boss fight.
3. **Gwen becomes a fighter (Milestone 5).** Gwen follows as a companion (the Kevin buddy system from Chapter 4, rebuilt for support): she throws a small mana bolt at enemies near her now and then, and the player calls her spells, each with its own cooldown.
   - **Shield** (G): a bubble around Ben that blocks shots for 3 s.
   - **Stun** (Up+G): a mana burst that stuns enemies around Ben.
   - **Reveal** (Down+G): a circle of true sight around Ben for a few seconds: hidden doors, invisible enemies, illusory floors (they vanish) and hidden ones (they appear), and the real Hex among his illusions.
   - Touch: a Gwen button with the same hold-for-radial picker as the Omnitrix. Her HUD portrait shows the three spells and their cooldowns. She learns them one by one: shield in the halls, stun in the library, reveal in the basements.
   - She is support, not a second protagonist: her bolts are weak, spells help but never win a fight alone, and she never blocks Ben's view, shots or the touch controls (she trails behind Ben, draws behind him, and fades out of the thumb zones).
4. **Grey Matter.** In the basements Charmcaster seals Ben in a warded cage built to hold monsters; the bars are too close for anything the watch has. New DNA: **Grey Matter** walks out between the bars.
5. **Set piece: the Spell Engine.** Hex reaches the clock tower and starts the Engine in its clockwork to drain the Charms (and Gwen, through the Charm that chose her). Grey Matter crawls in through a vent and solves a puzzle inside the clock itself: gears to turn, mana pipes to reroute, the pendulum to time, wards to switch off in the right order. Gwen holds the transformation open ("I'LL KEEP YOU SMALL! HURRY!"), so the timer is paused inside: the puzzle is about thinking, not the clock. Solvable on touch and readable on a phone, with hints that kick in after being stuck for a while. Checkpoint on every difficulty, and at each of its two halves on Easy.
6. **THE TOWER WRAP (3D set piece).** The Engine jams and Hex flees up the outside of the tower. Ben climbs after him on ledges spiralling around it, and the tower **turns** as he goes: the side he's on faces the camera, the far side curves away out of sight, the skyline wheels past behind. Gargoyles, rocklings rolling down the spiral, wind gusts from the wind Charm, the lighthouse beam sweeping across. Easy to grasp (it's a climb), and it looks like nothing else in the game.
7. **Boss: HEX AND CHARMCASTER** on the tower top.
8. **Act 2 ending cliffhanger.** The Charms are safe; Gwen keeps the one that chose her. At the harbour, packing up, a strange device in Max's jacket beeps; Max steps away to the water's edge to answer it: "THIS IS TENNYSON. ...MAGISTER, I'M RETIRED." Ben sees a badge he doesn't recognise. Then ActEndScene for Act 2: MEANWHILE..., deep under the Arabian Sea off Karachi, a sealed base powering up, a signal with Max's name on it; PLUMBERS flashes on a screen. ACT 3: SECRETS. **ACT 2 COMPLETE** is an event: the nine aliens of Acts 1 and 2 slam onto the dial, every chapter's best rank and time count up, fireworks over the harbour, and a share line (copied, or the phone's share sheet).

**Level sections:** the fair > the palace gate (the Rustbucket rams it) > the great hall (enchanted armour, Gwen's shield) > the library wing (floating books, gargoyles, Gwen's stun) > the basements (illusions, hidden passages, Gwen's reveal) > Charmcaster's cage (Grey Matter's discovery) > the tunnel to Kharadar (vents, rocklings, Max) > the Spell Engine (the puzzle) > THE TOWER WRAP > the tower top (the boss). Checkpoints on every difficulty at the cage, the Engine, THE TOWER WRAP and the boss.

**Enemies.** Rocklings (Charmcaster's: small rolling stone creatures that curl up and bowl at Ben), stone golems (big, slow, a slam with a long tell; weak spots Grey Matter can analyse), enchanted armour (a round shield in front, needs a smash or a hit from behind), gargoyles (stone while still and invulnerable, swoop when they wake), Hex's illusions (decoys that pop on contact; Gwen's reveal or Wildmutt's senses find the real one), and at the fair, kites Hex has bewitched (they dive at Ben; fire or a hit cuts their string).

**Alien unlock: Grey Matter** ("SMALL BODY. BIGGEST BRAIN IN THE GALAXY."): J is a weak bite; K is ANALYZE: a scan that marks an enemy's or boss's weak point for a few seconds (weak points take triple damage from any alien, so analyse, then swap to Four Arms or Heatblast and hit it: a designed swap combo); he fits through vents and gaps a tile high and jumps very high for his size. Discovery moment, sounds, colour, music layer and title slam (his name assembles itself letter by letter like an equation).

**Boss: HEX AND CHARMCASTER** (three phases).
- **Phase 1: Charmcaster** summons rocklings and golems and hurls spell bags; Gwen's stun interrupts a summon.
- **Phase 2: Hex** with the staff: each Charm of Bezel he holds is a different attack (fire, lightning, stone, wind), each with its own tell; Grey Matter's analyse shows which Charm is powering the next spell, so the right alien can counter it (Stinkfly over the stone wave, Diamondhead reflecting the lightning).
- **Phase 3: both**, Hex splitting into illusions while Charmcaster shields him; Gwen's reveal finds the real Hex, her shield blocks his big spell, and Max holds the stairs against the rocklings.
- Switching and Gwen's spells are rewarded, never required: any alien can win.

**Milestone 5 work in this chapter.** Gwen's companion and spells (above; also usable in replays of Chapters 1-5 once earned, as a Settings option that defaults to OFF so old routes stay as designed), Max in the field, and the deferred Chapter 1 intro cameos (Gwen: "GREAT, NOW YOU'RE EVEN MORE ANNOYING.").

**Secrets.** For later aliens: the palace's flooded cellar (Ripjaws), a corridor of heavy doors only a rolling battering ram opens (Ricochet, Chapter 8), the overgrown garden's high balcony (Wildvine's grapple). Grey Matter opens older secrets: Chapter 3's vent card (already waiting), Chapter 4's claw machine, Chapter 5's saloon mouse hole.

**Achievements:** SPELLBOUND (call 30 of Gwen's spells), BIG BRAIN (land 10 weak-point hits after an analyse), THE ENGINE ROOM (solve the Spell Engine without a hint), ACT 2 (finish Act 2, secret).

## Act 3 plan: Secrets

Act 3 is about the secrets the summer has been keeping: Grandpa Max's past (Chapter 7), the thing hiding behind a clown's smile (Chapter 8), and the thing hiding inside the watch (Chapter 9). Act 1 taught the dial, Act 2 attacked the player's habits; Act 3 changes the ground under the player's feet: water that has to be swum, a ball that has to be rolled, and finally an alien that leaves the dial for good. Each chapter ends on a hook into the next: Kevin escapes the Plumber base with a stolen badge and a Magister warns Max of "something stirring on the roads ahead"; Cacklejack's last laugh wakes something in the Omnitrix; Ghostfreak's escape sends the family looking for the watch's maker (Act 4).

**Act 3 is the season premiere.** It opens with the game itself changing: halfway down a Plumber elevator under Keamari harbour, the pixel world resolves into an HD cartoon one, and Act 3 stays that way.

### Rules for all of Act 3

Act 2's rules all carry over, unchanged:

- Every new alien gets a discovery moment, unique sounds, colours, music layer and title slam.
- Every chapter has secrets gated by future aliens, and new aliens open older secrets ("SECRET WAITING!").
- Misfires blocked during story moments.
- Every set piece has its own checkpoint on all difficulties.
- Boss: readable tells, switching rewarded not required, multiple phases.
- Splits, medals, achievements, card album entries, ghost runs, jokes for every new alien pair, all working for new content.
- Every chapter must pass the performance budget in docs/PERFORMANCE.md (npm run bench).

New for Act 3:

- **HD cartoon presentation, chapter-scoped.** Every Act 3 chapter is drawn in an HD cartoon style made in code: bold clean outlines, cel shading, rich gradients, dynamic lighting, smooth animation, expressive poses and juicy effects. It covers everything in the chapter: Ben, Gwen, Max, Kevin, every alien, NPCs, enemies, the boss, backgrounds and parallax, props, water, bubbles and light shafts, transformations, explosions, pickups, the HUD and the Omnitrix dial, dialogue, the chapter's pause, game over and results screens. The chapter draws at the screen's own resolution (a render scale of up to 3x the 640x360 game frame; positions, physics and level design stay in game pixels) and uses its own textures and rendering paths, swapped in when the chapter starts and back out when it ends, so **Chapters 1 to 6 keep their exact pixel look and behaviour**. The screens shared by every chapter (title, Chapter Select, Training, ALIEN FILES, EXTRAS) stay pixel art.
- **Character art rule (Act 3; replaces any earlier rule that kept the pixel sprites or forbade redraws, for Act 3 only).** Ben, Gwen, Max, Kevin and every alien that appears in an Act 3 chapter are redrawn as fully animated HD cartoon characters that keep their established identities from this game: silhouettes, proportions, faces, outfits, colours and Omnitrix details. Pixel sprites are never reused, upscaled, smoothed, traced or outlined in an Act 3 chapter. Characters are articulated rigs (parts painted with vector shapes, posed by a skeleton, animated every frame), with every animation their gameplay needs (idle, movement, jumping, falling, landing, swimming, attacks, abilities, damage, defeat, transformations) plus expressive story poses for dialogue and cinematics. Each character has one manifest in `src/config/cartoon/`; an optional replacement sprite sheet in `public/assets/licensed/<character>/` is used instead, without code changes, when present. The game always ships with complete cartoon art; `docs/ART_COVERAGE.md` lists every animation and any gap.
- **A new way to move per chapter.** Chapter 7 swims, Chapter 8 rolls and bounces, Chapter 9 loses an alien and has to manage without it.

### Chapter 7: The Plumbers

**Setting.** One night under the Arabian Sea off Karachi. Keamari harbour (the Act 2 ending's quay, still pixel art), a hidden Plumber elevator under an old navy jetty, the descent through the sea (where the game turns HD), and **PLUMBER BASE ARABIAN DEEP**: a sealed Plumber outpost on the sea floor, built in the 1970s, mothballed for twenty years, and woken by the signal at the end of Act 2. Its docking ring, the flooded maintenance ring, the reactor, the open sea around its hull, the pump hall, the containment block, and the moon pool where its submarines used to dock. Ambient light: the base's emergency blues and reds, its lamps waking section by section, bioluminescence and light shafts from far above. Music: `deep` (the base: sonar pings, a pulsing synth bass, glassy arpeggios), `opensea` (outside the hull: airy pads and slow whale calls), `deepmaw` (the boss), and an Act 3 title sting.

**Why there.** Act 2 ended with a call for Max ("THIS IS TENNYSON. ...MAGISTER, I'M RETIRED.") and a sealed base powering up under the sea with his name on its screen. The base woke because its prisoner did: its containment is failing. It called the last Plumber on its roster within a thousand miles.

**Story beats.**
1. **The jetty (pixel).** Midnight at Keamari. Max walks Ben and Gwen down an old navy jetty to the water ("STAY CLOSE. AND DON'T TOUCH ANYTHING."). He presses his gold badge to a rusted bollard; a green scan line reads it (TENNYSON, MAX / MAGISTER, RETIRED), the jetty's deck slides apart and a glass elevator rises out of the sea, dripping. Gwen: "THAT IS NOT NAVY STUFF."
2. **The descent (the transition, one continuous shot).** The capsule sinks; the camera rides down with it past the waterline into the dark pixel sea. Below, the base's beacon pings. Each ping is a ring of green light, and where it passes, the world resolves: blocky water breaks into squares that scatter, and smooth gradients, light shafts, fish and kelp flood in behind them. The family resolves too: Ben's, Gwen's and Max's pixel bodies break apart into squares, the squares are pulled into clean drawn shapes, ink lines draw on and colour floods in. They react (Ben stares at his hands: "WHOA. DO YOU GUYS FEEL... SHARPER?" / Gwen: "EVERYTHING LOOKS... DIFFERENT." / Max: "THAT'S THE BASE'S SCANNER. FIRST TIME'S ALWAYS A LITTLE WEIRD."). The camera pushes in as the base below lights up lamp by lamp, its dome, towers and docking arms emerging from the dark, fish scattering. On the capsule's roof, for one beat, a figure in silhouette grins (Kevin, stowed away).
3. **ACT 3: SECRETS** slams in (a season premiere title: ACT 3 stamps, SECRETS ripples in like water, CHAPTER 7: THE PLUMBERS under it), then the capsule docks.
4. **The docking ring (HD from here).** The base wakes as the family walks in: lights thud on section by section, holograms boot. Max's reveal: "THE PLUMBERS. INTERSTELLAR LAW ENFORCEMENT. I WAS ONE OF THEM FOR THIRTY YEARS." / Ben: "MY GRANDPA'S A SPACE COP?!" / Gwen: "THE NAVY. RIGHT." Max finds his old locker (his Plumber blaster; his armour "SHRANK"). The base's sentries don't recognise him ("INTRUDER." / "TENNYSON, MAX. CODE SEVEN SEVEN ALPHA!" / "CODE EXPIRED."): the first fight. Gwen walks with Ben through the ring.
5. **The split.** At the control hub Max and Gwen stay to bring the base's systems back ("GWEN, WITH ME. BEN, FIND THE REACTOR. AND DON'T TOUCH ANYTHING."). From here they talk to Ben over the intercom, and the systems they wake (lights, doors, pumps) light up around him.
6. **The flooded ring.** Half the maintenance ring is under water. Human Ben swims (with a breath meter, air bubbles from vents and air pockets under the ceiling), currents from burst pipes push him around, pressure doors only open when the water on both sides is level, jelly mines drift, zapper eels coil in the dark water and Deepmaw's escaped crew (fishbowl grunts) guard the dry rooms. A shadow on the far side of a window: Kevin, heading for the reactor.
7. **The reactor (set piece).** Kevin, at the base's reactor, drinking it in: "ALL THIS ALIEN TECH... AND NOBODY USING IT." He takes everything; the base goes dark, red emergency lights come on, the intercom shouts CONTAINMENT FAILURE, and Kevin blasts a bulkhead and runs for the escape pods ("THANKS FOR THE RIDE, TENNYSON!"). The sea pours in, the chamber seals, and Ben is trapped in a room filling with water.
8. **Ripjaws (the discovery).** Human Ben, out of air in the dark: the breath meter empties, the picture narrows, bubbles stop. The Omnitrix lights the water green (NEW DNA DETECTED, from the base's xenobiology archive next door), and **Ripjaws** tears out of the transformation like a torpedo, smashing through the chamber's glass into the open sea. His name forms out of water and splashes apart.
9. **The open sea.** Ripjaws' showcase outside the hull: the base lit up behind him, coral and kelp, a whale-sized shadow passing above, intake vents that suck, gnasher swarms, a card in a coral cave. He swims back in through the moon pool's intake into the pump hall.
10. **The pump hall (the base's systems).** With Max and Gwen on the intercom, Ben brings the pumps back one by one: each console drains one room and floods another, changing the hall's whole layout. Ripjaws rules the flooded rooms but drains fast on land; the dry rooms want legs. Switching is the fast way through.
11. **The containment block.** Open cells (cameo silhouettes of old prisoners), the crew and the sentries, and Max catching up with his blaster. Cell 7 is empty: "DEEPMAW." / "WHO'S DEEPMAW?" / "A PIRATE. HE SANK FOURTEEN STARSHIPS IN THE ANDROMEDA SPRAWL. IT TOOK SIX PLUMBERS AND A VERY BIG NET TO PUT HIM IN THERE. I WAS ONE OF THE SIX."
12. **Boss: DEEPMAW** in the moon pool.
13. **Ending.** Max drops the moon pool's containment field and Deepmaw is back in stasis. A Magister calls by hologram (MAGISTER KORR): "THE ARABIAN DEEP IS SECURE, TENNYSON?" / "IT IS NOW." / "AND THE BOY WITH THE OMNITRIX?" / "...HE'S WITH ME." / "THEN KEEP HIM SAFE. SOMETHING IS STIRRING ON THE ROADS AHEAD." The base's camera shows an escape pod surfacing far above, and Kevin waving a stolen Plumber badge. Ben: "SO. GRANDPA'S A SPACE COP." Gwen: "AND YOU'RE STILL A DORK." Max: "WHO WANTS A SMOOTHIE? THE BASE HAS A MACHINE."

**Level sections** (about 500 x 76 tiles; the jetty and the descent at the far left, the base along the sea floor):

| Section | What happens | Checkpoint (densities) |
|---|---|---|
| Keamari jetty and the descent (0-34) | The opening: the jetty, the elevator, the transition, ACT 3: SECRETS, docking | none |
| Docking ring (34-96) | The base wakes, Max's reveal and locker (card), the sentries' lockdown, Gwen with Ben, the split | DOCKING RING (all) |
| Flooded ring (96-176) | Swimming with breath, air pockets, burst-pipe currents, pressure doors, jelly mines, zapper eels, grunts; Kevin glimpsed; a card behind a current | FLOODED RING (Easy, Normal) |
| The reactor (176-206) | Kevin drains the reactor, the blackout, the flood; the sealed chamber; Ripjaws' discovery | THE REACTOR (all) |
| The open sea (206-290) | Ripjaws outside the hull: currents, intake vents, gnashers, the coral cave card, the rolling alien's secret | THE OPEN SEA (Easy, Normal) |
| Pump hall (290-372) | Three pump consoles that drain and flood the hall's rooms, pressure doors, a card in a drained tank, the Wildvine secret | PUMP HALL (all), PUMP HALL: TANK 3 (Easy) |
| Containment block (372-444) | Cells, the crew, sentries, Max with his blaster, Cell 7 | CONTAINMENT (Easy, Normal) |
| The moon pool (444-500) | DEEPMAW in three stages (each a hidden checkpoint: retries start at the stage you died in) | THE MOON POOL (all), DRY DOCK, THE MAELSTROM (hidden) |

**Swimming and the base's water (the chapter's new movement).**
- Water in the base is a set of **tanks**: room-sized bodies of water whose level can change (pumps drain and flood them, a breach fills one). Below a tank's surface everything swims; at the surface Ben can jump out.
- **Swimming:** left/right and up/down swim (the stick on touch), JUMP is a stroke upward and a jump out at the surface, and doing nothing drifts down slowly. Every form swims in its own way (`config/swim.ts`): Ripjaws is a torpedo; XLR8 is quick and still runs on the surface; Wildmutt dog-paddles; Stinkfly's wings are soaked; Four Arms and Diamondhead sink and stride along the bottom (high, floaty jumps); Upgrade sinks slowly; Ghostfreak drifts as if the water weren't there; Grey Matter is small and slow. Heatblast hates it: he swims slowly in a cloud of steam and his fire comes out as weak steam bolts.
- **Breath:** human Ben has about 10 s of air (more on Easy); aliens with lungs a little more; Ripjaws, Ghostfreak, Upgrade and Diamondhead don't need any. A ring of bubbles shows what's left; air pockets under ceilings and bubble vents refill it. Out of air, he loses a heart every couple of seconds until he surfaces or breathes. Ripjaws' unlock happens at the end of a breath.
- **Currents:** jets from burst pipes and intake vents push swimmers (shown with streaks and bubbles); heavy walkers on the bottom barely feel them, Ripjaws can swim against them.
- **Pressure doors:** a door between two tanks opens only when the water on both sides is level (a gauge on the door shows the difference); a pump console or a valve wheel (Four Arms turns it, Upgrade powers it) levels them.
- **The base's systems:** consoles that wake a section (lights, doors, pumps). Any attack hits a console's big button; Upgrade merges into one to run it at once. Max and Gwen wake the rest from the control hub as the story goes.
- **Ripjaws' timer drains faster on land** (x2.5), shown by a water drop on the dial that empties; any water stops the fast drain at once.
- Older chapters' water stays deadly for everyone else; there Ripjaws can swim in water and mutagen, which opens the three cards waiting since Chapters 3, 5 and 6.

**Enemies.**

| Enemy | Behaviour | Best answer |
|---|---|---|
| Plumber sentry | The base's security drone in lockdown: its scan light sweeps and turns red on Ben (the tell), then a stun beam. Flies in air and water | Upgrade takes it over; anything wrecks it |
| Fishbowl grunt | Deepmaw's crew: a fish in a diving suit with a water-filled fishbowl helmet. Winds up a harpoon throw (the tell). Break the helmet and it flops helplessly until it crawls back into water | Anything; a smash or fire cracks the bowl |
| Zapper eel | Coiled in the water; it glows and crackles (the tell), then a shock ring through the water around it | Hit it out of water, Ripjaws' bite, Diamondhead's shield |
| Jelly mine | Drifts in the water and pulses; touch it and it stings, hit it and it pops (a chain of them pops together) | Shots from range |
| Gnasher swarm | A school of little fish that circles, then darts at Ben in a line (the tell: the school bunches up and turns) | Ripjaws, area attacks |

**Alien unlock: Ripjaws** ("KING OF THE DEEP. A FISH OUT OF WATER."). A pale grey fish-man with a huge jaw of fangs, a lure on his head, fins and gills, a black and white wetsuit with the Omnitrix on his chest, and a powerful tail for legs.
- **J: bite.** Hold to chomp; every third is a lunging CHOMP. In water the lunge carries him forward.
- **K: tail whip.** A spinning slap that hits all round him and knocks shots away; in water it fires him off as a torpedo (RIP DASH) that bites through a line of enemies.
- **In water:** the fastest thing in the game, in any direction, with momentum. **On land:** he hops on his tail, slower and floppier, and the Omnitrix drains x2.5 (gasping: "NEED... WATER..."). Any water, even a puddle-deep tank, fixes it.
- **Swap-in:** a burst of water out of nowhere that knocks everything around him back.
- Discovery: the flooded chamber at the end of Ben's breath (never a misfire), NEW DNA DETECTED, a title slam made of water, an underwater sound set and a deep, rolling music layer.

**Boss: DEEPMAW** (an original villain). A giant alien anglerfish of a pirate: a huge round body, a cavern of a mouth, a glowing lure on a stalk, a captain's coat in rags and the broken stasis collar of Cell 7. He talks ("THIRTY YEARS IN A FISHBOWL, TENNYSON! THE FOOD WAS TERRIBLE!"). Max holds the moon pool's pump console in the booth above the arena and drains or floods it between stages; Gwen is with him and can still SHIELD Ben from the booth.
- **Stage 1: LIGHTS OUT** (the moon pool flooded and dark). Only his lure glows: dynamic light in the dark. He drifts the lure as bait, then the lure flares and freezes (the tell) and the jaws lunge out of the dark along a red line; he also spits lure flashes (a bright pulse that stuns; Reduce Flashing softens it). Hitting the lure stuns him and opens his mouth to damage. Ripjaws is the natural fit; Diamondhead's shield reflects the flash; Four Arms on the bottom can grab him as he passes.
- **Stage 2: HIGH AND DRY** (Max drains the moon pool). Deepmaw flops onto the deck and fights on his fins: tail slams with shockwaves, a rolling chomp across the floor, belly flops (a shadow marks where). On land he's slower and his lure dims; land aliens shine and Ripjaws drains fast. Every so often he dives for the drain grate and the water surges back (FLOOD WARNING).
- **Stage 3: THE MAELSTROM.** He rips the moon pool's hatch open: the sea pours in as a whirlpool. The current pulls everything toward his mouth in the middle while the water rises and falls; debris spins past; he swallows what the current brings and spits it back. Swimming against it (Ripjaws), walking the bottom (Four Arms, Diamondhead) or hitting him from range all work.
- Retrying starts at the stage you died in. Tells are the same length on every difficulty; rests and punish windows follow the difficulty. Any alien can win; switching is faster.
- Defeat: RECAPTURED!, then the ending.

**Secrets** (7 cards: 5 reachable in Chapter 7, 2 for later aliens). Reachable now: Max's locker in the docking ring, behind a burst-pipe current in the flooded ring, the reactor's catwalk, the coral cave outside the hull, the drained tank in the pump hall. For later aliens: a rolling chute only a ball survives (Ricochet, Chapter 8: "IF ONLY I COULD ROLL THROUGH THERE..."), a grapple point high in the pump hall's shaft (Wildvine: "WAY UP THERE... I'D NEED A VINE"). **Ripjaws opens older secrets:** Chapter 3's mutagen vat, Chapter 5's flooded lower shaft and Chapter 6's cistern (each card already waiting there).

**Achievements:** FISH OUT OF WATER (KO 5 enemies as Ripjaws on dry land), ALL SYSTEMS GO (wake every console in the base), DEEP BREATH (cross the flooded ring as Ben without running out of air), BAIT AND SWITCH (stun Deepmaw by hitting his lure as three different forms in one fight).

### Chapter 8: Cacklejack

**Original characters.** Chapter 8's villain, his acts, its enemies and its new alien are this game's own characters (as DEEPMAW was in Chapter 7), not the show's: the ringmaster **CACKLEJACK** fills the plan's circus villain, and **RICOCHET** is the alien who rolls. The old ids in earlier chapters' secrets now point at Ricochet. DECISIONS.md has the reasons.

**Setting.** A Plumber transport flies the Rustbucket home from Karachi and drops the family at **Driftwood Bay**, a seaside boardwalk town on the US coast, on the one night **CACKLEJACK'S CIRCUS OF FRIGHTS** has pitched its tent on the pier. The boardwalk, the midway, the funhouse and its mirror maze, backstage among the wagons, the rigging high over the ring, and the big top. Night, strings of coloured bulbs, fog rolling off the sea, the lighthouse beam sweeping through it. Music (the owner's recordings, like Chapter 7's): `midway` (a wonky calliope in a minor key), `bigtop`, `cacklejack` (the boss); until they arrive the chapter plays existing tracks.

**Why there.** Korr's warning at the end of Chapter 7 ("SOMETHING IS STIRRING ON THE ROADS AHEAD"). The Plumbers have been tracking a circus whose audiences walk out grey, shaking and unable to remember being scared. Max wanted a quiet night off. He doesn't get one.

**Story beats** (dialogue is the game's own).
1. **Cold open (the boardwalk).** The transport lowers the Rustbucket onto the boardwalk. People stream past from the pier, grey as ash, saying nothing. Gwen: "THEY LOOK LIKE SOMEBODY UNPLUGGED THEM." Max: "THE PLUMBERS HAVE A FILE ON THIS CIRCUS. A FAT ONE." Ben smells funnel cake.
2. **The midway.** Carnival games, a carousel, a test-your-strength bell, and townsfolk sitting grey on the benches. CACKLEJACK's voice rolls over the speakers. On his stage he shows what he eats: a scream, pulled out of a man as a wisp of light and swallowed ("FEAR IS THE ONLY SNACK THAT NEVER GOES STALE!"). His strongman, **IRONJAW**, scoops up Max and carries him into the big top. At the back of the crowd, in full colour among the grey faces, Kevin watches with his hands in his pockets, laughs at the scream, and is gone (nobody notices; a seed for later).
3. **The funhouse.** A clown-mouth door. Inside, Gwen is pulled into a mirror by **THE TANGLE**, a contortionist whose limbs stretch like taffy. Ben is alone.
4. **The spinning barrel: RICOCHET (the discovery).** The funhouse's barrel spins up and its doors slam; the walls close in, studded with spikes. Every alien Ben picks is thrown about. The Omnitrix finds new DNA (the Plumber base's scanner gave it a sample) and Ben curls into **RICOCHET**, an armoured ball that smashes out through the barrel's door. His name bounces off the screen's edges.
5. **The funhouse rolling course.** Ricochet's showcase: kicker ramps, pinball bumpers, bounce pads, a loop-the-loop, break-away walls only a fast roll smashes, a clown-mouth slide.
6. **The mirror maze (set piece).** Mirrors show reflections that lie. A reflection that moves differently is a hole (walk through it); a mirror that lights up pink is Gwen's spell showing a door; angled mirrors send a rolling ball off at a right angle, and a chain of them is the only way up to the maze's heart. Some reflections step out of the glass to fight (**reflections**: dark copies of Ben that strike back when he strikes). At the heart, Gwen in a mirror; smash it and she's free, and walks with Ben.
7. **Backstage and the rigging.** The wagons, the cages, the climb into the rigging over the ring, IRONJAW on watch and the cage with Max in it, hanging over the ring.
8. **Boss: CACKLEJACK** in the big top.
9. **Ending.** Cacklejack deflates with a shriek across the tent. The fear he ate pours back out over the town, and the colour comes back to Driftwood Bay. Max drops into the safety net. As Cacklejack crawls away he laughs his last laugh, and the Omnitrix answers it: it turns Ben into **Ghostfreak on its own**, for a breath, and Ghostfreak whispers ("SOON."). Ben, back, stares at the watch. Gwen: "DID YOUR WATCH JUST DO THAT BY ITSELF?" Max says nothing for a long moment (the hook into Chapter 9).

**Level sections** (about 420 x 50 tiles, HD):

| Section | What happens | Checkpoint (densities) |
|---|---|---|
| The boardwalk (0-34) | The cold open, the Rustbucket, the pier gate | none |
| The midway (34-110) | Booths, the carousel, the strength tester (card), grey townsfolk, Cacklejack's stage, IRONJAW takes Max | THE MIDWAY (all) |
| The funhouse (110-140) | The clown mouth, Gwen taken, the spinning barrel, Ricochet's discovery | THE BARREL (all) |
| The rolling course (140-212) | Kicker ramps, bumpers, bounce pads, the loop, break-away walls, the slide; a card on the loop's crown | THE LOOP (Easy, Normal) |
| The mirror maze (212-290) | Lying reflections, lit doors, angled mirrors up to the heart, reflections that fight; Gwen freed | THE MIRROR MAZE (all), THE HEART (Easy) |
| Backstage and the rigging (290-366) | Wagons, cages, the shooting gallery (Upgrade's card), the climb, IRONJAW's watch | BACKSTAGE (Easy, Normal) |
| The big top (366-420) | CACKLEJACK in three stages (each a hidden checkpoint: retries start at the stage you died in) | THE BIG TOP (all), THE HIGH WIRE, THE BIG HEAD (hidden) |

**Rolling (the chapter's new movement).**
- **RICOCHET rolls.** K curls him into a ball (K again uncurls). Rolling builds speed slowly and keeps it: there is little friction, turning around takes time, and he goes on rolling when the stick is let go. Fast enough, he hurts whatever he rolls into (damage grows with speed) and smashes break-away walls and cracked walls. Hitting a wall at speed he **ricochets** off it (BONK!) with most of his speed. Jump while rolling is a bounce, higher than any jump; landing from height he bounces again, and **pressing Jump just as he lands** is a PERFECT BOUNCE that goes higher each time (three in a row is the top). Down in the air is a SHELL DROP that smashes what's under him.
- **The funhouse's toys** work for everyone but best for a ball: **bounce pads** (trampolines), **bumpers** (pinball bumpers that kick anything away with a DING), **kicker ramps** (a fast roll launches up and over), **the loop** (fast enough, the ball goes round it; too slow, he drops out), **angled mirrors** (a ball bounces off at a right angle; a beam does too), **break-away walls** (only a fast roll or a smash).

**Enemies** (all original).

| Enemy | Behaviour | Best answer |
|---|---|---|
| Grinner | A clown goon: holds a cream pie up and back (the tell: a red arc), then lobs it. A splat slows Ben | Anything; a roll bowls them over |
| Jack-in-the-box | Sits on the floor; when Ben is near the crank turns and the tune speeds up (the tell: the box shakes, the lid bulges), then a boxing glove springs out along the floor. Hit it during the wind-up and it jams | A hit during the tune; Diamondhead's shield |
| Balloon hound | A balloon animal that drifts, stretches (the tell) and swoops in a line. Pops in one hit into a puff of fear gas | Shots from range |
| Stilt walker | A tall clown on stilts with a sweeping kick. Knock out a stilt (a low hit, a roll) and he topples, open to anything | Ricochet, low attacks |
| Reflection (the maze) | A dark copy of Ben out of a mirror: it strikes a beat after Ben does (the tell: it copies his wind-up) and shatters | Strike when it isn't copying you |

**Alien unlock: RICOCHET** ("CURL UP. BOUNCE BACK."). An original alien: a stocky, round-backed armoured creature (copper shell plates with teal seams, a pale grey hide, short legs, broad three-fingered hands), who curls into a perfect ball.
- **J: shell bash.** Hold for a chain of forearm-shell bashes; every third is a full-body SHELL SLAM. Rolling, J is a SPIN BOOST (a burst of speed).
- **K: curl and roll** (above). **Swap-in:** he arrives already curled, at full speed, bowling through whatever is in front.
- Heavy: sinks in water (rolls along the bottom), barely flinches.
- Discovery: the spinning barrel (never a misfire), NEW DNA DETECTED, a title slam whose letters ricochet off the edges of the screen, a metallic boom and rattle sound set, a bouncing music layer.

**Boss: CACKLEJACK** (an original villain): a tall, thin ringmaster with a porcelain-white painted face that never stops grinning, a crooked top hat with a jack-in-the-box spring inside it, a coat of purple and acid-green diamonds, and long gloved fingers. He feeds on fear (the bigger the scare, the bigger he grows) and talks in showman's patter. Max hangs in a cage over the ring; Gwen fights beside Ben and can still SHIELD him.
- **Stage 1: FEAR GAS** (the ring floor). He springs about the ring on the spring in his hat, lobs fear-gas pies (clouds that hurt and slow) and drops jack-in-the-boxes that wind up and punch along the floor. After every trick he takes a bow and laughs at the crowd: the moment to hit him.
- **Stage 2: THE HIGH WIRE.** He takes to the trapeze rig: IRONJAW stamps along the ring floor throwing kettlebells (shockwaves where they land), THE TANGLE swings from the trapezes and grabs whoever is under her (a long red stretch first: the tell), and Cacklejack swings across overhead dropping pies. Bounce pads at the ring's edge throw Ben (and a ball, very high) up to the platforms; knocking the acts off the rig drops Cacklejack's guard.
- **Stage 3: THE BIG HEAD.** He blows himself up into a giant balloon of his own face that fills the ring and pushes everyone to its edges. Its mouth opens to laugh on a beat (the tell: the lips quiver and a red glow inside): the valve deep in its throat is the target. Shots fly in; a rolling ball that goes in bounces round the inside of the head like a pinball, and pops it from inside.
- Retrying starts at the stage you died in. Tells are the same length on every difficulty; rests and punish windows follow the difficulty. Any alien can win; switching is faster.
- Defeat: THE SHOW'S OVER!, then the ending.

**Secrets** (7 cards: 6 reachable in Chapter 8, 1 for a later alien). Reachable now: the strength tester's bell (a smash), the carousel's roof, the loop's crown (a ball fast enough), behind a lying mirror, the heart of the maze, and a rigged fair game backstage (Upgrade merges into the shooting gallery and wins). For a later alien: the top of the big top's pole (Wildvine: "THE TOP OF THE TENT... IF I HAD A VINE"). **Ricochet opens older secrets:** Chapter 5's mine-cart loop, Chapter 6's corridor of heavy doors and Chapter 7's rolling chute (each card already waiting there).

**Achievements:** PINBALL WIZARD (ring 20 bumpers as Ricochet), PERFECT BOUNCE (three perfect bounces in a row), THROUGH THE LOOKING GLASS (find every lying mirror in the maze), STANDING OVATION (pop the big head from inside).

### Chapter 9: Umbra

**Original characters.** Chapter 9's villain and enemies are this game's own (as DEEPMAW and CACKLEJACK were): the thing that breaks out of the watch is **UMBRA**, a living eclipse who rode inside the ghost DNA all summer, and its shades, gloom crows, rockers and orreries are the game's own. The plan's beats (the watch losing an alien for good, the possession, the dome at dawn, "the alien you used to be") stay; DECISIONS.md has the reasons.

**Setting.** The Plumber transport's coast road, a thunderstorm, an hour before dawn. The Rustbucket breaks down at the foot of a hill under the abandoned **Mount Vesper Observatory**: the coast road, the hill path up through the pines, the old caretaker's house, its cellar and the cave under the hill (the observatory's generator), the observatory's instrument hall, and the dome with its great telescope. Rain, wind, lightning that turns the whole world white for a heartbeat, and, at the end, the first sun of the morning. Music: the existing tracks until the owner's recordings arrive (the manor's harpsichord on the hill and in the house, the mine's echo in the cave, the shared boss theme).

**Why there.** Korr warned of something on the roads; Chapter 8's last laugh woke something in the watch. The watch has been glitching since the circus. The storm finishes the job.

**The new movement: managing without.** Act 3 gave Ben a new way to move per chapter; Chapter 9 takes one away. **The ghost alien's DNA is lost for good** at the start of the chapter: his slot on the dial goes dark (DNA LOST) for every chapter from 9 on. Replays of Chapters 1 to 8 keep him (the summer as it was), so no older secret is ever locked out. What he did, the chapter makes the player do another way: walls he walked through hide crawlspaces, cracks and ball gates; enemies that can't be seen need **light**.

**Light (the chapter's mechanic).** UMBRA's shades are only solid in light. Light comes from lightning (every few seconds a flash lights the whole world for a moment; Reduce Flashing softens it), **lamps** (trail lamps, house lamps: light them with fire, or hit their switch; Upgrade powers a fuse box; a lit lamp stays lit and its circle is safe), Heatblast (he is a walking lamp, and his fireballs light what they pass), Gwen's REVEAL, and at the end the sun. Wildmutt's senses show shades in the dark but can't make them solid. In the dark a hit passes through a shade (IN THE DARK!).

**Story beats** (dialogue is the game's own).
1. **Cold open (the coast road).** Rain, the Rustbucket steaming with its hood up. Max: the alternator, again. Gwen spots the observatory up the hill (a phone). The watch's dial spins on its own and stops on the ghost alien's slot ("NOW."); lightning hits the watch; something tears out of the watch face and unfolds: UMBRA, a tall shadow with an eclipse for a head and the night sky inside it. Ben is thrown flat; the dial's ghost slot cracks and goes dark: **DNA LOST**. UMBRA: "ALL SUMMER IN THAT WATCH, BEN. LISTENING. THANK YOU FOR THE STORM." / "I'LL TAKE IT FROM HERE." He drifts up the hill and the observatory's windows go dark one by one. Max: "STAY TOGETHER. AND STAY IN THE LIGHT."
2. **The hill path.** The family climbs through the storm. Shades in the dark, gloom crows in the trees, trail lamps to light, a lone pine the lightning keeps hitting. Gwen walks with Ben (her spells work as in Chapters 6 to 8).
3. **The caretaker's house.** Dark rooms, rocking chairs that charge, the attic, the parlour.
4. **Set piece: GRANDPA?** In the parlour UMBRA slips into Max ("THE OLD MAN HAS SUCH A LOUD MIND."). The doors seal; Max's eyes go white-green and shadow smokes off him; he throws the furniture at Ben and lunges. Ben can't hurt him (every hit: NOT GRANDPA!). The parlour's three lamps are the way: each one lit loosens UMBRA's grip (Max staggers); all three lit and UMBRA is burned out of him and flees through the floor. Gwen's REVEAL pins the shadow for a moment. Max comes round ("...WHY IS EVERYBODY STARING AT ME?") and knows what UMBRA wants (the watch, every alien in it) and what it fears: the sun. Dawn is an hour off, and the dome has the biggest mirror in the state; the observatory's power comes from a generator in the old mine under the hill. Checkpoint on every difficulty.
5. **The cellar and the cave.** Through the cellar into the mine under the hill: glow-worm ceilings, a flooded pool, a wall the ghost alien could have walked through ("A WALL I COULD HAVE WALKED THROUGH. ONCE."). The generator: hit its starter (Upgrade merges in and starts it at once); the lamps come on up the shaft and the observatory's door opens.
6. **The observatory.** The instrument hall: possessed brass orreries flinging planets, shades between the lamps, the climb to the dome.
7. **Boss: UMBRA** under the dome.
8. **Ending.** The sun burns UMBRA down to a wisp that slips into a crack in the floor and is gone (Act 4 carries the thread); the ghost DNA does not come back. Max: "SOME THINGS DON'T COME BACK, BEN." The diary's last page opens ("I AM NOT A PART OF YOU, BEN. I NEVER WAS."). Then the watch turns red and starts counting. **Act 3 ending:** the cliffhanger (the watch face, counting down: SELF-DESTRUCT ARMED) and ACT 3 COMPLETE as an event like Act 2's (every alien so far slams onto the dial, the ghost alien's slot dark; every chapter's best counts up; a share line), then ACT 4: THE OMNITRIX.

**Level sections** (400 x 50 tiles, HD):

| Section | What happens | Checkpoint (densities) |
|---|---|---|
| The coast road (0-38) | The cold open, the lightning, DNA LOST | none |
| The hill path (36-112) | Lamps, shades, gloom crows, the lightning pine (card), the weather station ruin | THE HILL PATH (all) |
| The caretaker's house (112-182) | The hall and its rockers, the attic crawlspace (card), the parlour: GRANDPA? | THE HOUSE (Easy, Normal), THE PARLOUR (all) |
| The cellar and the cave (182-252) | The hidden door (card), glow-worms, the flooded pool (card), the old ghost wall (card), the generator | THE CAVE (Easy, Normal) |
| The observatory (252-326) | The instrument hall, orreries, the display case (Upgrade, card), the high gallery (Wildvine, card) | THE OBSERVATORY (all) |
| The dome (326-387) | The antechamber, then UMBRA in three stages in a 40-tile arena (each a hidden checkpoint) | THE DOME (all), POSSESSION, FIRST LIGHT (hidden) |

**Enemies** (all original).

| Enemy | Behaviour | Best answer |
|---|---|---|
| Shade | A living shadow with two pale eyes. In the dark it drifts close, untouchable; its eyes flare red (the tell) and it claws. In light it's solid and slow, and a lit lamp's circle burns it | Light: Heatblast, lamps, lightning; Gwen's reveal |
| Gloom crow | A crow with smoke for wings. Perches, then rears and dives along a red line | Shots from range, Stinkfly |
| Rocker | A possessed rocking chair: rocks faster and faster (the tell), then charges across the floor and tumbles; stunned against a wall | Jump it, hit it from behind; Four Arms throws it |
| Orrery | A possessed brass orrery: one planet glows red and spins up (the tell: its throw drawn as a red arc), then it's flung and bounces | A smash; Diamondhead's shield bats the planet back |

**Boss: UMBRA** (an original villain): a tall shadow with no legs, its cloak fraying into smoke, the night sky moving inside it, an eclipse for a head (a black disc in a white-violet corona) with one crescent eye of Omnitrix green, and in its chest a cracked green shard: the ghost DNA it stole. It fights with the moves the player used to have, aimed at Ben. Gwen fights beside Ben; Max calls from the radio.
- **Stage 1: NIGHTFALL** (the dark dome, lightning through the slit). SHADOW LASH (an arm stretches across the floor along a red line, then snaps), PHASE RUSH (it goes see-through and dashes through Ben along a red line), THE SCREAM (its corona flares red, then a ring of sound; a shield blocks it), VANISH (gone, only the eye glinting now and then; lightning, Wildmutt's senses and Gwen's reveal find it). It's only solid in light: in the dark hits do little (IN THE DARK!); after the scream it's spent and open.
- **Stage 2: POSSESSION.** It sinks into the dome's furniture: the great telescope swings its tube across the floor (a red sweep first), the orrery flings planets, a bookcase topples (a red zone). Its eye shows which one it's in; hit that one to throw it out (it's dazed: double damage). Shades join.
- **Stage 3: FIRST LIGHT.** Dawn. Max on the radio: open the dome. Hit the crank (Four Arms turns it fastest; Upgrade merges in and runs the motor) and the slit opens wider and a beam of sun falls into the dome. UMBRA burns in it. The big mirror on its stand throws the beam along the floor when hit (it sweeps the way it was hit); Diamondhead's shield reflects the beam where he faces (FIRST LIGHT achievement). UMBRA tries to cover the slit with its own body (the beam narrows, the dome dims): its shard is open underneath.
- Retrying starts at the stage you died in. Tells are the same length on every difficulty; rests and punish windows follow the difficulty. Any alien can win; switching is faster.
- Defeat: SUNRISE!, then the ending.

**Secrets** (7 cards: 6 reachable in Chapter 9, 1 for a later alien). Reachable now: the top of the lightning pine (flight, a rocket jump or a wall climb), the attic crawlspace (Grey Matter), behind the cellar's hidden door (Wildmutt's senses or Gwen's reveal), the bottom of the flooded pool (Ripjaws, or a deep breath), the old ghost wall (a ball through its gate), the observatory's display case (Upgrade's shutter). For a later alien: the high gallery (Wildvine: "WAY UP THERE... I'D NEED A VINE").

**Achievements:** LIGHTS ON (light every lamp in the chapter), GRANDPA'S BACK (free Max without taking a hit), FIRST LIGHT (burn UMBRA with sunlight reflected off Diamondhead's shield), ACT 3 (finish Act 3, secret).

## Act 4 plan: The Omnitrix

Act 4 is about the watch itself. Act 3 ended with it counting down (SELF-DESTRUCT SEQUENCE: ARMED, 72 hours). Its maker is somewhere out in the stars, and the family needs a way to find him before the clock runs out. Act 1 taught the dial, Act 2 attacked habits, Act 3 changed the ground; Act 4 makes the watch the problem: what it is, who made it, who wants it.

### Rules for all of Act 4

- Act 3's rules hold (HD look, original new characters painted in code, the family and the older aliens playing the drawings the game already has, every new alien with its discovery, sounds, music layer and title slam, secrets for older aliens, checkpoints per set piece, the performance budget).
- The countdown is on the watch's HUD from Chapter 10 on (story time, not a fail timer): each chapter's cold open says how long is left.

### Chapter 10: The Iron Vigil

**Original characters.** Chapter 10's order of knights, its villain, its enemies and its new alien are this game's own (as Chapters 7 to 9's were): **THE IRON VIGIL** (an order of knights who followed a falling star across the ocean four hundred years ago, found a crashed starship on a tidal island and built their keep over it; their armour and blades are forged from its hull), their Grand Marshal **IRONCROWN**, the squires, shieldbearers, arbalists and sentinels, and **BRAMBLE**, a plant creature whose seed the Vigil kept in a reliquary. The plan's beats (castle infiltration, stealth, the vine alien) stay; DECISIONS.md has the reasons. Chapter Select's title for Chapter 10 is THE IRON VIGIL.

**Setting.** One night at low tide on the north coast: **Ravenspire Keep**, a castle on a sea stack reached by a causeway the sea covers twice a day. The cliff road (the Rustbucket), the causeway, the outer bailey and its sea wall, the cloister garden (overgrown by the reliquary's seed), the great hall, the vault in the wreck under the keep (the stone gives way to the starship's teal-lit hull), the escape through the wreck's spine, and **THE STARFORGE** at the ship's heart. Moonlight, torches and lanterns, the sea on the rocks. Music: existing tracks until the owner's recordings arrive (the manor's harpsichord outside and in the halls, the mine's echo in the wreck, the shared boss theme).

**Why there.** The watch is counting down and its maker is not on Earth. Max knows one thing that can point the way home of anything built out there: **the Starglass**, a lens cut from the crashed ship's navigation crystal, kept in the Vigil's vault. The Plumbers tried for forty years to get into Ravenspire. The Vigil has heard the watch's countdown too (the watch broadcasts it) and wants the "weapon that can unmake a world" for itself.

**The new movement: stealth.** The keep is guarded, and being seen costs.
- **Sight.** Guards carry lanterns: each sees along a cone of warm light drawn on the world. Inside a cone and not hidden, a **suspicion meter** over the guard fills (a "?" that fills; faster up close and in torchlight, slower in shadow). Half full, he stops and turns to look (HUH?). Full: **"!"**, and he raises the **ALARM**.
- **How loud each form is.** Heatblast glows (seen twice as fast), Four Arms is huge (half again as fast), Grey Matter is tiny (barely), XLR8 at full speed is a blur (half), Ricochet rolling is loud; human Ben is the baseline. Bramble rooted into a shrub isn't seen at all.
- **ALARM.** The bell tolls, the ward's portcullises slam shut, its sentinels wake and reinforcements march in. The doors open again once every alerted foe in the ward is down (ALL CLEAR). Being seen is never a fail: it's a harder fight.
- **TAKEDOWN.** Any attack on a guard who hasn't seen Ben, from behind (or out of a shrub), is a silent takedown: he drops (ZZZ) in one hit, with a short freeze and a camera punch.
- **Hiding.** Hay carts, tapestries and barrels: stand in one and keep still and you're hidden. Shadows halve how fast a guard sees you. Torches go out when hit (the spot goes dark); a guard who notices walks over and relights it (WHO PUT THAT OUT?).
- **UNSEEN.** Each ward crossed without an alarm pays a bonus; the results show ALARMS and TAKEDOWNS.

**Story beats** (dialogue is the game's own).
1. **Cold open: THE JOB.** The Rustbucket on the cliff road at night, the watch counting (61 hours left). Max lays the plan out on the table like a heist board: the causeway before the tide, over the sea wall, the vault, the Starglass, out by the sea gate. Gwen: "WE'RE ROBBING A CASTLE." Max: "WE'RE BORROWING A LENS." The split: Max and Gwen take the boat round to the sea gate to open it for the escape; Ben goes over the wall alone ("YOU'RE THE SMALLEST. AND THE WATCH IS WHAT THEY WANT, SO DON'T LET THEM SEE IT."). Max and Gwen talk to him on the radio from here.
2. **The causeway.** Wet stones at low tide, rock pools, the first squires with lanterns. The stealth lessons: stay out of the light, hit from behind.
3. **The bailey.** Over the sea wall into the outer bailey: hay carts, torches on posts, patrols, an arbalist on the wall walk, a shieldbearer at the inner gate, the watchtower.
4. **Set piece: the reliquary (Bramble).** In the cloister garden, a stone reliquary holds a glass seed that has grown over the whole cloister. Ben is caught there, and the portcullises slam: three knights close in. The watch scans the seed (NEW DNA DETECTED): **Bramble** bursts out of the flagstones in a storm of thorns. Then his showcase: grapple rings on the cloister's arches, and a patrol that searches the garden while Ben stands rooted as a shrub among the real ones ("WAS THAT BUSH ALWAYS THERE?"). Checkpoint on every difficulty.
5. **The great hall.** A feast hall: banners to hide behind, chandeliers to swing from, arbalists in the minstrels' gallery, empty suits of armour along the walls (sentinels: they wake on an alarm).
6. **Set piece: the vault.** Down into the wreck: the stone becomes a starship's ribbed hull lit teal. The Starglass on its pedestal under the vault's **seeker lights** (alien beams that sweep on their own and see through hiding spots: only timing gets past them). Ben lifts the Starglass and the vault seals; every bell in the keep rings: **THE WHOLE CASTLE IS AWAKE.** Stealth in, loud out. Checkpoint on every difficulty.
7. **The escape.** Up the wreck's spine with the castle after him: knights pour in, sentinels everywhere. Gwen on the radio: the sea gate is open.
8. **Boss: IRONCROWN** in the Starforge.
9. **Ending.** Dawn at the sea gate. IRONCROWN kneels; Ben holds the Starglass to the watch and it throws a line of light up into the sky, to one star. Max: "THAT'S WHERE THE WATCH WAS MADE." Gwen: "THAT'S... REALLY FAR." Max: "THEN WE'LL NEED A RIDE." IRONCROWN, from the battlements: "THE VIGIL WILL WAIT, BOY. WE ARE VERY GOOD AT WAITING." The watch: 48 hours left. (Act 4 continues: no act ending here.)

**Level sections** (about 420 x 46 tiles, HD):

| Section | What happens | Checkpoint (densities) |
|---|---|---|
| The cliff road (0-24) | The cold open: THE JOB | none |
| The causeway (24-82) | Squires with lanterns, rocks to hide behind, the first takedowns, a rock pool (card) | THE CAUSEWAY (all) |
| The bailey (82-150) | The sea wall, hay carts, torches, patrols, an arbalist on the wall walk, the watchtower (card) | THE BAILEY (Easy, Normal) |
| The cloister (150-208) | The reliquary: Bramble. Grapple rings on the arches (card), the search | THE CLOISTER (all) |
| The great hall (208-282) | Banners, chandeliers (card), the minstrels' gallery, sentinels, a hidden door behind a banner (card), the kitchen's mouse hole (card) | THE GREAT HALL (Easy, Normal) |
| The vault (282-330) | The wreck's hull, seeker lights, the relic case (Upgrade, card), the Starglass: the alarm | THE VAULT (all) |
| The escape (330-372) | The wreck's spine, everything awake | THE ESCAPE (Easy, Normal) |
| The Starforge (372-416) | IRONCROWN in three stages in a 40-tile arena (each a hidden checkpoint) | THE STARFORGE (all), THE FORGE, STARFALL (hidden) |

**Enemies** (all original).

| Enemy | Behaviour | Best answer |
|---|---|---|
| Squire | The guard: patrols with a lantern (its cone is what sees), a short sword and a buckler. Blocks light hits from the front (CLANK!); the tell is a raised blade with a glint, then a lunge | From behind (a takedown if he hasn't seen you); heavies break his guard |
| Shieldbearer | A tower shield that stops everything from the front, shots included (and turns fireballs aside). Plants the shield, then charges along a red lane | Jump him and hit his back; Four Arms or a rolling Ricochet breaks the shield; Bramble snatches it |
| Arbalist | On the walls and galleries: a red line where his bolt will fly, then the bolt. His lantern sees along the line too | Shots from range; Diamondhead reflects; reach him and he's soft |
| Sentinel | An empty suit of star-metal armour standing in an alcove. Dormant until an alarm (or until hit): then it marches, slow and heavy, with a long halberd sweep along a red zone | A smash; Upgrade takes it over (it's a machine) |

**Alien unlock: Bramble** ("ROOTS IN. THORNS OUT."). An original plant creature: a stocky body of braided bark and moss, a head plated like a pinecone with two amber eyes, long thorny vine arms, root-toed feet, and clusters of violet berries on his back (the seed bombs).
- **J: THORN LASH.** A long-reach whip (hold to chain); every third is a **SNAG** that yanks light foes to him and tears a knight's shield away (DISARMED!).
- **K: SEED BOMB.** A berry lobbed in an arc: it sticks where it lands and bursts into thorns a beat later (damage, and foes are ROOTED for a moment). Up+K lobs higher.
- **Jump in mid-air: VINE SWING.** The vine catches the nearest grapple ring in reach (iron rings, chandeliers, banners' poles, branches) and he swings; Jump again lets go with a fling. No ring in reach: nothing to grab.
- **Down, standing still: ROOT.** He sinks his roots and becomes a shrub: no guard sees him, enemies lose track. Attacking out of a shrub is an AMBUSH (a takedown on any guard who hasn't seen him).
- **Swap-in:** brambles burst out of the floor round him (everything near is rooted).
- Discovery: the reliquary, forced (never a misfire), NEW DNA DETECTED card, a sprouting title slam, a woody sound set and a plucked-string music layer.
- **Grapple rings** appear in older chapters once Bramble is on the dial (Chapter 7's pump hall shaft, Chapter 8's big top pole, Chapter 9's high gallery): their waiting cards open.

**Boss: IRONCROWN** (an original villain): the Grand Marshal of the Iron Vigil, a towering knight in blackened plate with a jagged crown forged into his helm, a cape of chain, a kite shield with the Vigil's raven-and-star, and the **Starcleaver**, a greatsword whose edge glows teal with the wreck's core. He wants the watch ("A STAR THAT CAN UNMAKE A WORLD, IN THE HANDS OF A CHILD.").
- **Stage 1: THE CHALLENGE** (a duel). His shield blocks every hit from the front (CLANG!) except heavy ones (Four Arms, a rolling Ricochet, a thrown thing: GUARD BREAK, he staggers). Hits from behind always land. Bramble's snag tears the shield away (DISARMED!: it lands across the arena and he walks to fetch it). Moves: STARCLEAVER THRUST (a lunge along a red lane), OVERHEAD (a leap; a red zone where he'll land, a shockwave each way), SHIELD CHARGE (across the arena along a red lane: jump him and hit his back).
- **Stage 2: THE FORGE** (at 60%). He drives the Starcleaver into the forge and the Starforge wakes: the floor's molten channels flare one after another (a red glow, then fire), sentinels march in from the sides, and his blade throws **star arcs** (a teal wave along the floor; Diamondhead reflects it). Chains over the arena are grapple points.
- **Stage 3: STARFALL** (at 25%). He tears the core out of the forge and into his breastplate: the shield is gone, he's bigger and faster. STARFALL (a huge leap; a red reticle where he'll land), the Starcleaver thrown like a boomerang along a drawn arc, and after every STARFALL the core in his chest is open (double damage).
- Retrying starts at the stage you died in. Tells are the same length on every difficulty; rests and punish windows follow the difficulty. Any alien can win.
- Defeat: THE VIGIL KNEELS!, then the ending.

**Secrets** (7 cards, all reachable in Chapter 10 with the right alien): the rock pool under the causeway (swim; Ripjaws is quickest), the watchtower's top (flight, a rocket jump, a climb or a swing), the cloister's high arch (Bramble's swing), the chandelier over the great hall (Bramble), behind the great hall's banner (Wildmutt's senses), the kitchen's mouse hole (Grey Matter), the vault's relic case (Upgrade's shutter). **Bramble opens older secrets:** Chapter 7's pump hall shaft, Chapter 8's big top pole and Chapter 9's high gallery (each card already waiting there).

**Achievements:** NOT EVEN A WHISPER (from the causeway to the vault without an alarm), NIGHTY NIGHT (10 takedowns in one run), WAS THAT BUSH ALWAYS THERE? (a guard walks right past Bramble rooted as a shrub), DISARMED (tear IRONCROWN's shield away).

### Chapter 11: Self-Destruct

Built (Milestone 4 part 10, history/milestone-4-part-10-chapter-11.md). The owner handed the plan's calls over and they were taken as planned (DECISIONS.md, "Act 4 / Chapter 11"); what changed in the build is noted below. The plan as first reviewed: https://claude.ai/artifact/NQZTZcS7LJiCLeGzmvZaDN.

**Played in 3D.** Chapters 11 and 12 play on the same lane as Chapters 1-10, inside a three.js world.
- **One canvas.** three.js draws into Phaser's own WebGL context from `Extern` objects: the world under the lane, a foreground pass over it, then Phaser's HUD on top, in one frame. A two-canvas stack would need Phaser's canvas see-through, which is fixed at boot (`alpha: false`) and would change every chapter.
- **WebGL 2.** three.js needs it; Phaser 4.2.1 accepts a WebGL 2 context. A spike (headless Chromium, three.js 0.187.0) drew the title and Chapters 5, 6, 7 and 10 the same on WebGL 2 as on WebGL 1, with no errors; a lit test scene (8 draw calls, 11,000 triangles) cost 0.56 ms of CPU a frame plus 0.1 ms for the GL hand-over (unthrottled; the phone's autobench decides). Phaser's pixel-upload settings leak into three.js's texture uploads: the hand-over resets them. A browser that refuses WebGL 2 keeps WebGL 1, and Chapters 11-12 draw a flat backdrop instead of the 3D world.
- **Lane space.** Gameplay stays in game pixels: tiles, Arcade physics, Player, the alien abilities, enemies, reachability and their tests are unchanged. `LaneMap` places lane space in the 3D world (straight runs, corners, curves). The camera is side-on while Ben is in danger, so a jump looks as it always has; the 3D shows in depth, light and the moves between fights (pull-backs, corners, dolly zooms).
- **Characters stay Phaser's.** Ben, the family, the aliens and the enemies are drawn by Phaser as now (cut-out rigs, casts painted in code), placed where their lane spot lands on screen and sized by depth. The show's characters keep the drawings the game already has. three.js draws the world: ground, machines, sky, the star, the ship, the boss's bulk, the big effects. A Phaser texture can sit on a card in the 3D world with no copy (`ExternalTexture`).
- **Cost.** three.js loads with the chapter's chunk, never at boot. Phone budget for the 3D passes at their busiest (proposed): about 60 draw calls and 150,000 triangles, no real-time shadows, glow from additive sprites rather than full-screen bloom, a world-resolution step in the quality governor. `window.__three` in dev builds lets `npm run qa` and the fuzzer see inside the world.

**Original characters** (as Chapters 7-10's were): **THE LANTERN** (the makers' hollow world), **THE THOUSAND** (the watch's makers: a swarm of tiny lights that think as one), **LONGWATCH** (the Lantern's ancient brass watchman), the Lantern's machines, and **THE SKIFF** (the lifeboat of the Vigil's crashed starship). The family and the older aliens keep their drawings. No new alien: the watch itself is the new mechanic.

**Setting.** **THE LANTERN**, a hollow world the size of a moon: a shell of brass and glass round a small captive star, where the Starglass pointed. Outside, the shell's docks and gates. Inside, the ground is the shell's inner wall: the horizon curves up into the sky and the far side hangs overhead past the star. At the centre, **THE HEART**: the rings of a great orrery turning round the star.

**Why there.** The watch was made here, and only its makers can stop the countdown.

**The new mechanic: the pulse.** The watch ticks out loud: a red pulse rolls out from Ben on a beat the player hears coming (a rising whine, a ring filling round the HUD dial) and lights the scene red for a moment. Every machine in the Lantern hears it and turns toward where Ben stood when it sounded. The beat quickens with the countdown. In THE HEART each pulse also rolls the dial.

**Story beats** (draft lines in the game's own voice).
1. **Cold open: THE SKIFF.** Ravenspire at dawn, 48 hours left. IRONCROWN keeps his oath: the Vigil opens the wreck's lifeboat bay (the skiff, polished for four hundred years, never flown). Max takes the controls ("I'VE FLOWN WORSE." Gwen: "WHEN?" Max: "...LATER."). The camera starts side-on on the keep and swings behind the skiff as it lifts, straight into play.
2. **THE CROSSING** (set piece): the flight to the star, the skiff from behind, Ben on the prow as his alien.
3. **THE SHELL.** Docked outside the Lantern: silence, then the machines wake, then the first pulses.
4. **THE INNER WALL.** The reveal: the camera pulls back and tilts up as the land curves into the sky. The lane bends round gear towers and furnaces.
5. **THE LEAP.** A launch tube fires Ben across the hollow world toward the star; the world turns over and he lands on the Heart's rings.
6. **THE HEART** (set piece: every transformation is random). Near the star the countdown races (hours to minutes) and the watch takes over: on every pulse the dial hologram spins over Ben and slams onto his next form.
7. **Boss: LONGWATCH,** who has guarded the star for ten thousand years. To him the watch is a bomb.
8. **Ending.** LONGWATCH's lamp cracks open and the Thousand pour out: he was carrying his makers away from the bomb. They gather into a face of light: they can stop the countdown, but it takes time at the Heart. The star's light dims: Vilgax's fleet followed the broadcast and surrounds the Lantern. On to Chapter 12.

**Level sections** (lengths and tiles set in the greybox):

| Section | What happens | The 3D | Checkpoint (densities) |
|---|---|---|---|
| THE SKIFF | The cold open: the oath, the launch | Side-on on the keep, then the swing behind the skiff | none |
| THE CROSSING | Clouds, space, the Lantern's outer guns; each alien's ride attack and special from THE DEEP DIVE; a hidden route through the gate's girders (card) | From behind, free steering inside a box; the star grows ahead | THE CROSSING (all) |
| THE SHELL | The outside docks, the first machines and pulses; a cracked hull plate (card, a smash) | Side-on; pull-backs show the shell curving away | THE SHELL (Easy, Normal) |
| THE INNER WALL | Gear towers, conveyor rivers, glass furnaces; a coolant pool (card, swim), a vent (card, Grey Matter), a ring over the furnaces (card, Bramble), a crane (card, Upgrade) | The reveal (a dolly zoom as the horizon rises); corners where the camera swings round | THE INNER WALL (all), THE FURNACES (Easy, Normal) |
| THE LEAP | Shot across the hollow world: steer for light motes and a card, dodge flares | The camera follows across; the world turns over | THE LEAP (all) |
| THE HEART | Every transformation is random: rooms on the orrery's rings, each clearable by at least three forms, a spare-roll pickup in reach | The dial hologram over Ben; every pulse lights the room | THE HEART (all) |
| LONGWATCH | The boss in three stages | Each stage changes the camera | LONGWATCH (all), two hidden |

**Enemies** (all original; tells in the game's red).

| Enemy | Behaviour | Best answer |
|---|---|---|
| Tinker | Spider-legged repair bots in threes: scuttle to the last pulse, crouch with red eyes, then hop | Anything; a fire burst or a slam takes all three |
| Lamplighter | A lamp on a pole: a red line where the beam will burn, then the beam | Diamondhead reflects it, cover blocks it; soft up close |
| Bellows | Swells (red arrows show which way), then a gust that shoves Ben back, off ledges too | Heavy forms don't budge (Four Arms, Diamondhead), Bramble roots; hit it while it inhales |
| Anvil | Armoured walker: the hammer rises, a red zone, the slam and a shockwave each way | From behind, heavy hits; Upgrade takes it over (a machine) |
| Warden (THE CROSSING only) | Flying guard drones: a red ring where each shot will land | The form's ride attack and special |

**Boss: LONGWATCH** (original): a towering brass watchman with a lighthouse lamp for a head, an iron key as long as a lamppost for a staff, and a coat of riveted plates.
- **Stage 1: THE WATCHMAN** (a side-on duel on a ring walkway). LAMP SWEEP (a red line, then the beam sweeps; duck behind the rail posts or reflect it with Diamondhead), KEY SLAM (the key rises, a red zone, a shockwave each way). After three sweeps the lamp overheats and glows white: the weak spot.
- **Stage 2: THE TURNING** (at 60%). The orrery's rings turn: the camera pulls back wide and the ring rolls under Ben (the world turns, the lane doesn't); he strides from ring to ring.
- **Stage 3: LIGHTS OUT** (at 25%). He shutters the star. Only the watch's red pulse lights the arena, on its beat, and each pulse rolls Ben's form. His tells glow red in the dark, so they always show.
- Retrying starts at the stage you died in. Tells are the same length on every difficulty; rests and punish windows follow the difficulty. Any alien can win.

**Secrets** (7 cards, each for a different form): the gate's girders (THE CROSSING), the cracked hull plate (a smash), the coolant pool (swim), the vent (Grey Matter), the ring over the furnaces (Bramble), the crane (Upgrade), the card on THE LEAP's line.

**Achievements:** FLIGHT SCHOOL (THE CROSSING without a scratch), RANDOM ACCESS (THE HEART without a hit), FIVE IN A ROOM (five forms in one room of THE HEART), LIGHTS OUT (LONGWATCH's last stage without a hit).

**Built in this order** (each stage played headless and screenshotted): (1) the 3D layer with no chapter content: WebGL 2 for the whole game and three.js pinned, each in its own commit with the full bench, qa and fuzz; `src/three/`, `LaneMap`, the actor placement pass, `window.__three`, a test room at `?level=three-test` in the bench and the autobench, done when it holds 60 fps on the owner's phone; (2) the greybox; (3) THE CROSSING; (4) THE HEART; (5) LONGWATCH; (6) the look (the Lantern made in code: toon shading, outlines on hero objects, the star and sky in shaders, the Thousand as an instanced swarm); (7) the finish. Cut in the build: the corner swings (the eye's other moves do that job) and the outlines (toon shading alone). THE LEAP was built. In THE CROSSING Ben rides below deck (the prow glows in his form's colour) and every form gets the same guard.

### Chapter 12: Nightfall

Planned 2026-12-03 (the plan page: https://claude.ai/artifact/B1zwYqp9ZfnEzLcAd2fkjg); the owner handed every call over ("you're on your own, do as you wish"), so the plan's six calls were taken as planned (DECISIONS.md, "Act 4 / Chapter 12"). The finale: a siege, a boarding, a fight at a giant's scale.

**Played in 3D** on the same lane as Chapter 11, in the same Lantern, minutes after LONGWATCH falls: Chapter 11's world layer, lane camera and crossing ride are reused as they are.

**Original characters** (as every new cast since Chapter 7): **NIGHTFALL** (Vilgax's flagship: a black wedge with red seams and a siphon at its bow; it tears loose and stands up as a colossus), **the fleet's troopers** (the owner's robot, `docs/art-refs/trooper-turnaround.webp`), and **ZENITH**, a giant the Thousand add to the watch for the last stage. **IRONCROWN** (Chapter 10's original villain) comes back as Ben's partner; the family and the older aliens play the drawings the game already has. **Vilgax is heard, never seen:** he speaks over the fleet's broadcast and the dialogue box shows the fleet's sigil; no new picture of him is made.

**Setting.** The Lantern under siege: the fleet's wedge-shaped ships hang between the shell and the star, and NIGHTFALL's siphon drinks the star's light, so the hollow world darkens. Inside the flagship: black and indigo plate, red seams, the stolen light pouring through its spine.

**Why there.** The Thousand can stop the countdown, but it takes one hour at the Heart; the fleet wants the watch before then.

**The mechanic: the team-up.** IRONCROWN stowed away on the skiff to keep his Chapter 10 oath ("for when the star's maker comes"); from THE HANGAR on he fights beside Ben (Gwen's companion code, his Chapter 10 rig and moves). **STAR-FORGED:** his Starcleaver takes on the power of whatever form Ben is. **SHIELD WALL:** when a trooper's red line points at Ben he steps in with his shield; stand behind it. **SHIELD VAULT:** jump onto his raised shield and he hurls Ben high (two cards need it). Hitting the same enemy within half a second is a **TEAM-UP!** (a bigger hit, hit-stop, a comic flash). He forces NIGHTFALL's power doors with his blade while Ben guards him. He can't lose the run: knocked down, he gets up. (The outline's partner was Kevin; changed in the build, DECISIONS.md.)

**The countdown turns round:** the HUD's countdown becomes the Thousand's hour (story time, never a fail timer) and ends at 00:00:01.

**Story beats** (draft lines in the game's own voice).
1. **Cold open: THE DIMMING.** At the Heart. The Thousand: "ONE HOUR. HOLD THEM BACK FOR ONE HOUR." The countdown resets to 1:00:00; the star dims; the fleet's broadcast demands the watch. Ben: "YOU WANT IT? COME AND GET IT." Boarding pods streak down the curved sky.
2. **THE SIEGE.** The inner wall under attack. Every pulse now rallies the Lantern's machines to Ben's side.
3. **THE HANGAR.** Troopers pin Ben against the skiff; its hold opens and IRONCROWN steps out ("A KNIGHT DOES NOT SEND A CHILD INTO A STAR ALONE." Ben: "YOU WERE IN THE CARGO HOLD THE WHOLE TIME?" "WE ARE VERY GOOD AT WAITING."). Uneasy: "WHEN THIS IS DONE, WE WILL SPEAK OF THAT WATCH."
4. **THE RUN.** Max flies the skiff through the fleet to NIGHTFALL ("I SAID I'D FLOWN WORSE." Gwen: "AND?" Max: "THIS IS THE WORSE.").
5. **NIGHTFALL.** Inside the flagship: IRONCROWN forces its doors, the stolen light pours through the windows.
6. **Boss: NIGHTFALL** in three stages; in the last the Thousand reach Ben mid-fall: ZENITH.
7. **Ending.** NIGHTFALL falls into the dark, the fleet pulls back (Vilgax, over the broadcast: "KEEP THE WATCH, CHILD. I KNOW WHERE YOU LIVE."). The countdown stops at 00:00:01 and the watch face turns green. IRONCROWN: "THE VIGIL'S WATCH IS ENDED. YOURS HAS ONLY BEGUN." The skiff takes the family home to Chapter 1's campsite. ACT 4 COMPLETE, then THE END and credits.

**Level sections** (lengths and tiles set in the greybox):

| Section | What happens | The 3D | Checkpoint (densities) |
|---|---|---|---|
| THE DIMMING | The cold open | The eye rises from the Heart into a sky full of ships | none |
| THE SIEGE | Pods, troopers, drones; the rally pulse; cards: a toppled gear tower (Four Arms), the coolant pool (swim) | Side-on; pull-backs show pods streaking down the curved sky | THE SIEGE (all), THE GATES (Easy, Normal) |
| THE HANGAR | IRONCROWN steps out of the skiff's hold; the team-up; card: a cargo lift (Upgrade) | The dropship and the skiff in 3D | THE HANGAR (all) |
| THE RUN | The skiff through the fleet: flak lanes, fighters, a hidden route under a cruiser (card) | From behind (THE CROSSING's ride) | THE RUN (all) |
| NIGHTFALL | Inside the flagship: power doors IRONCROWN forces, team-up rooms, siphon lenses; a SHIELD VAULT shaft (card); cards: a duct (Grey Matter), a ring over the reactor (Bramble), a cracked bulkhead (Ricochet) | A 3D interior; the star through the windows | NIGHTFALL (all), THE SPINE (Easy, Normal) |
| Boss: NIGHTFALL | Three stages, the last as ZENITH | Each stage pulls the camera further out | THE SIPHON (all), two hidden |

**The fleet** (all original; tells in the game's red).

| Enemy | Behaviour | Best answer |
|---|---|---|
| Trooper (the owner's robot) | Squads; a red line from its arm cannon, then a three-shot burst; up close a shoulder bash | Diamondhead reflects, IRONCROWN's shield stops it, close in between bursts; Upgrade takes it over |
| Drone | Chapter 1's drones in the fleet's colours, in threes; a red ring where each shot lands | Fliers and shooters; a fire burst |
| Breacher | A boarding pod: a red circle where it lands, then it opens on troopers | Smash it before it opens; Upgrade makes it a turret |
| Siphon lens | Drinks the star (the room dims), then a red sweep as it vents | Break it during the vent; each one lights the room back up |
| Fighter (THE RUN only) | Swoops in pairs along red strafe lanes | The ride's bolt and guard |

**Boss: NIGHTFALL** (original), drawn by three.js with an ink outline like the skiff's.
- **Stage 1: THE SIPHON.** At the reactor: three clamp arms slam down red lanes, troopers drop in, the light sweeps the floor; IRONCROWN shields Ben in the sweep and drives his blade into the reactor's shield to drop it (the team-up window). Break the three lenses.
- **Stage 2: THE FALL** (at 60%). The ship tears loose, falls onto the shell and stands up as a colossus; the fight crosses its back as it moves, swats telegraphed in red, three engine hearts on its spine.
- **Stage 3: ZENITH** (at 25%). Thrown off its back, Ben lands as ZENITH. CANNON ARM (a red lane: jump or brace), STOMP (a red zone, then a shockwave each way), fighter swarms to swat, SIPHON (mash to pull free). The last hit: IRONCROWN drives the Starcleaver into its open core and ZENITH's NOVA strikes the blade.
- Retrying starts at the stage you died in. Tells are the same length on every difficulty; rests and punish windows follow the difficulty. Any alien can win stages 1-2; stage 3 is ZENITH for everyone.

**ZENITH** (original, finale only): DNA the Thousand kept from the giants who built the Lantern's shell. Night-blue skin mapped with gold star-chart lines, brass plates, a ring of light turning round its head like the orrery's rings, a glass chest with a burning core. SUNFIST (a heavy punch combo), ORBIT (throws its ring; it comes back), NOVA (hold the special: the core charges into a beam). Painted in code like Bramble, drawn by Phaser, big.

**Secrets** (7 cards, album 82-88, each for a different form): as in the sections above.

**Achievements:** OATH KEPT (25 team-ups in one run; first called TAG TEAM, renamed so it isn't confused with the combo's TAG TEAM!), BLACKOUT (break every siphon lens), FULL DIAL (all twelve forms in one run of the chapter), KAIJU (ZENITH's stage without a hit).

**Built in this order** (each stage played headless and screenshotted): (1) the kaiju test (`?level=kaiju-test` in the bench and the autobench); (2) the greybox; (3) IRONCROWN's team-up; (4) THE RUN; (5) NIGHTFALL and ZENITH; (6) the look; (7) the finish. If it runs long, cut THE RUN (a dropship cutscene), then stage 2's fight on its back (a cutscene of the fall), then the TEAM-UP comic flash.

## Difficulty

| Setting | Easy | Normal | Hard |
|---|---|---|---|
| Transform timer | 30s | 20s | 12s |
| Cooldown | 6s | 10s | 15s |
| Wrong transform chance | 0% | 10% | 25% |
| Damage taken | x0.5 | x1 | x1.5 |
| Checkpoints | Frequent | Normal | Sparse |

All values live in one config file so they can be tuned without touching logic. Hard also changes how enemies fight (less rest between attacks, faster wake-up, shorter punish windows, the boss rages earlier) while telegraphs stay the same length on every difficulty. Difficulty belongs to a save file and can be changed any time in Settings; best times are kept per difficulty.

## Enemies (initial)

- Vilgax drones: flying, shoot lasers
- Mutant animals (Dr. Animo): melee rushers
- The Iron Vigil's knights (Chapter 10): shielded melee, need heavy or piercing attacks, a hit from behind, or the shield snatched away
- Bounty hunters: mini-bosses with unique patterns

## Viral Layer (later milestones)

- **Clip button:** record last 10 seconds, export vertical video for TikTok/Reels
- **Fusion Lab:** combine two aliens into a new one with a shareable card (e.g. Heatblast + Ripjaws = steam alien)
- **Daily Omnitrix:** same random alien lineup for everyone each day, Wordle-style shareable score
- **Ben vs Kevin duels:** 1v1 via shareable link
- **Speedrun leaderboards** per chapter

## Easter Eggs

Sumo Slammers cards as collectibles, Mr. Smoothy stands as health pickups, Rustbucket references, hidden Ultimate form teasers.

## Milestones

1. **Vertical slice:** Ch 1 playable. Ben movement, Heatblast transform with timer/cooldown, drones, one boss. Deployed.
2. **Alien framework:** data-driven aliens. Add XLR8 and Four Arms.
3. **Core systems:** wrong transforms, difficulty, save progress, pause, menus.
4. **Story chapters:** 1 to 2 chapters per session.
5. **Characters:** Gwen support/spells, Max and Rustbucket segments, Kevin bosses.
6. **Mobile controls and polish.** (Touch controls, landscape handling and the frame-rate governor were pulled forward into the Chapter 1 polish pass; this milestone is now about polish across all chapters.)
7. **Viral layer.**
