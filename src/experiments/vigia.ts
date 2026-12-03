import Phaser from 'phaser';
import { project, tileCorners, type Point } from './isoGeometry';
import { isMotion, motionFrame, motionPose, motions, type Motion } from './vigiaMotion';
import { FRAME, WatchkeeperRig } from './vigiaRig';
import { buildVigiaAtlas } from './vigiaAtlas';
import './vigia.css';

const WIDTH = 384, HEIGHT = 240;
const ORIGIN = { x: WIDTH / 2, y: 76 };
const FEET = project(2, 2, ORIGIN);
const STONE = [0x344451, 0x3c4c59, 0x32404d, 0x41525f, 0x374855];
const SHADE = [0x1c2937, 0x223140, 0x182534, 0x263543, 0x1e2d3a];

const world = document.querySelector<HTMLDivElement>('#iso-world')!;
const status = document.querySelector<HTMLParagraphElement>('#study-status')!;
const contrast = document.querySelector<HTMLButtonElement>('#contrast')!;
const anchor = document.querySelector<HTMLButtonElement>('#anchor')!;
const zoom = document.querySelector<HTMLButtonElement>('#zoom')!;

const motionSelect = document.querySelector<HTMLSelectElement>('#motion')!;
const frameSlider = document.querySelector<HTMLInputElement>('#frame')!;
const restart = document.querySelector<HTMLButtonElement>('#replay')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;
const exportPng = document.querySelector<HTMLButtonElement>('#export-png')!;
const exportJson = document.querySelector<HTMLButtonElement>('#export-json')!;
const animationControls = [motionSelect, frameSlider, restart, pause, exportPng, exportJson];

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

class WatchkeeperStudy extends Phaser.Scene {
  private dark = false;
  private stone!: Phaser.GameObjects.Graphics;
  private rig?: WatchkeeperRig;
  private frameTexture?: Phaser.Textures.CanvasTexture;
  private motion: Motion = 'idle';
  private elapsed = 0;
  private index = -1;
  private paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    const source = this.textures.get('vigia').getSourceImage() as HTMLImageElement;
    this.rig = new WatchkeeperRig(source);
    this.frameTexture = this.textures.createCanvas('vigia-frame', FRAME.width, FRAME.height) ?? undefined;
    if (!this.frameTexture) { status.textContent = 'Não foi possível preparar a animação.'; return; }
    this.add.image(FEET.x, FEET.y, 'vigia-frame').setOrigin(FRAME.footX / FRAME.width, FRAME.footY / FRAME.height);
    this.drawFrame(0);
    const marker = this.add.graphics().lineStyle(1, 0xffc677);
    marker.lineBetween(FEET.x - 7, FEET.y, FEET.x + 7, FEET.y);
    marker.lineBetween(FEET.x, FEET.y - 4, FEET.x, FEET.y + 4);
    marker.setVisible(false);

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      listeners.abort();
      for (const control of [contrast, anchor, zoom, ...animationControls]) control.disabled = true;
      this.frameTexture = undefined;
      this.rig = undefined;
      this.textures.remove('vigia-frame');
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
    motionSelect.replaceChildren(...Object.entries(motions).map(([value, clip]) => new Option(clip.label, value)));
    const syncPause = () => { pause.textContent = this.paused ? 'Reproduzir' : 'Pausar'; };
    motionSelect.addEventListener('change', () => {
      if (!isMotion(motionSelect.value)) return;
      this.motion = motionSelect.value;
      frameSlider.max = String(motions[this.motion].frames);
      this.elapsed = 0;
      this.drawFrame(0);
    }, options);
    restart.addEventListener('click', () => {
      this.paused = false;
      this.elapsed = 0;
      this.drawFrame(0);
      syncPause();
    }, options);
    pause.addEventListener('click', () => {
      this.paused = !this.paused;
      if (!this.paused && !motions[this.motion].loop && this.index === motions[this.motion].frames - 1)
        this.elapsed = 0;
      syncPause();
    }, options);
    frameSlider.addEventListener('input', () => {
      const frame = Number(frameSlider.value) - 1;
      this.paused = true;
      const clip = motions[this.motion];
      this.elapsed = (frame + .001) * clip.milliseconds / clip.frames;
      this.drawFrame(frame);
      syncPause();
    }, options);
    let exported: ReturnType<typeof buildVigiaAtlas> | undefined;
    const atlas = () => exported ??= buildVigiaAtlas(source);
    exportPng.addEventListener('click', () => atlas().atlas.toBlob(blob => {
      if (blob) downloadBlob(blob, 'Vigia-animacoes.png');
    }), options);
    exportJson.addEventListener('click', () => downloadBlob(
      new Blob([JSON.stringify(atlas().metadata, null, 2)], { type: 'application/json' }),
      'Vigia-animacoes.json'
    ), options);
    for (const control of [contrast, anchor, zoom, ...animationControls]) control.disabled = false;
    syncPause();
    ready();
  }

  update(_time: number, delta: number) {
    if (!this.frameTexture || this.paused) return;
    this.elapsed += Math.min(100, delta);
    const clip = motions[this.motion];
    if (clip.loop && this.elapsed >= clip.milliseconds) this.elapsed %= clip.milliseconds;
    const frame = motionFrame(this.motion, this.elapsed);
    if (frame !== this.index) this.drawFrame(frame);
    if (!clip.loop && this.elapsed >= clip.milliseconds) {
      this.paused = true;
      pause.textContent = 'Reproduzir';
    }
  }

  private drawFrame(frame: number) {
    this.rig?.render(this.frameTexture!.getContext(), motionPose(this.motion, frame));
    this.frameTexture!.refresh();
    this.index = frame;
    world.dataset.motion = this.motion;
    world.dataset.frame = String(frame + 1);
    frameSlider.value = String(frame + 1);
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
