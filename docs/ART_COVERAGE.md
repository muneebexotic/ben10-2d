# Art coverage (Act 3)

Generated from the cartoon manifests (`src/config/cartoon/`) and the frame clips (`<ID>_FRAME_CLIPS` in `scenes/preload/cartoon/characters/`). Regenerate with `UPDATE_ART_COVERAGE=1 npx vitest run tests/artCoverage.test.ts`; `npm test` fails while this file is out of date.

- **drawn**: plays the owner's drawing made for it.
- **stand-in**: plays another pose's drawing (the standing drawing, a run frame) until its sheet arrives.
- **waiting**: the character is drawn frame by frame but this animation has no drawing yet: it shows the standing drawing.
- **painted**: the character has no animation sheets yet; its rig is painted in code (complete, every animation moves).

The prompts for every sheet still needed are in the Animation Sheet Prompts page (PROGRESS.md).

| Character | Animations | Drawn | Stand-in | Waiting | Painted |
|---|---|---|---|---|---|
| BEN TENNYSON | 26 | 25 | 1 | 0 | 0 |
| GWEN TENNYSON | 23 | 22 | 1 | 0 | 0 |
| GRANDPA MAX | 28 | 17 | 4 | 7 | 0 |
| KEVIN LEVIN | 27 | 10 | 4 | 13 | 0 |
| HEATBLAST | 13 | 13 | 0 | 0 | 0 |
| FOUR ARMS | 21 | 21 | 0 | 0 | 0 |
| XLR8 | 18 | 18 | 0 | 0 | 0 |
| WILDMUTT | 20 | 20 | 0 | 0 | 0 |
| STINKFLY | 16 | 16 | 0 | 0 | 0 |
| UPGRADE | 19 | 18 | 1 | 0 | 0 |
| DIAMONDHEAD | 22 | 22 | 0 | 0 | 0 |
| GHOSTFREAK | 19 | 19 | 0 | 0 | 0 |
| GREY MATTER | 19 | 19 | 0 | 0 | 0 |
| RIPJAWS | 21 | 18 | 0 | 3 | 0 |
| RICOCHET | 14 | 0 | 0 | 0 | 14 |
| BRAMBLE | 16 | 0 | 0 | 0 | 16 |
| PLUMBER SENTRY | 3 | 2 | 1 | 0 | 0 |
| FISHBOWL GRUNT | 9 | 9 | 0 | 0 | 0 |
| ZAPPER EEL | 4 | 4 | 0 | 0 | 0 |
| JELLY MINE | 1 | 1 | 0 | 0 | 0 |
| GNASHER SWARM | 4 | 4 | 0 | 0 | 0 |
| DEEPMAW | 17 | 17 | 0 | 0 | 0 |
| GRINNER | 5 | 0 | 0 | 0 | 5 |
| JACK-IN-THE-BOX | 4 | 0 | 0 | 0 | 4 |
| BALLOON HOUND | 3 | 0 | 0 | 0 | 3 |
| STILT WALKER | 5 | 0 | 0 | 0 | 5 |
| CACKLEJACK | 11 | 0 | 0 | 0 | 11 |
| IRONJAW | 6 | 0 | 0 | 0 | 6 |
| THE TANGLE | 5 | 0 | 0 | 0 | 5 |
| THE BIG HEAD | 4 | 0 | 0 | 0 | 4 |
| SHADE | 4 | 0 | 0 | 0 | 4 |
| GLOOM CROW | 4 | 0 | 0 | 0 | 4 |
| ROCKER | 4 | 0 | 0 | 0 | 4 |
| ORRERY | 4 | 0 | 0 | 0 | 4 |
| UMBRA | 10 | 0 | 0 | 0 | 10 |
| SQUIRE | 10 | 0 | 0 | 0 | 10 |
| SHIELDBEARER | 10 | 0 | 0 | 0 | 10 |
| ARBALIST | 5 | 0 | 0 | 0 | 5 |
| SENTINEL | 6 | 0 | 0 | 0 | 6 |
| IRONCROWN | 23 | 0 | 0 | 0 | 23 |
| TINKER | 5 | 0 | 0 | 0 | 5 |
| LAMPLIGHTER | 4 | 0 | 0 | 0 | 4 |
| BELLOWS | 4 | 0 | 0 | 0 | 4 |
| ANVIL | 5 | 0 | 0 | 0 | 5 |
| LONGWATCH | 12 | 0 | 0 | 0 | 12 |
| TROOPER | 8 | 0 | 0 | 0 | 8 |
| SEEKER | 4 | 0 | 0 | 0 | 4 |
| BREACHER | 4 | 0 | 0 | 0 | 4 |
| SIPHON LENS | 4 | 0 | 0 | 0 | 4 |

