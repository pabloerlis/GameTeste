import type { Pose } from './vigiaMotion';

export const FRAME = { width: 160, height: 128, footX: 80, footY: 105 };
const BASE = { width: 64, height: 88, footX: 32, footY: 83 };
type Point = readonly [number, number];
const nearArm: readonly Point[] = [[25,18],[28,21],[25,33],[24,40],[26,51],[22,53],[18,49],[18,37],[16,33],[16,28],[19,21]];
const farArm: readonly Point[] = [[42,29],[47,32],[51,49],[43,53],[42,45],[43,40],[41,36]];
const nearLeg: readonly Point[] = [[23,62],[29,64],[32,68],[29,76],[29,86],[18,87],[18,76],[20,68]];
const farLeg: readonly Point[] = [[33,62],[39,62],[43,70],[46,81],[46,86],[31,84]];

const sheath: readonly Point[] = [[13,33],[17,33],[19,37],[18,41],[21,46],[19,48],[16,44],[13,39]];

function inside(x: number, y: number, shape: readonly Point[]) {
  let found = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [a,b] = shape[i], [c,d] = shape[j];
    if ((b > y) !== (d > y) && x < (c-a)*(y-b)/(d-b)+a) found = !found;
  }
  return found;
}
export class WatchkeeperRig {
  private readonly parts: HTMLCanvasElement[];

  constructor(private readonly source: CanvasImageSource) {
    const create = () => Object.assign(document.createElement('canvas'), { width: BASE.width, height: BASE.height });
    this.parts = Array.from({ length: 6 }, create);
    const sourceCanvas = create();
    const sourceCtx = sourceCanvas.getContext('2d')!;
    sourceCtx.drawImage(source, 0, 0);
    const original = sourceCtx.getImageData(0, 0, BASE.width, BASE.height);
    const shape = [nearArm, farArm, nearLeg, farLeg];
    const contexts = this.parts.map(p => p.getContext('2d')!);
    const parts = contexts.map(c => c.createImageData(BASE.width, BASE.height));
    for (let y = 0; y < BASE.height; y++) for (let x = 0; x < BASE.width; x++) {
      const part = inside(x + .5, y + .5, sheath) ? 5 : 1 + shape.findIndex(p => inside(x + .5, y + .5, p));
      const i = (y * BASE.width + x) * 4;
      parts[part].data.set(original.data.subarray(i, i + 4), i);
    }
    contexts.forEach((c, i) => c.putImageData(parts[i], 0, 0));
  }

  render(ctx: CanvasRenderingContext2D, p: Pose) {
    ctx.clearRect(0, 0, FRAME.width, FRAME.height);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(FRAME.footX - BASE.footX, FRAME.footY - BASE.footY);
    const part = (i: number, x: number, y: number, angle: number, dy = 0) => {
      ctx.save();
      ctx.translate(x, y + Math.round(dy));
      ctx.rotate(angle);
      ctx.translate(-x, -y);
      ctx.drawImage(this.parts[i], 0, 0);
      ctx.restore();
    };
    const stationary = Math.abs(p.lean) < .02 && p.x === 0 && Math.abs(p.y) < 1 && !p.left && !p.right && !p.arm && !p.farArm && !p.flash && !p.blade;
    if (stationary) {
      // Keep the approved silhouette pixel-identical wherever possible.
      ctx.drawImage(this.source, 0, 0);
      ctx.fillStyle = 'rgba(255,213,110,' + (p.glow * .62) + ')';
      ctx.fillRect(40, 46 - Math.round(p.glow), 2, 2);
      ctx.restore();
      return;
    }
    ctx.translate(Math.round(p.x), Math.round(p.y));
    ctx.translate(32, 54);
    ctx.rotate(p.lean);
    ctx.translate(-32, -54);
    part(4, 36, 60, p.right, -p.liftR);
    part(2, 42, 33, p.farArm);
    part(3, 25, 60, p.left, -p.liftL);
    part(0, 0, 0, 0);
    if (p.blade < .45) {
      ctx.save();
      ctx.translate(5, 0);
      part(5, 20, 42, p.arm * .12);
      ctx.restore();
    }
    part(1, 23, 25, p.arm);
    if (p.blade >= .45) {
      ctx.save();
      ctx.translate(23, 25);
      ctx.rotate(p.arm);
      ctx.translate(0, 23);
      ctx.rotate(p.bladeAngle - p.arm - p.lean);
      ctx.fillStyle = '#332d30'; ctx.fillRect(-1, -1, 8, 3);
      ctx.fillStyle = '#99674e'; ctx.fillRect(5, -3, 2, 7);
      ctx.fillStyle = '#516b77'; ctx.fillRect(8, -1, 23, 4);
      ctx.fillStyle = '#afc7c8'; ctx.fillRect(8, -1, 23, 1);
      ctx.fillRect(31, 0, 3, 1);
      if (p.trail > 0) {
        ctx.fillStyle = `rgba(197,222,209,${p.trail * .4})`;
        ctx.fillRect(18, 5, 20, 1); ctx.fillRect(24, 7, 11, 1);
      }
      ctx.restore();
    }
    ctx.restore();
    if (p.flash) {
      ctx.save(); ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(242,143,110,${p.flash * .64})`;
      ctx.fillRect(0, 0, FRAME.width, FRAME.height); ctx.restore();
    }
  }
}
