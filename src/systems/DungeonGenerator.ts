import Phaser from 'phaser';
import { EnemyType } from '../entities/Enemy';
import { TEXTURE_KEYS } from './TextureFactory';

export interface ObstacleDef {
  x: number;
  y: number;
  key: string;
  /** Displayed (post-scale) size used for spawn clearance checks. */
  w: number;
  h: number;
  scale?: number;
}

export interface GlowDecor {
  x: number;
  y: number;
  tint: number;
  scale: number;
  alpha: number;
}

export interface RoomConfig {
  roomIndex: number;
  totalRooms: number;
  chapterTitle: string;
  chapterSubtitle: string;
  width: number;
  height: number;
  floorKey: string;
  wallKey: string;
  ambientTint: number;
  obstacles: ObstacleDef[];
  glows: GlowDecor[];
  spawns: Array<{ x: number; y: number; type: EnemyType }>;
}

type ThemeDef = Omit<RoomConfig, 'roomIndex' | 'totalRooms' | 'spawns'>;

const K = TEXTURE_KEYS;
const o = (
  key: string,
  x: number,
  y: number,
  w: number,
  h: number,
  scale = 1
): ObstacleDef => ({
  x,
  y,
  key,
  w,
  h,
  scale
});

/** Six chapters loosely following the Ave Mujica story arc. */
const THEMES: ThemeDef[] = [
  // 1. Masquerade ballroom
  {
    chapterTitle: '第一幕 · 假面舞会',
    chapterSubtitle: 'Masquerade Overture',
    width: 1440,
    height: 1000,
    floorKey: K.FLOOR_BALLROOM,
    wallKey: K.WALL_BALLROOM,
    ambientTint: 0xf6d9a8,
    obstacles: [
      o(K.OBSTACLE_PILLAR, 320, 240, 32, 56),
      o(K.OBSTACLE_PILLAR, 320, 420, 32, 56),
      o(K.OBSTACLE_PILLAR, 320, 600, 32, 56),
      o(K.OBSTACLE_PILLAR, 320, 780, 32, 56),
      o(K.OBSTACLE_PILLAR, 1120, 240, 32, 56),
      o(K.OBSTACLE_PILLAR, 1120, 420, 32, 56),
      o(K.OBSTACLE_PILLAR, 1120, 600, 32, 56),
      o(K.OBSTACLE_PILLAR, 1120, 780, 32, 56),
      o(K.OBSTACLE_CANDELABRA, 600, 300, 24, 48),
      o(K.OBSTACLE_CANDELABRA, 840, 300, 24, 48),
      o(K.OBSTACLE_CANDELABRA, 600, 700, 24, 48),
      o(K.OBSTACLE_CANDELABRA, 840, 700, 24, 48),
      o(K.OBSTACLE_BANQUET, 430, 160, 64, 32),
      o(K.OBSTACLE_BANQUET, 1010, 160, 64, 32)
    ],
    glows: [
      { x: 720, y: 260, tint: 0xf6d9a8, scale: 2.6, alpha: 0.32 },
      { x: 720, y: 620, tint: 0xf6d9a8, scale: 2.3, alpha: 0.28 },
      { x: 220, y: 500, tint: 0xf9a8d4, scale: 1.9, alpha: 0.22 },
      { x: 1220, y: 500, tint: 0xf9a8d4, scale: 1.9, alpha: 0.22 }
    ]
  },
  // 2. Doloris' island
  {
    chapterTitle: '第二幕 · 潮声孤岛',
    chapterSubtitle: 'Doloris · Thalassa',
    width: 1520,
    height: 1040,
    floorKey: K.FLOOR_ISLAND,
    wallKey: K.WALL_ISLAND,
    ambientTint: 0x7dd3fc,
    obstacles: [
      o(K.OBSTACLE_ROCK, 240, 220, 56, 44),
      o(K.OBSTACLE_ROCK, 1270, 300, 56, 44),
      o(K.OBSTACLE_ROCK, 300, 650, 56, 44),
      o(K.OBSTACLE_ROCK, 1200, 780, 56, 44),
      o(K.OBSTACLE_ROCK, 760, 580, 56, 44),
      o(K.OBSTACLE_CORAL, 430, 420, 40, 36),
      o(K.OBSTACLE_CORAL, 470, 448, 40, 36),
      o(K.OBSTACLE_CORAL, 900, 820, 40, 36),
      o(K.OBSTACLE_CORAL, 938, 848, 40, 36),
      o(K.OBSTACLE_CORAL, 1120, 560, 40, 36),
      o(K.OBSTACLE_SPIRE, 700, 290, 28, 48),
      o(K.OBSTACLE_SPIRE, 1350, 830, 28, 48),
      o(K.OBSTACLE_SPIRE, 420, 760, 28, 48),
      o(K.OBSTACLE_SPIRE, 1040, 300, 28, 48)
    ],
    glows: [
      { x: 420, y: 340, tint: 0x67e8f9, scale: 2.3, alpha: 0.26 },
      { x: 980, y: 500, tint: 0x67e8f9, scale: 2.6, alpha: 0.28 },
      { x: 400, y: 820, tint: 0xf9a8d4, scale: 2.1, alpha: 0.22 },
      { x: 1100, y: 780, tint: 0x67e8f9, scale: 2.2, alpha: 0.24 },
      { x: 760, y: 240, tint: 0xf9a8d4, scale: 1.8, alpha: 0.2 }
    ]
  },
  // 3. Mortis' theatre
  {
    chapterTitle: '第三幕 · 无声剧场',
    chapterSubtitle: 'Mortis · The Stage',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    ambientTint: 0xfde68a,
    obstacles: [
      o(K.OBSTACLE_SPEAKER, 170, 250, 36, 52),
      o(K.OBSTACLE_SPEAKER, 170, 320, 36, 52),
      o(K.OBSTACLE_SPEAKER, 170, 390, 36, 52),
      o(K.OBSTACLE_SPEAKER, 1230, 250, 36, 52),
      o(K.OBSTACLE_SPEAKER, 1230, 320, 36, 52),
      o(K.OBSTACLE_SPEAKER, 1230, 390, 36, 52),
      o(K.OBSTACLE_SPEAKER, 620, 150, 36, 52),
      o(K.OBSTACLE_SPEAKER, 780, 150, 36, 52),
      o(K.OBSTACLE_MIC, 440, 220, 20, 52),
      o(K.OBSTACLE_MIC, 960, 220, 20, 52),
      o(K.OBSTACLE_MIC, 540, 780, 20, 52),
      o(K.OBSTACLE_MIC, 860, 780, 20, 52),
      o(K.OBSTACLE_CRATE, 300, 650, 40, 36),
      o(K.OBSTACLE_CRATE, 345, 685, 40, 36),
      o(K.OBSTACLE_CRATE, 1055, 650, 40, 36),
      o(K.OBSTACLE_CRATE, 1100, 685, 40, 36),
      o(K.OBSTACLE_CRATE, 200, 850, 40, 36),
      o(K.OBSTACLE_CRATE, 1200, 850, 40, 36)
    ],
    glows: [
      { x: 460, y: 300, tint: 0xfde68a, scale: 2.1, alpha: 0.26 },
      { x: 700, y: 300, tint: 0xf9a8d4, scale: 2.4, alpha: 0.28 },
      { x: 940, y: 300, tint: 0xfde68a, scale: 2.1, alpha: 0.26 },
      { x: 700, y: 700, tint: 0xfde68a, scale: 2.8, alpha: 0.2 }
    ]
  },
  // 4. Amoris' neon stream studio
  {
    chapterTitle: '第四幕 · 霓虹假面',
    chapterSubtitle: 'Amoris · On Air',
    width: 1560,
    height: 1040,
    floorKey: K.FLOOR_NEON,
    wallKey: K.WALL_NEON,
    ambientTint: 0xf472b6,
    obstacles: [
      o(K.OBSTACLE_RINGLIGHT, 360, 260, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 560, 260, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 1000, 260, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 1200, 260, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 360, 700, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 560, 700, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 1000, 700, 32, 56),
      o(K.OBSTACLE_RINGLIGHT, 1200, 700, 32, 56),
      o(K.OBSTACLE_CAMERA, 240, 480, 36, 50),
      o(K.OBSTACLE_CAMERA, 1320, 480, 36, 50),
      o(K.OBSTACLE_CAMERA, 240, 820, 36, 50),
      o(K.OBSTACLE_CAMERA, 1320, 820, 36, 50),
      o(K.OBSTACLE_MONITOR, 440, 480, 56, 36),
      o(K.OBSTACLE_MONITOR, 1120, 480, 56, 36),
      o(K.OBSTACLE_MONITOR, 780, 200, 56, 36)
    ],
    glows: [
      { x: 780, y: 320, tint: 0xff4fa3, scale: 2.5, alpha: 0.3 },
      { x: 780, y: 620, tint: 0x38bdf8, scale: 2.3, alpha: 0.26 },
      { x: 400, y: 490, tint: 0x38bdf8, scale: 1.9, alpha: 0.22 },
      { x: 1160, y: 490, tint: 0xff4fa3, scale: 1.9, alpha: 0.22 },
      { x: 780, y: 860, tint: 0xff4fa3, scale: 1.8, alpha: 0.2 }
    ]
  },
  // 5. Timoris' midnight street
  {
    chapterTitle: '第五幕 · 月下长街',
    chapterSubtitle: 'Timoris · Midnight City',
    width: 1480,
    height: 1020,
    floorKey: K.FLOOR_STREET,
    wallKey: K.WALL_STREET,
    ambientTint: 0xfbbf24,
    obstacles: [
      // Buildings (huge landmarks)
      o(K.OBSTACLE_BUILDING_A, 300, 260, 192, 144, 2),
      o(K.OBSTACLE_BUILDING_B, 230, 600, 128, 192, 2),
      o(K.OBSTACLE_BUILDING_A, 1180, 260, 192, 144, 2),
      o(K.OBSTACLE_BUILDING_B, 1250, 600, 128, 192, 2),
      o(K.OBSTACLE_BUILDING_A, 430, 850, 192, 144, 2),
      o(K.OBSTACLE_BUILDING_A, 1050, 850, 192, 144, 2),
      // Slender street lamps
      o(K.OBSTACLE_LAMP, 480, 230, 40, 120, 2),
      o(K.OBSTACLE_LAMP, 1000, 230, 40, 120, 2),
      o(K.OBSTACLE_LAMP, 400, 520, 40, 120, 2),
      o(K.OBSTACLE_LAMP, 1080, 520, 40, 120, 2),
      o(K.OBSTACLE_LAMP, 740, 400, 40, 120, 2),
      o(K.OBSTACLE_LAMP, 740, 760, 40, 120, 2),
      // Parked taxis (car-sized)
      o(K.OBSTACLE_TAXI, 610, 470, 112, 60, 2),
      o(K.OBSTACLE_TAXI, 870, 470, 112, 60, 2),
      o(K.OBSTACLE_TAXI, 610, 650, 112, 60, 2),
      o(K.OBSTACLE_TAXI, 870, 650, 112, 60, 2),
      // Vending machines
      o(K.OBSTACLE_VENDING, 440, 300, 56, 88, 2),
      o(K.OBSTACLE_VENDING, 1045, 300, 56, 88, 2),
      o(K.OBSTACLE_VENDING, 332, 690, 56, 88, 2),
      o(K.OBSTACLE_VENDING, 1150, 690, 56, 88, 2)
    ],
    glows: [
      { x: 350, y: 360, tint: 0xfbbf24, scale: 2.1, alpha: 0.28 },
      { x: 1120, y: 360, tint: 0xfbbf24, scale: 2.1, alpha: 0.28 },
      { x: 340, y: 700, tint: 0xf6d9a8, scale: 1.9, alpha: 0.24 },
      { x: 1120, y: 680, tint: 0xf6d9a8, scale: 1.9, alpha: 0.24 },
      { x: 740, y: 620, tint: 0xfbbf24, scale: 1.8, alpha: 0.2 },
      { x: 200, y: 480, tint: 0x38bdf8, scale: 1.7, alpha: 0.18 }
    ]
  },
  // 6. Crimson finale
  {
    chapterTitle: '终幕 · 猩红圆舞曲',
    chapterSubtitle: 'Oblivionis · Crimson Finale',
    width: 1440,
    height: 1000,
    floorKey: K.FLOOR_CRIMSON,
    wallKey: K.WALL_CRIMSON,
    ambientTint: 0xfda4af,
    obstacles: [
      o(K.OBSTACLE_STATUE, 260, 270, 32, 58),
      o(K.OBSTACLE_STATUE, 260, 440, 32, 58),
      o(K.OBSTACLE_STATUE, 260, 610, 32, 58),
      o(K.OBSTACLE_STATUE, 260, 780, 32, 58),
      o(K.OBSTACLE_STATUE, 1180, 270, 32, 58),
      o(K.OBSTACLE_STATUE, 1180, 440, 32, 58),
      o(K.OBSTACLE_STATUE, 1180, 610, 32, 58),
      o(K.OBSTACLE_STATUE, 1180, 780, 32, 58),
      o(K.OBSTACLE_STATUE, 520, 340, 32, 58),
      o(K.OBSTACLE_STATUE, 520, 660, 32, 58),
      o(K.OBSTACLE_STATUE, 920, 340, 32, 58),
      o(K.OBSTACLE_STATUE, 920, 660, 32, 58),
      o(K.OBSTACLE_STATUE, 600, 180, 32, 58),
      o(K.OBSTACLE_STATUE, 840, 180, 32, 58),
      o(K.OBSTACLE_STATUE, 520, 840, 32, 58),
      o(K.OBSTACLE_STATUE, 920, 840, 32, 58),
      o(K.OBSTACLE_THORN, 660, 500, 28, 48),
      o(K.OBSTACLE_THORN, 780, 500, 28, 48),
      o(K.OBSTACLE_SARCOPHAGUS, 400, 500, 64, 36),
      o(K.OBSTACLE_SARCOPHAGUS, 1040, 500, 64, 36)
    ],
    glows: [
      { x: 720, y: 320, tint: 0xf43f5e, scale: 2.5, alpha: 0.3 },
      { x: 720, y: 640, tint: 0xfda4af, scale: 2.5, alpha: 0.26 },
      { x: 260, y: 500, tint: 0xf0c36a, scale: 1.8, alpha: 0.2 },
      { x: 1180, y: 500, tint: 0xf0c36a, scale: 1.8, alpha: 0.2 }
    ]
  }
];

