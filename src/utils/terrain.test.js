import test from 'node:test';
import assert from 'node:assert/strict';
import {
  boundsOf, dropLongTriangles, exampleFile, GRID_SIZE, heightAt, heightStats, longestSides, median, niceStep, parseHeights,
  sectionThrough, simulatedSurface, surfaceFromPoints, ticks,
} from './terrain.js';
import { simulatedHeight } from './simulation.js';

const list = (parsed) => Array.from(parsed.height, (h, i) => [parsed.north[i], parsed.east[i], h]);
const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `got ${actual}, expected ${expected}`);

test('X, Y, Z files are read with any delimiter and number notation', () => {
  const expected = [[1195420.5, 605120.3, 4.25], [1195430.5, 605130.3, -1.5], [1195440.5, 605120.3, 5]];
  const files = [
    '1195420.5,605120.3,4.25\n1195430.5,605130.3,-1.5\n1195440.5,605120.3,5',
    '1195420.5 605120.3 4.25\r\n1195430.5   605130.3 -1.5\r\n1195440.5 605120.3 5\r\n',
    '1.195.420,5;605.120,3;4,25\n1.195.430,5;605.130,3;-1,5\n1.195.440,5;605.120,3;5',
    '1195420,5\t605120,3\t4,25\n1195430,5\t605130,3\t-1,5\n1195440,5\t605120,3\t5',
    '\ufeff# may toan dac\nX,Y,Z\n1195420.5,605120.3,4.25\n\n1195430.5,605130.3,-1.5\n1195440.5,605120.3,5',
  ];
  for (const file of files) {
    const parsed = parseHeights(file);
    assert.deepEqual(list(parsed), expected, file);
    assert.deepEqual([parsed.order, parsed.orderKnown, parsed.skipped], ['north', true, 0]);
  }
});

test('east-first files are recognised, and the choice of the user wins', () => {
  const file = '605120.3,1195420.5,4.25\n605130.3,1195430.5,5\n605140.3,1195430.5,5';
  const guessed = parseHeights(file);
  assert.deepEqual([guessed.order, guessed.contradiction, list(guessed)[0]], ['east', false, [1195420.5, 605120.3, 4.25]]);
  const forced = parseHeights(file, { order: 'north' });
  assert.deepEqual([forced.order, forced.contradiction, list(forced)[0]], ['north', true, [605120.3, 1195420.5, 4.25]]);
  const local = parseHeights('10,20,1\n11,25,2\n12,30,3');
  assert.deepEqual([local.order, local.orderKnown], ['north', false], 'a local system gives no hint');
  const titled = parseHeights('Y (Đông);X (Bắc);Z\n10;20;1\n11;25;2');
  assert.deepEqual([titled.orderKnown, list(titled)[0]], [true, [20, 10, 1]], 'unless its titles do');
  assert.equal(parseHeights('X,Y,Z\n10,20,1\n11,25,2').orderKnown, false, 'X alone may mean north or east');
});

test('a leading point code is recognised', () => {
  assert.deepEqual(list(parseHeights('A1,10,20,1\nA2,11,25,2'))[1], [11, 25, 2]);
  assert.deepEqual(list(parseHeights('1,10,20,1\n2,11,25,2\n3,12,30,3'))[1], [11, 25, 2], 'numbered points');
  const cloud = parseHeights('10.5,20,1,255\n11.2,25,2,128\n12.9,30,3,64');
  assert.deepEqual([cloud.hasCode, list(cloud)[1]], [false, [11.2, 25, 2]], 'X, Y, Z, intensity');
  assert.deepEqual(list(parseHeights('10.5,20,1,255\n11.2,25,2,128', { hasCode: true }))[0], [20, 1, 255]);
});

test('columns with titles may come in any order', () => {
  assert.deepEqual(list(parseHeights('ma;cao do;y;x\nA;1,5;20;10\nB;2;25;11'))[0], [10, 20, 1.5]);
});

test('unusable lines are counted and explained, never guessed', () => {
  const parsed = parseHeights('10,20,1\n11,25\n12,30,abc\n13,30,-9999\n14,30,1.70141E+38\n15,31,2');
  assert.deepEqual([parsed.count, parsed.skipped, parsed.noData], [2, 2, 2]);
  assert.deepEqual(parsed.problems, [
    { line: 2, reason: 'có 2 cột, cần 3' },
    { line: 3, reason: 'có ô không phải là số' },
  ]);
  assert.throws(() => parseHeights('ncols 4\nnrows 5\n1 2 3 4'), /lưới ASCII/);
  assert.equal(parseHeights('').count, 0);
  assert.equal(parseHeights('hello world').count, 0);
});

test('statistics of the heights', () => {
  const { min, max, mean, range, count } = heightStats([4, 1, 7, 8]);
  assert.deepEqual([min, max, mean, range, count], [1, 8, 5, 7, 4]);
});

