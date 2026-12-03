import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SceneFlow } from '../../src/systems/sceneFlow.ts';

test('boot must complete before entering the lab; readiness belongs to the active scene', () => {
  const f = new SceneFlow();
  assert.deepEqual(f.state, { scene: 'boot', phase: 'loading' });
  assert.equal(f.enterLab(), false);
  assert.equal(f.complete('lab'), false);
  assert.equal(f.complete('boot'), true);
  assert.equal(f.enterLab(), true);
  assert.equal(f.playable, false);
  assert.equal(f.complete('boot'), false);
  assert.equal(f.complete('lab'), true);
  assert.equal(f.playable, true);
});

test('reload serializes transitions and clears previous readiness', () => {
  const f = new SceneFlow();
  f.complete('boot'); f.enterLab(); f.complete('lab');
  assert.equal(f.reload(), true);
  assert.equal(f.reload(), false);
  assert.equal(f.playable, false);
  assert.deepEqual(f.state, { scene: 'boot', phase: 'loading' });
  f.complete('boot'); f.enterLab(); f.complete('lab');
  assert.equal(f.playable, true);
});

test('failed boot or lab is recoverable without stale error and readiness', () => {
  const f = new SceneFlow();
  assert.equal(f.fail('lab', 'stale'), false);
  assert.equal(f.fail('boot', 'bad catalog'), true);
  assert.equal(f.state.error, 'bad catalog');
  assert.equal(f.complete('boot'), false);
  assert.equal(f.reload(), true);
  assert.equal(f.state.error, undefined);
  f.complete('boot'); f.enterLab();
  assert.equal(f.fail('lab', 'bad sprite'), true);
  assert.equal(f.canReload, true);
  assert.equal(f.playable, false);
  assert.equal(f.reload(), true);
  f.complete('boot'); f.enterLab(); f.complete('lab');
  assert.equal(f.playable, true);
});
