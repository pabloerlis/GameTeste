import { test } from 'node:test';
import assert from 'node:assert/strict';
import { project, tileCorners, TILE_HEIGHT, TILE_WIDTH } from '../../src/experiments/isoGeometry.ts';

test('isometric grid projects 2:1 tiles with shared edges', () => {
  const origin = { x: 192, y: 76 };
  assert.deepEqual(project(0, 0, origin), origin);
  assert.deepEqual(project(2, 2, origin), { x: 192, y: 132 });
  assert.equal(TILE_WIDTH, 2 * TILE_HEIGHT);
  const [top, right, bottom, left] = tileCorners(origin);
  assert.deepEqual([right, bottom], [tileCorners(project(1, 0, origin))[0], tileCorners(project(1, 0, origin))[3]]);
  assert.deepEqual([left, bottom], [tileCorners(project(0, 1, origin))[0], tileCorners(project(0, 1, origin))[1]]);
  assert.equal((right.x - left.x) / (bottom.y - top.y), 2);
});
