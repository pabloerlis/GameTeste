import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { LabScene } from './scenes/LabScene';
import { GAME_CONFIG } from './config/game';
import './style.css';

const { width, height, backgroundColor, pixelArt } = GAME_CONFIG.viewport;
document.getElementById('game')!.style.setProperty('--game-aspect', String(width / height));
new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width, height, backgroundColor, pixelArt, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [BootScene, LabScene] });
