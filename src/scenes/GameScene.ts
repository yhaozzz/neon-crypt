import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Enemy, EnemyProjectile } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { TEXTURE_KEYS } from '../systems/TextureFactory';
import { audioSynth } from '../systems/AudioSynth';
import { generateRoom, ObstacleDef, RoomConfig } from '../systems/DungeonGenerator';
import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';
import { UpgradeOption } from '../systems/UpgradeSystem';
import { loadSave, loadSettings, writeSave } from '../systems/SaveSystem';
import { spawnPulseRing } from '../systems/Animations';
import { STORY_ACTS } from '../systems/StoryData';

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 640;
const TILE_SIZE = 32;

const STORY_CHAR_TEX: Record<string, string> = {
  '祥子': TEXTURE_KEYS.PLAYER,
  '初华': TEXTURE_KEYS.ENEMY_SHOOTER,
  '睦': TEXTURE_KEYS.ENEMY_CHASER,
  '若麦': TEXTURE_KEYS.BOSS,
  '海铃': TEXTURE_KEYS.ENEMY_DASHER,
  Mortis: TEXTURE_KEYS.ENEMY_CHASER
};

interface StoryCastDef {
  name: string;
  x: number;
  scale: number;
  flip?: boolean;
  tint?: number;
  alpha?: number;
}

