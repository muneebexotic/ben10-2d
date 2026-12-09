
/**
 * Achievements: each is either a lifetime counter reaching a goal, or a
 * one-off moment the game reports (`event`). Counters live in the save file
 * per file, so they add up across runs and chapters.
 *
 * `icon` is an alien id or one of the UI icons in `ui/achievementIcon.ts`.
 */
export type LifetimeCounter =
  | 'transforms'
  | 'fireKOs'
  | 'parries'
  | 'smoothies'
  | 'perfects'
  | 'improvised'
  | 'hiddenPaths'
  | 'gummed'
  | 'pounceHits'
  | 'cards'
  | 'jokes'
  | 'takeovers'
  | 'reflected'
  | 'frightened'
  | 'spells'
  | 'weakHits'
  | 'dryKOs';

export type AchievementIcon = 'heatblast' | 'fourarms' | 'xlr8' | 'wildmutt' | 'stinkfly' | 'upgrade' | 'diamondhead' | 'ghostfreak' | 'greymatter' | 'ripjaws' | 'ricochet' | 'bramble' | 'ben' | 'gwen' | 'smoothy' | 'card' | 'boss' | 'clock' | 'skull' | 'omnitrix' | 'star' | 'laugh' | 'heart';

export interface AchievementDef {
  id: string;
  title: string;
  text: string;
  icon: AchievementIcon;
  /** Unlocks when this lifetime counter reaches `goal`. */
  counter?: LifetimeCounter;
  goal?: number;
  /** Hidden on the list until unlocked (shows as ???). */
  secret?: boolean;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'hero-time', title: "IT'S HERO TIME", text: 'TRANSFORM FOR THE FIRST TIME', icon: 'omnitrix', counter: 'transforms', goal: 1 },
  { id: 'pyromaniac', title: 'PYROMANIAC', text: 'DEFEAT 100 ENEMIES WITH FIRE', icon: 'heatblast', counter: 'fireKOs', goal: 100 },
  { id: 'deflector', title: 'DEFLECTOR', text: 'PARRY 25 LASERS AS BEN', icon: 'ben', counter: 'parries', goal: 25 },
  { id: 'smoothie-addict', title: 'SMOOTHIE ADDICT', text: 'DRINK 25 MR. SMOOTHY CUPS', icon: 'smoothy', counter: 'smoothies', goal: 25 },
  { id: 'perfectionist', title: 'PERFECTIONIST', text: 'LAND 10 PERFECT TRANSFORMS', icon: 'star', counter: 'perfects', goal: 10 },
  { id: 'clutch', title: 'ROLL WITH IT', text: 'KO 5 ENEMIES AS THE WRONG ALIEN', icon: 'laugh', counter: 'improvised', goal: 5 },
  { id: 'nose-knows', title: 'THE NOSE KNOWS', text: 'SNIFF OUT 3 HIDDEN PATHS', icon: 'wildmutt', counter: 'hiddenPaths', goal: 3 },
  { id: 'pounce', title: 'POUNCE!', text: 'LAND ON 20 ENEMIES FROM ABOVE AS WILDMUTT', icon: 'wildmutt', counter: 'pounceHits', goal: 20 },
  { id: 'sticky', title: 'STICKY SITUATION', text: 'GUM 10 ENEMIES IN PLACE WITH SLIME', icon: 'stinkfly', counter: 'gummed', goal: 10 },
  { id: 'card-shark', title: 'CARD SHARK', text: 'COLLECT 12 SUMO SLAMMERS CARDS', icon: 'card', counter: 'cards', goal: 12 },
  { id: 'comedian', title: 'WRONG ALIEN, RIGHT TIME', text: 'FIND 10 MISFIRE JOKES', icon: 'laugh', counter: 'jokes', goal: 10 },
  { id: 'strike', title: 'STEE-RIKE!', text: 'BOWL OVER 3 ENEMIES WITH ONE THROW', icon: 'fourarms' },
  { id: 'full-omnitrix', title: 'FULL OMNITRIX', text: 'GET 5 FORMS INTO ONE COMBO', icon: 'omnitrix' },
  { id: 'speed-demon', title: 'SPEED DEMON', text: "BEAT A CHAPTER'S PAR TIME", icon: 'clock' },
  { id: 'untouchable', title: 'UNTOUCHABLE', text: 'BEAT A BOSS WITHOUT TAKING A HIT', icon: 'boss' },
  { id: 'no-sweat', title: 'NO SWEAT', text: 'CLEAR A CHAPTER WITHOUT DYING', icon: 'heart' },
  { id: 'hard-as-nails', title: 'HARD AS NAILS', text: 'CLEAR A CHAPTER ON HARD', icon: 'skull' },
  { id: 'act-1', title: 'THE SUMMER BEGINS', text: 'FINISH ACT 1', icon: 'omnitrix', secret: true },
  { id: 'omnitrix-master', title: 'OMNITRIX MASTER', text: 'S RANK A CHAPTER ON EASY, NORMAL AND HARD', icon: 'star' },
  { id: 'high-score', title: 'NEW HIGH SCORE', text: "BEAT KEV'S SUMO SLAMMERS RECORD", icon: 'card' },
  { id: 'hostile-takeover', title: 'HOSTILE TAKEOVER', text: 'TAKE OVER 15 MACHINES AS UPGRADE', icon: 'upgrade', counter: 'takeovers', goal: 15 },
  { id: 'nothing-to-copy', title: 'NOTHING TO COPY', text: 'BEAT KEVIN 11 BEFORE ANY COPY HITS LEVEL III', icon: 'boss' },
  { id: 'reflected', title: 'REFLECTED', text: 'SEND 25 SHOTS BACK AS DIAMONDHEAD', icon: 'diamondhead', counter: 'reflected', goal: 25 },
  { id: 'boo', title: 'BOO!', text: 'FRIGHTEN 20 ENEMIES AS GHOSTFREAK', icon: 'ghostfreak', counter: 'frightened', goal: 20 },
  { id: 'clutch-misfire', title: 'CLUTCH MISFIRE', text: 'SURVIVE THE LIFT WITHOUT TAKING A HIT', icon: 'laugh' },
  { id: 'deep-diver', title: 'DEEP DIVER', text: 'RIDE THE DEEP DIVE WITHOUT A SCRATCH', icon: 'star' },
  { id: 'bounty-void', title: 'BOUNTY VOID', text: 'BEAT THE HUNTERS', icon: 'boss' },
  { id: 'spellbound', title: 'SPELLBOUND', text: "CALL 30 OF GWEN'S SPELLS", icon: 'gwen', counter: 'spells', goal: 30 },
  { id: 'big-brain', title: 'BIG BRAIN', text: 'LAND 10 HITS ON WEAK POINTS GREY MATTER FOUND', icon: 'greymatter', counter: 'weakHits', goal: 10 },
  { id: 'engine-room', title: 'THE ENGINE ROOM', text: 'SOLVE THE SPELL ENGINE WITHOUT A HINT', icon: 'star' },
  { id: 'act-2', title: 'RIVALS AND HUNTERS', text: 'FINISH ACT 2', icon: 'omnitrix', secret: true },
  { id: 'fish-out-of-water', title: 'FISH OUT OF WATER', text: 'KO 5 ENEMIES AS RIPJAWS ON DRY LAND', icon: 'ripjaws', counter: 'dryKOs', goal: 5 },
  { id: 'all-systems-go', title: 'ALL SYSTEMS GO', text: 'WAKE EVERY CONSOLE IN THE PLUMBER BASE', icon: 'omnitrix' },
  { id: 'deep-breath', title: 'DEEP BREATH', text: 'SWIM THE FLOODED RING AS BEN, NEVER OUT OF AIR', icon: 'ben' },
  { id: 'bait-and-switch', title: 'BAIT AND SWITCH', text: "STUN DEEPMAW'S LURE AS 3 FORMS IN ONE FIGHT", icon: 'boss' },
  // Chapter 8 (the circus).
  { id: 'pinball-wizard', title: 'PINBALL WIZARD', text: 'RING 20 BUMPERS AS RICOCHET IN ONE RUN', icon: 'ricochet' },
  { id: 'perfect-bounce', title: 'PERFECT BOUNCE', text: 'THREE PERFECT BOUNCES IN A ROW AS RICOCHET', icon: 'ricochet' },
  { id: 'looking-glass', title: 'THROUGH THE LOOKING GLASS', text: 'WALK THROUGH EVERY LYING MIRROR IN THE MAZE', icon: 'star' },
  { id: 'standing-ovation', title: 'STANDING OVATION', text: "POP CACKLEJACK'S BIG HEAD FROM THE INSIDE", icon: 'boss' },
  // Chapter 9 (Mount Vesper).
  { id: 'lights-on', title: 'LIGHTS ON', text: 'LIGHT EVERY LAMP ON MOUNT VESPER YOURSELF', icon: 'star' },
  { id: 'grandpas-back', title: "GRANDPA'S BACK", text: 'DRIVE UMBRA OUT OF GRANDPA MAX WITHOUT TAKING A HIT', icon: 'heart' },
  { id: 'first-light', title: 'FIRST LIGHT', text: "BURN UMBRA WITH SUNLIGHT OFF DIAMONDHEAD'S SHIELD", icon: 'diamondhead' },
  { id: 'act-3', title: 'SECRETS', text: 'FINISH ACT 3', icon: 'omnitrix', secret: true },
  // Chapter 10 (Ravenspire Keep).
  { id: 'whisper', title: 'NOT EVEN A WHISPER', text: 'REACH THE STARGLASS WITHOUT A SINGLE ALARM', icon: 'star' },
  { id: 'nighty-night', title: 'NIGHTY NIGHT', text: 'TEN SILENT TAKEDOWNS IN ONE RUN OF RAVENSPIRE', icon: 'skull' },
  { id: 'nobody-was-here', title: 'NOBODY WAS HERE', text: 'A SHADOW RUN OF RAVENSPIRE WITHOUT ONE TAKEDOWN', icon: 'star' },
  { id: 'bush', title: 'WAS THAT BUSH ALWAYS THERE?', text: 'LET A GUARD WALK RIGHT PAST BRAMBLE ROOTED AS A SHRUB', icon: 'bramble' },
  { id: 'disarmed', title: 'DISARMED', text: "TEAR IRONCROWN'S SHIELD AWAY WITH A SNAG", icon: 'boss' },
  // Chapter 11 (the Lantern).
  { id: 'flight-school', title: 'FLIGHT SCHOOL', text: 'FLY THE CROSSING WITHOUT A SCRATCH', icon: 'star' },
  { id: 'random-access', title: 'RANDOM ACCESS', text: 'CLEAR ALL THREE ROOMS OF THE HEART WITHOUT A HIT', icon: 'omnitrix' },
  { id: 'five-in-a-room', title: 'FIVE IN A ROOM', text: 'BE FIVE DIFFERENT FORMS IN ONE ROOM OF THE HEART', icon: 'omnitrix' },
  { id: 'lights-out', title: 'LIGHTS OUT', text: "LONGWATCH'S LAST STAGE WITHOUT TAKING A HIT", icon: 'boss' },
  // Chapter 12 (Nightfall).
  // Id kept from when it was called TAG TEAM (saves hold it); renamed so it can't be confused with the combo's TAG TEAM!.
  { id: 'tag-team', title: 'OATH KEPT', text: 'LAND 25 TEAM-UPS WITH IRONCROWN IN ONE RUN', icon: 'heart' },
  { id: 'blackout', title: 'BLACKOUT', text: "OPEN ALL THREE OF NIGHTFALL'S SHUTTERS", icon: 'star' },
  { id: 'kaiju', title: 'KAIJU', text: "ZENITH'S STAGE WITHOUT ITS CORE BREAKING", icon: 'boss' },
  { id: 'full-dial', title: 'FULL DIAL', text: 'EVERY FORM ON THE DIAL, AND ZENITH, IN ONE RUN OF NIGHTFALL', icon: 'omnitrix' },
];

/** Thrown enemies that bowl over this many in one throw: STEE-RIKE! */
export const STRIKE_ACHIEVEMENT_HITS = 3;
/** Forms (Ben counts) in one combo for FULL OMNITRIX. */
export const FULL_OMNITRIX_FORMS = 5;
/** How long the unlock toast stays up (ms). */
export const ACHIEVEMENT_TOAST_MS = 3600;
