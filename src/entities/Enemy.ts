import Phaser from 'phaser';
import { getCharacterOrigin, TEXTURE_KEYS } from '../systems/textureFactory';
import {
  easeOutCubic,
  spawnAfterimage,
  spawnMuzzleFlash,
  spawnPulseRing,
  spawnThrowArc
} from '../systems/animations';

export type EnemyType = 'chaser' | 'shooter' | 'dasher';

const ENEMY_BASE_SCALE = 2;
const ENEMY_BODY_RADIUS = 18;

export type EnemyBulletStyle = 'guitar' | 'guitar7' | 'bass' | 'drum';

const ENEMY_BULLET_SCALE = 1;

export class EnemyProjectile extends Phaser.Physics.Arcade.Sprite {
  public damage = 1;
  private bornAt = 0;
  private spinSpeed = 0;
  private lifetimeMs = 2600;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.ENEMY_BULLET_GUITAR);
    this.setScale(ENEMY_BULLET_SCALE);
  }

  public fire(
    x: number,
    y: number,
    angleRad: number,
    speed: number,
    style: EnemyBulletStyle = 'guitar',
    lifetimeMs = 2600,
    damage = 1,
    scale = 1
  ): void {
    this.enableBody(true, x, y, true, true);
    let tex: string = TEXTURE_KEYS.ENEMY_BULLET_GUITAR;
    let spin = Phaser.Math.FloatBetween(-0.005, 0.005);
    if (style === 'drum') {
      tex = TEXTURE_KEYS.ENEMY_BULLET_DRUM;
      spin = Phaser.Math.FloatBetween(0.003, 0.006);
    } else if (style === 'guitar7') {
      tex = TEXTURE_KEYS.ENEMY_BULLET_GUITAR7;
      spin = 0;
    } else if (style === 'bass') {
      tex = TEXTURE_KEYS.ENEMY_BULLET_BASS;
      spin = Phaser.Math.FloatBetween(0.0008, 0.0016) * (Math.random() < 0.5 ? -1 : 1);
    }
    this.setTexture(tex);
    this.setScale(ENEMY_BULLET_SCALE * scale);
    this.setRotation(angleRad);
    this.spinSpeed = spin;
    this.lifetimeMs = lifetimeMs;
    this.damage = damage;
    this.bornAt = this.scene.time.now;
    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      body.setAllowGravity(false);
      body.setSize(this.width * 0.6, this.height * 0.6, true);
      body.setVelocity(Math.cos(angleRad) * speed, Math.sin(angleRad) * speed);
    }
  }

  public preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (!this.active) return;
    if (time - this.bornAt > this.lifetimeMs) {
      this.deactivate();
      return;
    }
    this.rotation += this.spinSpeed * delta;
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

  private baseScale = ENEMY_BASE_SCALE;
  private bobPhase = 0;
  private knockbackUntil = 0;
  private nextActionAt = 0;
  private dashState: 'idle' | 'telegraph' | 'dashing' = 'idle';
  private dashStateUntil = 0;
  private dashVel = new Phaser.Math.Vector2();
  private nextGhostAt = 0;
  private hitFlashUntil = -1;
  private attackStartedAt = -99999;
  private chaserState: 'chase' | 'windup' | 'strike' | 'recover' = 'chase';
  private chaserStateUntil = 0;
  private nextChaserAttackAt = 0;
  private chaserStrikeDir = new Phaser.Math.Vector2();
  private shooterCharging = false;
  public bossMinion = false;
  private kowtowState: 'idle' | 'charge' | 'bow' = 'idle';
  private kowtowStateUntil = 0;
  private kowtowNextCycleAt = 0;
  private kowtowBowsLeft = 0;
  private kowtowNextBowAt = 0;
  private kowtowBowStartedAt = -99999;
  private enemyBullets?: Phaser.Physics.Arcade.Group;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    type: EnemyType,
    enemyBullets?: Phaser.Physics.Arcade.Group,
    masked = false
  ) {
    // Mutsumi = chaser, Uika = shooter, Umiri = dasher.
    const tex =
      type === 'chaser'
        ? masked ? TEXTURE_KEYS.ENEMY_CHASER_MASKED : TEXTURE_KEYS.ENEMY_CHASER
        : type === 'shooter'
          ? masked ? TEXTURE_KEYS.ENEMY_SHOOTER_MASKED : TEXTURE_KEYS.ENEMY_SHOOTER
          : masked ? TEXTURE_KEYS.ENEMY_DASHER_MASKED : TEXTURE_KEYS.ENEMY_DASHER;

    super(scene, x, y, tex);
    this.enemyType = type;
    this.enemyBullets = enemyBullets;
    this.bobPhase = Phaser.Math.FloatBetween(0, Math.PI * 2);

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

    const origin = getCharacterOrigin(tex);
    this.setOrigin(origin.x, origin.y);
    this.baseScale = ENEMY_BASE_SCALE;
    this.setScale(this.baseScale);

    const body = this.body as Phaser.Physics.Arcade.Body;
    const sourceRadius = ENEMY_BODY_RADIUS / this.baseScale;
    body.setCircle(
      sourceRadius,
      origin.x * this.width - sourceRadius,
      origin.y * this.height - sourceRadius
    );
    body.setCollideWorldBounds(true);

    this.nextActionAt = scene.time.now + Phaser.Math.Between(600, 1400);
    this.nextChaserAttackAt = scene.time.now + Phaser.Math.Between(400, 800);
    this.kowtowNextCycleAt = scene.time.now + 900;
  }

  /** Turns this enemy into a tankier boss-room summon (e.g. Uika in phase two). */
  public configureBossMinion(hp = 60): void {
    this.bossMinion = true;
    this.maxHp = hp;
    this.hp = hp;
  }

  public takeDamage(amount: number, knockbackX: number, knockbackY: number): boolean {
    this.hp -= amount;
    this.hitFlashUntil = this.scene.time.now + 75;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(knockbackX, knockbackY);
    this.knockbackUntil = this.scene.time.now + 110;

    return this.hp <= 0;
  }

  public updateAI(time: number, targetX: number, targetY: number): void {
    if (!this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    const dist = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);
    this.setFlipX(Math.cos(angle) < 0);

    let sx = 1;
    let sy = 1;
    let rot = 0;
    let tint: number | null = null;

    if (time < this.knockbackUntil) {
      // Hit squash while being knocked back (movement is left untouched).
      const amp = 1 - easeOutCubic((time - (this.knockbackUntil - 110)) / 110);
      this.applyPose(time, 1 + 0.16 * amp, 1 - 0.14 * amp, -Math.cos(angle) * 6 * amp, null);
      return;
    }

    if (this.enemyType === 'chaser') {
      // Mutsumi: bouncy waddle -> crouch wind-up -> lunging claw swipe.
      if (this.chaserState === 'chase') {
        const phase = time / 105 + this.bobPhase;
        const hop = Math.abs(Math.sin(phase));
        sx = 1 - 0.04 * hop;
        sy = 1 + 0.055 * hop;
        rot = Math.sin(phase) * 4;
        body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
        if (dist < 92 && time >= this.nextChaserAttackAt) {
          this.chaserState = 'windup';
          this.chaserStateUntil = time + 250;
          this.chaserStrikeDir.set(Math.cos(angle), Math.sin(angle));
          body.setVelocity(0, 0);
          spawnPulseRing(this.scene, this.x, this.y, 0x86efac, 12, 28, 250, 39);
        }
      } else if (this.chaserState === 'windup') {
        // Crouch down and tremble before pouncing.
        body.setVelocity(0, 0);
        const tremor = Math.sin(time / 18);
        sx = 1.12 + 0.04 * tremor;
        sy = 0.84 - 0.02 * tremor;
        rot = Math.sin(time / 15) * 4;
        tint = 0xfda4af;
        if (time >= this.chaserStateUntil) {
          this.chaserState = 'strike';
          this.chaserStateUntil = time + 190;
          this.nextGhostAt = time;
          const strikeAngle = Math.atan2(this.chaserStrikeDir.y, this.chaserStrikeDir.x);
          spawnThrowArc(this.scene, this.x, this.y, strikeAngle, 0x86efac, 26, 39);
          // 7-string rhythm guitar: short-range mint sonic slash
          if (this.enemyBullets) {
            const wx = this.x + Math.cos(strikeAngle) * 16;
            const wy = this.y + Math.sin(strikeAngle) * 16;
            const wave = this.enemyBullets.get(wx, wy) as EnemyProjectile | null;
            if (wave) wave.fire(wx, wy, strikeAngle, 460, 'guitar7', 235);
          }
        }
      } else if (this.chaserState === 'strike') {
        body.setVelocity(this.chaserStrikeDir.x * 360, this.chaserStrikeDir.y * 360);
        sx = 1.08;
        sy = 0.94;
        rot = this.chaserStrikeDir.x * 16;
        tint = 0xd9f99d;
        if (time >= this.nextGhostAt) {
          this.nextGhostAt = time + 34;
          spawnAfterimage(this.scene, this, 0x86efac, 0.38, 150);
        }
        if (time >= this.chaserStateUntil) {
          this.chaserState = 'recover';
          this.chaserStateUntil = time + 240;
          this.nextChaserAttackAt = time + 700;
        }
      } else {
        // Catch breath after the lunge.
        body.setVelocity(0, 0);
        const settle = 1 - easeOutCubic((time - (this.chaserStateUntil - 240)) / 240);
        sx = 1 + 0.06 * settle;
        sy = 1 - 0.05 * settle;
        if (time >= this.chaserStateUntil) {
          this.chaserState = 'chase';
        }
      }
    } else if (this.enemyType === 'shooter') {
      if (this.bossMinion) {
        // Summoned Uika (boss phase 2): bows three times (kowtow) while firing fans.
        body.setVelocity(0, 0);
        if (this.kowtowState === 'idle') {
          const breath = Math.sin(time / 240 + this.bobPhase);
          sx = 1 - 0.015 * breath;
          sy = 1 + 0.02 * breath;
          rot = 0;
          if (time >= this.kowtowNextCycleAt) {
            this.kowtowState = 'charge';
            this.kowtowStateUntil = time + 420;
            spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 34, 14, 420, 39);
          }
        } else if (this.kowtowState === 'charge') {
          const pulse = Math.sin(time / 24);
          sx = 1.06 + 0.02 * pulse;
          sy = 0.96 - 0.015 * pulse;
          rot = Math.sin(time / 16) * 3;
          tint = 0xfde68a;
          if (time >= this.kowtowStateUntil) {
            this.kowtowState = 'bow';
            this.kowtowBowsLeft = 3;
            this.kowtowNextBowAt = time;
            this.kowtowBowStartedAt = -99999;
          }
        } else {
          if (time >= this.kowtowNextBowAt && this.kowtowBowsLeft > 0) {
            this.kowtowNextBowAt = time + 280;
            this.kowtowBowStartedAt = time;
            this.kowtowBowsLeft -= 1;
            if (this.enemyBullets) {
              const fan = 5;
              const step = 0.2;
              const startA = angle - ((fan - 1) * step) / 2;
              for (let i = 0; i < fan; i++) {
                const b = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
                if (b) b.fire(this.x, this.y, startA + i * step, 250, 'guitar');
              }
            }
            spawnMuzzleFlash(this.scene, this.x, this.y, angle, 0xfde047, 28, 55);
            spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 12, 48, 300, 39);
          }
          const bowElapsed = time - this.kowtowBowStartedAt;
          if (bowElapsed >= 0 && bowElapsed < 260) {
            const k = Math.sin((bowElapsed / 260) * Math.PI);
            sy = 1 - 0.34 * k;
            sx = 1 + 0.2 * k;
            rot = Math.cos(angle) >= 0 ? 12 * k : -12 * k;
            tint = 0xfff3c4;
          }
          if (this.kowtowBowsLeft <= 0 && time >= this.kowtowNextBowAt) {
            this.kowtowState = 'idle';
            this.kowtowNextCycleAt = time + 1900;
          }
        }
      } else {
      // Uika: keeps mid-range, strafes, charges briefly before shooting.
      if (dist > 260) {
        body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
      } else if (dist < 170) {
        body.setVelocity(-Math.cos(angle) * this.speed, -Math.sin(angle) * this.speed);
      } else {
        body.setVelocity(-Math.sin(angle) * this.speed * 0.7, Math.cos(angle) * this.speed * 0.7);
      }
      rot = Phaser.Math.Clamp(body.velocity.x / this.speed, -1, 1) * 4;

      const untilFire = this.nextActionAt - time;
      if (untilFire > 0 && untilFire < 300) {
        // Uika's cast: leans back, gathers light (converging gold ring) and shivers.
        if (!this.shooterCharging) {
          this.shooterCharging = true;
          spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 34, 14, 300, 39);
        }
        const pulse = Math.sin(time / 28);
        sx *= 1 + 0.06 * pulse;
        sy *= 1 - 0.06 * pulse;
        rot += -Math.cos(angle) * 6;
        tint = 0xfde68a;
      } else {
        if (this.shooterCharging) this.shooterCharging = false;
        const breath = Math.sin(time / 230 + this.bobPhase);
        sx *= 1 - 0.015 * breath;
        sy *= 1 + 0.02 * breath;
      }

      if (time >= this.nextActionAt && this.enemyBullets) {
        this.nextActionAt = time + 1700;
        this.attackStartedAt = time;
        this.shooterCharging = false;
        // Uika's lead guitar: double-stop riff (two notes with slight spread)
        for (const offset of [-0.075, 0.075]) {
          const bullet = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
          if (bullet) {
            bullet.fire(this.x, this.y, angle + offset, 260, 'guitar');
          }
        }
        spawnMuzzleFlash(this.scene, this.x, this.y, angle, 0xfde047, 26, 55);
        spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 14, 32, 220, 39);
      }

      const attackElapsed = time - this.attackStartedAt;
      if (attackElapsed >= 0 && attackElapsed < 160) {
        const amp = 1 - easeOutCubic(attackElapsed / 160);
        sx *= 1 + 0.16 * amp;
        sy *= 1 - 0.13 * amp;
        rot += -Math.cos(angle) * 5 * amp;
      }
      }
    } else {
      // Umiri: telegraphed charge dash.
      if (this.dashState === 'idle') {
        const phase = time / 115 + this.bobPhase;
        const hop = Math.abs(Math.sin(phase));
        sx = 1 - 0.035 * hop;
        sy = 1 + 0.05 * hop;
        rot = Math.sin(phase) * 3.5;
        body.setVelocity(Math.cos(angle) * this.speed, Math.sin(angle) * this.speed);
        if (dist < 240 && time >= this.nextActionAt) {
          this.dashState = 'telegraph';
          this.dashStateUntil = time + 420;
          this.dashVel.set(Math.cos(angle) * 420, Math.sin(angle) * 420);
          body.setVelocity(0, 0);
          spawnPulseRing(this.scene, this.x, this.y, 0xfef08a, 18, 34, 420, 39);
        }
      } else if (this.dashState === 'telegraph') {
        body.setVelocity(0, 0);
        // Violent shiver while winding up.
        const pulse = Math.sin(time / 36);
        sx = 1 + 0.09 * pulse;
        sy = 1 - 0.09 * pulse;
        rot = Math.sin(time / 24) * 7;
        tint = 0xfef08a;
        if (time >= this.dashStateUntil) {
          this.dashState = 'dashing';
          this.dashStateUntil = time + 260;
          this.nextGhostAt = time;
          spawnPulseRing(this.scene, this.x, this.y, 0xfef08a, 20, 48, 240, 39);
          spawnThrowArc(
            this.scene,
            this.x,
            this.y,
            Math.atan2(this.dashVel.y, this.dashVel.x),
            0xfef08a,
            28,
            39
          );
        }
      } else if (this.dashState === 'dashing') {
        body.setVelocity(this.dashVel.x, this.dashVel.y);
        sx = 0.9;
        sy = 1.12;
        rot = (this.dashVel.x / 420) * 16;
        if (time >= this.nextGhostAt) {
          this.nextGhostAt = time + 28;
          spawnAfterimage(this.scene, this, 0xfef08a, 0.45, 170);
        }
        if (time >= this.dashStateUntil) {
          this.dashState = 'idle';
          this.nextActionAt = time + 1600;
          spawnPulseRing(this.scene, this.x, this.y, 0xfef08a, 10, 26, 180, 39);
          // 5-string bass: heavy, slow low-frequency shockwave fan
          if (this.enemyBullets) {
            const dashAngle = Math.atan2(this.dashVel.y, this.dashVel.x);
            for (const offset of [-0.3, 0, 0.3]) {
              const wave = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
              if (wave) {
                wave.fire(this.x, this.y, dashAngle + offset, 175, 'bass');
              }
            }
            spawnMuzzleFlash(this.scene, this.x, this.y, dashAngle, 0x818cf8, 32, 55);
            spawnPulseRing(this.scene, this.x, this.y, 0x818cf8, 16, 44, 300, 39);
          }
        }
      }
    }

    this.applyPose(time, sx, sy, rot, tint);
  }

  private applyPose(time: number, sx: number, sy: number, rot: number, tint: number | null): void {
    this.setScale(this.baseScale * sx, this.baseScale * sy);
    this.setAngle(rot);
    if (time < this.hitFlashUntil) {
      this.setTintFill(0xffffff);
    } else if (tint !== null) {
      this.setTint(tint);
    } else {
      this.clearTint();
    }
  }
}
