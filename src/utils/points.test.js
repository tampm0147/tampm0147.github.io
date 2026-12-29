import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFrame, wgs84ToVn2000 } from '../data/vn2000.js';
import { splitRow, toCsv } from './csv.js';
import { mergePoints, nextCode, toMapPoints } from './pointList.js';
import { convertPoint, convertRows, parsePoints, summarize } from './points.js';

const HCM = resolveFrame({ provinceId: 'hcm' });
const pick = ({ code, first, second, error }) => (error ? [code, 'error'] : [code, first, second]);
const read = (text, options) => parsePoints(text, options).rows.map(pick);

test('delimiters and number notations can differ from line to line', () => {
  const text = [
    'A1, 1195420.500, 605120.300',
    'A2 1195600.250 605300.800',
    'A3\t1195420,500\t605120,300',
    'A4; 1.195.850,120; 605.050,450',
    'A5 1195420,500 605120,300',
    '"Mốc 6, cũ",1195420.5,605120.3',
    '  A7 ,  1195420.5 ,605120.3  ',
  ].join('\r\n');
  assert.deepEqual(read(text, { system: 'vn2000' }), [
    ['A1', 1195420.5, 605120.3],
    ['A2', 1195600.25, 605300.8],
    ['A3', 1195420.5, 605120.3],
    ['A4', 1195850.12, 605050.45],
    ['A5', 1195420.5, 605120.3],
    ['Mốc 6, cũ', 1195420.5, 605120.3],
    ['A7', 1195420.5, 605120.3],
  ]);
});

test('no line disappears: every one is a title, a point or an explained error', () => {
  const text = 'STT, X, Y\n\nA1, 1195420.5, 605120.3\nA2, 1195600.25\nA3, 1195420abc, 605120.3\nA4, , 605120.3\nchỉ có chữ\n';
  const { header, rows } = parsePoints(text, { system: 'vn2000' });
  assert.equal(header.line, 1);
  assert.deepEqual(rows.map((r) => [r.line, r.error]), [
    [3, null],
    [4, 'Thiếu cột: cần mã điểm, X (Bắc), Y (Đông)'],
    [5, 'X (Bắc) không đọc được: “1195420abc”'],
    [6, 'X (Bắc) không đọc được: “”'],
    [7, 'X (Bắc) không đọc được: “có”'],
  ]);
});

test('a bare pair of numbers is a point without a code', () => {
  assert.deepEqual(read('1195420.5, 605120.3\n1195420,5 605120,3', { system: 'vn2000' }), [
    ['Dòng 1', 1195420.5, 605120.3],
    ['Dòng 2', 1195420.5, 605120.3],
  ]);
});

test('height and note are carried along', () => {
  const [a, b, c] = parsePoints('A1,1195420.5,605120.3,4.25,cột mốc\nA2,1195420.5,605120.3,cây\nA3,1195420.5,605120.3').rows;
  assert.deepEqual([a.h, a.note, b.h, b.note, c.h, c.note], [4.25, 'cột mốc', null, 'cây', null, '']);
});

test('columns are found by their title, in any order', () => {
  assert.deepEqual(read('Tên điểm;Y (Đông);X (Bắc)\nA1;605120.3;1195420.5'), [['A1', 1195420.5, 605120.3]]);
  assert.deepEqual(read('stt,ten diem,Easting,Northing\n1,A1,605120.3,1195420.5'), [['A1', 1195420.5, 605120.3]]);
  assert.deepEqual(read('id,lon,lat\nA1,106.7,10.8'), [['A1', 10.8, 106.7]]);
  assert.deepEqual(read('id,X,Y\nA1,106.7,10.8'), [['A1', 10.8, 106.7]], 'QGIS: X is the longitude');
});

test('metres and degrees are told apart', () => {
  assert.equal(parsePoints('A1,1195420.5,605120.3').system, 'vn2000');
  assert.equal(parsePoints('A1,10.8,106.7').system, 'wgs84');
  assert.equal(parsePoints('').system, 'wgs84');
});

test('conversion explains what is wrong with a point', () => {
  const status = (first, second, system, extra) => {
    const { status: s, message } = convertPoint({ first, second, ...extra }, system, HCM);
    return [s, message];
  };
  assert.deepEqual(status(1195420.5, 605120.3, 'vn2000'), ['ok', '']);
  assert.match(status(605120.3, 1195420.5, 'vn2000')[1], /X và Y bị đảo/);
  assert.match(status(106.7, 10.8, 'wgs84')[1], /vĩ độ và kinh độ bị đảo/);
  assert.match(status(1195420.5, 605120.3, 'wgs84')[1], /là mét/);
  assert.match(status(10.8, 106.7, 'vn2000')[1], /là độ/);
  assert.match(status(48.8, 2.3, 'wgs84')[1], /ngoài Việt Nam/);
  assert.match(status(1195420.5, 605120.3, 'vn2000', { ktt: 107.75 })[1], /File ghi KTT 107.75°/);
  const [daNang, message] = status(16.05, 108.2, 'wgs84');
  assert.equal(daNang, 'warn');
  assert.match(message, /Cách KTT 2\.45°/);
});

