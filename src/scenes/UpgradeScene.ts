import Phaser from 'phaser';
import { pickRandomUpgrades, UpgradeOption } from '../systems/UpgradeSystem';
import { audioSynth } from '../systems/AudioSynth';
import { TEXTURE_KEYS } from '../systems/TextureFactory';

export interface UpgradeSceneData {
  onSelect: (upgrade: UpgradeOption) => void;
}

const FONT = '"Microsoft YaHei", "PingFang SC", sans-serif';
const ICON_GOLD = 0xf0c36a;
const ICON_CREAM = 0xfdf3dc;

export class UpgradeScene extends Phaser.Scene {
  private options: UpgradeOption[] = [];
  private onSelectCallback?: (upgrade: UpgradeOption) => void;
  private selected = false;

  constructor() {
    super({ key: 'UpgradeScene' });
  }

  public create(data: UpgradeSceneData): void {
    this.selected = false;
    this.onSelectCallback = data.onSelect;
    this.options = pickRandomUpgrades(3);

    const { width, height } = this.scale;

    // Dimmed wine backdrop + soft stage glows
    this.add.rectangle(width / 2, height / 2, width, height, 0x12060e, 0.88);
    this.add
      .image(width / 2, 130, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf0c36a)
      .setAlpha(0.18)
      .setScale(5.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(150, height / 2 + 40, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf0c36a)
      .setAlpha(0.12)
      .setScale(4.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(width - 150, height / 2 + 40, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf0c36a)
      .setAlpha(0.12)
      .setScale(4.2)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Drifting golden sparkles
    this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
      x: { min: 70, max: width - 70 },
      y: { min: 50, max: height - 70 },
      speedX: { min: -6, max: 6 },
      speedY: { min: -18, max: -5 },
      scale: { start: 0.56, end: 0 },
      alpha: { start: 0.4, end: 0 },
      rotate: { min: 0, max: 360 },
      lifespan: { min: 1800, max: 3000 },
      frequency: 220,
      tint: 0xf6d9a8,
      blendMode: 'ADD'
    });

    // Header
    this.add
      .text(width / 2, 74, '假面舞会的馈赠', {
        fontSize: '14px',
        fontFamily: FONT,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setAlpha(0.9);

    this.add
      .text(width / 2, 114, '选择一项强化', {
        fontSize: '34px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 5
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 162, '点击卡片 或 按数字键  [1]  [2]  [3]', {
        fontSize: '13px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(0.5);

    const cardW = 244;
    const cardH = 286;
    const gap = 30;
    const cy = height / 2 + 62;

    this.options.forEach((opt, idx) => {
      const cx = width / 2 + (idx - 1) * (cardW + gap);
      const container = this.add.container(cx, cy);
      const yTop = -cardH / 2;

      const g = this.add.graphics();
      // Drop shadow
      g.fillStyle(0x07030a, 0.55);
      g.fillRoundedRect(-cardW / 2 + 4, yTop + 6, cardW, cardH, 16);
      // Card body
      g.fillStyle(0x1c0a16, 0.97);
      g.fillRoundedRect(-cardW / 2, yTop, cardW, cardH, 16);
      // Gold outer border + crimson inner border
      g.lineStyle(2, 0xf0c36a, 0.95);
      g.strokeRoundedRect(-cardW / 2, yTop, cardW, cardH, 16);
      g.lineStyle(1, 0x8a2c4e, 0.95);
      g.strokeRoundedRect(-cardW / 2 + 6, yTop + 6, cardW - 12, cardH - 12, 11);

      // Icon medallion
      const iconCy = yTop + 62;
      g.fillStyle(0x2a0f1e, 1);
      g.fillCircle(0, iconCy, 34);
      g.lineStyle(2, 0xf0c36a, 0.95);
      g.strokeCircle(0, iconCy, 34);
      g.lineStyle(1, 0x8a2c4e, 0.9);
      g.strokeCircle(0, iconCy, 28);

      this.drawIcon(g, opt.id, 0, iconCy);

      const keyText = this.add
        .text(cardW / 2 - 26, yTop + 24, `[${idx + 1}]`, {
          fontSize: '13px',
          fontFamily: FONT,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);

      const titleText = this.add
        .text(0, yTop + 122, opt.title, {
          fontSize: '22px',
          fontFamily: FONT,
          color: '#fdf3dc',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 3,
          padding: { x: 6, y: 4 }
        })
        .setOrigin(0.5);

      const desc = this.add
        .text(0, 22, opt.description, {
          fontSize: '15px',
          fontFamily: FONT,
          color: '#e9cfd9',
          align: 'center',
          lineSpacing: 8,
          padding: { x: 4, y: 4 },
          wordWrap: { width: cardW - 48 }
        })
        .setOrigin(0.5);

      const footer = this.add
        .text(0, cardH / 2 - 26, `按 [${idx + 1}] 选择`, {
          fontSize: '11px',
          fontFamily: FONT,
          color: '#9a7a8c'
        })
        .setOrigin(0.5);

      // Hover highlight frame
      const highlight = this.add.graphics();
      highlight.lineStyle(2.5, 0xffffff, 0.85);
      highlight.strokeRoundedRect(-cardW / 2 - 2, yTop - 2, cardW + 4, cardH + 4, 18);
      highlight.setVisible(false);

      container.add([g, keyText, titleText, desc, footer, highlight]);

      const zone = this.add
        .zone(0, 0, cardW, cardH)
        .setInteractive({ useHandCursor: true });
      container.add(zone);

      // Gentle floating idle motion
      this.tweens.add({
        targets: container,
        y: cy - 5,
        duration: 1600 + idx * 220,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: idx * 140
      });

      zone.on('pointerover', () => {
        container.setScale(1.045);
        highlight.setVisible(true);
      });

      zone.on('pointerout', () => {
        container.setScale(1);
        highlight.setVisible(false);
      });

      zone.on('pointerdown', () => {
        this.choose(idx);
      });
    });

    const kb = this.input.keyboard!;
    kb.once('keydown-ONE', () => this.choose(0));
    kb.once('keydown-TWO', () => this.choose(1));
    kb.once('keydown-THREE', () => this.choose(2));
  }

  /** Draws a 16x16 pixel-art icon (2x pixels) centered at (cx, cy). */
  private drawIcon(g: Phaser.GameObjects.Graphics, id: string, cx: number, cy: number): void {
    const S = 2;
    const ox = cx - 16;
    const oy = cy - 16;
    const px = (x: number, y: number, w: number, h: number, color = ICON_GOLD) => {
      g.fillStyle(color, 1);
      g.fillRect(ox + x * S, oy + y * S, w * S, h * S);
    };

    switch (id) {
      case 'rapid_fire':
        // Three speeding rounds
        for (const y of [2, 7, 12]) {
          px(4, y, 5, 3);
          px(9, y + 1, 1, 1, ICON_CREAM);
          px(1, y + 1, 2, 1, ICON_CREAM);
        }
        break;
      case 'heavy_caliber':
        // Heavy cannonball
        px(6, 3, 4, 1);
        px(4, 4, 8, 1);
        px(3, 5, 10, 6);
        px(4, 11, 8, 1);
        px(6, 12, 4, 1);
        px(5, 5, 3, 3, ICON_CREAM);
        break;
      case 'split_shot':
        // One round splitting into a three-way fan
        px(2, 7, 5, 2);
        px(7, 6, 2, 1);
        px(8, 5, 2, 1);
        px(9, 4, 2, 1);
        px(10, 3, 2, 1);
        px(11, 2, 2, 2, ICON_CREAM);
        px(7, 9, 2, 1);
        px(8, 10, 2, 1);
        px(9, 11, 2, 1);
        px(10, 12, 2, 1);
        px(11, 12, 2, 2, ICON_CREAM);
        px(9, 7, 3, 2);
        px(12, 7, 1, 2, ICON_CREAM);
        break;
      case 'piercing_rounds': {
        // Round piercing a shield
        px(8, 1, 2, 5);
        px(8, 10, 2, 5);
        px(1, 7, 9, 2, ICON_CREAM);
        px(10, 6, 2, 4, ICON_CREAM);
        px(12, 7, 2, 2, ICON_CREAM);
        px(14, 7, 1, 2, ICON_CREAM);
        break;
      }
      case 'swift_boots':
        // Winged boot
        px(7, 2, 4, 7);
        px(6, 2, 6, 1, ICON_CREAM);
        px(5, 9, 7, 4);
        px(12, 10, 2, 3);
        px(5, 13, 8, 1, ICON_CREAM);
        px(8, 4, 1, 4, ICON_CREAM);
        px(1, 5, 3, 1, ICON_CREAM);
        px(2, 8, 3, 1, ICON_CREAM);
        px(1, 11, 3, 1, ICON_CREAM);
        break;
      case 'phase_dash':
        // Lightning bolt
        px(9, 1, 4, 2);
        px(8, 3, 4, 2);
        px(7, 5, 5, 2);
        px(5, 6, 5, 2, ICON_CREAM);
        px(9, 7, 4, 2);
        px(8, 9, 3, 2);
        px(6, 11, 4, 2);
        px(5, 13, 3, 2);
        px(1, 3, 3, 1, ICON_CREAM);
        px(2, 8, 3, 1, ICON_CREAM);
        px(1, 12, 3, 1, ICON_CREAM);
        break;
      case 'vitality_core':
        // Heart
        px(3, 2, 3, 1);
        px(10, 2, 3, 1);
        px(2, 3, 5, 1);
        px(9, 3, 5, 1);
        px(1, 4, 14, 3);
        px(2, 7, 12, 2);
        px(3, 9, 10, 1);
        px(4, 10, 8, 1);
        px(5, 11, 6, 1);
        px(6, 12, 4, 1);
        px(7, 13, 2, 1);
        px(4, 4, 2, 2, ICON_CREAM);
        break;
      default:
        break;
    }
  }

  private choose(index: number): void {
    if (this.selected) return;
    const opt = this.options[index];
    if (!opt) return;
    this.selected = true;
    audioSynth.playUpgradePick();
    this.scene.stop();
    this.onSelectCallback?.(opt);
  }
}
