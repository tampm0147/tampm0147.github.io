import { isInVietnam, vn2000ToWgs84, wgs84ToVn2000 } from '../data/vn2000.js';
import { splitRow } from './csv.js';
import { parseNumber } from './numbers.js';
import { normalizeText } from './text.js';

// first/second hold X (north), Y (east) in VN-2000 and latitude, longitude in WGS-84
export const SYSTEMS = {
  vn2000: { first: 'X (Bắc)', second: 'Y (Đông)' },
  wgs84: { first: 'Vĩ độ', second: 'Kinh độ' },
};

const DELIMITERS = ['\t', ';', ',', ' '];

// Column titles as they appear in our own exports and in common survey files, without accents
const TITLES = {
  code: [/^(ma|ten|name|point|code|id|diem|so hieu)\b/, /^stt\b/],
  x: [/(^|\W)x(\W|$)|\bbac\b|north/],
  y: [/(^|\W)y(\W|$)|\bdong\b|east/],
  lat: [/\blat|\bvi do\b/],
  lon: [/\blon|\blng\b|\bkinh do\b/],
  h: [/(^|\W)[hz](\W|$)|\bcao do\b|\bdo cao\b|elev|height/],
  ktt: [/\bktt\b|kinh tuyen truc/],
  note: [/ghi chu|note|remark|mo ta/],
};

// Index of the name that stands for the given kind of column, or -1
export function findTitle(names, kind) {
  const plain = names.map(normalizeText);
  for (const pattern of TITLES[kind]) {
    const index = plain.findIndex((name) => pattern.test(name));
    if (index >= 0) return index;
  }
  return -1;
}

const readTitles = (cells) => Object.fromEntries(Object.keys(TITLES).map((kind) => [kind, findTitle(cells, kind)]));

const isTitleRow = (cells) => cells.length > 1 && cells.every((cell) => parseNumber(cell) === null);

const POSITIONAL = { code: 0, first: 1, second: 2, h: 3, note: 4, ktt: -1 };

const has = (...indexes) => indexes.every((index) => index >= 0);

function columnsFor(titles, system) {
  const { x, y, lat, lon } = titles;
  let pair = null;
  if (system === 'vn2000' && has(x, y)) pair = [x, y];
  if (system === 'wgs84' && has(lat, lon)) pair = [lat, lon];
  // GIS software names longitude X and latitude Y
  else if (system === 'wgs84' && has(x, y)) pair = [y, x];
  if (!pair) return POSITIONAL;
  return { code: titles.code, first: pair[0], second: pair[1], h: titles.h, note: titles.note, ktt: titles.ktt };
}

// The right delimiter is the one that leaves two readable coordinates: "A1 1195420,5 605120,3"
// contains commas, yet it is separated by spaces.
function splitPoint(line, columns) {
  const present = DELIMITERS.filter((delimiter) => line.trim().includes(delimiter));
  const attempts = present.map((delimiter) => {
    const cells = splitRow(line, delimiter);
    // Two bare numbers are a point without a code
    if (columns === POSITIONAL && cells.length === 2 && cells.every((cell) => parseNumber(cell) !== null)) {
      return { cells: ['', ...cells], readable: true };
    }
    const readable = [columns.first, columns.second].every((i) => parseNumber(cells[i]) !== null);
    return { cells, readable };
  });
  return (attempts.find((attempt) => attempt.readable) ?? attempts[0] ?? { cells: [line.trim()] }).cells;
}

