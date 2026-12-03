import { ZENITH_FORM } from '../aliens/zenith';
import { CHAPTER_12, NIGHTFALL_GATE_X, NIGHTFALL_SHIP_X } from '../levels/chapter12';
import { NightfallWorld } from '../scenes/level/nightfall/world/NightfallWorld';
import { FlatNightfallWorld } from '../scenes/level/nightfall/world/FlatNightfallWorld';
import type { NightfallView } from '../scenes/level/nightfall/world/view';
import { threeAvailable } from '../three/renderer';
import { BreacherBrain, LensBrain, SeekerBrain, TrooperBrain } from '../entities/enemies/fleet/brains';
import { FLEET_ANIMS, FLEET_ASSETS } from '../scenes/preload/cartoon/fleet/fleetSheets';
import { enterNightfall } from '../scenes/level/nightfall/presentation';
import { loadCutouts, type CutoutMeta } from '../scenes/preload/cartoon/cutout/cutout';
import { ENGINE } from '../systems/audio/tracks/karachi';
import { HUNTERS, MINE } from '../systems/audio/tracks/bounty';
import { buildNightfallStory } from '../scenes/level/nightfall/story';
import { NightfallBoss } from '../entities/bosses/nightfall/NightfallBoss';
import { RUN_SCENE, RunScene } from '../scenes/level/nightfall/run/RunScene';
import { SCENES } from '../scenes/SceneKeys';
import type { ChapterModule } from './types';

/**
 * SLOT (owner): the cutout drawings this chapter loads before it starts. Chapter 12 paints only its own original
 * cast (`CH12_CAST` in scenes/level/nightfall/presentation.ts); the owner opts in the family's and the show's
 * aliens' drawings here, with their rigs there.
 */
const CH12_CUTOUTS: readonly CutoutMeta[] = [];

/** The world the backdrop made for this level (the story's set pieces move its camera and light). */
let world: NightfallView | null = null;

/** Chapter 12, Nightfall: the siege of the Lantern and the flagship NIGHTFALL, in 3D around the lane (HD). */
export const CHAPTER: ChapterModule = {
  level: CHAPTER_12,
  prepare: () => loadCutouts(CH12_CUTOUTS),
  enter: (scene) => {
    enterNightfall(scene, FLEET_ANIMS);
  },
  backdrop: (scene, level, lane) => {
    if (!threeAvailable(scene.game)) {
      // No WebGL 2 (three.js needs it): the lane's own tiles over a plain sky.
      world = new FlatNightfallWorld(scene, NIGHTFALL_GATE_X, NIGHTFALL_SHIP_X);
      return world;
    }
    // The 3D world draws the ground; the tile layer stays for collision.
    lane.layer.setVisible(false);
    world = new NightfallWorld(scene, level, NIGHTFALL_GATE_X, NIGHTFALL_SHIP_X);
    return world;
  },
  story: (kit, resumeX, beats) => buildNightfallStory(world!)(kit, resumeX, beats),
  // SLOT (owner): `hologram` holds the villain's broadcast before the fight (he is heard, never seen); empty, it plays nothing.
  bosses: { nightfall: { music: 'boss', hologram: [], create: (scene, bw, x) => new NightfallBoss(scene, bw, x) } },
  art: [{ assets: FLEET_ASSETS, anims: FLEET_ANIMS }, ZENITH_FORM.art],
  brains: {
    trooper: (o) => new TrooperBrain(o),
    seeker: () => new SeekerBrain(),
    breacher: () => new BreacherBrain(),
    lens: () => new LensBrain(),
  },
  // Until the owner's recordings arrive: Chapter 5's mine in the siege, Chapter 6's engine at the hangar, the
  // hunters' drive in the flagship, the shared boss theme for NIGHTFALL.
  tracks: { mine: MINE, engine: ENGINE, hunters: HUNTERS },
  scenes: [{ key: RUN_SCENE, scene: RunScene, below: SCENES.ui }],
  track: (tileX) => (tileX !== null && tileX >= NIGHTFALL_SHIP_X ? 'hunters' : tileX !== null && tileX >= NIGHTFALL_GATE_X ? 'engine' : 'mine'),
};
