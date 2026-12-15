import Phaser from 'phaser';
import { EnemyType } from '../entities/Enemy';
import { TEXTURE_KEYS } from './textureFactory';
import type { BossConfig } from '../entities/Boss';
import { ACT_NPCS, ActNpcDef } from '../data/npcDialogues';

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

export type RoomWeather = 'rain' | 'embers' | 'petals' | null;

export interface BlockedTile {
  x: number;
  y: number;
}

export interface NpcSpawn extends ActNpcDef {
  x: number;
  y: number;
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
  floorTint?: number;
  wallTint?: number;
  ambientTint: number;
  weather?: RoomWeather;
  bosses?: BossConfig[];
  obstacles: ObstacleDef[];
  glows: GlowDecor[];
  blockedTiles: BlockedTile[];
  npc?: NpcSpawn;
  spawns: Array<{ x: number; y: number; type: EnemyType }>;
}

type RoomShape =
  | 'rect'
  | 'corners'
  | 'wide-corners'
  | 'notches'
  | 'stairs'
  | 't-shape'
  | 'l-right'
  | 'l-left'
  | 'cross';

/** Final room dimensions (multiples of 32) and carved shape per act. */
const ACT_LAYOUTS: Array<{ w: number; h: number; shape: RoomShape }> = [
  { w: 1600, h: 832, shape: 'notches' },
  { w: 1728, h: 896, shape: 'wide-corners' },
  { w: 1600, h: 864, shape: 'stairs' },
  { w: 1376, h: 1024, shape: 'l-right' },
  { w: 1728, h: 832, shape: 't-shape' },
  { w: 1792, h: 896, shape: 'wide-corners' },
  { w: 1536, h: 960, shape: 'corners' },
  { w: 1600, h: 960, shape: 'notches' },
  { w: 1664, h: 896, shape: 'stairs' },
  { w: 1792, h: 864, shape: 'l-right' },
  { w: 1344, h: 1024, shape: 'corners' },
  { w: 1664, h: 960, shape: 't-shape' },
  { w: 1216, h: 1152, shape: 'l-right' },
  { w: 1728, h: 896, shape: 'wide-corners' },
  { w: 1536, h: 928, shape: 'stairs' },
  { w: 1280, h: 1216, shape: 'cross' },
  { w: 1600, h: 864, shape: 'notches' },
  { w: 1792, h: 896, shape: 'l-left' },
  { w: 1728, h: 928, shape: 'wide-corners' },
  { w: 1664, h: 1024, shape: 'corners' }
];

type ThemeDef = Omit<RoomConfig, 'roomIndex' | 'totalRooms' | 'spawns' | 'blockedTiles' | 'npc'>;

export const TOTAL_ACTS = 20;

const K = TEXTURE_KEYS;
const o = (
  key: string,
  x: number,
  y: number,
  w: number,
  h: number,
  scale = 1
): ObstacleDef => ({ x, y, key, w, h, scale });

// ===================== Obstacle layout builders =====================

const backstageLayoutA = (): ObstacleDef[] => [
  o(K.OBSTACLE_MIRROR, 230, 230, 36, 48),
  o(K.OBSTACLE_MIRROR, 1130, 230, 36, 48),
  o(K.OBSTACLE_RACK, 230, 520, 40, 52),
  o(K.OBSTACLE_RACK, 1130, 520, 40, 52),
  o(K.OBSTACLE_CASE, 460, 300, 40, 32),
  o(K.OBSTACLE_CASE, 503, 322, 40, 32),
  o(K.OBSTACLE_CASE, 857, 300, 40, 32),
  o(K.OBSTACLE_CASE, 900, 322, 40, 32),
  o(K.OBSTACLE_CASE, 560, 760, 40, 32),
  o(K.OBSTACLE_CASE, 603, 760, 40, 32),
  o(K.OBSTACLE_CASE, 760, 760, 40, 32),
  o(K.OBSTACLE_CASE, 803, 760, 40, 32),
  o(K.OBSTACLE_CASE, 360, 690, 40, 32),
  o(K.OBSTACLE_CASE, 1000, 690, 40, 32)
];

const backstageLayoutB = (): ObstacleDef[] => [
  o(K.OBSTACLE_MIRROR, 250, 300, 36, 48),
  o(K.OBSTACLE_MIRROR, 1110, 300, 36, 48),
  o(K.OBSTACLE_RACK, 680, 180, 40, 52),
  o(K.OBSTACLE_RACK, 250, 680, 40, 52),
  o(K.OBSTACLE_RACK, 1110, 680, 40, 52),
  o(K.OBSTACLE_CASE, 430, 420, 40, 32),
  o(K.OBSTACLE_CASE, 473, 442, 40, 32),
  o(K.OBSTACLE_CASE, 887, 420, 40, 32),
  o(K.OBSTACLE_CASE, 930, 442, 40, 32),
  o(K.OBSTACLE_CASE, 620, 720, 40, 32),
  o(K.OBSTACLE_CASE, 700, 720, 40, 32),
  o(K.OBSTACLE_CASE, 740, 520, 40, 32)
];

const theaterLayoutA = (): ObstacleDef[] => [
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
];

