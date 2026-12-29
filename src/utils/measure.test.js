import test from 'node:test';
import assert from 'node:assert/strict';
import { epsgCode, resolveFrame, scaleFactor, vn2000ToWgs84, VN2000_PROVINCES } from '../data/vn2000.js';
import { analyseMeasurement, findCrossings, gridBearing, metresPerPixel } from './measure.js';

const HCM = resolveFrame({ provinceId: 'hcm' });
const close = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: got ${actual}, expected ${expected}`);
// Vertices given as metres from X = 1 195 000, Y = 605 000
const at = (...offsets) =>
  offsets.map(([x, y]) => {
    const { lat, lon } = vn2000ToWgs84(1195000 + x, 605000 + y, HCM.ktt);
    return [lat, lon];
  });
const levels = (result) => result.issues.map((issue) => issue.level);

test('scale factor matches PROJ', () => {
  const reference = [
    [10.78, 106.7, 105.75, 3, 1.00003351],
    [10.78, 105.75, 105.75, 3, 0.9999],
    [16.05, 108.2, 105.75, 3, 1.00075008],
    [8.64, 111.92, 108.25, 3, 1.00192149],
    [21.03, 105.85, 105, 6, 0.9996964],
    [11.43, 114.33, 117, 6, 1.00065038],
  ];
  for (const [lat, lon, ktt, zone, k] of reference) close(scaleFactor(lat, lon, ktt, zone), k, 1e-8, `k at ${lat}, ${lon}`);
});

test('every province has an EPSG code for its 3 degree zone', () => {
  for (const { id, ktt } of VN2000_PROVINCES) assert.ok(epsgCode(ktt, 3), id);
  assert.equal(HCM.epsg, 9210);
  assert.equal(resolveFrame({ provinceId: 'hcm', zone6Ktt: 105 }).epsg, 3405);
  assert.equal(resolveFrame({ provinceId: 'hcm', zone6Ktt: 117 }).epsg, null);
});

test('a 100 m by 200 m parcel', () => {
  const result = analyseMeasurement(at([0, 0], [100, 0], [100, 200], [0, 200]), 'area', HCM);
  close(result.area, 20000, 2, 'area');
  close(result.length, 600, 0.05, 'perimeter');
  assert.deepEqual(result.sides.map((s) => Math.round(s.length)), [100, 200, 100, 200]);
  assert.deepEqual(result.sides.map((s) => Math.round(s.bearing) % 360), [0, 90, 180, 270]);
  assert.deepEqual(result.issues, []);
  close(result.scale, 1.0000365, 1e-6, 'scale');
});

test('a ring that crosses itself has no area', () => {
  const result = analyseMeasurement(at([0, 0], [1000, 1000], [1000, 0], [0, 1000]), 'area', HCM);
  assert.equal(result.area, null);
  assert.deepEqual(result.crossings, [[0, 2]]);
  assert.match(result.issues[0].text, /cạnh 1–2 cắt cạnh 3–4/);
});

test('crossings are found, neighbours and concave shapes are not mistaken for them', () => {
  assert.deepEqual(findCrossings([[0, 0], [4, 0], [4, 4], [0, 4]]), []);
  assert.deepEqual(findCrossings([[0, 0], [4, 0], [4, 4], [2, 1], [0, 4]]), [], 'concave');
  assert.deepEqual(findCrossings([[0, 0], [1, 0], [0, 1]]), [], 'triangle');
  assert.deepEqual(findCrossings([[0, 0], [4, 4], [4, 0], [0, 4], [-2, 2]]), [[0, 2]]);
  assert.deepEqual(findCrossings([[0, 0], [4, 0], [4, 4], [2, 0], [0, 4]]), [[0, 2], [0, 3]], 'vertex on a side');
});

test('unusable measurements are explained', () => {
  assert.equal(analyseMeasurement(at([0, 0]), 'distance', HCM).missing, 1);
  assert.equal(analyseMeasurement(at([0, 0], [1, 1]), 'area', HCM).missing, 1);
  assert.equal(analyseMeasurement([], 'area', HCM).missing, 3);
  const flat = analyseMeasurement(at([0, 0], [50, 0], [100, 0]), 'area', HCM);
  assert.deepEqual([flat.area, levels(flat)], [null, ['error']]);
  const abroad = analyseMeasurement([[10, 100], [10, 100.1]], 'distance', HCM);
  assert.deepEqual([abroad.length, levels(abroad)], [null, ['error']]);
});

test('a measurement far from the central meridian comes with a warning', () => {
  const daNang = [[16.05, 108.2], [16.06, 108.2]];
  const wrong = analyseMeasurement(daNang, 'distance', HCM);
  assert.deepEqual(levels(wrong), ['warn']);
  assert.match(wrong.issues[0].text, /dài hơn thực tế khoảng 0\.75 m mỗi km/);
  assert.deepEqual(analyseMeasurement(daNang, 'distance', resolveFrame({ provinceId: 'dn' })).issues, []);
});

test('grid bearing and pixel size', () => {
  const origin = { x: 0, y: 0 };
  assert.equal(gridBearing(origin, { x: 1, y: 0 }), 0);
  assert.equal(gridBearing(origin, { x: 0, y: 1 }), 90);
  assert.equal(gridBearing(origin, { x: -1, y: 0 }), 180);
  assert.equal(gridBearing(origin, { x: 0, y: -1 }), 270);
  close(metresPerPixel(0, 0), 156543.034, 0.001, 'equator');
  close(metresPerPixel(10.78, 13), 18.77, 0.01, 'TP.HCM');
});
