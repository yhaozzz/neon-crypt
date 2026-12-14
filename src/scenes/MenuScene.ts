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
import { TEXTURE_KEYS } from '../systems/TextureFactory';

interface ShopItem {
  key: keyof MetaUpgrades;
  label: string;
  glyph: string;
  bonusText: string;
  maxLevel: number;
}

interface ShopRowUI {
  item: ShopItem;
  infoText: Phaser.GameObjects.Text;
  pips: Phaser.GameObjects.Graphics;
  btn: Phaser.GameObjects.Rectangle;
  btnText: Phaser.GameObjects.Text;
  rowX: number;
  rowY: number;
  rowW: number;
}

const FONT = '"Microsoft YaHei", "PingFang SC", sans-serif';

const SHOP_ITEMS: ShopItem[] = [
  { key: 'maxHpLevel', label: '生命强化', glyph: '命', bonusText: '基础最大生命 +1', maxLevel: 5 },
  { key: 'damageLevel', label: '能量核心', glyph: '伤', bonusText: '基础伤害 +1', maxLevel: 4 },
  { key: 'speedLevel', label: '推进器', glyph: '速', bonusText: '移动速度 +20', maxLevel: 5 },
  { key: 'fireRateLevel', label: '超频模块', glyph: '频', bonusText: '射速 +10%', maxLevel: 5 }
];

export class MenuScene extends Phaser.Scene {
  private saveData!: SaveData;
  private summaryText!: Phaser.GameObjects.Text;
  private statValues: Phaser.GameObjects.Text[] = [];
  private shopRows: ShopRowUI[] = [];

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    this.saveData = loadSave();
    this.statValues = [];
    this.shopRows = [];

    const { width, height } = this.scale;

