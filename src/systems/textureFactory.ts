import Phaser from 'phaser';

import sakikoUrl from '../assets/characters/sakiko.png';
import mutsumiUrl from '../assets/characters/mutsumi.png';
import uikaUrl from '../assets/characters/uika.png';
import umiriUrl from '../assets/characters/umiri.png';
import nyamuUrl from '../assets/characters/nyamu.png';
import sakikoMaskedUrl from '../assets/characters/sakiko_masked.png';
import mutsumiMaskedUrl from '../assets/characters/mutsumi_masked.png';
import uikaMaskedUrl from '../assets/characters/uika_masked.png';
import umiriMaskedUrl from '../assets/characters/umiri_masked.png';
import nyamuMaskedUrl from '../assets/characters/nyamu_masked.png';
import tomoriUrl from '../assets/characters/mygo_tomori.png';
import anonUrl from '../assets/characters/mygo_anon.png';
import takiUrl from '../assets/characters/mygo_taki.png';
import soyoUrl from '../assets/characters/mygo_soyo.png';
import ranaUrl from '../assets/characters/mygo_rana.png';
import deco_outfitCrimsonUrl from '../assets/characters/deco_outfit_crimson.png';
import deco_outfitMoonwhiteUrl from '../assets/characters/deco_outfit_moonwhite.png';
import deco_outfitBlackgoldUrl from '../assets/characters/deco_outfit_blackgold.png';
import deco_outfitStarlightUrl from '../assets/characters/deco_outfit_starlight.png';
import deco_outfitRoseUrl from '../assets/characters/deco_outfit_rose.png';
import deco_shoesRedUrl from '../assets/characters/deco_shoes_red.png';
import deco_shoesGoldUrl from '../assets/characters/deco_shoes_gold.png';
import deco_shoesBootsUrl from '../assets/characters/deco_shoes_boots.png';
import deco_shoesWhiteUrl from '../assets/characters/deco_shoes_white.png';
import deco_shoesBlackUrl from '../assets/characters/deco_shoes_black.png';
import deco_jewelryRubyUrl from '../assets/characters/deco_jewelry_ruby.png';
import deco_jewelryPearlUrl from '../assets/characters/deco_jewelry_pearl.png';
import deco_jewelryNoteUrl from '../assets/characters/deco_jewelry_note.png';
import deco_jewelryMoonstarUrl from '../assets/characters/deco_jewelry_moonstar.png';
import deco_jewelryBellUrl from '../assets/characters/deco_jewelry_bell.png';
import deco_headwearMinihatUrl from '../assets/characters/deco_headwear_minihat.png';
import deco_headwearRoseUrl from '../assets/characters/deco_headwear_rose.png';
import deco_headwearCrownUrl from '../assets/characters/deco_headwear_crown.png';
import deco_headwearRibbonUrl from '../assets/characters/deco_headwear_ribbon.png';
import deco_headwearFlowercrownUrl from '../assets/characters/deco_headwear_flowercrown.png';

export const TEXTURE_KEYS = {
  PLAYER: 'tex_player',
  PLAYER_MASKED: 'tex_player_masked',
  PLAYER_CUSTOM: 'tex_player_custom',
  PLAYER_CUSTOM_MASKED: 'tex_player_custom_masked',
  PLAYER_BULLET: 'tex_bullet_keyboard',
  ENEMY_BULLET: 'tex_enemy_bullet',
  ENEMY_BULLET_GUITAR: 'tex_enemy_bullet_guitar',
  ENEMY_BULLET_GUITAR7: 'tex_enemy_bullet_guitar7',
  ENEMY_BULLET_BASS: 'tex_enemy_bullet_bass',
  ENEMY_BULLET_DRUM: 'tex_enemy_bullet_drum',
  ENEMY_CHASER: 'tex_enemy_chaser',
  ENEMY_CHASER_MASKED: 'tex_enemy_chaser_masked',
  ENEMY_SHOOTER: 'tex_enemy_shooter',
  ENEMY_SHOOTER_MASKED: 'tex_enemy_shooter_masked',
  ENEMY_DASHER: 'tex_enemy_dasher',
  ENEMY_DASHER_MASKED: 'tex_enemy_dasher_masked',
  BOSS: 'tex_boss',
  BOSS_MASKED: 'tex_boss_masked',
  NPC_TOMORI: 'tex_npc_tomori',
  NPC_ANON: 'tex_npc_anon',
  NPC_TAKI: 'tex_npc_taki',
  NPC_SOYO: 'tex_npc_soyo',
  NPC_RANA: 'tex_npc_rana',
  FLOOR_BALLROOM: 'tex_floor_ballroom',
  FLOOR_ISLAND: 'tex_floor_island',
  FLOOR_THEATER: 'tex_floor_theater',
  FLOOR_NEON: 'tex_floor_neon',
  FLOOR_STREET: 'tex_floor_street',
  FLOOR_CRIMSON: 'tex_floor_crimson',
  FLOOR_BACKSTAGE: 'tex_floor_backstage',
  FLOOR_APARTMENT: 'tex_floor_apartment',
  WALL_BALLROOM: 'tex_wall_ballroom',
  WALL_ISLAND: 'tex_wall_island',
  WALL_THEATER: 'tex_wall_theater',
  WALL_NEON: 'tex_wall_neon',
  WALL_STREET: 'tex_wall_street',
  WALL_CRIMSON: 'tex_wall_crimson',
  WALL_BACKSTAGE: 'tex_wall_backstage',
  WALL_APARTMENT: 'tex_wall_apartment',
  FLOOR_ABYSS: 'tex_floor_abyss',
  WALL_ABYSS: 'tex_wall_abyss',
  OBSTACLE_PILLAR: 'tex_obstacle_pillar',
  OBSTACLE_CANDELABRA: 'tex_obstacle_candelabra',
  OBSTACLE_BANQUET: 'tex_obstacle_banquet',
  OBSTACLE_CORAL: 'tex_obstacle_coral',
  OBSTACLE_ROCK: 'tex_obstacle_rock',
  OBSTACLE_SPIRE: 'tex_obstacle_spire',
  OBSTACLE_SPEAKER: 'tex_obstacle_speaker',
  OBSTACLE_MIC: 'tex_obstacle_mic',
  OBSTACLE_CRATE: 'tex_obstacle_crate',
  OBSTACLE_RINGLIGHT: 'tex_obstacle_ringlight',
  OBSTACLE_CAMERA: 'tex_obstacle_camera',
  OBSTACLE_MONITOR: 'tex_obstacle_monitor',
  OBSTACLE_BUILDING_A: 'tex_obstacle_building_a',
  OBSTACLE_BUILDING_B: 'tex_obstacle_building_b',
  OBSTACLE_LAMP: 'tex_obstacle_lamp',
  OBSTACLE_TAXI: 'tex_obstacle_taxi',
  OBSTACLE_VENDING: 'tex_obstacle_vending',
  OBSTACLE_STATUE: 'tex_obstacle_statue',
  OBSTACLE_THORN: 'tex_obstacle_thorn',
  OBSTACLE_SARCOPHAGUS: 'tex_obstacle_sarcophagus',
  OBSTACLE_MIRROR: 'tex_obstacle_mirror',
  OBSTACLE_CASE: 'tex_obstacle_case',
  OBSTACLE_RACK: 'tex_obstacle_rack',
  OBSTACLE_SOFA: 'tex_obstacle_sofa',
  OBSTACLE_SHELF: 'tex_obstacle_shelf',
  OBSTACLE_DRUMKIT: 'tex_obstacle_drumkit',
  OBSTACLE_FENCE: 'tex_obstacle_fence',
  OBSTACLE_BUSH: 'tex_obstacle_bush',
  OBSTACLE_STREAMDESK: 'tex_obstacle_streamdesk',
  OBSTACLE_SHARD: 'tex_obstacle_shard',
  OBSTACLE_OLIVE: 'tex_obstacle_olive',
  OBSTACLE_BOAT: 'tex_obstacle_boat',
  DECOR_GLOW: 'tex_decor_glow',
  EXIT_DOOR: 'tex_exit_door',
  PARTICLE: 'tex_particle'
} as const;

export interface CharacterSpriteDef {
  key: string;
  url: string;
  /** Origin (normalized) placed at the center of the character's body. */
  originX: number;
  originY: number;
}

/**
 * Character sprites cut from the provided Mujica pixel-art sheet
 * (crescent decorations removed, tightly cropped to the character body).
 * Origin values are derived from each character's black-outlined body bounding box.
 */
export const CHARACTER_SPRITES: CharacterSpriteDef[] = [
  { key: TEXTURE_KEYS.PLAYER, url: sakikoUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.ENEMY_CHASER, url: mutsumiUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.ENEMY_SHOOTER, url: uikaUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.ENEMY_DASHER, url: umiriUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.BOSS, url: nyamuUrl, originX: 0.5, originY: 0.5 },
  // Masked stage-costume variants (Ave Mujica personas) — reserved for future use
  { key: TEXTURE_KEYS.PLAYER_MASKED, url: sakikoMaskedUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.ENEMY_CHASER_MASKED, url: mutsumiMaskedUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.ENEMY_SHOOTER_MASKED, url: uikaMaskedUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.ENEMY_DASHER_MASKED, url: umiriMaskedUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.BOSS_MASKED, url: nyamuMaskedUrl, originX: 0.5, originY: 0.5 },
  // MyGO!!!!! NPC sprites
  { key: TEXTURE_KEYS.NPC_TOMORI, url: tomoriUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.NPC_ANON, url: anonUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.NPC_TAKI, url: takiUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.NPC_SOYO, url: soyoUrl, originX: 0.5, originY: 0.5 },
  { key: TEXTURE_KEYS.NPC_RANA, url: ranaUrl, originX: 0.5, originY: 0.5 }
];

export const DECORATION_TEXTURE_DEFS: Array<{ key: string; url: string }> = [
  { key: 'deco_outfit_crimson', url: deco_outfitCrimsonUrl },
  { key: 'deco_outfit_moonwhite', url: deco_outfitMoonwhiteUrl },
  { key: 'deco_outfit_blackgold', url: deco_outfitBlackgoldUrl },
  { key: 'deco_outfit_starlight', url: deco_outfitStarlightUrl },
  { key: 'deco_outfit_rose', url: deco_outfitRoseUrl },
  { key: 'deco_shoes_red', url: deco_shoesRedUrl },
  { key: 'deco_shoes_gold', url: deco_shoesGoldUrl },
  { key: 'deco_shoes_boots', url: deco_shoesBootsUrl },
  { key: 'deco_shoes_white', url: deco_shoesWhiteUrl },
  { key: 'deco_shoes_black', url: deco_shoesBlackUrl },
  { key: 'deco_jewelry_ruby', url: deco_jewelryRubyUrl },
  { key: 'deco_jewelry_pearl', url: deco_jewelryPearlUrl },
  { key: 'deco_jewelry_note', url: deco_jewelryNoteUrl },
  { key: 'deco_jewelry_moonstar', url: deco_jewelryMoonstarUrl },
  { key: 'deco_jewelry_bell', url: deco_jewelryBellUrl },
  { key: 'deco_headwear_minihat', url: deco_headwearMinihatUrl },
  { key: 'deco_headwear_rose', url: deco_headwearRoseUrl },
  { key: 'deco_headwear_crown', url: deco_headwearCrownUrl },
  { key: 'deco_headwear_ribbon', url: deco_headwearRibbonUrl },
  { key: 'deco_headwear_flowercrown', url: deco_headwearFlowercrownUrl },
];

export function getCharacterOrigin(key: string): { x: number; y: number } {
  const def = CHARACTER_SPRITES.find((d) => d.key === key);
  return def ? { x: def.originX, y: def.originY } : { x: 0.5, y: 0.5 };
}