const theaterLayoutB = (): ObstacleDef[] => [
  o(K.OBSTACLE_SPEAKER, 300, 220, 36, 52),
  o(K.OBSTACLE_SPEAKER, 300, 284, 36, 52),
  o(K.OBSTACLE_SPEAKER, 1100, 220, 36, 52),
  o(K.OBSTACLE_SPEAKER, 1100, 284, 36, 52),
  o(K.OBSTACLE_SPEAKER, 700, 170, 36, 52),
  o(K.OBSTACLE_MIC, 460, 420, 20, 52),
  o(K.OBSTACLE_MIC, 940, 420, 20, 52),
  o(K.OBSTACLE_MIC, 460, 660, 20, 52),
  o(K.OBSTACLE_MIC, 940, 660, 20, 52),
  o(K.OBSTACLE_CRATE, 560, 760, 40, 36),
  o(K.OBSTACLE_CRATE, 600, 785, 40, 36),
  o(K.OBSTACLE_CRATE, 800, 760, 40, 36),
  o(K.OBSTACLE_CRATE, 840, 785, 40, 36),
  o(K.OBSTACLE_CRATE, 180, 560, 40, 36),
  o(K.OBSTACLE_CRATE, 1220, 560, 40, 36)
];

const streetLayoutA = (): ObstacleDef[] => [
  o(K.OBSTACLE_BUILDING_A, 300, 260, 192, 144, 2),
  o(K.OBSTACLE_BUILDING_B, 230, 600, 128, 192, 2),
  o(K.OBSTACLE_BUILDING_A, 1180, 260, 192, 144, 2),
  o(K.OBSTACLE_BUILDING_B, 1250, 600, 128, 192, 2),
  o(K.OBSTACLE_BUILDING_A, 430, 850, 192, 144, 2),
  o(K.OBSTACLE_BUILDING_A, 1050, 850, 192, 144, 2),
  o(K.OBSTACLE_LAMP, 480, 230, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 1000, 230, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 400, 520, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 1080, 520, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 740, 400, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 740, 760, 40, 120, 2),
  o(K.OBSTACLE_TAXI, 610, 470, 112, 60, 2),
  o(K.OBSTACLE_TAXI, 870, 470, 112, 60, 2),
  o(K.OBSTACLE_TAXI, 610, 650, 112, 60, 2),
  o(K.OBSTACLE_TAXI, 870, 650, 112, 60, 2),
  o(K.OBSTACLE_VENDING, 440, 300, 56, 88, 2),
  o(K.OBSTACLE_VENDING, 1045, 300, 56, 88, 2),
  o(K.OBSTACLE_VENDING, 332, 690, 56, 88, 2),
  o(K.OBSTACLE_VENDING, 1150, 690, 56, 88, 2)
];

const streetLayoutB = (): ObstacleDef[] => [
  o(K.OBSTACLE_BUILDING_B, 260, 280, 128, 192, 2),
  o(K.OBSTACLE_BUILDING_B, 1220, 280, 128, 192, 2),
  o(K.OBSTACLE_BUILDING_A, 420, 830, 192, 144, 2),
  o(K.OBSTACLE_BUILDING_A, 1060, 830, 192, 144, 2),
  o(K.OBSTACLE_LAMP, 520, 220, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 960, 220, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 520, 560, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 960, 560, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 740, 360, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 740, 680, 40, 120, 2),
  o(K.OBSTACLE_VENDING, 380, 620, 56, 88, 2),
  o(K.OBSTACLE_VENDING, 1100, 620, 56, 88, 2),
  o(K.OBSTACLE_TAXI, 600, 500, 112, 60, 2),
  o(K.OBSTACLE_TAXI, 880, 500, 112, 60, 2)
];

const apartmentLayoutA = (): ObstacleDef[] => [
  o(K.OBSTACLE_SOFA, 300, 260, 64, 32),
  o(K.OBSTACLE_SOFA, 1020, 260, 64, 32),
  o(K.OBSTACLE_SOFA, 660, 780, 64, 32),
  o(K.OBSTACLE_SHELF, 540, 200, 32, 52),
  o(K.OBSTACLE_SHELF, 780, 200, 32, 52),
  o(K.OBSTACLE_SHELF, 180, 420, 32, 52),
  o(K.OBSTACLE_SHELF, 1140, 420, 32, 52),
  o(K.OBSTACLE_SPEAKER, 180, 620, 36, 52),
  o(K.OBSTACLE_SPEAKER, 1140, 620, 36, 52),
  o(K.OBSTACLE_CASE, 480, 520, 40, 32),
  o(K.OBSTACLE_CASE, 800, 520, 40, 32)
];

const ballroomLayoutA = (): ObstacleDef[] => [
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
];

const ballroomLayoutB = (): ObstacleDef[] => [
  o(K.OBSTACLE_PILLAR, 420, 320, 32, 56),
  o(K.OBSTACLE_PILLAR, 1020, 320, 32, 56),
  o(K.OBSTACLE_PILLAR, 420, 680, 32, 56),
  o(K.OBSTACLE_PILLAR, 1020, 680, 32, 56),
  o(K.OBSTACLE_CANDELABRA, 620, 260, 24, 48),
  o(K.OBSTACLE_CANDELABRA, 820, 260, 24, 48),
  o(K.OBSTACLE_CANDELABRA, 620, 740, 24, 48),
  o(K.OBSTACLE_CANDELABRA, 820, 740, 24, 48),
  o(K.OBSTACLE_BANQUET, 300, 500, 64, 32),
  o(K.OBSTACLE_BANQUET, 1140, 500, 64, 32)
];

const crimsonLayoutA = (): ObstacleDef[] => [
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
];

const backstageBossLayout = (): ObstacleDef[] => [
  o(K.OBSTACLE_MIRROR, 220, 230, 36, 48),
  o(K.OBSTACLE_MIRROR, 1140, 230, 36, 48),
  o(K.OBSTACLE_RACK, 190, 560, 40, 52),
  o(K.OBSTACLE_RACK, 1170, 560, 40, 52),
  o(K.OBSTACLE_DRUMKIT, 470, 300, 48, 40),
  o(K.OBSTACLE_DRUMKIT, 890, 300, 48, 40),
  o(K.OBSTACLE_SPEAKER, 600, 180, 36, 52),
  o(K.OBSTACLE_SPEAKER, 760, 180, 36, 52),
  o(K.OBSTACLE_CASE, 560, 720, 40, 32),
  o(K.OBSTACLE_CASE, 800, 720, 40, 32),
  o(K.OBSTACLE_CASE, 420, 790, 40, 32),
  o(K.OBSTACLE_CASE, 940, 790, 40, 32),
  o(K.OBSTACLE_CASE, 620, 540, 40, 32),
  o(K.OBSTACLE_CASE, 740, 540, 40, 32)
];

