import { test } from 'node:test';
import assert from 'node:assert/strict';
import { move, START_X, WIDTH } from '../../src/systems/movement.ts';
test('movement follows axis and time', () => {
  assert.equal(move(START_X, 1, 1), 430);
  assert.equal(move(START_X, -1, 1), 210);
  assert.equal(move(START_X, 0, 1), START_X);
});
test('movement stays inside the laboratory', () => {
  assert.equal(move(12, -1, 1), 12);
  assert.equal(move(WIDTH - 12, 1, 1), WIDTH - 12);
});

test('movement clamps excessive axis and negative elapsed time', () => {
  assert.equal(move(START_X, 5, 1), 430);
  assert.equal(move(START_X, -5, 1), 210);
  assert.equal(move(START_X, 1, -1), START_X);
});
