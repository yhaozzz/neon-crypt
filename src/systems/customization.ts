import Phaser from 'phaser';
import { TEXTURE_KEYS } from './textureFactory';

export type DecorationSlot = 'outfit' | 'jewelry' | 'headwear' | 'shoes';

export const DECORATION_SLOTS: DecorationSlot[] = ['outfit', 'jewelry', 'headwear', 'shoes'];

export const SLOT_LABELS: Record<DecorationSlot, string> = {
  outfit: '衣服',
  jewelry: '首饰',
  headwear: '头饰',
  shoes: '鞋子'
};

export interface DecorationItem {
  id: string;
  name: string;
  slot: DecorationSlot;
  description: string;
  /** Overlay canvas key; null means the original look. */
  overlayKey: string | null;
  accent: number;
}

export interface PlayerLoadout {
  outfit: string;
  jewelry: string;
  headwear: string;
  shoes: string;
}

export const DEFAULT_LOADOUT: PlayerLoadout = {
  outfit: 'outfit_none',
  jewelry: 'jewelry_none',
  headwear: 'headwear_none',
  shoes: 'shoes_none'
};

export const DECORATION_ITEMS: DecorationItem[] = [
  // ===== Outfits (衣服) =====
  { id: 'outfit_none', name: '原版演出服', slot: 'outfit', description: 'Ave Mujica 的初始舞台服', overlayKey: null, accent: 0x8a2c4e },
  { id: 'outfit_crimson', name: '酒红礼服', slot: 'outfit', description: '镶金边的猩红舞会礼服', overlayKey: 'deco_outfit_crimson', accent: 0xe11d48 },
  { id: 'outfit_moonwhite', name: '月白连衣裙', slot: 'outfit', description: '月光般柔和的纯白裙装', overlayKey: 'deco_outfit_moonwhite', accent: 0xe2e8f0 },
  { id: 'outfit_blackgold', name: '黑金哥特裙', slot: 'outfit', description: '暗黑蕾丝与鎏金腰封', overlayKey: 'deco_outfit_blackgold', accent: 0xf0c36a },
  { id: 'outfit_starlight', name: '星蓝礼裙', slot: 'outfit', description: '点缀星屑的深蓝礼裙', overlayKey: 'deco_outfit_starlight', accent: 0x60a5fa },
  { id: 'outfit_rose', name: '蔷薇粉礼裙', slot: 'outfit', description: '系着白色蝴蝶结的粉裙', overlayKey: 'deco_outfit_rose', accent: 0xf472b6 },
  // ===== Jewelry (首饰) =====
  { id: 'jewelry_none', name: '无首饰', slot: 'jewelry', description: '保持原本的装束', overlayKey: null, accent: 0x8a2c4e },
  { id: 'jewelry_ruby', name: '红宝石项链', slot: 'jewelry', description: '金链中央镶着深红宝石', overlayKey: 'deco_jewelry_ruby', accent: 0xe11d48 },
  { id: 'jewelry_pearl', name: '珍珠项链', slot: 'jewelry', description: '温润的双层珍珠链', overlayKey: 'deco_jewelry_pearl', accent: 0xf5e6c8 },
  { id: 'jewelry_note', name: '音符吊坠', slot: 'jewelry', description: '金色的八分音符吊坠', overlayKey: 'deco_jewelry_note', accent: 0xf0c36a },
  { id: 'jewelry_moonstar', name: '星月坠饰', slot: 'jewelry', description: '月亮与星星相伴的银坠', overlayKey: 'deco_jewelry_moonstar', accent: 0xa5b4fc },
  { id: 'jewelry_bell', name: '金铃颈饰', slot: 'jewelry', description: '会发出清脆声响的小金铃', overlayKey: 'deco_jewelry_bell', accent: 0xfde68a },
  // ===== Headwear (头饰) =====
  { id: 'headwear_none', name: '无头饰', slot: 'headwear', description: '保持原本的发型', overlayKey: null, accent: 0x8a2c4e },
  { id: 'headwear_minihat', name: '迷你礼帽', slot: 'headwear', description: '酒红金带的小礼帽', overlayKey: 'deco_headwear_minihat', accent: 0xe11d48 },
  { id: 'headwear_rose', name: '玫瑰发夹', slot: 'headwear', description: '别在侧发的红玫瑰', overlayKey: 'deco_headwear_rose', accent: 0xf43f5e },
  { id: 'headwear_crown', name: '金色王冠', slot: 'headwear', description: '属于大小姐的黄金王冠', overlayKey: 'deco_headwear_crown', accent: 0xfde68a },
  { id: 'headwear_ribbon', name: '黑金蝴蝶结', slot: 'headwear', description: '漆黑缎带配金色镶边', overlayKey: 'deco_headwear_ribbon', accent: 0xf0c36a },
  { id: 'headwear_flowercrown', name: '花环头饰', slot: 'headwear', description: '点缀绿叶的彩色花环', overlayKey: 'deco_headwear_flowercrown', accent: 0x86efac },
  // ===== Shoes (鞋子) =====
  { id: 'shoes_none', name: '原版短靴', slot: 'shoes', description: '原本的深色短靴', overlayKey: null, accent: 0x8a2c4e },
  { id: 'shoes_red', name: '红底舞鞋', slot: 'shoes', description: '红鞋面配金色鞋尖', overlayKey: 'deco_shoes_red', accent: 0xe11d48 },
  { id: 'shoes_gold', name: '金色舞鞋', slot: 'shoes', description: '闪耀的金色礼鞋', overlayKey: 'deco_shoes_gold', accent: 0xfde68a },
  { id: 'shoes_boots', name: '黑色长靴', slot: 'shoes', description: '过踝的黑色系带长靴', overlayKey: 'deco_shoes_boots', accent: 0x4a4356 },
  { id: 'shoes_white', name: '白色短靴', slot: 'shoes', description: '粉色鞋尖的纯白短靴', overlayKey: 'deco_shoes_white', accent: 0xfdf3dc },
  { id: 'shoes_black', name: '黑金短靴', slot: 'shoes', description: '黑面金边的利落短靴', overlayKey: 'deco_shoes_black', accent: 0xf0c36a }
];

