import Phaser from 'phaser';
import { spawnShatterBurst } from './skillFx';

export interface GuitarRainOptions {
  bullets: Phaser.Physics.Arcade.Group;
  textureKey: string;
  color: number;
  damage: number;
  onHit: (damage: number) => void;
  intervalMs?: number;
  perTick?: number;
  minFlightMs?: number;
  maxFlightMs?: number;
}

interface RainStrike {
  x: number;
  y: number;
  t: number;
  duration: number;
  gfx: Phaser.GameObjects.Graphics;
  guitar: Phaser.GameObjects.Image;
  seed: number;
}

/** Reusable 「 guitar rain 」 hazard: marked landing zones shrink and darken as guitars fall. */
export class GuitarRainSkill {
  private strikes: RainStrike[] = [];
  private activeUntil = 0;
  private nextTickAt = 0;
  private running = false;

  constructor(
    private scene: Phaser.Scene,
    private opts: GuitarRainOptions
  ) {}

  public start(time: number, durationMs = 5000): void {
    this.activeUntil = time + durationMs;
    this.nextTickAt = time;
    this.running = true;
  }

  public stop(): void {
    this.running = false;
  }

  public update(time: number, targetX: number, targetY: number): void {
    if (this.running && time >= this.activeUntil) {
      this.running = false;
    }
    if (this.running && time >= this.nextTickAt) {
      this.nextTickAt = time + (this.opts.intervalMs ?? 360);
      this.spawnTick();
    }
    this.updateStrikes(time, targetX, targetY);
  }

  public destroy(): void {
    for (const s of this.strikes) {
      s.gfx.destroy();
      s.guitar.destroy();
    }
    this.strikes = [];
    this.running = false;
  }

  private spawnTick(): void {
    const view = this.scene.cameras.main.worldView;
    const bounds = this.scene.physics.world.bounds;
    const minY = Math.max(bounds.y + 80, view.y + 80);
    const maxY = Math.min(bounds.bottom - 60, view.bottom - 46);
    const count = this.opts.perTick ?? 3;
    for (let i = 0; i < count; i++) {
      const wx = Phaser.Math.Between(view.x + 60, view.right - 60);
      const wy = Phaser.Math.Between(minY, Math.max(minY + 1, maxY));
      const gfx = this.scene.add.graphics().setDepth(44).setBlendMode(Phaser.BlendModes.ADD);
      const guitar = this.scene.add
        .image(wx, wy - 110, this.opts.textureKey)
        .setScale(1.05)
        .setDepth(46);
      this.strikes.push({
        x: wx,
        y: wy,
        t: 0,
        duration: Phaser.Math.Between(
          this.opts.minFlightMs ?? 780,
          this.opts.maxFlightMs ?? 980
        ),
        gfx,
        guitar,
        seed: Math.random() * Math.PI * 2
      });
    }
  }

  private updateStrikes(time: number, targetX: number, targetY: number): void {
    if (this.strikes.length === 0) return;
    const dt = Math.min(50, this.scene.game.loop.delta);
    const remaining: RainStrike[] = [];
    for (const s of this.strikes) {
      s.t += dt;
      const p = Math.min(1, s.t / s.duration);
      const fall = p * p;
      s.guitar.setPosition(s.x, s.y - 110 * (1 - fall));
      s.guitar.setScale(1.05 + 0.45 * fall);
      s.guitar.setRotation(Math.sin(p * 6) * 0.25 + p * Math.PI * 1.5);

      const r = 52 + (16 - 52) * p;
      const outerCol = lerpColor(0xe6fff3, 0x047857, p);
      const midCol = lerpColor(0xa7f3d0, 0x065f46, p);
      const beat = 0.5 + 0.5 * Math.sin(time / 120 + p * 8 + s.seed);
      const g = s.gfx;
      g.clear();
      g.fillStyle(midCol, 0.04 + 0.16 * p + 0.06 * beat);
      g.fillCircle(s.x, s.y, r * (0.98 + 0.02 * beat));
      g.lineStyle(1, outerCol, 0.2 + 0.15 * p);
      g.strokeCircle(s.x, s.y, r + 4 + beat * 2);
      g.lineStyle(2.5 + 1.5 * beat, outerCol, 0.6 + 0.4 * p);
      g.strokeCircle(s.x, s.y, r);
      for (let k = 0; k < 2; k++) {
        const ph = (((time / 460 + k * 0.5 + s.seed) % 1) + 1) % 1;
        const rr = r * (1.06 - 0.78 * ph);
        g.lineStyle(1.5, midCol, (1 - ph) * (0.25 + 0.4 * p));
        g.strokeCircle(s.x, s.y, rr);
      }
      const arcRot = time / 650 + p * 1.4;
      g.lineStyle(2, midCol, 0.35 + 0.5 * p);
      for (let k = 0; k < 4; k++) {
        const a0 = arcRot + (Math.PI / 2) * k;
        g.beginPath();
        g.arc(s.x, s.y, r * 0.56, a0, a0 + 0.9);
        g.strokePath();
      }
      for (let k = 0; k < 8; k++) {
        const a = arcRot + (Math.PI / 4) * k;
        const pulse = k % 2 === 0 ? beat : 1 - beat;
        const r0 = r + 6;
        const r1 = r + 11 + pulse * 7;
        g.lineStyle(2, outerCol, 0.4 + 0.45 * p);
        g.lineBetween(
          s.x + Math.cos(a) * r0,
          s.y + Math.sin(a) * r0,
          s.x + Math.cos(a) * r1,
          s.y + Math.sin(a) * r1
        );
      }
      const ns = 1 + 0.16 * beat;
      const ny = s.y - beat * 2;
      g.fillStyle(outerCol, 0.55 + 0.4 * p);
      g.fillEllipse(s.x - 2.5 * ns, ny + 3.5 * ns, 7.5 * ns, 5.5 * ns);
      g.fillRect(s.x + 0.5 * ns, ny - 7 * ns, 1.6 * ns, 11 * ns);
      g.fillTriangle(
        s.x + 0.5 * ns,
        ny - 7 * ns,
        s.x + 5.5 * ns,
        ny - 4.5 * ns,
        s.x + 0.5 * ns,
        ny - 2.5 * ns
      );

      if (p >= 1) {
        const d = Phaser.Math.Distance.Between(s.x, s.y, targetX, targetY);
        if (d <= 36) {
          this.opts.onHit(this.opts.damage);
        }
        spawnShatterBurst(this.scene, s.x, s.y, { color: this.opts.color, scale: 0.85 });
        s.gfx.destroy();
        s.guitar.destroy();
      } else {
        remaining.push(s);
      }
    }
    this.strikes = remaining;
  }
}

export function lerpColor(a: number, b: number, t: number): number {
  const ca = Phaser.Display.Color.ValueToColor(a);
  const cb = Phaser.Display.Color.ValueToColor(b);
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(
    ca,
    cb,
    100,
    Math.round(Phaser.Math.Clamp(t, 0, 1) * 100)
  );
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
}
