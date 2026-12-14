export interface PlayerStats {
  maxHp: number;
  hp: number;
  moveSpeed: number;
  fireRateMs: number;
  bulletSpeed: number;
  bulletDamage: number;
  dashSpeed: number;
  dashDurationMs: number;
  dashCooldownMs: number;
  pierceCount: number;
  multishot: number;
}

export const DEFAULT_PLAYER_STATS: PlayerStats = {
  maxHp: 5,
  hp: 5,
  moveSpeed: 240,
  fireRateMs: 180,
  bulletSpeed: 560,
  bulletDamage: 1,
  dashSpeed: 640,
  dashDurationMs: 150,
  dashCooldownMs: 900,
  pierceCount: 0,
  multishot: 1
};