export function getDecorationItem(id: string): DecorationItem | undefined {
  return DECORATION_ITEMS.find((i) => i.id === id);
}

export function normalizeLoadout(input?: Partial<PlayerLoadout> | null): PlayerLoadout {
  const result: PlayerLoadout = { ...DEFAULT_LOADOUT };
  if (!input) return result;
  for (const slot of DECORATION_SLOTS) {
    const id = input[slot];
    const item = id ? getDecorationItem(id) : undefined;
    result[slot] = item && item.slot === slot ? item.id : DEFAULT_LOADOUT[slot];
  }
  return result;
}

export function getCurrentLoadoutKey(cleared: boolean, maskedPeriod: boolean): string {
  if (maskedPeriod) return TEXTURE_KEYS.PLAYER_CUSTOM_MASKED;
  return cleared ? TEXTURE_KEYS.PLAYER_CUSTOM : TEXTURE_KEYS.PLAYER;
}

const CHAR_W = 34;
const CHAR_H = 30;

function composeInto(
  scene: Phaser.Scene,
  key: string,
  baseKey: string,
  loadout: PlayerLoadout
): void {
  let tex: Phaser.Textures.CanvasTexture;
  if (scene.textures.exists(key)) {
    tex = scene.textures.get(key) as Phaser.Textures.CanvasTexture;
  } else {
    const created = scene.textures.createCanvas(key, CHAR_W, CHAR_H);
    if (!created) return;
    tex = created;
  }
  const ctx = tex.getContext();
  if (!ctx) return;
  ctx.clearRect(0, 0, CHAR_W, CHAR_H);
  ctx.imageSmoothingEnabled = false;

  const drawKey = (k: string) => {
    if (!scene.textures.exists(k)) return;
    const source = scene.textures.get(k).getSourceImage() as
      | HTMLImageElement
      | HTMLCanvasElement
      | ImageBitmap;
    ctx.drawImage(source as CanvasImageSource, 0, 0, CHAR_W, CHAR_H);
  };

  drawKey(baseKey);
  for (const slot of DECORATION_SLOTS) {
    const item = getDecorationItem(loadout[slot]);
    if (item?.overlayKey) drawKey(item.overlayKey);
  }
  tex.refresh();
}

/** Composes an arbitrary key from a base Sakiko texture plus the given loadout. */
export function composeCharacterTexture(
  scene: Phaser.Scene,
  key: string,
  baseKey: string,
  loadout: PlayerLoadout
): void {
  composeInto(scene, key, baseKey, normalizeLoadout(loadout));
}

/** Rebuilds the two composed Sakiko textures (normal & masked) from the loadout. */
export function composePlayerTextures(scene: Phaser.Scene, loadout: PlayerLoadout): void {
  const normalized = normalizeLoadout(loadout);
  composeInto(scene, TEXTURE_KEYS.PLAYER_CUSTOM, TEXTURE_KEYS.PLAYER, normalized);
  composeInto(scene, TEXTURE_KEYS.PLAYER_CUSTOM_MASKED, TEXTURE_KEYS.PLAYER_MASKED, normalized);
}

/** Builds a trimmed, upscaled thumbnail texture from a decoration overlay asset. */
export function composeItemIconTexture(
  scene: Phaser.Scene,
  key: string,
  overlayKey: string | null
): void {
  const ICON_W = 48;
  const ICON_H = 38;
  let tex: Phaser.Textures.CanvasTexture;
  if (scene.textures.exists(key)) {
    tex = scene.textures.get(key) as Phaser.Textures.CanvasTexture;
  } else {
    const created = scene.textures.createCanvas(key, ICON_W, ICON_H);
    if (!created) return;
    tex = created;
  }
  const ctx = tex.getContext();
  if (!ctx) return;
  ctx.clearRect(0, 0, ICON_W, ICON_H);
  ctx.imageSmoothingEnabled = false;
  if (!overlayKey || !scene.textures.exists(overlayKey)) {
    tex.refresh();
    return;
  }
  const source = scene.textures.get(overlayKey).getSourceImage() as CanvasImageSource;
  const tmp = document.createElement('canvas');
  tmp.width = CHAR_W;
  tmp.height = CHAR_H;
  const tctx = tmp.getContext('2d');
  if (!tctx) return;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(source, 0, 0);
  const data = tctx.getImageData(0, 0, CHAR_W, CHAR_H).data;
  let minX = CHAR_W;
  let minY = CHAR_H;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < CHAR_H; y++) {
    for (let x = 0; x < CHAR_W; x++) {
      if (data[(y * CHAR_W + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) {
    tex.refresh();
    return;
  }
  const sw = maxX - minX + 1;
  const sh = maxY - minY + 1;
  const scale = Math.min((ICON_W - 4) / sw, (ICON_H - 4) / sh, 6);
  const dw = Math.max(1, Math.floor(sw * scale));
  const dh = Math.max(1, Math.floor(sh * scale));
  const dx = Math.floor((ICON_W - dw) / 2);
  const dy = Math.floor((ICON_H - dh) / 2);
  ctx.drawImage(tmp, minX, minY, sw, sh, dx, dy, dw, dh);
  tex.refresh();
}
