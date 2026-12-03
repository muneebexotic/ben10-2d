import type Phaser from 'phaser';
import type { CartoonManifest } from '../../../config/cartoon/types';
import { BEN_CARTOON } from '../../../config/cartoon/ben';
import { GWEN_CARTOON } from '../../../config/cartoon/gwen';
import { MAX_CARTOON } from '../../../config/cartoon/max';
import { KEVIN_CARTOON } from '../../../config/cartoon/kevin';
import { HEATBLAST_CARTOON } from '../../../config/cartoon/heatblast';
import { FOURARMS_CARTOON } from '../../../config/cartoon/fourarms';
import { XLR8_CARTOON } from '../../../config/cartoon/xlr8';
import { WILDMUTT_CARTOON } from '../../../config/cartoon/wildmutt';
import { STINKFLY_CARTOON } from '../../../config/cartoon/stinkfly';
import { UPGRADE_CARTOON } from '../../../config/cartoon/upgrade';
import { DIAMONDHEAD_CARTOON } from '../../../config/cartoon/diamondhead';
import { GHOSTFREAK_CARTOON } from '../../../config/cartoon/ghostfreak';
import { GREYMATTER_CARTOON } from '../../../config/cartoon/greymatter';
import { RIPJAWS_CARTOON } from '../../../config/cartoon/ripjaws';
import { RICOCHET_CARTOON } from '../../../config/cartoon/ricochet';
import { BRAMBLE_CARTOON } from '../../../config/cartoon/bramble';
import { WARDEN_CARTOON } from '../../../config/cartoon/warden';
import { GRUNT_CARTOON } from '../../../config/cartoon/grunt';
import { EEL_CARTOON } from '../../../config/cartoon/eel';
import { JELLY_CARTOON } from '../../../config/cartoon/jelly';
import { GNASHER_CARTOON } from '../../../config/cartoon/gnasher';
import { DEEPMAW_CARTOON } from '../../../config/cartoon/deepmaw';
import { CROW_CARTOON, ORRERY_CARTOON, ROCKER_CARTOON, SHADE_CARTOON, UMBRA_CARTOON } from '../../../config/cartoon/vesper';
import { ARBALIST_CARTOON, IRONCROWN_CARTOON, SENTINEL_CARTOON, SHIELDBEARER_CARTOON, SQUIRE_CARTOON } from '../../../config/cartoon/keep';
import { ANVIL_CARTOON, BELLOWS_CARTOON, LAMPLIGHTER_CARTOON, LONGWATCH_CARTOON, TINKER_CARTOON } from '../../../config/cartoon/lantern';
import { BIGHEAD_CARTOON, CACKLEJACK_CARTOON, GRINNER_CARTOON, HOUND_CARTOON, IRONJAW_CARTOON, JACKBOX_CARTOON, STILTS_CARTOON, TANGLE_CARTOON } from '../../../config/cartoon/circus';
import type { AnimDef } from '../assetTypes';
import { makeHdTexture } from './hdTexture';
import { rigFrames, rigTextureKey, type RigDef } from './rig';
import { benRig } from './characters/ben';
import { gwenRig } from './characters/gwen';
import { maxRig } from './characters/max';
import { kevinRig } from './characters/kevin';
import { heatblastRig } from './characters/heatblast';
import { fourarmsRig } from './characters/fourarms';
import { xlr8Rig } from './characters/xlr8';
import { wildmuttRig } from './characters/wildmutt';
import { stinkflyRig } from './characters/stinkfly';
import { upgradeRig } from './characters/upgrade';
import { diamondheadRig } from './characters/diamondhead';
import { ghostfreakRig } from './characters/ghostfreak';
import { greymatterRig } from './characters/greymatter';
import { ripjawsRig } from './characters/ripjaws';
import { ricochetRig } from './characters/ricochet';
import { brambleRig } from './characters/bramble';
import { wardenRig } from './characters/deep/warden';
import { gruntRig } from './characters/deep/grunt';
import { eelRig } from './characters/deep/eel';
import { jellyRig } from './characters/deep/jelly';
import { gnasherRig } from './characters/deep/gnasher';
import { deepmawRig } from './characters/deepmaw';
import { grinnerRig, houndRig, jackboxRig, stiltsRig } from './characters/circus/goons';
import { bigHeadRig, cacklejackRig, ironjawRig, tangleRig } from './characters/circus/stars';
import { crowRig, orreryRig, rockerRig, shadeRig } from './characters/vesper/cast';
import { anvilRig, bellowsRig, lamplighterRig, tinkerRig } from './characters/lantern/cast';
import { longwatchRig } from './characters/lantern/longwatch';
import { breacherRig, lensRig, seekerRig, trooperRig } from './characters/fleet/cast';
import { BREACHER_CARTOON, LENS_CARTOON, SEEKER_CARTOON, TROOPER_CARTOON } from '../../../config/cartoon/fleet';
import { umbraRig } from './characters/vesper/umbra';
import { arbalistRig, sentinelRig, shieldbearerRig, squireRig } from './characters/keep/cast';
import { ironcrownRig } from './characters/keep/ironcrown';
import { mirrorSpec, type MirrorSpec } from '../../../systems/hd/HdMirror';