// Reads "code, first, second[, H[, note]]" from pasted text or a file. Every non-empty line is
// accounted for: it becomes the title row, a point, or a row with an error.
//   system  'vn2000' | 'wgs84' | 'auto' (told apart by the titles or the size of the numbers)
//   swap    true when the two coordinate columns are the other way round
export function parsePoints(text, { system = 'auto', swap = false } = {}) {
  const lines = String(text ?? '')
    .replace(/^\ufeff/, '')
    .split(/\r\n|\n|\r/)
    .map((raw, index) => ({ line: index + 1, raw: raw.trim() }))
    .filter(({ raw }) => raw);

  let header = null;
  let titles = readTitles([]);
  if (lines.length) {
    const delimiter = DELIMITERS.find((candidate) => lines[0].raw.includes(candidate)) ?? ',';
    const cells = splitRow(lines[0].raw, delimiter);
    if (isTitleRow(cells)) {
      header = lines.shift();
      titles = readTitles(cells);
    }
  }

  let resolved = system;
  if (system === 'auto') {
    const guess = columnsFor(titles, 'vn2000');
    const metric = lines.slice(0, 50).filter(({ raw }) => {
      const cells = splitPoint(raw, guess);
      return [guess.first, guess.second].some((index) => Math.abs(parseNumber(cells[index]) ?? 0) > 1000);
    });
    const degrees = has(titles.lat, titles.lon) || metric.length * 2 <= Math.min(lines.length, 50);
    resolved = degrees ? 'wgs84' : 'vn2000';
  }

  const columns = columnsFor(titles, resolved);
  const rows = lines.map(({ line, raw }) => {
    const cells = splitPoint(raw, columns);
    const at = (index) => (index >= 0 ? (cells[index] ?? '') : '');
    const [a, b] = swap ? [columns.second, columns.first] : [columns.first, columns.second];
    const row = {
      line,
      raw,
      code: at(columns.code) || `Dòng ${line}`,
      first: parseNumber(at(a)),
      second: parseNumber(at(b)),
      h: parseNumber(at(columns.h)),
      ktt: parseNumber(at(columns.ktt)),
      note: [at(columns.note), parseNumber(at(columns.h)) === null ? at(columns.h) : ''].filter(Boolean).join(' '),
      error: null,
    };
    const labels = SYSTEMS[resolved];
    if (cells.length < 3) row.error = `Thiếu cột: cần mã điểm, ${labels.first}, ${labels.second}`;
    else if (row.first === null) row.error = `${labels.first} không đọc được: “${at(a)}”`;
    else if (row.second === null) row.error = `${labels.second} không đọc được: “${at(b)}”`;
    return row;
  });

  return { system: resolved, header, rows, duplicates: findDuplicates(rows) };
}

function findDuplicates(rows) {
  const seen = new Set();
  const repeated = new Set();
  for (const { code, error } of rows) {
    if (error) continue;
    if (seen.has(code)) repeated.add(code);
    seen.add(code);
  }
  return [...repeated];
}

// Northings and eastings of Vietnam barely overlap, so exchanged columns can be recognised
const looksSwapped = {
  vn2000: (x, y) => x >= 100_000 && x <= 900_000 && y >= 700_000 && y <= 2_700_000,
  wgs84: (lat, lon) => isInVietnam(lon, lat),
};

export const SWAP_HINT = {
  vn2000: 'Có vẻ X và Y bị đảo: X là hướng Bắc, Y là hướng Đông',
  wgs84: 'Có vẻ vĩ độ và kinh độ bị đảo',
};

// Computes the other system for one pair of coordinates and says what is suspicious about it.
//   status  'ok' | 'warn' (usable, worth a look) | 'error' (do not use)
export function convertPoint({ first, second, ktt: fileKtt = null }, system, frame) {
  const toWgs = system === 'vn2000';
  const result = toWgs
    ? { x: first, y: second, ...vn2000ToWgs84(first, second, frame.ktt, frame.zone) }
    : { lat: first, lon: second, ...wgs84ToVn2000(first, second, frame.ktt, frame.zone) };
  const { isValid, ...coordinates } = result;
  const done = (status, message = '', extra = {}) => ({ ...coordinates, status, message, ...extra });

  if (!isValid) {
    if (looksSwapped[system](first, second)) return done('error', SWAP_HINT[system], { swapped: true });
    if (!toWgs && Math.max(Math.abs(first), Math.abs(second)) > 360) {
      return done('error', 'Giá trị là mét, không phải độ: chọn chiều VN-2000 sang WGS-84');
    }
    if (toWgs && Math.max(Math.abs(first), Math.abs(second)) <= 180) {
      return done('error', 'Giá trị là độ, không phải mét: chọn chiều WGS-84 sang VN-2000');
    }
    return done('error', 'Nằm ngoài Việt Nam: kiểm tra tọa độ và kinh tuyến trục');
  }
  if (toWgs && fileKtt !== null && Math.abs(fileKtt - frame.ktt) > 1e-6) {
    return done('error', `File ghi KTT ${fileKtt}°, đang chọn KTT ${frame.ktt}°`);
  }
  const offset = Math.abs(coordinates.lon - frame.ktt);
  if (offset > frame.zone / 2) {
    return done('warn', `Cách KTT ${offset.toFixed(2)}°, vượt nửa múi ${frame.zone}°: có thể chọn nhầm tỉnh`);
  }
  return done('ok');
}

export function convertRows({ rows, system }, frame) {
  return rows.map((row) =>
    row.error
      ? { ...row, status: 'error', message: row.error }
      : { ...row, ...convertPoint(row, system, frame) }
  );
}

export function summarize(rows) {
  const count = { total: rows.length, ok: 0, warn: 0, error: 0, swapped: 0 };
  for (const row of rows) {
    count[row.status] += 1;
    if (row.swapped) count.swapped += 1;
  }
  return count;
}
