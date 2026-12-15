import { DEFAULT_PLAYER_STATS, PlayerStats } from '../types/game';
import { DEFAULT_LOADOUT, normalizeLoadout, PlayerLoadout } from './customization';

const SAVE_KEY = 'neon_crypt_save_v1';
const SETTINGS_KEY = 'neon_crypt_settings_v1';

export interface MetaUpgrades {
  maxHpLevel: number;
  damageLevel: number;
  speedLevel: number;
  fireRateLevel: number;
}

export interface RunSaveData {
  roomIndex: number;
  playerStats: PlayerStats;
  shardsEarned: number;
}

export interface SaveData {
  shards: number;
  bestRoom: number;
  totalClears: number;
  totalShardsEarned: number;
  metaUpgrades: MetaUpgrades;
  currentRun: RunSaveData | null;
  talkedNpcs: string[];
  loadout: PlayerLoadout;
}

export interface GameSettings {
  muted: boolean;
  screenShake: boolean;
}

const DEFAULT_SAVE: SaveData = {
  shards: 0,
  bestRoom: 0,
  totalClears: 0,
  totalShardsEarned: 0,
  metaUpgrades: {
    maxHpLevel: 0,
    damageLevel: 0,
    speedLevel: 0,
    fireRateLevel: 0
  },
  currentRun: null,
  talkedNpcs: [],
  loadout: { ...DEFAULT_LOADOUT }
};

const DEFAULT_SETTINGS: GameSettings = {
  muted: false,
  screenShake: true
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    let currentRun: RunSaveData | null = null;
    if (parsed.currentRun && typeof parsed.currentRun === 'object') {
      const cr = parsed.currentRun as Partial<RunSaveData>;
      currentRun = {
        roomIndex: typeof cr.roomIndex === 'number' ? cr.roomIndex : 1,
        shardsEarned: typeof cr.shardsEarned === 'number' ? cr.shardsEarned : 0,
        playerStats: { ...DEFAULT_PLAYER_STATS, ...(cr.playerStats ?? {}) }
      };
    }
    return {
      shards: parsed.shards ?? 0,
      bestRoom: parsed.bestRoom ?? 0,
      totalClears: parsed.totalClears ?? 0,
      totalShardsEarned: parsed.totalShardsEarned ?? parsed.shards ?? 0,
      metaUpgrades: {
        ...DEFAULT_SAVE.metaUpgrades,
        ...(parsed.metaUpgrades ?? {})
      },
      currentRun,
      talkedNpcs: Array.isArray(parsed.talkedNpcs) ? parsed.talkedNpcs : [],
      loadout: normalizeLoadout(parsed.loadout)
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

export function resetSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      muted: parsed.muted ?? DEFAULT_SETTINGS.muted,
      screenShake: parsed.screenShake ?? DEFAULT_SETTINGS.screenShake
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeSettings(data: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateRunProgress(run: RunSaveData | null): void {
  const save = loadSave();
  save.currentRun = run;
  writeSave(save);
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
