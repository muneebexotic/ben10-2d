import type { Damageable, Hazard, Hit, HitResult, Rect } from '../../types';

/** A box NIGHTFALL's fight moves every frame: something to hit, something that hurts to touch, or both. */
export class Part implements Damageable, Hazard {
  readonly countsAsEnemy = true;
  readonly stopsThrows = true;
  lastDamage = 0;
  on = false;
  harmful = false;
  x = 0;
  y = 0;

  constructor(
    public w: number,
    public h: number,
    public damage: number,
    private readonly onHit: ((hit: Hit) => HitResult) | null,
  ) {}

  get alive(): boolean {
    return this.on;
  }

  get active(): boolean {
    return this.harmful;
  }

  hurtbox(out: Rect): boolean {
    if (!this.on || !this.onHit) return false;
    out.x = this.x - this.w / 2 - 2;
    out.y = this.y - this.h / 2 - 2;
    out.w = this.w + 4;
    out.h = this.h + 4;
    return true;
  }

  hitbox(out: Rect): boolean {
    if (!this.harmful) return false;
    out.x = this.x - this.w / 2 + 3;
    out.y = this.y - this.h / 2 + 3;
    out.w = Math.max(2, this.w - 6);
    out.h = Math.max(2, this.h - 6);
    return true;
  }

  takeHit(hit: Hit): HitResult {
    if (!this.on || !this.onHit) return 'none';
    return this.onHit(hit);
  }
}
