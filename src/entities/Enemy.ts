import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../systems/TextureFactory';

export type EnemyType = 'chaser' | 'shooter' | 'dasher';

export class EnemyProjectile extends Phaser.Physics.Arcade.Sprite {
  private bornAt = 0;
  private readonly maxLifetimeMs = 2600;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.ENEMY_BULLET);
  }

  public fire(x: number, y: number, angleRad: number, speed: number): void {
    this.enableBody(true, x, y, true, true);
    this.bornAt = this.scene.time.now;
    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      body.setAllowGravity(false);
      body.setVelocity(Math.cos(angleRad) * speed, Math.sin(angleRad) * speed);
    }
  }

  public preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.active && time - this.bornAt > this.maxLifetimeMs) {
      this.deactivate();
    }
  }

  public deactivate(): void {
    if (this.body) {
      this.disableBody(true, true);
    } else {
      this.setActive(false).setVisible(false);
    }
  }
}

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  public enemyType: EnemyType;
  public hp: number;
  public maxHp: number;
  public speed: number;

  private knockbackUntil = 0;
  private nextActionAt = 0;
  private dashState: 'idle' | 'telegraph' | 'dashing' = 'idle';
  private dashStateUntil = 0;
  private dashVel = new Phaser.Math.Vector2();
  private enemyBullets?: Phaser.Physics.Arcade.Group;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    type: EnemyType,
    enemyBullets?: Phaser.Physics.Arcade.Group
  ) {
    const tex =
      type === 'chaser'
        ? TEXTURE_KEYS.ENEMY_CHASER
        : type === 'shooter'
          ? TEXTURE_KEYS.ENEMY_SHOOTER
          : TEXTURE_KEYS.ENEMY_DASHER;

    super(scene, x, y, tex);
    this.enemyType = type;
    this.enemyBullets = enemyBullets;

    if (type === 'chaser') {
      this.maxHp = 3;
      this.speed = 115;
    } else if (type === 'shooter') {
      this.maxHp = 4;
      this.speed = 80;
    } else {
      this.maxHp = 3;
      this.speed = 100;
    }
    this.hp = this.maxHp;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCircle(10, 3, 3);
    body.setCollideWorldBounds(true);

    this.nextActionAt = scene.time.now + Phaser.Math.Between(600, 1400);
  }

  public takeDamage(amount: number, knockbackX: number, knockbackY: number): boolean {
    this.hp -= amount;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(75, () => {
      if (this.active) {
        this.clearTint();
      }
    });

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(knockbackX, knockbackY);
    this.knockbackUntil = this.scene.time.now + 110;

    return this.hp <= 0;
  }

  public updateAI(time: number, targetX: number, targetY: number): void {
    if (!this.active) return;
    if (time < this.knockbackUntil) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    const dist = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);

    if (this.enemyType === 'chaser') {
      this.setFlipX(Math.cos(angle) < 0);
      body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
    } else if (this.enemyType === 'shooter') {
      this.setFlipX(Math.cos(angle) < 0);
      if (dist > 260) {
        body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
      } else if (dist < 170) {
        body.setVelocity(-Math.cos(angle) * this.speed, -Math.sin(angle) * this.speed);
      } else {
        // Strafe
        body.setVelocity(-Math.sin(angle) * this.speed * 0.7, Math.cos(angle) * this.speed * 0.7);
      }

      if (time >= this.nextActionAt && this.enemyBullets) {
        this.nextActionAt = time + 1700;
        const bullet = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
        if (bullet) {
          bullet.fire(this.x, this.y, angle, 260);
        }
      }
    } else {
      // Dasher
      if (this.dashState === 'idle') {
        this.setFlipX(Math.cos(angle) < 0);
        body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
        if (dist < 240 && time >= this.nextActionAt) {
          this.dashState = 'telegraph';
          this.dashStateUntil = time + 420;
          this.dashVel.set(Math.cos(angle) * 420, Math.sin(angle) * 420);
          body.setVelocity(0, 0);
          this.setTint(0xfef08a);
        }
      } else if (this.dashState === 'telegraph') {
        body.setVelocity(0, 0);
        if (time >= this.dashStateUntil) {
          this.dashState = 'dashing';
          this.dashStateUntil = time + 260;
          this.clearTint();
        }
      } else if (this.dashState === 'dashing') {
        body.setVelocity(this.dashVel.x, this.dashVel.y);
        if (time >= this.dashStateUntil) {
          this.dashState = 'idle';
          this.nextActionAt = time + 1600;
        }
      }
    }
  }
}
