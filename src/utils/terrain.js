import Delaunator from 'delaunator';
import { findTitle } from './columns.js';
import { splitRow } from './csv.js';
import { parseNumber } from './numbers.js';
import { normalizeText } from './text.js';

// A surface is { name, simulated, east, north, height, triangles }: three arrays with one entry
// per point, and three point numbers per triangle.

// The built-in terrain: a sum of waves without unit, not a place
export function simulatedHeight(x, y) {
  const ridges = Math.sin(x * 0.12) * Math.cos(y * 0.12) * 5;
  const hills = Math.sin(x * 0.25 + 1.2) * Math.sin(-y * 0.25) * 2.5;
  const dome = Math.cos(Math.hypot(x, y) * 0.15) * 4;
  return (ridges + hills + dome + 6) * 0.8;
}

export const GRID_SIZE = 128;

export function simulatedSurface() {
  const count = GRID_SIZE ** 2;
  const [east, north, height] = [0, 1, 2].map(() => new Float64Array(count));
  const triangles = new Uint32Array((GRID_SIZE - 1) ** 2 * 6);
  for (let row = 0, t = 0; row < GRID_SIZE; row++) {
    for (let column = 0; column < GRID_SIZE; column++) {
      const i = row * GRID_SIZE + column;
      east[i] = -30 + (60 * column) / (GRID_SIZE - 1);
      north[i] = -30 + (60 * row) / (GRID_SIZE - 1);
      height[i] = simulatedHeight(east[i], north[i]);
      if (row === GRID_SIZE - 1 || column === GRID_SIZE - 1) continue;
      triangles.set([i, i + 1, i + GRID_SIZE + 1, i, i + GRID_SIZE + 1, i + GRID_SIZE], t);
      t += 6;
    }
  }
  return { name: 'Mặt mô phỏng', simulated: true, east, north, height, triangles };
}

const DELIMITERS = ['\t', ';', ',', ' '];
const isNumber = (cell) => parseNumber(cell) !== null;
// No ground is that high or low. GIS programs write such values where they have no data:
// -9999, -32768, and 1.70141E+38 in Surfer.
const isNoData = (z) => z <= -9999 || z > 9000;

// Finds the way a file is written from its first lines
function detectLayout(lines) {
  const sample = lines.slice(0, 40);
  const score = (delimiter) => sample.filter((line) => splitRow(line, delimiter).filter(isNumber).length >= 3).length;
  const delimiter = DELIMITERS.reduce((best, candidate) => (score(candidate) > score(best) ? candidate : best));
  const cells = sample.map((line) => splitRow(line, delimiter));
  const header = cells[0]?.length > 1 && !cells[0].some(isNumber) ? cells[0] : null;
  const rows = header ? cells.slice(1) : cells;

  // The first column is a point code when it is text, or counts 1, 2, 3, ...
  const first = rows.map((row) => row[0]);
  const wide = rows.filter((row) => row.length >= 4).length * 2 > rows.length;
  const counts = first.length > 2 && first.every((cell, i) => Number(cell) === Number(first[0]) + i);
  const hasCode = wide && (counts || first.filter((cell) => !isNumber(cell)).length * 2 > first.length);
  return { delimiter, header, rows, hasCode };
}

// In VN-2000 the north value is far larger than the east one; local systems give no hint
function guessOrder(rows, offset) {
  const votes = { north: 0, east: 0 };
  for (const row of rows) {
    const [a, b] = [parseNumber(row[offset]), parseNumber(row[offset + 1])];
    if (a >= 700_000 && a <= 2_700_000 && b >= 100_000 && b <= 900_000) votes.north += 1;
    if (b >= 700_000 && b <= 2_700_000 && a >= 100_000 && a <= 900_000) votes.east += 1;
  }
  if (votes.north === votes.east) return null;
  return votes.north > votes.east ? 'north' : 'east';
}