/** A character the HD chapters can draw: its manifest and its rig. */
export interface CastRig {
  manifest: CartoonManifest;
  rig: () => RigDef;
  /** Only these chapters draw it: its atlas is painted when one of them enters, not by every HD chapter. */
  chapter?: number | readonly number[];
}

/** Every rigged character, by manifest id. */
export const CARTOON_CAST: readonly CastRig[] = [
  { manifest: BEN_CARTOON, rig: benRig },
  { manifest: GWEN_CARTOON, rig: gwenRig },
  { manifest: MAX_CARTOON, rig: maxRig },
  { manifest: KEVIN_CARTOON, rig: kevinRig },
  { manifest: HEATBLAST_CARTOON, rig: heatblastRig },
  { manifest: FOURARMS_CARTOON, rig: fourarmsRig },
  { manifest: XLR8_CARTOON, rig: xlr8Rig },
  { manifest: WILDMUTT_CARTOON, rig: wildmuttRig },
  { manifest: STINKFLY_CARTOON, rig: stinkflyRig },
  { manifest: UPGRADE_CARTOON, rig: upgradeRig },
  { manifest: DIAMONDHEAD_CARTOON, rig: diamondheadRig },
  { manifest: GHOSTFREAK_CARTOON, rig: ghostfreakRig },
  { manifest: GREYMATTER_CARTOON, rig: greymatterRig },
  { manifest: RIPJAWS_CARTOON, rig: ripjawsRig },
  // Chapter 8's alien (an original design, painted in code).
  { manifest: RICOCHET_CARTOON, rig: ricochetRig },
  // Chapter 10's alien (an original design, painted in code).
  { manifest: BRAMBLE_CARTOON, rig: brambleRig },
  // Chapter 7's enemies.
  { manifest: WARDEN_CARTOON, rig: wardenRig },
  { manifest: GRUNT_CARTOON, rig: gruntRig },
  { manifest: EEL_CARTOON, rig: eelRig },
  { manifest: JELLY_CARTOON, rig: jellyRig },
  { manifest: GNASHER_CARTOON, rig: gnasherRig },
  // Chapter 7's boss (drawn by its own actor, not over a game sheet).
  { manifest: DEEPMAW_CARTOON, rig: deepmawRig },
  // Chapter 8's goons and traps (original designs, painted in code).
  { manifest: GRINNER_CARTOON, rig: grinnerRig },
  { manifest: JACKBOX_CARTOON, rig: jackboxRig },
  { manifest: HOUND_CARTOON, rig: houndRig },
  { manifest: STILTS_CARTOON, rig: stiltsRig },
  // Chapter 8's stars and its boss (drawn by their own actors, not over game sheets).
  { manifest: CACKLEJACK_CARTOON, rig: cacklejackRig },
  { manifest: IRONJAW_CARTOON, rig: ironjawRig },
  { manifest: TANGLE_CARTOON, rig: tangleRig },
  { manifest: BIGHEAD_CARTOON, rig: bigHeadRig },
  // Chapter 9's enemies (original designs, painted in code).
  { manifest: SHADE_CARTOON, rig: shadeRig, chapter: 9 },
  { manifest: CROW_CARTOON, rig: crowRig, chapter: 9 },
  { manifest: ROCKER_CARTOON, rig: rockerRig, chapter: 9 },
  { manifest: ORRERY_CARTOON, rig: orreryRig, chapter: 9 },
  // Chapter 9's boss (drawn by its own actor).
  { manifest: UMBRA_CARTOON, rig: umbraRig, chapter: 9 },
  // Chapter 10's knights and their Grand Marshal (original designs, painted in code).
  { manifest: SQUIRE_CARTOON, rig: squireRig, chapter: 10 },
  { manifest: SHIELDBEARER_CARTOON, rig: shieldbearerRig, chapter: 10 },
  { manifest: ARBALIST_CARTOON, rig: arbalistRig, chapter: 10 },
  { manifest: SENTINEL_CARTOON, rig: sentinelRig, chapter: 10 },
  // Chapter 12: IRONCROWN fights at Ben's side.
  { manifest: IRONCROWN_CARTOON, rig: ironcrownRig, chapter: [10, 12] },
  { manifest: TINKER_CARTOON, rig: tinkerRig, chapter: 11 },
  { manifest: LAMPLIGHTER_CARTOON, rig: lamplighterRig, chapter: 11 },
  { manifest: BELLOWS_CARTOON, rig: bellowsRig, chapter: 11 },
  { manifest: ANVIL_CARTOON, rig: anvilRig, chapter: 11 },
  { manifest: LONGWATCH_CARTOON, rig: longwatchRig, chapter: 11 },
  { manifest: TROOPER_CARTOON, rig: trooperRig, chapter: 12 },
  { manifest: SEEKER_CARTOON, rig: seekerRig, chapter: 12 },
  { manifest: BREACHER_CARTOON, rig: breacherRig, chapter: 12 },
  { manifest: LENS_CARTOON, rig: lensRig, chapter: 12 },
];

