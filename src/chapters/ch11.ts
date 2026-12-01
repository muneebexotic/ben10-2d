import { CHAPTER_11, LANTERN_GATE_X } from '../levels/chapter11';
import { LanternWorld } from '../scenes/level/lantern/world/LanternWorld';
import { FlatLanternWorld } from '../scenes/level/lantern/world/FlatLanternWorld';
import type { LanternView } from '../scenes/level/lantern/world/view';
import { threeAvailable } from '../three/renderer';
import { AnvilBrain, BellowsBrain, LamplighterBrain, TinkerBrain } from '../entities/enemies/lantern/brains';
import { LANTERN_ANIMS, LANTERN_ASSETS } from '../scenes/preload/cartoon/lantern/lanternSheets';
import { enterLantern } from '../scenes/level/lantern/presentation';
import { loadCutouts } from '../scenes/preload/cartoon/cutout/cutout';
import { BEN_FRAMES } from '../scenes/preload/cartoon/cutout/benFrames';
import { GWEN_FRAMES } from '../scenes/preload/cartoon/cutout/gwenFrames';
import { MAX_FRAMES } from '../scenes/preload/cartoon/cutout/maxFrames';
import { HEATBLAST_FRAMES } from '../scenes/preload/cartoon/cutout/heatblastFrames';
import { FOURARMS_FRAMES } from '../scenes/preload/cartoon/cutout/fourarmsFrames';
import { XLR8_FRAMES } from '../scenes/preload/cartoon/cutout/xlr8Frames';
import { WILDMUTT_FRAMES } from '../scenes/preload/cartoon/cutout/wildmuttFrames';
import { STINKFLY_FRAMES } from '../scenes/preload/cartoon/cutout/stinkflyFrames';
import { UPGRADE_FRAMES } from '../scenes/preload/cartoon/cutout/upgradeFrames';
import { DIAMONDHEAD_FRAMES } from '../scenes/preload/cartoon/cutout/diamondheadFrames';
import { GREYMATTER_FRAMES } from '../scenes/preload/cartoon/cutout/greymatterFrames';
import { RIPJAWS_FRAMES } from '../scenes/preload/cartoon/cutout/ripjawsFrames';
import { HUD_ICONS } from '../scenes/preload/cartoon/cutout/hudIcons';
import { HUD_PROPS } from '../scenes/preload/cartoon/cutout/hudProps';
import { FAMILY_PORTRAITS } from '../scenes/preload/cartoon/cutout/familyPortraits';
import { ENGINE } from '../systems/audio/tracks/karachi';
import { DIVE, HUNTERS, MINE } from '../systems/audio/tracks/bounty';
import { CROSSING_SCENE, CrossingScene } from '../scenes/level/lantern/crossing/CrossingScene';
import { SCENES } from '../scenes/SceneKeys';
import { LongwatchBoss } from '../entities/bosses/longwatch/LongwatchBoss';
import { buildLanternStory } from '../scenes/level/lantern/story';
import type { ChapterModule } from './types';

/** Where THE HEART starts (tiles): its plating and light. */
const HEART_X = 252;

/** The world the backdrop made for this level (the story's set pieces move its camera and light). */
let world: LanternView | null = null;

/** Chapter 11, Self-Destruct: the Lantern, in 3D around the lane (HD). */
export const CHAPTER: ChapterModule = {
  level: CHAPTER_11,
  // The family and the older aliens frame by frame from the drawings the game already has; Chapter 11's own cast
  // (the Lantern's machines, LONGWATCH) is painted in code, and its world is three.js.
  prepare: () => loadCutouts([BEN_FRAMES, GWEN_FRAMES, MAX_FRAMES, HEATBLAST_FRAMES, FOURARMS_FRAMES, XLR8_FRAMES, WILDMUTT_FRAMES, STINKFLY_FRAMES, UPGRADE_FRAMES, DIAMONDHEAD_FRAMES, GREYMATTER_FRAMES, RIPJAWS_FRAMES, HUD_ICONS, HUD_PROPS, FAMILY_PORTRAITS]),
  enter: (scene) => {
    enterLantern(scene, LANTERN_ANIMS);
  },
  backdrop: (scene, level, lane) => {
    // The 3D world draws the ground; the tile layer stays for collision.
    if (!threeAvailable(scene.game)) {
      // No WebGL 2 (three.js needs it): the lane's own tiles over a plain sky.
      world = new FlatLanternWorld(scene, LANTERN_GATE_X);
      return world;
    }
    lane.layer.setVisible(false);
    world = new LanternWorld(scene, level, LANTERN_GATE_X, HEART_X);
    return world;
  },
  story: (kit, resumeX, beats) => buildLanternStory(world!)(kit, resumeX, beats),
  bosses: { longwatch: { music: 'boss', hologram: [], create: (scene, bw, x) => new LongwatchBoss(scene, bw, x) } },
  art: [{ assets: LANTERN_ASSETS, anims: LANTERN_ANIMS }],
  brains: {
    tinker: () => new TinkerBrain(),
    lamplighter: (o) => new LamplighterBrain(o),
    bellows: (o) => new BellowsBrain(o),
    anvil: (o) => new AnvilBrain(o),
  },
  // Until the owner's recordings arrive: Chapter 5's mine on the shell, Chapter 6's clockwork engine inside, the
  // hunters' drive in the Heart, the shared boss theme for LONGWATCH.
  tracks: { mine: MINE, engine: ENGINE, hunters: HUNTERS, dive: DIVE },
  scenes: [{ key: CROSSING_SCENE, scene: CrossingScene, below: SCENES.ui }],
  track: (tileX) => (tileX !== null && tileX >= HEART_X ? 'hunters' : tileX !== null && tileX >= LANTERN_GATE_X ? 'engine' : 'mine'),
};