function buildSpawnPoints(theme: ThemeDef): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  const playerSpawn = { x: theme.width / 2, y: theme.height - 90 };
  const exitSpawn = { x: theme.width / 2, y: 60 };

  for (let y = 150; y <= theme.height - 200; y += 125) {
    for (let x = 170; x <= theme.width - 170; x += 150) {
      if (
        theme.obstacles.some(
          (ob) => Math.abs(ob.x - x) < ob.w / 2 + 46 && Math.abs(ob.y - y) < ob.h / 2 + 46
        )
      ) {
        continue;
      }
      if (Phaser.Math.Distance.Between(x, y, playerSpawn.x, playerSpawn.y) < 240) {
        continue;
      }
      if (Phaser.Math.Distance.Between(x, y, exitSpawn.x, exitSpawn.y) < 160) {
        continue;
      }
      pts.push({ x, y });
    }
  }
  return pts;
}

function pickEnemyType(roomIndex: number): EnemyType {
  if (roomIndex === 1) return 'chaser';
  const r = Math.random();
  if (roomIndex === 2) {
    return r < 0.45 ? 'shooter' : r < 0.7 ? 'dasher' : 'chaser';
  }
  if (roomIndex === 3) {
    return r < 0.4 ? 'dasher' : r < 0.65 ? 'shooter' : 'chaser';
  }
  if (roomIndex === 4) {
    return r < 0.4 ? 'shooter' : r < 0.7 ? 'dasher' : 'chaser';
  }
  return r < 0.5 ? 'dasher' : r < 0.8 ? 'shooter' : 'chaser';
}

export function generateRoom(roomIndex: number, totalRooms = 6): RoomConfig {
  const idx = Phaser.Math.Clamp(roomIndex, 1, totalRooms);
  const theme = THEMES[(idx - 1) % THEMES.length];
  const candidates = Phaser.Utils.Array.Shuffle(buildSpawnPoints(theme));
  const enemyCount = Math.min(4 + idx * 2, candidates.length, 16);

  const spawns: Array<{ x: number; y: number; type: EnemyType }> = [];
  for (let i = 0; i < enemyCount; i++) {
    const pos = candidates[i];
    spawns.push({ x: pos.x, y: pos.y, type: pickEnemyType(idx) });
  }

  return {
    ...theme,
    roomIndex: idx,
    totalRooms,
    spawns
  };
}