/** Sakiko's only weapon: crimson lacquer keyboard key, 28x14 pixel art. */
function createInstrumentTextures(scene: Phaser.Scene): void {
  const rect = (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, c: number) => {
    g.fillStyle(c, 1);
    g.fillRect(x, y, w, h);
  };
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  rect(g, 1, 1, 26, 12, 0x1a080f);
  rect(g, 2, 2, 24, 10, 0x5a1830);
  rect(g, 4, 3, 20, 1, 0x8f1d3f);
  // gold frame
  rect(g, 2, 2, 24, 1, 0xd9a84e);
  rect(g, 2, 11, 24, 1, 0xd9a84e);
  rect(g, 2, 3, 1, 9, 0xd9a84e);
  rect(g, 25, 3, 1, 9, 0xd9a84e);
  // white keys
  rect(g, 4, 5, 20, 6, 0xf8f2e4);
  for (const x of [6, 8, 10, 12, 14, 16, 18, 20, 22]) {
    rect(g, x, 5, 1, 6, 0xc9b99c);
  }
  // black keys (2-3 grouping)
  for (const x of [6, 8, 12, 14, 16, 20, 22]) {
    rect(g, x, 5, 1, 4, 0x1a0d12);
  }
  rect(g, 3, 3, 1, 1, 0xf1d38a);
  rect(g, 24, 3, 1, 1, 0xf1d38a);
  g.generateTexture(TEXTURE_KEYS.PLAYER_BULLET, 28, 14);
  g.destroy();
}

function createFloorTextures(scene: Phaser.Scene): void {
  // 1. Ballroom: burgundy checker parquet with gold diamond inlays
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x1c0b15, 1);
    g.fillRect(0, 0, 64, 64);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * 32;
        const oy = ty * 32;
        g.fillStyle((tx + ty) % 2 === 0 ? 0x2a1020 : 0x200c18, 1);
        g.fillRect(ox, oy, 32, 32);
        g.lineStyle(1, 0x4a2136, 0.8);
        g.strokeRect(ox + 1, oy + 1, 30, 30);
        g.fillStyle(0x8a6a39, 0.55);
        g.fillPoints(
          [
            { x: ox + 16, y: oy + 13 },
            { x: ox + 19, y: oy + 16 },
            { x: ox + 16, y: oy + 19 },
            { x: ox + 13, y: oy + 16 }
          ],
          true
        );
      }
    }
    g.generateTexture(TEXTURE_KEYS.FLOOR_BALLROOM, 64, 64);
    g.destroy();
  }

  // 2. Island: deep sea tiles with wave ripples and coral specks
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x0b2430, 1);
    g.fillRect(0, 0, 64, 64);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * 32;
        const oy = ty * 32;
        g.fillStyle((tx + ty) % 2 === 0 ? 0x0f2f3d : 0x0b222d, 1);
        g.fillRect(ox, oy, 32, 32);
        g.lineStyle(1, 0x2f7d90, 0.55);
        const wy = oy + 12 + ((tx * 5 + ty * 7) % 6);
        g.beginPath();
        g.moveTo(ox + 4, wy);
        g.lineTo(ox + 11, wy - 3);
        g.lineTo(ox + 18, wy);
        g.lineTo(ox + 25, wy - 3);
        g.strokePath();
        g.beginPath();
        g.moveTo(ox + 7, wy + 10);
        g.lineTo(ox + 14, wy + 8);
        g.lineTo(ox + 21, wy + 10);
        g.strokePath();
        g.fillStyle(0x9fe3f0, 0.45);
        g.fillCircle(ox + ((tx * 13 + ty * 7 + 6) % 24) + 4, oy + ((ty * 11 + tx * 5 + 8) % 22) + 4, 1.2);
        g.fillStyle(0xf9a8d4, 0.35);
        g.fillCircle(ox + ((tx * 9 + ty * 5 + 20) % 24) + 4, oy + ((ty * 7 + tx * 13 + 18) % 22) + 4, 1.1);
      }
    }
    g.generateTexture(TEXTURE_KEYS.FLOOR_ISLAND, 64, 64);
    g.destroy();
  }

  // 3. Theater: warm wooden stage planks with brass nails
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x2c1512, 1);
    g.fillRect(0, 0, 64, 64);
    for (let p = 0; p < 4; p++) {
      const y = p * 16;
      g.fillStyle(p % 2 === 0 ? 0x381b16 : 0x2d1512, 1);
      g.fillRect(0, y, 64, 16);
      g.lineStyle(1, 0x190b09, 0.9);
      g.lineBetween(0, y, 64, y);
      g.lineStyle(1, 0x4d271d, 0.55);
      g.lineBetween(4, y + 5, 26, y + 5);
      g.lineBetween(38, y + 12, 60, y + 12);
      g.fillStyle(0xc9a45c, 0.6);
      g.fillCircle(4, y + 8, 1.2);
      g.fillCircle(60, y + 8, 1.2);
    }
    g.generateTexture(TEXTURE_KEYS.FLOOR_THEATER, 64, 64);
    g.destroy();
  }

  // 4. Neon studio: dark tiles with magenta / cyan neon grid
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x0a0916, 1);
    g.fillRect(0, 0, 64, 64);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * 32;
        const oy = ty * 32;
        const col = (tx + ty) % 2 === 0 ? 0xff4fa3 : 0x38bdf8;
        g.fillStyle((tx + ty) % 2 === 0 ? 0x120d22 : 0x0c0b1a, 1);
        g.fillRect(ox, oy, 32, 32);
        g.lineStyle(1, col, 0.45);
        g.strokeRect(ox + 2, oy + 2, 28, 28);
        g.lineStyle(1, col, 0.16);
        g.lineBetween(ox + 2, oy + 2, ox + 16, oy + 16);
        g.fillStyle(col, 0.6);
        g.fillCircle(ox + 16, oy + 16, 1.4);
      }
    }
    g.generateTexture(TEXTURE_KEYS.FLOOR_NEON, 64, 64);
    g.destroy();
  }

  // 5. Night street: wet indigo asphalt with puddles and seams
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x12172b, 1);
    g.fillRect(0, 0, 64, 64);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * 32;
        const oy = ty * 32;
        g.fillStyle((tx + ty) % 2 === 0 ? 0x141a30 : 0x111528, 1);
        g.fillRect(ox, oy, 32, 32);
        g.lineStyle(1, 0x1f2844, 0.7);
        g.strokeRect(ox + 0.5, oy + 0.5, 31, 31);
      }
    }
    g.fillStyle(0x1d3a5c, 0.38);
    g.fillEllipse(18, 17, 22, 9);
    g.fillEllipse(47, 45, 18, 8);
    g.fillStyle(0x2b3558, 0.55);
    g.fillCircle(10, 42, 1.1);
    g.fillCircle(52, 12, 1.1);
    g.fillCircle(34, 30, 1.1);
    g.fillStyle(0xfbbf24, 0.16);
    g.fillRect(4, 31, 12, 2);
    g.fillRect(44, 61, 14, 2);
    g.generateTexture(TEXTURE_KEYS.FLOOR_STREET, 64, 64);
    g.destroy();
  }

  // 6. Crimson finale: black-crimson marble checker with rose gold veins
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x140810, 1);
    g.fillRect(0, 0, 64, 64);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * 32;
        const oy = ty * 32;
        g.fillStyle((tx + ty) % 2 === 0 ? 0x1d0a14 : 0x2b0c19, 1);
        g.fillRect(ox, oy, 32, 32);
        g.lineStyle(1, 0x5a1c33, 0.85);
        g.strokeRect(ox + 1, oy + 1, 30, 30);
        g.lineStyle(1, 0xc9a45c, 0.2);
        g.lineBetween(ox + 5, oy + 26, ox + 26, oy + 5);
        g.fillStyle(0xd98ca0, 0.55);
        g.fillPoints(
          [
            { x: ox + 16, y: oy + 12 },
            { x: ox + 20, y: oy + 16 },
            { x: ox + 16, y: oy + 20 },
            { x: ox + 12, y: oy + 16 }
          ],
          true
        );
      }
    }
    g.generateTexture(TEXTURE_KEYS.FLOOR_CRIMSON, 64, 64);
    g.destroy();
  }
}

function createWallTextures(scene: Phaser.Scene): void {
  // 1. Ballroom: crimson velvet + gilded trim
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x140810, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x3f0f24, 1);
    g.fillRect(4, 4, 24, 24);
    g.fillStyle(0x571832, 1);
    g.fillRect(6, 6, 20, 7);
    g.lineStyle(2, 0xb08a4a, 0.95);
    g.strokeRect(3, 3, 26, 26);
    g.fillStyle(0xe2bd6e, 1);
    for (const [dx, dy] of [
      [4, 4],
      [26, 4],
      [4, 26],
      [26, 26]
    ]) {
      g.fillRect(dx, dy, 2, 2);
    }
    g.fillStyle(0xc9a45c, 0.85);
    g.fillPoints(
      [
        { x: 16, y: 11 },
        { x: 21, y: 16 },
        { x: 16, y: 21 },
        { x: 11, y: 16 }
      ],
      true
    );
    g.generateTexture(TEXTURE_KEYS.WALL_BALLROOM, 32, 32);
    g.destroy();
  }

  // 2. Island: sea-worn stone blocks with foam and barnacles
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x081419, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x14303c, 1);
    g.fillRoundedRect(4, 4, 24, 24, 4);
    g.fillStyle(0x1d4250, 1);
    g.fillRect(6, 6, 10, 8);
    g.fillRect(18, 16, 8, 10);
    g.lineStyle(2, 0x3b8ea5, 0.9);
    g.strokeRoundedRect(3, 3, 26, 26, 5);
    g.fillStyle(0x9fe3f0, 0.8);
    g.fillCircle(9, 25, 1.3);
    g.fillCircle(24, 8, 1.3);
    g.fillStyle(0xf472b6, 0.8);
    g.fillCircle(22, 24, 1.4);
    g.generateTexture(TEXTURE_KEYS.WALL_ISLAND, 32, 32);
    g.destroy();
  }

  // 3. Theater: velvet curtain folds + gold valance
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x18070e, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x470f1e, 1);
    g.fillRect(4, 4, 24, 24);
    for (const x of [8, 13, 18, 23]) {
      g.lineStyle(2, x % 2 === 0 ? 0x300a15 : 0x5c172a, 0.9);
      g.lineBetween(x, 9, x, 27);
    }
    g.fillStyle(0xc9a45c, 1);
    g.fillRect(4, 4, 24, 4);
    g.fillStyle(0xf0c36a, 1);
    for (const x of [6, 12, 18, 24]) {
      g.fillCircle(x, 9, 1.1);
    }
    g.lineStyle(1, 0x8a2c4e, 0.9);
    g.strokeRect(4, 4, 24, 24);
    g.generateTexture(TEXTURE_KEYS.WALL_THEATER, 32, 32);
    g.destroy();
  }

  // 4. Neon studio: black wall with neon frame
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x0c0712, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x170e22, 1);
    g.fillRect(5, 5, 22, 22);
    g.lineStyle(2, 0xff4fa3, 0.9);
    g.strokeRect(4, 4, 24, 24);
    g.lineStyle(1, 0x38bdf8, 0.9);
    g.lineBetween(6, 25, 26, 25);
    g.fillStyle(0xffd6ec, 0.9);
    g.fillCircle(9, 9, 1.3);
    g.fillCircle(23, 9, 1.3);
    g.fillStyle(0x38bdf8, 0.8);
    g.fillRect(14, 15, 4, 4);
    g.generateTexture(TEXTURE_KEYS.WALL_NEON, 32, 32);
    g.destroy();
  }

  // 5. Night street: brick wall with a lit window
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x101422, 1);
    g.fillRect(0, 0, 32, 32);
    for (let row = 0; row < 4; row++) {
      const y = 2 + row * 7;
      const offset = row % 2 === 0 ? 0 : 8;
      for (let bx = -offset; bx < 32; bx += 16) {
        g.fillStyle((row + bx / 16) % 2 === 0 ? 0x242b44 : 0x1c2236, 1);
        g.fillRect(bx + 1, y, 14, 6);
      }
    }
    g.fillStyle(0x0d1120, 1);
    g.fillRect(10, 8, 12, 13);
    g.fillStyle(0xfbbf24, 0.85);
    g.fillRect(12, 10, 8, 9);
    g.fillStyle(0xfff3c4, 0.9);
    g.fillRect(15, 10, 1, 9);
    g.fillRect(12, 14, 8, 1);
    g.lineStyle(1, 0x3a4560, 0.9);
    g.strokeRect(10, 8, 12, 13);
    g.generateTexture(TEXTURE_KEYS.WALL_STREET, 32, 32);
    g.destroy();
  }

  // 6. Crimson finale: black marble arch with gold trim and crimson gem
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x10050b, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x270915, 1);
    g.fillRect(4, 4, 24, 24);
    g.lineStyle(2, 0xc9a45c, 0.9);
    g.strokeRect(3, 3, 26, 26);
    g.lineStyle(1, 0xd4a857, 0.6);
    g.beginPath();
    g.moveTo(8, 25);
    g.lineTo(8, 15);
    g.lineTo(16, 8);
    g.lineTo(24, 15);
    g.lineTo(24, 25);
    g.strokePath();
    g.fillStyle(0xe11d48, 0.95);
    g.fillPoints(
      [
        { x: 16, y: 13 },
        { x: 19, y: 17 },
        { x: 16, y: 21 },
        { x: 13, y: 17 }
      ],
      true
    );
    g.generateTexture(TEXTURE_KEYS.WALL_CRIMSON, 32, 32);
    g.destroy();
  }
}

