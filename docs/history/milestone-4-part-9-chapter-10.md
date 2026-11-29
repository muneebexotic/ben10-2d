# Milestone 4 part 9: Chapter 10, The Iron Vigil (Act 4 opens)

Act 4's first chapter, in the HD cartoon look: a heist on Ravenspire Keep, an island castle built over a crashed starship. Built in one session (2026-11-29), after a visual bug hunt over Act 3 (the first section).

Chapter 10's new characters are original designs painted in code (DECISIONS.md, "Act 4 / Chapter 10"): **THE IRON VIGIL** (an order of knights who keep the wreck), their Grand Marshal **IRONCROWN**, the squires, shieldbearers, arbalists and sentinels, and the new alien **BRAMBLE**. The family and the older aliens play the drawings the game already has; no new pictures of the show's characters were made (Max and Gwen spend the chapter on the radio from a boat, and the cold open is a heist board).

## The visual bug hunt (before the chapter)

A QA sweep of Chapters 7-9 at desktop and phone sizes, then a look at every screenshot:

- **Chapter 8's big top was flat wall panels** (tall red and beige stripes, a grey band of "audience" circles): it now has its own picture, a tent from inside (canvas stripes fanning up to the peak, the bale ring and its chains, pennant strings, two spotlight cones, low dark stands of drained folk) so the fight reads over it.
- **Chapter 9's grass grew indoors**: the shared scatter of grass, rocks and mushrooms sprouted on the house's boards, the cave floor and the observatory's tiles. A level can now say where its wilds are (`LevelData.wilds`); Chapter 9's are the hill only, and there are no fireflies in the storm.
- **Chapter 9's level enemies never spawned.** The spawner had no case for its `vesper` entities, so the hill, the house, the cave and the observatory had none of their 22 shades, crows, rockers and orreries (only the boss's adds appeared). They spawn now, and a test checks every kind of enemy a level places has a spawner case.
- **God mode and the autobench flickered Ben** through every screenshot (a pale silhouette): their invulnerability no longer blinks.
- Looked at and kept: Chapter 7's pixel jetty opening (the HD switch is its point), the pale silhouette Ben flickers to in Act 3 when he's actually hit.

## What was built

**Bramble** (`aliens/bramble/`, numbers `config/aliens/bramble.ts`, rig `characters/bramble.ts`): THORN LASH (a long whip drawn out to its reach; every third a SNAG that yanks foes in and tears shields away), SEED BOMBS (stick where they land, burst into thorns: a new fused shot in the projectile pool), the VINE SWING (Jump in mid-air near a grapple ring: a pendulum you pump and climb, Jump flings off; `aliens/bramble/swing.ts`, unit tested), ROOT (Down standing still: a shrub nothing sees, `cloaked`; attacking out of it is an AMBUSH), thorns on swap-in. Pixel sheet for the pixel chapters, an HD rig, sounds, a sprouting name slam, misfire lines both ways, ALIEN FILES demos, Training's rings. **Grapple rings** are a level entity (`grapple`); the older chapters' three waiting vine cards got rings near them (Chapter 7's shaft, a crow's nest high in Chapter 8's big top, three rings up Chapter 9's instrument hall), only there once Bramble is on the dial. The reachability model swings from rings.

