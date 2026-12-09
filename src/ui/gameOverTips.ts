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
