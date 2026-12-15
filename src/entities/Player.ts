import Phaser from 'phaser';
import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';
import { getCharacterOrigin, TEXTURE_KEYS } from '../systems/textureFactory';
import { audioSynth } from '../systems/audio';
import {
  easeOutCubic,
  spawnAfterimage,
  spawnMuzzleFlash,
  spawnPulseRing,
  spawnThrowArc
} from '../systems/animations';
import { Projectile } from './Projectile';

const BASE_SCALE = 2;
const BODY_RADIUS = 16;
const TURN_DURATION_MS = 160;
const TURN_MID_MS = 58;
const THROW_MS = 160;
const HIT_PUNCH_MS = 140;
const INVULN_MS = 600;
const DASH_GHOST_INTERVAL_MS = 30;

export class Player extends Phaser.Physics.Arcade.Sprite {
  public stats: PlayerStats;
  public isDashing = false;
  public isInvulnerable = false;

  private baseScale = BASE_SCALE;
  private lastShotAt = -99999;
  private dashEndsAt = 0;
  private nextDashAvailableAt = 0;
  private dashDir = new Phaser.Math.Vector2(1, 0);
  private nextGhostAt = 0;
  private nextNoteAt = 0;
  private nextStepFxAt = 0;

  // Procedural animation state
  private facingLeft = false;
  private isTurning = false;
  private turnStartedAt = 0;
  private turnFlipped = false;
  private throwStartedAt = -99999;
  private hurtAt = -99999;
  private invulnUntil = 0;
  private isVictory = false;
  private victoryBaseY = 0;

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
    stats?: Partial<PlayerStats>,
    textureKey: string = TEXTURE_KEYS.PLAYER
  ) {
    super(scene, x, y, textureKey);
    this.bullets = bullets;
    this.stats = { ...DEFAULT_PLAYER_STATS, ...stats };

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const origin = getCharacterOrigin(TEXTURE_KEYS.PLAYER);
    this.setOrigin(origin.x, origin.y);
    this.baseScale = BASE_SCALE;
    this.setScale(this.baseScale);

    const body = this.body as Phaser.Physics.Arcade.Body;
    const sourceRadius = BODY_RADIUS / this.baseScale;
    body.setCircle(
      sourceRadius,
      origin.x * this.width - sourceRadius,
      origin.y * this.height - sourceRadius
    );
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

    this.updateTurn(time, aimAngle);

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
      }
    } else {
      body.setVelocity(
        moveVec.x * this.stats.moveSpeed,
        moveVec.y * this.stats.moveSpeed
      );
    }

    if (pointer.isDown && time - this.lastShotAt >= this.stats.fireRateMs) {
      this.shoot(time, aimAngle);
    }

    this.applyProceduralAnimation(time, moveVec, aimAngle);
    this.updateInvulnerability(time);
    this.spawnRhythmFx(time, moveVec.lengthSq() > 0);
  }

  /** Small musical notes & footstep sparkles for a rhythmic ambient trail. */
  private spawnRhythmFx(time: number, moving: boolean): void {
    if (time >= this.nextNoteAt) {
      this.nextNoteAt = time + Phaser.Math.Between(430, 640);
      const note = this.scene.add
        .image(
          this.x + Phaser.Math.Between(-24, 24),
          this.y - Phaser.Math.Between(6, 26),
          TEXTURE_KEYS.PARTICLE
        )
        .setScale(0.55)
        .setTint(Math.random() < 0.5 ? 0x67e8f9 : 0xf0c36a)
        .setAlpha(0.7)
        .setDepth(3)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAngle(Phaser.Math.Between(0, 90));
      this.scene.tweens.add({
        targets: note,
        y: note.y - Phaser.Math.Between(26, 40),
        x: note.x + Phaser.Math.Between(-10, 10),
        scale: 0.22,
        alpha: 0,
        angle: note.angle + 140,
        duration: Phaser.Math.Between(700, 920),
        ease: 'Sine.easeOut',
        onComplete: () => note.destroy()
      });
    }
    if (moving && time >= this.nextStepFxAt) {
      this.nextStepFxAt = time + 165;
      const dust = this.scene.add
        .image(this.x + Phaser.Math.Between(-9, 9), this.y + 24, TEXTURE_KEYS.PARTICLE)
        .setScale(0.36)
        .setTint(0xf9a8d4)
        .setAlpha(0.38)
        .setDepth(2)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: dust,
        y: dust.y + 7,
        scale: 0.12,
        alpha: 0,
        duration: 320,
        ease: 'Quad.easeOut',
        onComplete: () => dust.destroy()
      });
    }
  }

  public takeDamage(amount: number): boolean {
    if (this.isInvulnerable) {
      return false;
    }
    const now = this.scene.time.now;
    this.stats.hp = Math.max(0, this.stats.hp - amount);
    this.isInvulnerable = true;
    this.invulnUntil = now + INVULN_MS;
    this.hurtAt = now;
    audioSynth.playPlayerHit();
    this.setTintFill(0xf43f5e);
    this.setAlpha(0.65);
    return true;
  }

  /** Happy hopping victory animation: Sakiko bounces in place after clearing the dungeon. */
  public playVictory(): void {
    this.isVictory = true;
    this.isDashing = false;
    this.isInvulnerable = true;
    this.isTurning = false;
    this.clearTint();
    this.setAlpha(1);
    this.setFlipX(false);
    this.victoryBaseY = this.y;
    (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
  }

  public updateVictory(time: number): void {
    if (!this.isVictory) return;
    const phase = time / 135;
    const hop = Math.abs(Math.sin(phase));
    const landing = Math.max(0, 1 - hop * 4);
    const sx = 1 + 0.14 * landing - 0.06 * hop;
    const sy = 1 - 0.12 * landing + 0.18 * hop;
    this.setScale(this.baseScale * sx, this.baseScale * sy);
    this.setAngle(Math.sin(phase * 0.5) * 10);
    this.y = this.victoryBaseY - hop * 22;
  }

  /** Collapse-and-fade animation played when HP reaches zero. */
  public playDeath(): void {
    this.isInvulnerable = true;
    this.isDashing = false;
    (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    this.clearTint();
    this.setAlpha(1);
    this.scene.tweens.add({
      targets: this,
      angle: this.facingLeft ? -85 : 85,
      alpha: 0,
      scaleX: this.baseScale * 0.9,
      scaleY: this.baseScale * 0.55,
      duration: 480,
      ease: 'Quad.easeIn',
      onComplete: () => this.setVisible(false)
    });
  }

  private updateTurn(time: number, aimAngle: number): void {
    const shouldFaceLeft = Math.cos(aimAngle) < 0;
    if (shouldFaceLeft !== this.facingLeft && !this.isTurning) {
      this.isTurning = true;
      this.turnStartedAt = time;
      this.turnFlipped = false;
      this.facingLeft = shouldFaceLeft;
      spawnAfterimage(this.scene, this, 0xe0f2fe, 0.3, 140);
    }
  }

  private getTurnScaleX(time: number): number {
    const elapsed = time - this.turnStartedAt;
    if (elapsed < TURN_MID_MS) {
      // Squash horizontally toward the silhouette edge before flipping.
      const p = elapsed / TURN_MID_MS;
      return 1 - 0.88 * p * p;
    }
    if (!this.turnFlipped) {
      this.turnFlipped = true;
      this.setFlipX(this.facingLeft);
      spawnAfterimage(this.scene, this, 0xe0f2fe, 0.35, 150);
    }
    if (elapsed >= TURN_DURATION_MS) {
      this.isTurning = false;
      return 1;
    }
    // Pop back open with a small overshoot.
    const p = (elapsed - TURN_MID_MS) / (TURN_DURATION_MS - TURN_MID_MS);
    return 0.12 + 0.88 * easeOutCubic(p) + 0.14 * Math.sin(p * Math.PI);
  }

  private applyProceduralAnimation(
    time: number,
    moveVec: Phaser.Math.Vector2,
    aimAngle: number
  ): void {
    let sx = 1;
    let sy = 1;
    let rot = 0;
    const moving = moveVec.lengthSq() > 0;

    if (this.isDashing) {
      // Stretched streak + trailing afterimages.
      sx = 0.92;
      sy = 1.12;
      rot = this.dashDir.x * 14;
      if (time >= this.nextGhostAt) {
        this.nextGhostAt = time + DASH_GHOST_INTERVAL_MS;
        spawnAfterimage(this.scene, this, 0x67e8f9, 0.42, 180);
      }
    } else if (moving) {
      // Bouncy walk cycle: squash on footfall, alternating lean.
      const step = Math.sin(time / 78);
      const hop = Math.abs(step);
      sx = 1 - 0.035 * hop;
      sy = 1 + 0.05 * hop;
      rot = moveVec.x * 6 + step * 2.5;
      if (this.isTurning) rot = 0;
    } else {
      // Idle breathing.
      const breath = Math.sin(time / 360);
      sx = 1 - 0.02 * breath;
      sy = 1 + 0.028 * breath;
    }

    // Throwing follow-through: lean into the throw, stretch, then settle back.
    const throwElapsed = time - this.throwStartedAt;
    if (throwElapsed >= 0 && throwElapsed < THROW_MS) {
      const p = throwElapsed / THROW_MS;
      const amp = 1 - easeOutCubic(p);
      const dir = Math.cos(aimAngle) >= 0 ? 1 : -1;
      rot += dir * 14 * amp;
      // Brief horizontal squash -> stretch along the throw direction.
      sx *= 1 - 0.1 * amp;
      sy *= 1 + 0.12 * amp;
    }

    // Hurt punch.
    const hurtElapsed = time - this.hurtAt;
    if (hurtElapsed >= 0 && hurtElapsed < HIT_PUNCH_MS) {
      const amp = 1 - easeOutCubic(hurtElapsed / HIT_PUNCH_MS);
      sx *= 1 + 0.16 * amp;
      sy *= 1 - 0.14 * amp;
    }

    if (this.isTurning) {
      sx *= this.getTurnScaleX(time);
    }

    this.setScale(this.baseScale * sx, this.baseScale * sy);
    this.setAngle(rot);
  }

  private updateInvulnerability(time: number): void {
    if (!this.isInvulnerable || this.isDashing) return;
    // Blink while invulnerable after being hit.
    this.setAlpha(Math.sin(time / 34) > 0 ? 0.75 : 0.35);
    if (time >= this.invulnUntil) {
      this.isInvulnerable = false;
      this.setAlpha(1);
      this.clearTint();
    }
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
    this.invulnUntil = time + this.stats.dashDurationMs;
    this.dashEndsAt = time + this.stats.dashDurationMs;
    this.nextDashAvailableAt = time + this.stats.dashCooldownMs;
    this.nextGhostAt = time;

    if (moveVec.lengthSq() > 0) {
      this.dashDir.copy(moveVec);
    } else {
      this.dashDir.set(Math.cos(aimAngle), Math.sin(aimAngle));
    }

    this.setAlpha(0.6);
    this.setTint(0xa5f3fc);
    spawnPulseRing(this.scene, this.x, this.y, 0x67e8f9, 10, 46, 260, 40);
    spawnPulseRing(this.scene, this.x, this.y, 0xf9a8d4, 16, 64, 340, 40);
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
    this.throwStartedAt = time;
    audioSynth.playShoot();

    // Throw motion: crescent swoosh around Sakiko + warm glow at the release point.
    spawnThrowArc(this.scene, this.x, this.y, aimAngle, 0xf0c36a, 30, 60);
    const flashX = this.x + Math.cos(aimAngle) * 22;
    const flashY = this.y + Math.sin(aimAngle) * 22;
    spawnMuzzleFlash(this.scene, flashX, flashY, aimAngle, 0xf6d9a8, 24, 60);
    for (let i = 0; i < 2; i++) {
      const spread = Phaser.Math.FloatBetween(-0.45, 0.45);
      const spark = this.scene.add
        .image(flashX, flashY, TEXTURE_KEYS.PARTICLE)
        .setScale(0.48)
        .setTint(i === 0 ? 0xfde68a : 0x67e8f9)
        .setAlpha(0.9)
        .setDepth(61)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.scene.tweens.add({
        targets: spark,
        x: flashX + Math.cos(aimAngle + spread) * Phaser.Math.Between(18, 40),
        y: flashY + Math.sin(aimAngle + spread) * Phaser.Math.Between(18, 40),
        scale: 0.15,
        alpha: 0,
        angle: Phaser.Math.Between(-120, 120),
        duration: Phaser.Math.Between(260, 360),
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy()
      });
    }

    const count = this.stats.multishot;
    const spreadStep = 0.14;
    const startAngle = aimAngle - ((count - 1) * spreadStep) / 2;

    for (let i = 0; i < count; i++) {
      const bullet = this.bullets.get(this.x, this.y) as Projectile | null;
      if (!bullet) continue;
      const angle = startAngle + i * spreadStep;
      const spawnX = this.x + Math.cos(angle) * 16;
      const spawnY = this.y + Math.sin(angle) * 16;
      // Keyboard sound-wave: naturally pierces through one enemy.
      bullet.fire(
        spawnX,
        spawnY,
        angle,
        this.stats.bulletSpeed,
        this.stats.bulletDamage,
        this.stats.pierceCount + 1
      );
    }
  }
}
