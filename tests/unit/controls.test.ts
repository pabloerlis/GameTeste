import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Controls, readPads, type PadSnapshot } from '../../src/systems/controls.ts';

const neutral = { axis: 0, reset: false };
function pad(axis = 0, pressed: number[] = [], mapping = 'standard'): PadSnapshot {
  return { connected: true, mapping, axes: [axis], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i) })) };
}

test('independent sources release without cancelling each other', () => {
  const c = new Controls();
  c.press('key:A', 'left'); c.press('pointer:1', 'left');
  c.release('key:A');
  assert.equal(c.sample(neutral).axis, -1);
  c.release('pointer:1');
  assert.equal(c.sample(neutral).axis, 0);
});
test('digital priority and opposite directions cancel', () => {
  const c = new Controls();
  c.press('key:A', 'left'); c.press('pointer:2', 'right');
  assert.equal(c.sample({ axis: 1, reset: false }).axis, 0);
  c.release('pointer:2');
  assert.equal(c.sample({ axis: 1, reset: false }).axis, -1);
  c.release('key:A');
  assert.equal(c.sample({ axis: 0.5, reset: false }).axis, 0.5);
});
test('standard gamepads support proportional sticks, deadzone and d-pad', () => {
  assert.deepEqual(readPads([null, pad(0.1)], 0.2), neutral);
  assert.ok(Math.abs(readPads([pad(0.6)], 0.2).axis - 0.5) < 1e-9);
  assert.equal(readPads([pad(1, [14])], 0.2).axis, -1);
  assert.equal(readPads([pad(1, [14, 15])], 0.2).axis, 0);
  assert.equal(readPads([pad(-1), pad(1)], 0.2).axis, 0);
  assert.deepEqual(readPads([pad(1, [9], '')], 0.2), neutral);
  assert.deepEqual(readPads([pad(NaN)], 0.2), neutral);
});
test('reset is edge-triggered and clear requires neutral gamepad', () => {
  const c = new Controls();
  const held = { axis: 1, reset: true };
  assert.equal(c.sample(held).reset, true);
  assert.equal(c.sample(held).reset, false);
  c.press('key:D', 'right'); c.requestReset(); c.clear();
  assert.deepEqual(c.sample(held), neutral);
  assert.deepEqual(c.sample(neutral), neutral);
  assert.deepEqual(c.sample(held), held);
  c.requestReset();
  assert.equal(c.sample(neutral).reset, true);
  assert.equal(c.sample(neutral).reset, false);
});
