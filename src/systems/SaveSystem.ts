import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';

const SAVE_KEY = 'neon_crypt_save_v1';

export interface MetaUpgrades {
  maxHpLevel: number;
  damageLevel: number;
  speedLevel: number;
  fireRateLevel: number;
}

export interface SaveData {
  shards: number;
  bestRoom: number;
  totalClears: number;
  metaUpgrades: MetaUpgrades;
}

const DEFAULT_SAVE: SaveData = {
  shards: 0,
  bestRoom: 0,
  totalClears: 0,
  metaUpgrades: {
    maxHpLevel: 0,
    damageLevel: 0,
    speedLevel: 0,
    fireRateLevel: 0
  }
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      shards: parsed.shards ?? 0,
      bestRoom: parsed.bestRoom ?? 0,
      totalClears: parsed.totalClears ?? 0,
      metaUpgrades: {
        ...DEFAULT_SAVE.metaUpgrades,
        ...(parsed.metaUpgrades ?? {})
      }
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function getMetaUpgradeCost(level: number): number {
  return 10 + level * 10;
}

export function getStartingStats(save: SaveData): PlayerStats {
  const stats: PlayerStats = { ...DEFAULT_PLAYER_STATS };
  stats.maxHp += save.metaUpgrades.maxHpLevel;
  stats.hp = stats.maxHp;
  stats.bulletDamage += save.metaUpgrades.damageLevel;
  stats.moveSpeed += save.metaUpgrades.speedLevel * 20;
  stats.fireRateMs = Math.max(
    80,
    Math.round(stats.fireRateMs * Math.pow(0.9, save.metaUpgrades.fireRateLevel))
  );
  return stats;
}
