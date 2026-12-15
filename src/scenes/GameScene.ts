import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Enemy, EnemyProjectile } from '../entities/Enemy';
import { Boss, BossConfig } from '../entities/Boss';
import { TEXTURE_KEYS } from '../systems/textureFactory';
import { audioSynth } from '../systems/audio';
import { generateRoom, ObstacleDef, RoomConfig } from '../systems/dungeonGenerator';
import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';
import { UpgradeOption } from '../systems/upgradeSystem';
import { loadSave, loadSettings, writeSave } from '../systems/saveSystem';
import { composePlayerTextures } from '../systems/customization';
import { spawnPulseRing } from '../systems/animations';
import { STORY_ACTS, StoryScene, StoryLine } from '../data/story';
import { BOSS_INTROS } from '../data/bossDialogues';

const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 640;
const TILE_SIZE = 32;
const MUTSUMI_SPLIT_DELAY_MS = 5000;

const BOSS_SPEAKER_TEX: Record<string, string> = {
  '若麦': TEXTURE_KEYS.BOSS,
  '睦': TEXTURE_KEYS.ENEMY_CHASER,
  Mortis: TEXTURE_KEYS.ENEMY_CHASER,
  '海铃': TEXTURE_KEYS.ENEMY_DASHER,
  '初华': TEXTURE_KEYS.ENEMY_SHOOTER
};

const NPC_CHAR_TEX: Record<string, string> = {
  '祥子': TEXTURE_KEYS.PLAYER,
  '初华': TEXTURE_KEYS.ENEMY_SHOOTER,
  '睦': TEXTURE_KEYS.ENEMY_CHASER,
  '海铃': TEXTURE_KEYS.ENEMY_DASHER,
  '若麦': TEXTURE_KEYS.BOSS,
  '灯': TEXTURE_KEYS.NPC_TOMORI,
  '爱音': TEXTURE_KEYS.NPC_ANON,
  '立希': TEXTURE_KEYS.NPC_TAKI,
  '爽世': TEXTURE_KEYS.NPC_SOYO,
  '乐奈': TEXTURE_KEYS.NPC_RANA
};

const NPC_CHAR_TEX_MASKED: Record<string, string> = {
  '祥子': TEXTURE_KEYS.PLAYER_MASKED,
  '初华': TEXTURE_KEYS.ENEMY_SHOOTER_MASKED,
  '睦': TEXTURE_KEYS.ENEMY_CHASER_MASKED,
  '海铃': TEXTURE_KEYS.ENEMY_DASHER_MASKED,
  '若麦': TEXTURE_KEYS.BOSS_MASKED
};

const STORY_CHAR_TEX_MASKED: Record<string, string> = {
  '祥子': TEXTURE_KEYS.PLAYER_MASKED,
  '初华': TEXTURE_KEYS.ENEMY_SHOOTER_MASKED,
  '睦': TEXTURE_KEYS.ENEMY_CHASER_MASKED,
  '海铃': TEXTURE_KEYS.ENEMY_DASHER_MASKED,
  '若麦': TEXTURE_KEYS.BOSS_MASKED
};

const STORY_CHAR_TEX: Record<string, string> = {
  '祥子': TEXTURE_KEYS.PLAYER,
  '初华': TEXTURE_KEYS.ENEMY_SHOOTER,
  '睦': TEXTURE_KEYS.ENEMY_CHASER,
  '若麦': TEXTURE_KEYS.BOSS,
  '海铃': TEXTURE_KEYS.ENEMY_DASHER,
  Mortis: TEXTURE_KEYS.ENEMY_CHASER
};

export interface GameSceneData {
  roomIndex?: number;
  playerStats?: PlayerStats;
  shardsEarned?: number;
  skipStory?: boolean;
}

interface BossHudEntry {
  boss: Boss;
  fill: Phaser.GameObjects.Graphics;
  ghost: number;
  nameText: Phaser.GameObjects.Text | null;
  phaseText: Phaser.GameObjects.Text | null;
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private bullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private bosses: Boss[] = [];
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
  private bossHudEntries: BossHudEntry[] = [];
  private bossHudDestroy: Phaser.GameObjects.GameObject[] = [];
  private bossMulti = false;
  private devOpen = false;
  private devGodMode = false;
  private devObjects: Phaser.GameObjects.GameObject[] = [];
  private devValueTexts: Array<{ text: Phaser.GameObjects.Text; get: () => number }> = [];
  private devKey!: Phaser.Input.Keyboard.Key;
  private escKey!: Phaser.Input.Keyboard.Key;
  private pauseOpen = false;
  private pauseObjects: Phaser.GameObjects.GameObject[] = [];
  private talkKey!: Phaser.Input.Keyboard.Key;
  private npcDef: RoomConfig['npc'] | null = null;
  private npcSprite: Phaser.GameObjects.Image | null = null;
  private npcPrompt: Phaser.GameObjects.Text | null = null;
  private npcMarker: Phaser.GameObjects.Image | null = null;
  private npcTalked = false;
  private npcDialogueOpen = false;
  private npcDialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private npcDialogueLines: StoryLine[] = [];
  private npcDialogueIndex = 0;
  private npcNameText: Phaser.GameObjects.Text | null = null;
  private npcBodyText: Phaser.GameObjects.Text | null = null;
  private npcPageText: Phaser.GameObjects.Text | null = null;
  private npcSakikoImg: Phaser.GameObjects.Image | null = null;
  private npcNpcImg: Phaser.GameObjects.Image | null = null;
  private npcGlowLeft: Phaser.GameObjects.Image | null = null;
  private npcGlowRight: Phaser.GameObjects.Image | null = null;
  private pendingBossDefs: BossConfig[] = [];
  private bossFightStarted = false;
  private dialogueMode: 'npc' | 'bossIntro' = 'npc';
  private bossEntranceActive = false;
  private screenShakeEnabled = true;
  private storyActive = false;
  private storyLayer: Phaser.GameObjects.Container | null = null;
  private storyTimers: Phaser.Time.TimerEvent[] = [];
  private storySkipKey!: Phaser.Input.Keyboard.Key;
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
    this.roomConfig = generateRoom(roomIndex);
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;

    this.physics.world.setBounds(0, 0, roomW, roomH);

    // Tiled floor (with per-act mood tint)
    const floorSprite = this.add.tileSprite(roomW / 2, roomH / 2, roomW, roomH, this.roomConfig.floorKey);
    if (this.roomConfig.floorTint !== undefined) {
      floorSprite.setTint(this.roomConfig.floorTint);
    }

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