## BEN TENNYSON (`ben`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | breathing, a weight shift, blinking | drawn | idle0, idle1, idle2, idle3 |
| run | a full run cycle with arm swing and hip bounce | drawn | run0, run1, run2, run4, run5, run6, run7 |
| walk | a calmer walk (story) | stand-in | run0, run1, run2, run4, run5, run6, run7 |
| jump | crouch, push off, tuck | drawn | land, jump |
| fall | arms up, legs pedalling | drawn | fall |
| land | a knees-bent landing between falling and standing | drawn | land |
| punch | a jab with the near arm and the far arm pulled back | drawn | punch |
| roll | a tucked dodge roll, all the way round | drawn | roll0, roll1, roll2, roll3 |
| hurt | knocked back, face screwed up | drawn | hurt |
| defeat | knocked flat (the level spins him away) | drawn | defeat |
| watch | the Omnitrix raised to his face (transforming, story beats) | drawn | watch |
| slam | the transform slam: hand raised over the watch | drawn | slam |
| swim | breaststroke: glide, pull, frog kick | drawn | swim0, swim1, swim2, swim3, swim4, swim5 |
| tread | treading water | drawn | tread |
| drown | out of air, thrashing | drawn | drown |
| talk | gesturing while he talks | drawn | talk |
| point | pointing | drawn | point |
| shrug | shrugging | drawn | shrug |
| surprise | jumping back, eyes wide | drawn | surprise |
| cheer | both fists up | drawn | cheer |
| think | hand on chin | drawn | think |
| angry | fists clenched | drawn | angry |
| sad | shoulders down | drawn | sad |
| lookHands | staring at his own hands (the transition) | drawn | hands |
| wave | waving | drawn | wave |
| listen | (story pose) | drawn | listen |

## GWEN TENNYSON (`gwen`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | breathing, a weight shift, blinking | drawn | stand |
| run | a full run cycle | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| walk | a calmer walk (story) | stand-in | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | crouch, push off, tuck | drawn | jump |
| fall | arms up, legs pedalling | drawn | fall |
| land | a knees-bent landing | drawn | land |
| cast | both hands thrust forward with a mana glow (her spells) | drawn | cast |
| point | pointing | drawn | point |
| hurt | knocked back | drawn | hurt |
| defeat | knocked flat | drawn | defeat |
| swim | breaststroke: glide, pull, frog kick | drawn | swim0, swim1, swim2, swim3, swim4, swim5 |
| tread | treading water | drawn | tread |
| drown | out of air | drawn | drown |
| talk | gesturing while she talks | drawn | talk |
| shrug | shrugging | drawn | shrug |
| surprise | eyes wide | drawn | surprise |
| cheer | both fists up | drawn | cheer |
| think | hand on chin | drawn | think |
| angry | fists clenched | drawn | angry |
| sad | shoulders down | drawn | worried |
| lookHands | staring at her hands (the transition) | drawn | hands |
| wave | waving | drawn | wave |
| folded | arms folded, eyebrow up (unimpressed) | drawn | folded |

## GRANDPA MAX (`max`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | breathing (a big chest), blinking | drawn | stand |
| walk | a heavy, steady walk | drawn | walk0, walk1, walk2, walk3, walk4, walk5, walk6, walk7 |
| run | a lumbering run | stand-in | walk0, walk1, walk2, walk3, walk4, walk5, walk6, walk7 |
| jump | crouch, push off | waiting |  |
| fall | arms out | waiting |  |
| land | a heavy landing | waiting |  |
| spray | holding something out in front and firing it (the fire extinguisher, the blaster) | stand-in | blast |
| blast | firing his Plumber blaster | drawn | blast |
| point | pointing | drawn | point |
| cheer | fist up | drawn | cheer |
| hurt | knocked back | drawn | hurt |
| defeat | down | stand-in | hurt |
| talk | gesturing while he talks | drawn | talk |
| badge | holding up his Plumber badge | drawn | badge |
| salute | a Plumber salute | drawn | salute |
| console | working a console | drawn | console |
| surprise | eyes wide | drawn | surprise |
| think | hand on chin | drawn | think |
| shrug | shrugging | drawn | shrug |
| angry | stern | drawn | stern |
| sad | shoulders down | drawn | worried |
| lookHands | staring at his hands (the transition) | waiting |  |
| wave | waving | drawn | wave |
| swim | swimming | waiting |  |
| tread | treading water | waiting |  |
| drown | out of air | waiting |  |
| laugh | (story pose) | drawn | laugh |
| guard | (story pose) | stand-in | hurt |

