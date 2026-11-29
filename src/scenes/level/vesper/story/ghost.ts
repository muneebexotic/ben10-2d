import { PALETTE } from '../../../../config/palette';
import { EventBus } from '../../../../systems/EventBus';
import type { StoryKit } from '../../story/StoryKit';

/** The alien whose DNA UMBRA tore out of the watch (Chapter 9 on, it's gone from the dial for good). */
export const LOST_ALIEN = 'ghostfreak';

/**
 * The ghost slot goes dark for good (DNA LOST): the dial skips it, misfires never land on it, transforms refuse it.
 * `banner`: the moment it happens (the cold open), not a checkpoint start long after.
 */
export function loseGhost(kit: StoryKit, banner: boolean): void {
  if (!kit.hasAlien(LOST_ALIEN)) return;
  // Out of him first, if he's out (a restart never starts as him, but a skip might land mid-transform).
  if (kit.player.form.id === LOST_ALIEN) kit.omni.forceRevert('forced');
  kit.omni.lose(LOST_ALIEN);
  if (banner) EventBus.emit('hud:banner', { title: 'DNA LOST', subtitle: 'THE SLOT IS DARK', color: PALETTE.uiDim, durationMs: 2200, style: 'boss' });
}
