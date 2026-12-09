import { ALLY } from '../../../../config/nightfall';
import { playSfx } from '../../../../systems/audio/Sfx';
import { KEEP_SFX } from '../../../../entities/enemies/keep/sfx';
import type { Damageable, Hit, HitResult, Rect } from '../../../../entities/types';
import type { StoryKit } from '../../story/StoryKit';

/** How many targets each side remembers (old marks are dropped past this). */
const MEMORY = 24;

/**
 * TEAM-UP!: Ben and IRONCROWN land a hit on the same enemy within a short
 * window, and a big shared blow follows (a hit-stop, a gold-and-star ring,
 * the call on screen). It listens to every hit Combat applies: IRONCROWN's
 * carry `ally`, everything else that lands on an enemy is Ben's.
 */
export class TeamUp {
  private readonly ben = new Map<Damageable, number>();
  private readonly ally = new Map<Damageable, number>();
  private readonly box: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private readonly blow: Hit = { damage: 0, kind: 'smash', x: 0, y: 0, knockback: 260, heavy: true, ally: true };
  private readonly off: () => void;
  /** The shared blow is landing (its own hit must not count as a new mark). */
  private landing = false;
  /** TEAM-UP!s this attempt (OATH KEPT counts them). */
  count = 0;
  /** Off during cinematics and while IRONCROWN is away. */
  enabled = true;

  constructor(
    private readonly kit: StoryKit,
    private readonly onTeamUp: () => void,
  ) {
    this.off = kit.combat.listen((target, result, hit) => this.heard(target, result, hit));
  }

  private heard(target: Damageable, result: HitResult, hit: Hit): void {
    if (this.landing || !this.enabled || !target.countsAsEnemy) return;
    if (result !== 'hit' && result !== 'killed') return;
    const now = this.kit.now();
    const mine = hit.ally === true ? this.ally : this.ben;
    const theirs = hit.ally === true ? this.ben : this.ally;
    const at = theirs.get(target);
    if (at !== undefined && now - at <= ALLY.teamUp.windowMs) {
      theirs.delete(target);
      mine.delete(target);
      this.land(target);
      return;
    }
    if (result === 'killed') return;
    if (mine.size >= MEMORY) mine.delete(mine.keys().next().value as Damageable);
    mine.set(target, now);
  }

  private land(target: Damageable): void {
    const kit = this.kit;
    const T = ALLY.teamUp;
    const b = this.box;
    const hasBox = target.alive && target.hurtbox(b);
    const x = hasBox ? b.x + b.w / 2 : kit.player.x;
    const y = hasBox ? b.y + b.h / 2 : kit.player.centerY;
    this.count++;
    const blow = this.blow;
    blow.damage = T.damage;
    blow.x = kit.player.x;
    blow.y = kit.player.centerY;
    if (hasBox) {
      this.landing = true;
      kit.combat.blast(x, y, Math.max(8, Math.min(b.w, b.h) / 2), blow, false);
      this.landing = false;
    }
    kit.time.hitStop(T.hitStopMs);
    kit.fx.popText(x, y - 26, 'TEAM-UP!', ALLY.gold, 1.4);
    kit.fx.ring(x, y, ALLY.gold, 70, 380);
    kit.fx.ring(x, y, ALLY.blade, 48, 300, 0.7);
    kit.fx.burst('gold', x, y, 16);
    kit.fx.burst('spark', x, y, 10);
    kit.fx.shake(0.006, 160);
    playSfx(KEEP_SFX.clang, 1, 0.7);
    playSfx(KEEP_SFX.flare, 0.8, 1.2);
    this.onTeamUp();
  }

  /** A checkpoint restart, a cinematic: nothing half-marked carries over. */
  clear(): void {
    this.ben.clear();
    this.ally.clear();
  }

  destroy(): void {
    this.off();
    this.clear();
  }
}