## KEVIN LEVIN (`kevin`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | a slouch, hands loose, blinking | drawn | stand |
| run | a loping run | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| walk | a swagger (story) | stand-in | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | push off | drawn | jump |
| fall | arms out | stand-in | run7 |
| land | landing | stand-in | run5 |
| absorb | palms out, drinking in power, eyes and hands glowing purple | drawn | absorb |
| windup | a bolt charging in his hand | drawn | windup |
| throw | hurling a bolt | drawn | throw |
| hurt | knocked back | drawn | hurt |
| laugh | head back, laughing | drawn | laugh |
| lunge | grabbing forward | drawn | lunge |
| point | pointing | waiting |  |
| defeat | down | stand-in | hurt |
| talk | talking with his hands | waiting |  |
| smirk | hands in pockets, smirking | drawn | smirk |
| surprise | caught out | waiting |  |
| angry | scowling | waiting |  |
| wave | waving (a stolen badge) | waiting |  |
| cheer | fists up | waiting |  |
| think | scheming | waiting |  |
| shrug | shrugging | waiting |  |
| sad | sulking | waiting |  |
| lookHands | staring at his hands | waiting |  |
| swim | swimming | waiting |  |
| tread | treading water | waiting |  |
| drown | out of air | waiting |  |

## HEATBLAST (`heatblast`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | a flickering stance, head ablaze | drawn | stand |
| run | a run cycle, flames streaming back | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | push off | drawn | jump |
| fall | arms out, flames up | drawn | fall |
| land | landing | drawn | land |
| shoot | a fireball from the near hand | drawn | shoot |
| charge | both hands drawn in, charging a burst, flames roaring | drawn | charge |
| rocket | rocket jump: arms down, fire from the feet | drawn | rocket |
| hurt | knocked back, flame gutters | drawn | hurt |
| defeat | down, embers | drawn | defeat |
| swim | swimming in a cloud of steam (he hates water) | drawn | swim0, swim1, swim2, swim3 |
| tread | treading water, hissing | drawn | tread0, tread1 |
| drown | sputtering | drawn | sputter0, sputter1 |

## FOUR ARMS (`fourarms`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | a heavy stance, four fists ready, chest heaving | drawn | stance |
| run | a pounding run, all four arms pumping | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | a heavy push off | drawn | jump |
| fall | arms spread | drawn | fall |
| land | a ground-shaking landing | drawn | land |
| punchA | a jab with the upper near arm | drawn | punchA |
| punchB | a jab with the lower near arm | drawn | punchB |
| haymakerUp | winding up the haymaker | drawn | haymakerUp |
| haymaker | the haymaker: everything behind one swing | drawn | haymaker |
| clap | the overhead clap | drawn | clap |
| slamUp | leaping up for the ground slam, all arms raised | drawn | slamUp |
| slam | the ground slam | drawn | slam |
| meteor | the meteor drop: plunging fists first | drawn | meteor |
| carry | holding something overhead | drawn | carry |
| carryRun | running with it overhead | drawn | carryRun0, carryRun1, carryRun2, carryRun3 |
| throw | hurling it | drawn | throw |
| hurt | knocked back (barely) | drawn | hurt |
| defeat | down | drawn | defeat |
| swim | striding along the bottom, arms paddling (he sinks) | drawn | wade0, wade1 |
| tread | standing on the bottom, arms paddling | drawn | tread |
| drown | out of air | drawn | gasp |

## XLR8 (`xlr8`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | bouncing on his ball feet, tail flicking, claws ready | drawn | stance |
| run | a blur of a run: leaning flat out, feet a spin, speed streaks | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | a springy push off | drawn | jump |
| fall | tail up for balance | drawn | fall |
| land | a skidding landing | drawn | land |
| strikeA | a claw slash with the near hand | drawn | strikeA |
| strikeB | a claw slash with the far hand | drawn | strikeB |
| kick | a high kick | drawn | kick |
| dash | the dash: flat out, streaks everywhere | drawn | dash |
| hurt | knocked back, tail up | drawn | hurt |
| defeat | down, dazed | drawn | defeat |
| swim | kicking along like a torpedo | drawn | swim0, swim1 |
| tread | running in place on the water | drawn | tread |
| drown | thrashing | drawn | drown |
| talk | talking fast | drawn | talk |
| point | pointing | drawn | point |
| cheer | arms up | drawn | cheer |
| surprise | jolted | drawn | surprise |

