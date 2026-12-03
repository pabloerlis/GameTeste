import type Phaser from 'phaser';
import { assetUrl, type SpriteAsset } from './catalog';

export function queueSprite(scene: Phaser.Scene, asset: SpriteAsset) {
  if (!scene.textures.exists(asset.key)) scene.load.spritesheet(asset.key, assetUrl(asset.file), {
    frameWidth: asset.frameWidth, frameHeight: asset.frameHeight
  });
}
export function installAnimation(scene: Phaser.Scene, asset: SpriteAsset): void {
  if (scene.anims.exists(asset.key)) return;
  if (!scene.textures.exists(asset.key)) throw new Error('Sprite not loaded: ' + asset.key);
  const texture = scene.textures.get(asset.key);
  for (let i=0; i<asset.frameCount; i++) {
    if (!texture.has(String(i))) throw new Error('Missing frame ' + i + ': ' + asset.key);
  }
  // Phaser adds per-frame duration to the base frame duration.
  const baseDuration = Math.min(...asset.durationsMs);
  scene.anims.create({
    key: asset.key,
    frames: asset.durationsMs.map((duration, frame) => ({ key: asset.key, frame, duration: duration - baseDuration })),
    frameRate: 1000 / baseDuration,
    repeat: asset.loop ? -1 : 0
  });
}
export function createActor(scene: Phaser.Scene, asset: SpriteAsset, x: number, y: number) {
  installAnimation(scene, asset);
  return scene.add.sprite(x,y,asset.key,0).setOrigin(asset.pivot[0] / asset.frameWidth, asset.pivot[1] / asset.frameHeight);
}