const residentialBossLayout = (): ObstacleDef[] => [
  o(K.OBSTACLE_BUILDING_B, 250, 280, 128, 192, 2),
  o(K.OBSTACLE_BUILDING_B, 1230, 280, 128, 192, 2),
  o(K.OBSTACLE_BUILDING_A, 420, 850, 192, 144, 2),
  o(K.OBSTACLE_BUILDING_A, 1060, 850, 192, 144, 2),
  o(K.OBSTACLE_FENCE, 220, 440, 64, 28),
  o(K.OBSTACLE_FENCE, 286, 440, 64, 28),
  o(K.OBSTACLE_FENCE, 352, 440, 64, 28),
  o(K.OBSTACLE_FENCE, 1130, 440, 64, 28),
  o(K.OBSTACLE_FENCE, 1196, 440, 64, 28),
  o(K.OBSTACLE_FENCE, 1262, 440, 64, 28),
  o(K.OBSTACLE_BUSH, 300, 490, 36, 30),
  o(K.OBSTACLE_BUSH, 240, 500, 36, 30),
  o(K.OBSTACLE_BUSH, 1160, 500, 36, 30),
  o(K.OBSTACLE_BUSH, 1240, 490, 36, 30),
  o(K.OBSTACLE_LAMP, 500, 260, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 980, 260, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 500, 680, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 980, 680, 40, 120, 2),
  o(K.OBSTACLE_LAMP, 740, 560, 40, 120, 2),
  o(K.OBSTACLE_VENDING, 330, 700, 56, 88, 2),
  o(K.OBSTACLE_VENDING, 1150, 700, 56, 88, 2)
];

const neonBossLayout = (): ObstacleDef[] => [
  o(K.OBSTACLE_RINGLIGHT, 300, 240, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 520, 240, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 1040, 240, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 1260, 240, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 300, 700, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 520, 700, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 1040, 700, 32, 56),
  o(K.OBSTACLE_RINGLIGHT, 1260, 700, 32, 56),
  o(K.OBSTACLE_CAMERA, 220, 480, 36, 50),
  o(K.OBSTACLE_CAMERA, 1340, 480, 36, 50),
  o(K.OBSTACLE_MONITOR, 460, 480, 56, 36),
  o(K.OBSTACLE_MONITOR, 1100, 480, 56, 36),
  o(K.OBSTACLE_MONITOR, 460, 840, 56, 36),
  o(K.OBSTACLE_MONITOR, 1100, 840, 56, 36),
  o(K.OBSTACLE_STREAMDESK, 780, 400, 64, 34),
  o(K.OBSTACLE_STREAMDESK, 780, 620, 64, 34),
  o(K.OBSTACLE_DRUMKIT, 620, 840, 48, 40),
  o(K.OBSTACLE_DRUMKIT, 940, 840, 48, 40)
];

const abyssBossLayout = (): ObstacleDef[] => [
  o(K.OBSTACLE_SHARD, 360, 280, 40, 48),
  o(K.OBSTACLE_SHARD, 1080, 280, 40, 48),
  o(K.OBSTACLE_SHARD, 260, 530, 40, 48),
  o(K.OBSTACLE_SHARD, 1180, 530, 40, 48),
  o(K.OBSTACLE_SHARD, 430, 740, 40, 48),
  o(K.OBSTACLE_SHARD, 1010, 740, 40, 48),
  o(K.OBSTACLE_SHARD, 590, 430, 40, 48),
  o(K.OBSTACLE_SHARD, 850, 430, 40, 48),
  o(K.OBSTACLE_SHARD, 720, 560, 40, 48),
  o(K.OBSTACLE_THORN, 520, 240, 28, 48),
  o(K.OBSTACLE_THORN, 920, 240, 28, 48)
];

const islandBossLayout = (): ObstacleDef[] => [
  o(K.OBSTACLE_OLIVE, 350, 250, 40, 52),
  o(K.OBSTACLE_OLIVE, 1170, 250, 40, 52),
  o(K.OBSTACLE_OLIVE, 300, 600, 40, 52),
  o(K.OBSTACLE_OLIVE, 1220, 600, 40, 52),
  o(K.OBSTACLE_OLIVE, 480, 800, 40, 52),
  o(K.OBSTACLE_OLIVE, 1040, 800, 40, 52),
  o(K.OBSTACLE_ROCK, 760, 360, 56, 44),
  o(K.OBSTACLE_ROCK, 760, 680, 56, 44),
  o(K.OBSTACLE_SPIRE, 620, 520, 28, 48),
  o(K.OBSTACLE_SPIRE, 900, 520, 28, 48),
  o(K.OBSTACLE_BOAT, 740, 870, 64, 30),
  o(K.OBSTACLE_CORAL, 180, 430, 40, 36),
  o(K.OBSTACLE_CORAL, 1300, 430, 40, 36)
];

// ===================== 20 Acts =====================