## WILDMUTT (`wildmutt`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | breathing hard, gills flaring, sniffing the air | drawn | stand |
| run | a rotary gallop: gather, stretch, land | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | springing up | drawn | jump |
| fall | paws out | drawn | fall |
| land | a crouching landing | drawn | land |
| clawA | a rake with the near paw | drawn | clawA |
| clawB | a rake with the far paw | drawn | clawB |
| clawC | rearing up for a double rake | drawn | clawC |
| pounce | the pounce: stretched flat out, claws first | drawn | pounce |
| hurt | knocked back, jaw wide | drawn | hurt |
| defeat | down on his side | drawn | defeat |
| climb | crawling up a wall | drawn | climb0, climb1 |
| cling | clinging to a wall, sniffing | drawn | cling |
| swim | dog-paddling | drawn | swim0, swim1 |
| tread | paddling in place, head up | drawn | tread |
| drown | thrashing | drawn | drown |
| talk | growling | drawn | talk |
| sniff | nose to the floor, sniffing | drawn | sniff |
| howl | head back, howling | drawn | howl |
| cheer | bouncing, tail going | drawn | cheer |

## STINKFLY (`stinkfly`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | standing on six legs, eyestalks swaying, wings twitching | drawn | stand |
| run | scuttling on six legs, wings buzzing | drawn | scuttle0, scuttle1, scuttle2, scuttle3 |
| jump | a buzzing hop | drawn | jump |
| fall | wings half open | drawn | fall |
| land | touching down | drawn | land |
| fly | flying: wings a blur, legs tucked | drawn | fly0, fly1, fly2, fly3 |
| glide | gliding on spread wings | drawn | glide |
| spit | spitting slime from the eyestalks | drawn | spit |
| vent | venting stink from the tail | drawn | vent |
| hurt | knocked back, stalks recoiling | drawn | hurt |
| defeat | on his back, legs in the air | drawn | defeat |
| swim | soaked wings, paddling with his legs | drawn | swim0, swim1 |
| tread | floating, legs paddling | drawn | tread |
| drown | thrashing | drawn | drown |
| talk | stalks bobbing | drawn | talk |
| cheer | a happy buzz | drawn | cheer |

## UPGRADE (`upgrade`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | a loose, liquid sway, circuits pulsing | drawn | stance |
| run | a rubbery run, limbs stretching | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | push off | drawn | jump |
| fall | arms up, stretching | drawn | fall |
| land | a splashy landing that wobbles | drawn | land |
| laser | firing the eye beam ahead | drawn | laser |
| laserUp | the eye beam up | drawn | laserUp |
| laserDown | the eye beam down | drawn | laserDown |
| merge | melting into a puddle of liquid metal and sliding along | drawn | melt, puddle |
| hurt | knocked back, ripples through his body | drawn | hurt |
| defeat | down, circuits flickering | drawn | defeat |
| swim | sinking slowly, swimming in a liquid ripple | drawn | swim0, swim1 |
| tread | bobbing upright | drawn | tread |
| drown | thrashing (he does not need air) | drawn | drown |
| talk | eye pulsing as he talks | drawn | talk |
| point | pointing | drawn | point |
| cheer | arms up | drawn | cheer |
| surprise | eye wide | drawn | surprise |
| think | scanning | stand-in | dazed |

## DIAMONDHEAD (`diamondhead`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | a solid stance, crystals glinting | drawn | stance |
| run | a heavy, sure run | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | push off | drawn | jump |
| fall | arms out | drawn | fall |
| land | a hard landing | drawn | land |
| shoot | firing crystal shards from the near hand | drawn | shoot |
| shootUp | shards upward | drawn | shootUp |
| shield | a crystal shield wall held out | drawn | shield |
| shieldUp | the shield angled up | drawn | shieldUp |
| shieldDown | the shield angled down | drawn | shieldDown |
| grow | raising a hand as crystal grows | drawn | grow |
| spikes | fists to the ground: spikes burst up around him | drawn | spikes |
| hurt | knocked back, chips flying | drawn | hurt |
| defeat | down | drawn | defeat |
| swim | sinking, striding along the bottom | drawn | wade0, wade1 |
| tread | standing on the bottom, arms paddling | drawn | tread |
| drown | thrashing (he does not need air) | drawn | drown |
| talk | talking | drawn | talk |
| point | pointing | drawn | point |
| cheer | arms up | drawn | cheer |
| surprise | jolted | drawn | surprise |
| think | chin on fist | drawn | think |

## GHOSTFREAK (`ghostfreak`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | floating, tail curling, claws twitching | drawn | hover0, hover1, hover2, hover3 |
| run | drifting fast, tail streaming back | drawn | drift0, drift1, drift2, drift3 |
| jump | rising | drawn | jump |
| fall | drifting down, arms up | drawn | fall |
| land | settling | drawn | land |
| lash | tentacles whipping out of his chest | drawn | lash |
| lashLong | a long lash | drawn | lashLong |
| phase | arms wrapped round himself, phasing | drawn | phase |
| scream | the scream: arms flung wide, jaw gaping | drawn | scream |
| hurt | recoiling, eye shut | drawn | hurt |
| defeat | fading, slumped | drawn | defeat |
| swim | drifting as if the water were not there | drawn | drift0, drift1, drift2, drift3 |
| tread | hanging in the water | drawn | hover0, hover1, hover2, hover3 |
| drown | thrashing (he does not need air) | drawn | drown |
| talk | a whisper | drawn | talk |
| point | a long claw pointing | drawn | point |
| cheer | arms up | drawn | cheer |
| surprise | eye wide | drawn | surprise |
| think | claw at his jaw | drawn | think |

