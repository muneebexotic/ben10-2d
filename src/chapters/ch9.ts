import { CHAPTER_9, VESPER_SETS } from '../levels/chapter9';
import { UmbraBoss } from '../entities/bosses/umbra/UmbraBoss';
import { CrowBrain, OrreryBrain, RockerBrain, ShadeBrain } from '../entities/enemies/vesper/brains';
import { VesperBackdrop } from '../scenes/level/vesper/VesperBackdrop';
import { enterVesper, vesperArtRes } from '../scenes/level/vesper/presentation';
import { buildVesperStory } from '../scenes/level/vesper/story';
import { makeVesperArt } from '../scenes/preload/cartoon/vesper/vesperArt';
import { VESPER_ANIMS, VESPER_ASSETS } from '../scenes/preload/cartoon/vesper/vesperSheets';
import { makeVesperTiles, VESPER_SET_OFFSET, VESPER_TILE_PAD, VESPER_TILES_KEY } from '../scenes/preload/cartoon/vesper/tiles';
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
import { CH9_BEATS } from '../config/chapter9';
import { CH9_GWEN_CHATTER } from '../scenes/level/vesper/story/lines';
import { MANOR } from '../systems/audio/tracks/karachi';
import { MINE } from '../systems/audio/tracks/bounty';
import { VesperCliffhanger } from '../scenes/actEnd/VesperCliffhanger';
import type { ChapterModule } from './types';

const setAt = (x: number) => VESPER_SETS.find((s) => x >= s.from && x < s.to)?.set ?? 'hill';

/** Chapter 9, Umbra: the storm on Mount Vesper and its observatory (HD). */
export const CHAPTER: ChapterModule = {
  level: CHAPTER_9,
  // The family and the older aliens frame by frame from the owner's drawings (the ghost alien's slot goes dark in the
  // cold open, so his aren't needed); Chapter 9's own cast is painted in code.
  prepare: () => loadCutouts([BEN_FRAMES, GWEN_FRAMES, MAX_FRAMES, HEATBLAST_FRAMES, FOURARMS_FRAMES, XLR8_FRAMES, WILDMUTT_FRAMES, STINKFLY_FRAMES, UPGRADE_FRAMES, DIAMONDHEAD_FRAMES, GREYMATTER_FRAMES, RIPJAWS_FRAMES, HUD_ICONS, HUD_PROPS, FAMILY_PORTRAITS]),
  // The HD look, with UMBRA's portrait painted from his rig.
  enter: (scene) => {
    enterVesper(scene);
  },
  backdrop: (scene, level, world) => {
    const res = vesperArtRes(scene.game);
    makeVesperArt(scene, res);
    makeVesperTiles(scene, res);
    // Each stretch has its own material: the wet hillside, the house's boards, the cave's rock, the observatory's tiles.
    world.useHdTiles(scene, VESPER_TILES_KEY, res, VESPER_TILE_PAD, (f, x) => f + VESPER_SET_OFFSET[setAt(x)]);
    return new VesperBackdrop(scene, level, world);
  },
  story: buildVesperStory,
  // Gwen walks with Ben from the road to the dome.
  gwen: { chatter: CH9_GWEN_CHATTER, runSpeed: CH9_BEATS.gwenFollow },
  art: [{ assets: VESPER_ASSETS, anims: VESPER_ANIMS }],
  // Until the owner's recordings arrive: Chapter 6's manor theme on the hill and indoors, Chapter 5's mine theme underground.
  tracks: { manor: MANOR, mine: MINE },
  track: (tileX) => (tileX !== null && tileX >= 178 && tileX < 251 ? 'mine' : 'manor'),
  bosses: { umbra: { music: 'boss', hologram: [], create: (scene, world, x) => new UmbraBoss(scene, world, x) } },
  // Act 3's last scene, before ACT 3 COMPLETE (the first clear).
  cliffhanger: (scene) => new VesperCliffhanger(scene),
  brains: {
    shade: () => new ShadeBrain(),
    crow: () => new CrowBrain(),
    rocker: () => new RockerBrain(),
    orrery: () => new OrreryBrain(),
  },
};
