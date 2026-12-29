import { isInVietnam, scaleFactor, vn2000Measure, wgs84ToVn2000 } from '../data/vn2000.js';

const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));

function touches(a, b, c) {
  return (
    side(a, b, c) === 0 &&
    Math.min(a[0], b[0]) <= c[0] && c[0] <= Math.max(a[0], b[0]) &&
    Math.min(a[1], b[1]) <= c[1] && c[1] <= Math.max(a[1], b[1])
  );
}

const segmentsMeet = (a, b, c, d) =>
  (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) ||
  touches(a, b, c) || touches(a, b, d) || touches(c, d, a) || touches(c, d, b);

// Pairs of non-neighbouring sides that meet; side i runs from vertex i to the next one.
// The shoelace area of such a ring is meaningless: a figure eight comes out near zero.
export function findCrossings(ring) {
  const count = ring.length;
  const crossings = [];
  for (let i = 0; i < count; i++) {
    for (let j = i + 2; j < count; j++) {
      if (i === 0 && j === count - 1) continue; // neighbours across the closing vertex
      if (segmentsMeet(ring[i], ring[i + 1], ring[j], ring[(j + 1) % count])) crossings.push([i, j]);
    }
  }
  return crossings;
}

// Grid bearing from one point to another: clockwise from the X (north) axis, 0 to 360 degrees
export function gridBearing(from, to) {
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  return (angle + 360) % 360;
}

// Ground size of one screen pixel of a web map, i.e. how finely a click can be placed
export const metresPerPixel = (lat, zoom) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom;

// Measures on the VN-2000 plane and says when the figures must not be used.
//   coords  [[lat, lon], ...]
//   length  open line, or perimeter of the ring; null when unusable
//   area    null unless mode is 'area' and the ring is sound
export function analyseMeasurement(coords, mode, frame) {
  const missing = Math.max(0, (mode === 'area' ? 3 : 2) - coords.length);
  const vertices = coords.map(([lat, lon]) => wgs84ToVn2000(lat, lon, frame.ktt, frame.zone));
  const closed = mode === 'area' && missing === 0;
  const sides = vertices.slice(0, closed ? undefined : -1).map((from, i) => {
    const to = vertices[(i + 1) % vertices.length];
    return { length: Math.hypot(to.x - from.x, to.y - from.y), bearing: gridBearing(from, to) };
  });
  const result = { missing, vertices, sides, crossings: [], length: null, area: null, scale: null, issues: [] };
  if (missing) return result;

  if (!coords.every(([lat, lon]) => isInVietnam(lat, lon))) {
    result.issues.push({ level: 'error', text: 'Có đỉnh nằm ngoài Việt Nam, nơi VN-2000 không áp dụng.' });
    return result;
  }

  const { length, area } = vn2000Measure(coords, frame.ktt, frame.zone);
  result.length = closed ? sides.reduce((sum, item) => sum + item.length, 0) : length;
  if (closed) {
    result.crossings = findCrossings(vertices.map(({ x, y }) => [x, y]));
    if (result.crossings.length) {
      const name = (i) => `${i + 1}–${((i + 1) % coords.length) + 1}`;
      const [a, b] = result.crossings[0];
      result.issues.push({
        level: 'error',
        text: `Ranh tự cắt: cạnh ${name(a)} cắt cạnh ${name(b)}. Bỏ bớt đỉnh hoặc bấm lại theo đúng thứ tự.`,
      });
    } else if (area < 0.01) {
      result.issues.push({ level: 'error', text: 'Các đỉnh thẳng hàng, không tạo thành vùng.' });
    } else {
      result.area = area;
    }
  }

  const middle = [0, 1].map((k) => coords.reduce((sum, point) => sum + point[k], 0) / coords.length);
  result.scale = scaleFactor(middle[0], middle[1], frame.ktt, frame.zone);
  const offset = Math.max(...coords.map(([, lon]) => Math.abs(lon - frame.ktt)));
  if (offset > frame.zone / 2) {
    const perKm = Math.abs(result.scale - 1) * 1000;
    result.issues.push({
      level: 'warn',
      text: `Vùng đo cách KTT ${offset.toFixed(2)}°, vượt nửa múi ${frame.zone}°. Chiều dài trên mặt phẳng ${
        result.scale > 1 ? 'dài' : 'ngắn'
      } hơn thực tế khoảng ${perKm.toFixed(2)} m mỗi km. Nên chọn KTT của đúng tỉnh.`,
    });
  }
  return result;
}