## GREY MATTER (`greymatter`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | a know-it-all stance, head tilting | drawn | stance |
| run | a scurry of tiny steps | drawn | run0, run1, run2, run3, run4, run5, run6, run7 |
| jump | a little hop | drawn | jump |
| fall | arms flailing | drawn | fall |
| land | a tiny landing | drawn | land |
| biteA | a nip | drawn | biteA |
| biteB | a lunging chomp | drawn | biteB |
| scan | ANALYZE: a finger to his temple, eyes blazing | drawn | scan |
| hurt | knocked back | drawn | hurt |
| cheer | arms up, delighted with himself | drawn | cheer |
| defeat | down | drawn | defeat |
| swim | a tiny breaststroke | drawn | swim0, swim1 |
| tread | treading water | drawn | tread |
| drown | out of air | drawn | drown |
| talk | lecturing | drawn | talk |
| point | pointing out the obvious | drawn | point |
| shrug | a smug shrug | drawn | shrug |
| think | pondering | drawn | think |
| surprise | eyes huge | drawn | surprise |

## RIPJAWS (`ripjaws`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | on dry land: balanced on his tail, gills flaring, jaw working | drawn | idle |
| run | hopping along on his tail, big springy bounds | drawn | hop0, hop1, hop2, hop3, hop4, hop5, hop6, hop7 |
| jump | a tail-spring push off | drawn | jump |
| fall | tail curling, arms out | drawn | fall |
| land | squashing down on his tail | drawn | land |
| swim | swimming flat out: body level, tail beating, arms swept back | drawn | swim0, swim1, swim2, swim3, swim4, swim5, swim6, swim7 |
| tread | hanging in the water, tail waving, hands sculling | drawn | tread |
| dash | RIP DASH: a torpedo, jaws first, tail a blur | drawn | dash |
| biteA | a snapping chomp | drawn | biteA |
| biteB | the lunging CHOMP, jaws as wide as they go | drawn | biteB |
| swimBite | a bite on the move in the water | drawn | swimBite |
| whip | the tail whip: a full spin, tail out | drawn | whip |
| gasp | out of water: gasping, a hand at his gills | drawn | gasp |
| hurt | knocked back, jaw open | drawn | hurt |
| defeat | down, flopping | drawn | flop |
| drown | thrashing | drawn | drown |
| roar | the discovery: arms flung wide, jaws wide open, lure blazing | drawn | roar |
| talk | talking through a mouthful of fangs | drawn | talk |
| cheer | fists up, grinning fangs | waiting |  |
| point | pointing | waiting |  |
| surprise | eyes wide | waiting |  |

## RICOCHET (`ricochet`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | planted on his short legs, shell rising and falling | painted |  |
| run | a stomping waddle, the shell rocking | painted |  |
| jump | a heavy hop, arms up | painted |  |
| fall | arms out, legs tucked | painted |  |
| land | a thud | painted |  |
| bashA | a forearm bash with the near arm | painted |  |
| bashB | a forearm bash with the far arm | painted |  |
| slam | the shell slam: the whole body thrown forward | painted |  |
| roll | curled into a ball, spinning (faster the faster he rolls) | painted |  |
| hurt | knocked back into his shell | painted |  |
| defeat | flat on his back, legs in the air | painted |  |
| swim | rolling along the bottom (he sinks) | painted |  |
| tread | standing on the bottom | painted |  |
| drown | out of air | painted |  |

## BRAMBLE (`bramble`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | planted on his root toes, swaying like a sapling in a breeze, the berries bobbing | painted |  |
| run | a springy, loping run, the vine arms trailing | painted |  |
| jump | a coiled spring up, arms thrown high | painted |  |
| fall | arms out like branches, leaves fluttering | painted |  |
| land | roots splay on the landing | painted |  |
| lashA | the near vine arm cracks forward like a whip | painted |  |
| lashB | the far vine arm cracks forward | painted |  |
| snag | a wind-up overhead, then the whip hooks and yanks back | painted |  |
| throw | plucks a berry off his back and lobs it | painted |  |
| swing | hanging by one vine arm, legs swinging | painted |  |
| root | sunk into a round shrub, eyes peeking out between the leaves | painted |  |
| hurt | knocked back, leaves shaking loose | painted |  |
| defeat | wilted flat | painted |  |
| swim | floating like a log, paddling | painted |  |
| tread | bobbing upright | painted |  |
| drown | out of air | painted |  |

