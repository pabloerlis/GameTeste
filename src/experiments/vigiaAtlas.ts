import { FRAME, WatchkeeperRig } from './vigiaRig';
import { isMotion, motionPose, motions } from './vigiaMotion';

export function buildVigiaAtlas(source: CanvasImageSource) {
  const names = Object.keys(motions).filter(isMotion);
  const width = Math.max(...names.map(n => motions[n].frames)) * FRAME.width;
  const height = names.length * FRAME.height;
  const atlas = Object.assign(document.createElement('canvas'), { width, height });
  const scratch = Object.assign(document.createElement('canvas'), { width: FRAME.width, height: FRAME.height });
  const painter = new WatchkeeperRig(source);
  const input = scratch.getContext('2d')!, ctx = atlas.getContext('2d')!;
  const frames: Record<string, object> = {};
  const clips: Record<string, object> = {};
  const origin = { x: FRAME.footX / FRAME.width, y: FRAME.footY / FRAME.height };
  names.forEach((name, row) => {
    const clip = motions[name], keys: string[] = [];
    for (let i = 0; i < clip.frames; i++) {
      const id = name + '/' + String(i).padStart(2, '0'), x = i * FRAME.width, y = row * FRAME.height;
      const size = { w: FRAME.width, h: FRAME.height };
      painter.render(input, motionPose(name, i));
      ctx.drawImage(scratch, x, y);
      frames[id] = { frame: { x, y, ...size }, rotated: false, trimmed: false,
        spriteSourceSize: { x: 0, y: 0, ...size }, sourceSize: size, pivot: origin };
      keys.push(id);
    }
    clips[name] = { label: clip.label, frames: keys, loop: clip.loop, durationMs: clip.milliseconds,
      durationPerFrameMs: clip.milliseconds / clip.frames };
  });
  return { atlas, metadata: { frames, meta: { image: 'Vigia-animacoes.png', format: 'RGBA8888', size: { w: width, h: height }, scale: '1',
    anchorPx: { x: FRAME.footX, y: FRAME.footY }, facing: 'southeast', clips } } };
}
