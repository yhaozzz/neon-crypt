import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../systems/TextureFactory';
import { EnemyProjectile } from './Enemy';

type BossPattern = 'ring' | 'burst' | 'dash';

export class Boss extends Phaser.Physics.Arcade.Sprite {
  public hp: number;
  public readonly maxHp = 45;

  private enemyBullets: Phaser.Physics.Arcade.Group;
  private patternIndex = 0;
  private readonly patterns: BossPattern[] = ['ring', 'burst', 'dash'];
  private aiState: 'move' | 'telegraph' | 'attack' = 'move';
  private stateUntil = 0;
  private dashVel = new Phaser.Math.Vector2();
  private spiralOffset = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    enemyBullets: Phaser.Physics.Arcade.Group
  ) {
    super(scene, x, y, TEXTURE_KEYS.BOSS);
    this.enemyBullets = enemyBullets;
    this.hp = this.maxHp;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCircle(22, 4, 4);
    body.setCollideWorldBounds(true);

    this.stateUntil = scene.time.now + 1200;
  }

  public isPhaseTwo(): boolean {
    return this.hp <= this.maxHp * 0.5;
  }

  public takeDamage(amount: number): boolean {
    this.hp = Math.max(0, this.hp - amount);
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(60, () => {
      if (this.active) {
        this.clearTint();
      }
    });
    return this.hp <= 0;
  }

  public updateAI(time: number, targetX: number, targetY: number): void {
    if (!this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angleToPlayer = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    const p2 = this.isPhaseTwo();

    if (this.aiState === 'move') {
      const moveSpeed = p2 ? 95 : 65;
      body.setVelocity(Math.cos(angleToPlayer) * moveSpeed, Math.sin(angleToPlayer) * moveSpeed);
      this.rotation += 0.02;

      if (time >= this.stateUntil) {
        this.aiState = 'telegraph';
        this.stateUntil = time + (p2 ? 380 : 520);
        body.setVelocity(0, 0);
        this.setTint(0xfde047);

        const pattern = this.patterns[this.patternIndex % this.patterns.length];
        if (pattern === 'dash') {
          const dashSpeed = p2 ? 460 : 380;
          this.dashVel.set(Math.cos(angleToPlayer) * dashSpeed, Math.sin(angleToPlayer) * dashSpeed);
        }
      }
    } else if (this.aiState === 'telegraph') {
      body.setVelocity(0, 0);
      if (time >= this.stateUntil) {
        this.clearTint();
        const pattern = this.patterns[this.patternIndex % this.patterns.length];
        this.patternIndex += 1;

        if (pattern === 'ring') {
          this.fireRing(p2 ? 14 : 10);
          this.aiState = 'move';
          this.stateUntil = time + (p2 ? 900 : 1250);
        } else if (pattern === 'burst') {
          this.fireBurst(angleToPlayer, p2 ? 5 : 3);
          this.aiState = 'move';
          this.stateUntil = time + (p2 ? 850 : 1200);
        } else {
          this.aiState = 'attack';
          this.stateUntil = time + 320;
        }
      }
    } else if (this.aiState === 'attack') {
      body.setVelocity(this.dashVel.x, this.dashVel.y);
      if (time >= this.stateUntil) {
        this.aiState = 'move';
        this.stateUntil = time + (p2 ? 900 : 1250);
      }
    }
  }

  private fireRing(count: number): void {
    this.spiralOffset += 0.25;
    for (let i = 0; i < count; i++) {
      const angle = this.spiralOffset + ((Math.PI * 2) / count) * i;
      const bullet = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
      if (bullet) {
        bullet.fire(this.x, this.y, angle, 240);
      }
    }
  }

  private fireBurst(aimAngle: number, count: number): void {
    const step = 0.22;
    const start = aimAngle - ((count - 1) * step) / 2;
    for (let i = 0; i < count; i++) {
      const bullet = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
      if (bullet) {
        bullet.fire(this.x, this.y, start + i * step, 310);
      }
    }
  }
}
