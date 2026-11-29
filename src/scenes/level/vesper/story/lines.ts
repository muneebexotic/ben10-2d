import type { Line } from '../../story/Dialogue';

/**
 * Chapter 9's dialogue (the game's own). Moods pick the family's faces and
 * poses their drawings in the world (`Talkers`); UMBRA speaks with a portrait
 * painted from his rig.
 */

/** The coast road, before the watch tears open. */
export const CH9_ROAD: readonly Line[] = [
  { who: 'max', text: 'THE ALTERNATOR. AGAIN. IN A THUNDERSTORM. OF COURSE.', ms: 2600, mood: 'neutral', pose: 'think' },
  { who: 'gwen', text: 'THERE\'S AN OBSERVATORY UP THE HILL. THEY\'LL HAVE A PHONE.', ms: 2600, mood: 'neutral', pose: 'point' },
  { who: 'ben', text: 'GUYS. THE WATCH IS DOING THE THING AGAIN. THE SPINNING THING.', ms: 2600, mood: 'shocked', pose: 'lookHands' },
];

/** The watch tears open. */
export const CH9_TORN: readonly Line[] = [
  { who: 'umbra', text: 'ALL SUMMER IN THAT WATCH, BEN. LISTENING. WAITING.', ms: 2800 },
  { who: 'umbra', text: 'THANK YOU FOR THE STORM.', ms: 2000 },
  { who: 'ben', text: 'WHO-- WHAT ARE YOU?! GIVE THAT BACK! THAT\'S MY GHOST GUY!', ms: 2400, mood: 'angry', pose: 'point' },
  { who: 'umbra', text: 'YOUR GHOST? I WAS INSIDE HIM THE WHOLE TIME. I\'LL TAKE IT FROM HERE.', ms: 3000 },
];

/** After UMBRA flies off up the hill. */
export const CH9_AFTER: readonly Line[] = [
  { who: 'gwen', text: 'THE OBSERVATORY. HE WENT INTO THE OBSERVATORY. ALL THE LIGHTS JUST WENT OUT.', ms: 2800, mood: 'shocked', pose: 'point' },
  { who: 'ben', text: 'THE SLOT\'S DARK. LIKE HE WAS NEVER THERE. GRANDPA, WHAT WAS THAT?', ms: 2800, mood: 'shocked', pose: 'lookHands' },
  { who: 'max', text: 'I DON\'T KNOW. BUT IT RAN FROM THE LIGHTNING. STAY TOGETHER. AND STAY IN THE LIGHT.', ms: 3000, mood: 'neutral' },
];

/** GRANDPA?: UMBRA takes Max in the parlour. */
export const CH9_POSSESSED: readonly Line[] = [
  { who: 'umbra', text: 'THE OLD MAN HAS SUCH A LOUD MIND. SO MANY SECRETS. ROOM FOR ONE MORE.', ms: 2800 },
  { who: 'ben', text: 'GRANDPA?!', ms: 1400, mood: 'shocked' },
  { who: 'umbra', text: 'GRANDPA\'S RESTING, BEN. LET\'S PLAY IN THE DARK.', ms: 2400 },
  { who: 'gwen', text: 'BEN! THE LAMPS! IT HATES THE LIGHT. LIGHT THEM ALL!', ms: 2400, mood: 'shocked', pose: 'point' },
];

/** Max comes round. */
export const CH9_FREED: readonly Line[] = [
  { who: 'max', text: '...WHY IS EVERYBODY STARING AT ME?', ms: 2200, mood: 'neutral', pose: 'think' },
  { who: 'gwen', text: 'GRANDPA! YOU WERE-- IT WAS IN YOU!', ms: 2000, mood: 'shocked' },
  { who: 'max', text: 'I KNOW. I SAW WHAT IT WANTS. THE WATCH, BEN. EVERY ALIEN IN IT.', ms: 2800, mood: 'neutral' },
  { who: 'max', text: 'AND I SAW WHAT IT\'S AFRAID OF. NOT LAMPS. THE SUN.', ms: 2600, mood: 'neutral', pose: 'point' },
  { who: 'ben', text: 'SO WE WAIT FOR MORNING AND HE MELTS?', ms: 2200, mood: 'neutral', pose: 'shrug' },
  { who: 'max', text: 'DAWN\'S AN HOUR OFF. THAT DOME HAS THE BIGGEST MIRROR IN THE STATE. OPEN IT, AND WE BRING THE MORNING TO HIM.', ms: 3400, mood: 'happy' },
  { who: 'max', text: 'BUT THE POWER\'S OUT. THE GENERATOR\'S IN THE OLD MINE UNDER THE HILL. GET IT RUNNING. I\'LL BE ON THE RADIO.', ms: 3400, mood: 'neutral' },
];

/** The generator starts. */
export const CH9_POWER: readonly Line[] = [
  { who: 'max', text: 'I SEE LIGHTS UP THERE! NICE WORK. NOW GET TO THAT DOME, AND HURRY. HE KNOWS WE\'RE COMING.', ms: 3000, mood: 'happy' },
];

/** Gwen's banter as she walks with Ben. */
export const CH9_GWEN_CHATTER: readonly string[] = [
  'STAY NEAR THE LAMPS.',
  'I HATE THIS PLACE.',
  'DID THAT SHADOW JUST MOVE?',
  'LIGHTNING! NOW, BEN!',
  'NO GHOST GUY. WE\'LL MANAGE.',
];
