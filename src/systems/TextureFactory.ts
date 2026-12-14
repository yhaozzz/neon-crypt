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
  width: number,
  height: number,
  style: ChibiStyle
): void {
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  const s = width / 48; // base logical canvas: 48x60

  ctx.save();
  ctx.scale(s, s);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(24, 56, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing back hair
  ctx.fillStyle = style.hairShade;
  ctx.beginPath();
  ctx.moveTo(12, 16);
  ctx.quadraticCurveTo(8, 34, 11, 46);
  ctx.lineTo(37, 46);
  ctx.quadraticCurveTo(40, 34, 36, 16);
  ctx.closePath();
  ctx.fill();

  // Legs & knee-high socks
  ctx.fillStyle = '#ffe9dc';
  ctx.fillRect(18, 44, 4, 5);
  ctx.fillRect(26, 44, 4, 5);
  ctx.fillStyle = '#111827';
  ctx.fillRect(18, 47, 4, 6);
  ctx.fillRect(26, 47, 4, 6);
  // Shoes
  ctx.fillStyle = style.trimColor;
  ctx.beginPath();
  ctx.roundRect(17, 52, 6, 3.5, 1.5);
  ctx.roundRect(25, 52, 6, 3.5, 1.5);
  ctx.fill();

  // Arms & puffed sleeves
  ctx.fillStyle = style.outfitColor;
  ctx.beginPath();
  ctx.ellipse(14, 32, 3.5, 4.5, 0.3, 0, Math.PI * 2);
  ctx.ellipse(34, 32, 3.5, 4.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9dc';
  ctx.beginPath();
  ctx.arc(12.5, 36.5, 2.2, 0, Math.PI * 2);
  ctx.arc(35.5, 36.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Gothic layered dress (bodice + pleated skirt)
  ctx.fillStyle = style.outfitColor;
  ctx.beginPath();
  ctx.moveTo(17, 27);
  ctx.lineTo(31, 27);
  ctx.lineTo(35, 45);
  ctx.lineTo(13, 45);
  ctx.closePath();
  ctx.fill();

  // Skirt pleats & lace trim
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(20, 35);
  ctx.lineTo(18, 45);
  ctx.moveTo(24, 35);
  ctx.lineTo(24, 45);
  ctx.moveTo(28, 35);
  ctx.lineTo(30, 45);
  ctx.stroke();

  ctx.fillStyle = style.trimColor;
  ctx.fillRect(13.5, 43, 21, 2);
  // Waist belt & chest gem
  ctx.fillRect(17, 33, 14, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(24, 27);
  ctx.lineTo(21, 31);
  ctx.lineTo(27, 31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = style.trimColor;
  ctx.beginPath();
  ctx.arc(24, 29.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#ffe9dc';
  ctx.beginPath();
  ctx.arc(24, 18, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // Blush
  ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
  ctx.beginPath();
  ctx.ellipse(17.5, 20.5, 2.4, 1.3, 0, 0, Math.PI * 2);
  ctx.ellipse(30.5, 20.5, 2.4, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive anime eyes (iris + pupil + eyelashes + double highlight)
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.ellipse(19.5, 18.5, 2.6, 3.2, 0, 0, Math.PI * 2);
  ctx.ellipse(28.5, 18.5, 2.6, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = style.eyeColor;
  ctx.beginPath();
  ctx.ellipse(19.5, 19, 2.0, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(28.5, 19, 2.0, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(20.3, 17.5, 1.0, 0, Math.PI * 2);
  ctx.arc(29.3, 17.5, 1.0, 0, Math.PI * 2);
  ctx.arc(18.7, 20.2, 0.5, 0, Math.PI * 2);
  ctx.arc(27.7, 20.2, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Front hair / bangs
  ctx.fillStyle = style.hairColor;
  ctx.beginPath();
  ctx.arc(24, 14.5, 11.5, Math.PI, Math.PI * 2);
  ctx.lineTo(35.5, 18);
  ctx.lineTo(31, 14);
  ctx.lineTo(27.5, 18.5);
  ctx.lineTo(24, 14);
  ctx.lineTo(20.5, 18.5);
  ctx.lineTo(17, 14);
  ctx.lineTo(12.5, 18);
  ctx.closePath();
  ctx.fill();

  // Hair shine
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(24, 13, 7.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Side hair strands
  ctx.fillStyle = style.hairColor;
  ctx.beginPath();
  ctx.roundRect(11.5, 14, 4, 18, 2);
  ctx.roundRect(32.5, 14, 4, 18, 2);
  ctx.fill();

  // Optional black ribbon (Protagonist)
  if (style.hasRibbon) {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(13, 11);
    ctx.lineTo(7.5, 7.5);
    ctx.lineTo(7.5, 14.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(35, 11);
    ctx.lineTo(40.5, 7.5);
    ctx.lineTo(40.5, 14.5);
    ctx.closePath();
    ctx.fill();
  }

  // Optional red beret (Boss)
  if (style.hasBeret) {
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.ellipse(25, 6, 10, 4.2, -0.15, 0, Math.PI * 2);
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
  drawChibi(scene, TEXTURE_KEYS.PLAYER, 48, 60, {
    hairColor: '#7dd3fc',
    hairShade: '#38bdf8',
    eyeColor: '#eab308',
    outfitColor: '#1e1b2e',
    trimColor: '#e11d48',
    hasRibbon: true
  });

  // Enemy Chaser: Blonde-haired chibi
  drawChibi(scene, TEXTURE_KEYS.ENEMY_CHASER, 48, 60, {
    hairColor: '#fde047',
    hairShade: '#eab308',
    eyeColor: '#9333ea',
    outfitColor: '#1f2937',
    trimColor: '#f43f5e'
  });

  // Enemy Shooter: Purple-haired chibi
  drawChibi(scene, TEXTURE_KEYS.ENEMY_SHOOTER, 48, 60, {
    hairColor: '#c084fc',
    hairShade: '#9333ea',
    eyeColor: '#7e22ce',
    outfitColor: '#18181b',
    trimColor: '#a855f7'
  });

  // Enemy Dasher: Dark-haired chibi
  drawChibi(scene, TEXTURE_KEYS.ENEMY_DASHER, 48, 60, {
    hairColor: '#374151',
    hairShade: '#1f2937',
    eyeColor: '#0284c7',
    outfitColor: '#1e1b2e',
    trimColor: '#dc2626'
  });

  // Boss: Silver-haired gothic chibi with red beret (72x90)
  drawChibi(scene, TEXTURE_KEYS.BOSS, 72, 90, {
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