test('the surface passes through every point and covers their hull', () => {
  const square = parseHeights('0,0,1\n0,10,2\n10,10,3\n10,0,4\n5,5,9\n5,5,9');
  const surface = surfaceFromPoints(square, 'a');
  assert.equal(surface.triangles.length / 3, 4);
  assert.equal(surface.unused, 1, 'the repeated point');
  let area = 0;
  for (let t = 0; t < surface.triangles.length; t += 3) {
    const [a, b, c] = surface.triangles.subarray(t, t + 3);
    const { east: e, north: n } = surface;
    area += Math.abs((e[b] - e[a]) * (n[c] - n[a]) - (e[c] - e[a]) * (n[b] - n[a])) / 2;
  }
  assert.equal(area, 100);
  assert.throws(() => surfaceFromPoints(parseHeights('0,0,1\n1,1,2\n2,2,3'), 'line'), /không thẳng hàng/);
  assert.throws(() => surfaceFromPoints(parseHeights('0,0,1\n1,1,2'), 'two'), /ít nhất 3 điểm/);
});

test('a section follows an inclined plane exactly', () => {
  // z = 2 + 0.1 * east + 0.3 * north over a field of 100 m by 100 m, in VN-2000 sized numbers
  const rows = [];
  for (let e = 0; e <= 100; e += 10) for (let n = 0; n <= 100; n += 10) rows.push(`${1195000 + n},${605000 + e},${2 + 0.1 * e + 0.3 * n}`);
  const surface = surfaceFromPoints(parseHeights(rows.join('\n')), 'plane');
  const [line, ...others] = sectionThrough(surface, 'ew', 1195037);
  assert.equal(others.length, 0);
  close(line[0][0], 0, 1e-6);
  close(line.at(-1)[0], 100, 1e-6);
  for (const [distance, height] of line) close(height, 2 + 0.1 * distance + 0.3 * 37, 1e-6);
  const [across] = sectionThrough(surface, 'ns', 605050);
  for (const [distance, height] of across) close(height, 2 + 5 + 0.3 * distance, 1e-6);
  close(heightAt([line], 12.5), 2 + 1.25 + 11.1, 1e-6);
  assert.equal(heightAt([line], 101), null);
});

test('long triangles can be left out, which opens a gap in the section', () => {
  const rows = [];
  for (const start of [0, 100]) for (let e = 0; e <= 20; e += 5) for (let n = 0; n <= 20; n += 5) rows.push(`${n},${start + e},1`);
  const surface = surfaceFromPoints(parseHeights(rows.join('\n')), 'two fields');
  const sides = longestSides(surface);
  assert.ok(median(sides) < 8);
  assert.equal(sectionThrough(surface, 'ew', 12).length, 1);
  const cut = { ...surface, triangles: dropLongTriangles(surface.triangles, sides, 20) };
  const lines = sectionThrough(cut, 'ew', 12);
  assert.equal(lines.length, 2);
  assert.equal(heightAt(lines, 50), null);
});

test('the simulated terrain is a regular grid of the documented function', () => {
  const surface = simulatedSurface();
  assert.equal(surface.height.length, GRID_SIZE ** 2);
  assert.equal(surface.triangles.length / 3, (GRID_SIZE - 1) ** 2 * 2);
  const { minE, maxE, minN, maxN } = boundsOf(surface);
  assert.deepEqual([minE, maxE, minN, maxN], [-30, 30, -30, 30]);
  assert.equal(surface.height[0], simulatedHeight(-30, -30));
  const [line, ...gaps] = sectionThrough(surface, 'ew', 0);
  assert.equal(gaps.length, 0);
  close(heightAt([line], 30), simulatedHeight(0, 0), 0.01);
});

test('the example file loads without a single problem', () => {
  const parsed = parseHeights(exampleFile());
  assert.deepEqual([parsed.count, parsed.skipped, parsed.noData, parsed.order, parsed.hasCode], [400, 0, 0, 'north', true]);
  const { unused } = surfaceFromPoints(parsed, 'x');
  assert.equal(unused, 0);
});

test('a hundred thousand points are read and joined quickly', () => {
  const rows = Array.from({ length: 100_000 }, (_, i) => `${1195000 + ((i * 0.7548776662) % 1) * 1000},${605000 + ((i * 0.569840291) % 1) * 1000},${i % 50}`);
  const start = performance.now();
  const surface = surfaceFromPoints(parseHeights(rows.join('\n')), 'cloud');
  assert.ok(surface.triangles.length > 590_000);
  assert.ok(performance.now() - start < 5000);
});

test('axis steps are round numbers', () => {
  assert.equal(niceStep(100, 5), 20);
  assert.equal(niceStep(0.7, 5), 0.2);
  assert.deepEqual(ticks(0, 300, 6), [0, 50, 100, 150, 200, 250, 300]);
  assert.deepEqual(ticks(12.31, 14.2, 4), [12.5, 13, 13.5, 14]);
  assert.deepEqual(ticks(-0.31, 0.32, 4), [-0.2, 0, 0.2]);
});