const THEMES: ThemeDef[] = [
  // 1 假面之下的完美剧本 — backstage
  {
    chapterTitle: '第一幕 · 假面之下的完美剧本',
    chapterSubtitle: 'The Perfect Script',
    width: 1360,
    height: 980,
    floorKey: K.FLOOR_BACKSTAGE,
    wallKey: K.WALL_BACKSTAGE,
    ambientTint: 0xf6d9a8,
    obstacles: backstageLayoutA(),
    glows: [
      { x: 230, y: 230, tint: 0xfde68a, scale: 1.7, alpha: 0.32 },
      { x: 1130, y: 230, tint: 0xfde68a, scale: 1.7, alpha: 0.32 },
      { x: 480, y: 520, tint: 0xf9a8d4, scale: 2.4, alpha: 0.22 },
      { x: 880, y: 520, tint: 0xf9a8d4, scale: 2.4, alpha: 0.22 }
    ]
  },
  // 2 武道馆的倒计时 — stage
  {
    chapterTitle: '第二幕 · 武道馆的倒计时',
    chapterSubtitle: 'Budokan Countdown',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    ambientTint: 0xfde68a,
    obstacles: theaterLayoutA(),
    glows: [
      { x: 460, y: 300, tint: 0xfde68a, scale: 2.3, alpha: 0.28 },
      { x: 700, y: 280, tint: 0xf9a8d4, scale: 2.8, alpha: 0.3 },
      { x: 940, y: 300, tint: 0xfde68a, scale: 2.3, alpha: 0.28 },
      { x: 700, y: 700, tint: 0xfde68a, scale: 3.0, alpha: 0.22 }
    ]
  },
  // 3 聚光灯下的摘面具 — stage bright masks fall
  {
    chapterTitle: '第三幕 · 聚光灯下的摘面具',
    chapterSubtitle: 'Masks Fall',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    ambientTint: 0xf9a8d4,
    obstacles: theaterLayoutB(),
    glows: [
      { x: 380, y: 320, tint: 0xf9a8d4, scale: 2.6, alpha: 0.3 },
      { x: 700, y: 260, tint: 0xfde68a, scale: 3.2, alpha: 0.34 },
      { x: 1020, y: 320, tint: 0xf9a8d4, scale: 2.6, alpha: 0.3 },
      { x: 700, y: 720, tint: 0x67e8f9, scale: 2.8, alpha: 0.22 }
    ]
  },
  // 4 裂缝之后 — backstage dim
  {
    chapterTitle: '第四幕 · 裂缝之后',
    chapterSubtitle: 'After the Crack',
    width: 1360,
    height: 980,
    floorKey: K.FLOOR_BACKSTAGE,
    wallKey: K.WALL_BACKSTAGE,
    floorTint: 0xb8a0b0,
    wallTint: 0xb8a0b0,
    ambientTint: 0xf472b6,
    obstacles: backstageLayoutB(),
    glows: [
      { x: 250, y: 300, tint: 0xf43f5e, scale: 1.9, alpha: 0.26 },
      { x: 1110, y: 300, tint: 0xf43f5e, scale: 1.9, alpha: 0.26 },
      { x: 680, y: 560, tint: 0xf9a8d4, scale: 2.4, alpha: 0.18 }
    ]
  },
  // 5 巡演中的静默 — backstage cool
  {
    chapterTitle: '第五幕 · 巡演中的静默',
    chapterSubtitle: 'Silent Tour',
    width: 1360,
    height: 980,
    floorKey: K.FLOOR_BACKSTAGE,
    wallKey: K.WALL_BACKSTAGE,
    floorTint: 0xc0b0d8,
    wallTint: 0xc0b0d8,
    ambientTint: 0xf9a8d4,
    obstacles: backstageBossLayout(),
    glows: [
      { x: 220, y: 230, tint: 0xfde68a, scale: 1.7, alpha: 0.3 },
      { x: 1140, y: 230, tint: 0xfde68a, scale: 1.7, alpha: 0.3 },
      { x: 470, y: 300, tint: 0xf0c36a, scale: 1.9, alpha: 0.3 },
      { x: 890, y: 300, tint: 0xf9a8d4, scale: 1.9, alpha: 0.3 },
      { x: 680, y: 560, tint: 0xf0c36a, scale: 2.6, alpha: 0.22 }
    ],
    bosses: [{ type: 'nyamu', hp: 600, name: '若麦 · Amoris', bulletStyle: 'drum', color: 0xe11d48 }]
  },
  // 6 仙台的雨夜 — street rain
  {
    chapterTitle: '第六幕 · 仙台的雨夜',
    chapterSubtitle: 'Rainy Night in Sendai',
    width: 1480,
    height: 1020,
    floorKey: K.FLOOR_STREET,
    wallKey: K.WALL_STREET,
    floorTint: 0x9fb8e8,
    wallTint: 0x9fb8e8,
    ambientTint: 0x9fc4ff,
    weather: 'rain',
    obstacles: streetLayoutB(),
    glows: [
      { x: 520, y: 240, tint: 0x9fc4ff, scale: 2.1, alpha: 0.26 },
      { x: 960, y: 240, tint: 0x9fc4ff, scale: 2.1, alpha: 0.26 },
      { x: 740, y: 520, tint: 0x38bdf8, scale: 2.4, alpha: 0.2 },
      { x: 260, y: 560, tint: 0x67e8f9, scale: 1.8, alpha: 0.18 }
    ]
  },
  // 7 断弦的第三话 — stage crimson
  {
    chapterTitle: '第七幕 · 断弦的第三话',
    chapterSubtitle: 'Broken String',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    floorTint: 0xc89098,
    wallTint: 0xb88090,
    ambientTint: 0xf43f5e,
    obstacles: theaterLayoutA(),
    glows: [
      { x: 460, y: 320, tint: 0xf43f5e, scale: 2.6, alpha: 0.3 },
      { x: 700, y: 300, tint: 0xfda4af, scale: 2.8, alpha: 0.26 },
      { x: 940, y: 320, tint: 0xf43f5e, scale: 2.6, alpha: 0.3 }
    ]
  },
  // 8 栅栏外的守候 — residential rainy night
  {
    chapterTitle: '第八幕 · 栅栏外的守候',
    chapterSubtitle: 'Behind the Fence',
    width: 1480,
    height: 1020,
    floorKey: K.FLOOR_STREET,
    wallKey: K.WALL_STREET,
    floorTint: 0xa8b4d0,
    wallTint: 0xa8b4d0,
    ambientTint: 0xfbbf24,
    weather: 'rain',
    obstacles: residentialBossLayout(),
    glows: [
      { x: 500, y: 240, tint: 0xfbbf24, scale: 2.0, alpha: 0.3 },
      { x: 980, y: 240, tint: 0xfbbf24, scale: 2.0, alpha: 0.3 },
      { x: 740, y: 360, tint: 0xf6d9a8, scale: 2.2, alpha: 0.22 },
      { x: 300, y: 400, tint: 0xf9a8d4, scale: 1.8, alpha: 0.2 },
      { x: 1180, y: 400, tint: 0x9fc4ff, scale: 1.8, alpha: 0.2 }
    ],
    bosses: [{ type: 'mutsumi', hp: 1000, name: '若叶睦 · Mortis', bulletStyle: 'guitar7', color: 0x34d399, variant: 'dark', allowSplit: true }]
  },
  // 9 RiNG 的重组请求 — livehouse
  {
    chapterTitle: '第九幕 · RiNG 的重组请求',
    chapterSubtitle: 'Reunion at RiNG',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    floorTint: 0xc8b0e0,
    wallTint: 0xc0a8dc,
    ambientTint: 0xff4fa3,
    obstacles: theaterLayoutB(),
    glows: [
      { x: 360, y: 300, tint: 0xff4fa3, scale: 2.4, alpha: 0.3 },
      { x: 700, y: 280, tint: 0x38bdf8, scale: 2.6, alpha: 0.28 },
      { x: 1040, y: 300, tint: 0xff4fa3, scale: 2.4, alpha: 0.3 },
      { x: 700, y: 720, tint: 0xf9a8d4, scale: 2.4, alpha: 0.2 }
    ]
  },
  // 10 立希的那句话 — night street
  {
    chapterTitle: '第十幕 · 立希的那句话',
    chapterSubtitle: 'Those Words',
    width: 1480,
    height: 1020,
    floorKey: K.FLOOR_STREET,
    wallKey: K.WALL_STREET,
    ambientTint: 0xfbbf24,
    obstacles: streetLayoutA(),
    glows: [
      { x: 350, y: 360, tint: 0xfbbf24, scale: 2.1, alpha: 0.28 },
      { x: 1120, y: 360, tint: 0xfbbf24, scale: 2.1, alpha: 0.28 },
      { x: 340, y: 700, tint: 0xf6d9a8, scale: 1.9, alpha: 0.22 },
      { x: 1120, y: 680, tint: 0x38bdf8, scale: 1.8, alpha: 0.2 }
    ]
  },
  // 11 公寓里的假弹 — apartment
  {
    chapterTitle: '第十一幕 · 公寓里的假弹',
    chapterSubtitle: 'Lip-Sync Rehearsal',
    width: 1320,
    height: 960,
    floorKey: K.FLOOR_APARTMENT,
    wallKey: K.WALL_APARTMENT,
    ambientTint: 0xf5d7c2,
    obstacles: apartmentLayoutA(),
    glows: [
      { x: 660, y: 360, tint: 0xfde68a, scale: 2.8, alpha: 0.28 },
      { x: 260, y: 300, tint: 0xf9a8d4, scale: 2.0, alpha: 0.22 },
      { x: 1060, y: 300, tint: 0xf9a8d4, scale: 2.0, alpha: 0.22 },
      { x: 660, y: 720, tint: 0xf6d9a8, scale: 2.2, alpha: 0.2 }
    ]
  },
  // 12 向若麦坦白 — neon studio
  {
    chapterTitle: '第十二幕 · 向若麦坦白',
    chapterSubtitle: 'Confession to Nyamu',
    width: 1560,
    height: 1040,
    floorKey: K.FLOOR_NEON,
    wallKey: K.WALL_NEON,
    ambientTint: 0xf472b6,
    obstacles: neonBossLayout(),
    glows: [
      { x: 780, y: 330, tint: 0xff4fa3, scale: 2.6, alpha: 0.32 },
      { x: 780, y: 620, tint: 0x38bdf8, scale: 2.4, alpha: 0.26 },
      { x: 300, y: 470, tint: 0x38bdf8, scale: 1.9, alpha: 0.22 },
      { x: 1260, y: 470, tint: 0xff4fa3, scale: 1.9, alpha: 0.22 },
      { x: 780, y: 880, tint: 0xfde68a, scale: 1.9, alpha: 0.22 }
    ],
    bosses: [{ type: 'umiri', hp: 340, name: '海铃 · Timoris', bulletStyle: 'bass', color: 0x6366f1 }]
  },
  // 13 不再复活的乐队 — empty dark stage
  {
    chapterTitle: '第十三幕 · 不再复活的乐队',
    chapterSubtitle: 'No Resurrection',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    floorTint: 0x8898c0,
    wallTint: 0x9098b8,
    ambientTint: 0x9fc4ff,
    obstacles: theaterLayoutA(),
    glows: [
      { x: 700, y: 320, tint: 0xfde68a, scale: 3.0, alpha: 0.34 },
      { x: 700, y: 680, tint: 0x9fc4ff, scale: 2.2, alpha: 0.18 }
    ]
  },
  // 14 重组 CRYCHIC 的提议 — music room ballroom
  {
    chapterTitle: '第十四幕 · 重组 CRYCHIC 的提议',
    chapterSubtitle: 'CRYCHIC Proposal',
    width: 1440,
    height: 1000,
    floorKey: K.FLOOR_BALLROOM,
    wallKey: K.WALL_BALLROOM,
    floorTint: 0xfff0d8,
    wallTint: 0xfff0d8,
    ambientTint: 0xf6d9a8,
    obstacles: ballroomLayoutB(),
    glows: [
      { x: 720, y: 320, tint: 0xf6d9a8, scale: 3.0, alpha: 0.34 },
      { x: 420, y: 560, tint: 0xf9a8d4, scale: 2.2, alpha: 0.24 },
      { x: 1020, y: 560, tint: 0x67e8f9, scale: 2.2, alpha: 0.2 },
      { x: 720, y: 740, tint: 0xf0c36a, scale: 2.4, alpha: 0.24 }
    ]
  },
  // 15 不准抢走小祥 — crimson stage
  {
    chapterTitle: '第十五幕 · 不准抢走小祥',
    chapterSubtitle: "Don't Take Sakiko",
    width: 1440,
    height: 1000,
    floorKey: K.FLOOR_CRIMSON,
    wallKey: K.WALL_CRIMSON,
    floorTint: 0xe0a8b0,
    wallTint: 0xe0a8b0,
    ambientTint: 0xf43f5e,
    weather: 'embers',
    obstacles: crimsonLayoutA(),
    glows: [
      { x: 720, y: 320, tint: 0xf43f5e, scale: 2.7, alpha: 0.32 },
      { x: 720, y: 640, tint: 0xfda4af, scale: 2.7, alpha: 0.28 },
      { x: 260, y: 500, tint: 0xe11d48, scale: 2.0, alpha: 0.22 },
      { x: 1180, y: 500, tint: 0xe11d48, scale: 2.0, alpha: 0.22 }
    ]
  },
  // 16 深渊与离场 — void crimson purple
  {
    chapterTitle: '第十六幕 · 深渊与离场',
    chapterSubtitle: 'The Abyss',
    width: 1440,
    height: 1000,
    floorKey: K.FLOOR_ABYSS,
    wallKey: K.WALL_ABYSS,
    ambientTint: 0xc084fc,
    weather: 'embers',
    obstacles: abyssBossLayout(),
    glows: [
      { x: 720, y: 340, tint: 0x8b5cf6, scale: 3.0, alpha: 0.34 },
      { x: 520, y: 520, tint: 0xc084fc, scale: 2.2, alpha: 0.26 },
      { x: 920, y: 520, tint: 0xec4899, scale: 2.2, alpha: 0.24 },
      { x: 720, y: 740, tint: 0x4c1d95, scale: 2.8, alpha: 0.28 },
      { x: 260, y: 300, tint: 0x8b5cf6, scale: 1.8, alpha: 0.2 }
    ],
    bosses: [{ type: 'uika', hp: 380, name: '初华 · Doloris', bulletStyle: 'guitar', color: 0xf0c36a }]
  },
  // 17 写满祥子的歌词 — backstage warm
  {
    chapterTitle: '第十七幕 · 写满祥子的歌词',
    chapterSubtitle: 'Lyrics for Sakiko',
    width: 1360,
    height: 980,
    floorKey: K.FLOOR_BACKSTAGE,
    wallKey: K.WALL_BACKSTAGE,
    floorTint: 0xffe6c8,
    wallTint: 0xffe6c8,
    ambientTint: 0xfde68a,
    obstacles: backstageLayoutB(),
    glows: [
      { x: 250, y: 300, tint: 0xfde68a, scale: 2.2, alpha: 0.3 },
      { x: 1110, y: 300, tint: 0xfde68a, scale: 2.2, alpha: 0.3 },
      { x: 680, y: 520, tint: 0xf9a8d4, scale: 2.6, alpha: 0.24 }
    ]
  },
  // 18 丰川宅邸前的谴责 — mansion ballroom midnight
  {
    chapterTitle: '第十八幕 · 丰川宅邸前的谴责',
    chapterSubtitle: 'Outside the Togawa Manor',
    width: 1440,
    height: 1000,
    floorKey: K.FLOOR_BALLROOM,
    wallKey: K.WALL_BALLROOM,
    floorTint: 0xa8a8d8,
    wallTint: 0xa8a8d8,
    ambientTint: 0xf9a8d4,
    obstacles: ballroomLayoutA(),
    glows: [
      { x: 720, y: 300, tint: 0xf9a8d4, scale: 2.8, alpha: 0.3 },
      { x: 720, y: 640, tint: 0xfde68a, scale: 2.6, alpha: 0.26 },
      { x: 260, y: 520, tint: 0x67e8f9, scale: 2.0, alpha: 0.22 },
      { x: 1180, y: 520, tint: 0x67e8f9, scale: 2.0, alpha: 0.22 }
    ]
  },
  // 19 嫉妒与和解 — bright reunion stage
  {
    chapterTitle: '第十九幕 · 嫉妒与和解',
    chapterSubtitle: 'Jealousy & Reconciliation',
    width: 1400,
    height: 1000,
    floorKey: K.FLOOR_THEATER,
    wallKey: K.WALL_THEATER,
    floorTint: 0xfff4e0,
    wallTint: 0xfff4e0,
    ambientTint: 0xfde68a,
    obstacles: theaterLayoutA(),
    glows: [
      { x: 460, y: 300, tint: 0xfde68a, scale: 2.6, alpha: 0.32 },
      { x: 700, y: 280, tint: 0xf9a8d4, scale: 3.0, alpha: 0.32 },
      { x: 940, y: 300, tint: 0x67e8f9, scale: 2.6, alpha: 0.3 },
      { x: 700, y: 700, tint: 0xfde68a, scale: 3.0, alpha: 0.24 }
    ]
  },
  // 20 小豆岛的初音 — island finale (Boss)
  {
    chapterTitle: '第二十幕 · 小豆岛的初音',
    chapterSubtitle: 'Hatsune of Shodoshima',
    width: 1520,
    height: 1040,
    floorKey: K.FLOOR_ISLAND,
    wallKey: K.WALL_ISLAND,
    ambientTint: 0x7dd3fc,
    weather: 'petals',
    obstacles: islandBossLayout(),
    glows: [
      { x: 420, y: 330, tint: 0x67e8f9, scale: 2.4, alpha: 0.28 },
      { x: 1100, y: 330, tint: 0xfbbf24, scale: 2.4, alpha: 0.26 },
      { x: 420, y: 640, tint: 0xf9a8d4, scale: 2.2, alpha: 0.24 },
      { x: 1100, y: 640, tint: 0x67e8f9, scale: 2.2, alpha: 0.24 },
      { x: 760, y: 500, tint: 0xfef3c7, scale: 2.6, alpha: 0.22 },
      { x: 760, y: 840, tint: 0x67e8f9, scale: 2.0, alpha: 0.2 }
    ],
    bosses: [{ type: 'nyamu', hp: 240, name: '若麦 · Amoris', bulletStyle: 'drum', color: 0xe11d48 }, { type: 'mutsumi', hp: 220, name: '睦 · Mortis', bulletStyle: 'guitar7', color: 0x34d399, variant: 'dark', allowSplit: false }, { type: 'umiri', hp: 220, name: '海铃 · Timoris', bulletStyle: 'bass', color: 0x6366f1 }, { type: 'uika', hp: 240, name: '初华 · Doloris', bulletStyle: 'guitar', color: 0xf0c36a }]
  }
];

