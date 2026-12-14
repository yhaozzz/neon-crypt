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

interface ChibiStyle {
  hairColor: string;
  hairShade: string;
  eyeColor: string;
  outfitColor: string;
  trimColor: string;
  hasRibbon?: boolean;
  hasBeret?: boolean;
}

function drawChibi(
  scene: Phaser.Scene,
  key: string,
  size: number,
  style: ChibiStyle
): void {
  const canvasTex = scene.textures.createCanvas(key, size, size);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  const s = size / 40; // scale factor relative to 40x40

  ctx.save();
  ctx.scale(s, s);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(20, 36, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back hair
  ctx.fillStyle = style.hairShade;
  ctx.beginPath();
  ctx.roundRect(8, 10, 24, 22, 10);
  ctx.fill();

  // Gothic dress / body
  ctx.fillStyle = style.outfitColor;
  ctx.beginPath();
  ctx.moveTo(13, 24);
  ctx.lineTo(27, 24);
  ctx.lineTo(30, 35);
  ctx.lineTo(10, 35);
  ctx.closePath();
  ctx.fill();

  // Dress trim / collar
  ctx.fillStyle = style.trimColor;
  ctx.fillRect(15, 24, 10, 3);
  ctx.fillRect(12, 33, 16, 2);

  // Face
  ctx.fillStyle = '#ffe9dc';
  ctx.beginPath();
  ctx.arc(20, 17, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Blush
  ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
  ctx.beginPath();
  ctx.ellipse(14.5, 19.5, 2.2, 1.2, 0, 0, Math.PI * 2);
  ctx.ellipse(25.5, 19.5, 2.2, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = style.eyeColor;
  ctx.beginPath();
  ctx.ellipse(16, 17.5, 2.1, 2.7, 0, 0, Math.PI * 2);
  ctx.ellipse(24, 17.5, 2.1, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye highlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(16.7, 16.5, 0.9, 0, Math.PI * 2);
  ctx.arc(24.7, 16.5, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Front hair / bangs
  ctx.fillStyle = style.hairColor;
  ctx.beginPath();
  ctx.arc(20, 14, 10.5, Math.PI, Math.PI * 2);
  ctx.lineTo(30.5, 17);
  ctx.lineTo(26, 13.5);
  ctx.lineTo(23, 17.5);
  ctx.lineTo(20, 13.5);
  ctx.lineTo(17, 17.5);
  ctx.lineTo(14, 13.5);
  ctx.lineTo(9.5, 17);
  ctx.closePath();
  ctx.fill();

  // Side hair strands
  ctx.fillStyle = style.hairColor;
  ctx.beginPath();
  ctx.roundRect(8.5, 13, 3.8, 16, 2);
  ctx.roundRect(27.7, 13, 3.8, 16, 2);
  ctx.fill();

  // Optional black ribbon (Blue-haired protagonist)
  if (style.hasRibbon) {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(10, 11);
    ctx.lineTo(6, 8);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(30, 11);
    ctx.lineTo(34, 8);
    ctx.lineTo(34, 14);
    ctx.closePath();
    ctx.fill();
  }

  // Optional red beret (Boss)
  if (style.hasBeret) {
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.ellipse(21, 6.5, 9, 4, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
  canvasTex.refresh();
}

export function createProceduralTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURE_KEYS.PLAYER)) {
    return;
  }

  // Protagonist: Blue-haired gothic chibi (Oblivionis-inspired)
  drawChibi(scene, TEXTURE_KEYS.PLAYER, 40, {
    hairColor: '#7dd3fc',
    hairShade: '#38bdf8',
    eyeColor: '#eab308',
    outfitColor: '#1e1b2e',
    trimColor: '#e11d48',
    hasRibbon: true
  });

  // Enemy Chaser: Blonde-haired chibi
  drawChibi(scene, TEXTURE_KEYS.ENEMY_CHASER, 40, {
    hairColor: '#fde047',
    hairShade: '#eab308',
    eyeColor: '#9333ea',
    outfitColor: '#1f2937',
    trimColor: '#f43f5e'
  });

  // Enemy Shooter: Purple-haired chibi
  drawChibi(scene, TEXTURE_KEYS.ENEMY_SHOOTER, 40, {
    hairColor: '#c084fc',
    hairShade: '#9333ea',
    eyeColor: '#7e22ce',
    outfitColor: '#18181b',
    trimColor: '#a855f7'
  });

  // Enemy Dasher: Dark-haired chibi
  drawChibi(scene, TEXTURE_KEYS.ENEMY_DASHER, 40, {
    hairColor: '#374151',
    hairShade: '#1f2937',
    eyeColor: '#0284c7',
    outfitColor: '#1e1b2e',
    trimColor: '#dc2626'
  });

  // Boss: Silver-haired gothic chibi with red beret (64x64)
  drawChibi(scene, TEXTURE_KEYS.BOSS, 64, {
    hairColor: '#e2e8f0',
    hairShade: '#94a3b8',
    eyeColor: '#e11d48',
    outfitColor: '#111827',
    trimColor: '#be123c',
    hasBeret: true
  });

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

  // Exit Door: glowing portal (48x24)
  const doorGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  doorGfx.fillStyle(0x10b981, 0.85);
  doorGfx.fillRoundedRect(0, 0, 48, 24, 6);
  doorGfx.lineStyle(2, 0x6ee7b7, 1);
  doorGfx.strokeRoundedRect(1, 1, 46, 22, 6);
  doorGfx.generateTexture(TEXTURE_KEYS.EXIT_DOOR, 48, 24);
  doorGfx.destroy();
}
