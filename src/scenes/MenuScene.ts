import Phaser from 'phaser';
import {
  getMetaUpgradeCost,
  getStartingStats,
  loadSave,
  MetaUpgrades,
  SaveData,
  writeSave
} from '../systems/SaveSystem';
import { audioSynth } from '../systems/AudioSynth';

interface ShopItem {
  key: keyof MetaUpgrades;
  label: string;
  bonusText: string;
  maxLevel: number;
}

const SHOP_ITEMS: ShopItem[] = [
  { key: 'maxHpLevel', label: '生命强化', bonusText: '基础最大生命 +1', maxLevel: 5 },
  { key: 'damageLevel', label: '能量核心', bonusText: '基础伤害 +1', maxLevel: 4 },
  { key: 'speedLevel', label: '推进器', bonusText: '移动速度 +20', maxLevel: 5 },
  { key: 'fireRateLevel', label: '超频模块', bonusText: '射速 +10%', maxLevel: 5 }
];

export class MenuScene extends Phaser.Scene {
  private saveData!: SaveData;
  private shardsText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    this.saveData = loadSave();
    const { width, height } = this.scale;

    this.add.rectangle(width / 2, height / 2, width, height, 0x0b0d14);

    this.add
      .text(width / 2, 72, '霓虹地牢', {
        fontSize: '44px',
        color: '#22d3ee',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 118, '2D 俯视角动作肉鸽', {
        fontSize: '15px',
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        color: '#94a3b8',
        padding: { x: 6, y: 6 }
      })
      .setOrigin(0.5);

    this.shardsText = this.add
      .text(
        width / 2,
        156,
        `碎片: ${this.saveData.shards}   |   最高房间: ${this.saveData.bestRoom}   |   通关次数: ${this.saveData.totalClears}`,
        {
          fontSize: '15px',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#fde047',
          fontStyle: 'bold',
          padding: { x: 6, y: 6 }
        }
      )
      .setOrigin(0.5);

    // Meta-Upgrade Shop
    this.add
      .text(width / 2, 206, '永久强化（跨局保留）', {
        fontSize: '16px',
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        color: '#e2e8f0',
        fontStyle: 'bold',
        padding: { x: 6, y: 6 }
      })
      .setOrigin(0.5);

    SHOP_ITEMS.forEach((item, idx) => {
      const y = 252 + idx * 54;
      const level = this.saveData.metaUpgrades[item.key];
      const cost = getMetaUpgradeCost(level);
      const isMax = level >= item.maxLevel;

      this.add
        .rectangle(width / 2, y, 500, 44, 0x13192b)
        .setStrokeStyle(1, 0x334155);

      const infoText = this.add
        .text(
          width / 2 - 230,
          y,
          `${item.label} (等级 ${level}/${item.maxLevel})  —  ${item.bonusText}`,
          {
            fontSize: '14px',
            fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
            color: '#e2e8f0',
            padding: { x: 4, y: 6 }
          }
        )
        .setOrigin(0, 0.5);

      const btn = this.add
        .rectangle(width / 2 + 185, y, 106, 30, isMax ? 0x1e293b : 0x0e7490)
        .setInteractive({ useHandCursor: !isMax });

      const btnText = this.add
        .text(width / 2 + 185, y, isMax ? '已满级' : `${cost} 碎片`, {
          fontSize: '13px',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          color: isMax ? '#64748b' : '#f8fafc',
          fontStyle: 'bold',
          padding: { x: 4, y: 4 }
        })
        .setOrigin(0.5);

      if (!isMax) {
        btn.on('pointerdown', () => {
          const curLv = this.saveData.metaUpgrades[item.key];
          const curCost = getMetaUpgradeCost(curLv);
          if (curLv >= item.maxLevel || this.saveData.shards < curCost) return;

          this.saveData.shards -= curCost;
          this.saveData.metaUpgrades[item.key] = curLv + 1;
          writeSave(this.saveData);
          audioSynth.playUpgradePick();

          const nextLv = curLv + 1;
          const nextMax = nextLv >= item.maxLevel;
          infoText.setText(
            `${item.label} (等级 ${nextLv}/${item.maxLevel})  —  ${item.bonusText}`
          );
          btnText.setText(nextMax ? '已满级' : `${getMetaUpgradeCost(nextLv)} 碎片`);
          if (nextMax) {
            btn.setFillStyle(0x1e293b);
            btn.disableInteractive();
            btnText.setColor('#64748b');
          }
          this.shardsText.setText(
            `碎片: ${this.saveData.shards}   |   最高房间: ${this.saveData.bestRoom}   |   通关次数: ${this.saveData.totalClears}`
          );
        });
      }
    });

    // Start Run Button
    const startBtn = this.add
      .rectangle(width / 2, height - 110, 220, 50, 0x0891b2)
      .setStrokeStyle(2, 0x67e8f9)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width / 2, height - 110, '开始冒险', {
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    startBtn.on('pointerover', () => startBtn.setFillStyle(0x06b6d4));
    startBtn.on('pointerout', () => startBtn.setFillStyle(0x0891b2));
    startBtn.on('pointerdown', () => {
      this.scene.start('GameScene', {
        roomIndex: 1,
        playerStats: getStartingStats(this.saveData),
        shardsEarned: 0
      });
    });

    this.add
      .text(width / 2, height - 42, 'WASD: 移动  |  鼠标: 瞄准与射击  |  空格: 冲刺', {
        fontSize: '13px',
        color: '#64748b'
      })
      .setOrigin(0.5);
  }
}