function computeBlockedTiles(shape: RoomShape, width: number, height: number): BlockedTile[] {
  const cols = Math.round(width / 32);
  const rows = Math.round(height / 32);
  const tiles = new Map<string, BlockedTile>();
  const addRect = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x <= 0 || x >= cols - 1 || y <= 0 || y >= rows - 1) continue;
        tiles.set(`${x},${y}`, { x, y });
      }
    }
  };
  if (shape === 'rect') return [];
  if (shape === 'corners') {
    addRect(1, 1, 3, 3);
    addRect(cols - 4, 1, cols - 2, 3);
    addRect(1, rows - 4, 3, rows - 2);
    addRect(cols - 4, rows - 4, cols - 2, rows - 2);
  } else if (shape === 'wide-corners') {
    for (const [sx, sy] of [
      [1, 1],
      [cols - 5, 1],
      [1, rows - 4],
      [cols - 5, rows - 4]
    ]) {
      addRect(sx, sy, sx + 3, sy + 2);
    }
  } else if (shape === 'notches') {
    addRect(1, 1, 5, 4);
    addRect(cols - 6, 1, cols - 2, 4);
    addRect(1, rows - 4, 3, rows - 2);
    addRect(cols - 4, rows - 4, cols - 2, rows - 2);
  } else if (shape === 'stairs') {
    const n = 6;
    for (let k = 0; k < n; k++) {
      addRect(1, 1 + k, n - k, 1 + k);
      addRect(cols - 1 - (n - k), 1 + k, cols - 2, 1 + k);
      addRect(1 + k, rows - 2 - k, n - k, rows - 2 - k);
      addRect(cols - 1 - (n - k), rows - 2 - k, cols - 2, rows - 2 - k);
    }
  } else if (shape === 't-shape') {
    const leftMax = Math.floor(cols * 0.24);
    const rightMin = Math.ceil(cols * 0.76);
    const yMin = Math.floor(rows * 0.42);
    addRect(1, yMin, leftMax, rows - 2);
    addRect(rightMin, yMin, cols - 2, rows - 2);
  } else if (shape === 'l-right') {
    const xMin = Math.floor(cols * 0.64);
    const yMax = Math.floor(rows * 0.42);
    addRect(xMin, 1, cols - 2, yMax);
  } else if (shape === 'l-left') {
    const xMax = Math.floor(cols * 0.36);
    const yMax = Math.floor(rows * 0.42);
    addRect(1, 1, xMax, yMax);
  } else if (shape === 'cross') {
    const leftMax = Math.floor(cols * 0.28);
    const rightMin = Math.ceil(cols * 0.72);
    const topMax = Math.floor(rows * 0.28);
    const bottomMin = Math.ceil(rows * 0.72);
    addRect(1, 1, leftMax, topMax);
    addRect(rightMin, 1, cols - 2, topMax);
    addRect(1, bottomMin, leftMax, rows - 2);
    addRect(rightMin, bottomMin, cols - 2, rows - 2);
  }
  return Array.from(tiles.values());
}

