import Phaser from 'phaser';
import { getCharacterOrigin, TEXTURE_KEYS } from '../systems/textureFactory';
import {
  easeOutCubic,
  spawnAfterimage,
  spawnMuzzleFlash,
  spawnPulseRing,
  spawnThrowArc
} from '../systems/animations';
import { EnemyBulletStyle } from './Enemy';
import { fireConeFan, fireRadialRing } from '../skills/projectiles';
import { GuitarRainSkill } from '../skills/GuitarRainSkill';
import { BigGuitarSkill } from '../skills/BigGuitarSkill';
import { SoloWaveSkill } from '../skills/SoloWaveSkill';
import {
  BossSkillLoadout,
  BossSkillSpec,
  getBossSkill,
  getBossSkillLoadout,
  pickWeightedSkill,
  skillNum,
  skillNumP2
} from '../data/bossSkills';

export type BossType = 'nyamu' | 'mutsumi' | 'umiri' | 'uika';

export interface BossConfig {
  type: BossType;
  hp: number;
  name: string;
  bulletStyle: EnemyBulletStyle;
  color: number;
  /** Only for mutsumi: 'normal' is the split-out half (no further splitting). */
  variant?: 'dark' | 'normal';
  allowSplit?: boolean;
  /** Override the default skill loadout from data/bossSkills.ts */
  skillSet?: string;
}

interface BossTiming {
  moveP1: number;
  moveP2: number;
  teleP1: number;
  teleP2: number;
  coolP1: number;
  coolP2: number;
}

const BOSS_TIMING: Record<BossType, BossTiming> = {
  nyamu: { moveP1: 65, moveP2: 105, teleP1: 520, teleP2: 330, coolP1: 1450, coolP2: 880 },
  mutsumi: { moveP1: 70, moveP2: 95, teleP1: 420, teleP2: 340, coolP1: 900, coolP2: 650 },
  umiri: { moveP1: 70, moveP2: 100, teleP1: 560, teleP2: 420, coolP1: 1300, coolP2: 980 },
  uika: { moveP1: 60, moveP2: 90, teleP1: 460, teleP2: 340, coolP1: 1050, coolP2: 780 }
};

const BOSS_TEX: Record<BossType, string> = {
  nyamu: TEXTURE_KEYS.BOSS,
  mutsumi: TEXTURE_KEYS.ENEMY_CHASER,
  umiri: TEXTURE_KEYS.ENEMY_DASHER,
  uika: TEXTURE_KEYS.ENEMY_SHOOTER
};

const BOSS_BASE_SCALE = 3;
const BOSS_BODY_RADIUS = 30;
const PHASE_TWO_SUMMON_MS = 2600;
const MUTSUMI_SPLIT_MS = 5000;

export class Boss extends Phaser.Physics.Arcade.Sprite {
  public hp: number;
  public readonly maxHp: number;
  public readonly bossType: BossType;
  public readonly displayName: string;
  public readonly bulletStyle: EnemyBulletStyle;
  public readonly color: number;
  public readonly variant: 'dark' | 'normal';
  public readonly allowSplit: boolean;
  public phase2Triggered = false;
  public contactDamage = 1;
  public onHitPlayer?: (damage: number) => void;

  private baseScale = BOSS_BASE_SCALE;
  private timing: BossTiming;
  private loadout: BossSkillLoadout;
  private enemyBullets: Phaser.Physics.Arcade.Group;
  private currentSkill: BossSkillSpec | null = null;
  private aiState: 'move' | 'telegraph' | 'attack' = 'move';
  private stateUntil = 0;
  private dashVel = new Phaser.Math.Vector2();
  private nextGhostAt = 0;
  private spiralOffset = 0;
  private hitFlashUntil = -1;
  private attackStartedAt = -99999;
  private invulnerableUntil = 0;
  private summoningUntil = 0;
  private baseTint: number | null = null;
  private aura: Phaser.GameObjects.Arc;

  // Reusable hazard skills
  private rainSkill: GuitarRainSkill;
  private bigGuitarSkill: BigGuitarSkill;
  private soloSkill: SoloWaveSkill;