function createExtraThemeTextures(scene: Phaser.Scene): void {
  const mk = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };

  // Backstage floor: dark planks with a plum carpet runner pattern (64x64)
  mk(TEXTURE_KEYS.FLOOR_BACKSTAGE, 64, 64, (g) => {
    g.fillStyle(0x1c0e18, 1);
    g.fillRect(0, 0, 64, 64);
    for (let p = 0; p < 4; p++) {
      const y = p * 16;
      g.fillStyle(p % 2 === 0 ? 0x2a1422 : 0x22101c, 1);
      g.fillRect(0, y, 64, 16);
      g.lineStyle(1, 0x12070f, 0.9);
      g.lineBetween(0, y, 64, y);
      g.lineStyle(1, 0x3d2034, 0.5);
      g.lineBetween(4, y + 5, 24, y + 5);
      g.lineBetween(38, y + 11, 60, y + 11);
    }
    g.fillStyle(0x7a1f3d, 0.35);
    g.fillRect(24, 0, 16, 64);
    g.lineStyle(1, 0xf0c36a, 0.35);
    g.lineBetween(24, 0, 24, 64);
    g.lineBetween(40, 0, 40, 64);
    g.fillStyle(0xf0c36a, 0.4);
    g.fillRect(31, 28, 2, 8);
  });

  // Backstage wall: plum wallpaper with gold molding and warm bulbs (32x32)
  mk(TEXTURE_KEYS.WALL_BACKSTAGE, 32, 32, (g) => {
    g.fillStyle(0x140810, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x351530, 1);
    g.fillRect(4, 4, 24, 24);
    g.lineStyle(1, 0x5a2648, 0.8);
    for (let x = 7; x < 28; x += 6) {
      g.lineBetween(x, 6, x, 26);
    }
    g.lineStyle(2, 0xb08a4a, 0.95);
    g.strokeRect(3, 3, 26, 26);
    g.fillStyle(0xfde68a, 0.95);
    g.fillCircle(9, 9, 1.4);
    g.fillCircle(23, 9, 1.4);
    g.fillCircle(9, 23, 1.4);
    g.fillCircle(23, 23, 1.4);
  });

  // Apartment floor: warm wood + woven rug motif (64x64)
  mk(TEXTURE_KEYS.FLOOR_APARTMENT, 64, 64, (g) => {
    g.fillStyle(0x2e211b, 1);
    g.fillRect(0, 0, 64, 64);
    for (let p = 0; p < 8; p++) {
      const y = p * 8;
      g.fillStyle(p % 2 === 0 ? 0x3a2a22 : 0x33241d, 1);
      g.fillRect(0, y, 64, 8);
      g.lineStyle(1, 0x241813, 0.8);
      g.lineBetween(0, y, 64, y);
    }
    g.lineStyle(1, 0x4d382d, 0.5);
    for (const x of [12, 36, 54]) {
      g.lineBetween(x, 0, x, 64);
    }
    g.fillStyle(0x6a1a32, 0.35);
    g.fillPoints(
      [
        { x: 32, y: 22 },
        { x: 42, y: 32 },
        { x: 32, y: 42 },
        { x: 22, y: 32 }
      ],
      true
    );
    g.fillStyle(0xf0c36a, 0.4);
    g.fillRect(31, 29, 2, 6);
  });

  // Apartment wall: dusty rose wallpaper with picture frame (32x32)
  mk(TEXTURE_KEYS.WALL_APARTMENT, 32, 32, (g) => {
    g.fillStyle(0x1a1114, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x4a2a35, 1);
    g.fillRect(4, 4, 24, 24);
    g.fillStyle(0x5c3442, 1);
    g.fillRect(6, 6, 20, 6);
    g.lineStyle(2, 0xa67c3c, 0.9);
    g.strokeRect(3, 3, 26, 26);
    g.lineStyle(1, 0xd4a857, 0.7);
    g.strokeRect(10, 14, 12, 9);
    g.fillStyle(0x2a3f52, 0.9);
    g.fillRect(11, 15, 10, 7);
    g.fillStyle(0xf5e6c8, 0.7);
    g.fillRect(12, 16, 3, 2);
  });

  // Vanity mirror with bulbs (36x48)
  mk(TEXTURE_KEYS.OBSTACLE_MIRROR, 36, 48, (g) => {
    g.fillStyle(0x120810, 1);
    g.fillRoundedRect(2, 2, 32, 44, 5);
    g.lineStyle(2, 0xd4a857, 1);
    g.strokeRoundedRect(3, 3, 30, 42, 4);
    g.fillStyle(0x2f4a5e, 1);
    g.fillRect(7, 7, 22, 30);
    g.fillStyle(0x4f7f99, 0.7);
    g.fillTriangle(8, 8, 18, 8, 8, 22);
    g.fillStyle(0xa9d6e8, 0.5);
    g.fillRect(10, 10, 3, 10);
    g.fillStyle(0xfde68a, 1);
    for (const [bx, by] of [
      [6, 6],
      [18, 5],
      [30, 6],
      [6, 18],
      [30, 18],
      [6, 30],
      [18, 39],
      [30, 30]
    ]) {
      g.fillCircle(bx, by, 1.8);
    }
    g.fillStyle(0x3a2a22, 1);
    g.fillRect(10, 40, 3, 6);
    g.fillRect(23, 40, 3, 6);
  });

  // Backstage flight case (40x32)
  mk(TEXTURE_KEYS.OBSTACLE_CASE, 40, 32, (g) => {
    g.fillStyle(0x0d0a12, 1);
    g.fillRoundedRect(2, 4, 36, 26, 3);
    g.fillStyle(0x262230, 1);
    g.fillRoundedRect(4, 6, 32, 22, 2);
    g.lineStyle(1, 0x45405a, 0.9);
    g.lineBetween(4, 17, 36, 17);
    g.lineStyle(2, 0x9aa3b8, 0.95);
    g.strokeRoundedRect(3, 5, 34, 24, 2);
    g.fillStyle(0xb8c0d0, 1);
    for (const [cx, cy] of [
      [5, 7],
      [33, 7],
      [5, 25],
      [33, 25]
    ]) {
      g.fillRect(cx, cy, 4, 4);
    }
    g.fillStyle(0xd4a857, 1);
    g.fillRect(15, 14, 10, 5);
    g.fillStyle(0x0d0a12, 1);
    g.fillRect(18, 16, 4, 2);
    g.fillStyle(0x3a3448, 1);
    g.fillRect(12, 2, 16, 3);
  });

  // Costume rack with hanging outfits (40x52)
  mk(TEXTURE_KEYS.OBSTACLE_RACK, 40, 52, (g) => {
    g.fillStyle(0x14101a, 1);
    g.fillRect(5, 6, 3, 44);
    g.fillRect(32, 6, 3, 44);
    g.fillRect(4, 46, 32, 4);
    g.fillStyle(0x9aa3b8, 1);
    g.fillRect(4, 6, 32, 3);
    // hanging garments
    g.fillStyle(0x7a1f3d, 1);
    g.fillTriangle(9, 12, 18, 12, 14, 34);
    g.fillRect(10, 30, 9, 10);
    g.fillStyle(0x2a2438, 1);
    g.fillTriangle(17, 12, 26, 12, 22, 36);
    g.fillRect(18, 32, 9, 10);
    g.fillStyle(0x4c2a6b, 1);
    g.fillTriangle(24, 12, 32, 12, 28, 32);
    g.fillRect(25, 28, 7, 9);
    g.fillStyle(0xf0c36a, 0.9);
    g.fillRect(13, 8, 3, 5);
    g.fillRect(21, 8, 3, 5);
    g.fillRect(28, 8, 3, 5);
    g.fillStyle(0xe9cfd9, 0.7);
    g.fillRect(13, 34, 3, 6);
  });

  // Apartment sofa (64x32)
  mk(TEXTURE_KEYS.OBSTACLE_SOFA, 64, 32, (g) => {
    g.fillStyle(0x1a0c16, 1);
    g.fillRoundedRect(2, 8, 60, 22, 6);
    g.fillStyle(0x6a1f3a, 1);
    g.fillRoundedRect(4, 4, 56, 20, 5);
    g.fillStyle(0x8a2c4e, 1);
    g.fillRoundedRect(8, 8, 20, 12, 4);
    g.fillRoundedRect(36, 8, 20, 12, 4);
    g.fillStyle(0x4a1228, 1);
    g.fillRect(4, 22, 56, 5);
    g.fillStyle(0x7a1f3d, 1);
    g.fillRoundedRect(2, 12, 8, 16, 3);
    g.fillRoundedRect(54, 12, 8, 16, 3);
    g.fillStyle(0xf0c36a, 0.8);
    g.fillRect(6, 29, 4, 3);
    g.fillRect(54, 29, 4, 3);
    g.fillStyle(0xf5e6c8, 0.8);
    g.fillRect(14, 12, 4, 3);
  });

  // Bookshelf with books and plant (32x52)
  mk(TEXTURE_KEYS.OBSTACLE_SHELF, 32, 52, (g) => {
    g.fillStyle(0x120a0e, 1);
    g.fillRoundedRect(3, 3, 26, 46, 2);
    g.fillStyle(0x4a2a1e, 1);
    g.fillRect(5, 5, 22, 42);
    g.fillStyle(0x2a1510, 1);
    for (const sy of [16, 28, 40]) {
      g.fillRect(5, sy, 22, 2);
    }
    const books = [0x7a1f3d, 0x38bdf8, 0xf0c36a, 0x4c2a6b, 0x86efac, 0xe11d48];
    let bi = 0;
    for (const sy of [5, 18, 30]) {
      let bx = 7;
      while (bx < 24) {
        const bw = (bi % 3) + 2;
        g.fillStyle(books[bi % books.length], 1);
        g.fillRect(bx, sy, bw, 10);
        bx += bw + 1;
        bi++;
      }
    }
    // small plant on top
    g.fillStyle(0x3a2418, 1);
    g.fillRect(11, 1, 8, 4);
    g.fillStyle(0x4d9a6a, 1);
    g.fillCircle(11, 1, 2.4);
    g.fillCircle(16, 0, 2.2);
    g.fillCircle(20, 1, 2.2);
  });
}

