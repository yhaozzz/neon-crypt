import Phaser from 'phaser';
import {
  getMetaUpgradeCost,
  getStartingStats,
  loadSave,
  loadSettings,
  MetaUpgrades,
  resetSave,
  SaveData,
  writeSave,
  writeSettings
} from '../systems/saveSystem';
import { audioSynth } from '../systems/audio';
import { TEXTURE_KEYS } from '../systems/textureFactory';
import {
  composeItemIconTexture,
  composePlayerTextures,
  DECORATION_ITEMS,
  DECORATION_SLOTS,
  DecorationSlot,
  getDecorationItem,
  PlayerLoadout,
  SLOT_LABELS
} from '../systems/customization';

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

type MenuIconKind = 'start' | 'continue' | 'stats' | 'wardrobe' | 'missions' | 'settings' | 'exit';

const FONT = '"Microsoft YaHei", "PingFang SC", sans-serif';

const SHOP_ITEMS: ShopItem[] = [
  { key: 'maxHpLevel', label: '生命强化', glyph: '命', bonusText: '基础最大生命 +1', maxLevel: 5 },
  { key: 'damageLevel', label: '能量核心', glyph: '伤', bonusText: '基础伤害 +1', maxLevel: 4 },
  { key: 'speedLevel', label: '推进器', glyph: '速', bonusText: '移动速度 +20', maxLevel: 5 },
  { key: 'fireRateLevel', label: '超频模块', glyph: '频', bonusText: '射速 +10%', maxLevel: 5 }
];

const MENU_ICONS: Record<MenuIconKind, string[]> = {
  start: [
    '............',
    '..#.........',
    '..###.......',
    '..#####.....',
    '..#######...',
    '..#########.',
    '..#########.',
    '..#######...',
    '..#####.....',
    '..###.......',
    '..#.........',
    '............'
  ],
  continue: [
    '............',
    '.....#......',
    '......#.....',
    '.......#....',
    '........#...',
    '#########...',
    '#########...',
    '........#...',
    '.......#....',
    '......#.....',
    '.....#......',
    '............'
  ],
  stats: [
    '............',
    '..##....##..',
    '.####..####.',
    '.##########.',
    '.##########.',
    '..########..',
    '...######...',
    '....####....',
    '.....##.....',
    '............',
    '............',
    '............'
  ],
  wardrobe: [
    '.....##.....',
    '....#..#....',
    '...#....#...',
    '..########..',
    '..#......#..',
    '.##########.',
    '.#..####..#.',
    '..#.####.#..',
    '..########..',
    '...######...',
    '....####....',
    '.....##.....'
  ],
  missions: [
    '............',
    '.##########.',
    '.#........#.',
    '.#.######.#.',
    '.#........#.',
    '.#.####...#.',
    '.#........#.',
    '.#.#####..#.',
    '.#........#.',
    '.##########.',
    '............',
    '............'
  ],
  settings: [
    '.....##.....',
    '.#...##...#.',
    '.##.####.##.',
    '..########..',
    '....####....',
    '.##.####.##.',
    '.##.####.##.',
    '....####....',
    '..########..',
    '.##.####.##.',
    '.#...##...#.',
    '.....##.....'
  ],
  exit: [
    '............',
    '..####......',
    '..#..#.#....',
    '..#..#..#...',
    '..#..#...#..',
    '..#..#..###.',
    '..#..#...#..',
    '..#..#..#...',
    '..#..#.#....',
    '..####......',
    '............',
    '............'
  ]
};