function overlapsBlocked(ob: ObstacleDef, blockedSet: Set<string>): boolean {
  const x0 = Math.floor((ob.x - ob.w / 2) / 32);
  const x1 = Math.floor((ob.x + ob.w / 2 - 1) / 32);
  const y0 = Math.floor((ob.y - ob.h / 2) / 32);
  const y1 = Math.floor((ob.y + ob.h / 2 - 1) / 32);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (blockedSet.has(`${x},${y}`)) return true;
    }
  }
  return false;
}

function pointNearBlocked(x: number, y: number, blockedSet: Set<string>, radius: number): boolean {
  const t0x = Math.floor((x - radius) / 32);
  const t1x = Math.floor((x + radius) / 32);
  const t0y = Math.floor((y - radius) / 32);
  const t1y = Math.floor((y + radius) / 32);
  for (let ty = t0y; ty <= t1y; ty++) {
    for (let tx = t0x; tx <= t1x; tx++) {
      if (!blockedSet.has(`${tx},${ty}`)) continue;
      const cx = tx * 32 + 16;
      const cy = ty * 32 + 16;
      if (Math.abs(cx - x) <= radius + 16 && Math.abs(cy - y) <= radius + 16) return true;
    }
  }
  return false;
}

function pickNpcPos(
  idx: number,
  width: number,
  height: number,
  obstacles: ObstacleDef[],
  blockedSet: Set<string>,
  bosses?: BossConfig[]
): NpcSpawn | undefined {
  const def = ACT_NPCS[idx - 1];
  if (!def) return undefined;
  const playerSpawn = { x: width / 2, y: height - 90 };
  const bossPos: Array<{ x: number; y: number }> = [];
  if (bosses && bosses.length === 1) {
    bossPos.push({ x: width / 2, y: height * 0.26 });
  } else if (bosses && bosses.length > 1) {
    bossPos.push(
      { x: width * 0.32, y: height * 0.22 },
      { x: width * 0.68, y: height * 0.22 },
      { x: width * 0.32, y: height * 0.58 },
      { x: width * 0.68, y: height * 0.58 }
    );
  }
  const valid = (p: { x: number; y: number }): boolean => {
    if (p.x < 80 || p.x > width - 80 || p.y < 100 || p.y > height - 80) return false;
    if (pointNearBlocked(p.x, p.y, blockedSet, 52)) return false;
    if (
      obstacles.some(
        (ob) =>
          Math.abs(ob.x - p.x) < ob.w / 2 + 40 && Math.abs(ob.y - p.y) < ob.h / 2 + 40
      )
    ) {
      return false;
    }
    if (Phaser.Math.Distance.Between(p.x, p.y, playerSpawn.x, playerSpawn.y) < 115) return false;
    if (Phaser.Math.Distance.Between(p.x, p.y, width / 2, 60) < 140) return false;
    if (bossPos.some((b) => Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) < 150)) return false;
    return true;
  };
  const candidates = [
    { x: playerSpawn.x - 170, y: playerSpawn.y - 30 },
    { x: playerSpawn.x + 170, y: playerSpawn.y - 30 },
    { x: playerSpawn.x - 260, y: playerSpawn.y - 130 },
    { x: playerSpawn.x + 260, y: playerSpawn.y - 130 },
    { x: playerSpawn.x - 140, y: playerSpawn.y - 180 },
    { x: playerSpawn.x + 140, y: playerSpawn.y - 180 },
    { x: width * 0.24, y: height * 0.66 },
    { x: width * 0.76, y: height * 0.66 },
    { x: width * 0.22, y: height * 0.42 },
    { x: width * 0.78, y: height * 0.42 }
  ];
  for (const c of candidates) {
    if (valid(c)) return { ...def, x: c.x, y: c.y };
  }
  for (let y = height - 160; y > 150; y -= 80) {
    for (let x = 120; x < width - 120; x += 96) {
      if (valid({ x, y })) return { ...def, x, y };
    }
  }
  return { ...def, x: playerSpawn.x - 120, y: playerSpawn.y - 60 };
}