function createBossSceneTextures(scene: Phaser.Scene): void {
  const mk = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };

  // Abyss floor: dark violet mirror tiles with glowing cracks (64x64)
  mk(TEXTURE_KEYS.FLOOR_ABYSS, 64, 64, (g) => {
    g.fillStyle(0x090513, 1);
    g.fillRect(0, 0, 64, 64);
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * 32;
        const oy = ty * 32;
        g.fillStyle((tx + ty) % 2 === 0 ? 0x140b26 : 0x0f081e, 1);
        g.fillRect(ox, oy, 32, 32);
        g.lineStyle(1, 0x3b1d6e, 0.8);
        g.strokeRect(ox + 1, oy + 1, 30, 30);
        g.lineStyle(1, 0x7c3aed, 0.4);
        g.lineBetween(ox + 5, oy + 26, ox + 14, oy + 16);
        g.lineBetween(ox + 14, oy + 16, ox + 12, oy + 9);
        g.lineBetween(ox + 14, oy + 16, ox + 25, oy + 12);
        g.fillStyle(0xc4b5fd, 0.35);
        g.fillPoints(
          [
            { x: ox + 24, y: oy + 21 },
            { x: ox + 28, y: oy + 25 },
            { x: ox + 23, y: oy + 28 },
            { x: ox + 20, y: oy + 24 }
          ],
          true
        );
      }
    }
  });

  // Abyss wall: void frame with violet glow and a shard emblem (32x32)
  mk(TEXTURE_KEYS.WALL_ABYSS, 32, 32, (g) => {
    g.fillStyle(0x07040f, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0x130a24, 1);
    g.fillRect(4, 4, 24, 24);
    g.lineStyle(2, 0x8b5cf6, 0.85);
    g.strokeRect(3, 3, 26, 26);
    g.lineStyle(1, 0xdb2777, 0.45);
    g.strokeRect(6, 6, 20, 20);
    g.fillStyle(0xc4b5fd, 0.9);
    g.fillPoints(
      [
        { x: 16, y: 8 },
        { x: 21, y: 15 },
        { x: 16, y: 24 },
        { x: 11, y: 15 }
      ],
      true
    );
    g.fillStyle(0x4c1d95, 1);
    g.fillPoints(
      [
        { x: 16, y: 12 },
        { x: 18.5, y: 15.5 },
        { x: 16, y: 20 },
        { x: 13.5, y: 15.5 }
      ],
      true
    );
  });

  // Nyamu's drum kit obstacle (48x40)
  mk(TEXTURE_KEYS.OBSTACLE_DRUMKIT, 48, 40, (g) => {
    // stands
    g.fillStyle(0x1a1422, 1);
    g.fillRect(9, 16, 2, 20);
    g.fillRect(37, 15, 2, 21);
    g.fillRect(24, 30, 22, 3);
    g.fillRect(2, 30, 20, 3);
    // cymbals
    g.fillStyle(0xb5821f, 1);
    g.fillEllipse(9, 12, 17, 6);
    g.fillEllipse(39, 10, 19, 6);
    g.fillStyle(0xf0c36a, 1);
    g.fillEllipse(9, 10, 15, 4);
    g.fillEllipse(39, 8, 17, 4);
    g.fillStyle(0xfff3c4, 0.9);
    g.fillCircle(9, 9, 1.5);
    g.fillCircle(39, 7, 1.5);
    // bass drum
    g.fillStyle(0x5c0f24, 1);
    g.fillCircle(23, 24, 13);
    g.fillStyle(0xb91c46, 1);
    g.fillCircle(23, 24, 11);
    g.lineStyle(2, 0xf0c36a, 1);
    g.strokeCircle(23, 24, 12);
    g.fillStyle(0xfdf3dc, 1);
    g.fillCircle(23, 24, 7.5);
    g.fillStyle(0xe11d48, 1);
    g.fillCircle(23, 24, 2.5);
    // toms
    g.fillStyle(0x5c0f24, 1);
    g.fillCircle(15, 9, 5);
    g.fillCircle(29, 9, 5);
    g.fillStyle(0xe11d48, 1);
    g.fillCircle(15, 9, 3.8);
    g.fillCircle(29, 9, 3.8);
    g.fillStyle(0xf0c36a, 1);
    g.fillCircle(15, 9, 1.2);
    g.fillCircle(29, 9, 1.2);
    // snare
    g.fillStyle(0x3a2438, 1);
    g.fillRoundedRect(38, 24, 9, 7, 2);
    g.fillStyle(0xf0c36a, 1);
    g.fillRect(38, 24, 9, 2);
  });

  // Residential iron fence segment (64x28)
  mk(TEXTURE_KEYS.OBSTACLE_FENCE, 64, 28, (g) => {
    // stone posts
    g.fillStyle(0x3a4560, 1);
    g.fillRect(1, 2, 8, 26);
    g.fillRect(55, 2, 8, 26);
    g.fillStyle(0x5a6784, 1);
    g.fillRect(2, 2, 6, 3);
    g.fillRect(56, 2, 6, 3);
    // rails
    g.fillStyle(0x1a2238, 1);
    g.fillRect(8, 8, 48, 3);
    g.fillRect(8, 19, 48, 3);
    // bars with spear tips
    for (let x = 12; x < 54; x += 7) {
      g.fillRect(x, 5, 2, 23);
      g.fillStyle(0x3a4560, 1);
      g.fillTriangle(x - 1, 5, x + 1, 1, x + 3, 5);
      g.fillRect(x, 5, 1, 20);
      g.fillStyle(0x1a2238, 1);
    }
    // tiny rose on rail
    g.fillStyle(0xf472b6, 0.9);
    g.fillCircle(30, 14, 2.5);
    g.fillStyle(0x4d9a6a, 0.9);
    g.fillRect(31, 15, 4, 2);
    g.fillRect(28, 16, 4, 2);
  });

  // Hedge bush (36x30)
  mk(TEXTURE_KEYS.OBSTACLE_BUSH, 36, 30, (g) => {
    g.fillStyle(0x0c2416, 1);
    g.fillEllipse(18, 20, 34, 20);
    g.fillStyle(0x166534, 1);
    g.fillEllipse(18, 18, 32, 20);
    g.fillStyle(0x15803d, 1);
    g.fillCircle(11, 14, 8);
    g.fillCircle(23, 12, 9);
    g.fillCircle(28, 19, 6);
    g.fillStyle(0x22c55e, 0.8);
    g.fillCircle(12, 10, 3.5);
    g.fillCircle(22, 8, 3.5);
    g.fillCircle(27, 16, 2.5);
    g.fillStyle(0xf472b6, 0.95);
    g.fillCircle(16, 15, 1.8);
    g.fillCircle(26, 20, 1.8);
    g.fillCircle(8, 20, 1.6);
  });

  // Nyamu's streaming desk with mic, phone ring light and mini screen (64x34)
  mk(TEXTURE_KEYS.OBSTACLE_STREAMDESK, 64, 34, (g) => {
    // desk
    g.fillStyle(0x1a0f22, 1);
    g.fillRoundedRect(2, 14, 60, 16, 3);
    g.fillStyle(0x3a1a42, 1);
    g.fillRect(4, 16, 56, 11);
    g.lineStyle(1.5, 0xff4fa3, 0.85);
    g.strokeRoundedRect(2, 14, 60, 16, 3);
    g.fillStyle(0x24102e, 1);
    g.fillRect(8, 29, 5, 5);
    g.fillRect(51, 29, 5, 5);
    // mini monitor with hearts
    g.fillStyle(0x120d1c, 1);
    g.fillRoundedRect(8, 2, 22, 13, 2);
    g.lineStyle(1.5, 0x38bdf8, 0.85);
    g.strokeRoundedRect(8, 2, 22, 13, 2);
    g.fillStyle(0xff4fa3, 0.9);
    g.fillRect(11, 6, 2, 3);
    g.fillRect(15, 6, 2, 3);
    g.fillRect(14, 9, 1, 1);
    g.fillStyle(0xfde68a, 0.85);
    g.fillRect(20, 8, 7, 2);
    // microphone on arm
    g.fillStyle(0x2a2233, 1);
    g.fillRect(48, 8, 2, 10);
    g.fillRect(44, 6, 8, 2);
    g.fillStyle(0x9aa3b8, 1);
    g.fillRoundedRect(40, 3, 7, 8, 3);
    g.fillStyle(0xf0c36a, 1);
    g.fillRect(42, 10, 3, 2);
    // keyboard strip
    g.fillStyle(0xf8f2e4, 1);
    g.fillRect(14, 20, 26, 4);
    g.fillStyle(0x1a0d12, 1);
    for (let kx = 18; kx < 38; kx += 5) {
      g.fillRect(kx, 20, 2, 2);
    }
    // phone on tiny tripod
    g.fillStyle(0x120d1c, 1);
    g.fillRoundedRect(50, 18, 9, 8, 2);
    g.fillStyle(0xffd6ec, 0.9);
    g.fillRect(52, 20, 5, 4);
  });

  // Abyss mirror shard (40x48)
  mk(TEXTURE_KEYS.OBSTACLE_SHARD, 40, 48, (g) => {
    g.fillStyle(0x1a0b2e, 1);
    g.fillPoints(
      [
        { x: 20, y: 2 },
        { x: 34, y: 18 },
        { x: 30, y: 44 },
        { x: 10, y: 44 },
        { x: 6, y: 18 }
      ],
      true
    );
    g.fillStyle(0x4c1d95, 1);
    g.fillPoints(
      [
        { x: 20, y: 6 },
        { x: 30, y: 19 },
        { x: 27, y: 41 },
        { x: 12, y: 41 },
        { x: 10, y: 19 }
      ],
      true
    );
    g.fillStyle(0x7c3aed, 0.9);
    g.fillTriangle(20, 7, 29, 19, 20, 26);
    g.fillStyle(0xc4b5fd, 0.8);
    g.fillTriangle(20, 7, 16, 18, 20, 24);
    g.fillStyle(0xede9fe, 0.6);
    g.fillRect(18, 22, 2, 16);
    g.lineStyle(1.5, 0xa78bfa, 0.8);
    g.lineBetween(20, 6, 27, 41);
    g.lineBetween(12, 41, 20, 26);
    // small shards beside
    g.fillStyle(0x4c1d95, 0.9);
    g.fillTriangle(3, 44, 8, 32, 10, 44);
    g.fillTriangle(30, 44, 34, 34, 37, 44);
    g.fillStyle(0x0a0614, 0.5);
    g.fillEllipse(20, 44, 30, 6);
  });

  // Shodoshima olive tree (40x52)
  mk(TEXTURE_KEYS.OBSTACLE_OLIVE, 40, 52, (g) => {
    g.fillStyle(0x0b1620, 1);
    g.fillEllipse(20, 48, 24, 7);
    // trunk
    g.fillStyle(0x4a2e1a, 1);
    g.fillPoints(
      [
        { x: 16, y: 24 },
        { x: 24, y: 24 },
        { x: 27, y: 47 },
        { x: 13, y: 47 }
      ],
      true
    );
    g.fillStyle(0x6b4426, 1);
    g.fillRect(18, 27, 3, 18);
    // canopy clusters
    g.fillStyle(0x33471f, 1);
    g.fillCircle(20, 18, 14);
    g.fillCircle(10, 22, 9);
    g.fillCircle(30, 22, 9);
    g.fillStyle(0x4f6b2c, 1);
    g.fillCircle(20, 15, 11);
    g.fillCircle(12, 20, 7);
    g.fillCircle(28, 20, 7);
    g.fillStyle(0x6b8a3a, 0.9);
    g.fillCircle(16, 10, 5);
    g.fillCircle(25, 12, 5);
    g.fillCircle(11, 17, 4);
    // olives
    g.fillStyle(0x1c2a12, 1);
    for (const [ox, oy] of [
      [15, 18],
      [23, 20],
      [29, 15],
      [9, 13]
    ]) {
      g.fillCircle(ox, oy, 1.6);
    }
  });

  // Wooden rowboat drawn ashore (64x30)
  mk(TEXTURE_KEYS.OBSTACLE_BOAT, 64, 30, (g) => {
    g.fillStyle(0x0b1620, 1);
    g.fillEllipse(32, 25, 60, 9);
    // hull silhouette
    g.fillStyle(0x3a2214, 1);
    g.fillPoints(
      [
        { x: 2, y: 10 },
        { x: 12, y: 22 },
        { x: 52, y: 22 },
        { x: 62, y: 10 },
        { x: 54, y: 16 },
        { x: 10, y: 16 }
      ],
      true
    );
    g.fillStyle(0x8a5a2b, 1);
    g.fillPoints(
      [
        { x: 5, y: 11 },
        { x: 13, y: 20 },
        { x: 51, y: 20 },
        { x: 59, y: 11 },
        { x: 52, y: 15 },
        { x: 12, y: 15 }
      ],
      true
    );
    g.fillStyle(0xb07a3f, 1);
    g.fillRect(12, 12, 40, 4);
    g.fillStyle(0x5a3a20, 1);
    g.fillRect(22, 9, 4, 11);
    g.fillRect(38, 9, 4, 11);
    // oars
    g.lineStyle(2, 0xd4a857, 1);
    g.lineBetween(14, 4, 46, 20);
    g.lineBetween(50, 4, 18, 20);
    g.fillStyle(0xd4a857, 1);
    g.fillRect(40, 16, 8, 4);
    g.fillRect(16, 16, 8, 4);
    // water shimmer
    g.lineStyle(1, 0x67e8f9, 0.45);
    g.lineBetween(4, 26, 20, 26);
    g.lineBetween(36, 27, 58, 27);
  });
}

