import Phaser from 'phaser';

export const TEXTURE_KEYS = {
  PLAYER: 'tex_player',
  PLAYER_BULLET: 'tex_player_bullet',
  ENEMY_BULLET: 'tex_enemy_bullet',
  ENEMY_CHASER: 'tex_enemy_chaser',
  ENEMY_SHOOTER: 'tex_enemy_shooter',
  ENEMY_DASHER: 'tex_enemy_dasher',
  BOSS: 'tex_boss',
  FLOOR_TILE: 'tex_floor_tile',
  WALL_TILE: 'tex_wall_tile',
  PILLAR: 'tex_pillar',
  EXIT_DOOR: 'tex_exit_door',
  PARTICLE: 'tex_particle'
} as const;

export function createProceduralTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURE_KEYS.PLAYER)) {
    return;
  }

  // Player: crisp cyan diamond/ship-like core (28x28)
  const playerGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  playerGfx.fillStyle(0x22d3ee, 1);
  playerGfx.lineStyle(2, 0xe0f2fe, 1);
  playerGfx.beginPath();
  playerGfx.moveTo(26, 14);
  playerGfx.lineTo(6, 4);
  playerGfx.lineTo(10, 14);
  playerGfx.lineTo(6, 24);
  playerGfx.closePath();
  playerGfx.fillPath();
  playerGfx.strokePath();
  playerGfx.generateTexture(TEXTURE_KEYS.PLAYER, 28, 28);
  playerGfx.destroy();

  // Player Bullet: glowing cyan-white bolt (12x6)
  const pBulletGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  pBulletGfx.fillStyle(0x67e8f9, 1);
  pBulletGfx.fillRoundedRect(0, 0, 12, 6, 3);
  pBulletGfx.fillStyle(0xffffff, 1);
  pBulletGfx.fillRoundedRect(3, 1.5, 6, 3, 1.5);
  pBulletGfx.generateTexture(TEXTURE_KEYS.PLAYER_BULLET, 12, 6);
  pBulletGfx.destroy();

  // Enemy Bullet: crimson orb (10x10)
  const eBulletGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  eBulletGfx.fillStyle(0xf43f5e, 1);
  eBulletGfx.fillCircle(5, 5, 5);
  eBulletGfx.fillStyle(0xfecdd3, 1);
  eBulletGfx.fillCircle(5, 5, 2);
  eBulletGfx.generateTexture(TEXTURE_KEYS.ENEMY_BULLET, 10, 10);
  eBulletGfx.destroy();

  // Floor Tile: dark slate with subtle grid (32x32)
  const floorGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  floorGfx.fillStyle(0x131724, 1);
  floorGfx.fillRect(0, 0, 32, 32);
  floorGfx.lineStyle(1, 0x1e2538, 0.7);
  floorGfx.strokeRect(0, 0, 32, 32);
  floorGfx.generateTexture(TEXTURE_KEYS.FLOOR_TILE, 32, 32);
  floorGfx.destroy();

  // Wall Tile: neon-edged dark block (32x32)
  const wallGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  wallGfx.fillStyle(0x1e293b, 1);
  wallGfx.fillRect(0, 0, 32, 32);
  wallGfx.lineStyle(2, 0x334155, 1);
  wallGfx.strokeRect(1, 1, 30, 30);
  wallGfx.generateTexture(TEXTURE_KEYS.WALL_TILE, 32, 32);
  wallGfx.destroy();

  // Pillar / Obstacle (32x32)
  const pillarGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  pillarGfx.fillStyle(0x283548, 1);
  pillarGfx.fillRoundedRect(2, 2, 28, 28, 4);
  pillarGfx.lineStyle(2, 0x475569, 1);
  pillarGfx.strokeRoundedRect(2, 2, 28, 28, 4);
  pillarGfx.generateTexture(TEXTURE_KEYS.PILLAR, 32, 32);
  pillarGfx.destroy();

  // Particle (6x6)
  const partGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  partGfx.fillStyle(0xffffff, 1);
  partGfx.fillCircle(3, 3, 3);
  partGfx.generateTexture(TEXTURE_KEYS.PARTICLE, 6, 6);
  partGfx.destroy();

  // Enemy Chaser: crimson-orange diamond (26x26)
  const chaserGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  chaserGfx.fillStyle(0xf97316, 1);
  chaserGfx.lineStyle(2, 0xfed7aa, 1);
  chaserGfx.beginPath();
  chaserGfx.moveTo(13, 2);
  chaserGfx.lineTo(24, 13);
  chaserGfx.lineTo(13, 24);
  chaserGfx.lineTo(2, 13);
  chaserGfx.closePath();
  chaserGfx.fillPath();
  chaserGfx.strokePath();
  chaserGfx.generateTexture(TEXTURE_KEYS.ENEMY_CHASER, 26, 26);
  chaserGfx.destroy();

  // Enemy Shooter: purple hexagon (28x28)
  const shooterGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  shooterGfx.fillStyle(0xa855f7, 1);
  shooterGfx.lineStyle(2, 0xe9d5ff, 1);
  shooterGfx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const px = 14 + Math.cos(angle) * 11;
    const py = 14 + Math.sin(angle) * 11;
    if (i === 0) shooterGfx.moveTo(px, py);
    else shooterGfx.lineTo(px, py);
  }
  shooterGfx.closePath();
  shooterGfx.fillPath();
  shooterGfx.strokePath();
  shooterGfx.generateTexture(TEXTURE_KEYS.ENEMY_SHOOTER, 28, 28);
  shooterGfx.destroy();

  // Enemy Dasher: amber sharp triangle (26x26)
  const dasherGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  dasherGfx.fillStyle(0xeab308, 1);
  dasherGfx.lineStyle(2, 0xfef08a, 1);
  dasherGfx.beginPath();
  dasherGfx.moveTo(24, 13);
  dasherGfx.lineTo(4, 4);
  dasherGfx.lineTo(8, 13);
  dasherGfx.lineTo(4, 22);
  dasherGfx.closePath();
  dasherGfx.fillPath();
  dasherGfx.strokePath();
  dasherGfx.generateTexture(TEXTURE_KEYS.ENEMY_DASHER, 26, 26);
  dasherGfx.destroy();

  // Exit Door: glowing portal (48x24)
  const doorGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  doorGfx.fillStyle(0x10b981, 0.85);
  doorGfx.fillRoundedRect(0, 0, 48, 24, 6);
  doorGfx.lineStyle(2, 0x6ee7b7, 1);
  doorGfx.strokeRoundedRect(1, 1, 46, 22, 6);
  doorGfx.generateTexture(TEXTURE_KEYS.EXIT_DOOR, 48, 24);
  doorGfx.destroy();

  // Boss: large crimson-magenta octagon core (52x52)
  const bossGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  bossGfx.fillStyle(0xe11d48, 1);
  bossGfx.lineStyle(3, 0xfda4af, 1);
  bossGfx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i;
    const px = 26 + Math.cos(angle) * 22;
    const py = 26 + Math.sin(angle) * 22;
    if (i === 0) bossGfx.moveTo(px, py);
    else bossGfx.lineTo(px, py);
  }
  bossGfx.closePath();
  bossGfx.fillPath();
  bossGfx.strokePath();
  bossGfx.fillStyle(0x4c0519, 1);
  bossGfx.fillCircle(26, 26, 9);
  bossGfx.generateTexture(TEXTURE_KEYS.BOSS, 52, 52);
  bossGfx.destroy();
}
