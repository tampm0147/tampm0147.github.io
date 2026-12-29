import test from 'node:test';
import assert from 'node:assert/strict';
import * as vn from './vn2000.js';

// Circular 973/2001/TT-TCĐC, table 4. Điện Biên, Đắk Nông and Hậu Giang were created in 2004
// and keep the meridian of their former province (same values in the EPSG registry).
const CENTRAL_MERIDIANS = {
  103: 'laichau dienbien',
  104: 'sonla',
  104.5: 'kiengiang camau',
  104.75: 'laocai yenbai nghean phutho angiang',
  105: 'hn hanam ninhbinh thanhhoa vinhphuc ct baclieu dongthap haugiang',
  105.5: 'bacninh hagiang hatinh haiduong hungyen namdinh soctrang tayninh thaibinh travinh vinhlong',
  105.75: 'hp hcm bentre bd caobang longan tiengiang',
  106: 'hoabinh quangbinh tuyenquang',
  106.25: 'binhphuoc quangtri',
  106.5: 'backan thainguyen',
  107: 'bacgiang hue',
  107.25: 'langson',
  107.5: 'kontum',
  107.75: 'quangninh dn quangnam brvt dongnai lamdong',
  108: 'quangngai',
  108.25: 'binhdinh khanhhoa ninhthuan',
  108.5: 'binhthuan daklak daknong gialai phuyen',
};

const assertClose = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: got ${actual}, expected ${expected}`);

test('all 63 provinces have the official central meridian', () => {
  const expected = {};
  for (const [ktt, ids] of Object.entries(CENTRAL_MERIDIANS)) {
    const minutes = String((ktt % 1) * 60).padStart(2, '0');
    for (const id of ids.split(' ')) expected[id] = [Number(ktt), `${Math.floor(ktt)}°${minutes}'`];
  }
  assert.deepEqual(Object.fromEntries(vn.VN2000_PROVINCES.map((p) => [p.id, [p.ktt, p.kttStr]])), expected);
  assert.equal(vn.VN2000_PROVINCES.length, 63);
});

test('WGS-84 to VN-2000 matches PROJ (EPSG:6960) in 3 and 6 degree zones', () => {
  // [lat, lon, central meridian, zone width, X, Y]
  const points = [
    [10.801542, 106.657821, 105.75, 3, 1194653.787, 599077.566],
    [21.0285, 105.8542, 105, 3, 2326345.312, 588591.944],
    [16.0544, 108.2022, 107.75, 3, 1775651.161, 548188.299],
    [10.801542, 106.657821, 105, 6, 1194639.072, 681054.498],
    [16.0544, 108.2022, 111, 6, 1777091.271, 200445.165],
  ];
  for (const [lat, lon, ktt, zone, x, y] of points) {
    const result = vn.wgs84ToVn2000(lat, lon, ktt, zone);
    assertClose(result.x, x, 0.002, `X at ${lat}, ${lon}`);
    assertClose(result.y, y, 0.002, `Y at ${lat}, ${lon}`);
  }
});

test('VN-2000 to WGS-84 matches published Cù Lao Chàm points', () => {
  // Vu Dinh Toan et al. (HUMG, 2014), WGS84/VN2000 for maritime surveying, tables 5 and 6
  const points = [
    [1761174, 577856, 15.922805386, 108.478992692],
    [1758900, 565678, 15.902608884, 108.365193432],
    [1763498, 581307, 15.943696019, 108.511302027],
  ];
  for (const [x, y, lat, lon] of points) {
    const result = vn.vn2000ToWgs84(x, y, 107.75);
    assertClose(result.lat, lat, 1e-7, `lat at ${x}, ${y}`);
    assertClose(result.lon, lon, 1e-7, `lon at ${x}, ${y}`);
  }
});

test('length and area of a 1 km VN-2000 square', () => {
  const [x, y, ktt] = [1195000, 605000, 105.75];
  const corners = [[x, y], [x + 1000, y], [x + 1000, y + 1000], [x, y + 1000]].map(([cx, cy]) => {
    const { lat, lon } = vn.vn2000ToWgs84(cx, cy, ktt);
    return [lat, lon];
  });
  const { length, area } = vn.vn2000Measure(corners, ktt);
  assertClose(length, 3000, 0.1, 'open line through 4 corners');
  assertClose(area, 1_000_000, 100, 'closed ring');
});

test('implausible coordinates are flagged', () => {
  assert.equal(vn.vn2000ToWgs84(605120.3, 1195420.5, 105.75).isValid, false, 'X and Y swapped');
  assert.equal(vn.wgs84ToVn2000(106.657821, 10.801542, 105.75).isValid, false, 'lat and lon swapped');
  assert.equal(vn.vn2000ToWgs84(1195420.5, 605120.3, 105.75).isValid, true, 'HCMC');
});

test('Hoàng Sa and Trường Sa are valid', () => {
  for (const [lat, lon, ktt] of [[16.83, 112.33, 111], [11.43, 114.33, 117]]) {
    const { x, y, isValid } = vn.wgs84ToVn2000(lat, lon, ktt, 6);
    assert.equal(isValid, true, `${lat}, ${lon}`);
    assert.equal(vn.vn2000ToWgs84(x, y, ktt, 6).isValid, true, `${x}, ${y}`);
  }
});
