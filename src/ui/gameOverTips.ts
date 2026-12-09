/**
 * Game Over tips. Each names only what the chapter has (Chapter 3 has no
 * drones, Chapter 4 no Strikers), so a tip never talks about an enemy the
 * player hasn't met there. Kept free of Phaser for tests.
 */
export interface GameOverTip {
  text: string;
  /** Chapters it applies to; every chapter when missing. */
  chapters?: readonly number[];
  /** An alien the tip names: only once it's on the dial (no spoiling a chapter's new alien). */
  needs?: string;
  /**
   * Checkpoints it's about (a boss's stage): it shows only when Ben went down there, and there it replaces the
   * chapter's other tips (a tip about human Ben's roll is no help while the stage holds him in a lent form).
   */
  checkpoints?: readonly string[];
}

export const GAME_OVER_TIPS: readonly GameOverTip[] = [
  { text: 'STRIKERS GET STUCK AFTER A DIVE. PUNCH THEM WHILE THEY ARE DOWN!', chapters: [1, 2] },
  { text: 'PUNCH {J} A LASER RIGHT BEFORE IT HITS TO KNOCK IT BACK.', chapters: [1, 2] },
  { text: 'FIRE BURST {K} WIPES OUT EVERY LASER AROUND YOU.', chapters: [1, 2], needs: 'heatblast' },
  { text: 'HOLD {UP} WHILE SHOOTING TO AIM FIREBALLS AT HIGH DRONES.', chapters: [1, 2], needs: 'heatblast' },
  { text: 'THE BOSS IS STUNNED AFTER A SLAM. THAT IS YOUR WINDOW!', chapters: [1] },
  { text: 'THE DODGE ROLL {K} MAKES HUMAN BEN INVINCIBLE FOR A MOMENT.' },
  { text: 'TRANSFORM {T} RIGHT AS AN ENEMY ATTACKS: PERFECT TRANSFORM, BIGGER BLAST, MORE ALIEN TIME.' },
  { text: 'TRANSFORMING SENDS OUT A SHOCKWAVE. PANIC BUTTON!' },
  { text: 'HEATBLAST GLIDES IF YOU HOLD {JUMP} AFTER A ROCKET JUMP.', needs: 'heatblast' },
  { text: 'THE SHIELD BAR PROTECTS BEN WHILE HE IS AN ALIEN.' },
  { text: 'MR. SMOOTHY HEALS. NEVER SKIP A SMOOTHIE.' },
  { text: 'MUTANT ROACHES SHRUG OFF CLAWS. FIRE COOKS THEM.', chapters: [3], needs: 'heatblast' },
  { text: 'LURKERS ARE INVISIBLE, BUT A GLOB OF SLIME SHOWS THEM.', chapters: [3], needs: 'stinkfly' },
  { text: 'WILDMUTT SENSES INVISIBLE LURKERS.', chapters: [3], needs: 'wildmutt' },
  { text: "A BRUTE'S TUSKS BLOCK THE FRONT. LET IT CHARGE INTO A WALL.", chapters: [3] },
  { text: 'A MUTANT BAT SCREECHES BEFORE IT SWOOPS. TWO QUICK GLOBS OF SLIME GROUND IT.', chapters: [3], needs: 'stinkfly' },
  { text: 'TOKEN TOONS RAISE THEIR CYMBALS BEFORE THE SMASH. HIT THEM WHILE THEY BEND.', chapters: [4] },
  { text: 'TRACK-BOTS THROW SPARKS BEFORE THEY CHARGE. JUMP THEM, HIT THEIR BACKS.', chapters: [4] },
  { text: 'UPGRADE TAKES OVER ROBOTS: {K} INTO ONE AND IT BLOWS UP.', chapters: [4], needs: 'upgrade' },
  { text: 'A TRACKER DRONE PAINTS YOU BEFORE THE MISSILES. BREAK ITS LINE OF SIGHT, OR SHOOT IT DOWN.', chapters: [5] },
  { text: 'MISSILE MARKERS SHOW WHERE THEY LAND. GET UNDER A PORCH ROOF!', chapters: [5] },
  { text: 'CRAB-BOT SHELLS SHRUG OFF HITS. FLIP THEM WITH A SMASH, THEN HIT THE SOFT SIDE.', chapters: [5] },
  { text: 'A CRACK RACING ALONG THE FLOOR MEANS SOMETHING IS ABOUT TO ERUPT UNDER IT. MOVE!', chapters: [5] },
  { text: "CRYSTAL SENTRIES GLINT BEFORE A SHARD VOLLEY. DIAMONDHEAD'S SHIELD {K} SENDS IT BACK.", chapters: [5], needs: 'diamondhead' },
  { text: 'HOLD {K} AS DIAMONDHEAD TO REFLECT SHOTS. LASERS, MISSILES, EVEN A CLAW CANNON.', chapters: [5], needs: 'diamondhead' },
  { text: 'GHOSTFREAK PHASES {K} THROUGH SHOTS AND WALLS. STAND STILL WHILE PHASED TO VANISH.', chapters: [5], needs: 'ghostfreak' },
  { text: 'DYNAMITE GOES OFF WITH FIRE, AN EXPLOSION OR A HARD HIT. CRACKED ROCK DOES NOT LIKE IT.', chapters: [5] },
  { text: "KRAAB'S FRONT IS SHELLED. HIT HIM FROM BEHIND, OR LURE HIM UNDER THE CRACKED PILLAR.", chapters: [5] },
  { text: 'TETRAX GLINTS BEFORE EVERY STRIKE. SMASHES CRACK HIM; FIRE HEATS HIM UP FOR A COMBO.', chapters: [5] },
  // Chapter 9 (Mount Vesper).
  { text: 'SHADES ARE ONLY SOLID IN THE LIGHT. WAIT FOR THE LIGHTNING, OR LIGHT A LAMP.', chapters: [9] },
  { text: 'HIT A LAMP TO LIGHT IT. A SHADE THAT DRIFTS INTO ITS GLOW BURNS.', chapters: [9] },
  { text: 'HEATBLAST IS A WALKING LAMP: SHADES NEAR HIM ARE SOLID.', chapters: [9], needs: 'heatblast' },
  { text: "UMBRA IS SPENT AFTER HIS SCREAM. HIT HIM THEN, LIGHT OR NO LIGHT.", chapters: [9] },
  { text: 'IN THE DOME AT DAWN: TURN THE CRANK, THEN HIT THE MIRROR TO THROW THE SUN AT HIM.', chapters: [9] },
  { text: "ROCKERS STOP DAZED AT A WALL. HIT THEM FROM BEHIND FOR DOUBLE.", chapters: [9] },
  { text: 'A GUARD ONLY SEES ALONG HIS LANTERN LIGHT. GO ROUND IT, OR WAIT FOR HIM TO TURN.', chapters: [10] },
  { text: 'HIT A GUARD FROM BEHIND BEFORE HE SEES YOU: ONE HIT, TAKEDOWN.', chapters: [10] },
  { text: 'STAND STILL IN A HAY CART, BEHIND A TAPESTRY OR BY THE ROCKS: THEY CANNOT SEE YOU.', chapters: [10] },
  { text: 'HIT A TORCH TO PUT IT OUT. THE DARK MAKES YOU HARDER TO SPOT.', chapters: [10] },
  { text: 'HEATBLAST GLOWS. EVERY GUARD SEES HIM TWICE AS FAST.', chapters: [10], needs: 'heatblast' },
  { text: 'SHIELDBEARERS TURN SLOWLY. GET BEHIND THEM, OR SMASH THE SHIELD.', chapters: [10] },
  { text: 'BRAMBLE: HOLD {DOWN} STANDING STILL TO ROOT. NOBODY NOTICES A SHRUB.', chapters: [10], needs: 'bramble' },
  { text: "EVERY THIRD LASH AS BRAMBLE IS A SNAG: IT TEARS IRONCROWN'S SHIELD AWAY.", chapters: [10], needs: 'bramble' },
  { text: 'AFTER A STARFALL, IRONCROWN IS WINDED. HIT THE GLOWING CORE IN HIS CHEST.', chapters: [10] },
  { text: 'SEEKER LIGHTS SEE THROUGH COVER. WAIT FOR THE BEAM TO PASS.', chapters: [10] },
  // Chapter 5's ore cart ride (its hits cost hearts since BUGS.md N1).
  { text: 'IN THE CART, ONE TAP SWITCHES TRACK. HOP {JUMP} GAPS AND ROCKS, DUCK {DOWN} UNDER BEAMS.', chapters: [5], checkpoints: ['cp-dive'] },
  { text: 'A MARKED TRACK AHEAD IS WHERE SOMETHING WILL HIT. SWITCH OFF IT IN TIME.', chapters: [5], checkpoints: ['cp-dive'] },
  { text: 'BREAK CRATES {J} BEFORE YOU REACH THEM. ONE GOING OFF NEAR THE CART CATCHES IT TOO.', chapters: [5], checkpoints: ['cp-dive'] },
  // Chapter 6.
  { text: 'LIGHT HITS BOUNCE OFF A GOLEM. JUMP ITS SHOCKWAVE, THEN HIT THE RUNE WHILE IT KNEELS.', chapters: [6] },
  { text: 'A ROCKLING FLARES BEFORE IT ROLLS. JUMP IT, THEN HIT IT WHILE IT IS DIZZY.', chapters: [6] },
  { text: 'ENCHANTED ARMOR BLOCKS FROM THE FRONT. GET BEHIND IT, OR SMASH THE SHIELD.', chapters: [6] },
  { text: 'A PERCHED GARGOYLE IS STONE. LET IT DIVE AND MISS: STUCK IN THE FLOOR, IT IS OPEN.', chapters: [6] },
  { text: "A BEWITCHED KITE DIVES ALONG A LINE. FIRE OR ANY HIT CUTS ITS STRING.", chapters: [6] },
  { text: "HEX'S ILLUSIONS POP AT A TOUCH, BUT THEY SHOOT. POP THEM BEFORE THEY PILE UP.", chapters: [6] },
  { text: 'A RING ON THE FLOOR IS WHERE A SPELL BAG LANDS. STEP OUT OF IT.', chapters: [6], checkpoints: ['cp-towertop'] },
  { text: 'STUN CHARMCASTER WHILE SHE SUMMONS: SHE REELS AND TAKES EXTRA.', chapters: [6], checkpoints: ['cp-towertop'] },
  { text: "HEX'S STAFF GLOWS BEFORE EVERY CHARM. AFTER THE SPELL HE IS SPENT: HIT HIM THEN.", chapters: [6], checkpoints: ['cp-towertop'] },
  { text: "WHILE CHARMCASTER WARDS HEX, NOTHING HURTS HIM. HIT HER FIRST.", chapters: [6], checkpoints: ['cp-towertop'] },
  { text: "HEX'S RING OF POWER FILLS THE TOWER TOP. A DODGE OR GWEN'S SHIELD GETS YOU THROUGH.", chapters: [6], checkpoints: ['cp-towertop'] },
  // Chapter 7.
  { text: 'A SECURITY LENS LOCKS RED BEFORE IT FIRES. GET OUT OF ITS SCAN LIGHT.', chapters: [7] },
  { text: 'A FISHBOWL GRUNT WINDS ITS HARPOON BACK FIRST. A SMASH OR FIRE BREAKS THE BOWL AT ONCE.', chapters: [7] },
  { text: 'AN EEL GLOWS AND CRACKLES BEFORE ITS SHOCK. GET CLEAR, OR DRAIN ITS TANK.', chapters: [7] },
  { text: 'A JELLY STINGS AT A TOUCH. HIT ONE AND IT POPS THE ONES NEAR IT.', chapters: [7] },
  { text: 'A SCHOOL OF FISH BUNCHES UP AND TURNS BEFORE IT DARTS. MOVE OFF ITS LINE.', chapters: [7] },
  { text: 'UNDER WATER, WATCH YOUR AIR: THE RING GOES RED. COME UP, OR FIND AN AIR POCKET.', chapters: [7] },
  { text: 'RIPJAWS NEEDS NO AIR, AND NOTHING SWIMS FASTER.', chapters: [7], needs: 'ripjaws' },
  { text: 'HIT THE GLOWING LURE TO STUN DEEPMAW. STUNNED, HE TAKES DOUBLE.', chapters: [7], checkpoints: ['cp-moonpool'] },
  { text: 'WHEN THE LURE BLAZES, A RED LINE SHOWS HIS LUNGE. GET OFF IT; HE DRIFTS OPEN AFTER.', chapters: [7], checkpoints: ['cp-moonpool'] },
  { text: 'WHEN HE REARS BACK, A FLASH IS COMING THAT HURTS UP CLOSE. BACK OFF.', chapters: [7], checkpoints: ['cp-moonpool'] },
  { text: "DIAMONDHEAD'S SHIELD {K} FACING THE LURE BOUNCES ITS FLASH INTO DEEPMAW'S EYES.", chapters: [7], needs: 'diamondhead', checkpoints: ['cp-moonpool'] },
  { text: 'THE TAIL SLAM SENDS TWO SHOCKWAVES ALONG THE POOL FLOOR. JUMP THEM.', chapters: [7], checkpoints: ['cp-drydock'] },
  { text: 'THE ROLLING CHOMP COMES BACK OFF THE FAR WALL. JUMP IT BOTH WAYS.', chapters: [7], checkpoints: ['cp-drydock'] },
  { text: 'A ZONE MARKS WHERE HE BELLY FLOPS. IF HE LANDS ON A DECK, HE IS WIDE OPEN.', chapters: [7], checkpoints: ['cp-drydock'] },
  { text: 'FOUR ARMS CAN LIFT A STUNNED OR BEACHED DEEPMAW AND THROW HIM. ONCE A FIGHT.', chapters: [7], needs: 'fourarms', checkpoints: ['cp-drydock'] },
  { text: 'WHEN DEEPMAW WINDS UP A SWALLOW, THE PULL GETS STRONGER. GET AWAY FROM HIS MOUTH.', chapters: [7], checkpoints: ['cp-maelstrom'] },
  { text: 'WHAT HE SWALLOWS, HE SPITS BACK AS SHOTS. KEEP MOVING AFTER A SWALLOW.', chapters: [7], checkpoints: ['cp-maelstrom'] },
  // Chapter 8.
  { text: 'A CLOWN HOLDING A PIE UP IS ABOUT TO THROW IT. WATCH THE ARC.', chapters: [8] },
  { text: 'A JACK-IN-THE-BOX WINDS UP ITS TUNE FIRST. HIT IT WHILE IT WINDS AND IT JAMS.', chapters: [8] },
  { text: 'A BALLOON HOUND STRETCHES BEFORE IT SWOOPS, AND POPS INTO FEAR GAS. STAY OUT OF THE PUFF.', chapters: [8] },
  { text: 'LOW HITS TOPPLE A STILT WALKER; A ROLL OR A SMASH DOES IT AT ONCE. DOWN, HE TAKES MORE.', chapters: [8] },
  { text: 'IN THE MAZE, A REFLECTION COPIES YOUR ATTACK A BEAT LATER. HIT, THEN STEP AWAY.', chapters: [8] },
  { text: 'OUTSIDE HIS BOW, CACKLEJACK TAKES HALF. WHEN HE BOWS, EVERY HIT COUNTS DOUBLE.', chapters: [8], checkpoints: ['cp-bigtop'] },
  { text: 'HE DROPS JACK-IN-THE-BOXES INTO THE RING. JAM THEM BEFORE THEY PUNCH.', chapters: [8], checkpoints: ['cp-bigtop'] },
  { text: 'UP ON THE WIRE HE IS OUT OF REACH. PUT ONE OF HIS ACTS DOWN AND HE FALLS.', chapters: [8], checkpoints: ['cp-highwire'] },
  { text: 'PIES RAIN FROM THE HIGH WIRE. KEEP MOVING WHILE YOU FIGHT HIS ACTS.', chapters: [8], checkpoints: ['cp-highwire'] },
  { text: 'THE BALLOON SHRUGS OFF HITS. WHEN THE GRIN OPENS, HIT THE VALVE IN ITS THROAT.', chapters: [8], checkpoints: ['cp-bighead'] },
  { text: 'THE GRIN QUIVERS JUST BEFORE IT OPENS. BE IN FRONT OF IT THEN, CLEAR OF THE BALLOON.', chapters: [8], checkpoints: ['cp-bighead'] },
  { text: 'ROLL RICOCHET INTO THE OPEN GRIN: HE BOUNCES ROUND INSIDE, HITTING THE VALVE.', chapters: [8], needs: 'ricochet', checkpoints: ['cp-bighead'] },
  // Chapter 11.
  { text: 'EVERY PULSE TELLS THE MACHINES WHERE YOU STOOD. MOVE AFTER IT AND THEY MISS.', chapters: [11] },
  { text: 'SPIDER BOTS CROUCH WITH A RED EYE BEFORE THEY HOP. STEP ASIDE, THEN HIT THEM.', chapters: [11] },
  { text: 'A LAMP ON A POLE DRAWS A RED LINE WHERE ITS BEAM WILL BURN. GET OFF THE LINE.', chapters: [11] },
  { text: 'BELLOWS SWELL BEFORE THEY BLOW. HIT ONE WHILE IT BREATHES IN FOR EXTRA.', chapters: [11] },
  { text: 'WHEN AN ANVIL RAISES ITS HAMMER, LEAVE THE RED ZONE AND JUMP THE SHOCKWAVE.', chapters: [11] },
  { text: 'IN THE SKIFF, {J} FIRES AHEAD AND {K} PLOWS THROUGH ANYTHING FOR A MOMENT.', chapters: [11], checkpoints: ['cp-crossing'] },
  { text: "A RED RING SHOWS WHERE A GUARD DRONE'S SHOT WILL LAND. STEER OUT OF IT.", chapters: [11], checkpoints: ['cp-crossing'] },
  { text: 'FLY THROUGH THE RINGS: EVERY FEW GIVE A HEART BACK.', chapters: [11], checkpoints: ['cp-crossing'] },
  { text: 'IN THE HEART, EVERY PULSE ROLLS YOUR FORM. THE RING ROUND THE DIAL SAYS WHEN.', chapters: [11], checkpoints: ['cp-heart'] },
  { text: 'WITH THE LIGHTS OUT, EVERY PULSE ROLLS YOUR FORM AGAIN. THE RING ROUND THE DIAL SAYS WHEN.', chapters: [11], checkpoints: ['cp-lightsout'] },
  { text: 'THE PULSE COMES FASTER IN THE HEART. KEEP MOVING BETWEEN BEATS.', chapters: [11], checkpoints: ['cp-heart'] },
  { text: "LONGWATCH'S COAT TURNS MOST HITS. HIT THE LAMP ON HIS HEAD.", chapters: [11], checkpoints: ['cp-longwatch', 'cp-turning', 'cp-lightsout'] },
  { text: 'AFTER THREE SWEEPS HIS LAMP OVERHEATS. WHITE-HOT, IT TAKES TRIPLE: GO ALL IN.', chapters: [11], checkpoints: ['cp-longwatch', 'cp-turning', 'cp-lightsout'] },
  { text: 'THE LAMP SWEEP RUNS ALONG ITS RED LINE AT ANKLE HEIGHT. JUMP IT.', chapters: [11], checkpoints: ['cp-longwatch', 'cp-turning', 'cp-lightsout'] },
  { text: 'THE RING CARRIES YOU. WALK AGAINST IT, AND WATCH FOR SPIDER BOTS DROPPING IN.', chapters: [11], checkpoints: ['cp-turning'] },
  { text: 'A RED LANE ACROSS THE FLOOR MEANS HE IS ABOUT TO CHARGE. GET OFF IT.', chapters: [11], checkpoints: ['cp-turning', 'cp-lightsout'] },
  { text: "A TROOPER'S RED LINE LOCKS JUST BEFORE IT FIRES. STEP OFF IT, OR GET BEHIND IRONCROWN.", chapters: [12] },
  { text: 'THE RING ROUND THE DIAL FILLS BEFORE EVERY RALLY. STUNNED MACHINES TAKE MORE DAMAGE.', chapters: [12] },
  { text: 'A RED CIRCLE ON THE FLOOR IS A POD COMING DOWN. SMASH IT BEFORE IT OPENS.', chapters: [12] },
  { text: 'A SIPHON LENS DRINKS THE LIGHT, THEN VENTS IT. HIT IT WHILE IT VENTS FOR DOUBLE.', chapters: [12] },
  { text: 'HIT WHAT IRONCROWN HITS IN THE SAME HALF SECOND: TEAM-UP!', chapters: [12] },
  { text: 'BREAK THE SIPHON LENSES: EACH ONE OPENS A SHUTTER ON THE CORE.', chapters: [12], checkpoints: ['cp-siphon'] },
  { text: 'A CLAMP ARM STAYS PLANTED AFTER IT SLAMS. HIT ITS JOINT.', chapters: [12], checkpoints: ['cp-siphon'] },
  { text: "THE SWEEP RUNS ALONG THE FLOOR. JUMP IT, OR GET BEHIND IRONCROWN'S SHIELD.", chapters: [12], checkpoints: ['cp-siphon'] },
  { text: 'AN ENGINE HEART STAYS OPEN AFTER IT VENTS. THAT IS YOUR WINDOW!', chapters: [12], checkpoints: ['cp-fall'] },
  { text: 'THE SWAT COMES ACROSS THE BACK AT ANKLE HEIGHT. JUMP IT.', chapters: [12], checkpoints: ['cp-fall'] },
  { text: 'THE CANNON FIRES ALONG ITS RED LANE AT CHEST HEIGHT. JUMP IT.', chapters: [12], checkpoints: ['cp-zenith'] },
  { text: 'A STOMP SENDS A SHOCKWAVE EACH WAY. JUMP IT.', chapters: [12], checkpoints: ['cp-zenith'] },
  { text: 'CAUGHT BY THE SIPHON? HIT THE TETHER {J} TO TEAR FREE. THE CHEST OPENS AFTER.', chapters: [12], checkpoints: ['cp-zenith'] },
  { text: 'HOLD {K} TO CHARGE NOVA, THEN LET GO AT THE OPEN CHEST.', chapters: [12], checkpoints: ['cp-zenith'] },
];

/** The tips for a Game Over in `chapter` with `aliens` on the dial; at a `checkpoint` with tips of its own, only those. */
export function tipsFor(chapter: number, aliens: readonly string[], checkpoint: string | null = null): readonly GameOverTip[] {
  const fits = GAME_OVER_TIPS.filter((t) => (!t.chapters || t.chapters.includes(chapter)) && (!t.needs || aliens.includes(t.needs)));
  const here = checkpoint === null ? [] : fits.filter((t) => t.checkpoints?.includes(checkpoint));
  return here.length > 0 ? here : fits.filter((t) => !t.checkpoints);
}
