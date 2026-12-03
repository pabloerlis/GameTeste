import Phaser from 'phaser';
import { project, tileCorners, type Point } from './isoGeometry';
import './vigia.css';

const WIDTH = 384, HEIGHT = 240;
const ORIGIN = { x: WIDTH / 2, y: 76 };
const FEET = project(2, 2, ORIGIN);
const SPRITE_SIZE = { width: 64, height: 88, footX: 32, footY: 83 };
const STONE = [0x344451, 0x3c4c59, 0x32404d, 0x41525f, 0x374855];
const SHADE = [0x1c2937, 0x223140, 0x182534, 0x263543, 0x1e2d3a];

const world = document.querySelector<HTMLDivElement>('#iso-world')!;
const status = document.querySelector<HTMLParagraphElement>('#study-status')!;
const contrast = document.querySelector<HTMLButtonElement>('#contrast')!;
const anchor = document.querySelector<HTMLButtonElement>('#anchor')!;
const zoom = document.querySelector<HTMLButtonElement>('#zoom')!;

class WatchkeeperStudy extends Phaser.Scene {
  private dark = false;
  private stone!: Phaser.GameObjects.Graphics;

  preload() {
    this.load.image('vigia', new URL('experiments/iso/vigia.png', document.baseURI).href);
  }

  create() {
    if (!this.textures.exists('vigia')) {
      status.textContent = 'Não foi possível carregar o sprite.';
      return;
    }
    this.stone = this.add.graphics();
    this.drawFloor();
    this.add.ellipse(FEET.x, FEET.y + 1, 35, 9, 0x080d16, 0.54);
    this.add.image(FEET.x, FEET.y, 'vigia').setOrigin(
      SPRITE_SIZE.footX / SPRITE_SIZE.width, SPRITE_SIZE.footY / SPRITE_SIZE.height
    );
    const marker = this.add.graphics().lineStyle(1, 0xffc677);
    marker.lineBetween(FEET.x - 7, FEET.y, FEET.x + 7, FEET.y);
    marker.lineBetween(FEET.x, FEET.y - 4, FEET.x, FEET.y + 4);
    marker.setVisible(false);

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      listeners.abort();
      for (const button of [contrast, anchor, zoom]) button.disabled = true;
    });
    const ready = () => {
      status.textContent = 'Sprite carregado · ' + (this.dark ? 'piso em sombra' : 'piso de ardósia');
    };
    contrast.addEventListener('click', () => {
      this.dark = !this.dark;
      contrast.setAttribute('aria-pressed', String(this.dark));
      this.drawFloor();
      ready();
    }, options);
    anchor.addEventListener('click', () => {
      marker.setVisible(!marker.visible);
      anchor.setAttribute('aria-pressed', String(marker.visible));
    }, options);
    zoom.addEventListener('click', () => {
      const enlarged = zoom.getAttribute('aria-pressed') !== 'true';
      const camera = this.cameras.main;
      camera.setZoom(enlarged ? 2 : 1);
      camera.centerOn(enlarged ? FEET.x : WIDTH / 2, enlarged ? FEET.y - 40 : HEIGHT / 2);
      zoom.setAttribute('aria-pressed', String(enlarged));
    }, options);
    for (const button of [contrast, anchor, zoom]) button.disabled = false;
    ready();
  }

  private drawFloor() {
    const g = this.stone;
    const colors = this.dark ? SHADE : STONE;
    const polygon = (color: number, vertices: readonly Point[]) => {
      g.fillStyle(color).fillPoints([...vertices], true);
    };
    g.clear();
    for (let depth = 0; depth <= 8; depth++) {
      for (let col = 0; col < 5; col++) {
        const row = depth - col;
        if (row < 0 || row >= 5) continue;
        const center = project(col, row, ORIGIN);
        const corners = tileCorners(center);
        const [, right, bottom, left] = corners;
        const down = (p: Point): Point => ({ x: p.x, y: p.y + 8 });
        if (col === 4) polygon(0x182330, [right, bottom, down(bottom), down(right)]);
        if (row === 4) polygon(0x202d3b, [bottom, left, down(left), down(bottom)]);
        polygon(colors[(col * 7 + row * 3 + col * row) % colors.length], corners);
        g.lineStyle(1, 0x111a26, this.dark ? 0.85 : 0.65).strokePoints([...corners], true);
        const scratch = (col * 37 + row * 19) % 16;
        g.fillStyle(this.dark ? 0x354454 : 0x596777, 0.55);
        g.fillRect(center.x - 12 + scratch, center.y - 4, 4, 1);
        g.fillRect(center.x - 2 - scratch / 2, center.y + 4, 2, 1);
      }
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, parent: world, width: WIDTH, height: HEIGHT,
  backgroundColor: '#121c2a', pixelArt: true, roundPixels: true, scene: WatchkeeperStudy
});
