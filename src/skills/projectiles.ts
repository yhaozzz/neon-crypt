import { EnemyProjectile } from '../entities/Enemy';
import { ConeFanOptions, RadialRingOptions } from './types';

/** Fires `count` bullets evenly around a full circle. */
export function fireRadialRing(opts: RadialRingOptions): void {
  const start = opts.startAngle ?? 0;
  for (let i = 0; i < opts.count; i++) {
    const angle = start + ((Math.PI * 2) / opts.count) * i;
    const bullet = opts.bullets.get(opts.x, opts.y) as EnemyProjectile | null;
    if (!bullet) continue;
    bullet.fire(
      opts.x,
      opts.y,
      angle,
      opts.speed,
      opts.style,
      opts.lifetimeMs ?? 2600,
      opts.damage ?? 1,
      opts.scale ?? 1
    );
  }
}

/** Fires a fan of bullets centred around `aimAngle`. */
export function fireConeFan(opts: ConeFanOptions): void {
  const step = opts.spreadStep ?? 0.22;
  const start = opts.aimAngle - ((opts.count - 1) * step) / 2;
  for (let i = 0; i < opts.count; i++) {
    const bullet = opts.bullets.get(opts.x, opts.y) as EnemyProjectile | null;
    if (!bullet) continue;
    bullet.fire(
      opts.x,
      opts.y,
      start + i * step,
      opts.speed,
      opts.style,
      opts.lifetimeMs ?? 2600,
      opts.damage ?? 1,
      opts.scale ?? 1
    );
  }
}

/** Fires a single aimed bullet (useful for snipers / casters). */
export function fireAimedShot(
  opts: RadialRingOptions & { angle: number; spin?: number }
): void {
  const bullet = opts.bullets.get(opts.x, opts.y) as EnemyProjectile | null;
  if (!bullet) return;
  bullet.fire(
    opts.x,
    opts.y,
    opts.angle,
    opts.speed,
    opts.style,
    opts.lifetimeMs ?? 2600,
    opts.damage ?? 1,
    opts.scale ?? 1
  );
}
