import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motions, motionFrame, motionPose, isMotion } from '../../src/experiments/vigiaMotion.ts';

test('the eight named clips produce finite poses and clamp or wrap consistently', () => {
  const names = Object.keys(motions).filter(isMotion);
  assert.equal(names.length, 8);
  assert.equal(isMotion('jump'), false);
  for (const name of names) {
    const clip = motions[name];
    assert.equal(motionFrame(name, -100), 0);
    assert.equal(motionFrame(name, clip.milliseconds), clip.loop ? 0 : clip.frames - 1);
    const poses = Array.from({length:clip.frames}, (_, i)=>motionPose(name,i));
    assert.ok(poses.every(p=>Object.values(p).every(Number.isFinite)));
    assert.ok(new Set(poses.map(p=>JSON.stringify(p))).size > 2);
  }
});
test('walk and run alternate legs; attack, hit and fall have distinctive key poses', () => {
  assert.ok(motionPose('walk',3).left > 0 && motionPose('walk',9).right > 0);
  assert.ok(motionPose('run',2).lean > motionPose('walk',2).lean);
  assert.ok(motionPose('attack',5).blade > .6);
  assert.ok(motionPose('hit',1).flash > 0);
  assert.ok(motionPose('fall',11).lean < -1.4);
});
