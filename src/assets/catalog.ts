export interface SpriteAsset {
  key: string;
  file: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  durationsMs: number[];
  pivot: [number, number];
  loop: boolean;
  facing: string;
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('Expected object');
  return value as Record<string, unknown>;
}
function positive(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) throw new Error('Expected positive integer');
  return value;
}
export function assetUrl(file: string): string {
  if (!/^[a-zA-Z0-9_./-]+$/.test(file) || file.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error('Invalid asset path: ' + file);
  }
  return 'assets/' + file;
}
export function parseSprite(value: unknown): SpriteAsset {
  const a = record(value);
  const key = a.key;
  if (typeof key !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(key)) throw new Error('Invalid sprite key');
  if (typeof a.file !== 'string') throw new Error('Missing sprite file');
  assetUrl(a.file);
  const frameWidth = positive(a.frameWidth), frameHeight = positive(a.frameHeight), frameCount = positive(a.frameCount);
  if (!Array.isArray(a.durationsMs) || a.durationsMs.length !== frameCount) throw new Error('Invalid frame timings');
  const durationsMs = a.durationsMs.map(positive);
  if (!Array.isArray(a.pivot) || a.pivot.length !== 2) throw new Error('Invalid pivot');
  const [x,y] = a.pivot;
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= frameWidth || y >= frameHeight) throw new Error('Pivot outside frame');
  if (typeof a.loop !== 'boolean' || typeof a.facing !== 'string' || !a.facing.trim()) throw new Error('Invalid playback options');
  return { key, file: a.file, frameWidth, frameHeight, frameCount, durationsMs, pivot: [x,y], loop: a.loop, facing: a.facing };
}
export function parseCatalog(value: unknown): Map<string, SpriteAsset> {
  const manifest = record(value);
  if (manifest.schemaVersion !== 1) throw new Error('Unsupported asset catalog');
  const result = new Map<string, SpriteAsset>();
  const keys = new Set<string>();
  for (const group of ['characters','environment','ui','fx','audio']) {
    const entries = manifest[group];
    if (!Array.isArray(entries)) throw new Error('Missing asset group: ' + group);
    for (const entry of entries) {
      const a = record(entry);
      if (typeof a.key !== 'string' || keys.has(a.key)) throw new Error('Invalid or duplicate asset key');
      keys.add(a.key);
      if ('frameCount' in a) {
        const sprite = parseSprite(a);
        result.set(sprite.key, sprite);
      }
    }
  }
  return result;
}
