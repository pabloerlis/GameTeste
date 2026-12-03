import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assetUrl, parseCatalog, parseSprite } from '../../src/assets/catalog.ts';
const fixture = { key: 'hero-walk', file: 'characters/hero/walk/atlas.png', frameWidth: 64, frameHeight: 64, frameCount: 2, durationsMs: [80,120], pivot: [32,53], loop: true, facing: 'right' };
const catalog = (characters: unknown[]) => ({schemaVersion: 1, characters, environment: [], ui: [], fx: [], audio: []});
test('sprite catalog preserves dimensions, timings and pivot', () => {
  assert.deepEqual(parseCatalog(catalog([fixture])).get('hero-walk'), fixture);
  assert.equal(assetUrl(fixture.file), 'assets/characters/hero/walk/atlas.png');
});
test('invalid and external paths are rejected', () => {
  for (const file of ['../secret','/absolute','https://example.com/a.png','a/../b','a//b','a%2Fb']) assert.throws(() => assetUrl(file));
});
test('invalid dimensions, pivot and timings are rejected', () => {
  for (const patch of [{frameWidth:0},{pivot:[64,0]},{durationsMs:[50]},{durationsMs:[0,50]},{loop:'true'}]) assert.throws(() => parseSprite({...fixture,...patch}));
});
test('catalog rejects duplicate keys and unknown versions', () => {
  assert.throws(() => parseCatalog(catalog([fixture,fixture])));
  assert.throws(() => parseCatalog({...catalog([]),schemaVersion:2}));
  assert.equal(parseCatalog(catalog([])).size, 0);
});
