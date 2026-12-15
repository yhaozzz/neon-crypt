import Phaser from 'phaser';

export interface SoloWaveOptions {
  color: number;
  damage: number;
  onHit: (damage: number) => void;
  maxRadius?: number;
  startRadius?: number;
  expandSpeed?: number;
  emissionMs?: number;
  hitTolerance?: number;
}

interface SoloRing {
  obj: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  radius: number;
  hit: boolean;
  seed: number;
}

/** Reusable 「 expanding sound-wave rings 」 skill centered on the caster. */
export class SoloWaveSkill {
  private rings: SoloRing[] = [];
  private activeUntil = 0;
  private nextRingAt = 0;
  private running = false;
  private center = new Phaser.Math.Vector2();
  private maxRadius: number;
  private startRadius: number;
  private expandSpeed: number;
  private emissionMs: number;
  private hitTolerance: number;

  constructor(
    private scene: Phaser.Scene,
    private opts: SoloWaveOptions
  ) {
    this.maxRadius = opts.maxRadius ?? 280;
    this.startRadius = opts.startRadius ?? 16;
    this.expandSpeed = opts.expandSpeed ?? 0.22;
    this.emissionMs = opts.emissionMs ?? 520;
    this.hitTolerance = opts.hitTolerance ?? 14;
  }

  public start(time: number, x: number, y: number, durationMs = 3000): void {
    this.center.set(x, y);
    this.activeUntil = time + durationMs;
    this.nextRingAt = time;
    this.running = true;
  }

  public update(time: number, targetX: number, targetY: number): void {
    if (this.running) {
      if (time >= this.activeUntil) {
        this.running = false;
      } else if (time >= this.nextRingAt) {
        this.nextRingAt = time + this.emissionMs;
        this.spawnRing();
      }
    }
    if (this.rings.length === 0) return;
    const dt = Math.min(50, this.scene.game.loop.delta);
    const remaining: SoloRing[] = [];
    for (const ring of this.rings) {
      ring.radius += this.expandSpeed * dt;
      ring.obj.setRadius(ring.radius);
      const pulse = 0.5 + 0.5 * Math.sin(time / 110 + ring.seed);
      ring.obj.setStrokeStyle(
        1.6 + 1.6 * pulse,
        this.opts.color,
        Math.max(0, 0.9 * (1 - ring.radius / this.maxRadius))
      );
      if (!ring.hit) {
        const d = Phaser.Math.Distance.Between(ring.x, ring.y, targetX, targetY);
        if (Math.abs(d - ring.radius) <= this.hitTolerance) {
          ring.hit = true;
          this.opts.onHit(this.opts.damage);
        }
      }
      if (ring.radius > this.maxRadius) ring.obj.destroy();
      else remaining.push(ring);
    }
    this.rings = remaining;
  }

  public destroy(): void {
    for (const r of this.rings) r.obj.destroy();
    this.rings = [];
    this.running = false;
  }

  private spawnRing(): void {
    const ring = this.scene.add
      .circle(this.center.x, this.center.y, this.startRadius, 0xffffff, 0)
      .setStrokeStyle(2, this.opts.color, 0.9)
      .setDepth(45)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.rings.push({
      obj: ring,
      x: this.center.x,
      y: this.center.y,
      radius: this.startRadius,
      hit: false,
      seed: Math.random() * Math.PI * 2
    });
  }
}