// Reads a list of points with heights.
//   order    'north' (X north, Y east, Z), 'east' (east first, as GIS and CAD write it) or 'auto'
//   hasCode  true when a point code comes first, or 'auto'
// Every line that is not used is counted, the first ones with their reason.
export function parseHeights(text, { order = 'auto', hasCode = 'auto' } = {}) {
  const lines = String(text).replace(/^\ufeff/, '').split(/\r\n|\n|\r/);
  const isData = (line) => line.trim() && !/^\s*(?:#|\/\/)/.test(line);
  const firstLines = [];
  for (let i = 0; i < lines.length && firstLines.length < 41; i++) if (isData(lines[i])) firstLines.push(lines[i]);
  if (/^\s*ncols\s/i.test(firstLines[0] ?? '')) {
    throw new Error('Đây là lưới ASCII của ESRI (ncols, nrows). Trang chỉ đọc danh sách điểm X, Y, Z.');
  }

  const layout = detectLayout(firstLines);
  const coded = hasCode === 'auto' ? layout.hasCode : hasCode;
  const offset = coded ? 1 : 0;
  let columns = null;
  let named = false; // titles such as "X (Bắc)" leave no doubt, a bare "X" does
  if (layout.header) {
    const [x, y, z] = ['x', 'y', 'h'].map((kind) => findTitle(layout.header, kind));
    if (x >= 0 && y >= 0 && z >= 0) {
      columns = [x, y, z];
      named = /\bbac\b|north/.test(normalizeText(layout.header[x])) && /\bdong\b|east/.test(normalizeText(layout.header[y]));
    }
  }
  const [firstColumn, secondColumn, heightColumn] = columns ?? [offset, offset + 1, offset + 2];
  const guess = guessOrder(layout.rows.map((row) => [row[firstColumn], row[secondColumn]]), 0);
  const usedOrder = order === 'auto' ? (guess ?? 'north') : order;
  const needed = Math.max(firstColumn, secondColumn, heightColumn) + 1;

  const [north, east, height] = [[], [], []];
  const problems = [];
  let [skipped, noData] = [0, 0];
  let headerPending = Boolean(layout.header);
  lines.forEach((line, index) => {
    if (!isData(line)) return;
    if (headerPending) {
      headerPending = false;
      return;
    }
    const cells = splitRow(line, layout.delimiter);
    const [a, b, z] = [firstColumn, secondColumn, heightColumn].map((i) => parseNumber(cells[i]));
    if (z !== null && isNoData(z)) {
      noData += 1;
      return;
    }
    if (a === null || b === null || z === null) {
      skipped += 1;
      if (problems.length < 5) {
        const reason = cells.length < needed ? `có ${cells.length} cột, cần ${needed}` : 'có ô không phải là số';
        problems.push({ line: index + 1, reason });
      }
      return;
    }
    north.push(usedOrder === 'north' ? a : b);
    east.push(usedOrder === 'north' ? b : a);
    height.push(z);
  });

  return {
    east: Float64Array.from(east),
    north: Float64Array.from(north),
    height: Float64Array.from(height),
    count: height.length,
    order: usedOrder,
    orderKnown: named || guess !== null,
    contradiction: guess !== null && guess !== usedOrder,
    hasCode: coded,
    skipped,
    noData,
    problems,
  };
}

const MAX_TIN_POINTS = 200_000;

// Joins the points to a triangulated surface (TIN) that passes through every one of them
export function surfaceFromPoints(points, name) {
  let { east, north, height } = points;
  const step = Math.ceil(points.count / MAX_TIN_POINTS);
  if (step > 1) {
    [east, north, height] = [east, north, height].map((values) => values.filter((_, i) => i % step === 0));
  }
  // Seven-digit coordinates lose their decimals on the graphics card, small offsets do not
  const [east0, north0] = [east[0] ?? 0, north[0] ?? 0];
  const flat = new Float64Array(east.length * 2);
  for (let i = 0; i < east.length; i++) {
    flat[2 * i] = east[i] - east0;
    flat[2 * i + 1] = north[i] - north0;
  }
  const triangles = east.length < 3 ? [] : new Delaunator(flat).triangles;
  if (!triangles.length) throw new Error('Cần ít nhất 3 điểm có tọa độ khác nhau và không thẳng hàng để dựng bề mặt.');
  const used = new Uint8Array(east.length);
  for (const i of triangles) used[i] = 1;
  return {
    name,
    simulated: false,
    east,
    north,
    height,
    triangles,
    thinned: step > 1 ? step : null,
    unused: used.reduce((sum, value) => sum + 1 - value, 0),
  };
}

export function heightStats(height) {
  let [min, max, sum] = [Infinity, -Infinity, 0];
  for (const value of height) {
    if (value < min) min = value;
    if (value > max) max = value;
    sum += value;
  }
  return { count: height.length, min, max, mean: sum / height.length, range: max - min };
}

export function boundsOf({ east, north, height }) {
  const [e, n, h] = [heightStats(east), heightStats(north), heightStats(height)];
  return { minE: e.min, maxE: e.max, minN: n.min, maxN: n.max, minH: h.min, maxH: h.max };
}

// Longest side of every triangle on the plane. Long ones bridge areas without any point.
export function longestSides({ east, north, triangles }) {
  const sides = new Float64Array(triangles.length / 3);
  for (let t = 0; t < sides.length; t++) {
    const [a, b, c] = [triangles[3 * t], triangles[3 * t + 1], triangles[3 * t + 2]];
    const side = (i, j) => Math.hypot(east[i] - east[j], north[i] - north[j]);
    sides[t] = Math.max(side(a, b), side(b, c), side(c, a));
  }
  return sides;
}

export const median = (values) => Float64Array.from(values).sort()[Math.floor(values.length / 2)];

export function dropLongTriangles(triangles, sides, limit) {
  return triangles.filter((_, i) => sides[Math.floor(i / 3)] <= limit);
}

// Cuts the surface with a vertical plane.
//   axis   'ew': from west to east at north = value; 'ns': from south to north at east = value
//   returns lines of [distance from the west or south edge, height]; a gap starts a new line
export function sectionThrough({ east, north, height, triangles }, axis, value) {
  const [along, across] = axis === 'ew' ? [east, north] : [north, east];
  let start = Infinity;
  for (const position of along) if (position < start) start = position;
  const segments = [];
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
    const above = corners.map((i) => across[i] >= value);
    if (above[0] === above[1] && above[1] === above[2]) continue;
    const cut = [];
    for (let k = 0; k < 3; k++) {
      const [i, j] = [corners[k], corners[(k + 1) % 3]];
      if (above[k] === above[(k + 1) % 3]) continue;
      const ratio = (value - across[i]) / (across[j] - across[i]);
      cut.push([along[i] + ratio * (along[j] - along[i]) - start, height[i] + ratio * (height[j] - height[i])]);
    }
    if (cut[0][0] > cut[1][0]) cut.reverse();
    if (cut[1][0] > cut[0][0]) segments.push(cut);
  }
  segments.sort((a, b) => a[0][0] - b[0][0]);
  const lines = [];
  let end = 0;
  for (const [from, to] of segments) {
    if (!lines.length || from[0] - end > 1e-6 * Math.max(1, end)) lines.push([from]);
    lines.at(-1).push(to);
    end = to[0];
  }
  return lines;
}

