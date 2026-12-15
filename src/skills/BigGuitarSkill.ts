import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../systems/textureFactory';
import { spawnShatterBurst } from './skillFx';
import { lerpColor } from './GuitarRainSkill';

export interface BigGuitarOptions {
  color: number;
  damage: number;
  textureKey?: string;
  scale?: number;
  flightMs?: number;
  onHit: (damage: number) => void;
}

interface Threat {
  img: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  t: number;
  duration: number;
  hit: boolean;
  nextTrailAt: number;
}

/** Reusable 「 huge guitar smash 」 skill: targeting reticle, flight hit, shatter landing. */
export class BigGuitarSkill {
  private warning: Phaser.GameObjects.Graphics | null = null;
  private target = new Phaser.Math.Vector2();
  private teleStart = 0;
  private teleDur = 520;
  private threats: Threat[] = [];
  private scale: number;
  private textureKey: string;

  constructor(
    private scene: Phaser.Scene,
    private opts: BigGuitarOptions
  ) {
    this.scale = opts.scale ?? 4;
    this.textureKey = opts.textureKey ?? TEXTURE_KEYS.ENEMY_BULLET_GUITAR7;
  }

  public beginAim(time: number, targetX: number, targetY: number, teleDurMs = 520): void {
    this.target.set(targetX, targetY);
    this.teleStart = time;
    this.teleDur = teleDurMs;
    if (!this.warning) {
      this.warning = this.scene.add.graphics().setDepth(43).setBlendMode(Phaser.BlendModes.ADD);
    }
    this.renderWarning(time);
  }

  public updateWarning(time: number): void {
    if (!this.warning) return;
    this.renderWarning(time);
  }

  public launch(time: number, originX: number, originY: number): void {
    this.warning?.destroy();
    this.warning = null;
    const ang = Math.atan2(this.target.y - originY, this.target.x - originX);
    const sx = originX + Math.cos(ang) * 22;
    const sy = originY + Math.sin(ang) * 22;
    const img = this.scene.add
      .image(sx, sy, this.textureKey)
      .setScale(this.scale)
      .setDepth(16);
    const shadow = this.scene.add
      .ellipse(sx, sy + 24, 96, 30, 0x000000, 0.32)
      .setDepth(14);
    this.threats.push({
      img,
      shadow,
      sx,
      sy,
      ex: this.target.x,
      ey: this.target.y,
      t: 0,
      duration: this.opts.flightMs ?? 430,
      hit: false,
      nextTrailAt: time
    });
  }

  public update(time: number, targetX: number, targetY: number): void {
    if (this.threats.length === 0) return;
    const dt = Math.min(50, this.scene.game.loop.delta);
    const remaining: Threat[] = [];
    for (const g of this.threats) {
      g.t += dt;
      const p = Math.min(1, g.t / g.duration);
      const x = g.sx + (g.ex - g.sx) * p;
      const y = g.sy + (g.ey - g.sy) * p - Math.sin(p * Math.PI) * 26;
      const ang = Math.atan2(g.ey - g.sy, g.ex - g.sx);
      g.img.setPosition(x, y);
      g.img.setRotation(ang + p * Math.PI * 2);
      g.img.setScale(this.scale * (1 + 0.06 * Math.sin(p * Math.PI * 4)));
      const groundP = p * p;
      g.shadow.setPosition(x, g.sy + (g.ey - g.sy) * groundP + 26);
      g.shadow.setScale(0.8 + 0.35 * p);
      g.shadow.setAlpha(0.22 + 0.18 * p);
      if (time >= g.nextTrailAt) {
        g.nextTrailAt = time + 34;
        this.spawnTrail(x, y);
      }
      if (!g.hit) {
        const d = Phaser.Math.Distance.Between(x, y, targetX, targetY);
        if (d < 48) {
          g.hit = true;
          this.opts.onHit(this.opts.damage);
        }
      }
      if (p >= 1) {
        g.img.destroy();
        g.shadow.destroy();
        spawnShatterBurst(this.scene, g.ex, g.ey, { color: this.opts.color });
      } else {
        remaining.push(g);
      }
    }
    this.threats = remaining;
  }

  public destroy(): void {
    this.warning?.destroy();
    this.warning = null;
    for (const g of this.threats) {
      g.img.destroy();
      g.shadow.destroy();
    }
    this.threats = [];
  }

