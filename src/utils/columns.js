import { normalizeText } from './text.js';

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

export const COLUMN_KINDS = Object.keys(TITLES);

// Index of the name that stands for the given kind of column, or -1
export function findTitle(names, kind) {
  const plain = names.map(normalizeText);
  for (const pattern of TITLES[kind]) {
    const index = plain.findIndex((name) => pattern.test(name));
    if (index >= 0) return index;
  }
  return -1;
}
