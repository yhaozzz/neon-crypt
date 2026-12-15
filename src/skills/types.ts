import Phaser from 'phaser';
import { EnemyBulletStyle } from '../entities/Enemy';

/** Reusable projectile / attack parameters shared by bosses, enemies and future actors. */
export interface BulletPatternOptions {
  scene: Phaser.Scene;
  bullets: Phaser.Physics.Arcade.Group;
  x: number;
  y: number;
  style: EnemyBulletStyle;
  speed: number;
  damage?: number;
  scale?: number;
  lifetimeMs?: number;
}

export interface RadialRingOptions extends BulletPatternOptions {
  count: number;
  startAngle?: number;
}

export interface ConeFanOptions extends BulletPatternOptions {
  aimAngle: number;
  count: number;
  spreadStep?: number;
}

export interface HazardHost {
  scene: Phaser.Scene;
  onHit: (damage: number) => void;
}
