import Phaser from 'phaser';
import { EnemyType } from '../entities/Enemy';

export interface RoomConfig {
  roomIndex: number;
  totalRooms: number;
  pillars: Array<{ x: number; y: number }>;
  spawns: Array<{ x: number; y: number; type: EnemyType }>;
}

const PILLAR_LAYOUTS: Array<Array<{ x: number; y: number }>> = [
  // 4-corner pillars
  [
    { x: 256, y: 208 },
    { x: 704, y: 208 },
    { x: 256, y: 432 },
    { x: 704, y: 432 }
  ],
  // Twin vertical bars
  [
    { x: 320, y: 240 },
    { x: 320, y: 304 },
    { x: 640, y: 240 },
    { x: 640, y: 304 }
  ],
  // Diamond center
  [
    { x: 480, y: 200 },
    { x: 360, y: 320 },
    { x: 600, y: 320 },
    { x: 480, y: 440 }
  ],
  // Scattered cover
  [
    { x: 224, y: 176 },
    { x: 736, y: 176 },
    { x: 480, y: 320 },
    { x: 224, y: 464 },
    { x: 736, y: 464 }
  ],
  // Open arena
  []
];

const SPAWN_CANDIDATES: Array<{ x: number; y: number }> = [
  { x: 140, y: 120 },
  { x: 320, y: 120 },
  { x: 640, y: 120 },
  { x: 820, y: 120 },
  { x: 140, y: 260 },
  { x: 820, y: 260 },
  { x: 140, y: 400 },
  { x: 820, y: 400 },
  { x: 260, y: 140 },
  { x: 700, y: 140 }
];

export function generateRoom(roomIndex: number, totalRooms = 6): RoomConfig {
  const layout = PILLAR_LAYOUTS[Phaser.Math.Between(0, PILLAR_LAYOUTS.length - 1)];
  const enemyCount = Math.min(4 + roomIndex * 2, SPAWN_CANDIDATES.length);
  const shuffled = Phaser.Utils.Array.Shuffle([...SPAWN_CANDIDATES]);

  const spawns: Array<{ x: number; y: number; type: EnemyType }> = [];
  for (let i = 0; i < enemyCount; i++) {
    const pos = shuffled[i];
    const roll = Math.random();
    let type: EnemyType = 'chaser';
    if (roomIndex >= 2 && roll > 0.65) {
      type = 'shooter';
    } else if (roomIndex >= 2 && roll > 0.42) {
      type = 'dasher';
    }
    spawns.push({ x: pos.x, y: pos.y, type });
  }

  return {
    roomIndex,
    totalRooms,
    pillars: layout,
    spawns
  };
}
