import Phaser from 'phaser';
import { pickRandomUpgrades, UpgradeOption } from '../systems/UpgradeSystem';
import { audioSynth } from '../systems/AudioSynth';

export interface UpgradeSceneData {
  onSelect: (upgrade: UpgradeOption) => void;
}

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

    // Dimmed backdrop
    this.add.rectangle(width / 2, height / 2, width, height, 0x05070d, 0.78);

    this.add
      .text(width / 2, 110, '选择一项强化', {
        fontSize: '28px',
        color: '#f8fafc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 148, '点击卡片或按数字键 [1]、[2]、[3]', {
        fontSize: '14px',
        color: '#94a3b8'
      })
      .setOrigin(0.5);

    const cardWidth = 220;
    const cardHeight = 250;
    const gap = 36;
    const startX = width / 2 - (cardWidth + gap);

    this.options.forEach((opt, idx) => {
      const cx = startX + idx * (cardWidth + gap);
      const cy = height / 2 + 20;

      const card = this.add
        .rectangle(cx, cy, cardWidth, cardHeight, 0x13192b, 1)
        .setStrokeStyle(2, opt.accentColor, 0.9)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(cx, cy - 88, `[${idx + 1}]`, {
          fontSize: '14px',
          color: '#64748b',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);

      this.add
        .text(cx, cy - 42, opt.title, {
          fontSize: '20px',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#f8fafc',
          fontStyle: 'bold',
          align: 'center',
          padding: { x: 6, y: 6 }
        })
        .setOrigin(0.5);

      this.add
        .text(cx, cy + 28, opt.description, {
          fontSize: '15px',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#cbd5e1',
          align: 'center',
          lineSpacing: 6,
          padding: { x: 6, y: 6 },
          wordWrap: { width: 196 }
        })
        .setOrigin(0.5);

      card.on('pointerover', () => {
        card.setFillStyle(0x1e293b, 1);
        card.setScale(1.04);
      });

      card.on('pointerout', () => {
        card.setFillStyle(0x13192b, 1);
        card.setScale(1);
      });

      card.on('pointerdown', () => {
        this.choose(idx);
      });
    });

    const kb = this.input.keyboard!;
    kb.once('keydown-ONE', () => this.choose(0));
    kb.once('keydown-TWO', () => this.choose(1));
    kb.once('keydown-THREE', () => this.choose(2));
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
