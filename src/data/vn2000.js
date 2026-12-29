import proj4 from 'proj4';

// Central meridians (KTT) of the 63 provinces as they were before 01/07/2025:
// circular 973/2001/TT-TCĐC, table 4
export const VN2000_PROVINCES = [
  { id: 'hcm', name: 'TP. Hồ Chí Minh', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'hn', name: 'Hà Nội', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'dn', name: 'Đà Nẵng', ktt: 107.75, kttStr: "107°45'", zone3: true },
  { id: 'hp', name: 'Hải Phòng', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'ct', name: 'Cần Thơ', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'bd', name: 'Bình Dương', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'dongnai', name: 'Đồng Nai', ktt: 107.75, kttStr: "107°45'", zone3: true },
  { id: 'brvt', name: 'Bà Rịa - Vũng Tàu', ktt: 107.75, kttStr: "107°45'", zone3: true },
  { id: 'longan', name: 'Long An', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'tiengiang', name: 'Tiền Giang', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'bentre', name: 'Bến Tre', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'travinh', name: 'Trà Vinh', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'vinhlong', name: 'Vĩnh Long', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'dongthap', name: 'Đồng Tháp', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'angiang', name: 'An Giang', ktt: 104.75, kttStr: "104°45'", zone3: true },
  { id: 'kiengiang', name: 'Kiên Giang', ktt: 104.5, kttStr: "104°30'", zone3: true },
  { id: 'haugiang', name: 'Hậu Giang', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'soctrang', name: 'Sóc Trăng', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'baclieu', name: 'Bạc Liêu', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'camau', name: 'Cà Mau', ktt: 104.5, kttStr: "104°30'", zone3: true },
  { id: 'tayninh', name: 'Tây Ninh', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'binhphuoc', name: 'Bình Phước', ktt: 106.25, kttStr: "106°15'", zone3: true },
  { id: 'lamdong', name: 'Lâm Đồng', ktt: 107.75, kttStr: "107°45'", zone3: true },
  { id: 'daklak', name: 'Đắk Lắk', ktt: 108.5, kttStr: "108°30'", zone3: true },
  { id: 'daknong', name: 'Đắk Nông', ktt: 108.5, kttStr: "108°30'", zone3: true },
  { id: 'gialai', name: 'Gia Lai', ktt: 108.5, kttStr: "108°30'", zone3: true },
  { id: 'kontum', name: 'Kon Tum', ktt: 107.5, kttStr: "107°30'", zone3: true },
  { id: 'khanhhoa', name: 'Khánh Hòa', ktt: 108.25, kttStr: "108°15'", zone3: true },
  { id: 'ninhthuan', name: 'Ninh Thuận', ktt: 108.25, kttStr: "108°15'", zone3: true },
  { id: 'binhthuan', name: 'Bình Thuận', ktt: 108.5, kttStr: "108°30'", zone3: true },
  { id: 'phuyen', name: 'Phú Yên', ktt: 108.5, kttStr: "108°30'", zone3: true },
  { id: 'binhdinh', name: 'Bình Định', ktt: 108.25, kttStr: "108°15'", zone3: true },
  { id: 'quangngai', name: 'Quảng Ngãi', ktt: 108.0, kttStr: "108°00'", zone3: true },
  { id: 'quangnam', name: 'Quảng Nam', ktt: 107.75, kttStr: "107°45'", zone3: true },
  { id: 'hue', name: 'Thừa Thiên Huế', ktt: 107.0, kttStr: "107°00'", zone3: true },
  { id: 'quangtri', name: 'Quảng Trị', ktt: 106.25, kttStr: "106°15'", zone3: true },
  { id: 'quangbinh', name: 'Quảng Bình', ktt: 106.0, kttStr: "106°00'", zone3: true },
  { id: 'hatinh', name: 'Hà Tĩnh', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'nghean', name: 'Nghệ An', ktt: 104.75, kttStr: "104°45'", zone3: true },
  { id: 'thanhhoa', name: 'Thanh Hóa', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'ninhbinh', name: 'Ninh Bình', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'namdinh', name: 'Nam Định', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'thaibinh', name: 'Thái Bình', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'hanam', name: 'Hà Nam', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'hungyen', name: 'Hưng Yên', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'haiduong', name: 'Hải Dương', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'bacninh', name: 'Bắc Ninh', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'bacgiang', name: 'Bắc Giang', ktt: 107.0, kttStr: "107°00'", zone3: true },
  { id: 'vinhphuc', name: 'Vĩnh Phúc', ktt: 105.0, kttStr: "105°00'", zone3: true },
  { id: 'phutho', name: 'Phú Thọ', ktt: 104.75, kttStr: "104°45'", zone3: true },
  { id: 'thainguyen', name: 'Thái Nguyên', ktt: 106.5, kttStr: "106°30'", zone3: true },
  { id: 'quangninh', name: 'Quảng Ninh', ktt: 107.75, kttStr: "107°45'", zone3: true },
  { id: 'langson', name: 'Lạng Sơn', ktt: 107.25, kttStr: "107°15'", zone3: true },
  { id: 'caobang', name: 'Cao Bằng', ktt: 105.75, kttStr: "105°45'", zone3: true },
  { id: 'backan', name: 'Bắc Kạn', ktt: 106.5, kttStr: "106°30'", zone3: true },
  { id: 'tuyenquang', name: 'Tuyên Quang', ktt: 106.0, kttStr: "106°00'", zone3: true },
  { id: 'hagiang', name: 'Hà Giang', ktt: 105.5, kttStr: "105°30'", zone3: true },
  { id: 'laocai', name: 'Lào Cai', ktt: 104.75, kttStr: "104°45'", zone3: true },
  { id: 'yenbai', name: 'Yên Bái', ktt: 104.75, kttStr: "104°45'", zone3: true },
  { id: 'sonla', name: 'Sơn La', ktt: 104.0, kttStr: "104°00'", zone3: true },
  { id: 'dienbien', name: 'Điện Biên', ktt: 103.0, kttStr: "103°00'", zone3: true },
  { id: 'laichau', name: 'Lai Châu', ktt: 103.0, kttStr: "103°00'", zone3: true },
  { id: 'hoabinh', name: 'Hòa Bình', ktt: 106.0, kttStr: "106°00'", zone3: true },
];