export class MenuScene extends Phaser.Scene {
  private saveData!: SaveData;
  private summaryText!: Phaser.GameObjects.Text;
  private statValues: Phaser.GameObjects.Text[] = [];
  private shopRows: ShopRowUI[] = [];
  private wardrobeSlot: DecorationSlot = 'outfit';

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    this.saveData = loadSave();
    this.wardrobeSlot = 'outfit';
    audioSynth.setMuted(loadSettings().muted);
    composePlayerTextures(this, this.saveData.loadout);
    this.showMainMenu();
  }

  // ===================== Shared backdrop =====================

  private clearView(): void {
    this.tweens.killAll();
    // NOTE: DisplayList.removeAll(true) only skips callbacks — it does NOT destroy
    // objects. Destroy every child explicitly so old interactive zones can't leak
    // into other sub-menu views and steal clicks.
    const existing = [...this.children.list];
    for (const child of existing) {
      child.destroy();
    }
    this.children.removeAll();
    this.statValues = [];
    this.shopRows = [];
  }

  private ensureTitleTexture(): void {
    if (!this.textures.exists('tex_menu_title')) {
      this.createPixelTitle('tex_menu_title', '祥子大小姐驾到，统统闪开！', 17);
    }
  }

  private drawBackdrop(): void {
    const { width, height } = this.scale;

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

    this.ensureTitleTexture();
    this.add.image(width / 2, 38, 'tex_menu_title').setScale(2);

    this.add
      .text(width / 2, 76, 'AVE MUJICA  ·  假面舞会的地下回廊', {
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
    this.summaryText.setText(
      `碎片 ${this.saveData.shards}   ·   最高房间 ${this.saveData.bestRoom}   ·   通关 ${this.saveData.totalClears}`
    );
  }

  private addTextButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void,
    danger = false
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const g = this.add.graphics();
    const baseFill = danger ? 0x4a1020 : 0x1c0a16;
    const hoverFill = danger ? 0x7a1f3d : 0x34112a;
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? hoverFill : baseFill, 0.96);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      g.lineStyle(2, 0xf0c36a, hover ? 1 : 0.85);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      g.lineStyle(1, 0x8a2c4e, 0.85);
      g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 6);
    };
    draw(false);

    const text = this.add
      .text(0, 0, label, {
        fontSize: '16px',
        fontFamily: FONT,
        color: danger ? '#fecdd3' : '#fdf3dc',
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
    return container;
  }

  private addMenuButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    iconKind: MenuIconKind,
    enabled: boolean,
    onClick: () => void
  ): void {
    const container = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x34112a : 0x1c0a16, 0.96);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(2, enabled ? 0xf0c36a : 0x6b4a4a, enabled ? (hover ? 1 : 0.85) : 0.5);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(1, hover ? 0xf9a8d4 : 0x8a2c4e, enabled ? (hover ? 0.95 : 0.8) : 0.4);
      g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 7);
    };
    draw(false);

    const iconG = this.add.graphics();
    this.drawMenuIcon(iconG, iconKind, -w / 2 + 36, 0, enabled);

    const text = this.add
      .text(10, 0, label, {
        fontSize: '19px',
        fontFamily: FONT,
        color: enabled ? '#fdf3dc' : '#8a6f7a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5);

    container.add([g, iconG, text]);

    if (enabled) {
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
    } else {
      container.setAlpha(0.55);
    }
  }

  private drawMenuIcon(
    g: Phaser.GameObjects.Graphics,
    kind: MenuIconKind,
    cx: number,
    cy: number,
    enabled: boolean
  ): void {
    const rows = MENU_ICONS[kind];
    const s = 2;
    const ox = cx - 12;
    const oy = cy - 12;
    g.fillStyle(enabled ? 0xf0c36a : 0x8a6f7a, 1);
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') {
          g.fillRect(ox + x * s, oy + y * s, s, s);
        }
      }
    }
  }

  // ===================== Main menu =====================

  private showMainMenu(): void {
    this.clearView();
    this.saveData = loadSave();
    this.drawBackdrop();

    const { width, height } = this.scale;

    const cleared = this.saveData.totalClears >= 1;
    const sakikoTex = cleared ? TEXTURE_KEYS.PLAYER_CUSTOM : TEXTURE_KEYS.PLAYER_CUSTOM_MASKED;

    this.add
      .image(165, 320, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0x67e8f9)
      .setAlpha(0.2)
      .setScale(2.1)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.ellipse(165, 396, 130, 22, 0x2a1020, 0.95).setStrokeStyle(1.5, 0xf0c36a, 0.6);
    this.add.image(165, 322, sakikoTex).setScale(4);
    this.add
      .text(165, 428, cleared ? '主角 · 祥子' : '主角 · 祥子（假面）', {
        fontSize: '13px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5);

    // Right side: the four Ave Mujica partners (masked until first clear)
    const gx = width - 155;
    this.add
      .image(gx, 310, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(cleared ? 0xf0c36a : 0xf43f5e)
      .setAlpha(0.18)
      .setScale(2.6)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.ellipse(gx, 408, 240, 24, 0x2a1020, 0.95).setStrokeStyle(1.5, 0xf0c36a, 0.6);
    const partners: Array<{ tex: string; x: number; y: number }> = [
      {
        tex: cleared ? TEXTURE_KEYS.ENEMY_CHASER : TEXTURE_KEYS.ENEMY_CHASER_MASKED,
        x: width - 215,
        y: 278
      },
      {
        tex: cleared ? TEXTURE_KEYS.ENEMY_SHOOTER : TEXTURE_KEYS.ENEMY_SHOOTER_MASKED,
        x: width - 95,
        y: 278
      },
      {
        tex: cleared ? TEXTURE_KEYS.ENEMY_DASHER : TEXTURE_KEYS.ENEMY_DASHER_MASKED,
        x: width - 215,
        y: 366
      },
      {
        tex: cleared ? TEXTURE_KEYS.BOSS : TEXTURE_KEYS.BOSS_MASKED,
        x: width - 95,
        y: 366
      }
    ];
    partners.forEach((p) => {
      this.add.image(p.x, p.y, p.tex).setScale(3);
    });
    this.add
      .text(gx, 428, cleared ? '伙伴们 · 睦 / 初华 / 海铃 / 若麦' : 'Ave Mujica · 假面之下', {
        fontSize: '13px',
        fontFamily: FONT,
        color: cleared ? '#f0c36a' : '#f9a8d4',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 3
      })
      .setOrigin(0.5);
    this.add
      .text(gx, 450, cleared ? '假面舞会已谢幕' : '通关后摘下面具', {
        fontSize: '10px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(0.5);

    const hasRun = !!this.saveData.currentRun;
    const entries: Array<{ label: string; icon: MenuIconKind; enabled: boolean; action: () => void }> = [
      { label: '开始游戏', icon: 'start', enabled: true, action: () => this.startNewRun() },
      { label: '继续游戏', icon: 'continue', enabled: hasRun, action: () => this.continueRun() },
      { label: '人物属性', icon: 'stats', enabled: true, action: () => this.showAttributes() },
      { label: '装饰工坊', icon: 'wardrobe', enabled: true, action: () => this.showWardrobe() },
      { label: '成就', icon: 'missions', enabled: true, action: () => this.showMissions() },
      { label: '游戏设置', icon: 'settings', enabled: true, action: () => this.showSettings() },
      { label: '退出游戏', icon: 'exit', enabled: true, action: () => this.showExitConfirm() }
    ];

    entries.forEach((entry, idx) => {
      this.addMenuButton(width / 2, 132 + idx * 48, 280, 44, entry.label, entry.icon, entry.enabled, entry.action);
    });

    this.add
      .text(width / 2, height - 22, 'WASD 移动  ·  鼠标 瞄准与投掷乐器  ·  空格 冲刺  ·  E 对话', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#9a7a8c'
      })
      .setOrigin(0.5);
  }

  private startNewRun(): void {
    audioSynth.playUpgradePick();
    const save = loadSave();
    save.currentRun = null;
    writeSave(save);
    this.scene.start('GameScene', {
      roomIndex: 1,
      playerStats: getStartingStats(save),
      shardsEarned: 0
    });
  }

  private continueRun(): void {
    const run = this.saveData.currentRun;
    if (!run) return;
    audioSynth.playUpgradePick();
    this.scene.start('GameScene', {
      roomIndex: run.roomIndex,
      playerStats: { ...run.playerStats },
      shardsEarned: run.shardsEarned
    });
  }

  // ===================== Attributes & shop =====================

  private showAttributes(): void {
    this.clearView();
    this.saveData = loadSave();
    this.drawBackdrop();

    const { width } = this.scale;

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

    this.add
      .image(cx, cpY + 150, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0x67e8f9)
      .setAlpha(0.22)
      .setScale(1.75)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.ellipse(cx, cpY + 256, 150, 26, 0x2a1020, 0.95).setStrokeStyle(1.5, 0xf0c36a, 0.65);
    this.add
      .image(
        cx,
        cpY + 170,
        this.saveData.totalClears >= 1
          ? TEXTURE_KEYS.PLAYER_CUSTOM
          : TEXTURE_KEYS.PLAYER_CUSTOM_MASKED
      )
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
        this.refreshAttributes();
      });
      btn.on('pointerdown', () => {
        const curLv = this.saveData.metaUpgrades[item.key];
        const curCost = getMetaUpgradeCost(curLv);
        if (curLv >= item.maxLevel || this.saveData.shards < curCost) return;
        this.saveData.shards -= curCost;
        this.saveData.metaUpgrades[item.key] = curLv + 1;
        writeSave(this.saveData);
        audioSynth.playUpgradePick();
        this.refreshAttributes();
      });

      this.shopRows.push({ item, infoText, pips, btn, btnText, rowX, rowY, rowW });
    });

    this.addTextButton(width / 2, 570, 220, 42, '返回主菜单', () => this.showMainMenu());

    this.refreshAttributes();
  }

  private refreshAttributes(): void {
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

  // ===================== Wardrobe =====================

  private showWardrobe(): void {
    this.clearView();
    this.saveData = loadSave();
    this.drawBackdrop();

    const { width } = this.scale;
    const cleared = this.saveData.totalClears >= 1;

    // Left preview panel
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
      .text(cx, cpY + 20, '主角  ·  装饰预览', {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    this.add
      .image(cx, cpY + 140, TEXTURE_KEYS.DECOR_GLOW)
      .setTint(0x67e8f9)
      .setAlpha(0.25)
      .setScale(1.8)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.add.ellipse(cx, cpY + 240, 150, 26, 0x2a1020, 0.95).setStrokeStyle(1.5, 0xf0c36a, 0.65);
    const previewKey = cleared ? TEXTURE_KEYS.PLAYER_CUSTOM : TEXTURE_KEYS.PLAYER_CUSTOM_MASKED;
    this.add.image(cx, cpY + 152, previewKey).setScale(5);
    this.add
      .text(cx, cpY + 268, '祥子', {
        fontSize: '22px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 4
      })
      .setOrigin(0.5);

    const divider = this.add.graphics();
    divider.lineStyle(1, 0xf0c36a, 0.35);
    divider.lineBetween(cpX + 24, cpY + 288, cpX + cpW - 24, cpY + 288);

    DECORATION_SLOTS.forEach((slot, i) => {
      const sy = cpY + 312 + i * 26;
      this.add
        .text(cpX + 26, sy, SLOT_LABELS[slot], {
          fontSize: '12px',
          fontFamily: FONT,
          color: '#f0c36a',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);
      const item = getDecorationItem(this.saveData.loadout[slot]);
      this.add
        .text(cpX + cpW - 26, sy, item?.name ?? '—', {
          fontSize: '12px',
          fontFamily: FONT,
          color: '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(1, 0.5);
    });
    this.add
      .text(cx, cpY + 426, '装饰素材 20 件 · 点击右侧更换', {
        fontSize: '10px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(0.5);

    // Right panel
    const spX = 334;
    const spY = 94;
    const spW = width - spX - 34;
    const spH = 448;
    const sp = this.add.graphics();
    sp.fillStyle(0x1c0a16, 0.9);
    sp.fillRoundedRect(spX, spY, spW, spH, 14);
    sp.lineStyle(2, 0xf0c36a, 0.9);
    sp.strokeRoundedRect(spX, spY, spW, spH, 14);
    sp.lineStyle(1, 0x8a2c4e, 0.95);
    sp.strokeRoundedRect(spX + 5, spY + 5, spW - 10, spH - 10, 10);

    this.add
      .text(spX + 24, spY + 26, '装饰工坊', {
        fontSize: '17px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold'
      })
      .setOrigin(0, 0.5);
    this.add
      .text(spX + spW - 24, spY + 26, '已解锁全部素材', {
        fontSize: '11px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(1, 0.5);

    // Slot tabs
    const tabW = 128;
    const tabGap = 12;
    const tabStartX = spX + (spW - (tabW * 4 + tabGap * 3)) / 2;
    DECORATION_SLOTS.forEach((slot, i) => {
      const tx = tabStartX + i * (tabW + tabGap) + tabW / 2;
      const active = slot === this.wardrobeSlot;
      const tab = this.add
        .rectangle(tx, spY + 66, tabW, 32, active ? 0x7a1f3d : 0x1c0a16)
        .setStrokeStyle(1.5, active ? 0xf0c36a : 0x5a3a4a, active ? 1 : 0.8)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(tx, spY + 66, SLOT_LABELS[slot], {
          fontSize: '15px',
          fontFamily: FONT,
          color: active ? '#fdf3dc' : '#c9a2b8',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);
      tab.on('pointerdown', () => {
        this.wardrobeSlot = slot;
        audioSynth.playHit();
        this.showWardrobe();
      });
    });

    // Items list for current slot
    const items = DECORATION_ITEMS.filter((it) => it.slot === this.wardrobeSlot);
    const rowX = spX + 22;
    const rowW = spW - 44;
    const rowH = 46;
    const rowStart = spY + 112;
    const rowStep = 55;
    items.forEach((item, idx) => {
      const ry = rowStart + idx * rowStep;
      const equipped = this.saveData.loadout[this.wardrobeSlot] === item.id;
      const row = this.add
        .rectangle(rowX + rowW / 2, ry, rowW, rowH, equipped ? 0x2a1024 : 0x140810)
        .setStrokeStyle(equipped ? 2 : 1, equipped ? 0xf0c36a : 0x5a2a3c, equipped ? 1 : 0.7)
        .setInteractive({ useHandCursor: true });

      // Only the decoration asset itself (trimmed & upscaled into a thumbnail)
      if (item.overlayKey) {
        const iconKey = `deco_icon_${item.id}`;
        composeItemIconTexture(this, iconKey, item.overlayKey);
        this.add.image(rowX + 38, ry, iconKey);
      } else {
        this.add
          .text(rowX + 38, ry, '无', {
            fontSize: '14px',
            fontFamily: FONT,
            color: '#6b4a5a',
            fontStyle: 'bold'
          })
          .setOrigin(0.5);
      }
      this.add
        .text(rowX + 70, ry - 8, item.name, {
          fontSize: '15px',
          fontFamily: FONT,
          color: equipped ? '#f0c36a' : '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);
      this.add
        .text(rowX + 70, ry + 10, item.description, {
          fontSize: '11px',
          fontFamily: FONT,
          color: '#b891a6'
        })
        .setOrigin(0, 0.5);
      if (equipped) {
        this.add
          .text(rowX + rowW - 16, ry, '已装备', {
            fontSize: '12px',
            fontFamily: FONT,
            color: '#f9a8d4',
            fontStyle: 'bold'
          })
          .setOrigin(1, 0.5);
      }

      row.on('pointerover', () => {
        if (!equipped) row.setFillStyle(0x24101c);
      });
      row.on('pointerout', () => {
        if (!equipped) row.setFillStyle(0x140810);
      });
      row.on('pointerdown', () => {
        this.equipDecoration(item.id);
      });
    });

    this.addTextButton(width / 2, 574, 220, 42, '返回主菜单', () => this.showMainMenu());
  }

  private equipDecoration(itemId: string): void {
    const item = getDecorationItem(itemId);
    if (!item) return;
    const next: PlayerLoadout = { ...this.saveData.loadout, [item.slot]: item.id };
    this.saveData.loadout = next;
    writeSave(this.saveData);
    composePlayerTextures(this, next);
    audioSynth.playUpgradePick();
    this.showWardrobe();
  }

  // ===================== Missions =====================

  private showMissions(): void {
    this.clearView();
    this.saveData = loadSave();
    this.drawBackdrop();

    const { width } = this.scale;
    const panelX = 100;
    const panelY = 96;
    const panelW = 760;
    const panelH = 446;

    const panel = this.add.graphics();
    panel.fillStyle(0x1c0a16, 0.9);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 14);
    panel.lineStyle(2, 0xf0c36a, 0.9);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 14);
    panel.lineStyle(1, 0x8a2c4e, 0.95);
    panel.strokeRoundedRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);

    this.add
      .text(width / 2, panelY + 28, '成 就', {
        fontSize: '20px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 4
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, panelY + 52, '假面舞会的舞台记录与挑战', {
        fontSize: '11px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(0.5);

    const save = this.saveData;
    const effectiveBest = Math.max(save.bestRoom, save.currentRun?.roomIndex ?? 0);
    const metaTotal =
      save.metaUpgrades.maxHpLevel +
      save.metaUpgrades.damageLevel +
      save.metaUpgrades.speedLevel +
      save.metaUpgrades.fireRateLevel;

    const missions = [
      {
        title: '第一部分的谢幕',
        desc: '抵达第五幕 · 巡演中的静默',
        done: effectiveBest >= 5,
        value: `${Math.min(effectiveBest, 5)}/5`
      },
      {
        title: '走出 Mortis 的舞台',
        desc: '抵达第九幕 · RiNG 的重组请求',
        done: effectiveBest >= 9,
        value: `${Math.min(effectiveBest, 9)}/9`
      },
      {
        title: '直面不可靠',
        desc: '抵达第十三幕 · 不再复活的乐队',
        done: effectiveBest >= 13,
        value: `${Math.min(effectiveBest, 13)}/13`
      },
      {
        title: '被点燃的嫉妒',
        desc: '抵达第十七幕 · 写满祥子的歌词',
        done: effectiveBest >= 17,
        value: `${Math.min(effectiveBest, 17)}/17`
      },
      {
        title: '通往小豆岛',
        desc: '抵达第二十幕 · 小豆岛的初音',
        done: effectiveBest >= 20,
        value: `${Math.min(effectiveBest, 20)}/20`
      },
      {
        title: '猩红落幕',
        desc: '在小豆岛击败若麦与初华，通关一次',
        done: save.totalClears >= 1,
        value: `${Math.min(save.totalClears, 1)}/1`
      },
      {
        title: '假面收藏家',
        desc: '累计获得 100 碎片',
        done: save.totalShardsEarned >= 100,
        value: `${Math.min(save.totalShardsEarned, 100)}/100`
      },
      {
        title: '强化大师',
        desc: '永久强化总等级达到 10 级',
        done: metaTotal >= 10,
        value: `${Math.min(metaTotal, 10)}/10`
      }
    ];

    const rowX = panelX + 24;
    const rowW = panelW - 48;
    const startY = panelY + 84;
    const rowH = 42;

    missions.forEach((m, idx) => {
      const ry = startY + idx * (rowH + 2);
      const rg = this.add.graphics();
      rg.fillStyle(idx % 2 === 0 ? 0x140810 : 0x1a0c15, 0.85);
      rg.fillRoundedRect(rowX, ry - rowH / 2, rowW, rowH, 8);

      const mx = rowX + 26;
      if (m.done) {
        rg.fillStyle(0xf0c36a, 1);
        rg.fillPoints(
          [
            { x: mx, y: ry - 7 },
            { x: mx + 7, y: ry },
            { x: mx, y: ry + 7 },
            { x: mx - 7, y: ry }
          ],
          true
        );
        rg.fillStyle(0x2a0a18, 1);
        rg.fillRect(mx - 3, ry, 2, 3);
        rg.fillRect(mx - 1, ry + 1, 2, 2);
        rg.fillRect(mx + 1, ry - 1, 2, 2);
        rg.fillRect(mx + 3, ry - 3, 2, 2);
      } else {
        rg.lineStyle(1.5, 0x8a5a6a, 0.9);
        rg.strokePoints(
          [
            { x: mx, y: ry - 7 },
            { x: mx + 7, y: ry },
            { x: mx, y: ry + 7 },
            { x: mx - 7, y: ry }
          ],
          true,
          true
        );
      }

      this.add
        .text(rowX + 48, ry - 8, m.title, {
          fontSize: '14px',
          fontFamily: FONT,
          color: m.done ? '#f0c36a' : '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);

      this.add
        .text(rowX + 48, ry + 9, m.desc, {
          fontSize: '11px',
          fontFamily: FONT,
          color: '#b891a6'
        })
        .setOrigin(0, 0.5);

      this.add
        .text(rowX + rowW - 18, ry, m.done ? '已完成' : m.value, {
          fontSize: '13px',
          fontFamily: FONT,
          color: m.done ? '#f9a8d4' : '#8a6f7a',
          fontStyle: 'bold'
        })
        .setOrigin(1, 0.5);
    });

    this.addTextButton(width / 2, 574, 220, 42, '返回主菜单', () => this.showMainMenu());
  }

  // ===================== Settings =====================

  private showSettings(): void {
    this.clearView();
    this.saveData = loadSave();
    this.drawBackdrop();

    const { width } = this.scale;
    const settings = loadSettings();

    const panelX = 230;
    const panelY = 120;
    const panelW = 500;
    const panelH = 380;

    const panel = this.add.graphics();
    panel.fillStyle(0x1c0a16, 0.9);
    panel.fillRoundedRect(panelX, panelY, panelW, panelH, 14);
    panel.lineStyle(2, 0xf0c36a, 0.9);
    panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 14);
    panel.lineStyle(1, 0x8a2c4e, 0.95);
    panel.strokeRoundedRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);

    this.add
      .text(width / 2, panelY + 32, '游 戏 设 置', {
        fontSize: '20px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 4
      })
      .setOrigin(0.5);

    const rowX = panelX + 40;
    const rowW = panelW - 80;
    const makeRow = (y: number, title: string, desc: string) => {
      const rg = this.add.graphics();
      rg.fillStyle(0x140810, 0.85);
      rg.fillRoundedRect(rowX, y - 30, rowW, 60, 9);
      rg.lineStyle(1, 0x8a2c4e, 0.6);
      rg.strokeRoundedRect(rowX, y - 30, rowW, 60, 9);
      this.add
        .text(rowX + 20, y - 9, title, {
          fontSize: '15px',
          fontFamily: FONT,
          color: '#fdf3dc',
          fontStyle: 'bold'
        })
        .setOrigin(0, 0.5);
      this.add
        .text(rowX + 20, y + 11, desc, {
          fontSize: '11px',
          fontFamily: FONT,
          color: '#b891a6'
        })
        .setOrigin(0, 0.5);
    };

    makeRow(panelY + 108, '音效', '开启或关闭所有合成音效');
    const soundBtn = this.add
      .rectangle(rowX + rowW - 78, panelY + 108, 116, 36, settings.muted ? 0x24121c : 0x7a1f3d)
      .setStrokeStyle(1.5, 0xf0c36a, 0.9)
      .setInteractive({ useHandCursor: true });
    const soundTxt = this.add
      .text(rowX + rowW - 78, panelY + 108, settings.muted ? '关闭' : '开启', {
        fontSize: '14px',
        fontFamily: FONT,
        color: '#fdf3dc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    soundBtn.on('pointerdown', () => {
      const cur = loadSettings();
      cur.muted = !cur.muted;
      writeSettings(cur);
      audioSynth.setMuted(cur.muted);
      soundTxt.setText(cur.muted ? '关闭' : '开启');
      soundBtn.setFillStyle(cur.muted ? 0x24121c : 0x7a1f3d);
      if (!cur.muted) audioSynth.playUpgradePick();
    });

    makeRow(panelY + 184, '屏幕震动', '受到伤害、Boss 登场等时的镜头震动');
    const shakeBtn = this.add
      .rectangle(rowX + rowW - 78, panelY + 184, 116, 36, settings.screenShake ? 0x7a1f3d : 0x24121c)
      .setStrokeStyle(1.5, 0xf0c36a, 0.9)
      .setInteractive({ useHandCursor: true });
    const shakeTxt = this.add
      .text(rowX + rowW - 78, panelY + 184, settings.screenShake ? '开启' : '关闭', {
        fontSize: '14px',
        fontFamily: FONT,
        color: '#fdf3dc',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    shakeBtn.on('pointerdown', () => {
      const cur = loadSettings();
      cur.screenShake = !cur.screenShake;
      writeSettings(cur);
      shakeTxt.setText(cur.screenShake ? '开启' : '关闭');
      shakeBtn.setFillStyle(cur.screenShake ? 0x7a1f3d : 0x24121c);
    });

    makeRow(panelY + 260, '重置存档', '清空碎片、永久强化与当前进度');
    const resetBtn = this.add
      .rectangle(rowX + rowW - 78, panelY + 260, 116, 36, 0x4a1020)
      .setStrokeStyle(1.5, 0xf0c36a, 0.9)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(rowX + rowW - 78, panelY + 260, '重置', {
        fontSize: '14px',
        fontFamily: FONT,
        color: '#fecdd3',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);
    resetBtn.on('pointerdown', () => {
      this.showConfirm(
        '重置存档',
        '确定要清空所有碎片、永久强化和当前进度吗？此操作无法撤销。',
        '确认重置',
        () => {
          resetSave();
          this.saveData = loadSave();
          composePlayerTextures(this, this.saveData.loadout);
          audioSynth.playPlayerHit();
          this.showSettings();
        }
      );
    });

    this.add
      .text(width / 2, panelY + 332, '游戏中点击右上角「开发者模式」按钮打开（Esc 关闭）', {
        fontSize: '11px',
        fontFamily: FONT,
        color: '#f0c36a'
      })
      .setOrigin(0.5);

    this.addTextButton(width / 2, 574, 220, 42, '返回主菜单', () => this.showMainMenu());
  }

  // ===================== Exit & confirmations ====================

  private showExitConfirm(): void {
    this.showConfirm('退出游戏', '确定要退出「祥子大小姐驾到，统统闪开！」吗？', '确认退出', () => {
      try {
        window.close();
      } catch {
        // Browsers may block closing; fall through to goodbye screen.
      }
      this.showGoodbye();
    });
  }

  private showConfirm(title: string, desc: string, confirmLabel: string, onConfirm: () => void): void {
    const { width, height } = this.scale;
    const blocker = this.add
      .rectangle(width / 2, height / 2, width, height, 0x07030a, 0.72)
      .setInteractive();
    blocker.setDepth(200);

    const px = width / 2;
    const py = height / 2;
    const pw = 420;
    const ph = 190;
    const g = this.add.graphics().setDepth(201);
    g.fillStyle(0x1c0a16, 0.98);
    g.fillRoundedRect(px - pw / 2, py - ph / 2, pw, ph, 14);
    g.lineStyle(2, 0xf0c36a, 0.95);
    g.strokeRoundedRect(px - pw / 2, py - ph / 2, pw, ph, 14);
    g.lineStyle(1, 0x8a2c4e, 0.9);
    g.strokeRoundedRect(px - pw / 2 + 5, py - ph / 2 + 5, pw - 10, ph - 10, 10);

    const titleT = this.add
      .text(px, py - 58, title, {
        fontSize: '18px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold'
      })
      .setOrigin(0.5)
      .setDepth(202);
    const descT = this.add
      .text(px, py - 16, desc, {
        fontSize: '12px',
        fontFamily: FONT,
        color: '#e9cfd9',
        align: 'center',
        wordWrap: { width: pw - 50 }
      })
      .setOrigin(0.5)
      .setDepth(202);

    const overlays: Phaser.GameObjects.GameObject[] = [blocker, g, titleT, descT];
    const cleanup = () => {
      for (const o of overlays) o.destroy();
    };
    const makeConfirmBtn = (
      bx: number,
      label: string,
      danger: boolean,
      onClick: () => void
    ) => {
      const btn = this.add
        .rectangle(bx, py + 48, 150, 38, danger ? 0x4a1020 : 0x1c0a16)
        .setStrokeStyle(2, 0xf0c36a, 0.9)
        .setDepth(202)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(bx, py + 48, label, {
          fontSize: '15px',
          fontFamily: FONT,
          color: danger ? '#fecdd3' : '#fdf3dc',
          fontStyle: 'bold',
          stroke: '#2a0a18',
          strokeThickness: 3
        })
        .setOrigin(0.5)
        .setDepth(203);
      overlays.push(btn, txt);
      btn.on('pointerover', () => btn.setFillStyle(danger ? 0x7a1f3d : 0x34112a));
      btn.on('pointerout', () => btn.setFillStyle(danger ? 0x4a1020 : 0x1c0a16));
      btn.on('pointerdown', () => {
        cleanup();
        onClick();
      });
    };

    makeConfirmBtn(px - 90, confirmLabel, true, onConfirm);
    makeConfirmBtn(px + 90, '取消', false, () => {
      cleanup();
    });
  }

  private showGoodbye(): void {
    this.clearView();
    this.drawBackdrop();
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height / 2 - 50, '感谢游玩！', {
        fontSize: '36px',
        fontFamily: FONT,
        color: '#f0c36a',
        fontStyle: 'bold',
        stroke: '#2a0a18',
        strokeThickness: 6
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 6, '「祥子大小姐驾到，统统闪开！」', {
        fontSize: '16px',
        fontFamily: FONT,
        color: '#f9a8d4',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 42, '现在可以安全关闭窗口了', {
        fontSize: '13px',
        fontFamily: FONT,
        color: '#b891a6'
      })
      .setOrigin(0.5);

    this.addTextButton(width / 2, height / 2 + 110, 220, 42, '返回主菜单', () => this.showMainMenu());
  }

  // ===================== Pixel title =====================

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

    ctx.fillStyle = '#4a0f22';
    ctx.fillText(text, w / 2 + 2, h / 2 + 3);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1c0712';
    ctx.strokeText(text, w / 2, h / 2);
    const grad = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.8);
    grad.addColorStop(0, '#fff3c4');
    grad.addColorStop(0.5, '#f0c36a');
    grad.addColorStop(1, '#c98d3a');
    ctx.fillStyle = grad;
    ctx.fillText(text, w / 2, h / 2);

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
}
