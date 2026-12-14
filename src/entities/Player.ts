import Phaser from 'phaser';
import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';
import { TEXTURE_KEYS } from '../systems/TextureFactory';
import { audioSynth } from '../systems/AudioSynth';
import { Projectile } from './Projectile';

export class Player extends Phaser.Physics.Arcade.Sprite {
  public stats: PlayerStats;
  public isDashing = false;
  public isInvulnerable = false;

  private lastShotAt = 0;
  private dashEndsAt = 0;
  private nextDashAvailableAt = 0;
  private dashDir = new Phaser.Math.Vector2(1, 0);
  private walkToggleAt = 0;
  private walkStep = false;
  private facingLeft = false;
  private isTurning = false;

  private keys: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };

  private bullets: Phaser.Physics.Arcade.Group;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    bullets: Phaser.Physics.Arcade.Group,
    stats?: Partial<PlayerStats>
  ) {
    super(scene, x, y, TEXTURE_KEYS.PLAYER);
    this.bullets = bullets;
    this.stats = { ...DEFAULT_PLAYER_STATS, ...stats };

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCircle(10, 4, 4);
    body.setCollideWorldBounds(true);

    const kb = scene.input.keyboard!;
    this.keys = {
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    };
  }

  public getDashCooldownProgress(now: number): number {
    if (now >= this.nextDashAvailableAt) {
      return 1;
    }
    const remaining = this.nextDashAvailableAt - now;
    return Phaser.Math.Clamp(1 - remaining / this.stats.dashCooldownMs, 0, 1);
  }

  public updatePlayer(time: number): void {
    const pointer = this.scene.input.activePointer;
    const worldPoint = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const aimAngle = Phaser.Math.Angle.Between(this.x, this.y, worldPoint.x, worldPoint.y);
    const shouldFaceLeft = Math.cos(aimAngle) < 0;
    if (shouldFaceLeft !== this.facingLeft && !this.isTurning) {
      this.facingLeft = shouldFaceLeft;
      this.isTurning = true;
      this.scene.tweens.add({
        targets: this,
        scaleX: 0.15,
        duration: 45,
        ease: 'Quad.easeIn',
        onComplete: () => {
          this.setFlipX(this.facingLeft);
          this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            duration: 55,
            ease: 'Quad.easeOut',
            onComplete: () => {
              this.isTurning = false;
            }
          });
        }
      });
    }

    const moveVec = this.getMoveVector();

    if (
      Phaser.Input.Keyboard.JustDown(this.keys.space) &&
      !this.isDashing &&
      time >= this.nextDashAvailableAt
    ) {
      this.startDash(time, moveVec, aimAngle);
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    if (this.isDashing) {
      if (time >= this.dashEndsAt) {
        this.endDash();
      } else {
        body.setVelocity(
          this.dashDir.x * this.stats.dashSpeed,
          this.dashDir.y * this.stats.dashSpeed
        );
        this.setAngle(this.dashDir.x * 12);
      }
    } else {
      body.setVelocity(
        moveVec.x * this.stats.moveSpeed,
        moveVec.y * this.stats.moveSpeed
      );

      if (moveVec.lengthSq() > 0) {
        if (time - this.walkToggleAt > 130) {
          this.walkToggleAt = time;
          this.walkStep = !this.walkStep;
          this.setTexture(this.walkStep ? TEXTURE_KEYS.PLAYER_WALK1 : TEXTURE_KEYS.PLAYER_WALK2);
        }
        this.setAngle(moveVec.x * 5);
      } else {
        this.setTexture(TEXTURE_KEYS.PLAYER);
        this.setAngle(0);
      }
    }

    if (pointer.isDown && time - this.lastShotAt >= this.stats.fireRateMs) {
      this.shoot(time, aimAngle);
    }
  }

  public takeDamage(amount: number): boolean {
    if (this.isInvulnerable) {
      return false;
    }
    this.stats.hp = Math.max(0, this.stats.hp - amount);
    this.isInvulnerable = true;
    audioSynth.playPlayerHit();
    this.setTintFill(0xf43f5e);
    this.setAlpha(0.65);

    this.scene.time.delayedCall(600, () => {
      if (!this.active) return;
      if (!this.isDashing) {
        this.isInvulnerable = false;
        this.setAlpha(1);
        this.clearTint();
      }
    });

    return true;
  }

  private getMoveVector(): Phaser.Math.Vector2 {
    let vx = 0;
    let vy = 0;
    if (this.keys.a.isDown || this.keys.left.isDown) vx -= 1;
    if (this.keys.d.isDown || this.keys.right.isDown) vx += 1;
    if (this.keys.w.isDown || this.keys.up.isDown) vy -= 1;
    if (this.keys.s.isDown || this.keys.down.isDown) vy += 1;

    const vec = new Phaser.Math.Vector2(vx, vy);
    if (vec.lengthSq() > 0) {
      vec.normalize();
    }
    return vec;
  }

  private startDash(time: number, moveVec: Phaser.Math.Vector2, aimAngle: number): void {
    this.isDashing = true;
    this.isInvulnerable = true;
    this.dashEndsAt = time + this.stats.dashDurationMs;
    this.nextDashAvailableAt = time + this.stats.dashCooldownMs;

    if (moveVec.lengthSq() > 0) {
      this.dashDir.copy(moveVec);
    } else {
      this.dashDir.set(Math.cos(aimAngle), Math.sin(aimAngle));
    }

    this.setAlpha(0.55);
    this.setTint(0xa5f3fc);
    audioSynth.playDash();
  }

  private endDash(): void {
    this.isDashing = false;
    this.isInvulnerable = false;
    this.setAlpha(1);
    this.clearTint();
  }

  private shoot(time: number, aimAngle: number): void {
    this.lastShotAt = time;
    audioSynth.playShoot();

    // Shooting recoil squash-and-stretch + muzzle flash
    this.setScale(1.14, 0.88);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 85,
      ease: 'Quad.easeOut'
    });

    const flashX = this.x + Math.cos(aimAngle) * 20;
    const flashY = this.y + Math.sin(aimAngle) * 20;
    const flash = this.scene.add.circle(flashX, flashY, 6, 0xa5f3fc, 0.9);
    flash.setDepth(60);
    this.scene.tweens.add({
      targets: flash,
      scale: 1.8,
      alpha: 0,
      duration: 70,
      onComplete: () => flash.destroy()
    });

    const count = this.stats.multishot;
    const spreadStep = 0.14;
    const startAngle = aimAngle - ((count - 1) * spreadStep) / 2;

    for (let i = 0; i < count; i++) {
      const bullet = this.bullets.get(this.x, this.y) as Projectile | null;
      if (!bullet) continue;
      const angle = startAngle + i * spreadStep;
      const spawnX = this.x + Math.cos(angle) * 16;
      const spawnY = this.y + Math.sin(angle) * 16;
      bullet.fire(
        spawnX,
        spawnY,
        angle,
        this.stats.bulletSpeed,
        this.stats.bulletDamage,
        this.stats.pierceCount
      );
    }
  }
}