  private renderWarning(time: number): void {
    const g = this.warning;
    if (!g) return;
    const p = Phaser.Math.Clamp((time - this.teleStart) / Math.max(1, this.teleDur), 0, 1);
    const tx = this.target.x;
    const ty = this.target.y;
    const beat = 0.5 + 0.5 * Math.sin(time / 90 + p * 6);
    const outer = lerpColor(0xe6fff3, 0x047857, p);
    const gold = lerpColor(0xfef3c7, 0xf0c36a, p);
    const r = 46 + (24 - 46) * p + beat * 2;
    g.clear();
    g.fillStyle(0x34d399, 0.05 + 0.12 * p + 0.05 * beat);
    g.fillCircle(tx, ty, r * 0.86);
    g.lineStyle(2.5 + 1.5 * beat, outer, 0.65 + 0.35 * p);
    g.strokeCircle(tx, ty, r);
    g.lineStyle(1, gold, 0.45 + 0.35 * p);
    g.strokeCircle(tx, ty, r + 5 + beat * 3);
    for (let k = 0; k < 2; k++) {
      const ph = (((time / 380 + k * 0.5) % 1) + 1) % 1;
      const rr = r * (0.95 - 0.55 * ph);
      g.lineStyle(1.2, outer, (1 - ph) * (0.22 + 0.38 * p));
      g.strokeCircle(tx, ty, rr);
    }
    const rot = time / 240 + p * 2;
    g.lineStyle(2, gold, 0.5 + 0.4 * p);
    for (let k = 0; k < 3; k++) {
      const a0 = rot + (Math.PI * 2 * k) / 3;
      g.beginPath();
      g.arc(tx, ty, r * 0.55, a0, a0 + 1.1);
      g.strokePath();
    }
    const gap = 7;
    g.lineStyle(2, outer, 0.55 + 0.4 * p);
    for (let k = 0; k < 4; k++) {
      const a = (Math.PI / 2) * k;
      const arm0 = r - 8 - beat * 2;
      const arm1 = r + 13 + beat * 4;
      g.lineBetween(
        tx + Math.cos(a) * gap,
        ty + Math.sin(a) * gap,
        tx + Math.cos(a) * arm0,
        ty + Math.sin(a) * arm0
      );
      g.lineBetween(
        tx + Math.cos(a) * (arm1 + 4),
        ty + Math.sin(a) * (arm1 + 4),
        tx + Math.cos(a) * (arm1 + 10),
        ty + Math.sin(a) * (arm1 + 10)
      );
    }
    const lockR = r + 8;
    const bracket = 7 - 3 * p;
    g.lineStyle(2, gold, 0.5 + 0.4 * p);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (Math.PI / 2) * k + (1 - p) * 0.3;
      const bx = tx + Math.cos(a) * lockR;
      const by = ty + Math.sin(a) * lockR;
      g.strokeRect(bx - bracket / 2, by - bracket / 2, bracket, bracket);
    }
    const d = 5 + 2.5 * beat + 3 * p;
    g.fillStyle(gold, 0.7 + 0.3 * p);
    g.fillPoints(
      [
        { x: tx, y: ty - d },
        { x: tx + d, y: ty },
        { x: tx, y: ty + d },
        { x: tx - d, y: ty }
      ],
      true
    );
    g.fillStyle(outer, 0.85);
    g.fillPoints(
      [
        { x: tx, y: ty - d * 0.45 },
        { x: tx + d * 0.45, y: ty },
        { x: tx, y: ty + d * 0.45 },
        { x: tx - d * 0.45, y: ty }
      ],
      true
    );
  }

  private spawnTrail(x: number, y: number): void {
    const spark = this.scene.add
      .image(x, y, TEXTURE_KEYS.PARTICLE)
      .setScale(Phaser.Math.FloatBetween(0.8, 1.3))
      .setTint(Math.random() < 0.5 ? this.opts.color : 0xf0c36a)
      .setAlpha(0.75)
      .setDepth(15)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setRotation(Math.random() * Math.PI);
    this.scene.tweens.add({
      targets: spark,
      scale: 0.15,
      alpha: 0,
      angle: spark.angle + 120,
      duration: 260,
      ease: 'Quad.easeOut',
      onComplete: () => spark.destroy()
    });
  }
}