const STORY_CASTS: StoryCastDef[][] = [
  [
    { name: '初华', x: 168, scale: 4 },
    { name: '睦', x: 324, scale: 4 },
    { name: '祥子', x: 480, scale: 4 },
    { name: '海铃', x: 636, scale: 4 },
    { name: '若麦', x: 792, scale: 4 }
  ],
  [
    { name: '初华', x: 320, scale: 5 },
    { name: '祥子', x: 650, scale: 5, flip: true }
  ],
  [
    { name: '睦', x: 420, scale: 5 },
    { name: 'Mortis', x: 560, scale: 5, flip: true, tint: 0x5a2a46, alpha: 0.55 }
  ],
  [
    { name: '若麦', x: 480, scale: 5 }
  ],
  [
    { name: '海铃', x: 480, scale: 5 }
  ],
  [
    { name: '祥子', x: 320, scale: 5 },
    { name: '若麦', x: 650, scale: 5, flip: true }
  ]
];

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
  private hpHearts!: Phaser.GameObjects.Graphics;
  private hpSignature = '';
  private roomText!: Phaser.GameObjects.Text;
  private enemyCountText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private dashBarFill!: Phaser.GameObjects.Rectangle;
  private dashReadyText!: Phaser.GameObjects.Text;
  private bossFillGfx: Phaser.GameObjects.Graphics | null = null;
  private bossPhaseText: Phaser.GameObjects.Text | null = null;
  private bossGhostRatio = 1;
  private screenShakeEnabled = true;
  private storyActive = false;
  private storyLayer: Phaser.GameObjects.Container | null = null;
  private storyTimers: Phaser.Time.TimerEvent[] = [];
  private storySkipKey!: Phaser.Input.Keyboard.Key;
  private bossPhase2Triggered = false;
  private bossMinions: Enemy[] = [];
  private indicatorGfx!: Phaser.GameObjects.Graphics;
  private victoryAnimating = false;
  private victoryTimer: Phaser.Time.TimerEvent | null = null;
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
    this.screenShakeEnabled = loadSettings().screenShake;
    this.roomConfig = generateRoom(roomIndex, 6);
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;

    this.physics.world.setBounds(0, 0, roomW, roomH);

    // Tiled floor
    this.add.tileSprite(roomW / 2, roomH / 2, roomW, roomH, this.roomConfig.floorKey);

    // Themed light pools / spotlights
    for (const d of this.roomConfig.glows) {
      this.add
        .image(d.x, d.y, TEXTURE_KEYS.DECOR_GLOW)
        .setTint(d.tint)
        .setAlpha(d.alpha)
        .setScale(d.scale)
        .setBlendMode(Phaser.BlendModes.ADD);
    }

    // Ambient drifting sparkles (theme-colored dust)
    this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
      x: { min: 32, max: roomW - 32 },
      y: { min: 32, max: roomH - 32 },
      speedX: { min: -6, max: 6 },
      speedY: { min: -16, max: -4 },
      scale: { start: 0.48, end: 0 },
      alpha: { start: 0.35, end: 0 },
      rotate: { min: 0, max: 360 },
      lifespan: { min: 2200, max: 3600 },
      frequency: 260,
      tint: this.roomConfig.ambientTint,
      blendMode: 'ADD'
    });

    // Walls & Obstacles
    this.walls = this.physics.add.staticGroup();
    this.buildRoomWalls();
    this.buildRoomObstacles(this.roomConfig.obstacles);

    // Exit door (locked until room cleared)
    this.exitDoor = this.physics.add.staticSprite(
      roomW / 2,
      TILE_SIZE + 12,
      TEXTURE_KEYS.EXIT_DOOR
    );
    this.exitDoor.setVisible(false);
    this.exitDoor.setActive(false);

    // Particle emitter
    this.particles = this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
      speed: { min: 60, max: 200 },
      scale: { start: 1.12, end: 0 },
      rotate: { min: 0, max: 360 },
      alpha: { start: 1, end: 0 },
      lifespan: 320,
      blendMode: 'ADD',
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
    this.player = new Player(this, roomW / 2, roomH - 90, this.bullets, stats);

    // Enemies or Boss
    this.enemies = this.physics.add.group();
    this.boss = null;
    this.bossPhase2Triggered = false;
    this.bossMinions = [];
    this.victoryAnimating = false;
    this.victoryTimer = null;
    this.storyActive = false;
    this.storyLayer = null;
    this.storyTimers = [];
    if (this.roomConfig.roomIndex >= this.roomConfig.totalRooms) {
      this.boss = new Boss(this, roomW / 2, roomH * 0.26, this.enemyBullets);
      this.physics.add.collider(this.boss, this.walls);
      this.physics.add.overlap(this.bullets, this.boss, (bossObj, bulletObj) => {
        const bullet = bulletObj as Projectile;
        const boss = bossObj as Boss;
        if (!bullet.active || !boss.active) return;
        if (boss.isInvulnerable()) {
          // Shielded during the phase-two summon channel.
          if (bullet.pierceRemaining > 0) {
            bullet.pierceRemaining -= 1;
          } else {
            bullet.deactivate();
          }
          audioSynth.playHit();
          this.particles.setParticleTint(0xfef3c7);
          this.particles.explode(4, bullet.x, bullet.y);
          return;
        }
        const killed = boss.takeDamage(bullet.damage);
        if (bullet.pierceRemaining > 0) {
          bullet.pierceRemaining -= 1;
        } else {
          bullet.deactivate();
        }
        if (killed) {
          audioSynth.playEnemyDeath();
          this.particles.setParticleTint(0xf472b6);
          this.particles.explode(42, boss.x, boss.y);
          this.shakeCamera(260, 0.015);
          boss.destroy();
          this.boss = null;
          this.shardsEarned += 25;
          // Victory requires BOTH the boss and her summoned Uika to be defeated.
          const minionAlive = this.bossMinions.some((m) => m.active);
          if (minionAlive) {
            this.statusText.setText('若麦已倒下！击败初华后通关！');
          } else {
            this.onRoomCleared();
          }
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
    this.cameras.main.setBounds(0, 0, roomW, roomH);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.restartKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R);

    this.createHud();

    // Persist this run so "继续游戏" can resume from the current room.
    const save = loadSave();
    save.currentRun = {
      roomIndex: this.roomConfig.roomIndex,
      playerStats: { ...this.player.stats },
      shardsEarned: this.shardsEarned
    };
    writeSave(save);

    // Act story prologue before gameplay begins.
    this.showActStory();
  }

  public update(time: number): void {
    if (this.transitioning) {
      if (this.victoryAnimating && this.player.active) {
        this.player.updateVictory(time);
      }
      return;
    }
    if (this.storyActive) {
      if (Phaser.Input.Keyboard.JustDown(this.storySkipKey)) {
        this.finishStory();
      }
      return;
    }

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
      if (!this.bossPhase2Triggered && this.boss.isPhaseTwo()) {
        this.bossPhase2Triggered = true;
        this.handleBossPhaseTwo();
      }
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
    this.updateIndicators(time);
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
          ? 0x86efac
          : enemy.enemyType === 'shooter'
            ? 0xfde047
            : 0x94a3b8
      );
      this.particles.explode(16, enemy.x, enemy.y);
      this.shakeCamera(90, 0.005);
      enemy.destroy();
      this.shardsEarned += 2;

      // In the boss room, clearing summoned minions must never end the run.
      if (this.enemies.countActive(true) === 0 && !this.boss) {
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
    this.exitDoor.setDepth(2);

    // Gilded rose glow matching the portal's look
    const doorGlow = this.add
      .image(this.exitDoor.x, this.exitDoor.y, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf9a8d4)
      .setAlpha(0.5)
      .setScale(1.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(1);
    this.tweens.add({
      targets: doorGlow,
      alpha: 0.25,
      scale: 1.85,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.statusText.setText('房间已清空！请前往上方的鎏金玫瑰传送门');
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

    this.shakeCamera(140, 0.01);
    this.particles.setParticleTint(0xf43f5e);
    this.particles.explode(12, this.player.x, this.player.y);

    if (this.player.stats.hp <= 0) {
      this.particles.setParticleTint(0x7dd3fc);
      this.particles.explode(26, this.player.x, this.player.y);
      this.player.playDeath();
      this.finishRun(false);
    }
  }

  private finishRun(victory: boolean): void {
    this.transitioning = true;
    this.indicatorGfx.clear();
    const save = loadSave();
    save.shards += this.shardsEarned;
    save.totalShardsEarned += this.shardsEarned;
    save.bestRoom = Math.max(save.bestRoom, this.roomConfig.roomIndex);
    save.currentRun = null;
    if (victory) {
      save.totalClears += 1;
    }
    writeSave(save);

    if (victory) {
      // Victory celebration: Sakiko hops happily in place, then results screen.
      this.victoryAnimating = true;
      this.doorUnlocked = true;
      this.statusText.setText('假面舞会圆满落幕！');
      for (const child of this.enemyBullets.getChildren()) {
        (child as EnemyProjectile).deactivate();
      }
      this.player.playVictory();
      audioSynth.playUpgradePick();
      this.spawnVictorySparkles();
      this.victoryTimer = this.time.addEvent({
        delay: 320,
        loop: true,
        callback: () => {
          if (this.player.active) {
            this.spawnVictorySparkles();
          }
        }
      });
      this.time.delayedCall(3200, () => {
        this.victoryTimer?.remove(false);
        this.victoryTimer = null;
        this.scene.start('GameOverScene', {
          victory,
          roomReached: this.roomConfig.roomIndex,
          totalRooms: this.roomConfig.totalRooms,
          shardsEarned: this.shardsEarned
        });
      });
    } else {
      this.time.delayedCall(700, () => {
        this.scene.start('GameOverScene', {
          victory,
          roomReached: this.roomConfig.roomIndex,
          totalRooms: this.roomConfig.totalRooms,
          shardsEarned: this.shardsEarned
        });
      });
    }
  }

  private drawStoryStage(layer: Phaser.GameObjects.Container, actIndex: number): void {
    const W = VIEW_WIDTH;
    const H = VIEW_HEIGHT;
    const g = this.add.graphics();
    const addGlow = (x: number, y: number, tint: number, scale: number, alpha: number) => {
      layer.add(
        this.add
          .image(x, y, TEXTURE_KEYS.DECOR_GLOW)
          .setTint(tint)
          .setAlpha(alpha)
          .setScale(scale)
          .setBlendMode(Phaser.BlendModes.ADD)
      );
    };

    switch (actIndex) {
      case 1: {
        // Ballroom: checker floor, chandelier dots
        g.fillStyle(0x1a0914, 1);
        g.fillRect(0, 0, W, H);
        for (let ty = 0; ty < 2; ty++) {
          for (let tx = 0; tx < 12; tx++) {
            g.fillStyle((tx + ty) % 2 === 0 ? 0x2a1020 : 0x200c18, 1);
            g.fillRect(tx * 80, 310 + ty * 64, 80, 64);
          }
        }
        g.lineStyle(2, 0xf0c36a, 0.28);
        g.lineBetween(0, 310, W, 310);
        g.fillStyle(0xf6d9a8, 0.85);
        for (const dx of [180, 320, 480, 640, 780]) {
          g.fillRect(dx, 76, 4, 12);
          g.fillRect(dx - 5, 90, 14, 6);
        }
        addGlow(480, 150, 0xf6d9a8, 4.4, 0.28);
        break;
      }
      case 2: {
        // Seaside island: crescent moon, waves
        g.fillStyle(0x0a1c2b, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x0e3446, 1);
        g.fillRect(0, 310, W, 130);
        g.fillStyle(0xfef3c7, 0.95);
        g.fillCircle(810, 112, 30);
        g.fillStyle(0x0a1c2b, 1);
        g.fillCircle(796, 102, 27);
        addGlow(810, 112, 0xfef3c7, 2.4, 0.28);
        addGlow(480, 330, 0x67e8f9, 4.4, 0.18);
        g.lineStyle(2, 0x3b8ea5, 0.65);
        for (let row = 0; row < 4; row++) {
          const yy = 328 + row * 26;
          for (let x = 26; x < W - 60; x += 72) {
            g.beginPath();
            g.moveTo(x, yy);
            g.lineTo(x + 16, yy - 5);
            g.lineTo(x + 32, yy);
            g.lineTo(x + 48, yy - 5);
            g.strokePath();
          }
        }
        g.fillStyle(0xffffff, 0.65);
        for (const [sx, sy] of [
          [120, 90],
          [260, 140],
          [500, 110],
          [650, 180],
          [880, 200]
        ]) {
          g.fillRect(sx, sy, 3, 3);
        }
        break;
      }
      case 3: {
        // Theatre: red curtains, gold valance, stage floor
        g.fillStyle(0x1a0a12, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x3a211a, 1);
        g.fillRect(0, 320, W, 120);
        g.lineStyle(1, 0x220f0c, 0.85);
        for (let x = 0; x <= W; x += 60) {
          g.lineBetween(x, 320, x, 440);
        }
        g.fillStyle(0x5c1428, 1);
        g.fillRect(0, 0, 140, H);
        g.fillRect(W - 140, 0, 140, H);
        g.fillStyle(0x7a1f3d, 0.75);
        for (let i = 0; i < 4; i++) {
          g.fillRect(14 + i * 32, 0, 10, H);
          g.fillRect(W - 140 + 14 + i * 32, 0, 10, H);
        }
        g.fillStyle(0xc9a45c, 1);
        g.fillRect(0, 0, W, 24);
        g.fillStyle(0x8a2c4e, 1);
        for (let x = 0; x < W; x += 48) {
          g.fillTriangle(x, 24, x + 48, 24, x + 24, 44);
        }
        addGlow(480, 200, 0xfde68a, 4.8, 0.28);
        break;
      }
      case 4: {
        // Neon studio: glowing grid + screens
        g.fillStyle(0x0a0818, 1);
        g.fillRect(0, 0, W, H);
        g.lineStyle(1, 0xff4fa3, 0.3);
        for (let x = 0; x <= W; x += 80) {
          g.lineBetween(x, 64, x, 430);
        }
        for (let y = 100; y <= 430; y += 80) {
          g.lineBetween(0, y, W, y);
        }
        g.lineStyle(3, 0xff4fa3, 0.75);
        g.strokeRect(60, 96, 180, 88);
        g.lineStyle(3, 0x38bdf8, 0.75);
        g.strokeRect(720, 112, 180, 78);
        g.fillStyle(0x120d22, 1);
        g.fillRect(0, 350, W, 88);
        g.lineStyle(1, 0x38bdf8, 0.5);
        g.lineBetween(0, 350, W, 350);
        addGlow(150, 140, 0xff4fa3, 2.2, 0.34);
        addGlow(810, 150, 0x38bdf8, 2.2, 0.3);
        addGlow(480, 260, 0xff4fa3, 3.4, 0.22);
        break;
      }
      case 5: {
        // Night street: skyline, lit windows, street lamps
        g.fillStyle(0x0a0f22, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0xfef3c7, 0.9);
        g.fillCircle(140, 100, 26);
        addGlow(140, 100, 0xfef3c7, 2.1, 0.24);
        const blocks: Array<[number, number, number, number, number]> = [
          [40, 150, 120, 210, 0x151a2e],
          [180, 200, 90, 160, 0x11152a],
          [300, 130, 140, 230, 0x161b30],
          [700, 180, 100, 180, 0x121628],
          [820, 140, 110, 220, 0x151a2e]
        ];
        for (const [bx, by, bw, bh, col] of blocks) {
          g.fillStyle(col, 1);
          g.fillRect(bx, by, bw, bh);
          for (let wy = by + 16; wy < by + bh - 30; wy += 34) {
            for (let wx = bx + 14; wx < bx + bw - 20; wx += 34) {
              const lit = (wx + wy) % 3 !== 0;
              g.fillStyle(lit ? 0xfbbf24 : 0x1c2a44, lit ? 0.75 : 0.9);
              g.fillRect(wx, wy, 12, 16);
            }
          }
        }
        g.fillStyle(0x141a30, 1);
        g.fillRect(0, 350, W, 88);
        g.fillStyle(0xfbbf24, 0.35);
        for (let x = 40; x < W; x += 90) {
          g.fillRect(x, 392, 44, 4);
        }
        g.fillStyle(0x252f4a, 1);
        g.fillRect(430, 126, 4, 224);
        g.fillRect(526, 126, 4, 224);
        g.fillStyle(0xfbbf24, 1);
        g.fillRect(420, 120, 24, 10);
        g.fillRect(516, 120, 24, 10);
        addGlow(432, 128, 0xfbbf24, 1.8, 0.38);
        addGlow(528, 128, 0xfbbf24, 1.8, 0.38);
        break;
      }
      default: {
        // Crimson finale: gothic arch + crimson checker floor
        g.fillStyle(0x140810, 1);
        g.fillRect(0, 0, W, H);
        g.lineStyle(4, 0x8a6a39, 0.55);
        g.beginPath();
        g.moveTo(260, 430);
        g.lineTo(260, 220);
        g.lineTo(480, 90);
        g.lineTo(700, 220);
        g.lineTo(700, 430);
        g.strokePath();
        g.lineStyle(2, 0xc9a45c, 0.4);
        g.beginPath();
        g.moveTo(300, 430);
        g.lineTo(300, 240);
        g.lineTo(480, 130);
        g.lineTo(660, 240);
        g.lineTo(660, 430);
        g.strokePath();
        for (let tx = 0; tx < 12; tx++) {
          g.fillStyle(tx % 2 === 0 ? 0x2b0c19 : 0x1d0a14, 1);
          g.fillRect(tx * 80, 330, 80, 54);
          g.fillStyle(tx % 2 === 0 ? 0x1d0a14 : 0x2b0c19, 1);
          g.fillRect(tx * 80, 384, 80, 54);
        }
        g.lineStyle(2, 0xf0c36a, 0.3);
        g.lineBetween(0, 330, W, 330);
        addGlow(480, 190, 0xf43f5e, 4.8, 0.3);
        break;
      }
    }
    // Place the backdrop behind the glow layers (index 0 is the click-catcher)
    layer.addAt(g, 1);
  }

  private showActStory(): void {
    const act = STORY_ACTS[this.roomConfig.roomIndex - 1];
    if (!act) return;
    this.storyActive = true;
    this.storyTimers = [];
    this.storySkipKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    const W = VIEW_WIDTH;
    const H = VIEW_HEIGHT;
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    const layer = this.add.container(0, 0).setScrollFactor(0).setDepth(300);
    this.storyLayer = layer;

    // Invisible click-catcher so clicking anywhere skips
    const catcher = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.001).setInteractive();
    catcher.on('pointerdown', () => this.finishStory());
    layer.add(catcher);

    // Themed scene backdrop
    this.drawStoryStage(layer, this.roomConfig.roomIndex);

    // Cast sprites standing on the scene
    const cast = STORY_CASTS[this.roomConfig.roomIndex - 1] ?? [];
    const spriteByName = new Map<string, Phaser.GameObjects.Image>();
    const baseline = 408;
    for (const c of cast) {
      const tex = STORY_CHAR_TEX[c.name];
      if (!tex) continue;
      const img = this.add.image(c.x, baseline, tex).setScale(c.scale);
      img.y = baseline - img.displayHeight / 2 + 4;
      if (c.flip) img.setFlipX(true);
      if (c.tint !== undefined) img.setTint(c.tint);
      if (c.alpha !== undefined) img.setAlpha(c.alpha);

      const shadow = this.add.ellipse(
        c.x,
        baseline + 4,
        img.displayWidth * 0.72,
        14,
        0x000000,
        0.35
      );
      layer.add(shadow);
      layer.add(img);
      spriteByName.set(c.name, img);
    }

    // Top title band
    const topBand = this.add.rectangle(W / 2, 34, W, 68, 0x09040a, 0.82);
    const topLine = this.add.rectangle(W / 2, 68, W, 2, 0xf0c36a, 0.4);
    layer.add([topBand, topLine]);

    const title = this.add
      .text(W / 2, 10, act.title, {
        fontSize: '24px',
        fontFamily: font,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 4
      })
      .setOrigin(0.5, 0);
    const sub = this.add
      .text(W / 2, 44, act.subtitle, {
        fontSize: '10px',
        fontFamily: font,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5, 0);
    layer.add([title, sub]);

    // Dialogue box
    const boxX = 70;
    const boxY = 438;
    const boxW = 820;
    const boxH = 152;
    const box = this.add.graphics();
    box.fillStyle(0x140810, 0.95);
    box.fillRoundedRect(boxX, boxY, boxW, boxH, 12);
    box.lineStyle(2, 0xf0c36a, 0.92);
    box.strokeRoundedRect(boxX, boxY, boxW, boxH, 12);
    box.lineStyle(1, 0x8a2c4e, 0.95);
    box.strokeRoundedRect(boxX + 5, boxY + 5, boxW - 10, boxH - 10, 9);
    // Speaker nameplate
    box.fillStyle(0x2a0f1e, 1);
    box.fillRoundedRect(boxX + 20, boxY - 16, 168, 32, 8);
    box.lineStyle(1.5, 0xf0c36a, 0.95);
    box.strokeRoundedRect(boxX + 20, boxY - 16, 168, 32, 8);
    layer.add(box);

    const speakerText = this.add
      .text(boxX + 104, boxY, '旁白', {
        fontSize: '15px',
        fontFamily: font,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    const dialogueText = this.add
      .text(boxX + 34, boxY + 32, '', {
        fontSize: '17px',
        fontFamily: font,
        color: '#fdf3dc',
        lineSpacing: 8,
        wordWrap: { width: boxW - 68 }
      })
      .setOrigin(0, 0);
    layer.add([speakerText, dialogueText]);

    const hint = this.add
      .text(W - 70, boxY + boxH + 14, '点击画面 或按 Enter 跳过', {
        fontSize: '11px',
        fontFamily: font,
        color: '#9a7a8c'
      })
      .setOrigin(1, 0.5);
    layer.add(hint);

    const startLine = (index: number) => {
      if (!this.storyActive) return;
      const line = act.lines[index];
      if (!line) {
        this.finishStory();
        return;
      }
      const speaker = line.speaker ?? '旁白';
      speakerText.setText(speaker);
      speakerText.setColor(line.speaker ? '#f0c36a' : '#f9a8d4');

      const content = line.speaker ? `「${line.text}」` : line.text;
      dialogueText.setText('');
      let shown = 0;
      const typeTimer = this.time.addEvent({
        delay: 26,
        repeat: Math.max(0, content.length - 1),
        callback: () => {
          shown += 1;
          dialogueText.setText(content.substring(0, shown));
        }
      });
      this.storyTimers.push(typeTimer);

      // Speaking sprite bounces while talking
      if (line.speaker) {
        const speakerImg = spriteByName.get(line.speaker);
        if (speakerImg) {
          const restY = speakerImg.y;
          this.tweens.add({
            targets: speakerImg,
            y: restY - 14,
            duration: 170,
            yoyo: true,
            repeat: 2,
            ease: 'Quad.easeOut'
          });
        }
      }

      const lineMs = Math.max(1600, content.length * 42 + 1000);
      const advance = this.time.delayedCall(lineMs, () => {
        if (index + 1 < act.lines.length) startLine(index + 1);
        else this.finishStory();
      });
      this.storyTimers.push(advance);
    };

    const intro = this.time.delayedCall(360, () => startLine(0));
    this.storyTimers.push(intro);
  }

  private finishStory(): void {
    if (!this.storyActive) return;
    this.storyActive = false;
    for (const t of this.storyTimers) {
      t.remove(false);
    }
    this.storyTimers = [];
    const layer = this.storyLayer;
    this.storyLayer = null;
    if (layer) {
      this.tweens.add({
        targets: layer,
        alpha: 0,
        duration: 280,
        ease: 'Quad.easeOut',
        onComplete: () => layer.destroy(true)
      });
    }
  }

  private shakeCamera(duration: number, intensity: number): void {
    if (this.screenShakeEnabled) {
      this.cameras.main.shake(duration, intensity);
    }
  }

  private spawnVictorySparkles(): void {
    const colors = [0xfde68a, 0xf9a8d4, 0x67e8f9, 0xfdf3dc];
    this.particles.setParticleTint(Phaser.Utils.Array.GetRandom(colors));
    this.particles.explode(10, this.player.x + Phaser.Math.Between(-24, 24), this.player.y - 12);
    spawnPulseRing(
      this,
      this.player.x,
      this.player.y,
      0xfde68a,
      14,
      52,
      420,
      45
    );
  }

  /** Draws edge arrows pointing to off-screen enemies and the unlocked exit portal. */
  private updateIndicators(time: number): void {
    const g = this.indicatorGfx;
    g.clear();
    const view = this.cameras.main.worldView;
    const margin = 28;
    const cx = VIEW_WIDTH / 2;
    const cy = VIEW_HEIGHT / 2;
    const pulse = 0.75 + 0.25 * Math.sin(time / 170);

    const drawArrow = (worldX: number, worldY: number, color: number, size: number) => {
      if (worldX > view.x + margin && worldX < view.right - margin && worldY > view.y + margin && worldY < view.bottom - margin) {
        return;
      }
      const sx = worldX - view.x;
      const sy = worldY - view.y;
      const dx = sx - cx;
      const dy = sy - cy;
      if (dx === 0 && dy === 0) return;
      const ang = Math.atan2(dy, dx);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const halfW = cx - 40;
      const halfH = cy - 40;
      const tX = Math.abs(cos) > 0.0001 ? halfW / Math.abs(cos) : Number.MAX_VALUE;
      const tY = Math.abs(sin) > 0.0001 ? halfH / Math.abs(sin) : Number.MAX_VALUE;
      const dist = Math.min(tX, tY);
      const px = cx + cos * dist;
      const py = cy + sin * dist;

      const arrow = (s: number, c: number, alpha: number) => {
        const perpX = -sin;
        const perpY = cos;
        const tipX = px + cos * s * 0.95;
        const tipY = py + sin * s * 0.95;
        const baseX = px - cos * s * 0.55;
        const baseY = py - sin * s * 0.55;
        g.fillStyle(c, alpha);
        g.fillTriangle(
          tipX,
          tipY,
          baseX + perpX * s * 0.72,
          baseY + perpY * s * 0.72,
          baseX - perpX * s * 0.72,
          baseY - perpY * s * 0.72
        );
      };
      arrow(size + 3, 0x1a0712, 0.85 * pulse);
      arrow(size, color, pulse);
    };

    for (const child of this.enemies.getChildren()) {
      const enemy = child as Enemy;
      if (!enemy.active) continue;
      drawArrow(enemy.x, enemy.y, 0xfda4af, 11);
    }
    if (this.boss && this.boss.active) {
      drawArrow(this.boss.x, this.boss.y, 0xf43f5e, 15);
    }
    if (this.doorUnlocked && this.roomConfig.roomIndex < this.roomConfig.totalRooms) {
      drawArrow(this.exitDoor.x, this.exitDoor.y, 0xf0c36a, 13);
    }
  }

  private buildRoomWalls(): void {
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;
    const wallKey = this.roomConfig.wallKey;
    const cols = roomW / TILE_SIZE;
    const rows = roomH / TILE_SIZE;

    for (let c = 0; c < cols; c++) {
      this.walls.create(c * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE / 2, wallKey);
      this.walls.create(c * TILE_SIZE + TILE_SIZE / 2, roomH - TILE_SIZE / 2, wallKey);
    }

    for (let r = 1; r < rows - 1; r++) {
      this.walls.create(TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2, wallKey);
      this.walls.create(roomW - TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2, wallKey);
    }
  }

  private buildRoomObstacles(obstacles: ObstacleDef[]): void {
    for (const ob of obstacles) {
      const sprite = this.walls.create(ob.x, ob.y, ob.key) as Phaser.Physics.Arcade.Sprite;
      if (ob.scale && ob.scale !== 1) {
        sprite.setScale(ob.scale);
        sprite.refreshBody();
      }
    }
  }

  private createHud(): void {
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    this.hpSignature = '';
    this.indicatorGfx = this.add.graphics().setScrollFactor(0).setDepth(95);

    // --- Main status card (top-left) ---
    const panel = this.add.graphics().setScrollFactor(0).setDepth(100);
    panel.fillStyle(0x160812, 0.88);
    panel.fillRoundedRect(12, 10, 272, 104, 12);
    panel.lineStyle(2, 0xf0c36a, 0.9);
    panel.strokeRoundedRect(12, 10, 272, 104, 12);
    panel.lineStyle(1, 0x8a2c4e, 0.95);
    panel.strokeRoundedRect(16, 14, 264, 96, 9);
    panel.lineStyle(1, 0xf0c36a, 0.25);
    panel.lineBetween(24, 45, 272, 45);
    // small corner ornaments
    panel.fillStyle(0xf0c36a, 0.9);
    panel.fillPoints(
      [
        { x: 20, y: 18 },
        { x: 23, y: 21 },
        { x: 20, y: 24 },
        { x: 17, y: 21 }
      ],
      true
    );
    panel.fillPoints(
      [
        { x: 276, y: 104 },
        { x: 279, y: 107 },
        { x: 276, y: 110 },
        { x: 273, y: 107 }
      ],
      true
    );

    this.add
      .text(26, 18, '祥子', {
        fontSize: '18px',
        fontFamily: font,
        color: '#f0c36a',
        fontStyle: 'bold'
      })
      .setShadow(0, 1, '#000000', 2, false, true)
      .setScrollFactor(0)
      .setDepth(101);

    this.roomText = this.add
      .text(272, 23, `房间 ${this.roomConfig.roomIndex} / ${this.roomConfig.totalRooms}`, {
        fontSize: '13px',
        fontFamily: font,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(101);

    // HP row: label + numeric + gem hearts
    this.hpText = this.add
      .text(26, 61, '', {
        fontSize: '12px',
        fontFamily: font,
        color: '#f5d7c2',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.hpHearts = this.add.graphics().setScrollFactor(0).setDepth(101);

    // Stamina / dash row
    this.add
      .text(26, 90, '精力', {
        fontSize: '12px',
        fontFamily: font,
        color: '#f0c36a',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    const barGfx = this.add.graphics().setScrollFactor(0).setDepth(100);
    barGfx.fillStyle(0x2a1020, 1);
    barGfx.fillRoundedRect(62, 85, 156, 10, 5);
    barGfx.lineStyle(1, 0xb08a4a, 0.85);
    barGfx.strokeRoundedRect(62, 85, 156, 10, 5);

    this.dashBarFill = this.add
      .rectangle(65, 90, 150, 6, 0xf0c36a)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    this.dashReadyText = this.add
      .text(272, 90, '', {
        fontSize: '11px',
        fontFamily: font,
        fontStyle: 'bold',
        color: '#f0c36a'
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0)
      .setDepth(101);

    // --- Enemy count chip (top-right) ---
    const chip = this.add.graphics().setScrollFactor(0).setDepth(100);
    chip.fillStyle(0x160812, 0.88);
    chip.fillRoundedRect(VIEW_WIDTH - 132, 12, 120, 32, 9);
    chip.lineStyle(1.5, 0xf0c36a, 0.85);
    chip.strokeRoundedRect(VIEW_WIDTH - 132, 12, 120, 32, 9);

    this.enemyCountText = this.add
      .text(VIEW_WIDTH - 72, 28, '', {
        fontSize: '14px',
        fontFamily: font,
        color: '#fda4af',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(101);

    // --- Chapter title pinned to the very top center ---
    this.add
      .text(VIEW_WIDTH / 2, 1, `${this.roomConfig.chapterTitle}  ·  ${this.roomConfig.chapterSubtitle}`, {
        fontSize: '13px',
        fontFamily: font,
        color: '#fde68a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(102);

    // --- Center notification ---
    this.statusText = this.add
      .text(VIEW_WIDTH / 2, 114, '', {
        fontSize: '18px',
        fontFamily: font,
        color: '#fde68a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 4
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100);

    // --- Controls hint (bottom center) ---
    this.add
      .text(VIEW_WIDTH / 2, VIEW_HEIGHT - 12, 'WASD 移动  ·  鼠标 瞄准/投掷  ·  空格 冲刺', {
        fontSize: '12px',
        fontFamily: font,
        color: '#b891a6'
      })
      .setOrigin(0.5, 1)
      .setShadow(0, 1, '#000000', 2, false, true)
      .setScrollFactor(0)
      .setDepth(100);

    if (this.boss) {
      // Epic gothic boss HP banner
      const frame = this.add.graphics().setScrollFactor(0).setDepth(100);

      // Flared side wings
      frame.fillStyle(0xf0c36a, 0.95);
      frame.fillTriangle(276, 72, 254, 60, 262, 72);
      frame.fillTriangle(276, 72, 254, 84, 262, 72);
      frame.fillTriangle(684, 72, 706, 60, 698, 72);
      frame.fillTriangle(684, 72, 706, 84, 698, 72);

      // Dark backing plate + double gold/crimson border
      frame.fillStyle(0x14060e, 0.94);
      frame.fillRoundedRect(276, 52, 408, 40, 8);
      frame.lineStyle(2, 0xf0c36a, 0.95);
      frame.strokeRoundedRect(276, 52, 408, 40, 8);
      frame.lineStyle(1, 0x8a2c4e, 0.95);
      frame.strokeRoundedRect(281, 57, 398, 30, 5);

      // Bar groove
      frame.fillStyle(0x240b16, 1);
      frame.fillRoundedRect(300, 64, 360, 16, 4);
      frame.lineStyle(1, 0x5a1c33, 1);
      frame.strokeRoundedRect(300, 64, 360, 16, 4);

      // Crown diamond crest above the bar
      frame.fillStyle(0xf0c36a, 0.95);
      frame.fillPoints(
        [
          { x: 480, y: 44 },
          { x: 486, y: 51 },
          { x: 480, y: 58 },
          { x: 474, y: 51 }
        ],
        true
      );
      frame.fillStyle(0xe11d48, 1);
      frame.fillPoints(
        [
          { x: 480, y: 48 },
          { x: 483.5, y: 51 },
          { x: 480, y: 54 },
          { x: 476.5, y: 51 }
        ],
        true
      );

      // Side jewels flanking the groove
      frame.fillStyle(0xf0c36a, 0.95);
      frame.fillPoints(
        [
          { x: 291, y: 66 },
          { x: 297, y: 72 },
          { x: 291, y: 78 },
          { x: 285, y: 72 }
        ],
        true
      );
      frame.fillPoints(
        [
          { x: 669, y: 66 },
          { x: 675, y: 72 },
          { x: 669, y: 78 },
          { x: 663, y: 72 }
        ],
        true
      );

      this.add
        .text(VIEW_WIDTH / 2, 19, '若麦 · 猩红守望者', {
          fontSize: '18px',
          fontFamily: font,
          color: '#f9a8d4',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 4
        })
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(102);

      this.bossPhaseText = this.add
        .text(VIEW_WIDTH / 2, 96, '', {
          fontSize: '11px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 2
        })
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(102);

      this.bossFillGfx = this.add.graphics().setScrollFactor(0).setDepth(101);
      this.bossGhostRatio = 1;
    } else {
      this.bossFillGfx = null;
      this.bossPhaseText = null;
    }
  }

  private handleBossPhaseTwo(): void {
    if (!this.boss) return;
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;

    this.boss.playPhaseTwoIntro();
    this.shakeCamera(340, 0.014);
    this.particles.setParticleTint(0xf472b6);
    this.particles.explode(34, this.boss.x, this.boss.y);
    audioSynth.playDoorUnlock();

    this.statusText.setText('第二阶段 · 初华降临中（若麦无敌）！');
    this.time.delayedCall(2600, () => {
      if (this.statusText.active && this.statusText.text.includes('第二阶段')) {
        this.statusText.setText('');
      }
    });

    // Summon Uika (kowtow barrage minion) beside the boss.
    const minion = new Enemy(
      this,
      Phaser.Math.Clamp(this.boss.x - 160, 100, roomW - 100),
      Phaser.Math.Clamp(this.boss.y + 80, 100, roomH - 100),
      'shooter',
      this.enemyBullets
    );
    minion.configureBossMinion(400);
    this.enemies.add(minion);
    this.bossMinions.push(minion);
    this.particles.setParticleTint(0xfde047);
    this.particles.explode(20, minion.x, minion.y);
  }

  private drawHeart(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    s: number,
    color: number
  ): void {
    g.fillStyle(color, 1);
    g.fillCircle(cx - s * 0.5, cy - s * 0.25, s * 0.58);
    g.fillCircle(cx + s * 0.5, cy - s * 0.25, s * 0.58);
    g.fillTriangle(
      cx - s * 1.06,
      cy + s * 0.02,
      cx + s * 1.06,
      cy + s * 0.02,
      cx,
      cy + s * 1.1
    );
    g.fillStyle(0xffffff, 0.35);
    g.fillCircle(cx - s * 0.5, cy - s * 0.4, s * 0.2);
  }

  private redrawHp(): void {
    const g = this.hpHearts;
    g.clear();
    const { hp, maxHp } = this.player.stats;
    const startX = 108;
    const cy = 61;
    const usable = 272 - startX - 4;
    const step = Math.min(13, usable / Math.max(1, maxHp));
    const s = Math.min(5.2, step / 2.4);
    for (let i = 0; i < maxHp; i++) {
      const cx = startX + 6 + i * step;
      const filled = i < hp;
      this.drawHeart(g, cx, cy, s, filled ? 0xf43f5e : 0x3c1a2c);
    }
  }

  private updateHud(time: number): void {
    const { hp, maxHp } = this.player.stats;
    this.hpText.setText(`生命 ${hp}/${maxHp}`);
    const signature = `${hp}/${maxHp}`;
    if (signature !== this.hpSignature) {
      this.hpSignature = signature;
      this.redrawHp();
    }

    this.roomText.setText(`房间 ${this.roomConfig.roomIndex} / ${this.roomConfig.totalRooms}`);
    const activeCount = this.enemies.countActive(true) + (this.boss && this.boss.active ? 1 : 0);
    this.enemyCountText.setText(`敌人 ${activeCount}`);

    const progress = this.player.getDashCooldownProgress(time);
    const ready = progress >= 1;
    this.dashBarFill.width = 150 * progress;
    this.dashBarFill.fillColor = ready ? 0xf0c36a : 0x9d3b5c;
    this.dashBarFill.setAlpha(ready ? 0.8 + 0.2 * Math.sin(time / 180) : 0.85);
    this.dashReadyText.setText(ready ? '就绪' : `${Math.round(progress * 100)}%`);
    this.dashReadyText.setColor(ready ? '#f0c36a' : '#9a7a8c');

    if (this.bossFillGfx) {
      const g = this.bossFillGfx;
      g.clear();
      if (this.boss) {
        const boss = this.boss;
        const ratio = Phaser.Math.Clamp(boss.hp / boss.maxHp, 0, 1);
        this.bossGhostRatio += (ratio - this.bossGhostRatio) * 0.045;
        if (Math.abs(ratio - this.bossGhostRatio) < 0.002) {
          this.bossGhostRatio = ratio;
        }
        const bx = 302;
        const by = 66;
        const bw = 356;
        const bh = 12;
        const ghostW = bw * this.bossGhostRatio;
        if (ghostW > 0) {
          g.fillStyle(0xfde68a, 0.55);
          g.fillRect(bx, by, ghostW, bh);
        }
        const w = bw * ratio;
        const p2 = boss.isPhaseTwo();
        if (w > 0) {
          g.fillStyle(p2 ? 0xf43f5e : 0xd91c4a, 1);
          g.fillRect(bx, by, w, bh);
          g.fillStyle(0xff9aad, 0.55);
          g.fillRect(bx, by, w, 3);
          g.fillStyle(0x6e0d24, 0.55);
          g.fillRect(bx, by + 9, w, 3);
          if (p2) {
            g.fillStyle(0xffd6e0, 0.1 + 0.08 * Math.sin(time / 150));
            g.fillRect(bx, by, w, bh);
          }
          if (ratio < 0.25) {
            g.fillStyle(0xffffff, 0.08 + 0.1 * Math.sin(time / 80));
            g.fillRect(bx, by, w, bh);
          }
          g.fillStyle(0xfff1f5, 0.95);
          g.fillRect(bx + Math.max(0, w - 2), by, 2, bh);
        }
        // Segment notches
        g.fillStyle(0x240b16, 0.55);
        for (let i = 1; i < 10; i++) {
          if (i === 5) continue;
          g.fillRect(Math.round(bx + (bw * i) / 10), by, 1, bh);
        }
        // Halfway phase-two threshold marker
        g.lineStyle(2, p2 ? 0xffd6e0 : 0xfde68a, 0.9);
        g.lineBetween(480, by - 2, 480, by + bh + 2);

        if (this.bossPhaseText) {
          if (p2) {
            this.bossPhaseText.setText('第二阶段  ·  猩红觉醒');
            this.bossPhaseText.setColor('#fb7185');
          } else {
            this.bossPhaseText.setText('第一阶段  ·  假面舞会');
            this.bossPhaseText.setColor('#f0c36a');
          }
        }
      } else if (this.bossPhaseText) {
        this.bossPhaseText.setText('');
      }
    }
  }
}