function createDecorGlowTexture(scene: Phaser.Scene): void {
  const canvasTex = scene.textures.createCanvas(TEXTURE_KEYS.DECOR_GLOW, 128, 128);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.6)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  canvasTex.refresh();
  // Soft light gradients stay smooth; everything else uses crisp nearest-neighbor.
  canvasTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
}

function createObstacleTextures(scene: Phaser.Scene): void {
  const mk = (
    key: string,
    w: number,
    h: number,
    draw: (g: Phaser.GameObjects.Graphics) => void
  ) => {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };

  // ===== Chapter 1: Ballroom =====
  // Tall gothic column (32x56)
  mk(TEXTURE_KEYS.OBSTACLE_PILLAR, 32, 56, (g) => {
    g.fillStyle(0x140810, 1);
    g.fillRoundedRect(3, 47, 26, 8, 2);
    g.fillStyle(0x1c0e18, 1);
    g.fillRect(7, 12, 18, 36);
    g.fillStyle(0x321a2b, 1);
    g.fillRect(9, 13, 14, 34);
    g.fillStyle(0x4a2a40, 1);
    g.fillRect(11, 14, 3, 32);
    g.fillStyle(0x1f0f1b, 1);
    g.fillRect(21, 14, 3, 32);
    g.fillStyle(0xd4a857, 1);
    g.fillRect(5, 49, 22, 2);
    g.fillRect(7, 13, 18, 2);
    g.fillRect(7, 42, 18, 2);
    g.fillRoundedRect(3, 4, 26, 9, 2);
    g.fillStyle(0xf0c36a, 1);
    g.fillRect(5, 6, 22, 4);
    g.fillCircle(16, 2.5, 2.5);
    g.fillStyle(0xb08a4a, 1);
    g.lineStyle(1.5, 0xb08a4a, 1);
    g.strokeRoundedRect(3, 4, 26, 9, 2);
    g.fillStyle(0xe11d48, 1);
    g.fillPoints(
      [
        { x: 16, y: 23 },
        { x: 20, y: 28 },
        { x: 16, y: 33 },
        { x: 12, y: 28 }
      ],
      true
    );
    g.fillStyle(0xfb7185, 0.9);
    g.fillCircle(15, 27, 1.2);
  });

  // Golden candelabra with three flames (24x48)
  mk(TEXTURE_KEYS.OBSTACLE_CANDELABRA, 24, 48, (g) => {
    g.fillStyle(0x140810, 1);
    g.fillEllipse(12, 45, 14, 5);
    g.fillStyle(0x8a6a39, 1);
    g.fillRoundedRect(7, 43, 10, 3, 1.5);
    g.fillStyle(0xd4a857, 1);
    g.fillRect(11, 22, 2, 21);
    g.fillRect(4, 26, 16, 2);
    g.fillRect(3, 16, 2, 11);
    g.fillRect(19, 16,2, 11);
    g.fillRect(11, 12, 2, 11);
    g.fillCircle(12, 25, 2.2);
    // candles
    g.fillStyle(0xf8f2e4, 1);
    g.fillRect(2, 9, 4, 8);
    g.fillRect(18, 9, 4, 8);
    g.fillRect(10, 5, 4, 8);
    // flames
    g.fillStyle(0xfbbf24, 1);
    g.fillEllipse(4, 6, 3.2, 5.5);
    g.fillEllipse(20, 6, 3.2, 5.5);
    g.fillEllipse(12, 2, 3.6, 6);
    g.fillStyle(0xfff3c4, 1);
    g.fillEllipse(4, 6.5, 1.5, 2.5);
    g.fillEllipse(20, 6.5, 1.5, 2.5);
    g.fillEllipse(12, 2.5, 1.6, 2.8);
  });

  // Banquet table with crimson cloth and gold plates (64x32)
  mk(TEXTURE_KEYS.OBSTACLE_BANQUET, 64, 32, (g) => {
    g.fillStyle(0x140810, 1);
    g.fillRect(6, 26, 4, 5);
    g.fillRect(54, 26, 4, 5);
    g.fillStyle(0x5c1428, 1);
    g.fillRoundedRect(2, 9, 60, 19, 3);
    g.fillStyle(0x7d1d3a, 1);
    g.fillRoundedRect(2, 9, 60, 6, 3);
    g.fillStyle(0x4a0f20, 1);
    g.fillRect(3, 24, 58, 4);
    g.lineStyle(1.5, 0xf0c36a, 0.9);
    g.strokeRoundedRect(2, 9, 60, 19, 3);
    // plates
    for (const px of [15, 32, 49]) {
      g.fillStyle(0xf0c36a, 1);
      g.fillCircle(px, 18, 5);
      g.fillStyle(0xfdf6e3, 1);
      g.fillCircle(px, 18, 3.4);
      g.fillStyle(0xe11d48, 0.85);
      g.fillCircle(px, 18, 1.2);
    }
    // goblets
    g.fillStyle(0xf0c36a, 1);
    for (const gx of [23, 40]) {
      g.fillRect(gx, 13, 2, 5);
      g.fillCircle(gx + 1, 12.5, 2);
    }
    // center candle
    g.fillStyle(0xf8f2e4, 1);
    g.fillRect(31, 2, 2, 7);
    g.fillStyle(0xfbbf24, 1);
    g.fillEllipse(32, 2, 2.6, 4);
  });

  // ===== Chapter 2: Island =====
  // Coral reef rock (40x36)
  mk(TEXTURE_KEYS.OBSTACLE_CORAL, 40, 36, (g) => {
    g.fillStyle(0x081a22, 1);
    g.fillEllipse(20, 25, 36, 21);
    g.fillStyle(0x1c3f4d, 1);
    g.fillEllipse(20, 24, 33, 18);
    g.fillStyle(0x2c5f70, 1);
    g.fillEllipse(16, 16, 21, 12);
    g.fillStyle(0x3f8094, 0.75);
    g.fillEllipse(13, 13, 10, 5);
    g.fillStyle(0xf472b6, 1);
    g.fillCircle(7, 27, 3);
    g.fillCircle(12, 31, 2.5);
    g.fillCircle(30, 10, 3.2);
    g.fillCircle(34, 15, 2.4);
    g.fillCircle(25, 7, 2.4);
    g.fillStyle(0xfb7185, 0.85);
    g.fillCircle(29.3, 9.3, 1.2);
    g.fillStyle(0xfbbf24, 0.95);
    g.fillCircle(29, 29, 2.6);
    g.fillStyle(0xfff3c4, 0.85);
    g.fillCircle(28.2, 28.2, 1);
  });

  // Big sea boulder with seaweed (56x44)
  mk(TEXTURE_KEYS.OBSTACLE_ROCK, 56, 44, (g) => {
    g.fillStyle(0x06161e, 1);
    g.fillEllipse(28, 29, 54, 29);
    g.fillStyle(0x1a3a48, 1);
    g.fillEllipse(28, 27, 50, 25);
    g.fillStyle(0x2a5c6d, 1);
    g.fillEllipse(24, 17, 30, 15);
    g.fillStyle(0x3f8094, 0.7);
    g.fillEllipse(19, 13, 14, 7);
    g.lineStyle(1, 0x0d2530, 0.8);
    g.lineBetween(30, 14, 34, 24);
    g.lineBetween(34, 24, 31, 34);
    g.lineBetween(14, 22, 20, 30);
    // seaweed
    g.fillStyle(0x4d9a6a, 1);
    g.fillCircle(9, 35, 2.6);
    g.fillCircle(11, 40, 2.6);
    g.fillCircle(45, 35, 2.2);
    g.fillCircle(43, 40, 2);
    // coral & starfish
    g.fillStyle(0xf472b6, 1);
    g.fillCircle(43, 16, 2.6);
    g.fillCircle(47, 20, 2);
    g.fillStyle(0xfbbf24, 0.95);
    g.fillCircle(17, 31, 2.4);
    g.fillCircle(20, 31, 2.4);
    g.fillCircle(13.5, 31, 2.4);
    g.fillCircle(17, 34.5, 2.4);
    g.fillCircle(17, 27.5, 2.4);
    g.fillStyle(0xfff3c4, 1);
    g.fillCircle(17, 31, 1.2);
  });

  // Sea-worn limestone spire (28x48)
  mk(TEXTURE_KEYS.OBSTACLE_SPIRE, 28, 48, (g) => {
    g.fillStyle(0x071820, 1);
    g.fillPoints(
      [
        { x: 3, y: 46 },
        { x: 25, y: 46 },
        { x: 20, y: 22 },
        { x: 16, y: 5 },
        { x: 12, y: 22 }
      ],
      true
    );
    g.fillStyle(0x1d4452, 1);
    g.fillPoints(
      [
        { x: 6, y: 44 },
        { x: 22, y: 44 },
        { x: 18, y: 23 },
        { x: 16, y: 9 },
        { x: 14, y: 23 }
      ],
      true
    );
    g.fillStyle(0x2f6d80, 0.9);
    g.fillPoints(
      [
        { x: 10, y: 42 },
        { x: 14, y: 26 },
        { x: 16, y: 12 },
        { x: 15, y: 28 },
        { x: 13, y: 42 }
      ],
      true
    );
    g.fillStyle(0xf472b6, 1);
    g.fillCircle(19, 30, 2.2);
    g.fillCircle(21, 38, 1.8);
    g.fillStyle(0x7dd3fc, 0.8);
    g.fillCircle(13, 24, 1.4);
    g.fillStyle(0x4d9a6a, 0.9);
    g.fillCircle(8, 43, 2.2);
    g.fillCircle(20, 44, 2);
  });

  // ===== Chapter 3: Theater =====
  // Dual speaker stack (36x52)
  mk(TEXTURE_KEYS.OBSTACLE_SPEAKER, 36, 52, (g) => {
    g.fillStyle(0x120a0e, 1);
    g.fillRoundedRect(4, 3, 28, 46, 4);
    g.fillStyle(0x24141b, 1);
    g.fillRoundedRect(6, 5, 24, 42, 3);
    g.lineStyle(2, 0xa67c3c, 1);
    g.strokeRoundedRect(4, 3, 28, 46, 4);
    // woofer
    g.fillStyle(0x3a2030, 1);
    g.fillCircle(18, 19, 8);
    g.fillStyle(0x0e0709, 1);
    g.fillCircle(18, 19, 5);
    g.fillStyle(0xe11d48, 0.95);
    g.fillCircle(18, 19, 1.7);
    // tweeter
    g.fillStyle(0x3a2030, 1);
    g.fillCircle(18, 38, 6);
    g.fillStyle(0x0e0709, 1);
    g.fillCircle(18, 38, 3.6);
    g.fillStyle(0xf0c36a, 0.9);
    g.fillCircle(18, 38, 1.2);
    g.fillCircle(10, 9, 1.1);
    g.fillCircle(26, 9, 1.1);
  });

  // Vintage microphone stand (20x52)
  mk(TEXTURE_KEYS.OBSTACLE_MIC, 20, 52, (g) => {
    g.fillStyle(0x141020, 1);
    g.fillEllipse(10, 49, 16, 5);
    g.fillStyle(0x2a2438, 1);
    g.fillEllipse(10, 48, 12, 3);
    g.fillStyle(0x9aa3b8, 1);
    g.fillRect(9, 22, 2, 27);
    g.fillStyle(0x5a6480, 1);
    g.fillRect(11, 22, 1, 27);
    g.fillStyle(0xf0c36a, 1);
    g.fillRect(7, 20, 6, 3);
    // microphone capsule
    g.fillStyle(0x2a3040, 1);
    g.fillRoundedRect(3, 3, 14, 17, 6);
    g.fillStyle(0x9aa3b8, 1);
    g.fillRoundedRect(4.5, 4.5, 11, 14, 5);
    g.lineStyle(1, 0x3a4560, 0.9);
    for (let wy = 7; wy <= 16; wy += 3) {
      g.lineBetween(6, wy, 14, wy);
    }
    g.fillStyle(0xf0c36a, 1);
    g.fillRect(8, 18, 4, 2);
    g.fillStyle(0xfb7185, 0.9);
    g.fillCircle(10, 19, 1);
  });

  // Stage prop trunk (40x36)
  mk(TEXTURE_KEYS.OBSTACLE_CRATE, 40, 36, (g) => {
    g.fillStyle(0x1a0c0a, 1);
    g.fillRoundedRect(2, 5, 36, 29, 3);
    g.fillStyle(0x452217, 1);
    g.fillRoundedRect(4, 7, 32, 25, 2);
    g.fillStyle(0x5a2d1e, 1);
    g.fillRect(4, 7, 32, 5);
    g.lineStyle(1, 0x2a120c, 0.9);
    g.lineBetween(4, 16, 36, 16);
    g.lineBetween(4, 24, 36, 24);
    g.lineStyle(2, 0xa67c3c, 1);
    g.strokeRoundedRect(2, 5, 36, 29, 3);
    g.fillStyle(0xd4a857, 1);
    g.fillRect(2, 5, 5, 5);
    g.fillRect(33, 5, 5, 5);
    g.fillRect(2, 29, 5, 5);
    g.fillRect(33, 29, 5, 5);
    g.fillCircle(20, 18, 3.4);
    g.fillStyle(0x7a1f3d, 1);
    g.fillCircle(20, 18, 2);
    g.fillStyle(0xe11d48, 1);
    g.fillCircle(20, 18, 1);
  });

  // ===== Chapter 4: Neon Studio =====
  // Ring light on tripod (32x56)
  mk(TEXTURE_KEYS.OBSTACLE_RINGLIGHT, 32, 56, (g) => {
    g.fillStyle(0x221c30, 1);
    g.fillTriangle(16, 26, 5, 54, 10, 54);
    g.fillTriangle(16, 26, 27, 54, 22, 54);
    g.fillRect(15, 26, 2, 28);
    g.fillStyle(0x1b1626, 1);
    g.fillRoundedRect(9, 46, 14, 3, 1);
    g.lineStyle(6, 0xff4fa3, 0.45);
    g.strokeCircle(16, 15, 10);
    g.lineStyle(4, 0xffd6ec, 1);
    g.strokeCircle(16, 15, 10);
    g.fillStyle(0x0f0a18, 1);
    g.fillCircle(16, 15, 6);
    g.fillStyle(0x38bdf8, 1);
    g.fillCircle(16, 15, 2);
  });

  // Studio video camera on tripod (36x50)
  mk(TEXTURE_KEYS.OBSTACLE_CAMERA, 36, 50, (g) => {
    g.fillStyle(0x1a1626, 1);
    g.fillTriangle(18, 26, 5, 48, 10, 48);
    g.fillTriangle(18, 26, 31, 48, 26, 48);
    g.fillRect(17, 26, 2, 20);
    g.fillStyle(0x2a2238, 1);
    g.fillRoundedRect(7, 6, 22, 18, 3);
    g.fillStyle(0x3d3358, 1);
    g.fillRect(9, 8, 14, 4);
    g.fillStyle(0x3a3050, 1);
    g.fillRect(12, 3, 10, 3);
    // lens
    g.fillStyle(0x0f0a18, 1);
    g.fillCircle(28, 15, 7);
    g.lineStyle(2, 0x38bdf8, 0.95);
    g.strokeCircle(28, 15, 5.5);
    g.fillStyle(0x67e8f9, 0.9);
    g.fillCircle(27, 14, 2);
    // rec light
    g.fillStyle(0xff4fa3, 1);
    g.fillCircle(11, 11, 1.8);
  });

  // Streaming monitor showing sound bars (56x36)
  mk(TEXTURE_KEYS.OBSTACLE_MONITOR, 56, 36, (g) => {
    g.fillStyle(0x140f22, 1);
    g.fillRoundedRect(14, 31, 28, 4, 1.5);
    g.fillRect(27, 25, 2, 8);
    g.fillStyle(0x120d1c, 1);
    g.fillRoundedRect(4, 2, 48, 25, 3);
    g.lineStyle(2, 0xff4fa3, 0.95);
    g.strokeRoundedRect(4, 2, 48, 25, 3);
    g.fillStyle(0x1d1240, 1);
    g.fillRect(7, 5, 42, 19);
    const bars = [
      [10, 4, 0x38bdf8],
      [14, 10, 0x38bdf8],
      [18, 6, 0xff4fa3],
      [22, 14, 0x38bdf8],
      [26, 9, 0xff4fa3],
      [30, 16, 0x38bdf8],
      [34, 7, 0xff4fa3],
      [38, 12, 0x38bdf8],
      [42, 5, 0xff4fa3]
    ];
    for (const [bx, bh, col] of bars) {
      g.fillStyle(col, 0.95);
      g.fillRect(bx, 23 - bh, 3, bh);
    }
    g.lineStyle(1, 0xffffff, 0.08);
    for (let sy = 8; sy < 24; sy += 4) {
      g.lineBetween(7, sy, 49, sy);
    }
    g.fillStyle(0xfde68a, 1);
    g.fillCircle(8, 29, 1.2);
    g.fillCircle(48, 29, 1.2);
  });

  // ===== Chapter 5: Night Street =====
  // Wide brick building facade (96x72)
  mk(TEXTURE_KEYS.OBSTACLE_BUILDING_A, 96, 72, (g) => {
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(2, 14, 92, 58);
    g.fillStyle(0x28223c, 1);
    g.fillRect(4, 16, 88, 54);
    // brick lines
    g.lineStyle(1, 0x1a1630, 0.85);
    for (let by = 24; by < 70; by += 8) {
      g.lineBetween(4, by, 92, by);
    }
    for (let by = 16; by < 70; by += 16) {
      for (let bx = 16; bx < 92; bx += 24) {
        g.lineBetween(bx, by, bx, by + 8);
      }
    }
    g.fillStyle(0x332c4e, 0.9);
    g.fillRect(4, 16, 88, 4);
    // roof
    g.fillStyle(0x0d0a14, 1);
    g.fillPoints(
      [
        { x: 0, y: 18 },
        { x: 12, y: 3 },
        { x: 84, y: 3 },
        { x: 96, y: 18 }
      ],
      true
    );
    g.fillStyle(0x1c1830, 1);
    g.fillPoints(
      [
        { x: 4, y: 16 },
        { x: 14, y: 5 },
        { x: 82, y: 5 },
        { x: 92, y: 16 }
      ],
      true
    );
    g.fillStyle(0x3a345c, 0.8);
    g.fillRect(16, 6, 64, 2);
    // upper windows
    const upper = [
      { x: 14, lit: true },
      { x: 39, lit: false },
      { x: 64, lit: true }
    ];
    for (const w of upper) {
      g.fillStyle(0x0d0a14, 1);
      g.fillRect(w.x, 26, 20, 16);
      g.fillStyle(w.lit ? 0xfbbf24 : 0x1c2a44, w.lit ? 0.92 : 1);
      g.fillRect(w.x + 2, 28, 16, 12);
      g.fillStyle(0x0d0a14, 1);
      g.fillRect(w.x + 9, 28, 2, 12);
      g.fillRect(w.x + 2, 33, 16, 2);
      if (w.lit) {
        g.fillStyle(0xfff3c4, 0.85);
        g.fillRect(w.x + 4, 30, 4, 4);
      }
    }
    // lower window + door + awning
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(14, 50, 18, 14);
    g.fillStyle(0xfbbf24, 0.85);
    g.fillRect(16, 52, 14, 10);
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(22, 52, 2, 10);
    // door
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(39, 46, 20, 24);
    g.fillStyle(0x3a1f2e, 1);
    g.fillRect(41, 48, 16, 22);
    g.fillStyle(0xfbbf24, 0.9);
    g.fillRect(43, 50, 12, 7);
    g.fillStyle(0xfde68a, 1);
    g.fillCircle(54, 62, 1.1);
    // crimson awning
    g.fillStyle(0xb02a4a, 1);
    g.fillRect(36, 43, 26, 4);
    g.fillStyle(0xf0c36a, 0.9);
    g.fillRect(36, 46, 26, 1);
    // right lower window
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(66, 50, 18, 14);
    g.fillStyle(0x1c2a44, 1);
    g.fillRect(68, 52, 14, 10);
    g.fillStyle(0x38bdf8, 0.35);
    g.fillRect(69, 53, 5, 4);
  });

  // Narrow tall building (64x96)
  mk(TEXTURE_KEYS.OBSTACLE_BUILDING_B, 64, 96, (g) => {
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(2, 16, 60, 78);
    g.fillStyle(0x2c2748, 1);
    g.fillRect(4, 18, 56, 74);
    g.lineStyle(1, 0x1c1834, 0.85);
    for (let by = 26; by < 92; by += 8) {
      g.lineBetween(4, by, 60, by);
    }
    for (let by = 18; by < 92; by += 16) {
      for (let bx = 16; bx < 60; bx += 24) {
        g.lineBetween(bx, by, bx, by + 8);
      }
    }
    // roof
    g.fillStyle(0x0d0a14, 1);
    g.fillPoints(
      [
        { x: 0, y: 20 },
        { x: 11, y: 4 },
        { x: 53, y: 4 },
        { x: 64, y: 20 }
      ],
      true
    );
    g.fillStyle(0x1a162e, 1);
    g.fillPoints(
      [
        { x: 4, y: 18 },
        { x: 13, y: 6 },
        { x: 51, y: 6 },
        { x: 60, y: 18 }
      ],
      true
    );
    g.fillStyle(0x3a345c, 0.8);
    g.fillRect(16, 7, 32, 2);
    // windows (2 cols x 3 rows)
    const rows = [26, 46, 66];
    let idx = 0;
    for (const wy of rows) {
      for (const wx of [12, 38]) {
        const lit = (idx + wy) % 3 !== 0;
        g.fillStyle(0x0d0a14, 1);
        g.fillRect(wx, wy, 14, 14);
        g.fillStyle(lit ? 0xfbbf24 : 0x1c2a44, lit ? 0.9 : 1);
        g.fillRect(wx + 2, wy + 2, 10, 10);
        g.fillStyle(0x0d0a14, 1);
        g.fillRect(wx + 6.5, wy + 2, 1.5, 10);
        g.fillRect(wx + 2, wy + 6.5, 10, 1.5);
        idx++;
      }
    }
    // door
    g.fillStyle(0x0d0a14, 1);
    g.fillRect(22, 82, 20, 10);
    g.fillStyle(0x3a1f2e, 1);
    g.fillRect(24, 84, 16, 8);
    // vertical neon sign
    g.fillStyle(0x120d1c, 1);
    g.fillRoundedRect(54, 40, 8, 26, 2);
    g.lineStyle(1.5, 0xff4fa3, 0.95);
    g.strokeRoundedRect(54, 40, 8, 26, 2);
    g.fillStyle(0xff4fa3, 0.9);
    for (let sy = 44; sy <= 62; sy += 6) {
      g.fillRect(57, sy, 2, 3);
    }
  });

  // Slender street lamp (20x60) — not a block!
  mk(TEXTURE_KEYS.OBSTACLE_LAMP, 20, 60, (g) => {
    g.fillStyle(0x0e1220, 1);
    g.fillRoundedRect(3, 54, 14, 5, 2);
    g.fillRect(8.5, 18, 3, 38);
    g.fillStyle(0x252f4a, 1);
    g.fillRect(9.5, 18, 2, 37);
    g.fillStyle(0x4a5a85, 0.9);
    g.fillRect(9.5, 19, 0.8, 35);
    g.fillStyle(0xd4a857, 1);
    g.fillRect(8, 32, 4, 1.5);
    g.fillRect(8, 46, 4, 1.5);
    // lantern head
    g.fillStyle(0x1c2438, 1);
    g.fillRoundedRect(3, 4, 15, 15, 4);
    g.lineStyle(1.5, 0x6b7ba8, 0.9);
    g.strokeRoundedRect(3, 4, 15, 15, 4);
    g.fillStyle(0xfbbf24, 1);
    g.fillRoundedRect(5, 6, 11, 11, 3);
    g.fillStyle(0xfff6d4, 1);
    g.fillEllipse(10.5, 11.5, 7, 7);
    g.fillStyle(0x252f4a, 1);
    g.fillRect(2, 2, 17, 3);
    g.fillRect(9.5, 0, 2, 3);
  });

  // Parked taxi cab (56x30)
  mk(TEXTURE_KEYS.OBSTACLE_TAXI, 56, 30, (g) => {
    g.fillStyle(0x0e0b14, 1);
    g.fillRoundedRect(2, 10, 52, 16, 5);
    g.fillRoundedRect(13, 3, 30, 14, 6);
    g.fillStyle(0xfbbf24, 1);
    g.fillRoundedRect(3, 11, 50, 13, 4);
    g.fillRoundedRect(14, 4, 28, 11, 5);
    // windows
    g.fillStyle(0x16232f, 1);
    g.fillRoundedRect(16, 6, 11, 8, 2);
    g.fillRoundedRect(29, 6, 11, 8, 2);
    g.fillStyle(0x38bdf8, 0.35);
    g.fillRect(17, 7, 4, 3);
    g.fillRect(30, 7, 4, 3);
    // checker stripe
    g.fillStyle(0x141020, 1);
    for (let cx = 6; cx < 50; cx += 8) {
      g.fillRect(cx, 18, 4, 3);
    }
    // roof sign
    g.fillStyle(0xfff3c4, 1);
    g.fillRoundedRect(22, 1, 10, 4, 1.5);
    g.fillStyle(0x141020, 1);
    g.fillRect(25, 2, 4, 1.2);
    // lights
    g.fillStyle(0xfff6d4, 1);
    g.fillRect(50, 14, 3, 3);
    g.fillStyle(0xf43f5e, 1);
    g.fillRect(3, 14, 2, 3);
    // wheels
    g.fillStyle(0x0e0b14, 1);
    g.fillCircle(15, 26, 5.5);
    g.fillCircle(41, 26, 5.5);
    g.fillStyle(0x8a93ad, 1);
    g.fillCircle(15, 26, 2.4);
    g.fillCircle(41, 26, 2.4);
  });

  // Glowing vending machine (28x44)
  mk(TEXTURE_KEYS.OBSTACLE_VENDING, 28, 44, (g) => {
    g.fillStyle(0x0d0a14, 1);
    g.fillRoundedRect(2, 2, 24, 40, 3);
    g.fillStyle(0x22203a, 1);
    g.fillRoundedRect(4, 4, 20, 36, 2);
    g.lineStyle(1.5, 0x3a4560, 1);
    g.strokeRoundedRect(2, 2, 24, 40, 3);
    // lit glass display
    g.fillStyle(0x0f2e46, 1);
    g.fillRoundedRect(6, 7, 16, 19, 2);
    g.lineStyle(1.5, 0x38bdf8, 0.8);
    g.strokeRoundedRect(6, 7, 16, 19, 2);
    const cols = [0xf472b6, 0xfde047, 0x67e8f9];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        g.fillStyle(cols[(r + c) % 3], 1);
        g.fillRect(8 + c * 5, 10 + r * 5, 3, 3.5);
      }
    }
    g.lineStyle(1, 0xffffff, 0.25);
    g.lineBetween(8, 8, 16, 26);
    // side crimson stripe
    g.fillStyle(0xb02a4a, 1);
    g.fillRect(22, 7, 2, 19);
    // coin slot
    g.fillStyle(0xf0c36a, 1);
    g.fillRect(8, 29, 5, 2);
    g.fillRect(17, 29, 4, 2);
    // dispenser
    g.fillStyle(0x07050c, 1);
    g.fillRoundedRect(7, 33, 14, 5, 1.5);
    g.fillStyle(0xf0c36a, 0.7);
    g.fillRect(8, 33, 12, 1);
  });

  // ===== Chapter 6: Crimson Finale =====
  // Hooded gothic rose statue (32x58)
  mk(TEXTURE_KEYS.OBSTACLE_STATUE, 32, 58, (g) => {
    g.fillStyle(0x120810, 1);
    g.fillRect(3, 50, 26, 7);
    g.fillRect(6, 45, 20, 5);
    g.fillStyle(0xd4a857, 0.9);
    g.fillRect(3, 50, 26, 1.5);
    g.fillRect(6, 45, 20, 1.5);
    // robed body
    g.fillStyle(0x120810, 1);
    g.fillPoints(
      [
        { x: 16, y: 2 },
        { x: 24, y: 12 },
        { x: 23, y: 22 },
        { x: 26, y: 45 },
        { x: 6, y: 45 },
        { x: 9, y: 22 },
        { x: 8, y: 12 }
      ],
      true
    );
    g.fillStyle(0x2c1626, 1);
    g.fillPoints(
      [
        { x: 16, y: 5 },
        { x: 22, y: 13 },
        { x: 21, y: 22 },
        { x: 23, y: 43 },
        { x: 9, y: 43 },
        { x: 11, y: 22 },
        { x: 10, y: 13 }
      ],
      true
    );
    g.fillStyle(0x4a2438, 1);
    g.fillRect(12, 20, 3, 22);
    // dark hood face
    g.fillStyle(0x0d060c, 1);
    g.fillEllipse(16, 14, 10, 12);
    g.fillStyle(0xe11d48, 1);
    g.fillCircle(14, 14, 1.3);
    g.fillCircle(18, 14, 1.3);
    // gold collar
    g.fillStyle(0xd4a857, 1);
    g.fillRect(10, 21, 12, 2);
    g.fillRect(8, 40, 16, 2);
    // chest rose gem
    g.fillStyle(0xe11d48, 1);
    g.fillPoints(
      [
        { x: 16, y: 26 },
        { x: 21, y: 32 },
        { x: 16, y: 38 },
        { x: 11, y: 32 }
      ],
      true
    );
    g.fillStyle(0xfb7185, 0.9);
    g.fillCircle(15, 30.5, 1.5);
  });

  // Thorny rose bramble column (28x48)
  mk(TEXTURE_KEYS.OBSTACLE_THORN, 28, 48, (g) => {
    g.fillStyle(0x120810, 1);
    g.fillEllipse(14, 45, 20, 6);
    // twisted vine
    g.fillStyle(0x1d0d16, 1);
    for (const [vx, vy, vr] of [
      [14, 41, 5],
      [11, 35, 4.6],
      [14, 29, 4.2],
      [18, 23, 4],
      [13, 17, 3.8],
      [15, 11, 3.5]
    ]) {
      g.fillCircle(vx, vy, vr);
    }
    g.fillStyle(0x3a1c2c, 0.8);
    for (const [vx, vy, vr] of [
      [12, 40, 1.8],
      [10, 34, 1.6],
      [4, 28, 1.6],
      [17, 22, 1.5],
      [13, 16, 1.4]
    ]) {
      g.fillCircle(vx, vy, vr);
    }
    // golden thorns
    g.fillStyle(0xc9a45c, 1);
    g.fillTriangle(9, 38, 1, 33, 9, 34);
    g.fillTriangle(18, 33, 27, 29, 19, 29);
    g.fillTriangle(8, 27, 0, 21, 8, 23);
    g.fillTriangle(19, 20, 27, 14, 19, 16);
    g.fillTriangle(10, 14, 3, 8, 10, 10);
    // roses
    g.fillStyle(0xb91c46, 1);
    g.fillCircle(16, 8, 6.5);
    g.fillStyle(0xe11d48, 1);
    g.fillCircle(16, 8, 4.8);
    g.fillStyle(0xfb7185, 1);
    g.fillCircle(15, 7, 3);
    g.fillStyle(0xfda4af, 1);
    g.fillCircle(14.5, 6.5, 1.4);
    g.fillStyle(0xf43f5e, 1);
    g.fillCircle(9, 26, 3.4);
    g.fillStyle(0xfda4af, 0.9);
    g.fillCircle(8.3, 25.3, 1.2);
  });

  // Ornate gothic sarcophagus (64x36)
  mk(TEXTURE_KEYS.OBSTACLE_SARCOPHAGUS, 64, 36, (g) => {
    g.fillStyle(0x120810, 1);
    g.fillRect(8, 30, 7, 5);
    g.fillRect(49, 30, 7, 5);
    g.fillRoundedRect(2, 8, 60, 23, 4);
    g.fillStyle(0x1c0e18, 1);
    g.fillRoundedRect(3, 9, 58, 21, 3);
    g.fillStyle(0x2c1626, 1);
    g.fillRoundedRect(7, 12, 50, 14, 2);
    g.fillStyle(0x4a2438, 0.9);
    g.fillRect(8, 10, 48, 2);
    g.lineStyle(2, 0xc9a45c, 0.95);
    g.strokeRoundedRect(2, 8, 60, 23, 4);
    g.fillStyle(0xd4a857, 1);
    g.fillRect(14, 9, 2, 21);
    g.fillRect(32, 9, 2, 21);
    g.fillRect(49, 9, 2, 21);
    g.fillStyle(0xe11d48, 1);
    g.fillPoints(
      [
        { x: 24, y: 14 },
        { x: 28, y: 19 },
        { x: 24, y: 24 },
        { x: 20, y: 19 }
      ],
      true
    );
    g.fillPoints(
      [
        { x: 41, y: 14 },
        { x: 45, y: 19 },
        { x: 41, y: 24 },
        { x: 37, y: 19 }
      ],
      true
    );
    g.fillStyle(0xfb7185, 0.9);
    g.fillCircle(23.2, 17.5, 1.2);
    g.fillCircle(40.2, 17.5, 1.2);
    g.lineStyle(1, 0xd4a857, 0.55);
    g.lineBetween(20, 19, 44, 19);
  });
}

