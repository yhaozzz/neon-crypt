import Phaser from 'phaser';
import { getStartingStats, loadSave } from '../systems/SaveSystem';

export interface GameOverData {
  victory: boolean;
  roomReached: number;
  totalRooms: number;
  shardsEarned: number;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  public create(data: GameOverData): void {
    const { width, height } = this.scale;
    const save = loadSave();

    this.add.rectangle(width / 2, height / 2, width, height, 0x12060e, 0.94);

    this.add
      .text(width / 2, 130, data.victory ? '地牢通关！' : '冒险结束', {
        fontSize: '40px',
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        color: data.victory ? '#4ade80' : '#f43f5e',
        fontStyle: 'bold',
        padding: { x: 8, y: 8 }
      })
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        220,
        `到达房间: ${data.roomReached} / ${data.totalRooms}\n本局获得碎片: +${data.shardsEarned}\n当前总碎片: ${save.shards}`,
        {
          fontSize: '20px',
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#e2e8f0',
          align: 'center',
          lineSpacing: 12,
          padding: { x: 8, y: 8 }
        }
      )
      .setOrigin(0.5);

    const retryBtn = this.add
      .rectangle(width / 2 - 120, height - 160, 200, 48, 0x0891b2)
      .setStrokeStyle(2, 0x67e8f9)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width / 2 - 120, height - 160, '再来一局', {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    retryBtn.on('pointerdown', () => {
      this.scene.start('GameScene', {
        roomIndex: 1,
        playerStats: getStartingStats(loadSave()),
        shardsEarned: 0
      });
    });

    const menuBtn = this.add
      .rectangle(width / 2 + 120, height - 160, 200, 48, 0x1e293b)
      .setStrokeStyle(2, 0x475569)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(width / 2 + 120, height - 160, '返回主菜单', {
        fontSize: '18px',
        color: '#e2e8f0',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    menuBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }
}
