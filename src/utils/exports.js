import { toCsv } from './csv.js';

// Columns of every point file the site writes. parsePoints() recognises these titles, so an
// exported file can be imported again.
export function pointColumns(frame, { status = false } = {}) {
  return [
    { title: 'Mã điểm', get: (p) => p.code },
    { title: 'X (Bắc) (m)', get: (p) => p.x, digits: 3 },
    { title: 'Y (Đông) (m)', get: (p) => p.y, digits: 3 },
    { title: 'Vĩ độ WGS-84', get: (p) => p.lat, digits: 9 },
    { title: 'Kinh độ WGS-84', get: (p) => p.lon, digits: 9 },
    { title: 'H (m)', get: (p) => p.h, digits: 3 },
    { title: 'KTT (độ)', get: () => frame.ktt, digits: 2 },
    { title: 'Múi (độ)', get: () => frame.zone, digits: 0 },
    ...(status ? [{ title: 'Kiểm tra', get: (p) => (p.status === 'ok' ? 'Hợp lệ' : p.message) }] : []),
    { title: 'Ghi chú', get: (p) => p.note },
  ];
}

export const pointsToCsv = (points, frame, options = {}) => toCsv(pointColumns(frame, options), points, options);

export function measurementToCsv(coords, { vertices, sides }, frame, options) {
  const rows = vertices.map((vertex, i) => ({ ...vertex, number: i + 1, lat: coords[i][0], lon: coords[i][1], ...sides[i] }));
  return toCsv(
    [
      { title: 'Đỉnh', get: (r) => r.number, digits: 0 },
      { title: 'X (Bắc) (m)', get: (r) => r.x, digits: 3 },
      { title: 'Y (Đông) (m)', get: (r) => r.y, digits: 3 },
      { title: 'Vĩ độ WGS-84', get: (r) => r.lat, digits: 9 },
      { title: 'Kinh độ WGS-84', get: (r) => r.lon, digits: 9 },
      { title: 'Cạnh tới đỉnh sau (m)', get: (r) => r.length, digits: 3 },
      { title: 'Góc định hướng (độ)', get: (r) => r.bearing, digits: 4 },
      { title: 'KTT (độ)', get: () => frame.ktt, digits: 2 },
    ],
    rows,
    options
  );
}

export function downloadText(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000); // some browsers start reading after click() returns
}

export const downloadCsv = (name, text) => downloadText(name, text, 'text/csv');
export const downloadGeoJson = (name, data) => downloadText(name, JSON.stringify(data, null, 2), 'application/geo+json');