## PLUMBER SENTRY (`warden`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | on its beat: bobbing, fins sculling, the lens looking about (green) | drawn | idle |
| lock | locked on: leaning in, fins out, the lens red and staring | drawn | lock |
| fire | the stun beam: a kick back off the shot | stand-in | lock |

## FISHBOWL GRUNT (`grunt`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | standing guard, harpoon on its shoulder, bubbles in the bowl | drawn | guard |
| walk | a heavy lead-booted trudge | drawn | walk0, walk1, walk2, walk3, walk4, walk5, walk6, walk7 |
| windup | the tell: the harpoon drawn back over its shoulder | drawn | windup |
| throw | the throw: arm whipping through, empty-handed | drawn | throw |
| flop | bowl broken: a fish flopping on the deck in a diving suit | drawn | flop |
| idleBare | standing, bowl broken (in water) | drawn | guardBare |
| walkBare | walking, bowl broken (in water) | drawn | walkBare0, walkBare1, walkBare2, walkBare3 |
| windupBare | the tell, bowl broken | drawn | windupBare |
| throwBare | the throw, bowl broken | drawn | throwBare |

## ZAPPER EEL (`eel`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| swim | a slow ripple through the water | drawn | swim0, swim1, swim2, swim3, swim4, swim5, swim6, swim7 |
| charge | the tell: coiled tight, spots blazing, crackling | drawn | charge |
| zap | the shock: body rigid, arcs off every spot | drawn | zap |
| flop | drained out of its tank: flopping on the floor | drawn | flopUp, flopDown |

## JELLY MINE (`jelly`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| pulse | drifting: the bell pulsing, tendrils trailing | drawn | pulse0, pulse1, pulse2, pulse3, pulse4, pulse5, pulse6, pulse7 |

## GNASHER SWARM (`gnasher`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| swim | circling as a loose school | drawn | swim0, swim1, swim2, swim3 |
| bunch | the tell: bunched into a tight ball, all turned one way | drawn | dart, bite |
| dart | darting in a line, jaws first | drawn | dart, swim0, swim1, swim2, swim3 |
| flop | drained: a heap of flapping fish | drawn | flopUp, flopDown |

## DEEPMAW (`deepmaw`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | hanging in the water: fins sculling, tail swaying, the lure bobbing | drawn | swim0, swim1, swim2, swim3, swim4, swim5, swim6, swim7 |
| swim | cruising: tail sweeping, fins back | drawn | swim0, swim1, swim2, swim3, swim4, swim5, swim6, swim7 |
| lure | baiting: the lure drifts out in front, swaying, jaws a little open | drawn | bait |
| flare | the tell: the lure flares white and freezes, the body goes still | drawn | flare |
| lunge | the lunge: jaws as wide as they go, everything thrown forward | drawn | lunge |
| spit | the lure flash: rearing back, the bulb blazing | drawn | flash |
| stunned | lure hit: dazed, jaw hanging open (hit him now), eye spinning | drawn | stunned |
| flop | on dry deck: propped on his fins, flopping and gasping | drawn | gasp, flop |
| slam | a tail slam: rearing up on his fins and crashing the tail down | drawn | rear, slam |
| roll | curled for the rolling chomp: fins tucked, jaws open | drawn | roll |
| leap | a belly flop: launched up, fins spread | drawn | leap |
| swallow | the maelstrom: jaws wide, sucking everything in | drawn | swallow |
| hurt | flinching back | drawn | flinch |
| defeat | beaten: belly up, eye shut, lure out | drawn | beaten |
| talk | gloating, jaw flapping | drawn | grin |
| roar | a roar, jaws wide, lure blazing | drawn | roar |
| laugh | (story pose) | drawn | laugh |

## GRINNER (`grinner`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | rocking on his big shoes, chuckling | painted |  |
| walk | a flapping waddle | painted |  |
| windup | the pie held up and back (the tell) | painted |  |
| throw | the pie flung | painted |  |
| hurt | knocked back | painted |  |

## JACK-IN-THE-BOX (`jackbox`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | shut, the crank still | painted |  |
| wind | the crank spinning, the box shaking, the lid bulging (the tell) | painted |  |
| pop | the lid flung open, the jack out on its spring | painted |  |
| jammed | the crank snapped off, smoke out of the lid | painted |  |

## BALLOON HOUND (`hound`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| float | bobbing in the air, tail wagging | painted |  |
| stretch | stretching long, squeaking (the tell) | painted |  |
| swoop | diving along a line | painted |  |