**The level** (`levels/chapter10.ts`, decor `chapter10Decor.ts`): 420 x 46 tiles. The cliff road, the causeway at low tide (a rock pool under its slab), the sea wall and the bailey (hay carts, torches, the watchtower), the cloister garden (the reliquary, rings on the arches, the high arch), the great hall (the feast table, tapestries, chandeliers, the minstrels' gallery, a trapdoor and a mouse hole), the vault in the wreck (seeker lights, the relic strongroom, the Starglass), the escape up the wreck's spine, and the Starforge (a 40-tile arena). Seven cards (album 67-73), nine checkpoints (two hidden, the boss's stages).

**HD art** (`scenes/preload/cartoon/keep/`): four tile sets (shore rock, keep masonry, the hall's flagstones, the wreck's hull), the night (sky and moon, clouds, the sea and its moon path, the headlands, the keep across the water, surf), every prop (`keepArt.ts`), the backdrop (`scenes/level/keep/KeepBackdrop.ts`), the heist board, the knights' rigs and IRONCROWN's (`characters/keep/`), portraits painted from the rigs.

**Stealth** (`entities/enemies/keep/`, `scenes/level/keep/KeepSystems.ts`, numbers `config/keep.ts`): a guard sees along his lantern's cone (drawn on the world); inside it a "?" meter fills (faster up close, in torchlight and for a glowing or big form; Grey Matter barely shows, XLR8 flat out is a blur, a rolling ball is loud); half full he stops and looks (HUH?), full he raises the ALARM: the ward's portcullises slam, its sentinels wake, reinforcements march in (1/2/3 by difficulty), and ALL CLEAR when the alerted are down. A hit from behind on a guard who hasn't seen Ben is a TAKEDOWN (ZZZ, a freeze, the camera leans in); out of hiding, an ambush works from any side. Hay carts, tapestries, barrels and rocks hide a still Ben; torches go out when hit and guards walk over to relight them (WHO PUT THAT OUT?). UNSEEN for every ward crossed without an alarm. The detection rules are pure functions (`sight.ts`, unit tested).

**Enemies** (`entities/enemies/keep/brains.ts`): squires (patrol or stand post and turn round now and then; buckler blocks light hits from the front, heavy hits break their guard; raised-sword tell and lunge), shieldbearers (the tower shield stops everything from the front, three heavy hits break it, a snag tears it away; slow to turn; planted-shield tell, a charge down a red lane, dazed by a wall; a mace without the shield), arbalists (on the walls, the cone tipped down into the yard; red line, bolt, reload), sentinels (empty star-metal armour, dormant until an alarm; halberd sweep; light hits glance off; Upgrade takes them over).

**Story** (`scenes/level/keep/story/`): THE JOB (the heist board, the plan's five stops lighting up, the boat pulling away), Max and Gwen on the radio, the cloister's trap (the gates slam, three knights close in, the watch scans the seed, Bramble bursts out; then a guard searches the garden: WAS THAT BUSH ALWAYS THERE?), the vault (the Starglass, the seal behind, the bells, IRONCROWN's voice over the whole castle while Ben runs, the breach, THE CASTLE IS AWAKE).

**IRONCROWN** (`entities/bosses/ironcrown/`, numbers `config/ironcrown.ts`): THE CHALLENGE (a shield duel: CLANG! from the front, GUARD BREAK on a heavy hit, DISARMED by a snag and he walks to fetch it; thrust, overhead leap with shockwaves, shield charge into the wall), THE FORGE (the floor's channels flare nearest Ben first, sentinels march in, star arcs along the floor), STARFALL (fused with the core: no shield, bigger; a huge leap onto a red reticle with his core open after it, the Starcleaver thrown out and back). Then THE VIGIL KNEELS!, and the ending's cues (the Starglass lights, a beam to one star, 48 hours left).

## How it was tested

- `npm run typecheck`, `npm run build`, `npm test` (666 tests: `tests/chapter10.test.ts` covers the layout, wards and gates, the vault's seal and breach, the arena, the manifest, cards and achievements, human Ben able to reach every checkpoint, every card reachable with the dial, the vine cards needing the vine, sight cones, suspicion, visibility, takedowns, IRONCROWN's stages, hit rules, moves, channels and ending cues; `tests/bramble.test.ts` covers the swing's maths and the older chapters' rings).
- Played in headless Chromium: the cold open, the causeway (a guard spots Ben, the alarm, reinforcements), the cloister's trap and Bramble's discovery, the vault's grab, IRONCROWN's arena.
- Fixed on the way: the trap's knights stood calm (ALL CLEAR rang before they arrived: a ward now holds its alarm while help is on the way), the vault froze Ben in the dialogue while knights hit him (the alarm now plays over live play), the first guard patrolled through the rocks meant to hide behind, a checkpoint beside the wall walk's arbalist, a watchtower that blocked the bailey's floor, the relic case that walled off the vault, lantern cones drawn under the night lightmap.

## What's left

- Tuning with real players: the sight numbers (`config/keep.ts`), IRONCROWN (`config/ironcrown.ts`), Bramble's swing (`config/aliens/bramble.ts`).
- Chapter 10's own recordings, if wanted (it plays the manor, mine and subway tracks).
- Chapter 11 (Self-Destruct) is next.