export function createProceduralTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURE_KEYS.PLAYER_BULLET)) {
    return;
  }

  createInstrumentTextures(scene);

  // Pixel sparkle particle (9x9)
  const starGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  starGfx.fillStyle(0xffffff, 1);
  starGfx.fillRect(4, 0, 1, 9);
  starGfx.fillRect(0, 4, 9, 1);
  starGfx.fillRect(3, 3, 3, 3);
  starGfx.fillRect(2, 2, 1, 1);
  starGfx.fillRect(6, 2, 1, 1);
  starGfx.fillRect(2, 6, 1, 1);
  starGfx.fillRect(6, 6, 1, 1);
  starGfx.generateTexture(TEXTURE_KEYS.PARTICLE, 9, 9);
  starGfx.destroy();

  // Enemy Bullet (default fallback): crimson orb with a gold rim (10x10)
  const eBulletGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  eBulletGfx.fillStyle(0xf43f5e, 1);
  eBulletGfx.fillCircle(5, 5, 5);
  eBulletGfx.lineStyle(1, 0xffd59a, 0.95);
  eBulletGfx.strokeCircle(5, 5, 4.5);
  eBulletGfx.fillStyle(0xffe4c4, 1);
  eBulletGfx.fillCircle(5, 5, 2);
  eBulletGfx.generateTexture(TEXTURE_KEYS.ENEMY_BULLET, 10, 10);
  eBulletGfx.destroy();


  // Uika's bullet: crimson & gold guitar, pixel art (28x14)
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const r = (x: number, y: number, w: number, h: number, c: number) => {
      g.fillStyle(c, 1);
      g.fillRect(x, y, w, h);
    };
    // dark figure-8 silhouette
    r(4, 1, 7, 1, 0x2a0a14);
    r(2, 2, 11, 1, 0x2a0a14);
    r(1, 3, 13, 2, 0x2a0a14);
    r(2, 5, 11, 1, 0x2a0a14);
    r(1, 6, 13, 4, 0x2a0a14);
    r(2, 10, 11, 1, 0x2a0a14);
    r(4, 11, 7, 1, 0x2a0a14);
    // crimson body
    r(5, 2, 5, 1, 0xe11d48);
    r(3, 3, 9, 2, 0xe11d48);
    r(3, 5, 9, 1, 0xe11d48);
    r(2, 6, 11, 4, 0xe11d48);
    r(3, 10, 9, 1, 0xe11d48);
    r(5, 11, 5, 1, 0xe11d48);
    r(4, 3, 4, 1, 0xfb7185);
    r(3, 6, 3, 2, 0xfb7185);
    // sound hole with gold ring
    r(8, 5, 6, 5, 0xf0c36a);
    r(9, 6, 4, 3, 0x2a0a14);
    r(3, 6, 1, 3, 0x2a0a14);
    // gold neck + headstock
    r(16, 4, 11, 6, 0x2a0a14);
    r(17, 5, 9, 4, 0xf0c36a);
    r(25, 3, 3, 8, 0x2a0a14);
    r(26, 4, 1, 6, 0xb08a4a);
    r(27, 5, 1, 1, 0xfdf3dc);
    r(27, 9, 1, 1, 0xfdf3dc);
    // strings
    r(8, 6, 20, 1, 0xfdf3dc);
    g.generateTexture(TEXTURE_KEYS.ENEMY_BULLET_GUITAR, 28, 14);
    g.destroy();
  }

  // Nyamu's bullet: crimson snare drum with crossed sticks, pixel art (20x20)
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const r = (x: number, y: number, w: number, h: number, c: number) => {
      g.fillStyle(c, 1);
      g.fillRect(x, y, w, h);
    };
    // dark shell outline
    r(3, 3, 14, 1, 0x2a0a14);
    r(2, 4, 16, 10, 0x2a0a14);
    r(3, 14, 14, 1, 0x2a0a14);
    // crimson shell + shadow + highlight
    r(3, 5, 14, 8, 0xe11d48);
    r(3, 11, 14, 2, 0xb01c40);
    r(4, 7, 1, 4, 0xfb7185);
    // gold rims
    r(3, 5, 14, 1, 0xf0c36a);
    r(3, 12, 14, 1, 0xf0c36a);
    // drum head
    r(5, 3, 10, 1, 0xfdf3dc);
    r(4, 4, 12, 1, 0xfdf3dc);
    r(3, 5, 14, 1, 0xf0c36a);
    // studs
    for (const [sx, sy] of [
      [4, 8],
      [15, 8],
      [4, 10],
      [15, 10]
    ]) {
      r(sx, sy, 1, 1, 0xf0c36a);
    }
    // crossed drumsticks
    for (let i = 0; i < 12; i++) {
      r(2 + i, 1 + i, 2, 1, 0xf5d7a1);
      r(17 - i, 1 + i, 2, 1, 0xf5d7a1);
    }
    r(1, 0, 2, 2, 0xffffff);
    r(17, 0, 2, 2, 0xffffff);
    g.generateTexture(TEXTURE_KEYS.ENEMY_BULLET_DRUM, 20, 20);
    g.destroy();
  }

  // Mutsumi's weapon: mint-green 7-string rhythm guitar slash, pixel art (28x14)
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const r = (x: number, y: number, w: number, h: number, c: number) => {
      g.fillStyle(c, 1);
      g.fillRect(x, y, w, h);
    };
    r(4, 1, 7, 1, 0x102a1c);
    r(2, 2, 11, 1, 0x102a1c);
    r(1, 3, 13, 2, 0x102a1c);
    r(2, 5, 11, 1, 0x102a1c);
    r(1, 6, 13, 4, 0x102a1c);
    r(2, 10, 11, 1, 0x102a1c);
    r(4, 11, 7, 1, 0x102a1c);
    // mint body
    r(5, 2, 5, 1, 0x34d399);
    r(3, 3, 9, 2, 0x34d399);
    r(3, 5, 9, 1, 0x34d399);
    r(2, 6, 11, 4, 0x34d399);
    r(3, 10, 9, 1, 0x34d399);
    r(5, 11, 5, 1, 0x34d399);
    r(4, 3, 4, 1, 0xa7f3d0);
    r(3, 6, 3, 2, 0xa7f3d0);
    // sound hole
    r(8, 5, 6, 5, 0xd9a84e);
    r(9, 6, 4, 3, 0x102a1c);
    r(3, 6, 1, 3, 0x102a1c);
    // dark green neck + 7 fret/string dots
    r(16, 4, 11, 6, 0x102a1c);
    r(17, 5, 9, 4, 0x2c8a66);
    for (const fx of [18, 20, 22, 24]) {
      r(fx, 6, 1, 1, 0xd9a84e);
    }
    r(25, 3, 3, 8, 0x102a1c);
    r(26, 4, 1, 6, 0x1f5f45);
    r(27, 5, 1, 1, 0xfdf3dc);
    r(27, 9, 1, 1, 0xfdf3dc);
    // strings
    r(8, 6, 20, 1, 0xfdf3dc);
    g.generateTexture(TEXTURE_KEYS.ENEMY_BULLET_GUITAR7, 28, 14);
    g.destroy();
  }

  // Umiri's weapon: indigo 5-string bass shockwave, pixel art (32x14)
  {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const r = (x: number, y: number, w: number, h: number, c: number) => {
      g.fillStyle(c, 1);
      g.fillRect(x, y, w, h);
    };
    r(5, 1, 8, 1, 0x14122e);
    r(3, 2, 12, 1, 0x14122e);
    r(2, 3, 14, 2, 0x14122e);
    r(3, 5, 12, 1, 0x14122e);
    r(2, 6, 14, 4, 0x14122e);
    r(3, 10, 12, 1, 0x14122e);
    r(5, 11, 8, 1, 0x14122e);
    // indigo body
    r(6, 2, 6, 1, 0x6366f1);
    r(4, 3, 10, 2, 0x6366f1);
    r(4, 5, 10, 1, 0x6366f1);
    r(3, 6, 12, 4, 0x6366f1);
    r(4, 10, 10, 1, 0x6366f1);
    r(6, 11, 6, 1, 0x6366f1);
    r(5, 3, 4, 1, 0xa5b4fc);
    r(4, 6, 3, 2, 0xa5b4fc);
    // sound hole
    r(9, 5, 6, 5, 0xc7d2fe);
    r(10, 6, 4, 3, 0x0b0a1e);
    r(4, 6, 1, 3, 0x0b0a1e);
    // long neck (5-string bass)
    r(16, 4, 15, 6, 0x14122e);
    r(17, 5, 13, 4, 0x312e81);
    for (const fx of [19, 22, 25, 28]) {
      r(fx, 6, 1, 2, 0x818cf8);
    }
    r(29, 3, 3, 8, 0x14122e);
    r(30, 4, 1, 6, 0x4338ca);
    r(31, 5, 1, 1, 0xe0e7ff);
    r(31, 9, 1, 1, 0xe0e7ff);
    // thick strings
    r(9, 6, 23, 1, 0xe0e7ff);
    r(9, 8, 20, 1, 0xc7d2fe);
    g.generateTexture(TEXTURE_KEYS.ENEMY_BULLET_BASS, 32, 14);
    g.destroy();
  }

  // Themed dungeon floors, walls, obstacles and glow decor
  createFloorTextures(scene);
  createExtraThemeTextures(scene);
  createBossSceneTextures(scene);
  createWallTextures(scene);
  createObstacleTextures(scene);
  createDecorGlowTexture(scene);

  // Exit Door: gilded rose mirror portal (48x24)
  const doorGfx = scene.make.graphics({ x: 0, y: 0 }, false);
  doorGfx.fillStyle(0xf0c36a, 1);
  doorGfx.fillRoundedRect(0, 0, 48, 24, 8);
  doorGfx.fillStyle(0x7a1f3d, 1);
  doorGfx.fillRoundedRect(2, 2, 44, 20, 7);
  doorGfx.fillStyle(0xc0446e, 0.9);
  doorGfx.fillEllipse(24, 12, 34, 15);
  doorGfx.fillStyle(0xf2a6c2, 0.88);
  doorGfx.fillEllipse(24, 12, 22, 11);
  doorGfx.fillStyle(0xfff3d6, 0.95);
  doorGfx.fillEllipse(24, 12, 10, 6);
  doorGfx.fillStyle(0xffffff, 1);
  doorGfx.fillCircle(17, 7, 1.5);
  doorGfx.fillCircle(32, 16, 1.5);
  doorGfx.fillCircle(37, 7, 1);
  doorGfx.generateTexture(TEXTURE_KEYS.EXIT_DOOR, 48, 24);
  doorGfx.destroy();
}