test('exchanged columns can be put right', () => {
  const text = 'A1,605120.3,1195420.5\nA2,605300.8,1195600.25';
  const wrong = summarize(convertRows(parsePoints(text, { system: 'vn2000' }), HCM));
  assert.deepEqual(wrong, { total: 2, ok: 0, warn: 0, error: 2, swapped: 2 });
  const right = summarize(convertRows(parsePoints(text, { system: 'vn2000', swap: true }), HCM));
  assert.deepEqual(right, { total: 2, ok: 2, warn: 0, error: 0, swapped: 0 });
});

test('an exported file reads back as the same points', () => {
  const columns = [
    { title: 'Mã điểm', get: (p) => p.code },
    { title: 'X (Bắc) (m)', get: (p) => p.x, digits: 3 },
    { title: 'Y (Đông) (m)', get: (p) => p.y, digits: 3 },
    { title: 'Vĩ độ WGS-84', get: (p) => p.lat, digits: 7 },
    { title: 'Kinh độ WGS-84', get: (p) => p.lon, digits: 7 },
    { title: 'H (m)', get: (p) => p.h, digits: 3 },
    { title: 'KTT (độ)', get: (p) => p.ktt, digits: 2 },
    { title: 'Ghi chú', get: (p) => p.note },
  ];
  const points = [
    { code: 'A1', lat: 10.801542, lon: 106.657821, h: 4.25, ktt: 105.75, note: 'cũ, "gãy"' },
    { code: '-2', lat: 10.776889, lon: 106.700806, h: null, ktt: 105.75, note: '=cũ' },
  ].map((p) => ({ ...p, ...wgs84ToVn2000(p.lat, p.lon, HCM.ktt) }));

  for (const decimalComma of [false, true]) {
    const csv = toCsv(columns, points, { decimalComma });
    assert.ok(csv.startsWith('\ufeff'), 'Excel needs the byte order mark');
    const wgs = parsePoints(csv);
    assert.equal(wgs.system, 'wgs84', 'degrees do not depend on the meridian');
    const vn = parsePoints(csv, { system: 'vn2000' });
    points.forEach((p, i) => {
      assert.deepEqual(pick(wgs.rows[i]), [p.code, p.lat, p.lon]);
      assert.deepEqual(pick(vn.rows[i]), [p.code, p.x, p.y]);
      assert.deepEqual([wgs.rows[i].h, wgs.rows[i].note, vn.rows[i].ktt], [p.h, p.note, 105.75]);
    });
  }
});

test('text cells cannot break the file or run as a formula', () => {
  const columns = [{ title: 'Mã', get: (p) => p.code }, { title: 'X', get: (p) => p.x, digits: 1 }];
  const csv = toCsv(columns, [{ code: '=1+1', x: 1 }, { code: 'a"b,c', x: NaN }]);
  assert.equal(csv, `\ufeffMã,X\r\n'=1+1,1.0\r\n"a""b,c",\r\n`);
  assert.deepEqual(splitRow('"a""b,c",', ','), ['a"b,c', '']);
});

test('the point list drops samples and never doubles a code', () => {
  const samples = [{ id: 's1', code: 'MAU-01', sample: true }];
  const first = mergePoints(samples, toMapPoints([{ code: 'A', lat: 1, lon: 1 }, { code: 'B', lat: 2, lon: 2 }]));
  assert.deepEqual([first.points.map((p) => p.code), first.replaced], [['A', 'B'], 0]);
  const second = mergePoints(first.points, toMapPoints([{ code: 'B', lat: 9, lon: 9 }, { code: 'C', lat: 3, lon: 3 }]));
  assert.deepEqual([second.points.map((p) => [p.code, p.lat]), second.replaced], [[['A', 1], ['B', 9], ['C', 3]], 1]);
  assert.equal(new Set(second.points.map((p) => p.id)).size, 3);
  assert.equal(nextCode([{ code: 'M1' }, { code: 'M3' }]), 'M2');
});

test('ten thousand lines are read and converted quickly', () => {
  const text = Array.from({ length: 10000 }, (_, i) => `P${i}, ${1190000 + i / 10}, ${600000 + i / 7}`).join('\n');
  const start = performance.now();
  const count = summarize(convertRows(parsePoints(text), HCM));
  assert.equal(count.ok, 10000);
  assert.ok(performance.now() - start < 2000);
});
