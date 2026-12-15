import Phaser from 'phaser';
import {
  CHARACTER_SPRITES,
  createProceduralTextures,
  DECORATION_TEXTURE_DEFS
} from '../systems/textureFactory';
import { loadSave } from '../systems/saveSystem';
import { composePlayerTextures } from '../systems/customization';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    for (const sprite of CHARACTER_SPRITES) {
      this.load.image(sprite.key, sprite.url);
    }
    for (const deco of DECORATION_TEXTURE_DEFS) {
      this.load.image(deco.key, deco.url);
    }
  }

  public create(): void {
    createProceduralTextures(this);
    composePlayerTextures(this, loadSave().loadout);
    this.scene.start('MenuScene');
  }
}
