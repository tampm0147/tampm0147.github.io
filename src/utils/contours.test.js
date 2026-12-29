import test from 'node:test';
import assert from 'node:assert/strict';
import { contourPaths } from './contours.js';
import { RAMP, rampColor } from './ramp.js';
import { simulatedHeight } from './simulation.js';

const frame = { width: 100, height: 100, columns: 50, rows: 50 };
const parse = (path) =>
  path.split('M').filter(Boolean).map((line) => ({
    closed: line.endsWith('Z'),
    points: line.replace('Z', '').split('L').map((pair) => pair.split(' ').map(Number)),
  }));

test('the contours of a slope are straight lines from edge to edge', () => {
  const [{ path }] = contourPaths((x) => x, { ...frame, levels: [33] });
  const lines = parse(path);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].closed, false);
  assert.equal(lines[0].points.length, 51);
  assert.ok(lines[0].points.every(([x]) => x === 33));
});

test('the contours of a hill are closed rings around its top', () => {
  const levels = [-10, -20, -30];
  const rings = contourPaths((x, y) => -Math.hypot(x - 50, y - 50), { ...frame, levels });
  rings.forEach(({ level, path }) => {
    const lines = parse(path);
    assert.equal(lines.length, 1);
    assert.ok(lines[0].closed);
    for (const [x, y] of lines[0].points) assert.ok(Math.abs(Math.hypot(x - 50, y - 50) + level) < 0.15);
  });
});

test('a pass between two hills keeps their lines apart', () => {
  const hills = (x, y) => -Math.min(Math.hypot(x - 30, y - 50), Math.hypot(x - 70, y - 50));
  const [low, high] = contourPaths(hills, { ...frame, levels: [-25, -15] });
  assert.equal(parse(high.path).length, 2);
  assert.equal(parse(low.path).length, 1);
});

test('every crossing of the simulated terrain is drawn once', () => {
  const [{ path }] = contourPaths((x, y) => simulatedHeight(x - 50, y - 50), { ...frame, levels: [5] });
  const points = parse(path).flatMap((line) => line.points.map(String));
  assert.ok(points.length > 100);
  assert.ok(points.length - new Set(points).size <= 2, 'rounding may merge a few neighbours');
});

test('a level outside of the heights gives no line', () => {
  assert.deepEqual(contourPaths(() => 1, { ...frame, levels: [0, 2] }).map(({ path }) => path), ['', '']);
});

test('height colours run from the first to the last stop', () => {
  assert.equal(rampColor(0), 'rgb(15 74 102)');
  assert.equal(rampColor(1), 'rgb(243 231 196)');
  assert.equal(rampColor(0.5), 'rgb(74 159 88)');
  assert.equal(rampColor(-3), rampColor(0));
  assert.equal(RAMP.length, 5);
});