// The 6° zones used by small-scale topographic maps
export const ZONE6_MERIDIANS = [
  { ktt: 105, label: 'Múi 6° số 48, KTT 105°' },
  { ktt: 111, label: 'Múi 6° số 49, KTT 111°' },
  { ktt: 117, label: 'Múi 6° số 50, KTT 117°' },
];

// EPSG codes of the VN-2000 projected systems, so that the same system can be chosen in GIS
// software and recognised in imported files. 6° zone 50 has no code.
const EPSG_3 = {
  102: 5896, 103: 9205, 104: 9206, 104.5: 9207, 104.75: 9208, 105: 5897, 105.5: 9209, 105.75: 9210, 106: 9211,
  106.25: 9212, 106.5: 9213, 107: 9214, 107.25: 9215, 107.5: 9216, 107.75: 5899, 108: 5898, 108.25: 9217, 108.5: 9218,
};
const EPSG_6 = { 105: 3405, 111: 3406 };

export const epsgCode = (ktt, zone) => (zone === 3 ? EPSG_3 : EPSG_6)[ktt] ?? null;

export function meridianFromEpsg(code) {
  for (const [zone, table] of [[3, EPSG_3], [6, EPSG_6]]) {
    const entry = Object.entries(table).find(([, value]) => value === Number(code));
    if (entry) return { ktt: Number(entry[0]), zone };
  }
  return null;
}

