import Phaser from 'phaser';
import { createProceduralTextures } from '../systems/TextureFactory';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    createProceduralTextures(this);
    this.scene.start('MenuScene');
  }
}
