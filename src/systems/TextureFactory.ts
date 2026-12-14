import Phaser from 'phaser';

export const TEXTURE_KEYS = {
  PLAYER: 'tex_player',
  PLAYER_WALK1: 'tex_player_walk1',
  PLAYER_WALK2: 'tex_player_walk2',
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

interface PixelChibiStyle {
  hair: string;
  hairShade: string;
  hairLight: string;
  eye: string;
  outfit: string;
  trim: string;
  hasRibbon?: boolean;
  hasBeret?: boolean;
}

/**
 * Draws a crisp 24x30 pixel-art chibi scaled cleanly by `pixelScale` (e.g. 2 -> 48x60).
 * step: 0 = idle, 1 = left step, 2 = right step
 */
function drawPixelChibi(
  scene: Phaser.Scene,
  key: string,
  pixelScale: number,
  style: PixelChibiStyle,
  step: 0 | 1 | 2 = 0
): void {
  const gw = 24;
  const gh = 30;
  const canvasTex = scene.textures.createCanvas(key, gw * pixelScale, gh * pixelScale);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * pixelScale, y * pixelScale, w * pixelScale, h * pixelScale);
  };

  const bobY = step === 0 ? 0 : -1;
  const hairSway = step === 1 ? -1 : step === 2 ? 1 : 0;

  // Shadow
  px(6, 28, 12, 2, 'rgba(0,0,0,0.4)');

  // Back hair (pixelated)
  px(5 + hairSway, 7 + bobY, 14, 15, style.hairShade);
  px(4 + hairSway, 10 + bobY, 16, 10, style.hairShade);

  // Legs & knee-high socks (animated by step)
  const leftLegY = step === 1 ? 23 : 24;
  const rightLegY = step === 2 ? 23 : 24;
  px(8, leftLegY, 2, 2, '#ffe4d6');
  px(14, rightLegY, 2, 2, '#ffe4d6');
  px(8, leftLegY + 1, 2, 2, '#111827');
  px(14, rightLegY + 1, 2, 2, '#111827');
  // Shoes
  px(7, leftLegY + 3, 3, 1, style.trim);
  px(14, rightLegY + 3, 3, 1, style.trim);

  // Gothic dress (bodice + pleated skirt)
  px(8, 15 + bobY, 8, 5, style.outfit);
  px(6, 19 + bobY, 12, 5, style.outfit);
  // Skirt pleats & trim
  px(8, 20 + bobY, 1, 4, 'rgba(255,255,255,0.2)');
  px(12, 20 + bobY, 1, 4, 'rgba(255,255,255,0.2)');
  px(15, 20 + bobY, 1, 4, 'rgba(255,255,255,0.2)');
  px(6, 23 + bobY, 12, 1, style.trim);
  // Collar & chest gem
  px(10, 15 + bobY, 4, 2, '#f8fafc');
  px(11, 16 + bobY, 2, 1, style.trim);

  // Arms (swinging with step)
  const leftArmY = step === 2 ? 16 : 17;
  const rightArmY = step === 1 ? 16 : 17;
  px(5, leftArmY + bobY, 2, 3, style.outfit);
  px(5, leftArmY + 3 + bobY, 2, 1, '#ffe4d6');
  px(17, rightArmY + bobY, 2, 3, style.outfit);
  px(17, rightArmY + 3 + bobY, 2, 1, '#ffe4d6');

  // Face
  px(7, 6 + bobY, 10, 9, '#ffe4d6');
  px(6, 8 + bobY, 12, 6, '#ffe4d6');

  // Blush
  px(7, 12 + bobY, 2, 1, '#f472b6');
  px(15, 12 + bobY, 2, 1, '#f472b6');

  // Pixel anime eyes
  px(8, 10 + bobY, 2, 3, '#1f2937');
  px(14, 10 + bobY, 2, 3, '#1f2937');
  px(8, 11 + bobY, 2, 2, style.eye);
  px(14, 11 + bobY, 2, 2, style.eye);
  // Eye catchlights
  px(9, 10 + bobY, 1, 1, '#ffffff');
  px(15, 10 + bobY, 1, 1, '#ffffff');

  // Hair crown & bangs
  px(6, 3 + bobY, 12, 4, style.hair);
  px(5, 5 + bobY, 14, 3, style.hair);
  // Bangs teeth
  px(6, 8 + bobY, 2, 2, style.hair);
  px(10, 8 + bobY, 2, 1, style.hair);
  px(13, 8 + bobY, 2, 2, style.hair);
  px(16, 8 + bobY, 2, 2, style.hair);
  // Hair highlight
  px(8, 4 + bobY, 8, 1, style.hairLight);

  // Side hair strands
  px(5, 8 + bobY, 2, 8, style.hair);
  px(17, 8 + bobY, 2, 8, style.hair);

  // Black ribbons (Protagonist)
  if (style.hasRibbon) {
    px(3, 5 + bobY, 2, 2, '#111827');
    px(4, 6 + bobY, 1, 1, style.trim);
    px(19, 5 + bobY, 2, 2, '#111827');
    px(19, 6 + bobY, 1, 1, style.trim);
  }

  // Red beret (Boss)
  if (style.hasBeret) {
    px(7, 1 + bobY, 10, 3, '#be123c');
    px(9, 0 + bobY, 6, 1, '#fda4af');
  }

  canvasTex.refresh();
}

export function createProceduralTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURE_KEYS.PLAYER)) {
    return;
  }

  const playerStyle: PixelChibiStyle = {
    hair: '#7dd3fc',
    hairShade: '#38bdf8',
    hairLight: '#e0f2fe',
    eye: '#eab308',
    outfit: '#1e1b2e',
    trim: '#e11d48',
    hasRibbon: true
  };

  // Protagonist: 3 pixel-art frames (idle, walk1, walk2)
  drawPixelChibi(scene, TEXTURE_KEYS.PLAYER, 2, playerStyle, 0);
  drawPixelChibi(scene, TEXTURE_KEYS.PLAYER_WALK1, 2, playerStyle, 1);
  drawPixelChibi(scene, TEXTURE_KEYS.PLAYER_WALK2, 2, playerStyle, 2);

  // Enemy Chaser: Blonde-haired pixel chibi
  drawPixelChibi(scene, TEXTURE_KEYS.ENEMY_CHASER, 2, {
    hair: '#fde047',
    hairShade: '#eab308',
    hairLight: '#fef9c3',
    eye: '#9333ea',
    outfit: '#1f2937',
    trim: '#f43f5e'
  });

  // Enemy Shooter: Purple-haired pixel chibi
  drawPixelChibi(scene, TEXTURE_KEYS.ENEMY_SHOOTER, 2, {
    hair: '#c084fc',
    hairShade: '#9333ea',
    hairLight: '#f3e8ff',
    eye: '#7e22ce',
    outfit: '#18181b',
    trim: '#a855f7'
  });

  // Enemy Dasher: Dark-haired pixel chibi
  drawPixelChibi(scene, TEXTURE_KEYS.ENEMY_DASHER, 2, {
    hair: '#4b5563',
    hairShade: '#1f2937',
    hairLight: '#9ca3af',
    eye: '#0284c7',
    outfit: '#1e1b2e',
    trim: '#dc2626'
  });

  // Boss: Silver-haired pixel chibi with red beret (3x pixel scale -> 72x90)
  drawPixelChibi(scene, TEXTURE_KEYS.BOSS, 3, {
    hair: '#e2e8f0',
    hairShade: '#94a3b8',
    hairLight: '#ffffff',
    eye: '#e11d48',
    outfit: '#111827',
    trim: '#be123c',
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