## STILT WALKER (`stilts`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| walk | long, slow strides on the stilts | painted |  |
| windup | one stilt drawn back (the tell) | painted |  |
| kick | the stilt swept along the floor | painted |  |
| topple | a stilt knocked out: falling over | painted |  |
| down | down on the floor, crawling | painted |  |

## CACKLEJACK (`cacklejack`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | swaying, twirling his cane | painted |  |
| walk | a gliding showman's strut | painted |  |
| laugh | head thrown back, cackling | painted |  |
| bow | a deep bow, hat off (his punish window) | painted |  |
| throw | a pie flung overarm | painted |  |
| pogo | bouncing on his cane, a spring at its foot | painted |  |
| swing | hanging from a trapeze by his knees | painted |  |
| hurt | reeling, grin slipping | painted |  |
| inflate | swelling up, cheeks puffed | painted |  |
| defeat | deflated in a heap | painted |  |
| talk | patter | painted |  |

## IRONJAW (`ironjaw`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | flexing | painted |  |
| walk | a stomping walk | painted |  |
| throw | a kettlebell hurled | painted |  |
| stomp | a stomp that shakes the ring | painted |  |
| carry | carrying someone overhead | painted |  |
| dazed | flat on his back, stars round his head | painted |  |

## THE TANGLE (`tangle`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | twisting into a knot and out again | painted |  |
| swing | swinging on a trapeze | painted |  |
| reach | an arm stretched out long (the tell: a red line first) | painted |  |
| grab | the arm snapping back with whatever it caught | painted |  |
| dazed | tangled up in herself | painted |  |

## THE BIG HEAD (`bighead`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| shut | swelling, grin shut | painted |  |
| quiver | lips quivering, a red glow inside (the tell) | painted |  |
| open | the jaw dropped open, the valve showing | painted |  |
| pop | popped: spinning away as it deflates | painted |  |

## SHADE (`shade`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| drift | floating, smoke trailing, fingers flexing | painted |  |
| tell | reared up, eyes flaring red, claws back (the tell) | painted |  |
| claw | a raking swipe | painted |  |
| burn | shrinking from light, smoking | painted |  |

## GLOOM CROW (`crow`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| perch | hunched on a perch, head twitching | painted |  |
| rear | wings up, beak open (the tell) | painted |  |
| dive | wings swept back, diving | painted |  |
| fly | flapping back up | painted |  |

## ROCKER (`rocker`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | rocking gently on its own | painted |  |
| windup | rocking faster and faster, tipped back (the tell) | painted |  |
| charge | tumbling forward across the floor | painted |  |
| dazed | on its back, runners spinning | painted |  |

## ORRERY (`orrery`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | the planets turning slowly | painted |  |
| spin | one planet glowing red, spinning up (the tell) | painted |  |
| fling | the arm whipping round, the planet gone | painted |  |
| broken | arms bent, smoking | painted |  |

## UMBRA (`umbra`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | hovering, cloak rippling, the stars inside drifting | painted |  |
| lash | an arm stretched out across the floor | painted |  |
| rush | leaning in, going see-through for a dash | painted |  |
| scream | reared back, corona flaring red, then the scream | painted |  |
| vanish | folding into nothing | painted |  |
| hurt | recoiling, corona flickering | painted |  |
| burn | smoking in the sun, shrinking | painted |  |
| cover | spread wide over the slit, arms out | painted |  |
| defeat | burnt down to a wisp | painted |  |
| talk | leaning in close | painted |  |

## SQUIRE (`squire`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | standing his post, shifting his weight, the lantern swinging | painted |  |
| walk | a patrol march | painted |  |
| run | running at the alarm | painted |  |
| look | stopped, peering ahead, a hand at his brim (HUH?) | painted |  |
| alert | jolted upright, pointing (!) | painted |  |
| tell | sword raised high with a glint (the tell) | painted |  |
| lunge | a thrust forward | painted |  |
| block | buckler up | painted |  |
| stagger | guard broken, reeling | painted |  |
| ko | knocked out, slumped (a takedown) | painted |  |

## SHIELDBEARER (`shieldbearer`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | behind his tower shield | painted |  |
| walk | a heavy step behind the shield | painted |  |
| plant | shield planted, braced (the tell) | painted |  |
| charge | charging behind the shield | painted |  |
| dazed | reeling from a wall | painted |  |
| ko | knocked out | painted |  |
| bareIdle | shield gone, mace up | painted |  |
| bareWalk | stomping without his shield | painted |  |
| bareTell | mace raised (the tell) | painted |  |
| bareSwing | a mace swing | painted |  |

## ARBALIST (`arbalist`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | crossbow at his shoulder, watching | painted |  |
| aim | sighting down the bolt (the tell) | painted |  |
| shoot | the kick of the shot | painted |  |
| reload | cranking the string back | painted |  |
| ko | knocked out | painted |  |

