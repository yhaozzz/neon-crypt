import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../systems/TextureFactory';

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  public damage = 1;
  public pierceRemaining = 0;
  private bornAt = 0;
  private readonly maxLifetimeMs = 1800;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.PLAYER_BULLET);
  }

  public fire(
    x: number,
    y: number,
    angleRad: number,
    speed: number,
    damage: number,
    pierceCount: number
  ): void {
    this.enableBody(true, x, y, true, true);
    this.setRotation(angleRad);
    this.damage = damage;
    this.pierceRemaining = pierceCount;
    this.bornAt = this.scene.time.now;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocity(Math.cos(angleRad) * speed, Math.sin(angleRad) * speed);
  }

  public preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.active && time - this.bornAt > this.maxLifetimeMs) {
      this.deactivate();
    }
  }

  public deactivate(): void {
    this.disableBody(true, true);
  }
}
