import { CHAPTER_10, KEEP_SETS } from '../levels/chapter10';
import { IroncrownBoss } from '../entities/bosses/ironcrown/IroncrownBoss';
import { ArbalistBrain, SentinelBrain, ShieldbearerBrain, SquireBrain } from '../entities/enemies/keep/brains';
import { KeepBackdrop } from '../scenes/level/keep/KeepBackdrop';
import { enterKeep, keepArtRes } from '../scenes/level/keep/presentation';
import { buildKeepStory } from '../scenes/level/keep/story';
import { makeKeepArt } from '../scenes/preload/cartoon/keep/keepArt';
import { KEEP_ANIMS, KEEP_ASSETS } from '../scenes/preload/cartoon/keep/keepSheets';
import { makeKeepTiles, KEEP_SET_OFFSET, KEEP_TILE_PAD, KEEP_TILES_KEY } from '../scenes/preload/cartoon/keep/tiles';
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
import { MANOR } from '../systems/audio/tracks/karachi';
import { MINE } from '../systems/audio/tracks/bounty';
import { SUBWAY } from '../systems/audio/tracks/city';
import type { ChapterModule } from './types';

const setAt = (x: number) => KEEP_SETS.find((s) => x >= s.from && x < s.to)?.set ?? 'stone';

/** Chapter 10, The Iron Vigil: a heist on Ravenspire Keep and the starship under it (HD). */
export const CHAPTER: ChapterModule = {
  level: CHAPTER_10,
  // The family and the older aliens frame by frame from the drawings the game already has (the ghost alien's slot
  // is dark from Chapter 9 on); Chapter 10's own cast (the knights, IRONCROWN, Bramble) is painted in code.
  prepare: () => loadCutouts([BEN_FRAMES, GWEN_FRAMES, MAX_FRAMES, HEATBLAST_FRAMES, FOURARMS_FRAMES, XLR8_FRAMES, WILDMUTT_FRAMES, STINKFLY_FRAMES, UPGRADE_FRAMES, DIAMONDHEAD_FRAMES, GREYMATTER_FRAMES, RIPJAWS_FRAMES, HUD_ICONS, HUD_PROPS, FAMILY_PORTRAITS]),
  enter: (scene) => {
    enterKeep(scene);
  },
  backdrop: (scene, level, world) => {
    const res = keepArtRes(scene.game);
    makeKeepArt(scene, res);
    makeKeepTiles(scene, res);
    // Each stretch has its own material: the shore's rock, the keep's stone, the hall's flagstones, the wreck's hull.
    world.useHdTiles(scene, KEEP_TILES_KEY, res, KEEP_TILE_PAD, (f, x) => f + KEEP_SET_OFFSET[setAt(x)]);
    return new KeepBackdrop(scene, level, world);
  },
  story: buildKeepStory,
  art: [{ assets: KEEP_ASSETS, anims: KEEP_ANIMS }],
  // Until the owner's recordings arrive: Chapter 6's manor theme in the castle, Chapter 5's mine in the wreck,
  // Chapter 4's subway (driving) once the castle is awake.
  tracks: { manor: MANOR, mine: MINE, subway: SUBWAY },
  track: (tileX) => (tileX !== null && tileX >= 330 ? 'subway' : tileX !== null && tileX >= 284 ? 'mine' : 'manor'),
  bosses: { ironcrown: { music: 'boss', hologram: [], create: (scene, world, x) => new IroncrownBoss(scene, world, x) } },
  brains: {
    squire: (o) => new SquireBrain(o),
    shieldbearer: (o) => new ShieldbearerBrain(o),
    arbalist: (o) => new ArbalistBrain(o),
    sentinel: (o) => new SentinelBrain(o),
  },
};
