import Phaser from 'phaser';

/** Spawns a fading silhouette copy of a sprite (used for dashes / quick turns). */
export function spawnAfterimage(
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Sprite,
  tint = 0xa5f3fc,
  alpha = 0.45,
  lifespan = 190
): void {
  if (!sprite.active && !sprite.visible) return;
  const ghost = scene.add.image(sprite.x, sprite.y, sprite.texture.key);
  ghost.setOrigin(sprite.originX, sprite.originY);
  ghost.setScale(sprite.scaleX, sprite.scaleY);
  ghost.setFlipX(sprite.flipX);
  ghost.setAngle(sprite.angle);
  ghost.setTint(tint);
  ghost.setAlpha(alpha);
  ghost.setDepth(sprite.depth - 1);
  // Preserve frame crop (spritesheet frames are not used, but safe to copy).
  if (sprite.frame) {
    ghost.setFrame(sprite.frame.name);
  }

  scene.tweens.add({
    targets: ghost,
    alpha: 0,
    scaleX: sprite.scaleX * 0.86,
    scaleY: sprite.scaleY * 0.86,
    duration: lifespan,
    ease: 'Quad.easeOut',
    onComplete: () => ghost.destroy()
  });
}

/** Four-point additive muzzle flash burst oriented along `angleRad`. */
export function spawnMuzzleFlash(
  scene: Phaser.Scene,
  x: number,
  y: number,
  angleRad: number,
  color = 0x67e8f9,
  length = 28,
  depth = 60
): void {
  const core = scene.add.circle(x, y, 5, color, 0.95).setDepth(depth);
  core.setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({
    targets: core,
    scale: 2.3,
    alpha: 0,
    duration: 90,
    ease: 'Quad.easeOut',
    onComplete: () => core.destroy()
  });

  const long = scene.add
    .rectangle(x, y, length, 3, 0xffffff, 0.95)
    .setRotation(angleRad)
    .setDepth(depth)
    .setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({
    targets: long,
    scaleX: 1.9,
    scaleY: 0.3,
    alpha: 0,
    duration: 110,
    ease: 'Quad.easeOut',
    onComplete: () => long.destroy()
  });

  const short = scene.add
    .rectangle(x, y, length * 0.55, 2, color, 0.85)
    .setRotation(angleRad + Math.PI / 2)
    .setDepth(depth)
    .setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({
    targets: short,
    scaleX: 1.6,
    scaleY: 0.3,
    alpha: 0,
    duration: 90,
    ease: 'Quad.easeOut',
    onComplete: () => short.destroy()
  });
}

/** Expanding ring shockwave for dash starts, boss telegraphs and attack releases. */
export function spawnPulseRing(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  startRadius: number,
  endRadius: number,
  duration = 260,
  depth = 40
): void {
  const ring = scene.add.circle(x, y, 20, color, 0);
  ring.setStrokeStyle(2, color, 0.9);
  ring.setDepth(depth);
  ring.setBlendMode(Phaser.BlendModes.ADD);
  ring.setScale(startRadius / 20);

  scene.tweens.add({
    targets: ring,
    scale: endRadius / 20,
    alpha: 0,
    duration,
    ease: 'Quad.easeOut',
    onComplete: () => ring.destroy()
  });
}

/** Swinging crescent slash arc used for Sakiko's instrument-throw motion. */
export function spawnThrowArc(
  scene: Phaser.Scene,
  x: number,
  y: number,
  angleRad: number,
  color = 0xf0c36a,
  radius = 30,
  depth = 60
): void {
  const arc = scene.add.graphics({ x, y });
  arc.setDepth(depth);
  arc.setBlendMode(Phaser.BlendModes.ADD);
  arc.lineStyle(3, 0xffffff, 0.9);
  arc.beginPath();
  arc.arc(0, 0, radius, angleRad - 1.15, angleRad + 0.35, false);
  arc.strokePath();
  arc.lineStyle(2, color, 0.9);
  arc.beginPath();
  arc.arc(0, 0, radius - 6, angleRad - 0.95, angleRad + 0.2, false);
  arc.strokePath();

  scene.tweens.add({
    targets: arc,
    alpha: 0,
    scale: 1.28,
    duration: 180,
    ease: 'Quad.easeOut',
    onComplete: () => arc.destroy()
  });
}

/** Cubic ease-out used for procedural squash & stretch recovery. */
export function easeOutCubic(p: number): number {
  const c = Phaser.Math.Clamp(p, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}