  // Mutsumi state machine
  private mState: 'idle' | 'telegraph' | 'dash' | 'strike' | 'wave' | 'solo' | 'recover' = 'idle';
  private mStateUntil = 0;
  private mNextActionAt = 0;
  private mCurrentSkill: BossSkillSpec | null = null;
  private mTeleDur = 520;
  private mDashDir = new Phaser.Math.Vector2();
  private mStrikeDir = new Phaser.Math.Vector2();

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    enemyBullets: Phaser.Physics.Arcade.Group,
    config: BossConfig
  ) {
    super(scene, x, y, BOSS_TEX[config.type]);
    this.bossType = config.type;
    this.displayName = config.name;
    this.bulletStyle = config.bulletStyle;
    this.color = config.color;
    this.maxHp = config.hp;
    this.hp = config.hp;
    this.variant = config.variant ?? 'dark';
    this.allowSplit = config.allowSplit ?? config.type === 'mutsumi';
    this.timing = BOSS_TIMING[config.type];
    const loadoutKey =
      config.skillSet ?? (config.type === 'mutsumi' && this.variant === 'normal' ? 'mutsumi_normal' : config.type);
    this.loadout = getBossSkillLoadout(loadoutKey);
    this.enemyBullets = enemyBullets;
    if (config.type === 'mutsumi' && this.variant === 'dark') {
      this.baseTint = 0x8a7a9a;
    }
    if (this.variant === 'normal') {
      this.phase2Triggered = true;
    }

    this.rainSkill = new GuitarRainSkill(scene, {
      bullets: enemyBullets,
      textureKey: TEXTURE_KEYS.ENEMY_BULLET_GUITAR7,
      color: config.color,
      damage: 1,
      onHit: (d) => this.onHitPlayer?.(d)
    });
    this.bigGuitarSkill = new BigGuitarSkill(scene, {
      color: config.color,
      damage: skillNum(getBossSkill('mortis_guitar_smash'), 'damage', 2),
      scale: skillNum(getBossSkill('mortis_guitar_smash'), 'scale', 4),
      onHit: (d) => this.onHitPlayer?.(d)
    });
    this.soloSkill = new SoloWaveSkill(scene, {
      color: config.color,
      damage: skillNum(getBossSkill('mortis_solo_wave'), 'damage', 1),
      onHit: (d) => this.onHitPlayer?.(d)
    });

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10);

    const origin = getCharacterOrigin(BOSS_TEX[config.type]);
    this.setOrigin(origin.x, origin.y);
    this.baseScale = BOSS_BASE_SCALE;
    this.setScale(this.baseScale);
    if (this.baseTint !== null) this.setTint(this.baseTint);

    const body = this.body as Phaser.Physics.Arcade.Body;
    const sourceRadius = BOSS_BODY_RADIUS / this.baseScale;
    body.setCircle(
      sourceRadius,
      origin.x * this.width - sourceRadius,
      origin.y * this.height - sourceRadius
    );
    body.setCollideWorldBounds(true);

    this.aura = scene.add
      .circle(x, y, 20, config.color, 0)
      .setDepth(9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);

    this.stateUntil = scene.time.now + 1200;
    this.mNextActionAt = scene.time.now + 1100;
  }

  public isPhaseTwo(): boolean {
    return this.variant === 'normal' || this.hp <= this.maxHp * 0.5;
  }

  public isInvulnerable(): boolean {
    return this.scene.time.now < this.invulnerableUntil;
  }

  public grantInvulnerability(ms: number): void {
    this.invulnerableUntil = this.scene.time.now + ms;
  }

  public resetActionTimers(delayMs: number): void {
    const now = this.scene.time.now;
    this.aiState = 'move';
    this.stateUntil = now + delayMs;
    this.mState = 'idle';
    this.mCurrentSkill = null;
    this.mNextActionAt = now + delayMs;
    this.rainSkill.stop();
    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) body.setVelocity(0, 0);
  }

  public playPhaseTwoIntro(): void {
    const now = this.scene.time.now;
    this.summoningUntil = now + PHASE_TWO_SUMMON_MS;
    this.invulnerableUntil = now + PHASE_TWO_SUMMON_MS;
    this.stateUntil = now + PHASE_TWO_SUMMON_MS + 500;
    this.attackStartedAt = now;
    spawnPulseRing(this.scene, this.x, this.y, this.color, 30, 180, 420, 41);
    spawnPulseRing(this.scene, this.x, this.y, 0xfda4af, 20, 115, 540, 41);
    this.fireRingBurst();
  }

  public startMutsumiSplit(): void {
    const now = this.scene.time.now;
    this.invulnerableUntil = now + MUTSUMI_SPLIT_MS;
    this.summoningUntil = now + MUTSUMI_SPLIT_MS;
    this.mState = 'wave';
    this.mStateUntil = now + MUTSUMI_SPLIT_MS;
    this.attackStartedAt = now;
    this.rainSkill.start(now, MUTSUMI_SPLIT_MS);
    (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    spawnPulseRing(this.scene, this.x, this.y, this.color, 30, 190, 460, 41);
    spawnPulseRing(this.scene, this.x, this.y, 0xd1fae5, 20, 120, 600, 41);
    spawnPulseRing(this.scene, this.x, this.y, 0xf0c36a, 16, 80, 360, 41);
  }

  public takeDamage(amount: number): boolean {
    if (this.isInvulnerable()) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashUntil = this.scene.time.now + 60;
    return this.hp <= 0;
  }

  public destroy(fromScene?: boolean): void {
    if (this.aura) this.aura.destroy();
    this.rainSkill.destroy();
    this.bigGuitarSkill.destroy();
    this.soloSkill.destroy();
    super.destroy(fromScene);
  }

  public updateAI(time: number, targetX: number, targetY: number): void {
    if (!this.active) return;
    if (this.bossType === 'mutsumi') {
      this.updateMutsumiAI(time, targetX, targetY);
      return;
    }
    this.updateStandardAI(time, targetX, targetY);
  }

  // ===================== Standard skill-driven AI =====================

  private updateStandardAI(time: number, targetX: number, targetY: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const angleToPlayer = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    const p2 = this.isPhaseTwo();
    this.setFlipX(Math.cos(angleToPlayer) < 0);
    this.contactDamage = 1;

    let sx = 1;
    let sy = 1;
    let rot = 0;
    let tint: number | null = null;
    let auraColor = this.color;
    let auraVisible = p2;

    if (time < this.summoningUntil) {
      body.setVelocity(0, 0);
      const pulse = Math.sin(time / 55);
      this.setScale(this.baseScale * (1.06 + 0.05 * pulse), this.baseScale * (1.06 - 0.05 * pulse));
      this.setAngle(Math.sin(time / 40) * 4);
      this.setTint(time % 180 < 90 ? 0xfde68a : this.color);
      this.aura.setVisible(true);
      this.aura.setPosition(this.x, this.y);
      this.aura.setFillStyle(0xfde68a, 0.22 + 0.12 * pulse);
      this.aura.setScale(3.3 + 0.35 * pulse);
      return;
    }

    const breath = Math.sin(time / 360);
    sx = 1 - 0.02 * breath;
    sy = 1 + 0.03 * breath;
    rot = Math.sin(time / 420) * 5;
    if (p2) rot += Math.sin(time / 170) * 2;

    if (this.aiState === 'move') {
      const moveSpeed = p2 ? this.timing.moveP2 : this.timing.moveP1;
      body.setVelocity(Math.cos(angleToPlayer) * moveSpeed, Math.sin(angleToPlayer) * moveSpeed);
      if (time >= this.stateUntil) {
        this.aiState = 'telegraph';
        this.stateUntil = time + (p2 ? this.timing.teleP2 : this.timing.teleP1);
        body.setVelocity(0, 0);
        this.currentSkill = pickWeightedSkill(this.loadout, p2);
        if (this.currentSkill.kind === 'dash') {
          const dashSpeed = skillNumP2(this.currentSkill, 'speedP1', 'speedP2', p2, 400);
          this.dashVel.set(Math.cos(angleToPlayer) * dashSpeed, Math.sin(angleToPlayer) * dashSpeed);
        }
        const skillColor = skillNum(this.currentSkill, 'color', this.color);
        spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 26, 58, 320, 41);
        void skillColor;
      }
    } else if (this.aiState === 'telegraph') {
      body.setVelocity(0, 0);
      const pulse = Math.sin(time / 34);
      sx = 1 + 0.09 * pulse;
      sy = 1 - 0.085 * pulse;
      rot = Math.sin(time / 20) * 6;
      tint = 0xfde047;
      auraVisible = true;
      auraColor = 0xfde047;
      if (time >= this.stateUntil) {
        this.executeStandardSkill(time, angleToPlayer, p2);
      }
    } else if (this.aiState === 'attack') {
      body.setVelocity(this.dashVel.x, this.dashVel.y);
      this.contactDamage = skillNum(this.currentSkill, 'contactDamage', 2);
      sx = 0.9;
      sy = 1.12;
      rot = (this.dashVel.x / 460) * 15;
      auraVisible = true;
      if (time >= this.nextGhostAt) {
        this.nextGhostAt = time + 30;
        spawnAfterimage(this.scene, this, this.color, 0.42, 200);
      }
      if (time >= this.stateUntil) {
        this.aiState = 'move';
        this.stateUntil = time + (p2 ? this.timing.coolP2 : this.timing.coolP1);
        this.contactDamage = 1;
      }
    }

    const attackElapsed = time - this.attackStartedAt;
    if (attackElapsed >= 0 && attackElapsed < 220) {
      const amp = 1 - easeOutCubic(attackElapsed / 220);
      sx *= 1 + 0.15 * amp;
      sy *= 1 - 0.12 * amp;
    }

    this.aura.setVisible(auraVisible);
    if (auraVisible) {
      this.aura.setPosition(this.x, this.y);
      const auraPulse = 0.5 + 0.5 * Math.sin(time / 170);
      this.aura.setFillStyle(auraColor, 0.1 + 0.08 * auraPulse);
      this.aura.setScale(2.6 + 0.25 * auraPulse);
    }

    this.setScale(this.baseScale * sx, this.baseScale * sy);
    this.setAngle(rot);
    if (time < this.hitFlashUntil) this.setTintFill(0xffffff);
    else if (tint !== null) this.setTint(tint);
    else if (this.baseTint !== null) this.setTint(this.baseTint);
    else this.clearTint();
  }

  private executeStandardSkill(time: number, angleToPlayer: number, p2: boolean): void {
    const spec = this.currentSkill ?? pickWeightedSkill(this.loadout, p2);
    const style = (spec.params.style as EnemyBulletStyle | undefined) ?? this.bulletStyle;
    const skillColor = skillNum(spec, 'color', this.color);
    const damage = skillNum(spec, 'damage', 1);

    if (spec.kind === 'fanBurst') {
      const count = skillNumP2(spec, 'count', 'countP2', p2, 3);
      const speed = skillNumP2(spec, 'speed', 'speedP2', p2, 300);
      fireConeFan({
        scene: this.scene,
        bullets: this.enemyBullets,
        x: this.x,
        y: this.y,
        aimAngle: angleToPlayer,
        count,
        speed,
        spreadStep: skillNum(spec, 'spreadStep', 0.22),
        style,
        damage
      });
      spawnMuzzleFlash(this.scene, this.x, this.y, angleToPlayer, skillColor, 44, 44);
      this.attackStartedAt = time;
      this.aiState = 'move';
      this.stateUntil = time + (p2 ? this.timing.coolP2 : this.timing.coolP1);
      return;
    }

    if (spec.kind === 'dash') {
      this.aiState = 'attack';
      this.stateUntil = time + skillNum(spec, 'durationMs', 320);
      this.nextGhostAt = time;
      spawnPulseRing(this.scene, this.x, this.y, skillColor, 24, 70, 260, 41);
      return;
    }

    // radialRing (default)
    const count = skillNumP2(spec, 'count', 'countP2', p2, 8);
    const speed = skillNumP2(spec, 'speed', 'speedP2', p2, 230);
    this.spiralOffset += 0.25;
    fireRadialRing({
      scene: this.scene,
      bullets: this.enemyBullets,
      x: this.x,
      y: this.y,
      style,
      speed,
      count,
      damage,
      startAngle: this.spiralOffset
    });
    spawnPulseRing(this.scene, this.x, this.y, skillColor, 30, 130, 340, 41);
    this.attackStartedAt = time;
    this.aiState = 'move';
    this.stateUntil = time + (p2 ? this.timing.coolP2 : this.timing.coolP1);
  }

  /** Ring burst used by phase-two intro; borrows whichever ring skill this boss owns. */
  private fireRingBurst(): void {
    const entries = [...this.loadout.phase1, ...this.loadout.phase2];
    let ringSpec: BossSkillSpec | undefined;
    for (const e of entries) {
      const s = getBossSkill(e.skill);
      if (s?.kind === 'radialRing') {
        ringSpec = s;
        break;
      }
    }
    const style = (ringSpec?.params.style as EnemyBulletStyle | undefined) ?? this.bulletStyle;
    const count = skillNum(ringSpec ?? null, 'countP2', 12);
    const speed = skillNum(ringSpec ?? null, 'speed', 240);
    const damage = skillNum(ringSpec ?? null, 'damage', 1);
    this.spiralOffset += 0.25;
    fireRadialRing({
      scene: this.scene,
      bullets: this.enemyBullets,
      x: this.x,
      y: this.y,
      style,
      speed,
      count,
      damage,
      startAngle: this.spiralOffset
    });
  }

  // ===================== Mutsumi skill-driven AI =====================

  private updateMutsumiAI(time: number, targetX: number, targetY: number): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const dist = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);
    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    this.setFlipX(Math.cos(angle) < 0);
    this.bigGuitarSkill.update(time, targetX, targetY);
    this.rainSkill.update(time, targetX, targetY);
    this.soloSkill.update(time, targetX, targetY);

    let sx = 1;
    let sy = 1;
    let rot = 0;
    let tint: number | null = null;
    const auraColor = this.color;
    const auraVisible = true;

    // Split channel: invulnerable while the guitar rain pours down.
    if (time < this.summoningUntil) {
      body.setVelocity(0, 0);
      this.contactDamage = 1;
      const pulse = Math.sin(time / 55);
      sx = 1.05 + 0.05 * pulse;
      sy = 1.05 - 0.05 * pulse;
      rot = Math.sin(time / 36) * 5;
      this.setTint(time % 160 < 80 ? 0xfde68a : 0xd1fae5);
      this.aura.setVisible(true);
      this.aura.setPosition(this.x, this.y);
      this.aura.setFillStyle(0xf0c36a, 0.2 + 0.12 * pulse);
      this.aura.setScale(3.6 + 0.4 * pulse);
      this.setScale(this.baseScale * sx, this.baseScale * sy);
      this.setAngle(rot);
      return;
    }

    this.aura.setPosition(this.x, this.y);
    const auraPulse = 0.5 + 0.5 * Math.sin(time / 170);
    this.aura.setVisible(auraVisible);
    this.aura.setFillStyle(auraColor, 0.1 + 0.07 * auraPulse);
    this.aura.setScale(2.6 + 0.22 * auraPulse);

    const spec = this.mCurrentSkill;
    switch (this.mState) {
      case 'idle': {
        this.contactDamage = 1;
        const breath = Math.sin(time / 360);
        sx = 1 - 0.02 * breath;
        sy = 1 + 0.03 * breath;
        rot = Math.sin(time / 420) * 4;
        const speed = this.isPhaseTwo() ? 85 : 65;
        body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
        if (time >= this.mNextActionAt) {
          const chosen = pickWeightedSkill(this.loadout, this.isPhaseTwo());
          this.mCurrentSkill = chosen;
          body.setVelocity(0, 0);
          if (chosen.kind === 'guitarRain') {
            const dur = skillNum(chosen, 'durationMs', 5000);
            this.mState = 'wave';
            this.mStateUntil = time + dur;
            this.rainSkill.start(time, dur);
            spawnPulseRing(this.scene, this.x, this.y, this.color, 24, 80, 320, 41);
          } else if (chosen.kind === 'soloWave') {
            const dur = skillNum(chosen, 'durationMs', 3000);
            this.mState = 'solo';
            this.mStateUntil = time + dur;
            this.soloSkill.start(time, this.x, this.y, dur);
            spawnPulseRing(this.scene, this.x, this.y, this.color, 20, 64, 300, 41);
          } else if (chosen.kind === 'guitarSmash') {
            this.mState = 'telegraph';
            this.mTeleDur = skillNum(chosen, 'telegraphMs', 520);
            this.mStateUntil = time + this.mTeleDur;
            const range = Phaser.Math.Clamp(dist + 40, 160, 370);
            const bounds = this.scene.physics.world.bounds;
            const tx = this.x + Math.cos(angle) * range;
            const ty = this.y + Math.sin(angle) * range;
            this.bigGuitarSkill.beginAim(
              time,
              Phaser.Math.Clamp(tx, bounds.x + 70, bounds.right - 70),
              Phaser.Math.Clamp(ty, bounds.y + 70, bounds.bottom - 70),
              this.mTeleDur
            );
            spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 24, 54, 300, 41);
          } else {
            // dash
            this.mState = 'telegraph';
            this.mTeleDur = 340;
            this.mStateUntil = time + this.mTeleDur;
            spawnPulseRing(this.scene, this.x, this.y, 0xfde047, 24, 54, 300, 41);
          }
        }
        break;
      }
      case 'telegraph': {
        body.setVelocity(0, 0);
        this.contactDamage = 1;
        const pulse = Math.sin(time / 32);
        sx = 1.08 + 0.04 * pulse;
        sy = 0.9 - 0.03 * pulse;
        rot = Math.sin(time / 20) * 5;
        tint = 0xfde047;
        if (spec?.kind === 'guitarSmash') {
          this.bigGuitarSkill.updateWarning(time);
        }
        if (time >= this.mStateUntil) {
          if (spec?.kind === 'dash') {
            this.mState = 'dash';
            this.mStateUntil = time + skillNum(spec, 'durationMs', 340);
            const dashSpeed = skillNumP2(spec, 'speedP1', 'speedP2', this.isPhaseTwo(), 450);
            this.mDashDir.set(Math.cos(angle) * dashSpeed, Math.sin(angle) * dashSpeed);
            this.nextGhostAt = time;
            spawnPulseRing(this.scene, this.x, this.y, this.color, 20, 60, 260, 41);
          } else {
            this.mState = 'strike';
            this.mStateUntil = time + 420;
            this.mStrikeDir.set(Math.cos(angle), Math.sin(angle));
            const strikeAngle = Math.atan2(this.mStrikeDir.y, this.mStrikeDir.x);
            spawnThrowArc(this.scene, this.x, this.y, strikeAngle, this.color, 30, 42);
            spawnMuzzleFlash(this.scene, this.x, this.y, strikeAngle, this.color, 46, 44);
            this.bigGuitarSkill.launch(time, this.x, this.y);
          }
        }
        break;
      }
      case 'dash': {
        body.setVelocity(this.mDashDir.x, this.mDashDir.y);
        this.contactDamage = skillNum(spec, 'contactDamage', 2);
        sx = 0.9;
        sy = 1.12;
        rot = (this.mDashDir.x / 500) * 15;
        if (time >= this.nextGhostAt) {
          this.nextGhostAt = time + 30;
          spawnAfterimage(this.scene, this, this.color, 0.42, 190);
        }
        if (time >= this.mStateUntil) {
          this.mState = 'recover';
          this.mStateUntil = time + 480;
          this.contactDamage = 1;
        }
        break;
      }
      case 'strike': {
        body.setVelocity(0, 0);
        const settle = 1 - easeOutCubic((time - (this.mStateUntil - 420)) / 420);
        sx = 1 + 0.12 * settle;
        sy = 1 - 0.08 * settle;
        rot = this.mStrikeDir.x * 10 * settle;
        tint = this.color;
        if (time >= this.mStateUntil) {
          this.mState = 'recover';
          this.mStateUntil = time + 460;
        }
        break;
      }
      case 'wave': {
        body.setVelocity(0, 0);
        this.contactDamage = 1;
        sx = 1 + 0.05 * Math.sin(time / 60);
        sy = 1 - 0.04 * Math.sin(time / 60);
        rot = Math.sin(time / 90) * 7;
        tint = this.color;
        if (time >= this.mStateUntil) {
          this.mState = 'recover';
          this.mStateUntil = time + 520;
        }
        break;
      }
      case 'solo': {
        body.setVelocity(0, 0);
        this.contactDamage = 1;
        sx = 1 + 0.04 * Math.sin(time / 55);
        sy = 1 - 0.04 * Math.sin(time / 55);
        rot = Math.sin(time / 75) * 9;
        tint = 0xd1fae5;
        if (time >= this.mStateUntil) {
          this.mState = 'recover';
          this.mStateUntil = time + 550;
        }
        break;
      }
      case 'recover':
      default: {
        body.setVelocity(0, 0);
        this.contactDamage = 1;
        const settle = Math.max(0, 1 - easeOutCubic((time - (this.mStateUntil - 420)) / 420));
        sx = 1 + 0.05 * settle;
        sy = 1 - 0.04 * settle;
        if (time >= this.mStateUntil) {
          this.mState = 'idle';
          this.mNextActionAt = time + (this.isPhaseTwo() ? 380 : 600);
        }
        break;
      }
    }

    this.setScale(this.baseScale * sx, this.baseScale * sy);
    this.setAngle(rot);
    if (time < this.hitFlashUntil) this.setTintFill(0xffffff);
    else if (tint !== null) this.setTint(tint);
    else if (this.baseTint !== null) this.setTint(this.baseTint);
    else this.clearTint();
  }
}
