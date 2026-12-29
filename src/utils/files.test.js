import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFrame, wgs84ToVn2000 } from '../data/vn2000.js';
import { measurementToCsv, pointsToCsv } from './exports.js';
import { decodeText, readTextFile } from './files.js';
import { analyseMeasurement } from './measure.js';
import { convertRows, parsePoints } from './points.js';

const HCM = resolveFrame({ provinceId: 'hcm' });

test('Vietnamese text is read in every common encoding', async () => {
  const text = 'Mốc Đông, 1195420.5, 605120.3';
  assert.equal(decodeText(new TextEncoder().encode(text)), text);
  assert.equal(decodeText(new Uint8Array(Buffer.from(`\ufeff${text}`, 'utf16le'))), text);
  // "Đất số 5" as Windows-1258: the accents are separate characters after their letter
  assert.equal(decodeText(new Uint8Array([0xd0, 0xe2, 0xec, 0x74, 0x20, 0x73, 0xf4, 0xec, 0x20, 0x35])), 'Đất số 5');
});

test('files that cannot be read are refused with a reason', async () => {
  await assert.rejects(readTextFile(new File([new Uint8Array([80, 75, 0, 0])], 'a.xlsx'), 1), /không phải file văn bản/);
  await assert.rejects(readTextFile(new File([' \n'], 'a.csv'), 1), /File trống/);
  await assert.rejects(readTextFile(new File([new Uint8Array(2e6)], 'a.csv'), 1), /nặng 2 MB/);
  assert.equal(await readTextFile(new File(['A1,1,2'], 'a.csv'), 1), 'A1,1,2');
});

test('the CSV written by the site can be imported again, to the millimetre', () => {
  const rows = convertRows(parsePoints('A1, 1195420.123, 605120.456, 4.5, góc rào\nA2, 1210000, 410000\nA3, xyz, 1'), HCM);
  for (const decimalComma of [false, true]) {
    const csv = pointsToCsv(rows, HCM, { status: true, decimalComma });
    for (const system of ['vn2000', 'wgs84']) {
      const again = convertRows(parsePoints(csv, { system }), HCM);
      assert.deepEqual(again.map((p) => p.code), ['A1', 'A2', 'A3']);
      for (const i of [0, 1]) {
        assert.ok(Math.abs(again[i].x - rows[i].x) < 0.0015 && Math.abs(again[i].y - rows[i].y) < 0.0015, `${system} ${i}`);
        assert.equal(again[i].h, rows[i].h);
      }
      assert.equal(again[2].status, 'error', 'an unreadable line stays an error');
    }
    assert.match(csv, /A3[,;]{5,}.*không đọc được/);
  }
});

test('a typed VN-2000 coordinate comes back exactly from WGS-84', () => {
  const [row] = convertRows(parsePoints('A, 1210000.000, 410000.000'), resolveFrame({ provinceId: 'dongnai' }));
  assert.deepEqual(wgs84ToVn2000(row.lat, row.lon, 107.75), { x: 1210000, y: 410000, isValid: true });
});

test('a measured parcel is exported as a table of vertices', () => {
  const coords = [[10.8, 106.7], [10.801, 106.7], [10.801, 106.701]];
  const csv = measurementToCsv(coords, analyseMeasurement(coords, 'area', HCM), HCM);
  assert.ok(csv.startsWith('\ufeff'));
  const lines = csv.trim().split('\r\n'); // trim() also drops the byte order mark
  assert.equal(lines.length, 4);
  assert.match(lines[0], /^Đỉnh,X \(Bắc\) \(m\),Y \(Đông\) \(m\)/);
  assert.match(lines[1], /^1,1194\d{3}\.\d{3},60\d{4}\.\d{3},10\.800000000,106\.700000000,110\.\d{3},\d+\.\d{4},105\.75$/);
});
