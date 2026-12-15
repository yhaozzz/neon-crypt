import Phaser from 'phaser';
import { spawnPulseRing } from '../systems/animations';
import { TEXTURE_KEYS } from '../systems/textureFactory';

export interface ShatterOptions {
  color: number;
  accent?: number;
  rings?: boolean;
  cracks?: boolean;
  shardCount?: number;
  depth?: number;
  scale?: number;
}

/** Reusable shatter burst: shock rings, floor cracks and flying shards. */
export function spawnShatterBurst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  opts: ShatterOptions
): void {
  const accent = opts.accent ?? 0xf0c36a;
  const depth = opts.depth ?? 44;
  const size = opts.scale ?? 1;
  if (opts.rings !== false) {
    spawnPulseRing(scene, x, y, opts.color, 12 * size, 68 * size, 340, depth);
    spawnPulseRing(scene, x, y, accent, 6 * size, 38 * size, 250, depth);
    spawnPulseRing(scene, x, y, 0xd1fae5, 4 * size, 22 * size, 180, depth);
  }
  if (opts.cracks !== false) {
    const crack = scene.add.graphics().setDepth(depth - 39);
    crack.lineStyle(2, 0x0b1f18, 0.7);
    const count = 6;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const len = Phaser.Math.Between(24, 46) * size;
      const midX = x + Math.cos(a) * len * 0.55 + Phaser.Math.Between(-5, 5);
      const midY = y + Math.sin(a) * len * 0.55 + Phaser.Math.Between(-5, 5);
      crack.beginPath();
      crack.moveTo(x, y);
      crack.lineTo(midX, midY);
      crack.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      crack.strokePath();
    }
    scene.tweens.add({
      targets: crack,
      alpha: 0,
      duration: 900,
      delay: 280,
      onComplete: () => crack.destroy()
    });
  }
  const total = opts.shardCount ?? 14;
  for (let i = 0; i < total; i++) {
    const a = (Math.PI * 2 * i) / total + Math.random() * 0.45;
    const dist = Phaser.Math.Between(36, 92) * size;
    const isChunk = i % 3 === 0;
    const obj = isChunk
      ? scene.add
          .rectangle(
            x,
            y,
            Phaser.Math.Between(6, 12),
            Phaser.Math.Between(3, 6),
            i % 2 === 0 ? opts.color : accent,
            1
          )
          .setDepth(depth + 2)
          .setAngle(Phaser.Math.Between(0, 180))
      : scene.add
          .image(x, y, TEXTURE_KEYS.PARTICLE)
          .setScale(Phaser.Math.FloatBetween(0.7, 1.3) * size)
          .setTint(i % 2 === 0 ? opts.color : accent)
          .setDepth(depth + 2)
          .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: obj,
      x: x + Math.cos(a) * dist,
      y: y + Math.sin(a) * dist + 8,
      angle: obj.angle + Phaser.Math.Between(-260, 260),
      alpha: 0,
      scaleX: isChunk ? 0.5 : 0.2,
      scaleY: isChunk ? 0.5 : 0.2,
      duration: Phaser.Math.Between(380, 620),
      ease: 'Quad.easeOut',
      onComplete: () => obj.destroy()
    });
  }
}
