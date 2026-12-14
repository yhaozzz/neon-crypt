import Phaser from 'phaser';
import { getCharacterOrigin, TEXTURE_KEYS } from '../systems/TextureFactory';
import {
  easeOutCubic,
  spawnAfterimage,
  spawnMuzzleFlash,
  spawnPulseRing
} from '../systems/Animations';
import { EnemyProjectile } from './Enemy';

type BossPattern = 'ring' | 'burst' | 'dash';

const BOSS_BASE_SCALE = 3;
const BOSS_BODY_RADIUS = 30;
const PHASE_TWO_SUMMON_MS = 2600;

export class Boss extends Phaser.Physics.Arcade.Sprite {
  public hp: number;
  public readonly maxHp = 800;

  private baseScale = BOSS_BASE_SCALE;
  private enemyBullets: Phaser.Physics.Arcade.Group;
  private patternIndex = 0;
  private readonly patterns: BossPattern[] = ['ring', 'burst', 'dash'];
  private aiState: 'move' | 'telegraph' | 'attack' = 'move';
  private telegraphPattern: BossPattern = 'ring';
  private stateUntil = 0;
  private dashVel = new Phaser.Math.Vector2();
  private nextGhostAt = 0;
  private spiralOffset = 0;
  private hitFlashUntil = -1;
  private attackStartedAt = -99999;
  private invulnerableUntil = 0;
  private summoningUntil = 0;
  private aura: Phaser.GameObjects.Arc;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    enemyBullets: Phaser.Physics.Arcade.Group
  ) {
    // Nyamu as the final boss.
    super(scene, x, y, TEXTURE_KEYS.BOSS);
    this.enemyBullets = enemyBullets;
    this.hp = this.maxHp;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10);

    const origin = getCharacterOrigin(TEXTURE_KEYS.BOSS);
    this.setOrigin(origin.x, origin.y);
    this.baseScale = BOSS_BASE_SCALE;
    this.setScale(this.baseScale);

    const body = this.body as Phaser.Physics.Arcade.Body;
    const sourceRadius = BOSS_BODY_RADIUS / this.baseScale;
    body.setCircle(
      sourceRadius,
      origin.x * this.width - sourceRadius,
      origin.y * this.height - sourceRadius
    );
    body.setCollideWorldBounds(true);

    this.aura = scene.add
      .circle(x, y, 20, 0xec4899, 0)
      .setDepth(9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);

    this.stateUntil = scene.time.now + 1200;
  }

  public isPhaseTwo(): boolean {
    return this.hp <= this.maxHp * 0.5;
  }

  public isInvulnerable(): boolean {
    return this.scene.time.now < this.invulnerableUntil;
  }

  /** Shockwave + ring burst + 2.6s shielded summon channel when entering phase two. */
  public playPhaseTwoIntro(): void {
    const now = this.scene.time.now;
    this.summoningUntil = now + PHASE_TWO_SUMMON_MS;
    this.invulnerableUntil = now + PHASE_TWO_SUMMON_MS;
    this.stateUntil = now + PHASE_TWO_SUMMON_MS + 500;
    this.attackStartedAt = now;
    spawnPulseRing(this.scene, this.x, this.y, 0xf43f5e, 30, 180, 420, 41);
    spawnPulseRing(this.scene, this.x, this.y, 0xfda4af, 20, 115, 540, 41);
    this.fireRing(12);
  }

  public takeDamage(amount: number): boolean {
    if (this.isInvulnerable()) {
      return false;
    }
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashUntil = this.scene.time.now + 60;
    return this.hp <= 0;
  }

  public destroy(fromScene?: boolean): void {
    if (this.aura) {
      this.aura.destroy();
    }
    super.destroy(fromScene);
  }

  public updateAI(time: number, targetX: number, targetY: number): void {
    if (!this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angleToPlayer = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    const p2 = this.isPhaseTwo();
    this.setFlipX(Math.cos(angleToPlayer) < 0);
    this.setDepth(10);

    let sx = 1;
    let sy = 1;
    let rot = 0;
    let tint: number | null = null;
    let auraColor = 0xec4899;
    let auraVisible = p2;

    // Phase-two summon channel: stationary, shielded, glowing golden barrier.
    if (time < this.summoningUntil) {
      body.setVelocity(0, 0);
      const pulse = Math.sin(time / 55);
      this.setScale(this.baseScale * (1.06 + 0.05 * pulse), this.baseScale * (1.06 - 0.05 * pulse));
      this.setAngle(Math.sin(time / 40) * 4);
      if (time % 180 < 90) {
        this.setTint(0xfde68a);
      } else {
        this.setTint(0xfda4af);
      }
      this.aura.setVisible(true);
      this.aura.setPosition(this.x, this.y);
      this.aura.setFillStyle(0xfde68a, 0.22 + 0.12 * pulse);
      this.aura.setScale(3.3 + 0.35 * pulse);
      return;
    }

    // Idle hover: breathing + slow sway.
    const breath = Math.sin(time / 360);
    sx = 1 - 0.02 * breath;
    sy = 1 + 0.03 * breath;
    rot = Math.sin(time / 420) * 5;
    if (p2) rot += Math.sin(time / 170) * 2;

    if (this.aiState === 'move') {
      const moveSpeed = p2 ? 95 : 65;
      body.setVelocity(Math.cos(angleToPlayer) * moveSpeed, Math.sin(angleToPlayer) * moveSpeed);

      if (time >= this.stateUntil) {
        this.aiState = 'telegraph';
        this.stateUntil = time + (p2 ? 380 : 520);
        body.setVelocity(0, 0);
        this.telegraphPattern = this.patterns[this.patternIndex % this.patterns.length];

        if (this.telegraphPattern === 'dash') {
          const dashSpeed = p2 ? 460 : 380;
          this.dashVel.set(Math.cos(angleToPlayer) * dashSpeed, Math.sin(angleToPlayer) * dashSpeed);
        }
        spawnPulseRing(sceneOf(this), this.x, this.y, 0xfde047, 26, 58, 320, 41);
      }
    } else if (this.aiState === 'telegraph') {
      body.setVelocity(0, 0);
      // Wind-up: shivering squash + golden glow.
      const pulse = Math.sin(time / 34);
      sx = 1 + 0.09 * pulse;
      sy = 1 - 0.085 * pulse;
      rot = Math.sin(time / 20) * 6;
      tint = 0xfde047;
      auraVisible = true;
      auraColor = 0xfde047;
      if (time >= this.stateUntil) {
        const pattern = this.telegraphPattern;
        this.patternIndex += 1;

        if (pattern === 'ring') {
          this.fireRing(p2 ? 14 : 10);
          this.aiState = 'move';
          this.stateUntil = time + (p2 ? 900 : 1250);
          this.attackStartedAt = time;
          spawnPulseRing(sceneOf(this), this.x, this.y, 0xf43f5e, 30, 130, 340, 41);
        } else if (pattern === 'burst') {
          this.fireBurst(angleToPlayer, p2 ? 5 : 3);
          this.aiState = 'move';
          this.stateUntil = time + (p2 ? 850 : 1200);
          this.attackStartedAt = time;
          spawnMuzzleFlash(sceneOf(this), this.x, this.y, angleToPlayer, 0xf43f5e, 44, 44);
        } else {
          this.aiState = 'attack';
          this.stateUntil = time + 320;
          this.nextGhostAt = time;
          spawnPulseRing(sceneOf(this), this.x, this.y, 0xfda4af, 24, 70, 260, 41);
        }
      }
    } else if (this.aiState === 'attack') {
      body.setVelocity(this.dashVel.x, this.dashVel.y);
      sx = 0.9;
      sy = 1.12;
      const dashSpeed = p2 ? 460 : 380;
      rot = (this.dashVel.x / dashSpeed) * 15;
      auraVisible = true;
      if (time >= this.nextGhostAt) {
        this.nextGhostAt = time + 30;
        spawnAfterimage(sceneOf(this), this, 0xfda4af, 0.42, 200);
      }
      if (time >= this.stateUntil) {
        this.aiState = 'move';
        this.stateUntil = time + (p2 ? 900 : 1250);
      }
    }

    // Recoil after ring / burst attacks.
    const attackElapsed = time - this.attackStartedAt;
    if (attackElapsed >= 0 && attackElapsed < 220) {
      const amp = 1 - easeOutCubic(attackElapsed / 220);
      sx *= 1 + 0.15 * amp;
      sy *= 1 - 0.12 * amp;
    }

    // Phase-two pulsing aura.
    this.aura.setVisible(auraVisible);
    if (auraVisible) {
      this.aura.setPosition(this.x, this.y);
      const auraPulse = 0.5 + 0.5 * Math.sin(time / 170);
      this.aura.setFillStyle(auraColor, 0.1 + 0.08 * auraPulse);
      this.aura.setScale(2.6 + 0.25 * auraPulse);
    }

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

  private fireRing(count: number): void {
    this.spiralOffset += 0.25;
    for (let i = 0; i < count; i++) {
      const angle = this.spiralOffset + ((Math.PI * 2) / count) * i;
      const bullet = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
      if (bullet) {
        bullet.fire(this.x, this.y, angle, 240, 'drum');
      }
    }
  }

  private fireBurst(aimAngle: number, count: number): void {
    const step = 0.22;
    const start = aimAngle - ((count - 1) * step) / 2;
    for (let i = 0; i < count; i++) {
      const bullet = this.enemyBullets.get(this.x, this.y) as EnemyProjectile | null;
      if (bullet) {
        bullet.fire(this.x, this.y, start + i * step, 310, 'drum');
      }
    }
  }
}

function sceneOf(sprite: Phaser.Physics.Arcade.Sprite): Phaser.Scene {
  return sprite.scene;
}
