import test from 'node:test';
import assert from 'node:assert/strict';
import { formatArea, formatDegrees, formatLength, formatMetres, toDms } from './format.js';
import { parseNumber } from './numbers.js';

test('degrees, minutes and seconds never show 60 seconds or 60 minutes', () => {
  assert.equal(toDms(10.1, 'lat'), `10°06'00.00"N`);
  assert.equal(toDms(106.35, 'lon'), `106°21'00.00"E`);
  assert.equal(toDms(10.9999999, 'lat'), `11°00'00.00"N`);
  assert.equal(toDms(10.801542, 'lat'), `10°48'05.55"N`);
  assert.equal(toDms(-0.5, 'lat'), `0°30'00.00"S`);
  assert.equal(toDms(-70.25, 'lon'), `70°15'00.00"W`);
  assert.equal(toDms(89.8258, 'lon', 0), `89°49'33"E`);
  assert.equal(toDms(5.0014, 'lon', 0), `5°00'05"E`);
  assert.equal(toDms(10.1, 'lat', 3), `10°06'00.000"N`);
  for (let i = 0; i < 20000; i++) {
    const value = 8 + (i * 0.0007123);
    const [, d, m, s] = /^(\d+)°(\d\d)'(\d\d\.\d\d)"N$/.exec(toDms(value, 'lat'));
    assert.ok(+m < 60 && +s < 60, String(value));
    assert.ok(Math.abs(+d + m / 60 + s / 3600 - value) < 2e-6, String(value));
  }
});

test('displayed coordinates can be pasted back unchanged', () => {
  assert.equal(formatMetres(1195420.5), '1195420.500');
  assert.equal(parseNumber(formatMetres(605120)), 605120);
  assert.equal(formatDegrees(10.8), '10.80000000');
  assert.equal(parseNumber(formatDegrees(106.657821)), 106.657821);
});

test('lengths and areas carry their unit', () => {
  assert.equal(formatLength(999.994), '999.99 m');
  assert.equal(formatLength(1500), '1.500 km');
  assert.deepEqual(formatArea(10000), { m2: '10000.0 m²', ha: '1.0000 ha' });
});