// Everything about the projection behind a { provinceId, zone6Ktt } choice (see workspace.js)
export function resolveFrame({ provinceId, zone6Ktt }) {
  const province = VN2000_PROVINCES.find((item) => item.id === provinceId) ?? VN2000_PROVINCES[0];
  const zone = zone6Ktt ? 6 : 3;
  const ktt = zone6Ktt ?? province.ktt;
  return {
    ktt,
    zone,
    k0: zone === 3 ? 0.9999 : 0.9996,
    kttStr: zone === 3 ? province.kttStr : `${ktt}°00'`,
    name: zone === 3 ? province.name : `Múi 6° KTT ${ktt}°`,
    epsg: epsgCode(ktt, zone),
  };
}

// VN-2000 Transverse Mercator. The official rotations (EPSG:6960) turn the axes, while +towgs84
// turns the position vector, hence the three reversed signs.
export function getVN2000ProjDef(ktt, zone = 3) {
  const scale = zone === 3 ? 0.9999 : 0.9996;
  return `+proj=tmerc +lat_0=0 +lon_0=${ktt} +k=${scale} +x_0=500000 +y_0=0 +ellps=WGS84 +towgs84=-191.90441429,-39.30318279,-111.45032835,0.00928836,-0.01975479,0.00427372,0.252906278 +units=m +no_defs`;
}

const converters = new Map();

function converterFor(ktt, zone) {
  const key = `${zone}/${ktt}`;
  if (!converters.has(key)) converters.set(key, proj4(getVN2000ProjDef(ktt, zone), 'EPSG:4326'));
  return converters.get(key);
}

// Box around the mainland, Hoàng Sa and Trường Sa
export const isInVietnam = (lat, lon) => lat >= 6.5 && lat <= 24 && lon >= 102 && lon <= 117.5;

// VN-2000 (X north, Y east) to WGS-84. proj4 takes [easting, northing], that is [Y, X].
export function vn2000ToWgs84(x, y, ktt, zone = 3) {
  const input = [Number(y), Number(x)];
  if (!input.every(Number.isFinite)) return { lat: NaN, lon: NaN, isValid: false };
  const [lon, lat] = converterFor(ktt, zone).forward(input);
  return { lat: Number(lat.toFixed(10)), lon: Number(lon.toFixed(10)), isValid: isInVietnam(lat, lon) };
}

// WGS-84 to VN-2000 (X north, Y east)
export function wgs84ToVn2000(lat, lon, ktt, zone = 3) {
  const input = [Number(lon), Number(lat)];
  if (!input.every(Number.isFinite)) return { x: NaN, y: NaN, isValid: false };
  const [y, x] = converterFor(ktt, zone).inverse(input);
  return { x: Number(x.toFixed(3)), y: Number(y.toFixed(3)), isValid: isInVietnam(input[1], input[0]) };
}

// Length of the line through [lat, lon] points and area of the ring they close, on the plane
export function vn2000Measure(coords, ktt, zone = 3) {
  const points = coords.map(([lat, lon]) => wgs84ToVn2000(lat, lon, ktt, zone));
  let length = 0;
  let doubleArea = 0;
  points.forEach((p, i) => {
    const next = points[(i + 1) % points.length];
    if (i < points.length - 1) length += Math.hypot(next.x - p.x, next.y - p.y);
    doubleArea += p.x * next.y - next.x * p.y;
  });
  return { length, area: Math.abs(doubleArea) / 2 };
}

// Point scale factor of the projection: a length on the plane divided by the one on the ellipsoid
export function scaleFactor(lat, lon, ktt, zone = 3) {
  const rad = Math.PI / 180;
  const e2 = 0.0066943799901413165; // WGS-84
  const ep2 = e2 / (1 - e2);
  const cos = Math.cos(lat * rad);
  const T = Math.tan(lat * rad) ** 2;
  const C = ep2 * cos ** 2;
  const A = (lon - ktt) * rad * cos;
  const series =
    1 +
    ((1 + C) * A ** 2) / 2 +
    ((5 - 4 * T + 42 * C + 13 * C ** 2 - 28 * ep2) * A ** 4) / 24 +
    ((61 - 148 * T + 16 * T ** 2) * A ** 6) / 720;
  return (zone === 3 ? 0.9999 : 0.9996) * series;
}