// Height of a section at a distance, or null in a gap
export function heightAt(lines, distance) {
  const line = lines.find((points) => distance >= points[0][0] && distance <= points.at(-1)[0]);
  if (!line) return null;
  const i = Math.max(1, line.findIndex(([d]) => d >= distance));
  const [[d0, h0], [d1, h1]] = [line[i - 1], line[i]];
  return d1 === d0 ? h1 : h0 + ((distance - d0) / (d1 - d0)) * (h1 - h0);
}

// Round axis values: 1, 2 or 5 times a power of ten apart
export function niceStep(span, count) {
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  return power * ([1, 2, 5, 10].find((factor) => factor * power >= raw * 0.999) ?? 10);
}

export function ticks(min, max, count) {
  const step = niceStep(max - min, count);
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  const digits = Math.max(0, -Math.floor(Math.log10(step)));
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toFixed(digits)));
}

// A made-up survey for trying the tool: scattered points on the simulated terrain, in a local
// system that starts at 1000, 1000
export function exampleFile(count = 400) {
  const rows = ['# Dữ liệu thử sinh bằng hàm mô phỏng, không phải số liệu đo', 'Mã điểm,X (Bắc),Y (Đông),Z'];
  for (let i = 0; i < count; i++) {
    // Low-discrepancy sequence: evenly scattered, the same on every visit
    const x = ((i + 0.5) * 0.7548776662466927) % 1;
    const y = ((i + 0.5) * 0.5698402909980532) % 1;
    const z = 12 + simulatedHeight(y * 60 - 30, x * 60 - 30) * 0.8;
    rows.push(`P${i + 1},${(1000 + x * 300).toFixed(3)},${(1000 + y * 300).toFixed(3)},${z.toFixed(3)}`);
  }
  return rows.join('\n');
}
