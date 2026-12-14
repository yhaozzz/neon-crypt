import Phaser from 'phaser';
import { INSTRUMENT_TEXTURE_KEYS, TEXTURE_KEYS } from '../systems/TextureFactory';

const INSTRUMENT_SCALE = 1;

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  public damage = 1;
  public pierceRemaining = 0;
  private bornAt = 0;
  private nextTrailAt = 0;
  private spinSpeed = 0;
  private readonly maxLifetimeMs = 1800;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.PLAYER_BULLET);
    this.setScale(INSTRUMENT_SCALE);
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

    // Each throw picks a random instrument.
    const instrumentKey = Phaser.Utils.Array.GetRandom(INSTRUMENT_TEXTURE_KEYS);
    this.setTexture(instrumentKey);
    this.setScale(INSTRUMENT_SCALE);
    this.setRotation(angleRad);
    this.spinSpeed = Phaser.Math.FloatBetween(0.004, 0.008) * (Math.random() < 0.5 ? -1 : 1);

    this.damage = damage;
    this.pierceRemaining = pierceCount;
    this.bornAt = this.scene.time.now;
    this.nextTrailAt = this.bornAt;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(this.width * 0.55, this.height * 0.55, true);
    body.setVelocity(Math.cos(angleRad) * speed, Math.sin(angleRad) * speed);
  }

  public preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (time - this.bornAt > this.maxLifetimeMs) {
      this.deactivate();
      return;
    }
    this.rotation += this.spinSpeed * delta;
    if (time >= this.nextTrailAt) {
      this.nextTrailAt = time + 45;
      this.spawnTrailSpark();
    }
  }

  private spawnTrailSpark(): void {
    const spark = this.scene.add.image(this.x, this.y, TEXTURE_KEYS.PARTICLE);
    spark.setScale(0.56);
    spark.setTint(0xf6d9a8);
    spark.setAlpha(0.75);
    spark.setBlendMode(Phaser.BlendModes.ADD);
    spark.setRotation(Math.random() * Math.PI);
    this.scene.tweens.add({
      targets: spark,
      scale: 0.16,
      alpha: 0,
      rotation: spark.rotation + 0.9,
      duration: 220,
      ease: 'Quad.easeOut',
      onComplete: () => spark.destroy()
    });
  }

  public deactivate(): void {
    this.disableBody(true, true);
  }
}
