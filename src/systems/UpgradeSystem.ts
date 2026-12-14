import Phaser from 'phaser';
import { PlayerStats } from '../types/game';

export interface UpgradeOption {
  id: string;
  title: string;
  description: string;
  accentColor: number;
  apply: (stats: PlayerStats) => void;
}

export const UPGRADE_POOL: UpgradeOption[] = [
  {
    id: 'rapid_fire',
    title: '极速连射',
    description: '射速 +18%\n（射击更快）',
    accentColor: 0x22d3ee,
    apply: (stats) => {
      stats.fireRateMs = Math.max(70, Math.round(stats.fireRateMs * 0.82));
    }
  },
  {
    id: 'heavy_caliber',
    title: '重型口径',
    description: '子弹伤害 +1\n（命中伤害更高）',
    accentColor: 0xf97316,
    apply: (stats) => {
      stats.bulletDamage += 1;
    }
  },
  {
    id: 'split_shot',
    title: '分裂弹幕',
    description: '多重射击 +1\n（额外发射一发子弹）',
    accentColor: 0xa855f7,
    apply: (stats) => {
      stats.multishot = Math.min(5, stats.multishot + 1);
    }
  },
  {
    id: 'piercing_rounds',
    title: '穿透弹头',
    description: '穿透 +1\n（子弹可穿透敌人）',
    accentColor: 0x38bdf8,
    apply: (stats) => {
      stats.pierceCount += 1;
    }
  },
  {
    id: 'swift_boots',
    title: '疾风之靴',
    description: '移动速度 +35\n（走位更灵活）',
    accentColor: 0x4ade80,
    apply: (stats) => {
      stats.moveSpeed += 35;
    }
  },
  {
    id: 'phase_dash',
    title: '相位冲刺',
    description: '冲刺冷却 -22%\n（更频繁地冲刺）',
    accentColor: 0xfacc15,
    apply: (stats) => {
      stats.dashCooldownMs = Math.max(300, Math.round(stats.dashCooldownMs * 0.78));
    }
  },
  {
    id: 'vitality_core',
    title: '生命核心',
    description: '最大生命 +1 并回复 1 点\n（提升续航能力）',
    accentColor: 0xf43f5e,
    apply: (stats) => {
      stats.maxHp += 1;
      stats.hp = Math.min(stats.maxHp, stats.hp + 1);
    }
  }
];

export function pickRandomUpgrades(count = 3): UpgradeOption[] {
  const shuffled = Phaser.Utils.Array.Shuffle([...UPGRADE_POOL]);
  return shuffled.slice(0, count);
}