    // Per-act weather / atmosphere layer
    const weather = this.roomConfig.weather;
    if (weather === 'rain') {
      this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
        x: { min: -80, max: roomW + 80 },
        y: { min: -60, max: 60 },
        speedX: { min: -190, max: -130 },
        speedY: { min: 420, max: 540 },
        scale: { start: 0.42, end: 0.22 },
        alpha: { start: 0.55, end: 0.2 },
        lifespan: 2400,
        frequency: 26,
        quantity: 2,
        tint: 0x9fc4ff,
        blendMode: 'ADD'
      });
    } else if (weather === 'embers') {
      this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
        x: { min: 32, max: roomW - 32 },
        y: { min: 64, max: roomH - 32 },
        speedX: { min: -24, max: 24 },
        speedY: { min: -110, max: -40 },
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.6, end: 0 },
        rotate: { min: 0, max: 360 },
        lifespan: { min: 1800, max: 3000 },
        frequency: 120,
        tint: 0xff6b81,
        blendMode: 'ADD'
      });
    } else if (weather === 'petals') {
      this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
        x: { min: -60, max: roomW + 60 },
        y: { min: -40, max: 40 },
        speedX: { min: -40, max: 40 },
        speedY: { min: 45, max: 100 },
        scale: { start: 0.55, end: 0.2 },
        alpha: { start: 0.6, end: 0.15 },
        rotate: { min: 0, max: 360 },
        lifespan: 4200,
        frequency: 150,
        tint: 0xf9a8d4,
        blendMode: 'ADD'
      });
    }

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
    const maskedPeriod = this.roomConfig.roomIndex <= 3;
    composePlayerTextures(this, loadSave().loadout);
    this.player = new Player(
      this,
      roomW / 2,
      roomH - 90,
      this.bullets,
      stats,
      maskedPeriod ? TEXTURE_KEYS.PLAYER_CUSTOM_MASKED : TEXTURE_KEYS.PLAYER_CUSTOM
    );

    // Bosses or regular enemies
    this.enemies = this.physics.add.group();
    this.bosses = [];
    this.bossMinions = [];
    this.bossHudEntries = [];
    this.bossHudDestroy = [];
    this.bossMulti = false;
    this.devOpen = false;
    this.devGodMode = false;
    this.devObjects = [];
    this.devValueTexts = [];
    this.pauseOpen = false;
    this.pauseObjects = [];
    this.npcDef = null;
    this.npcSprite = null;
    this.npcPrompt = null;
    this.npcMarker = null;
    this.npcTalked = false;
    this.npcDialogueOpen = false;
    this.npcDialogueObjects = [];
    this.npcDialogueLines = [];
    this.npcDialogueIndex = 0;
    this.npcNameText = null;
    this.npcBodyText = null;
    this.npcPageText = null;
    this.npcSakikoImg = null;
    this.npcNpcImg = null;
    this.npcGlowLeft = null;
    this.npcGlowRight = null;
    this.pendingBossDefs = [];
    this.bossFightStarted = false;
    this.dialogueMode = 'npc';
    this.bossEntranceActive = false;
    this.victoryAnimating = false;
    this.victoryTimer = null;
    this.storyActive = false;
    this.storyLayer = null;
    this.storyTimers = [];
    const bossDefs = this.roomConfig.bosses ?? [];
    if (bossDefs.length > 0) {
      if (this.roomConfig.npc) {
        // Boss rooms open with an NPC talk; the boss only appears after the dialogue.
        this.pendingBossDefs = bossDefs;
        this.bossFightStarted = false;
      } else {
        this.bossFightStarted = true;
        const positions = this.getBossPositions(bossDefs.length, roomW, roomH);
        bossDefs.forEach((def, i) => {
          this.spawnBoss(def, positions[i].x, positions[i].y);
        });
      }
    } else {
      for (const s of this.roomConfig.spawns) {
        const enemy = new Enemy(this, s.x, s.y, s.type, this.enemyBullets, maskedPeriod);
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
      const b = bulletObj as EnemyProjectile;
      const dmg = b.damage || 1;
      b.deactivate();
      this.handlePlayerDamaged(dmg);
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
    this.devKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.BACKTICK);
    this.escKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.talkKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    this.createHud();
    this.setupNpc();

    // Persist this run so "继续游戏" can resume from the current room.
    const save = loadSave();
    save.currentRun = {
      roomIndex: this.roomConfig.roomIndex,
      playerStats: { ...this.player.stats },
      shardsEarned: this.shardsEarned
    };
    writeSave(save);

    // Act story prologue before gameplay begins.
    if (data?.skipStory) {
      this.storyActive = false;
    } else {
      this.showActStory();
    }
  }

  public update(time: number): void {
    if (this.devOpen) {
      if (Phaser.Input.Keyboard.JustDown(this.devKey) || Phaser.Input.Keyboard.JustDown(this.escKey)) {
        this.closeDevPanel();
      }
      return;
    }
    if (this.pauseOpen) {
      if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
        this.closePauseMenu();
      }
      return;
    }
    if (this.npcDialogueOpen) {
      if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
        this.closeNpcDialogue(false);
        return;
      }
      if (Phaser.Input.Keyboard.JustDown(this.talkKey)) {
        this.advanceNpcDialogue();
      }
      return;
    }
    if (this.bossEntranceActive) return;
    if (Phaser.Input.Keyboard.JustDown(this.devKey)) {
      this.openDevPanel();
      return;
    }
    if (
      Phaser.Input.Keyboard.JustDown(this.escKey) &&
      !this.transitioning &&
      !this.storyActive
    ) {
      this.openPauseMenu();
      return;
    }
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

    for (const boss of this.bosses) {
      if (!boss.active) continue;
      boss.updateAI(time, this.player.x, this.player.y);
      if (!boss.phase2Triggered && boss.isPhaseTwo()) {
        boss.phase2Triggered = true;
        this.handleBossPhaseTwo(boss);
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

    this.updateNpcInteraction();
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
      const killColor =
        enemy.enemyType === 'chaser'
          ? 0x86efac
          : enemy.enemyType === 'shooter'
            ? 0xfde047
            : 0x94a3b8;
      this.particles.setParticleTint(killColor);
      this.particles.explode(18, enemy.x, enemy.y);
      spawnPulseRing(this, enemy.x, enemy.y, killColor, 10, 48, 280, 49);
      spawnPulseRing(this, enemy.x, enemy.y, 0xfdf3dc, 4, 22, 180, 49);
      this.shakeCamera(90, 0.005);
      enemy.destroy();
      this.shardsEarned += 2;

      // Clearing summoned minions only clears the room once all bosses are gone.
      if (this.enemies.countActive(true) === 0 && this.bosses.length === 0) {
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
    if (this.npcDef && this.npcMarker) {
      this.npcMarker.setAlpha(0.95);
    }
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
    // Orbiting sparkles rising from the portal
    this.add
      .particles(this.exitDoor.x, this.exitDoor.y, TEXTURE_KEYS.PARTICLE, {
        speed: { min: 22, max: 68 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.85, end: 0 },
        rotate: { min: 0, max: 360 },
        lifespan: { min: 650, max: 1100 },
        frequency: 110,
        tint: 0xfde68a,
        blendMode: 'ADD'
      })
      .setDepth(3);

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
    if (this.devGodMode) return;
    if (this.player.stats.hp <= 0) return;
    const damaged = this.player.takeDamage(amount);
    if (!damaged) return;

    this.shakeCamera(140, 0.01);
    this.cameras.main.flash(130, 244, 45, 94, false);
    this.particles.setParticleTint(0xf43f5e);
    this.particles.explode(14, this.player.x, this.player.y);
    spawnPulseRing(this, this.player.x, this.player.y, 0xf43f5e, 14, 56, 260, 49);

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

  private drawStoryStage(
    layer: Phaser.GameObjects.Container,
    sceneKey: StoryScene,
    actIndex: number
  ): void {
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

    switch (sceneKey) {
      case 'backstage': {
        g.fillStyle(0x241020, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x351530, 1);
        g.fillRect(0, 70, W, 260);
        g.lineStyle(2, 0xb08a4a, 0.35);
        for (let x = 40; x < W; x += 120) {
          g.lineBetween(x, 80, x, 320);
        }
        g.fillStyle(0x2a1422, 1);
        g.fillRect(0, 330, W, 110);
        g.lineStyle(1, 0x12070f, 0.8);
        for (let y = 330; y <= 440; y += 22) {
          g.lineBetween(0, y, W, y);
        }
        g.fillStyle(0x7a1f3d, 0.35);
        g.fillRect(360, 334, 240, 100);
        g.lineStyle(1, 0xf0c36a, 0.4);
        g.lineBetween(360, 334, 360, 434);
        g.lineBetween(600, 334, 600, 434);
        for (const mx of [96, 824]) {
          g.fillStyle(0x2f4a5e, 1);
          g.fillRect(mx - 38, 150, 76, 64);
          g.lineStyle(3, 0xd4a857, 1);
          g.strokeRect(mx - 40, 148, 80, 68);
          g.fillStyle(0xfde68a, 1);
          for (const bx of [-32, -10, 12, 32]) {
            g.fillCircle(mx + bx, 144, 3);
            g.fillCircle(mx + bx, 220, 3);
          }
        }
        g.fillStyle(0x120810, 1);
        g.fillRect(50, 270, 10, 80);
        g.fillRect(900, 270, 10, 80);
        addGlow(96, 180, 0xfde68a, 1.6, 0.32);
        addGlow(824, 180, 0xfde68a, 1.6, 0.32);
        addGlow(480, 200, 0xf9a8d4, 2.4, 0.22);
        break;
      }
      case 'stage': {
        let curtain = 0x5c1428;
        let valance = 0xc9a45c;
        let floorCol = 0x3a211a;
        let glowCol = 0xfde68a;
        let glow2 = 0xf9a8d4;
        let bg = 0x1a0a12;
        if (actIndex === 7) {
          curtain = 0x3e0c16;
          valance = 0x8a5a4a;
          floorCol = 0x2e1614;
          glowCol = 0xf43f5e;
          glow2 = 0xfda4af;
        } else if (actIndex === 13) {
          curtain = 0x1c1a2e;
          valance = 0x7a7a9a;
          floorCol = 0x1c1a28;
          glowCol = 0xfde68a;
          glow2 = 0x9fc4ff;
          bg = 0x12101e;
        } else if (actIndex === 9) {
          curtain = 0x3a1240;
          valance = 0xf0c36a;
          floorCol = 0x241830;
          glowCol = 0xff4fa3;
          glow2 = 0x38bdf8;
        } else if (actIndex === 19) {
          curtain = 0x7a1f3d;
          valance = 0xf0c36a;
          floorCol = 0x4a2a20;
        }
        g.fillStyle(bg, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(floorCol, 1);
        g.fillRect(0, 330, W, 110);
        g.lineStyle(1, 0x160a08, 0.7);
        for (let x = 0; x <= W; x += 60) {
          g.lineBetween(x, 330, x, 440);
        }
        g.fillStyle(curtain, 1);
        g.fillRect(0, 0, 140, H);
        g.fillRect(W - 140, 0, 140, H);
        g.fillStyle(0xffffff, 0.06);
        for (let i = 0; i < 4; i++) {
          g.fillRect(16 + i * 32, 0, 10, H);
          g.fillRect(W - 140 + 16 + i * 32, 0, 10, H);
        }
        g.fillStyle(valance, 1);
        g.fillRect(0, 0, W, 24);
        g.fillStyle(curtain, 1);
        for (let x = 0; x < W; x += 48) {
          g.fillTriangle(x, 24, x + 48, 24, x + 24, 44);
        }
        if (actIndex === 13) {
          addGlow(480, 260, 0xfde68a, 3.6, 0.35);
        } else if (actIndex === 9) {
          addGlow(200, 150, 0xff4fa3, 2.2, 0.32);
          addGlow(760, 150, 0x38bdf8, 2.2, 0.3);
          addGlow(480, 240, 0xf9a8d4, 3.0, 0.22);
        } else {
          addGlow(480, 200, glowCol, 4.2, 0.28);
          addGlow(260, 240, glow2, 2.4, 0.22);
          addGlow(700, 240, glow2, 2.4, 0.22);
        }
        if (actIndex === 7) {
          g.lineStyle(2, 0xfda4af, 0.5);
          g.lineBetween(220, 300, 560, 360);
          g.lineBetween(560, 360, 760, 300);
        }
        if (actIndex === 19) {
          g.fillStyle(0xf9a8d4, 0.8);
          for (const [sx, sy] of [
            [160, 120],
            [300, 160],
            [660, 140],
            [800, 110],
            [520, 90]
          ]) {
            g.fillRect(sx, sy, 3, 3);
          }
        }
        break;
      }
      case 'rain': {
        g.fillStyle(0x081020, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x0d1630, 1);
        g.fillRect(0, 0, W, 110);
        g.fillStyle(0x14203a, 1);
        g.fillRect(40, 110, 14, 250);
        g.fillRect(W - 54, 110, 14, 250);
        g.fillRect(300, 110, 10, 250);
        g.fillRect(650, 110, 10, 250);
        g.fillStyle(0x101a32, 1);
        g.fillRect(0, 340, W, 98);
        g.fillStyle(0xfbbf24, 0.35);
        g.fillRect(0, 358, W, 4);
        g.fillStyle(0x1b3350, 1);
        g.fillRect(400, 120, 160, 38);
        g.lineStyle(2, 0x9fc4ff, 0.8);
        g.strokeRect(400, 120, 160, 38);
        g.fillStyle(0xd7ecff, 0.85);
        g.fillRect(420, 134, 40, 4);
        g.fillRect(468, 134, 30, 4);
        g.fillRect(506, 134, 36, 4);
        g.lineStyle(1, 0x9fc4ff, 0.3);
        for (let i = 0; i < 46; i++) {
          const rx = (i * 173 + 37) % W;
          const ry = (i * 97 + 20) % 420;
          g.lineBetween(rx, ry, rx - 8, ry + 22);
        }
        g.fillStyle(0x38bdf8, 0.18);
        g.fillEllipse(200, 400, 90, 14);
        g.fillEllipse(720, 412, 110, 16);
        addGlow(96, 200, 0xfbbf24, 1.8, 0.3);
        addGlow(864, 200, 0xfbbf24, 1.8, 0.3);
        addGlow(480, 260, 0x38bdf8, 3.4, 0.22);
        break;
      }
      case 'residential': {
        g.fillStyle(0x080e1e, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x11172c, 1);
        g.fillRect(580, 180, 320, 210);
        g.fillTriangle(560, 180, 900, 180, 760, 110);
        g.fillStyle(0x0a0f1f, 1);
        g.fillRect(630, 220, 50, 55);
        g.fillStyle(0xfbbf24, 0.8);
        g.fillRect(633, 223, 44, 49);
        g.fillStyle(0x0a0f1f, 1);
        g.fillRect(720, 220, 50, 55);
        g.fillStyle(0xfbbf24, 0.55);
        g.fillRect(723, 223, 44, 49);
        g.fillStyle(0x0a0f1f, 1);
        g.fillRect(680, 310, 54, 80);
        g.fillStyle(0x3a1f2e, 1);
        g.fillRect(684, 314, 46, 76);
        g.fillStyle(0x101628, 1);
        g.fillRect(0, 220, 200, 170);
        g.fillStyle(0x1d2a44, 1);
        g.fillRect(40, 250, 50, 46);
        g.fillStyle(0xfbbf24, 0.4);
        g.fillRect(43, 253, 44, 40);
        g.fillStyle(0x0a0e18, 1);
        g.fillRect(0, 358, W, 56);
        g.fillStyle(0x2a3350, 1);
        g.fillRect(0, 382, W, 5);
        for (let x = 10; x < W; x += 26) {
          g.fillRect(x, 352, 4, 66);
        }
        g.fillStyle(0x141a30, 1);
        g.fillRect(0, 420, W, 20);
        addGlow(150, 150, 0xfbbf24, 2.0, 0.3);
        addGlow(760, 240, 0xfbbf24, 2.2, 0.24);
        addGlow(480, 300, 0x9fc4ff, 3.0, 0.16);
        break;
      }
      case 'ring': {
        g.fillStyle(0x120a18, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x1c1028, 1);
        g.fillRect(0, 70, W, 280);
        g.fillStyle(0x2a1a3a, 1);
        g.fillRect(0, 330, W, 110);
        g.lineStyle(1, 0x0e0814, 0.8);
        for (let x = 0; x <= W; x += 80) {
          g.lineBetween(x, 330, x, 440);
        }
        g.fillStyle(0x1a0c22, 1);
        g.fillRect(370, 86, 220, 48);
        g.lineStyle(3, 0xff4fa3, 0.9);
        g.strokeRect(370, 86, 220, 48);
        g.fillStyle(0xff4fa3, 0.95);
        for (const [bx, bw] of [
          [392, 18],
          [422, 8],
          [442, 18],
          [472, 18],
          [502, 18],
          [532, 8],
          [548, 18]
        ]) {
          g.fillRect(bx, 100, bw, 20);
        }
        g.fillStyle(0x0e0814, 1);
        g.fillRect(120, 220, 70, 110);
        g.fillRect(770, 220, 70, 110);
        g.fillStyle(0x3a2030, 1);
        g.fillCircle(155, 250, 20);
        g.fillCircle(155, 300, 16);
        g.fillCircle(805, 250, 20);
        g.fillCircle(805, 300, 16);
        addGlow(480, 200, 0xf9a8d4, 3.0, 0.26);
        addGlow(160, 250, 0x38bdf8, 1.8, 0.26);
        addGlow(800, 250, 0xff4fa3, 1.8, 0.26);
        break;
      }
      case 'street': {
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
      case 'apartment': {
        g.fillStyle(0x3a2430, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x4a2e3c, 1);
        g.fillRect(0, 70, W, 260);
        g.fillStyle(0x3a2a22, 1);
        g.fillRect(0, 330, W, 110);
        g.lineStyle(1, 0x241813, 0.7);
        for (let y = 330; y <= 440; y += 20) {
          g.lineBetween(0, y, W, y);
        }
        g.fillStyle(0x0a1630, 1);
        g.fillRect(600, 110, 190, 140);
        g.fillStyle(0xfef3c7, 0.85);
        g.fillCircle(740, 150, 18);
        g.lineStyle(3, 0x6b4a30, 1);
        g.strokeRect(600, 110, 190, 140);
        g.lineBetween(695, 110, 695, 250);
        g.lineBetween(600, 180, 790, 180);
        g.fillStyle(0x6a1f3a, 1);
        g.fillRect(580, 100, 26, 170);
        g.fillRect(784, 100, 26, 170);
        g.fillStyle(0x4a1228, 1);
        g.fillRoundedRect(70, 280, 170, 70, 10);
        g.fillStyle(0x6a1f3a, 1);
        g.fillRoundedRect(84, 292, 142, 44, 8);
        g.fillStyle(0x2a1510, 1);
        g.fillRect(840, 170, 60, 180);
        g.fillStyle(0x7a1f3d, 1);
        g.fillRect(848, 182, 14, 28);
        g.fillStyle(0x38bdf8, 1);
        g.fillRect(866, 182, 12, 28);
        g.fillStyle(0xf0c36a, 1);
        g.fillRect(882, 182, 10, 28);
        g.fillStyle(0x2a2230, 1);
        g.fillRect(500, 240, 4, 96);
        g.fillStyle(0xfde68a, 0.95);
        g.fillTriangle(476, 242, 528, 242, 502, 210);
        addGlow(502, 250, 0xfde68a, 2.6, 0.32);
        addGlow(690, 180, 0x9fc4ff, 1.8, 0.2);
        break;
      }
      case 'neon': {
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
      case 'music': {
        g.fillStyle(0x241a26, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x30202e, 1);
        g.fillRect(0, 70, W, 260);
        g.fillStyle(0x3a2a22, 1);
        g.fillRect(0, 330, W, 110);
        g.lineStyle(1, 0x241813, 0.7);
        for (let y = 330; y <= 440; y += 22) {
          g.lineBetween(0, y, W, y);
        }
        for (const wx of [80, 400, 720]) {
          g.fillStyle(0x10203a, 1);
          g.fillRect(wx, 110, 150, 130);
          g.lineStyle(2, 0xc9a45c, 0.7);
          g.strokeRect(wx, 110, 150, 130);
          g.lineBetween(wx + 75, 110, wx + 75, 240);
          g.lineBetween(wx, 175, wx + 150, 175);
        }
        g.fillStyle(0xfef3c7, 0.9);
        g.fillCircle(190, 150, 18);
        g.fillStyle(0x0e0a12, 1);
        g.fillRect(60, 270, 180, 70);
        g.fillTriangle(60, 270, 240, 270, 180, 230);
        g.fillStyle(0xf8f2e4, 1);
        g.fillRect(90, 296, 120, 16);
        g.fillStyle(0x1a0d12, 1);
        for (let kx = 102; kx < 206; kx += 14) {
          g.fillRect(kx, 296, 6, 9);
        }
        addGlow(480, 230, 0xfde68a, 3.2, 0.28);
        addGlow(180, 180, 0x9fc4ff, 1.8, 0.2);
        break;
      }
      case 'crimson': {
        g.fillStyle(0x1a0810, 1);
        g.fillRect(0, 0, W, H);
        g.lineStyle(4, 0x8a6a39, 0.5);
        g.beginPath();
        g.moveTo(260, 430);
        g.lineTo(260, 220);
        g.lineTo(480, 90);
        g.lineTo(700, 220);
        g.lineTo(700, 430);
        g.strokePath();
        for (let tx = 0; tx < 12; tx++) {
          g.fillStyle(tx % 2 === 0 ? 0x2b0c19 : 0x1d0a14, 1);
          g.fillRect(tx * 80, 330, 80, 54);
          g.fillStyle(tx % 2 === 0 ? 0x1d0a14 : 0x2b0c19, 1);
          g.fillRect(tx * 80, 384, 80, 54);
        }
        addGlow(480, 240, 0xf43f5e, 4.6, 0.32);
        addGlow(480, 180, 0xfda4af, 2.2, 0.25);
        break;
      }
      case 'void': {
        g.fillStyle(0x080512, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x2a1a4a, 0.8);
        for (const [sx, sy, sz] of [
          [130, 150, 26],
          [820, 120, 20],
          [240, 250, 14],
          [740, 270, 16],
          [90, 300, 12],
          [880, 260, 18]
        ]) {
          g.fillTriangle(sx, sy - sz, sx + sz, sy + sz * 0.6, sx - sz * 0.8, sy + sz);
        }
        g.lineStyle(2, 0x8b5cf6, 0.4);
        g.strokeCircle(480, 240, 150);
        g.fillStyle(0x1a0c2c, 1);
        g.fillRect(0, 360, W, 80);
        addGlow(480, 260, 0x8b5cf6, 3.6, 0.3);
        addGlow(200, 200, 0xc084fc, 2.2, 0.22);
        addGlow(760, 200, 0xf43f5e, 2.2, 0.22);
        break;
      }
      case 'mansion': {
        g.fillStyle(0x080c1c, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0xfef3c7, 0.85);
        g.fillCircle(140, 96, 28);
        addGlow(140, 96, 0xfef3c7, 2.2, 0.25);
        g.fillStyle(0x131830, 1);
        g.fillRect(240, 130, 480, 250);
        g.fillTriangle(220, 130, 740, 130, 480, 50);
        g.fillRect(200, 250, 70, 130);
        g.fillRect(690, 250, 70, 130);
        g.fillStyle(0x0c1022, 1);
        g.fillTriangle(190, 250, 280, 250, 235, 200);
        g.fillTriangle(680, 250, 770, 250, 725, 200);
        for (const wx of [290, 400, 530, 640]) {
          g.fillStyle(0x0a0e1e, 1);
          g.fillRect(wx, 180, 44, 84);
          g.fillStyle(0xfbbf24, 0.7);
          g.fillRect(wx + 3, 183, 38, 78);
          g.fillStyle(0x0a0e1e, 1);
          g.fillRect(wx + 21, 183, 2, 78);
        }
        g.fillStyle(0x151a2e, 1);
        g.fillRect(0, 360, W, 10);
        for (let x = 8; x < W; x += 24) {
          g.fillRect(x, 330, 4, 72);
        }
        g.fillStyle(0x0e1224, 1);
        g.fillRect(180, 290, 24, 110);
        g.fillRect(760, 290, 24, 110);
        g.fillStyle(0xf0c36a, 0.6);
        g.fillRect(180, 300, 24, 4);
        g.fillRect(760, 300, 24, 4);
        g.fillStyle(0x6a1f3a, 0.6);
        g.fillRect(380, 405, 200, 35);
        addGlow(480, 250, 0xf9a8d4, 2.8, 0.22);
        addGlow(310, 220, 0xfbbf24, 1.8, 0.26);
        addGlow(650, 220, 0xfbbf24, 1.8, 0.26);
        break;
      }
      default: {
        // 'island' — Shodoshima sea
        g.fillStyle(0x10243a, 1);
        g.fillRect(0, 0, W, H);
        g.fillStyle(0x14425a, 1);
        g.fillRect(0, 310, W, 130);
        g.fillStyle(0xfef3c7, 0.9);
        g.fillCircle(810, 112, 28);
        addGlow(810, 112, 0xfef3c7, 2.4, 0.26);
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
        addGlow(480, 330, 0x67e8f9, 4.2, 0.2);
        break;
      }
    }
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
    this.drawStoryStage(layer, act.scene, this.roomConfig.roomIndex);

    // Cast sprites standing on the scene
    const cast = act.cast;
    const actUsesMasks = this.roomConfig.roomIndex <= 3;
    const spriteByName = new Map<string, Phaser.GameObjects.Image>();
    const baseline = 408;
    for (const c of cast) {
      const tex =
        c.name === '祥子'
          ? actUsesMasks
            ? TEXTURE_KEYS.PLAYER_CUSTOM_MASKED
            : TEXTURE_KEYS.PLAYER_CUSTOM
          : (actUsesMasks ? STORY_CHAR_TEX_MASKED[c.name] : undefined) ??
            STORY_CHAR_TEX[c.name];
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
    for (const boss of this.bosses) {
      if (boss.active) {
        drawArrow(boss.x, boss.y, boss.color, 15);
      }
    }
    if (this.doorUnlocked && this.roomConfig.roomIndex < this.roomConfig.totalRooms) {
      drawArrow(this.exitDoor.x, this.exitDoor.y, 0xf0c36a, 13);
    }
  }

  private buildRoomWalls(): void {
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;
    const wallKey = this.roomConfig.wallKey;
    const wallTint = this.roomConfig.wallTint;
    const cols = roomW / TILE_SIZE;
    const rows = roomH / TILE_SIZE;
    const place = (x: number, y: number) => {
      const w = this.walls.create(x, y, wallKey) as Phaser.Physics.Arcade.Sprite;
      if (wallTint !== undefined) w.setTint(wallTint);
    };

    for (let c = 0; c < cols; c++) {
      place(c * TILE_SIZE + TILE_SIZE / 2, TILE_SIZE / 2);
      place(c * TILE_SIZE + TILE_SIZE / 2, roomH - TILE_SIZE / 2);
    }

    for (let r = 1; r < rows - 1; r++) {
      place(TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2);
      place(roomW - TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2);
    }
    // Carved-out wall masses that give each act a non-rectangular shape
    for (const tile of this.roomConfig.blockedTiles) {
      place(tile.x * TILE_SIZE + TILE_SIZE / 2, tile.y * TILE_SIZE + TILE_SIZE / 2);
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

    // Dev mode entry button (top-right, below enemy chip)
    const devBtn = this.add
      .rectangle(VIEW_WIDTH - 78, 64, 124, 28, 0x1c0a16, 0.92)
      .setStrokeStyle(1.5, 0xf0c36a, 0.85)
      .setScrollFactor(0)
      .setDepth(101)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(VIEW_WIDTH - 78, 64, '开发者模式', {
        fontSize: '12px',
        fontFamily: font,
        color: '#f0c36a',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(102);
    devBtn.on('pointerover', () => devBtn.setFillStyle(0x34112a));
    devBtn.on('pointerout', () => devBtn.setFillStyle(0x1c0a16, 0.92));
    devBtn.on('pointerdown', () => this.openDevPanel());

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
      .text(VIEW_WIDTH / 2, VIEW_HEIGHT - 12, 'WASD 移动  ·  鼠标 瞄准/投掷  ·  空格 冲刺  ·  E 对话', {
        fontSize: '12px',
        fontFamily: font,
        color: '#b891a6'
      })
      .setOrigin(0.5, 1)
      .setShadow(0, 1, '#000000', 2, false, true)
      .setScrollFactor(0)
      .setDepth(100);

    this.rebuildBossHud();
  }

  private rebuildBossHud(): void {
    for (const o of this.bossHudDestroy) {
      o.destroy();
    }
    this.bossHudDestroy = [];
    this.bossHudEntries = [];
    this.bossMulti = false;
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    const track = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      this.bossHudDestroy.push(o);
      return o;
    };

    if (this.bosses.length === 1) {
      const solo = this.bosses[0];
      const frame = track(this.add.graphics().setScrollFactor(0).setDepth(100));
      frame.fillStyle(0xf0c36a, 0.95);
      frame.fillTriangle(276, 72, 254, 60, 262, 72);
      frame.fillTriangle(276, 72, 254, 84, 262, 72);
      frame.fillTriangle(684, 72, 706, 60, 698, 72);
      frame.fillTriangle(684, 72, 706, 84, 698, 72);
      frame.fillStyle(0x14060e, 0.94);
      frame.fillRoundedRect(276, 52, 408, 40, 8);
      frame.lineStyle(2, solo.color, 0.95);
      frame.strokeRoundedRect(276, 52, 408, 40, 8);
      frame.lineStyle(1, 0x8a2c4e, 0.95);
      frame.strokeRoundedRect(281, 57, 398, 30, 5);
      frame.fillStyle(0x240b16, 1);
      frame.fillRoundedRect(300, 64, 360, 16, 4);
      frame.lineStyle(1, 0x5a1c33, 1);
      frame.strokeRoundedRect(300, 64, 360, 16, 4);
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
      frame.fillStyle(solo.color, 1);
      frame.fillPoints(
        [
          { x: 480, y: 48 },
          { x: 483.5, y: 51 },
          { x: 480, y: 54 },
          { x: 476.5, y: 51 }
        ],
        true
      );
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
      const nameText = track(
        this.add
          .text(VIEW_WIDTH / 2, 19, solo.displayName, {
            fontSize: '18px',
            fontFamily: font,
            color: '#f9a8d4',
            fontStyle: 'bold',
            stroke: '#2a0a18',
            strokeThickness: 4
          })
          .setOrigin(0.5, 0)
          .setScrollFactor(0)
          .setDepth(102)
      );
      const phaseText = track(
        this.add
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
          .setDepth(102)
      );
      const fill = track(this.add.graphics().setScrollFactor(0).setDepth(101));
      this.bossHudEntries.push({
        boss: solo,
        fill,
        ghost: Phaser.Math.Clamp(solo.hp / solo.maxHp, 0, 1),
        nameText,
        phaseText,
        bx: 302,
        by: 66,
        bw: 356,
        bh: 12
      });
    } else if (this.bosses.length > 1) {
      this.bossMulti = true;
      const frame = track(this.add.graphics().setScrollFactor(0).setDepth(100));
      frame.fillStyle(0x14060e, 0.9);
      frame.fillRoundedRect(286, 22, 388, 84, 8);
      frame.lineStyle(1.5, 0xf0c36a, 0.85);
      frame.strokeRoundedRect(286, 22, 388, 84, 8);
      frame.lineStyle(1, 0x8a2c4e, 0.85);
      frame.strokeRoundedRect(290, 26, 380, 76, 6);
      this.bosses.forEach((boss, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = col === 0 ? 302 : 490;
        const by = row === 0 ? 44 : 76;
        const bw = 168;
        const bh = 8;
        frame.fillStyle(0x240b16, 1);
        frame.fillRoundedRect(bx - 3, by - 2, bw + 6, bh + 4, 3);
        frame.lineStyle(1, boss.color, 0.9);
        frame.strokeRoundedRect(bx - 3, by - 2, bw + 6, bh + 4, 3);
        const nameText = track(
          this.add
            .text(bx, by - 10, boss.displayName, {
              fontSize: '10px',
              fontFamily: font,
              color: '#fdf3dc',
              fontStyle: 'bold',
              stroke: '#2a0a18',
              strokeThickness: 2
            })
            .setOrigin(0, 0.5)
            .setScrollFactor(0)
            .setDepth(102)
        );
        const fill = track(this.add.graphics().setScrollFactor(0).setDepth(101));
        this.bossHudEntries.push({
          boss,
          fill,
          ghost: Phaser.Math.Clamp(boss.hp / boss.maxHp, 0, 1),
          nameText,
          phaseText: null,
          bx,
          by,
          bw,
          bh
        });
      });
    }
  }

  private spawnBoss(def: BossConfig, x: number, y: number): Boss {
    const boss = new Boss(this, x, y, this.enemyBullets, def);
    this.bosses.push(boss);
    boss.onHitPlayer = (dmg: number) => {
      if (this.devGodMode) return;
      this.handlePlayerDamaged(dmg);
    };
    this.physics.add.collider(boss, this.walls);
    this.physics.add.overlap(this.bullets, boss, (bossObj, bulletObj) => {
      this.handleBossHit(bossObj as Boss, bulletObj as Projectile);
    });
    this.physics.add.overlap(this.player, boss, () => {
      this.handlePlayerDamaged(boss.contactDamage);
    });
    return boss;
  }

  private getBossPositions(
    count: number,
    roomW: number,
    roomH: number
  ): Array<{ x: number; y: number }> {
    if (count <= 1) {
      return [{ x: roomW / 2, y: roomH * 0.26 }];
    }
    const pts = [
      { x: roomW * 0.32, y: roomH * 0.22 },
      { x: roomW * 0.68, y: roomH * 0.22 },
      { x: roomW * 0.32, y: roomH * 0.58 },
      { x: roomW * 0.68, y: roomH * 0.58 }
    ];
    return pts.slice(0, count);
  }

  private handleBossHit(boss: Boss, bullet: Projectile): void {
    if (!bullet.active || !boss.active) return;
    if (boss.isInvulnerable()) {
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
      this.particles.setParticleTint(boss.color);
      this.particles.explode(38, boss.x, boss.y);
      this.shakeCamera(240, 0.014);
      const shortName = boss.displayName.split(' ')[0];
      boss.destroy();
      this.bosses = this.bosses.filter((b) => b !== boss);
      // Remove the dead boss's health bar entirely (and reflow remaining ones)
      this.rebuildBossHud();
      this.shardsEarned += 25;
      if (this.bosses.length === 0) {
        if (this.bossMinions.some((m) => m.active)) {
          this.statusText.setText(`${shortName}已倒下！击败初华后开启传送门！`);
        } else {
          this.onRoomCleared();
        }
      } else {
        this.statusText.setText(`${shortName}已退场！剩余 ${this.bosses.length} 名 Boss`);
        this.time.delayedCall(1500, () => {
          if (this.statusText.active && this.statusText.text.includes('已退场')) {
            this.statusText.setText('');
          }
        });
      }
    } else {
      audioSynth.playHit();
      this.particles.setParticleTint(0xfda4af);
      this.particles.explode(5, bullet.x, bullet.y);
    }
  }

  private handleBossPhaseTwo(boss: Boss): void {
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;

    if (boss.bossType === 'mutsumi' && boss.variant === 'dark' && boss.allowSplit) {
      // 睦内心崩塌：无敌 5 秒并使用吉他音波，随后分裂出正常若叶睦（双 Boss）
      boss.hp = 500;
      boss.startMutsumiSplit();
      this.shakeCamera(380, 0.014);
      this.particles.setParticleTint(0x34d399);
      this.particles.explode(32, boss.x, boss.y);
      audioSynth.playDoorUnlock();
      this.statusText.setText('睦的内心崩塌 · 无敌 5 秒！');
      this.time.delayedCall(1500, () => {
        if (this.statusText.active && this.statusText.text.includes('内心崩塌')) {
          this.statusText.setText('');
        }
      });
      this.time.delayedCall(MUTSUMI_SPLIT_DELAY_MS, () => {
        if (!boss.active) return;
        const nx = Phaser.Math.Clamp(boss.x + 150, 100, roomW - 100);
        const ny = Phaser.Math.Clamp(boss.y + 60, 100, roomH - 200);
        const normal = this.spawnBoss(
          {
            type: 'mutsumi',
            hp: 500,
            name: '若叶睦',
            bulletStyle: 'guitar7',
            color: 0x34d399,
            variant: 'normal',
            allowSplit: false
          },
          nx,
          ny
        );
        this.particles.setParticleTint(0x34d399);
        this.particles.explode(28, normal.x, normal.y);
        spawnPulseRing(this, normal.x, normal.y, 0x34d399, 20, 120, 460, 41);
        this.statusText.setText('正常若叶睦分裂而出！');
        this.time.delayedCall(1500, () => {
          if (this.statusText.active && this.statusText.text.includes('分裂而出')) {
            this.statusText.setText('');
          }
        });
        this.rebuildBossHud();
      });
      return;
    }

    boss.playPhaseTwoIntro();
    this.shakeCamera(340, 0.014);
    this.particles.setParticleTint(boss.color);
    this.particles.explode(30, boss.x, boss.y);
    audioSynth.playDoorUnlock();

    const shortName = boss.displayName.split(' ')[0];
    if (boss.bossType === 'nyamu' && this.bosses.length === 1) {
      this.statusText.setText('第二阶段 · 初华降临中（若麦无敌）！');
      this.time.delayedCall(2600, () => {
        if (this.statusText.active && this.statusText.text.includes('初华降临')) {
          this.statusText.setText('');
        }
      });
      const minion = new Enemy(
        this,
        Phaser.Math.Clamp(boss.x - 160, 100, roomW - 100),
        Phaser.Math.Clamp(boss.y + 80, 100, roomH - 100),
        'shooter',
        this.enemyBullets
      );
      minion.configureBossMinion(300);
      this.enemies.add(minion);
      this.bossMinions.push(minion);
      this.particles.setParticleTint(0xfde047);
      this.particles.explode(20, minion.x, minion.y);
    } else {
      this.statusText.setText(`${shortName}进入第二阶段！`);
      this.time.delayedCall(1500, () => {
        if (this.statusText.active && this.statusText.text.includes('进入第二阶段')) {
          this.statusText.setText('');
        }
      });
    }
  }

  private closeDevPanel(): void {
    if (!this.devOpen) return;
    this.devOpen = false;
    this.time.paused = false;
    this.physics.world.resume();
    for (const o of this.devObjects) {
      o.destroy();
    }
    this.devObjects = [];
    this.devValueTexts = [];
  }

  private openPauseMenu(): void {
    if (this.pauseOpen || this.devOpen) return;
    this.pauseOpen = true;
    this.physics.world.pause();
    this.time.paused = true;
    const W = VIEW_WIDTH;
    const H = VIEW_HEIGHT;
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    this.pauseObjects = [];
    const addAll = (...items: unknown[]) => {
      for (const raw of items) {
        const list = Array.isArray(raw) ? raw : [raw];
        for (const o of list) {
          const obj = o as Phaser.GameObjects.GameObject & {
            setScrollFactor?: (x: number, y?: number) => unknown;
            setDepth?: (d: number) => unknown;
          };
          if (obj && typeof obj.setScrollFactor === 'function') obj.setScrollFactor(0);
          if (obj && typeof obj.setDepth === 'function') obj.setDepth(450);
          if (obj) this.pauseObjects.push(obj);
        }
      }
    };

    const blocker = this.add.rectangle(W / 2, H / 2, W, H, 0x05020a, 0.68).setInteractive();
    addAll(blocker);
    const panel = this.add.graphics();
    panel.fillStyle(0x160914, 0.97);
    panel.fillRoundedRect(270, 150, 420, 340, 14);
    panel.lineStyle(2, 0xf0c36a, 0.95);
    panel.strokeRoundedRect(270, 150, 420, 340, 14);
    panel.lineStyle(1, 0x8a2c4e, 0.9);
    panel.strokeRoundedRect(276, 156, 408, 328, 10);
    addAll(panel);

    addAll(
      this.add
        .text(W / 2, 188, '游 戏 暂 停', {
          fontSize: '26px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 4
        })
        .setOrigin(0.5)
    );
    addAll(
      this.add
        .text(W / 2, 226, this.roomConfig.chapterTitle, {
          fontSize: '12px',
          fontFamily: font,
          color: '#f9a8d4',
          fontStyle: 'bold'
        })
        .setOrigin(0.5)
    );

    const makeBtn = (y: number, label: string, primary: boolean, onClick: () => void) => {
      const btn = this.add
        .rectangle(W / 2, y, 260, 46, primary ? 0x7a1f3d : 0x1c0a16)
        .setStrokeStyle(2, 0xf0c36a, 0.9)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(W / 2, y, label, {
          fontSize: '17px',
          fontFamily: font,
          color: '#fdf3dc',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 3
        })
        .setOrigin(0.5);
      addAll(btn, txt);
      btn.on('pointerover', () => btn.setFillStyle(primary ? 0x9c2a52 : 0x34112a));
      btn.on('pointerout', () => btn.setFillStyle(primary ? 0x7a1f3d : 0x1c0a16));
      btn.on('pointerdown', onClick);
    };
    makeBtn(300, '继续游戏', true, () => this.closePauseMenu());
    makeBtn(362, '退出到主菜单', false, () => this.quitToMenu());

    addAll(
      this.add
        .text(W / 2, 444, '按 Esc 继续游戏', {
          fontSize: '11px',
          fontFamily: font,
          color: '#9a7a8c'
        })
        .setOrigin(0.5)
    );
  }

  private closePauseMenu(): void {
    if (!this.pauseOpen) return;
    this.pauseOpen = false;
    this.time.paused = false;
    this.physics.world.resume();
    for (const o of this.pauseObjects) {
      o.destroy();
    }
    this.pauseObjects = [];
  }

  private quitToMenu(): void {
    const save = loadSave();
    save.currentRun = {
      roomIndex: this.roomConfig.roomIndex,
      playerStats: { ...this.player.stats },
      shardsEarned: this.shardsEarned
    };
    writeSave(save);
    this.closePauseMenu();
    this.scene.start('MenuScene');
  }

  private refreshDevValues(): void {
    for (const item of this.devValueTexts) {
      item.text.setText(String(item.get()));
    }
  }

  private devJumpToRoom(roomNumber: number): void {
    const stats = { ...this.player.stats };
    const shards = this.shardsEarned;
    this.closeDevPanel();
    this.scene.restart({
      roomIndex: roomNumber,
      playerStats: stats,
      shardsEarned: shards,
      skipStory: true
    });
  }

  private openDevPanel(): void {
    if (this.devOpen || this.pauseOpen) return;
    this.devOpen = true;
    this.physics.world.pause();
    this.time.paused = true;
    const W = VIEW_WIDTH;
    const H = VIEW_HEIGHT;
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    this.devObjects = [];
    this.devValueTexts = [];
    const addAll = (...items: unknown[]) => {
      for (const raw of items) {
        const list = Array.isArray(raw) ? raw : [raw];
        for (const o of list) {
          const obj = o as Phaser.GameObjects.GameObject & {
            setScrollFactor?: (x: number, y?: number) => unknown;
            setDepth?: (d: number) => unknown;
          };
          if (obj && typeof obj.setScrollFactor === 'function') obj.setScrollFactor(0);
          if (obj && typeof obj.setDepth === 'function') obj.setDepth(500);
          if (obj) this.devObjects.push(obj);
        }
      }
    };

    const blocker = this.add.rectangle(W / 2, H / 2, W, H, 0x05020a, 0.74).setInteractive();
    addAll(blocker);

    const panel = this.add.graphics();
    panel.fillStyle(0x160914, 0.98);
    panel.fillRoundedRect(70, 26, 820, 588, 14);
    panel.lineStyle(2, 0xf0c36a, 0.95);
    panel.strokeRoundedRect(70, 26, 820, 588, 14);
    panel.lineStyle(1, 0x8a2c4e, 0.9);
    panel.strokeRoundedRect(76, 32, 808, 576, 10);
    addAll(panel);

    addAll(
      this.add
        .text(W / 2, 46, '开 发 者 模 式', {
          fontSize: '22px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 4
        })
        .setOrigin(0.5)
    );
    addAll(
      this.add
        .text(W / 2, 76, '点击右上角「开发者模式」按钮或按 ~ 键开启 · Esc 关闭 · 点击数值输入任意数字', {
          fontSize: '11px',
          fontFamily: font,
          color: '#b891a6'
        })
        .setOrigin(0.5)
    );

    // ===== Level jump grid =====
    addAll(
      this.add
        .text(104, 104, '跳转关卡', {
          fontSize: '14px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5)
    );
    const bossActs = [5, 8, 12, 16, 20];
    for (let i = 0; i < 20; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      const bx = 156 + col * 72;
      const by = 136 + row * 38;
      const actNum = i + 1;
      const isCurrent = actNum === this.roomConfig.roomIndex;
      const isBoss = bossActs.includes(actNum);
      const btn = this.add
        .rectangle(bx, by, 60, 28, isCurrent ? 0x7a1f3d : 0x24101f)
        .setStrokeStyle(1.5, isBoss ? 0xf43f5e : 0xf0c36a, isCurrent ? 1 : 0.75)
        .setInteractive({ useHandCursor: true });
      const label = this.add
        .text(bx, by, `${actNum}`, {
          fontSize: '14px',
          fontFamily: font,
          color: isBoss ? '#fecdd3' : '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);
      addAll([btn, label]);
      btn.on('pointerover', () => btn.setFillStyle(isCurrent ? 0x9c2a52 : 0x3a1226));
      btn.on('pointerout', () => btn.setFillStyle(isCurrent ? 0x7a1f3d : 0x24101f));
      btn.on('pointerdown', () => this.devJumpToRoom(actNum));
    }
    addAll(
      this.add
        .text(840, 104, '红框 = Boss 幕（5 / 8 / 12 / 16 / 20）', {
          fontSize: '11px',
          fontFamily: font,
          color: '#f9a8d4'
        })
        .setOrigin(1, 0.5)
    );

    // ===== Stat fields =====
    addAll(
      this.add
        .text(104, 208, '玩家数值（点击右侧数值修改）', {
          fontSize: '14px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5)
    );

    const fields: Array<{ label: string; get: () => number; set: (v: number) => void }> = [
      {
        label: '当前生命',
        get: () => this.player.stats.hp,
        set: (v) => {
          this.player.stats.hp = Phaser.Math.Clamp(Math.round(v), 0, this.player.stats.maxHp);
        }
      },
      {
        label: '生命上限',
        get: () => this.player.stats.maxHp,
        set: (v) => {
          const nv = Math.max(1, Math.round(v));
          this.player.stats.maxHp = nv;
          this.player.stats.hp = Phaser.Math.Clamp(this.player.stats.hp, 1, nv);
        }
      },
      {
        label: '攻击力',
        get: () => this.player.stats.bulletDamage,
        set: (v) => {
          this.player.stats.bulletDamage = Math.max(0, Math.round(v));
        }
      },
      {
        label: '射速 (ms)',
        get: () => this.player.stats.fireRateMs,
        set: (v) => {
          this.player.stats.fireRateMs = Phaser.Math.Clamp(Math.round(v), 20, 5000);
        }
      },
      {
        label: '移动速度',
        get: () => this.player.stats.moveSpeed,
        set: (v) => {
          this.player.stats.moveSpeed = Phaser.Math.Clamp(Math.round(v), 0, 2000);
        }
      },
      {
        label: '子弹速度',
        get: () => this.player.stats.bulletSpeed,
        set: (v) => {
          this.player.stats.bulletSpeed = Phaser.Math.Clamp(Math.round(v), 50, 3000);
        }
      },
      {
        label: '穿透次数',
        get: () => this.player.stats.pierceCount,
        set: (v) => {
          this.player.stats.pierceCount = Phaser.Math.Clamp(Math.round(v), 0, 20);
        }
      },
      {
        label: '多重射击',
        get: () => this.player.stats.multishot,
        set: (v) => {
          this.player.stats.multishot = Phaser.Math.Clamp(Math.round(v), 1, 20);
        }
      },
      {
        label: '冲刺冷却 (ms)',
        get: () => this.player.stats.dashCooldownMs,
        set: (v) => {
          this.player.stats.dashCooldownMs = Phaser.Math.Clamp(Math.round(v), 50, 5000);
        }
      },
      {
        label: '本局碎片',
        get: () => this.shardsEarned,
        set: (v) => {
          this.shardsEarned = Math.max(0, Math.round(v));
        }
      }
    ];

    fields.forEach((f, idx) => {
      const col = idx < 5 ? 0 : 1;
      const row = idx % 5;
      const colX = col === 0 ? 108 : 492;
      const rowY = 238 + row * 38;
      const label = this.add
        .text(colX, rowY, f.label, {
          fontSize: '14px',
          fontFamily: font,
          color: '#fdf3dc'
        })
        .setOrigin(0, 0.5);
      const btn = this.add
        .rectangle(colX + 252, rowY, 132, 28, 0x2a0f1e)
        .setStrokeStyle(1.5, 0xf0c36a, 0.9)
        .setInteractive({ useHandCursor: true });
      const valText = this.add
        .text(colX + 252, rowY, String(f.get()), {
          fontSize: '13px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);
      addAll([label, btn, valText]);
      this.devValueTexts.push({ text: valText, get: f.get });
      btn.on('pointerover', () => btn.setFillStyle(0x3a1226));
      btn.on('pointerout', () => btn.setFillStyle(0x2a0f1e));
      btn.on('pointerdown', () => {
        const input = window.prompt(`${f.label}（输入任意数字）`, String(f.get()));
        if (input === null) return;
        const trimmed = input.trim();
        if (trimmed === '') return;
        const value = Number(trimmed);
        if (Number.isNaN(value)) return;
        f.set(value);
        this.refreshDevValues();
      });
    });

    // God mode toggle
    const godY = 440;
    addAll(
      this.add
        .text(108, godY, '无敌模式（不受任何伤害）', {
          fontSize: '14px',
          fontFamily: font,
          color: '#fdf3dc'
        })
        .setOrigin(0, 0.5)
    );
    const godBtn = this.add
      .rectangle(360, godY, 132, 28, this.devGodMode ? 0x7a1f3d : 0x24101f)
      .setStrokeStyle(1.5, 0xf0c36a, 0.9)
      .setInteractive({ useHandCursor: true });
    const godText = this.add
      .text(360, godY, this.devGodMode ? '开启' : '关闭', {
        fontSize: '13px',
        fontFamily: font,
        color: this.devGodMode ? '#fdf3dc' : '#9a7a8c',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    addAll([godBtn, godText]);
    godBtn.on('pointerdown', () => {
      this.devGodMode = !this.devGodMode;
      godBtn.setFillStyle(this.devGodMode ? 0x7a1f3d : 0x24101f);
      godText.setText(this.devGodMode ? '开启' : '关闭');
      godText.setColor(this.devGodMode ? '#fdf3dc' : '#9a7a8c');
    });

    // Close button
    const closeBtn = this.add
      .rectangle(W / 2, 582, 200, 34, 0x7a1f3d)
      .setStrokeStyle(1.5, 0xf0c36a, 0.95)
      .setInteractive({ useHandCursor: true });
    const closeText = this.add
      .text(W / 2, 582, '关闭开发者模式 (Esc)', {
        fontSize: '13px',
        fontFamily: font,
        color: '#fdf3dc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    addAll([closeBtn, closeText]);
    closeBtn.on('pointerdown', () => this.closeDevPanel());
  }

  private setupNpc(): void {
    const def = this.roomConfig.npc;
    if (!def) return;
    this.npcDef = def;
    const useMasked = this.roomConfig.roomIndex <= 3;
    const tex =
      (useMasked ? NPC_CHAR_TEX_MASKED[def.char] : undefined) ??
      NPC_CHAR_TEX[def.char] ??
      TEXTURE_KEYS.NPC_TOMORI;
    const img = this.add.image(def.x, def.y - 4, tex).setScale(2).setDepth(5);
    this.add
      .ellipse(def.x, def.y + img.displayHeight / 2 - 8, img.displayWidth * 0.72, 12, 0x000000, 0.35)
      .setDepth(4);
    this.npcSprite = img;
    this.tweens.add({
      targets: img,
      y: def.y - 8,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const save = loadSave();
    this.npcTalked = save.talkedNpcs.includes(def.id);
    const marker = this.add
      .image(def.x, def.y - img.displayHeight / 2 - 20, TEXTURE_KEYS.PARTICLE)
      .setTint(0xf0c36a)
      .setScale(0.9)
      .setDepth(20);
    this.npcMarker = marker;
    if (this.npcTalked) {
      marker.setAlpha(0.28);
    } else {
      this.tweens.add({
        targets: marker,
        scale: 1.25,
        duration: 620,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    this.npcPrompt = this.add
      .text(def.x, def.y - img.displayHeight / 2 - 36, '按 E 对话', {
        fontSize: '12px',
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        color: '#fde68a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(21)
      .setVisible(false);
  }

  private updateNpcInteraction(): void {
    if (!this.npcDef || !this.npcPrompt || !this.npcSprite) return;
    const isBossRoom = (this.roomConfig.bosses?.length ?? 0) > 0;
    if (isBossRoom && this.bossFightStarted && !this.doorUnlocked) {
      this.npcPrompt.setVisible(false);
      return;
    }
    const d = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.npcDef.x,
      this.npcDef.y
    );
    const near = d < 86;
    this.npcPrompt.setVisible(near);
    if (near) {
      if (isBossRoom && !this.bossFightStarted) {
        this.npcPrompt.setText('按 E 对话（开始 Boss 战）');
      } else if (this.doorUnlocked && this.npcDef.postLines?.length) {
        this.npcPrompt.setText('按 E 对话（新的剧情）');
      } else {
        this.npcPrompt.setText(this.npcTalked ? '按 E 重温对话' : '按 E 对话');
      }
    }
    if (near && Phaser.Input.Keyboard.JustDown(this.talkKey)) {
      this.openNpcDialogue();
    }
  }

  private openNpcDialogue(): void {
    if (!this.npcDef || this.npcDialogueOpen) return;
    this.npcDialogueOpen = true;
    // After the room / bosses are defeated, switch to the post-victory dialogue.
    this.npcDialogueLines =
      this.doorUnlocked && this.npcDef.postLines && this.npcDef.postLines.length > 0
        ? this.npcDef.postLines
        : this.npcDef.lines;
    this.npcDialogueIndex = 0;
    this.physics.world.pause();
    this.time.paused = true;
    this.buildNpcDialogueUI();
  }

  private buildNpcDialogueUI(): void {
    const W = VIEW_WIDTH;
    const H = VIEW_HEIGHT;
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    this.npcDialogueObjects = [];
    const addObj = <T extends Phaser.GameObjects.GameObject & {
      setScrollFactor?: (x: number, y?: number) => unknown;
      setDepth?: (d: number) => unknown;
    }>(o: T, depth: number): T => {
      if (typeof o.setScrollFactor === 'function') o.setScrollFactor(0);
      if (typeof o.setDepth === 'function') o.setDepth(depth);
      this.npcDialogueObjects.push(o);
      return o;
    };

    // Dark backdrop (also click-to-continue)
    const dim = addObj(this.add.rectangle(W / 2, H / 2, W, H, 0x05020a, 0.62), 480).setInteractive();
    dim.on('pointerdown', () => this.advanceNpcDialogue());

    // ==== Large speaker portraits standing BEHIND the dialogue box ====
    const glowLeft = addObj(
      this.add
        .image(215, 300, TEXTURE_KEYS.DECOR_GLOW)
        .setTint(0x67e8f9)
        .setAlpha(0.12)
        .setScale(2.8)
        .setBlendMode(Phaser.BlendModes.ADD),
      481
    );
    const glowRight = addObj(
      this.add
        .image(745, 300, TEXTURE_KEYS.DECOR_GLOW)
        .setTint(0xf0c36a)
        .setAlpha(0.4)
        .setScale(2.8)
        .setBlendMode(Phaser.BlendModes.ADD),
      481
    );
    this.npcGlowLeft = glowLeft;
    this.npcGlowRight = glowRight;

    const dialogueMasked = this.roomConfig.roomIndex <= 3;
    const sakikoTex = dialogueMasked
      ? TEXTURE_KEYS.PLAYER_CUSTOM_MASKED
      : TEXTURE_KEYS.PLAYER_CUSTOM;
    const sakikoImg = addObj(this.add.image(215, 300, sakikoTex).setScale(8), 482);
    this.npcSakikoImg = sakikoImg;

    let npcTex: string;
    if (this.dialogueMode === 'bossIntro') {
      const firstOther = this.npcDialogueLines.find((l) => l.speaker && l.speaker !== '祥子');
      npcTex = this.speakerTexture(firstOther?.speaker ?? '');
    } else {
      const npcChar = this.npcDef?.char ?? '';
      npcTex =
        (dialogueMasked ? NPC_CHAR_TEX_MASKED[npcChar] : undefined) ??
        NPC_CHAR_TEX[npcChar] ??
        TEXTURE_KEYS.NPC_TOMORI;
    }
    const npcImg = addObj(this.add.image(745, 300, npcTex).setScale(8), 482);
    this.npcNpcImg = npcImg;

    // ==== Dialogue box over the portraits' lower half ====
    const panel = addObj(this.add.graphics(), 483);
    panel.fillStyle(0x140810, 0.97);
    panel.fillRoundedRect(50, 422, 860, 194, 14);
    panel.lineStyle(2, 0xf0c36a, 0.95);
    panel.strokeRoundedRect(50, 422, 860, 194, 14);
    panel.lineStyle(1, 0x8a2c4e, 0.95);
    panel.strokeRoundedRect(56, 428, 848, 182, 9);
    panel.fillStyle(0x2a0f1e, 1);
    panel.fillRoundedRect(88, 404, 180, 32, 8);
    panel.lineStyle(1.5, 0xf0c36a, 0.95);
    panel.strokeRoundedRect(88, 404, 180, 32, 8);

    this.npcNameText = addObj(
      this.add
        .text(178, 420, this.npcDef?.name ?? '', {
          fontSize: '15px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0.5),
      484
    );
    this.npcBodyText = addObj(
      this.add
        .text(92, 462, '', {
          fontSize: '18px',
          fontFamily: font,
          color: '#fdf3dc',
          lineSpacing: 10,
          wordWrap: { width: 776 }
        })
        .setOrigin(0, 0),
      484
    );
    this.npcPageText = addObj(
      this.add
        .text(872, 438, '', {
          fontSize: '12px',
          fontFamily: font,
          color: '#b891a6'
        })
        .setOrigin(1, 0),
      484
    );
    addObj(
      this.add
        .text(872, 588, '按 E / 点击 继续   ·   Esc 关闭', {
          fontSize: '11px',
          fontFamily: font,
          color: '#9a7a8c'
        })
        .setOrigin(1, 0.5),
      484
    );
    this.showNpcLine();
  }

  private showNpcLine(): void {
    const line = this.npcDialogueLines[this.npcDialogueIndex];
    if (!line) return;
    const speaker = line.speaker ?? this.npcDef?.name ?? '';
    const sakikoSpeaks = speaker === '祥子';
    if (this.dialogueMode === 'bossIntro' && !sakikoSpeaks && this.npcNpcImg) {
      this.npcNpcImg.setTexture(this.speakerTexture(speaker));
      this.npcNpcImg.setScale(8);
    }
    this.npcNameText?.setText(speaker);
    this.npcNameText?.setColor(sakikoSpeaks ? '#67e8f9' : '#f0c36a');
    this.npcBodyText?.setText(line.text);
    this.npcPageText?.setText(`${this.npcDialogueIndex + 1} / ${this.npcDialogueLines.length}`);

    // Speaker bright, listener dimmed
    if (this.npcSakikoImg) {
      this.npcSakikoImg.setAlpha(sakikoSpeaks ? 1 : 0.45);
      if (sakikoSpeaks) this.npcSakikoImg.clearTint();
      else this.npcSakikoImg.setTint(0x5a5568);
    }
    if (this.npcNpcImg) {
      this.npcNpcImg.setAlpha(sakikoSpeaks ? 0.45 : 1);
      if (sakikoSpeaks) this.npcNpcImg.setTint(0x5a5568);
      else this.npcNpcImg.clearTint();
    }
    this.npcGlowLeft?.setAlpha(sakikoSpeaks ? 0.55 : 0.1);
    this.npcGlowRight?.setAlpha(sakikoSpeaks ? 0.1 : 0.55);
  }

  private advanceNpcDialogue(): void {
    if (!this.npcDialogueOpen) return;
    this.npcDialogueIndex += 1;
    if (this.npcDialogueIndex >= this.npcDialogueLines.length) {
      this.closeNpcDialogue(true);
    } else {
      this.showNpcLine();
    }
  }

  private speakerTexture(name: string): string {
    const direct = BOSS_SPEAKER_TEX[name];
    if (direct) return direct;
    const firstDef = this.roomConfig.bosses?.[0];
    if (firstDef) {
      const byType: Record<string, string> = {
        nyamu: TEXTURE_KEYS.BOSS,
        mutsumi: TEXTURE_KEYS.ENEMY_CHASER,
        umiri: TEXTURE_KEYS.ENEMY_DASHER,
        uika: TEXTURE_KEYS.ENEMY_SHOOTER
      };
      return byType[firstDef.type] ?? TEXTURE_KEYS.BOSS;
    }
    return TEXTURE_KEYS.BOSS;
  }

  private openBossIntroDialogue(): void {
    const lines = BOSS_INTROS[this.roomConfig.roomIndex];
    if (!lines || lines.length === 0) {
      this.startBossEntrance();
      return;
    }
    this.dialogueMode = 'bossIntro';
    this.npcDialogueOpen = true;
    this.npcDialogueLines = lines;
    this.npcDialogueIndex = 0;
    this.physics.world.pause();
    this.time.paused = true;
    this.buildNpcDialogueUI();
  }

  private closeNpcDialogue(completed: boolean): void {
    if (!this.npcDialogueOpen) return;
    const mode = this.dialogueMode;
    this.dialogueMode = 'npc';
    this.npcDialogueOpen = false;
    for (const o of this.npcDialogueObjects) {
      o.destroy();
    }
    this.npcDialogueObjects = [];
    this.npcNameText = null;
    this.npcBodyText = null;
    this.npcPageText = null;
    this.npcSakikoImg = null;
    this.npcNpcImg = null;
    this.npcGlowLeft = null;
    this.npcGlowRight = null;
    this.time.paused = false;
    this.physics.world.resume();

    if (mode === 'bossIntro') {
      // Esc or finishing the intro both lead into the boss entrance animation.
      this.startBossEntrance();
      return;
    }

    if (completed && this.npcDef) {
      this.npcTalked = true;
      this.npcMarker?.setAlpha(0.28);
      const save = loadSave();
      if (!save.talkedNpcs.includes(this.npcDef.id)) {
        save.talkedNpcs.push(this.npcDef.id);
        writeSave(save);
      }
      const isBossRoom = (this.roomConfig.bosses?.length ?? 0) > 0;
      if (isBossRoom && !this.bossFightStarted) {
        // Pre-boss talk done -> play the showdown dialogue before the boss appears.
        this.openBossIntroDialogue();
      } else {
        const count = save.talkedNpcs.length;
        this.statusText.setText(`剧情推进：已与${this.npcDef.name}对话（${count} / 20）`);
        this.time.delayedCall(2200, () => {
          if (this.statusText.active && this.statusText.text.includes('剧情推进')) {
            this.statusText.setText('');
          }
        });
      }
    }
  }

  private spawnEntranceSparks(x: number, y: number, color: number): void {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const dist = Phaser.Math.Between(50, 110);
      const spark = this.add
        .image(x, y, TEXTURE_KEYS.PARTICLE)
        .setScale(Phaser.Math.FloatBetween(0.8, 1.5))
        .setTint(i % 2 === 0 ? color : 0xf0c36a)
        .setAlpha(0.9)
        .setDepth(231)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        scale: 0.1,
        alpha: 0,
        angle: Phaser.Math.Between(-180, 180),
        duration: Phaser.Math.Between(420, 700),
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy()
      });
    }
  }

  private startBossEntrance(): void {
    if (this.bossFightStarted || this.pendingBossDefs.length === 0) return;
    const defs = this.pendingBossDefs;
    this.pendingBossDefs = [];
    this.bossFightStarted = true;
    this.bossEntranceActive = true;
    this.physics.world.pause();
    const roomW = this.roomConfig.width;
    const roomH = this.roomConfig.height;
    const positions = this.getBossPositions(defs.length, roomW, roomH);
    const W = VIEW_WIDTH;
    const font = '"Microsoft YaHei", "PingFang SC", sans-serif';
    const overlay: Phaser.GameObjects.GameObject[] = [];
    const addOverlay = <T extends Phaser.GameObjects.GameObject & {
      setScrollFactor?: (x: number, y?: number) => unknown;
      setDepth?: (d: number) => unknown;
    }>(o: T, depth: number): T => {
      if (typeof o.setScrollFactor === 'function') o.setScrollFactor(0);
      if (typeof o.setDepth === 'function') o.setDepth(depth);
      overlay.push(o);
      return o;
    };

    // Dark cinematic backdrop + letterbox bars
    const dim = addOverlay(
      this.add.rectangle(W / 2, VIEW_HEIGHT / 2, W, VIEW_HEIGHT, 0x05020a, 0.66).setInteractive(),
      220
    );
    dim.setInteractive();
    const topBar = addOverlay(this.add.rectangle(W / 2, 32, W, 64, 0x09040a, 0.88), 221);
    const bottomBar = addOverlay(
      this.add.rectangle(W / 2, VIEW_HEIGHT - 32, W, 64, 0x09040a, 0.88),
      221
    );
    topBar.setAlpha(0);
    bottomBar.setAlpha(0);
    dim.setAlpha(0);
    this.tweens.add({ targets: dim, alpha: 0.66, duration: 240 });
    this.tweens.add({ targets: topBar, alpha: 0.88, duration: 260 });
    this.tweens.add({ targets: bottomBar, alpha: 0.88, duration: 260 });

    // Boss reveal
    defs.forEach((def, i) => {
      const delay = 180 + i * 130;
      const pos = positions[i];
      const boss = this.spawnBoss(def, pos.x, pos.y);
      boss.setDepth(230);
      boss.setAlpha(0);
      boss.setScale(0.35);
      boss.setAngle(i % 2 === 0 ? -30 : 30);
      boss.y = pos.y - 44;
      boss.grantInvulnerability(2300);

      const glow = this.add
        .image(pos.x, pos.y, TEXTURE_KEYS.DECOR_GLOW)
        .setTint(def.color)
        .setAlpha(0)
        .setScale(0.3)
        .setBlendMode(Phaser.BlendModes.ADD);
      addOverlay(glow, 228);
      this.tweens.add({
        targets: glow,
        alpha: 0.55,
        scale: 3.0,
        duration: 620,
        delay,
        ease: 'Cubic.easeOut'
      });

      this.tweens.add({
        targets: boss,
        alpha: 1,
        y: pos.y,
        angle: 0,
        duration: 520,
        delay,
        ease: 'Cubic.easeOut'
      });
      this.tweens.add({
        targets: boss,
        scaleX: 3.6,
        scaleY: 3.6,
        duration: 420,
        delay,
        ease: 'Back.easeOut',
        onComplete: () => {
          if (!boss.active) return;
          this.tweens.add({
            targets: boss,
            scaleX: 3,
            scaleY: 3,
            duration: 220,
            ease: 'Sine.easeInOut'
          });
        }
      });

      this.time.delayedCall(delay + 60, () => {
        if (!boss.active) return;
        spawnPulseRing(this, pos.x, pos.y, def.color, 18, 130, 480, 229);
        spawnPulseRing(this, pos.x, pos.y, 0xf0c36a, 10, 84, 380, 229);
        this.spawnEntranceSparks(pos.x, pos.y, def.color);
      });
    });

    // Boss name banner
    const bannerName = defs.length === 1 ? defs[0].name : 'Ave Mujica · 全员集结';
    const bannerSub =
      defs.length === 1
        ? 'BOSS APPEARS'
        : defs.map((d) => d.name.split(' ')[0]).join('  ·  ') + '  ·  BOSS APPEARS';
    const nameText = addOverlay(
      this.add
        .text(W / 2, 236, bannerName, {
          fontSize: '34px',
          fontFamily: font,
          color: '#f0c36a',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 6
        })
        .setOrigin(0.5)
        .setAlpha(0),
      231
    );
    nameText.setScale(0.7);
    const subText = addOverlay(
      this.add
        .text(W / 2, 280, bannerSub, {
          fontSize: '14px',
          fontFamily: font,
          color: '#f9a8d4',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 3
        })
        .setOrigin(0.5)
        .setAlpha(0),
      231
    );
    this.tweens.add({
      targets: nameText,
      alpha: 1,
      scale: 1,
      duration: 420,
      delay: 300,
      ease: 'Back.easeOut'
    });
    this.tweens.add({
      targets: subText,
      alpha: 0.95,
      duration: 420,
      delay: 440,
      ease: 'Quad.easeOut'
    });

    // White impact flash + camera shake
    const flash = addOverlay(
      this.add.rectangle(W / 2, VIEW_HEIGHT / 2, W, VIEW_HEIGHT, 0xffffff, 0.5),
      232
    );
    flash.setAlpha(0);
    this.tweens.add({
      targets: flash,
      alpha: { from: 0.5, to: 0 },
      duration: 340,
      delay: 210,
      ease: 'Quad.easeOut'
    });
    this.time.delayedCall(230, () => this.shakeCamera(320, 0.016));
    audioSynth.playDoorUnlock();

    // Fade out overlay, then start the fight
    this.time.delayedCall(1620, () => {
      for (const o of overlay) {
        this.tweens.add({
          targets: o,
          alpha: 0,
          duration: 280,
          onComplete: () => o.destroy()
        });
      }
    });
    this.time.delayedCall(1920, () => {
      for (const o of overlay) {
        if (o.active) o.destroy();
      }
      // Sync every boss's AI clock to the true battle start and give a short grace period
      for (const boss of this.bosses) {
        if (!boss.active) continue;
        boss.setScale(3);
        boss.setAngle(0);
        boss.setAlpha(1);
        boss.setDepth(10);
        boss.resetActionTimers(1400);
        boss.grantInvulnerability(1400);
      }
      this.bossEntranceActive = false;
      this.physics.world.resume();
      this.rebuildBossHud();
      const names =
        defs.length === 1
          ? defs[0].name.split(' ')[0]
          : defs.map((d) => d.name.split(' ')[0]).join('、');
      this.statusText.setText(`${names} 现身！Boss 战开始！`);
      this.time.delayedCall(2000, () => {
        if (this.statusText.active && this.statusText.text.includes('Boss 战开始')) {
          this.statusText.setText('');
        }
      });
    });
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
    const danger = hp > 0 && hp <= 1;
    this.hpHearts.setAlpha(danger ? 0.6 + 0.4 * Math.sin(time / 110) : 1);
    this.hpText.setColor(danger ? '#fb7185' : '#f5d7c2');
    const signature = `${hp}/${maxHp}`;
    if (signature !== this.hpSignature) {
      this.hpSignature = signature;
      this.redrawHp();
    }

    this.roomText.setText(`房间 ${this.roomConfig.roomIndex} / ${this.roomConfig.totalRooms}`);
    const activeCount = this.enemies.countActive(true) + this.bosses.filter((b) => b.active).length;
    this.enemyCountText.setText(`敌人 ${activeCount}`);

    const progress = this.player.getDashCooldownProgress(time);
    const ready = progress >= 1;
    this.dashBarFill.width = 150 * progress;
    this.dashBarFill.fillColor = ready ? 0xf0c36a : 0x9d3b5c;
    this.dashBarFill.setAlpha(ready ? 0.8 + 0.2 * Math.sin(time / 180) : 0.85);
    this.dashReadyText.setText(ready ? '就绪' : `${Math.round(progress * 100)}%`);
    this.dashReadyText.setColor(ready ? '#f0c36a' : '#9a7a8c');

    for (const entry of this.bossHudEntries) {
      const g = entry.fill;
      g.clear();
      const boss = entry.boss;
      if (!boss.active) {
        entry.phaseText?.setText('');
        continue;
      }
      const ratio = Phaser.Math.Clamp(boss.hp / boss.maxHp, 0, 1);
      entry.ghost += (ratio - entry.ghost) * 0.045;
      if (Math.abs(ratio - entry.ghost) < 0.002) {
        entry.ghost = ratio;
      }
      const { bx, by, bw, bh } = entry;
      const ghostW = bw * entry.ghost;
      if (ghostW > 0) {
        g.fillStyle(0xfde68a, 0.55);
        g.fillRect(bx, by, ghostW, bh);
      }
      const w = bw * ratio;
      const p2 = boss.isPhaseTwo();
      if (w > 0) {
        g.fillStyle(boss.color, 1);
        g.fillRect(bx, by, w, bh);
        const strip = Math.max(2, Math.floor(bh / 3));
        g.fillStyle(0xffffff, 0.28);
        g.fillRect(bx, by, w, strip);
        g.fillStyle(0x000000, 0.25);
        g.fillRect(bx, by + bh - strip, w, strip);
        if (p2) {
          g.fillStyle(0xffffff, 0.1 + 0.08 * Math.sin(time / 150));
          g.fillRect(bx, by, w, bh);
        }
        if (ratio < 0.25) {
          g.fillStyle(0xffffff, 0.08 + 0.1 * Math.sin(time / 80));
          g.fillRect(bx, by, w, bh);
        }
        g.fillStyle(0xffffff, 0.92);
        g.fillRect(bx + Math.max(0, w - 2), by, 2, bh);
      }
      g.fillStyle(0x240b16, 0.55);
      for (let i = 1; i < 10; i++) {
        if (i === 5) continue;
        g.fillRect(Math.round(bx + (bw * i) / 10), by, 1, bh);
      }
      // Halfway phase-two marker only while this boss still has a phase transition ahead
      if (!this.bossMulti && !boss.phase2Triggered) {
        g.lineStyle(2, 0xfde68a, 0.9);
        g.lineBetween(bx + bw / 2, by - 2, bx + bw / 2, by + bh + 2);
      }
      if (entry.phaseText) {
        if (p2) {
          entry.phaseText.setText('第二阶段  ·  面具崩坏');
          entry.phaseText.setColor('#fb7185');
        } else {
          entry.phaseText.setText('第一阶段  ·  假面舞会');
          entry.phaseText.setColor('#f0c36a');
        }
      }
    }
  }
}
