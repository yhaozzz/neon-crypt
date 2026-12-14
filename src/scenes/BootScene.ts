import Phaser from 'phaser';
import { CHARACTER_SPRITES, createProceduralTextures } from '../systems/TextureFactory';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    for (const sprite of CHARACTER_SPRITES) {
      this.load.image(sprite.key, sprite.url);
    }
  }

  public create(): void {
    createProceduralTextures(this);
    this.scene.start('MenuScene');
  }
}
