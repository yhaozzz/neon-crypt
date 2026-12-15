import Phaser from 'phaser';
import { getStartingStats, loadSave } from '../systems/saveSystem';
import { TEXTURE_KEYS } from '../systems/textureFactory';
import { audioSynth } from '../systems/audio';

export interface GameOverData {
  victory: boolean;
  roomReached: number;
  totalRooms: number;
  shardsEarned: number;
}

const FONT = '"Microsoft YaHei", "PingFang SC", sans-serif';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  public create(data: GameOverData): void {
    const { width, height } = this.scale;
    const save = loadSave();
    const victory = data.victory;

    // ===== Background matching the main menu style =====
    this.add.rectangle(width / 2, height / 2, width, height, 0x12060e);
    this.add
      .image(width / 2, 200, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(victory ? 0xf0c36a : 0x9d3b5c)
      .setAlpha(0.17)
      .setScale(5.4)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(150, 380, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(victory ? 0xf472b6 : 0x7a1f3d)
      .setAlpha(0.13)
      .setScale(4.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(width - 150, 380, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(victory ? 0x67e8f9 : 0x9d3b5c)
      .setAlpha(0.13)
      .setScale(4.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
      x: { min: 30, max: width - 30 },
      y: { min: 30, max: height - 40 },
      speedX: { min: -5, max: 5 },
      speedY: { min: victory ? -22 : -8, max: -4 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: victory ? 0.45 : 0.25, end: 0 },
      rotate: { min: 0, max: 360 },
      lifespan: { min: 2200, max: 3400 },
      frequency: victory ? 120 : 260,
      tint: victory ? 0xf6d9a8 : 0xb08a9a,
      blendMode: 'ADD'
    });

    const frame = this.add.graphics();
    frame.lineStyle(2, 0xf0c36a, 0.55);
    frame.strokeRoundedRect(14, 12, width - 28, height - 24, 18);
    frame.lineStyle(1, 0x8a2c4e, 0.65);
    frame.strokeRoundedRect(20, 18, width - 40, height - 36, 14);
    frame.fillStyle(0xf0c36a, 0.85);
    for (const [fx, fy] of [
      [26, 24],
      [width - 26, 24],
      [26, height - 24],
      [width - 26, height - 24]
    ]) {
      frame.fillPoints(
        [
          { x: fx, y: fy - 4 },
          { x: fx + 4, y: fy },
          { x: fx, y: fy + 4 },
          { x: fx - 4, y: fy }
        ],
        true
      );
    }

    // ===== Title =====
    this.add
      .text(width / 2, 78, victory ? '假面舞会 · 圆满落幕' : '假面舞会 · 黯然谢幕', {
        fontSize: '32px',
        fontFamily: FONT,
        color: victory ? '#f0c36a' : '#f43f5e',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 5
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 112, victory ? 'CURTAIN CALL  ·  STAGE CLEAR' : 'STAGE FAILED  ·  TRY AGAIN', {
        fontSize: '11px',
        fontFamily: FONT,
        color: victory ? '#f9a8d4' : '#b891a6',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setAlpha(0.9);

    const div = this.add.graphics();
    div.lineStyle(1.5, 0xf0c36a, 0.6);
    div.lineBetween(width / 2 - 140, 132, width / 2 - 14, 132);
    div.lineBetween(width / 2 + 14, 132, width / 2 + 140, 132);
    div.fillStyle(0xf0c36a, 0.95);
    div.fillPoints(
      [
        { x: width / 2, y: 126 },
        { x: width / 2 + 6, y: 132 },
        { x: width / 2, y: 138 },
        { x: width / 2 - 6, y: 132 }
      ],
      true
    );
    div.fillStyle(0xe11d48, 1);
    div.fillPoints(
      [
        { x: width / 2, y: 129 },
        { x: width / 2 + 3, y: 132 },
        { x: width / 2, y: 135 },
        { x: width / 2 - 3, y: 132 }
      ],
      true
    );

    // ===== Results panel =====
    const px = 230;
    const py = 156;
    const pw = 500;
    const ph = 268;

    const panel = this.add.graphics();
    panel.fillStyle(0x1c0a16, 0.92);
    panel.fillRoundedRect(px, py, pw, ph, 14);
    panel.lineStyle(2, 0xf0c36a, 0.9);
    panel.strokeRoundedRect(px, py, pw, ph, 14);
    panel.lineStyle(1, 0x8a2c4e, 0.95);
    panel.strokeRoundedRect(px + 5, py + 5, pw - 10, ph - 10, 10);

    // Sakiko portrait
    this.add
      .image(px + 108, py + 134, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(victory ? 0x67e8f9 : 0x8a5a6a)
      .setAlpha(victory ? 0.25 : 0.14)
      .setScale(1.7)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .ellipse(px + 108, py + 204, 130, 22, 0x2a1020, 0.95)
      .setStrokeStyle(1.5, 0xf0c36a, 0.6);
    const heroTex =
      save.totalClears >= 1 || victory
        ? TEXTURE_KEYS.PLAYER_CUSTOM
        : TEXTURE_KEYS.PLAYER_CUSTOM_MASKED;
    const hero = this.add.image(px + 108, py + 140, heroTex).setScale(5);
    if (victory) {
      // Happy little hop on victory
      this.tweens.add({
        targets: hero,
        y: py + 124,
        duration: 200,
        yoyo: true,
        repeat: -1,
        ease: 'Quad.easeOut'
      });
    } else {
      hero.setTint(0x8a7a8a).setAlpha(0.8);
      hero.setAngle(-8);
    }

    // Stats list
    const sx = px + 210;
    const rx = px + pw - 28;
    this.add
      .text(sx, py + 34, '本次演出记录', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5);

    const rows: Array<[string, string, string]> = [
      ['到达房间', `${data.roomReached} / ${data.totalRooms}`, '#fdf3dc'],
      ['本局获得碎片', `+${data.shardsEarned}`, '#f0c36a'],
      ['当前总碎片', `${save.shards}`, '#f0c36a'],
      ['通关次数', `${save.totalClears}`, '#fdf3dc']
    ];
    rows.forEach(([label, value, color], i) => {
      const ry = py + 78 + i * 40;
      this.add
        .text(sx, ry, label, {
          fontSize: '14px',
          fontFamily: FONT,
          color: '#c9a2b8'
        })
        .setOrigin(0, 0.5);
      this.add
        .text(rx, ry, value, {
          fontSize: '18px',
          fontFamily: FONT,
          color,
          fontStyle: 'bold'
        })
        .setOrigin(1, 0.5);
      const line = this.add.graphics();
      line.lineStyle(1, 0x8a2c4e, 0.45);
      line.lineBetween(sx, ry + 18, rx, ry + 18);
    });

    if (victory) {
      this.add
        .text(sx, py + 238, '若麦与初华已谢幕，假面舞会圆满结束！', {
          fontSize: '12px',
          fontFamily: FONT,
          color: '#fde68a'
        })
        .setOrigin(0, 0.5);
    } else {
      this.add
        .text(sx, py + 238, '假面尚未摘下……再来一次吧！', {
          fontSize: '12px',
          fontFamily: FONT,
          color: '#b891a6'
        })
        .setOrigin(0, 0.5);
    }

    // ===== Buttons =====
    this.addButton(width / 2 - 120, 506, 210, 48, victory ? '再来一局' : '重新挑战', false, () => {
      audioSynth.playUpgradePick();
      this.scene.start('GameScene', {
        roomIndex: 1,
        playerStats: getStartingStats(loadSave()),
        shardsEarned: 0
      });
    });

    this.addButton(width / 2 + 120, 506, 210, 48, '返回主菜单', true, () => {
      audioSynth.playUpgradePick();
      this.scene.start('MenuScene');
    });

    this.add
      .text(width / 2, height - 22, '感谢游玩  ·  「祥子大小姐驾到，统统闪开！」', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#9a7a8c'
      })
      .setOrigin(0.5);
  }

  private addButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    primary: boolean,
    onClick: () => void
  ): void {
    const container = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x3a1226 : primary ? 0x7a1f3d : 0x1c0a16, 0.96);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(2, 0xf0c36a, hover ? 1 : 0.9);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(1, hover ? 0xf9a8d4 : 0x8a2c4e, hover ? 0.95 : 0.85);
      g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 7);
    };
    draw(false);

    const text = this.add
      .text(0, 0, label, {
        fontSize: '18px',
        fontFamily: FONT,
        color: '#fdf3dc',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5);

    container.add([g, text]);
    const zone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    container.add(zone);

    zone.on('pointerover', () => {
      draw(true);
      container.setScale(1.035);
    });
    zone.on('pointerout', () => {
      draw(false);
      container.setScale(1);
    });
    zone.on('pointerdown', onClick);
  }
}