## SENTINEL (`sentinel`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| dormant | standing in its alcove, visor dark | painted |  |
| wake | a shudder, the visor lights teal | painted |  |
| walk | a slow heavy march | painted |  |
| tell | halberd drawn back (the tell) | painted |  |
| sweep | a long sweep | painted |  |
| ko | falls apart into empty plates | painted |  |

## IRONCROWN (`ironcrown`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | the Starcleaver point down, both hands on the hilt | painted |  |
| walk | a measured, heavy stride | painted |  |
| talk | a gauntlet raised as he speaks | painted |  |
| thrustTell | drawn back for a thrust (the tell) | painted |  |
| thrust | a lunge, the blade straight out | painted |  |
| leap | up for the overhead | painted |  |
| slam | the overhead lands | painted |  |
| chargeTell | shoulder down behind the shield (the tell) | painted |  |
| charge | charging | painted |  |
| block | shield raised | painted |  |
| stagger | guard broken, reeling | painted |  |
| pickup | stooping for his shield | painted |  |
| arcTell | blade drawn back glowing (the tell) | painted |  |
| arc | a sweep throwing a star arc | painted |  |
| plant | driving the blade into the forge | painted |  |
| fuse | the core flooding into his armour | painted |  |
| starfallTell | crouched, glowing (the tell) | painted |  |
| starfall | up into the air | painted |  |
| throwTell | the blade wound back to throw | painted |  |
| throw | the throw | painted |  |
| catch | catching the blade | painted |  |
| hurt | knocked back | painted |  |
| defeat | down on one knee | painted |  |

## TINKER (`tinker`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | bobbing, legs shuffling | painted |  |
| run | scuttling fast | painted |  |
| crouch | squashed low, lens red (the tell) | painted |  |
| hop | legs tucked, in the air | painted |  |
| dazed | on its back, legs kicking | painted |  |

## LAMPLIGHTER (`lamplighter`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | swaying, the lamp swinging a little | painted |  |
| aim | lamp lowered and burning red (the tell) | painted |  |
| fire | lamp white-hot, recoiling | painted |  |
| dazed | slumped, the lamp guttering | painted |  |

## BELLOWS (`bellows`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | breathing slowly | painted |  |
| inhale | swelling up, eyes red (the tell) | painted |  |
| blow | squeezed flat, blasting | painted |  |
| dazed | deflated, wheezing | painted |  |

## ANVIL (`anvil`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | planted, hammer resting on its shoulder | painted |  |
| walk | stomping | painted |  |
| raise | hammer high, eye red (the tell) | painted |  |
| slam | hammer down on the floor | painted |  |
| dazed | staggered, the plate dented | painted |  |

## LONGWATCH (`longwatch`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | standing tall, the lens turning | painted |  |
| walk | striding, heavy | painted |  |
| sweepTell | lamp tipped down, burning red (the tell) | painted |  |
| sweep | lamp sweeping, white-hot | painted |  |
| raise | key raised high (the tell) | painted |  |
| slam | key driven into the floor | painted |  |
| lungeTell | leaning back, lamp red | painted |  |
| lunge | charging, coat flying | painted |  |
| overheat | lamp glowing white, steaming, slumped | painted |  |
| hurt | recoiling | painted |  |
| defeat | kneeling, the lamp opening | painted |  |
| talk | leaning down to look | painted |  |

## TROOPER (`trooper`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | standing ready, the cannon arm low | painted |  |
| walk | marching, heavy feet | painted |  |
| aim | cannon raised level, visor and cannon lights burning (the tell) | painted |  |
| fire | recoiling from a shot, muzzle flash | painted |  |
| bashTell | shoulder dropped, leaning back (the tell) | painted |  |
| bash | driving forward shoulder first | painted |  |
| dazed | slumped, the visor flickering | painted |  |
| hurt | knocked back | painted |  |

## SEEKER (`seeker`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | hovering, fins trimming | painted |  |
| tell | nose down, eye blazing (the tell) | painted |  |
| fire | kicked back by its shot | painted |  |
| dazed | tumbling, sparking | painted |  |

## BREACHER (`breacher`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | planted in the floor, steaming, seams pulsing | painted |  |
| fall | streaking down, flames round its nose | painted |  |
| open | hatch blown open | painted |  |
| dazed | dented, sparking | painted |  |

## SIPHON LENS (`lens`)

| Animation | What it is | Now | Drawings |
|---|---|---|---|
| idle | drinking: light spirals into the lens | painted |  |
| tell | shutters opening, red rim (the tell) | painted |  |
| vent | shutters open, venting | painted |  |
| dazed | cracked, dark | painted |  |