function buildSpawnPoints(
  width: number,
  height: number,
  obstacles: ObstacleDef[],
  blockedSet: Set<string>
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  const playerSpawn = { x: width / 2, y: height - 90 };
  const exitSpawn = { x: width / 2, y: 60 };

  for (let y = 150; y <= height - 200; y += 125) {
    for (let x = 170; x <= width - 170; x += 150) {
      if (pointNearBlocked(x, y, blockedSet, 48)) continue;
      if (
        obstacles.some(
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
  if (roomIndex <= 4) return r < 0.35 ? 'shooter' : r < 0.55 ? 'dasher' : 'chaser';
  if (roomIndex <= 8) return r < 0.4 ? 'shooter' : r < 0.7 ? 'dasher' : 'chaser';
  if (roomIndex <= 15) return r < 0.35 ? 'shooter' : r < 0.7 ? 'dasher' : 'chaser';
  return r < 0.5 ? 'dasher' : r < 0.8 ? 'shooter' : 'chaser';
}

export function generateRoom(roomIndex: number, totalRooms = TOTAL_ACTS): RoomConfig {
  const idx = Phaser.Math.Clamp(roomIndex, 1, totalRooms);
  const theme = THEMES[(idx - 1) % THEMES.length];
  const meta = ACT_LAYOUTS[(idx - 1) % ACT_LAYOUTS.length];
  const width = meta.w;
  const height = meta.h;
  const sx = width / theme.width;
  const sy = height / theme.height;

  const blockedTiles = computeBlockedTiles(meta.shape, width, height);
  const blockedSet = new Set(blockedTiles.map((t) => `${t.x},${t.y}`));
  const obstacles = theme.obstacles
    .map((ob) => ({ ...ob, x: Math.round(ob.x * sx), y: Math.round(ob.y * sy) }))
    .filter((ob) => !overlapsBlocked(ob, blockedSet));
  const glows = theme.glows.map((g) => ({ ...g, x: Math.round(g.x * sx), y: Math.round(g.y * sy) }));

  const spawns: Array<{ x: number; y: number; type: EnemyType }> = [];
  if (!theme.bosses || theme.bosses.length === 0) {
    const candidates = Phaser.Utils.Array.Shuffle(
      buildSpawnPoints(width, height, obstacles, blockedSet)
    );
    const enemyCount = Math.min(5 + Math.ceil(idx * 0.7), candidates.length, 16);
    for (let i = 0; i < enemyCount; i++) {
      const pos = candidates[i];
      spawns.push({ x: pos.x, y: pos.y, type: pickEnemyType(idx) });
    }
  }

  const npc = pickNpcPos(idx, width, height, obstacles, blockedSet, theme.bosses);

  return {
    ...theme,
    width,
    height,
    obstacles,
    glows,
    blockedTiles,
    npc,
    roomIndex: idx,
    totalRooms,
    spawns
  };
}
