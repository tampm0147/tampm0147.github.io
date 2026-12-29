let lastId = 0;

// Turns converted rows, imported features or a map click into entries of the point list
export const toMapPoints = (items) =>
  items.map(({ code, lat, lon, h = null, note = '' }) => ({ id: ++lastId, code, lat, lon, h, note, sample: false }));

// Adds points to the list. The samples make way for real data, and a point with a known code
// replaces the old one, so that sending a corrected list twice leaves no doubles.
export function mergePoints(existing, incoming) {
  const codes = new Set(incoming.map((point) => point.code));
  const kept = existing.filter((point) => !point.sample && !codes.has(point.code));
  const replaced = existing.filter((point) => !point.sample && codes.has(point.code)).length;
  return { points: [...kept, ...incoming], replaced };
}

export function nextCode(points, prefix = 'M') {
  const used = new Set(points.map((point) => point.code));
  let number = 1;
  while (used.has(`${prefix}${number}`)) number += 1;
  return `${prefix}${number}`;
}
