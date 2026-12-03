/**
 * Sumo Slammers trading cards: the album's names and flavour text, one entry
 * per card id placed in a level. `color` is the card's mawashi (belt) and
 * frame colour on the album page; `holo` cards are the ones behind an alien.
 */
export interface CardInfo {
  id: string;
  number: number;
  name: string;
  flavour: string;
  color: number;
  holo?: boolean;
}

export const CARDS: readonly CardInfo[] = [
  { id: 'ch1-card-ridge', number: 1, name: 'KAMIKAZE KOJI', flavour: 'HIS SIGNATURE MOVE: FALLING ON YOU FROM VERY HIGH UP.', color: 0xd8323e },
  { id: 'ch1-card-vault', number: 2, name: 'IRON TETSUO', flavour: 'PUNCHED THROUGH A VAULT DOOR TO GET HIS LUNCH BACK.', color: 0x8a8fa8, holo: true },
  { id: 'ch1-card-den', number: 3, name: 'BURROWING BUNTA', flavour: 'TRAINS UNDERGROUND SO NOBODY SEES HIM LOSE.', color: 0x8a5a2a, holo: true },
  { id: 'ch1-card-creek', number: 4, name: 'SPLASHING SATO', flavour: 'SLIPPED IN A CREEK ONCE. NOW HE OWNS THE CREEK.', color: 0x3a8fd8 },
  { id: 'ch1-card-alcove', number: 5, name: 'SHADOW SHIGERU', flavour: 'HIDES IN ALCOVES. WINS EVERY MATCH BY FORFEIT.', color: 0x5a4a8a },
  { id: 'ch2-card-diner', number: 6, name: 'GREASY GORO', flavour: 'FUELED BY DINER PANCAKES. 400 POUNDS OF SYRUP.', color: 0xe8a23a },
  { id: 'ch2-card-hoodoo', number: 7, name: 'ROCKSLIDE RYU', flavour: 'STOOD ON A HOODOO FOR THREE DAYS TO PROVE A POINT. NOBODY KNOWS WHICH.', color: 0xc8643a },
  { id: 'ch2-card-river', number: 8, name: 'RIVER KING RIKI', flavour: 'RUNS ACROSS WATER. SAYS IT IS ALL IN THE KNEES.', color: 0x3ac8d8, holo: true },
  { id: 'ch2-card-sign', number: 9, name: 'NEON NOBU', flavour: 'HIS AUTOGRAPH IS ON EVERY TRUCK STOP SIGN IN THE STATE. HE CLIMBED TO ALL OF THEM.', color: 0xff5ac8, holo: true },
  { id: 'ch2-card-vault', number: 10, name: 'TEN-WHEEL TAKA', flavour: 'BENCH PRESSES TRUCKS. THE TRUCKS DO NOT ENJOY IT.', color: 0x5a6a4a, holo: true },
  { id: 'ch3-card-roof', number: 11, name: 'ROOFTOP RENJI', flavour: 'ONLY WRESTLES ON ROOFS. HIS OPPONENTS FALL FURTHER.', color: 0x9fb8ff },
  { id: 'ch3-card-egg', number: 12, name: 'JURASSIC JIRO', flavour: 'CLAIMS HE HATCHED FROM AN EGG. THE MUSEUM WANTS IT BACK.', color: 0x6ac85a, holo: true },
  { id: 'ch3-card-bear', number: 13, name: 'GRIZZLY GENTA', flavour: 'OUT-STARED A STUFFED BEAR. THE BEAR BLINKED FIRST. ALLEGEDLY.', color: 0x7a4a2a },
  { id: 'ch3-card-dark', number: 14, name: 'NIGHT-LIGHT NAO', flavour: 'AFRAID OF THE DARK. TERRIFYING IN IT.', color: 0xffb070, holo: true },
  { id: 'ch3-card-whale', number: 15, name: 'BIG BLUE BUNZO', flavour: 'HAS THE BELLY OF A WHALE. AND THE APPETITE.', color: 0x2a5ab8, holo: true },
  { id: 'ch3-card-vent', number: 16, name: 'VENT VIPER', flavour: 'SLIPS THROUGH GAPS NOBODY ELSE FITS IN. NOBODY ASKS HOW.', color: 0x9a7ad8, holo: true },
  { id: 'ch3-card-vat', number: 17, name: 'TOXIC TORA', flavour: 'TRAINED IN A VAT OF MUTAGEN. NOW HE GLOWS. IN A GOOD WAY. MOSTLY.', color: 0x46ffb4, holo: true },
  { id: 'ch4-card-sign', number: 18, name: 'SIGNPOST SHINJI', flavour: 'CLIMBED A NEON SIGN FOR A BETTER VIEW OF HIS OWN BILLBOARD.', color: 0xff5fa8 },
  { id: 'ch4-card-claw', number: 19, name: 'CLAW KING KAZU', flavour: 'WON EVERY PRIZE IN THE MACHINE. FROM THE INSIDE.', color: 0x5fd8ff, holo: true },
  { id: 'ch4-card-stage', number: 20, name: 'BACKSTAGE BANZO', flavour: 'HIDES UNDER STAGES. JUMPS OUT DURING THE DRUM SOLO.', color: 0x8a1a2e, holo: true },
  { id: 'ch4-card-lair', number: 21, name: 'LASER LORD LEO', flavour: 'NEVER LOST A ROUND OF LASER TAG. NEVER PLAYED ONE, EITHER.', color: 0x8a5aff },
  { id: 'ch4-card-sumo', number: 22, name: 'HIGH SCORE HIRO', flavour: 'HIS INITIALS ARE ON EVERY CABINET IN TOWN. ALL THREE LETTERS: H-I-R.', color: 0xffd23a, holo: true },
  { id: 'ch4-card-laser', number: 23, name: 'MIRROR MATCH MIKI', flavour: 'BOUNCES EVERY ATTACK BACK AT YOU. NOBODY WANTS TO WRESTLE HER.', color: 0xa8e8ff, holo: true },
  { id: 'ch4-card-depot', number: 24, name: 'GENERATOR GENJI', flavour: 'POWERS HIS OWN ARENA. THE LIGHTS DIM WHEN HE SITS DOWN.', color: 0xffc83a, holo: true },
  { id: 'ch4-card-sealed', number: 25, name: 'PHANTOM FUMIO', flavour: 'ONLY WRESTLES AT MIDNIGHT. NOBODY HAS EVER SEEN HIM ARRIVE.', color: 0x9ab0c8, holo: true },
  { id: 'ch1-card-hatch', number: 26, name: 'HATCH HAYATO', flavour: 'FOUND A SPACESHIP HATCH IN THE WOODS. HAS NOT SLEPT SINCE.', color: 0x6ad8a0, holo: true },
  { id: 'ch2-card-garage', number: 27, name: 'GREASEMONKEY GOEMON', flavour: 'CHANGES A TIRE MID-MATCH. HIS OPPONENT USUALLY HELPS.', color: 0xa8784a, holo: true },
  { id: 'ch3-card-security', number: 28, name: 'NIGHT WATCH NOBORU', flavour: 'GUARDS THE MUSEUM BY NIGHT. NOTHING HAS EVER COME BACK TO LIFE ON HIS SHIFT. ONCE.', color: 0x4a6ad8, holo: true },
  { id: 'ch5-card-tower', number: 29, name: 'WATER TOWER WATARU', flavour: 'TRAINS ON TOP OF WATER TOWERS. HAS NEVER ONCE BEEN THIRSTY.', color: 0xc8843a },
  { id: 'ch5-card-hotel', number: 30, name: 'ROOM 13 RYOTA', flavour: 'CHECKED INTO A HAUNTED HOTEL IN 1889. HAS NOT CHECKED OUT.', color: 0x8a6aa8, holo: true },
  { id: 'ch5-card-alcove', number: 31, name: 'DYNAMITE DAIKI', flavour: 'HIS ENTRANCE MUSIC IS AN EXPLOSION. SO IS HIS EXIT.', color: 0xd83a2a },
  { id: 'ch5-card-dive', number: 32, name: 'MINECART MASA', flavour: 'NO BRAKES. NO FEAR. NO IDEA WHERE THE TRACK GOES.', color: 0x9a7a5a, holo: true },
  { id: 'ch5-card-ledge', number: 33, name: 'CRYSTAL KENJI', flavour: 'SO SHINY HIS OPPONENTS SURRENDER TO STOP SQUINTING.', color: 0x6ae4ff },
  { id: 'ch5-card-mouse', number: 34, name: 'MOUSEHOLE MOMO', flavour: 'THE SMALLEST WRESTLER ON RECORD. THE RECORD IS ALSO VERY SMALL.', color: 0xa89a8a, holo: true },
  { id: 'ch5-card-flooded', number: 35, name: 'DEEP WATER DAICHI', flavour: 'HOLDS HIS BREATH FOR TWENTY MINUTES. HOLDS GRUDGES FOR LONGER.', color: 0x2a7ab8, holo: true },
  { id: 'ch5-card-loop', number: 36, name: 'LOOP-DE-LOOP ROKU', flavour: 'ROLLS INTO THE RING. ROLLS OUT OF IT. NEVER STOPS ROLLING.', color: 0xd8c83a, holo: true },
  { id: 'ch3-card-vault', number: 37, name: 'EXHIBIT A AKIRA', flavour: 'SEALED IN A MUSEUM VAULT IN 1952. STILL UNDEFEATED. STILL IN THE VAULT.', color: 0xb8c8ff, holo: true },
  { id: 'ch1-card-beam', number: 38, name: 'BEAM BREAKER BEN-JI', flavour: 'BOUNCED A SPACESHIP SIGNAL OFF HIS OWN FOREHEAD. ON PURPOSE.', color: 0xff4a5a, holo: true },
  { id: 'ch6-card-camel', number: 39, name: 'CAMEL RIDE KAMRAN', flavour: 'RODE A CAMEL INTO THE RING. THE CAMEL WON THE MATCH.', color: 0xe8323e },
  { id: 'ch6-card-bus', number: 40, name: 'TRUCK ART TARIQ', flavour: 'PAINTED HIS OWN NAME ON SIX BUSES. AND ONE CAMEL.', color: 0x2a8ae8 },
  { id: 'ch6-card-chandelier', number: 41, name: 'CHANDELIER CHANGEZ', flavour: 'SWINGS FROM THE LIGHTS BEFORE EVERY MATCH. THE PALACE IS NOT HAPPY.', color: 0xe0b04a },
  { id: 'ch6-card-shelf', number: 42, name: 'BOOKWORM BILAL', flavour: 'READ EVERY BOOK IN THE LIBRARY. HIS FAVORITE IS STILL THE RULEBOOK.', color: 0x5a2a6a },
  { id: 'ch6-card-trapdoor', number: 43, name: 'TRAPDOOR TAIMUR', flavour: 'NEVER LOSES. NOBODY CAN FIND THE RING HE WRESTLES IN.', color: 0x8a6a8a },
  { id: 'ch6-card-vent', number: 44, name: 'VENT VALI', flavour: 'SMALL ENOUGH TO CRAWL THROUGH THE CLOCK. BIG ENOUGH TO STOP IT.', color: 0x9fe870, holo: true },
  { id: 'ch6-card-cistern', number: 45, name: 'CISTERN SAMEER', flavour: 'TRAINS UNDERWATER IN AN OLD CISTERN. SMELLS LIKE IT TOO.', color: 0x2a6ac8, holo: true },
  { id: 'ch7-card-locker', number: 46, name: 'MAGISTER MAX', flavour: 'THIRTY YEARS A SPACE COP. STILL CANNOT WORK THE TV REMOTE.', color: 0x2a9a6a, holo: true },
  { id: 'ch7-card-pipe', number: 47, name: 'PIPE BURST PERVAIZ', flavour: 'WRESTLES IN A FLOODED RING. HIS OPPONENTS MOSTLY DROWN OUT.', color: 0x3a8ad8 },
  { id: 'ch7-card-catwalk', number: 48, name: 'REACTOR RIZWAN', flavour: 'GLOWS IN THE DARK. THE REFEREE ASKED HIM NOT TO.', color: 0x7dffb0 },
  { id: 'ch7-card-cave', number: 49, name: 'CORAL KHALID', flavour: 'TRAINED BY A REEF SHARK. THE SHARK RETIRED.', color: 0xff7a5a },
  { id: 'ch7-card-vine', number: 50, name: 'GRAPPLE GHAZALA', flavour: 'NEVER TOUCHES THE MAT. SHE SWINGS OVER IT.', color: 0x4ab84a, holo: true },
  { id: 'ch7-card-tank', number: 51, name: 'DRAINED DANISH', flavour: 'WON A MATCH BY PULLING THE PLUG ON THE POOL.', color: 0x5a6c88 },
  { id: 'ch7-card-chute', number: 52, name: 'BOWLING BALL BABAR', flavour: 'ROLLS INTO THE RING. ROLLS OUT WITH THE BELT.', color: 0xd8a03a, holo: true },
  { id: 'ch8-card-carousel', number: 53, name: 'MERRY-GO-ROUND MORGAN', flavour: 'SPINS HIS OPPONENTS UNTIL THEY FORGET WHICH WAY IS OUT.', color: 0xf2c24a },
  { id: 'ch8-card-striker', number: 54, name: 'BELL RINGER BRODY', flavour: 'RANG THE HIGH STRIKER SO HARD THE BELL LANDED IN THE NEXT TOWN.', color: 0xd8324a, holo: true },
  { id: 'ch8-card-loop', number: 55, name: 'LOOP-THE-LOOP LOGAN', flavour: 'ENTERS THE RING UPSIDE DOWN. LEAVES IT THE SAME WAY.', color: 0x3ac8c0, holo: true },
  { id: 'ch8-card-mirror', number: 56, name: 'MIRROR IMAGE MILO', flavour: 'WRESTLES HIS OWN REFLECTION EVERY MORNING. IT IS A DRAW.', color: 0xb8c8f0, holo: true },
  { id: 'ch8-card-heart', number: 57, name: 'GLASS JAW JASPER', flavour: 'NEVER BEEN HIT. NOBODY WANTS TO FIND OUT WHAT HAPPENS.', color: 0xff7ad8 },
  { id: 'ch8-card-gallery', number: 58, name: 'SHARPSHOOTER SADIE', flavour: 'KNOCKED DOWN EVERY TIN DUCK AT THE FAIR. THE DUCKS FILED A COMPLAINT.', color: 0x6a2a8a, holo: true },
  { id: 'ch8-card-tent', number: 59, name: 'BIG TOP BARNABY', flavour: 'LIVES AT THE TOP OF THE TENT POLE. COMES DOWN FOR THE MAIN EVENT.', color: 0x9aff3a, holo: true },
  { id: 'ch9-card-pine', number: 60, name: 'LIGHTNING ROD RORY', flavour: 'GOT STRUCK BY LIGHTNING NINE TIMES. ASKED FOR A TENTH.', color: 0xc8d8ff, holo: true },
  { id: 'ch9-card-attic', number: 61, name: 'ATTIC ANGUS', flavour: 'TRAINS IN A CRAWLSPACE. HAS NEVER ONCE STOOD UP STRAIGHT.', color: 0x8a5a3a },
  { id: 'ch9-card-cellar', number: 62, name: 'CELLAR DWELLER DOT', flavour: 'HIDES BEHIND THE WINE RACKS UNTIL THE BELL. THEN POUNCES.', color: 0x4a2a3a },
  { id: 'ch9-card-pool', number: 63, name: 'DEEP END DESMOND', flavour: 'HOLDS HIS BREATH FOR A WHOLE ROUND. HIS FACE GOES PURPLE.', color: 0x3a6aa8, holo: true },
  { id: 'ch9-card-ghost', number: 64, name: 'PHANTOM PHIL', flavour: 'NOBODY HAS EVER PINNED HIM. NOBODY HAS EVER SEEN HIM, EITHER.', color: 0xb8a0ff, holo: true },
  { id: 'ch9-card-case', number: 65, name: 'STARGAZER STELLA', flavour: 'READS HER OPPONENTS LIKE A STAR CHART. CLOUDY NIGHTS ARE BAD.', color: 0xf2c24a },
  { id: 'ch9-card-gallery', number: 66, name: 'HIGH GALLERY HUGO', flavour: 'WATCHES EVERY MATCH FROM THE RAFTERS. REFUSES TO COME DOWN.', color: 0x4ab84a, holo: true },
  // Chapter 10 (Ravenspire Keep).
  { id: 'ch10-card-pool', number: 67, name: 'LOW TIDE LORNA', flavour: 'ONLY WRESTLES WHEN THE SEA IS OUT. VERY PUNCTUAL.', color: 0x3a8ab8 },
  { id: 'ch10-card-tower', number: 68, name: 'WATCHTOWER WALT', flavour: 'SAW HIS OPPONENT COMING FROM THREE MILES OFF. STILL LOST.', color: 0x8a8aa8 },
  { id: 'ch10-card-arch', number: 69, name: 'IVY ISOLDE', flavour: 'SWINGS INTO THE RING ON A VINE. NOBODY KNOWS WHERE SHE FINDS ONE.', color: 0x6ad84a, holo: true },
  { id: 'ch10-card-chandelier', number: 70, name: 'CHANDELIER CHAD', flavour: 'HIS FINISHER IS CALLED THE LIGHTS OUT. IT IS EXACTLY WHAT IT SOUNDS LIKE.', color: 0xffc86a, holo: true },
  { id: 'ch10-card-banner', number: 71, name: 'SIR BANNERMAN', flavour: 'HIDES BEHIND HIS OWN FLAG. SOMEHOW THIS WORKS.', color: 0xd04a58 },
  { id: 'ch10-card-mousehole', number: 72, name: 'SQUEAKY SAOIRSE', flavour: 'GETS IN THROUGH THE KITCHEN. EVERY ARENA HAS A KITCHEN.', color: 0xc8b89a },
  { id: 'ch10-card-relic', number: 73, name: 'STARGLASS SELENE', flavour: 'HER CARD GLOWS IN THE DARK. THE PRINTERS SWEAR THEY DID NOTHING.', color: 0x4ae8d8, holo: true },
  // Bramble's vine cards in the older chapters (after Chapter 10).
  { id: 'ch2-card-vine', number: 74, name: 'HIGH WIRE HIDEKI', flavour: 'WARMS UP HANGING FROM NEON SIGNS. THE SIGN COMPANY WOULD LIKE A WORD.', color: 0x5ac84a, holo: true },
  { id: 'ch6-card-clockwork', number: 75, name: 'CLOCKWORK KHALID', flavour: 'WINDS THE TOWER CLOCK BY HAND EVERY HOUR. NOBODY ASKED HIM TO.', color: 0xc89a3a, holo: true },
  // Chapter 11, the Lantern.
  { id: 'ch11-card-hull', number: 76, name: 'HULL PLATE HAMISH', flavour: 'RIVETED INTO HIS OWN COSTUME. HAS NOT TAKEN IT OFF SINCE 1987.', color: 0x6c7cae },
  { id: 'ch11-card-coolant', number: 77, name: 'COLD SNAP CORAL', flavour: 'TRAINS IN A COOLANT TANK. CLAIMS IT IS GOOD FOR THE SKIN.', color: 0x4ab8a8 },
  { id: 'ch11-card-vent', number: 78, name: 'TINY TOMASZ', flavour: 'ENTERS THE RING THROUGH THE AIR VENT. HAS NEVER ONCE USED A DOOR.', color: 0x9a8ab8 },
  { id: 'ch11-card-ring', number: 79, name: 'FURNACE FIONNUALA', flavour: 'SWINGS OVER A FURNACE TO WARM UP. THE REFEREE STAYS WELL BACK.', color: 0xff8a3a, holo: true },
  { id: 'ch11-card-crane', number: 80, name: 'CRANE GAME CRISPIN', flavour: 'PICKS HIS OPPONENTS UP WITH A CLAW. DROPS THEM AT THE LAST SECOND.', color: 0xe0ac52 },
  { id: 'ch11-card-leap', number: 81, name: 'STARSHOT SUNNIVA', flavour: 'HER ENTRANCE IS FIRED FROM A CANNON ACROSS A HOLLOW WORLD. ON TIME, EVERY TIME.', color: 0xfff0b0, holo: true },
  // Chapter 12, Nightfall.
  { id: 'ch12-card-tower', number: 82, name: 'TOPPLE TOBIAS', flavour: 'WRESTLED A TOWER ONCE. THE TOWER LOST. HE TELLS EVERYONE.', color: 0x8a96c8 },
  { id: 'ch12-card-lift', number: 83, name: 'ELEVATOR ELODIE', flavour: 'MAKES HER ENTRANCE FROM THE CEILING. THE MUZAK PLAYS HER IN.', color: 0x5aa8c8 },
  { id: 'ch12-card-run', number: 84, name: 'GAUNTLET GIDEON', flavour: 'RAN THROUGH A WHOLE FLEET FOR A BET. STILL HAS NOT BEEN PAID.', color: 0xffd27a, holo: true },
  { id: 'ch12-card-duct', number: 85, name: 'CRAWLSPACE CASIMIR', flavour: 'NOBODY HAS SEEN HIM WALK IN. NOBODY HAS SEEN HIM WALK OUT.', color: 0x7a7090 },
  { id: 'ch12-card-vault', number: 86, name: 'SHIELDHOP SAFFRON', flavour: 'HER TAG PARTNER THROWS HER OFF A SHIELD. SHE INSISTS THIS IS A TECHNIQUE.', color: 0x4ae8d8, holo: true },
  { id: 'ch12-card-reactor', number: 87, name: 'CORE MELT CORMAC', flavour: 'LIKES HIS RING HOT. LIKES HIS TEA HOTTER.', color: 0xff6a3a },
  { id: 'ch12-card-bulkhead', number: 88, name: 'BULKHEAD BEATRIX', flavour: 'BOUNCES OFF THE ROPES, THE WALLS AND, ONCE, A STARSHIP.', color: 0xff3048, holo: true },
];

export function cardInfo(id: string): CardInfo | undefined {
  return CARDS.find((c) => c.id === id);
}

/** A card's numbers on its back: the stats every Sumo Slammers kid argues about (1-10). */
export interface CardStats {
  power: number;
  weight: number;
  speed: number;
}

/**
 * Each card's stats, fixed by its id (the same on every file and every
 * device). Holo cards are a cut above: their best stat is maxed.
 */
export function cardStats(info: CardInfo): CardStats {
  let h = 2166136261;
  for (let i = 0; i < info.id.length; i++) h = Math.imul(h ^ info.id.charCodeAt(i), 16777619) >>> 0;
  const stat = (shift: number) => 3 + ((h >>> shift) % 7);
  const s: CardStats = { power: stat(0), weight: stat(8), speed: stat(16) };
  if (info.holo) {
    const best = (Object.keys(s) as Array<keyof CardStats>).reduce((a, b) => (s[b] > s[a] ? b : a));
    s[best] = 10;
  }
  return s;
}