const built = new Map<string, RigDef>();

/** A character's rig (built once). */
export function castRig(id: string): RigDef {
  let rig = built.get(id);
  if (!rig) {
    const entry = CARTOON_CAST.find((c) => c.manifest.id === id);
    if (!entry) throw new Error(`No cartoon rig for ${id}`);
    rig = entry.rig();
    built.set(id, rig);
  }
  return rig;
}

/**
 * Paints the rigs' parts atlases at `res` (once per key): every shared rig, plus `chapter`'s own (a rig scoped to
 * another chapter is left unpainted: Chapters 7 and 8 never draw Chapter 9's cast). Returns the time it took (ms).
 */
export function makeCastArt(scene: Phaser.Scene, res: number, chapter?: number): number {
  let ms = 0;
  for (const c of CARTOON_CAST) {
    if (c.chapter !== undefined && !(typeof c.chapter === 'number' ? c.chapter === chapter : chapter !== undefined && c.chapter.includes(chapter))) continue;
    ms += makeHdTexture(scene, rigTextureKey(c.manifest.id), rigFrames(castRig(c.manifest.id)), res);
  }
  return ms;
}

/** Paints just these rigs' atlases (a chapter that draws only its own cast). Returns the time it took (ms). */
export function makeCastArtOf(scene: Phaser.Scene, res: number, ids: readonly string[]): number {
  let ms = 0;
  for (const id of ids) ms += makeHdTexture(scene, rigTextureKey(id), rigFrames(castRig(id)), res);
  return ms;
}

/** The mirror specs for just these rigs' game sheets. */
export function castMirrorSpecsOf(ids: readonly string[], anims: readonly AnimDef[]): Array<{ texture: string; spec: MirrorSpec }> {
  const out: Array<{ texture: string; spec: MirrorSpec }> = [];
  for (const c of CARTOON_CAST) {
    if (!ids.includes(c.manifest.id)) continue;
    const rig = castRig(c.manifest.id);
    for (const sheet of c.manifest.sheets) out.push({ texture: sheet.texture, spec: mirrorSpec(rig, rigTextureKey(c.manifest.id), sheet.texture, sheet.frame, anims) });
  }
  return out;
}

/** The mirror specs for every game sheet a rig draws (from the game's own animations for that sheet). */
export function castMirrorSpecs(anims: readonly AnimDef[]): Array<{ texture: string; spec: MirrorSpec }> {
  const out: Array<{ texture: string; spec: MirrorSpec }> = [];
  for (const c of CARTOON_CAST) {
    const rig = castRig(c.manifest.id);
    for (const sheet of c.manifest.sheets) out.push({ texture: sheet.texture, spec: mirrorSpec(rig, rigTextureKey(c.manifest.id), sheet.texture, sheet.frame, anims) });
  }
  return out;
}
