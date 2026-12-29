import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber } from './numbers.js';

test('Vietnamese and international notations give the same number', () => {
  for (const text of ['1195420.5', '1195420,5', '1.195.420,5', '1,195,420.5', '1 195 420,5', '1 195 420.5', "1'195'420.5"]) {
    assert.equal(parseNumber(text), 1195420.5, text);
  }
  assert.equal(parseNumber('1.194.653,787 m'), 1194653.787, 'copied from a Vietnamese page');
  assert.equal(parseNumber('1.195.420'), 1195420);
  assert.equal(parseNumber('605.120,300'), 605120.3);
  assert.equal(parseNumber('605120,300'), 605120.3);
  assert.equal(parseNumber('10,801542'), 10.801542);
  assert.equal(parseNumber('106.657821°'), 106.657821);
  assert.equal(parseNumber('-3.5'), -3.5);
  assert.equal(parseNumber('−3,5'), -3.5);
  assert.equal(parseNumber('1.1954205E+06'), 1195420.5, 'Excel notation');
  assert.equal(parseNumber(' 42 '), 42);
  assert.equal(parseNumber(0), 0);
});

test('one dot is always a decimal point', () => {
  assert.equal(parseNumber('605.120'), 605.12);
});

test('anything that is not one number is refused', () => {
  for (const text of ['', ' ', null, undefined, 'abc', '1195420abc', '12 34', '1.2.3', '1,195.420,5', '1.195.42', '1..2', '--1', 'NaN', 'Infinity', '10°48\'', '1195420.5 605120.3']) {
    assert.equal(parseNumber(text), null, String(text));
  }
});
