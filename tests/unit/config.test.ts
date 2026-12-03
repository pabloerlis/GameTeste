import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defineGameConfig, GAME_CONFIG } from '../../src/config/game.ts';
import { HEIGHT, START_X, SPEED, WIDTH, move } from '../../src/systems/movement.ts';

test('runtime configuration is immutable and movement uses its defaults', () => {
  assert.ok(Object.isFrozen(GAME_CONFIG));
  for (const section of Object.values(GAME_CONFIG)) assert.ok(Object.isFrozen(section));
  assert.equal(WIDTH, GAME_CONFIG.viewport.width);
  assert.equal(HEIGHT, GAME_CONFIG.viewport.height);
  assert.equal(START_X, GAME_CONFIG.movement.startX);
  assert.equal(SPEED, GAME_CONFIG.movement.speedPxPerSecond);
  assert.equal(move(START_X, 1, 1), START_X + SPEED);
  assert.equal(move(0, -1, 1), GAME_CONFIG.movement.marginPx);
  assert.equal(move(WIDTH, 1, 1), WIDTH - GAME_CONFIG.movement.marginPx);
});

test('configuration rejects invalid dimensions, movement and ground values', () => {
  const c = GAME_CONFIG;
  assert.throws(() => defineGameConfig({ ...c, viewport: { ...c.viewport, width: 0 } }), /viewport/);
  assert.throws(() => defineGameConfig({ ...c, movement: { ...c.movement, speedPxPerSecond: Infinity } }), /movement/);
  assert.throws(() => defineGameConfig({ ...c, movement: { ...c.movement, marginPx: 320 } }), /movement/);
  assert.throws(() => defineGameConfig({ ...c, movement: { ...c.movement, startX: -1 } }), /movement/);
  assert.throws(() => defineGameConfig({ ...c, movement: { ...c.movement, maxDeltaMs: 0 } }), /movement/);
  assert.throws(() => defineGameConfig({ ...c, lab: { ...c.lab, groundY: c.viewport.height } }), /ground/);
  assert.throws(() => defineGameConfig({ ...c, assets: { ...c.assets, labCatalog: c.assets.productionCatalog } }), /asset/);
});

test('valid alternative configuration is copied without mutating its input', () => {
  const input = { ...GAME_CONFIG, movement: { ...GAME_CONFIG.movement, speedPxPerSecond: 200 } };
  const alternative = defineGameConfig(input);
  input.movement.speedPxPerSecond = 300;
  assert.equal(alternative.movement.speedPxPerSecond, 200);
  assert.equal(GAME_CONFIG.movement.speedPxPerSecond, 110);
});