    // ===== Background =====
    this.add.rectangle(width / 2, height / 2, width, height, 0x12060e);
    this.add
      .image(width / 2, 180, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf0c36a)
      .setAlpha(0.16)
      .setScale(5.6)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(150, 360, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf472b6)
      .setAlpha(0.13)
      .setScale(4.4)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add
      .image(width - 130, 360, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0x9d3b5c)
      .setAlpha(0.15)
      .setScale(4.4)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE, {
      x: { min: 30, max: width - 30 },
      y: { min: 30, max: height - 40 },
      speedX: { min: -5, max: 5 },
      speedY: { min: -16, max: -4 },
      scale: { start: 0.48, end: 0 },
      alpha: { start: 0.35, end: 0 },
      rotate: { min: 0, max: 360 },
      lifespan: { min: 2200, max: 3400 },
      frequency: 200,
      tint: 0xf6d9a8,
      blendMode: 'ADD'
    });

    // Ornamental frame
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

    // ===== Header =====
    this.createPixelTitle('tex_menu_title', '祥子大小姐驾到，统统闪开！', 17);
    this.add.image(width / 2, 34, 'tex_menu_title').setScale(2);

    this.add
      .text(width / 2, 72, 'AVE MUJICA  ·  假面舞会的地下回廊', {
        fontSize: '11px',
        fontFamily: FONT,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setAlpha(0.9);

    this.summaryText = this.add
      .text(34, height - 22, '', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#f5d7c2',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5);

    // ===== Left: character panel =====
    const cpX = 40;
    const cpY = 94;
    const cpW = 276;
    const cpH = 448;

    const cp = this.add.graphics();
    cp.fillStyle(0x1c0a16, 0.92);
    cp.fillRoundedRect(cpX, cpY, cpW, cpH, 14);
    cp.lineStyle(2, 0xf0c36a, 0.9);
    cp.strokeRoundedRect(cpX, cpY, cpW, cpH, 14);
    cp.lineStyle(1, 0x8a2c4e, 0.95);
    cp.strokeRoundedRect(cpX + 5, cpY + 5, cpW - 10, cpH - 10, 10);

    const cx = cpX + cpW / 2;
    this.add
      .text(cx, cpY + 20, '主角  ·  OBLIVIONIS', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    // Character spotlight + Sakiko sprite
    this.add
      .image(cx, cpY + 150, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0x67e8f9)
      .setAlpha(0.22)
      .setScale(1.75)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.ellipse(cx, cpY + 256, 150, 26, 0x2a1020, 0.95).setStrokeStyle(1.5, 0xf0c36a, 0.65);
    this.add
      .image(cx, cpY + 170, TEXTURE_KEYS.PLAYER)
      .setScale(5);

    this.add
      .text(cx, cpY + 288, '祥子', {
        fontSize: '24px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 4
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cpY + 314, '以乐器为刃的假面演奏者', {
        fontSize: '11px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(0.5);

    const divider = this.add.graphics();
    divider.lineStyle(1, 0xf0c36a, 0.35);
    divider.lineBetween(cpX + 24, cpY + 330, cpX + cpW - 24, cpY + 330);
    divider.fillStyle(0xf0c36a, 0.85);
    divider.fillPoints(
      [
        { x: cx, y: cpY + 326 },
        { x: cx + 4, y: cpY + 330 },
        { x: cx, y: cpY + 334 },
        { x: cx - 4, y: cpY + 330 }
      ],
      true
    );

    const statLabels = ['生命上限', '攻击力', '射速', '移动速度'];
    statLabels.forEach((label, i) => {
      const sy = cpY + 354 + i * 23;
      this.add
        .text(cpX + 26, sy, label, {
          fontSize: '13px',
          fontFamily: FONT,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);
      const val = this.add
        .text(cpX + cpW - 26, sy, '', {
          fontSize: '13px',
          fontFamily: FONT,
          color: '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(1, 0.5);
      this.statValues.push(val);
    });

    // ===== Right: permanent upgrade shop =====
    const spX = 334;
    const spY = 94;
    const spW = width - spX - 34;
    const spH = 448;

    const sp = this.add.graphics();
    sp.fillStyle(0x1c0a16, 0.88);
    sp.fillRoundedRect(spX, spY, spW, spH, 14);
    sp.lineStyle(2, 0xf0c36a, 0.9);
    sp.strokeRoundedRect(spX, spY, spW, spH, 14);
    sp.lineStyle(1, 0x8a2c4e, 0.9);
    sp.strokeRoundedRect(spX + 5, spY + 5, spW - 10, spH - 10, 10);

    this.add
      .text(spX + 24, spY + 26, '永久强化', {
        fontSize: '17px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5);
    this.add
      .text(spX + spW - 24, spY + 26, '跨局保留 · 消耗碎片', {
        fontSize: '11px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(1, 0.5);

    SHOP_ITEMS.forEach((item, idx) => {
      const rowX = spX + 18;
      const rowW = spW - 36;
      const rowY = spY + 84 + idx * 88;
      const rowH = 76;

      const rg = this.add.graphics();
      rg.fillStyle(0x140810, 0.9);
      rg.fillRoundedRect(rowX, rowY - rowH / 2, rowW, rowH, 10);
      rg.lineStyle(1, 0x8a2c4e, 0.8);
      rg.strokeRoundedRect(rowX, rowY - rowH / 2, rowW, rowH, 10);
      // Icon medallion
      rg.fillStyle(0x3a0f22, 1);
      rg.fillCircle(rowX + 34, rowY, 20);
      rg.lineStyle(1.5, 0xf0c36a, 0.95);
      rg.strokeCircle(rowX + 34, rowY, 20);

      this.add
        .text(rowX + 34, rowY, item.glyph, {
          fontSize: '16px',
          fontFamily: FONT,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);

      const infoText = this.add
        .text(rowX + 66, rowY - 16, '', {
          fontSize: '15px',
          fontFamily: FONT,
          color: '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);

      this.add
        .text(rowX + 66, rowY + 16, item.bonusText, {
          fontSize: '12px',
          fontFamily: FONT,
          color: '#d7b3c2'
        })
        .setOrigin(0, 0.5);

      const pips = this.add.graphics();

      const btn = this.add
        .rectangle(rowX + rowW - 74, rowY, 128, 36, 0x7a1f3d)
        .setStrokeStyle(1.5, 0xf0c36a, 0.9)
        .setInteractive({ useHandCursor: true });

      const btnText = this.add
        .text(rowX + rowW - 74, rowY, '', {
          fontSize: '13px',
          fontFamily: FONT,
          color: '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);

      btn.on('pointerover', () => {
        const lv = this.saveData.metaUpgrades[item.key];
        if (lv < item.maxLevel && this.saveData.shards >= getMetaUpgradeCost(lv)) {
          btn.setFillStyle(0x9c2a52);
        }
      });
      btn.on('pointerout', () => {
        this.refreshAll();
      });
      btn.on('pointerdown', () => {
        const curLv = this.saveData.metaUpgrades[item.key];
        const curCost = getMetaUpgradeCost(curLv);
        if (curLv >= item.maxLevel || this.saveData.shards < curCost) return;
        this.saveData.shards -= curCost;
        this.saveData.metaUpgrades[item.key] = curLv + 1;
        writeSave(this.saveData);
        audioSynth.playUpgradePick();
        this.refreshAll();
      });

      this.shopRows.push({ item, infoText, pips, btn, btnText, rowX, rowY, rowW });
    });

    // ===== Start button =====
    const startBtn = this.add
      .rectangle(width / 2, 570, 240, 50, 0x7a1f3d)
      .setStrokeStyle(2, 0xf0c36a, 1);
    // subtle outer glow behind the button
    const btnGlow = this.add
      .image(width / 2, 570, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0xf0c36a)
      .setAlpha(0.2)
      .setScale(2.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    startBtn.setInteractive({ useHandCursor: true });

    this.add
      .text(width / 2, 570, '开始冒险', {
        fontSize: '20px',
        fontFamily: FONT,
        color: '#fdf3dc',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5);

    startBtn.on('pointerover', () => {
      startBtn.setFillStyle(0x9c2a52);
      btnGlow.setAlpha(0.38);
      startBtn.setScale(1.03);
    });
    startBtn.on('pointerout', () => {
      startBtn.setFillStyle(0x7a1f3d);
      btnGlow.setAlpha(0.2);
      startBtn.setScale(1);
    });
    startBtn.on('pointerdown', () => {
      this.scene.start('GameScene', {
        roomIndex: 1,
        playerStats: getStartingStats(this.saveData),
        shardsEarned: 0
      });
    });

    this.add
      .text(width / 2, height - 22, 'WASD 移动  ·  鼠标 瞄准与投掷乐器  ·  空格 冲刺', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#9a7a8c'
      })
      .setOrigin(0.5);

    this.refreshAll();
  }

  /** Renders the title into a crisp, quantized pixel-art canvas texture. */
  private createPixelTitle(key: string, text: string, fontSize: number): void {
    const measure = document.createElement('canvas').getContext('2d');
    if (!measure) return;
    const font = `bold ${fontSize}px ${FONT}`;
    measure.font = font;
    const pad = 8;
    const w = Math.ceil(measure.measureText(text).width) + pad * 2;
    const h = Math.ceil(fontSize * 1.35) + pad * 2;

    const tex = this.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Drop shadow
    ctx.fillStyle = '#4a0f22';
    ctx.fillText(text, w / 2 + 2, h / 2 + 3);
    // Thick pixel-style dark outline
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1c0712';
    ctx.strokeText(text, w / 2, h / 2);
    // Gold gradient fill
    const grad = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.8);
    grad.addColorStop(0, '#fff3c4');
    grad.addColorStop(0.5, '#f0c36a');
    grad.addColorStop(1, '#c98d3a');
    ctx.fillStyle = grad;
    ctx.fillText(text, w / 2, h / 2);

    // Pixelate: hard alpha edges + quantized colors
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 96) {
        d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0;
        continue;
      }
      d[i + 3] = 255;
      for (let c = 0; c < 3; c++) {
        d[i + c] = Math.min(255, Math.round(d[i + c] / 32) * 32);
      }
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
  }

  private refreshAll(): void {
    this.summaryText.setText(
      `碎片 ${this.saveData.shards}   ·   最高房间 ${this.saveData.bestRoom}   ·   通关 ${this.saveData.totalClears}`
    );

    const stats = getStartingStats(this.saveData);
    const values = [
      `${stats.maxHp}`,
      `${stats.bulletDamage}`,
      `${(1000 / stats.fireRateMs).toFixed(1)} 发/秒`,
      `${stats.moveSpeed}`
    ];
    this.statValues.forEach((t, i) => t.setText(values[i] ?? ''));

    for (const row of this.shopRows) {
      const { item, infoText, pips, btn, btnText, rowX, rowY } = row;
      const level = this.saveData.metaUpgrades[item.key];
      const cost = getMetaUpgradeCost(level);
      const isMax = level >= item.maxLevel;
      const affordable = !isMax && this.saveData.shards >= cost;

      infoText.setText(`${item.label}   Lv.${level}/${item.maxLevel}`);

      // Level pips (diamonds)
      pips.clear();
      const startPx = rowX + 196;
      for (let i = 0; i < item.maxLevel; i++) {
        const px = startPx + i * 12;
        const filled = i < level;
        pips.fillStyle(filled ? 0xf0c36a : 0x3a1f2e, 1);
        pips.fillPoints(
          [
            { x: px, y: rowY - 20 },
            { x: px + 4, y: rowY - 16 },
            { x: px, y: rowY - 12 },
            { x: px - 4, y: rowY - 16 }
          ],
          true
        );
      }

      if (isMax) {
        btn.setFillStyle(0x24121c);
        btn.setStrokeStyle(1, 0x5a3a4a, 0.8);
        btnText.setText('已满级');
        btnText.setColor('#9a7a8c');
      } else {
        btn.setFillStyle(affordable ? 0x7a1f3d : 0x24121c);
        btn.setStrokeStyle(1.5, affordable ? 0xf0c36a : 0x5a3a4a, affordable ? 0.9 : 0.7);
        btnText.setText(`${cost} 碎片`);
        btnText.setColor(affordable ? '#fdf3dc' : '#9a7a8c');
      }
    }
  }
}
