import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Enemy, EnemyProjectile } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { TEXTURE_KEYS } from '../systems/TextureFactory';
import { audioSynth } from '../systems/AudioSynth';
import { generateRoom, RoomConfig } from '../systems/DungeonGenerator';
import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';
import { UpgradeOption } from '../systems/UpgradeSystem';
import { loadSave, writeSave } from '../systems/SaveSystem';

const ROOM_WIDTH = 960;
const ROOM_HEIGHT = 640;
const TILE_SIZE = 32;

export interface GameSceneData {
  roomIndex?: number;
  playerStats?: PlayerStats;
  shardsEarned?: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private bullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private boss: Boss | null = null;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private exitDoor!: Phaser.Physics.Arcade.Sprite;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  private roomConfig!: RoomConfig;
  private doorUnlocked = false;
  private transitioning = false;
  private shardsEarned = 0;

  private hpText!: Phaser.GameObjects.Text;
  private roomText!: Phaser.GameObjects.Text;
  private enemyCountText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private dashBarFill!: Phaser.GameObjects.Rectangle;
  private bossBarFill: Phaser.GameObjects.Rectangle | null = null;
  private restartKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'GameScene' });
  }

  public create(data?: GameSceneData): void {
    const roomIndex = data?.roomIndex ?? 1;
    const stats: PlayerStats = data?.playerStats
      ? { ...data.playerStats }
      : { ...DEFAULT_PLAYER_STATS };

    this.doorUnlocked = false;
    this.transitioning = false;
    this.shardsEarned = data?.shardsEarned ?? 0;
    this.roomConfig = generateRoom(roomIndex, 6);

    this.physics.world.setBounds(0, 0, ROOM_WIDTH, ROOM_HEIGHT);

    // Tiled floor
    this.add.tileSprite(
      ROOM_WIDTH / 2,
      ROOM_HEIGHT / 2,
      ROOM_WIDTH,
      ROOM_HEIGHT,
      TEXTURE_KEYS.FLOOR_TILE
    );

    // Walls & Obstacles
    this.walls = this.physics.add.staticGroup();
    this.buildRoomWalls();
    this.buildRoomPillars(this.roomConfig.pillars);

    // Exit door (locked until room cleared)
    this.exitDoor = this.physics.add.staticSprite(
      ROOM_WIDTH / 2,
      TILE_SIZE + 12,
      TEXTURE_KEYS.EXIT_DOOR
    );
    this.exitDoor.setVisible(false);
    this.exitDoor.setActive(false);

    // Particle emitter
    this.particles = this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
      speed: { min: 60, max: 200 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 300,
      emitting: false
    });
    this.particles.setDepth(50);

    // Projectile pools
    this.bullets = this.physics.add.group({
      classType: Projectile,
      maxSize: 80,
      runChildUpdate: true
    });

    this.enemyBullets = this.physics.add.group({
      classType: EnemyProjectile,
      maxSize: 120,
      runChildUpdate: true
    });

    // Player spawns near bottom center
    this.player = new Player(this, ROOM_WIDTH / 2, ROOM_HEIGHT - 90, this.bullets, stats);

    // Enemies or Boss
    this.enemies = this.physics.add.group();
    this.boss = null;
    if (this.roomConfig.roomIndex >= this.roomConfig.totalRooms) {
      this.boss = new Boss(this, ROOM_WIDTH / 2, 180, this.enemyBullets);
      this.physics.add.collider(this.boss, this.walls);
      this.physics.add.overlap(this.bullets, this.boss, (bossObj, bulletObj) => {
        const bullet = bulletObj as Projectile;
        const boss = bossObj as Boss;
        if (!bullet.active || !boss.active) return;
        const killed = boss.takeDamage(bullet.damage);
        if (bullet.pierceRemaining > 0) {
          bullet.pierceRemaining -= 1;
        } else {
          bullet.deactivate();
        }
        if (killed) {
          audioSynth.playEnemyDeath();
          this.particles.setParticleTint(0xf43f5e);
          this.particles.explode(36, boss.x, boss.y);
          this.cameras.main.shake(260, 0.015);
          boss.destroy();
          this.boss = null;
          this.shardsEarned += 25;
          this.onRoomCleared();
        } else {
          audioSynth.playHit();
          this.particles.setParticleTint(0xfda4af);
          this.particles.explode(5, bullet.x, bullet.y);
        }
      });
      this.physics.add.overlap(this.player, this.boss, () => {
        this.handlePlayerDamaged(1);
      });
    } else {
      for (const s of this.roomConfig.spawns) {
        const enemy = new Enemy(this, s.x, s.y, s.type, this.enemyBullets);
        this.enemies.add(enemy);
      }
    }

    // Collisions
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.enemies, this.walls);
    this.physics.add.collider(this.enemies, this.enemies);

    this.physics.add.collider(this.bullets, this.walls, (bulletObj) => {
      (bulletObj as Projectile).deactivate();
    });

    this.physics.add.collider(this.enemyBullets, this.walls, (bulletObj) => {
      (bulletObj as EnemyProjectile).deactivate();
    });

    this.physics.add.overlap(this.bullets, this.enemies, (bulletObj, enemyObj) => {
      this.handleBulletHitEnemy(bulletObj as Projectile, enemyObj as Enemy);
    });

    this.physics.add.overlap(this.player, this.enemyBullets, (_playerObj, bulletObj) => {
      (bulletObj as EnemyProjectile).deactivate();
      this.handlePlayerDamaged(1);
    });

    this.physics.add.overlap(this.player, this.enemies, () => {
      this.handlePlayerDamaged(1);
    });

    this.physics.add.overlap(this.player, this.exitDoor, () => {
      this.handleEnterExitDoor();
    });

    // Camera
    this.cameras.main.setBounds(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.restartKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R);

    this.createHud();
  }

  public update(time: number): void {
    if (this.transitioning) return;

    if (this.player.stats.hp > 0) {
      this.player.updatePlayer(time);
    }

    for (const child of this.enemies.getChildren()) {
      const enemy = child as Enemy;
      if (enemy.active) {
        enemy.updateAI(time, this.player.x, this.player.y);
      }
    }

    if (this.boss && this.boss.active) {
      this.boss.updateAI(time, this.player.x, this.player.y);
    }

    if (Phaser.Input.Keyboard.JustDown(this.restartKey)) {
      if (
        this.player.stats.hp <= 0 ||
        (this.doorUnlocked && this.roomConfig.roomIndex >= this.roomConfig.totalRooms)
      ) {
        this.scene.restart({ roomIndex: 1, playerStats: { ...DEFAULT_PLAYER_STATS } });
        return;
      }
    }

    this.updateHud(time);
  }

  private handleBulletHitEnemy(bullet: Projectile, enemy: Enemy): void {
    if (!bullet.active || !enemy.active) return;

    const angle = bullet.rotation;
    const kbX = Math.cos(angle) * 180;
    const kbY = Math.sin(angle) * 180;

    const killed = enemy.takeDamage(bullet.damage, kbX, kbY);

    if (bullet.pierceRemaining > 0) {
      bullet.pierceRemaining -= 1;
    } else {
      bullet.deactivate();
    }

    if (killed) {
      audioSynth.playEnemyDeath();
      this.particles.setParticleTint(
        enemy.enemyType === 'chaser'
          ? 0xf97316
          : enemy.enemyType === 'shooter'
            ? 0xa855f7
            : 0xeab308
      );
      this.particles.explode(14, enemy.x, enemy.y);
      this.cameras.main.shake(90, 0.005);
      enemy.destroy();
      this.shardsEarned += 2;

      if (this.enemies.countActive(true) === 0) {
        this.onRoomCleared();
      }
    } else {
      audioSynth.playHit();
      this.particles.setParticleTint(0x67e8f9);
      this.particles.explode(5, bullet.x, bullet.y);
    }
  }

  private onRoomCleared(): void {
    this.doorUnlocked = true;
    audioSynth.playDoorUnlock();

    if (this.roomConfig.roomIndex >= this.roomConfig.totalRooms) {
      this.finishRun(true);
      return;
    }

    this.exitDoor.setVisible(true);
    this.exitDoor.setActive(true);
    this.statusText.setText('房间已清空！请进入上方绿色传送门');
  }

  private handleEnterExitDoor(): void {
    if (!this.doorUnlocked || this.transitioning) return;
    if (this.roomConfig.roomIndex >= this.roomConfig.totalRooms) return;

    this.transitioning = true;
    this.scene.pause();
    this.scene.launch('UpgradeScene', {
      onSelect: (upgrade: UpgradeOption) => {
        upgrade.apply(this.player.stats);
        this.scene.resume();
        this.scene.restart({
          roomIndex: this.roomConfig.roomIndex + 1,
          playerStats: this.player.stats,
          shardsEarned: this.shardsEarned
        });
      }
    });
  }

  private handlePlayerDamaged(amount: number): void {
    if (this.player.stats.hp <= 0) return;
    const damaged = this.player.takeDamage(amount);
    if (!damaged) return;

    this.cameras.main.shake(140, 0.01);
    this.particles.setParticleTint(0xf43f5e);
    this.particles.explode(12, this.player.x, this.player.y);

    if (this.player.stats.hp <= 0) {
      this.player.setVisible(false);
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      this.finishRun(false);
    }
  }

  private finishRun(victory: boolean): void {
    this.transitioning = true;
    const save = loadSave();
    save.shards += this.shardsEarned;
    save.bestRoom = Math.max(save.bestRoom, this.roomConfig.roomIndex);
    if (victory) {
      save.totalClears += 1;
    }
    writeSave(save);

    this.time.delayedCall(700, () => {
      this.scene.start('GameOverScene', {
        victory,
        roomReached: this.roomConfig.roomIndex,
        totalRooms: this.roomConfig.totalRooms,
        shardsEarned: this.shardsEarned
      });
    });
  }

  private buildRoomWalls(): void {
    const cols = ROOM_WIDTH / TILE_SIZE;
    const rows = ROOM_HEIGHT / TILE_SIZE;

    for (let c = 0; c < cols; c++) {
      this.walls.create(c * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE / 2, TEXTURE_KEYS.WALL_TILE);
      this.walls.create(
        c * TILE_SIZE + TILE_SIZE / 2,
        ROOM_HEIGHT - TILE_SIZE / 2,
        TEXTURE_KEYS.WALL_TILE
      );
    }

    for (let r = 1; r < rows - 1; r++) {
      this.walls.create(TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2, TEXTURE_KEYS.WALL_TILE);
      this.walls.create(
        ROOM_WIDTH - TILE_SIZE / 2,
        r * TILE_SIZE + TILE_SIZE / 2,
        TEXTURE_KEYS.WALL_TILE
      );
    }
  }

  private buildRoomPillars(pillars: Array<{ x: number; y: number }>): void {
    for (const pos of pillars) {
      this.walls.create(pos.x, pos.y, TEXTURE_KEYS.PILLAR);
    }
  }

  private createHud(): void {
    this.hpText = this.add
      .text(16, 14, '', {
        fontSize: '16px',
        color: '#e2e8f0',
        fontStyle: 'bold'
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.roomText = this.add
      .text(16, 62, `房间: ${this.roomConfig.roomIndex} / ${this.roomConfig.totalRooms}`, {
        fontSize: '14px',
        color: '#38bdf8',
        fontStyle: 'bold'
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.enemyCountText = this.add
      .text(16, 82, '', {
        fontSize: '14px',
        color: '#f87171',
        fontStyle: 'bold'
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.statusText = this.add
      .text(ROOM_WIDTH / 2, 56, '', {
        fontSize: '18px',
        color: '#fde047',
        fontStyle: 'bold'
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100);

    this.add
      .text(16, 38, '冲刺', {
        fontSize: '12px',
        color: '#94a3b8'
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.add
      .rectangle(58, 45, 90, 8, 0x1e293b)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(100);

    this.dashBarFill = this.add
      .rectangle(58, 45, 90, 8, 0x22d3ee)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.add
      .text(ROOM_WIDTH - 16, 14, 'WASD: 移动 | 鼠标: 瞄准与射击 | 空格: 冲刺', {
        fontSize: '13px',
        color: '#94a3b8'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(100);

    if (this.boss) {
      this.add
        .text(ROOM_WIDTH / 2, 16, '猩红守望者', {
          fontSize: '14px',
          color: '#fda4af',
          fontStyle: 'bold'
        })
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(100);

      this.add
        .rectangle(ROOM_WIDTH / 2, 38, 320, 10, 0x1e293b)
        .setScrollFactor(0)
        .setDepth(100);

      this.bossBarFill = this.add
        .rectangle(ROOM_WIDTH / 2 - 160, 38, 320, 10, 0xe11d48)
        .setOrigin(0, 0.5)
        .setScrollFactor(0)
        .setDepth(101);
    } else {
      this.bossBarFill = null;
    }
  }

  private updateHud(time: number): void {
    this.hpText.setText(`生命: ${this.player.stats.hp} / ${this.player.stats.maxHp}`);
    this.roomText.setText(`房间: ${this.roomConfig.roomIndex} / ${this.roomConfig.totalRooms}`);
    const activeCount = this.enemies.countActive(true) + (this.boss && this.boss.active ? 1 : 0);
    this.enemyCountText.setText(`敌人: ${activeCount}`);
    const progress = this.player.getDashCooldownProgress(time);
    this.dashBarFill.width = 90 * progress;
    this.dashBarFill.fillColor = progress >= 1 ? 0x22d3ee : 0x475569;

    if (this.bossBarFill) {
      const ratio = this.boss ? Phaser.Math.Clamp(this.boss.hp / this.boss.maxHp, 0, 1) : 0;
      this.bossBarFill.width = 320 * ratio;
    }
  }
}
