import { isInVietnam, meridianFromEpsg, vn2000ToWgs84 } from '../data/vn2000.js';
import { findTitle } from './columns.js';
import { parseNumber } from './numbers.js';

// How deeply the coordinates of each geometry type are nested
const DEPTH = { Point: 0, MultiPoint: 1, LineString: 1, MultiLineString: 2, Polygon: 2, MultiPolygon: 3 };

function* geometriesOf(node) {
  const type = node?.type;
  if (type === 'FeatureCollection') for (const feature of node.features ?? []) yield* geometriesOf(feature);
  else if (type === 'Feature') {
    if (node.geometry) yield* geometriesOf(node.geometry);
  } else if (type === 'GeometryCollection') for (const part of node.geometries ?? []) yield* geometriesOf(part);
  else if (Object.hasOwn(DEPTH, type ?? '')) yield node;
  else throw new Error(type ? `Loại đối tượng “${type}” không có trong chuẩn GeoJSON.` : 'File không phải GeoJSON: thiếu trường type.');
}

function* positionsOf(coordinates, depth) {
  if (!Array.isArray(coordinates)) throw new Error('GeoJSON có đối tượng thiếu tọa độ.');
  if (depth === 0) {
    if (!Number.isFinite(coordinates[0]) || !Number.isFinite(coordinates[1])) {
      throw new Error('GeoJSON có tọa độ không phải là số.');
    }
    yield coordinates;
  } else for (const part of coordinates) yield* positionsOf(part, depth - 1);
}

// Checks a file before anything is drawn. Throws an Error with a message for the user.
//   units   'degrees' (as the standard requires) or 'metres' (a projected system, to be converted)
//   source  { ktt, zone } when the file names a VN-2000 system
export function readGeoJson(text) {
  let data;
  try {
    data = JSON.parse(String(text).replace(/^\ufeff/, ''));
  } catch {
    throw new Error('File không phải JSON hợp lệ.');
  }

  const counts = { points: 0, lines: 0, polygons: 0 };
  let [maxX, maxY] = [0, 0];
  for (const { type, coordinates } of geometriesOf(data)) {
    for (const [x, y] of positionsOf(coordinates, DEPTH[type])) {
      maxX = Math.max(maxX, Math.abs(x));
      maxY = Math.max(maxY, Math.abs(y));
    }
    counts[type.endsWith('Point') ? 'points' : type.endsWith('Polygon') ? 'polygons' : 'lines'] += 1;
  }
  if (!counts.points && !counts.lines && !counts.polygons) throw new Error('File không có đối tượng nào để vẽ.');

  const code = /(?:EPSG)\D*(\d+)$/i.exec(data.crs?.properties?.name ?? '')?.[1];
  const source = code ? meridianFromEpsg(code) : null;
  const degrees = maxX <= 180 && maxY <= 90;
  if (!degrees && maxX <= 180 && maxY <= 180) {
    throw new Error('Tọa độ bị đảo: GeoJSON ghi [kinh độ, vĩ độ], file này ghi ngược lại.');
  }
  if (!degrees && code && !source) throw new Error(`File dùng hệ EPSG:${code}. Trang này chỉ đọc WGS-84 và VN-2000.`);
  return { data, counts, units: degrees ? 'degrees' : 'metres', source };
}

// South-west and north-east corners, to zoom to
export function geoJsonCorners(data) {
  const corners = [{ lat: 90, lon: 180 }, { lat: -90, lon: -180 }];
  for (const { type, coordinates } of geometriesOf(data)) {
    for (const [lon, lat] of positionsOf(coordinates, DEPTH[type])) {
      corners[0] = { lat: Math.min(corners[0].lat, lat), lon: Math.min(corners[0].lon, lon) };
      corners[1] = { lat: Math.max(corners[1].lat, lat), lon: Math.max(corners[1].lon, lon) };
    }
  }
  return corners;
}

const mapPositions = (coordinates, depth, convert) =>
  depth === 0 ? convert(coordinates) : coordinates.map((part) => mapPositions(part, depth - 1, convert));

function mapGeometries(node, convert) {
  if (node.features) return { ...node, features: node.features.map((feature) => mapGeometries(feature, convert)) };
  if (node.geometries) return { ...node, geometries: node.geometries.map((part) => mapGeometries(part, convert)) };
  if (node.type === 'Feature') return { ...node, geometry: node.geometry && mapGeometries(node.geometry, convert) };
  return { ...node, coordinates: mapPositions(node.coordinates, DEPTH[node.type], convert) };
}

// Turns [east, north] metres into the [longitude, latitude] the standard asks for
export function metresToDegrees(data, frame) {
  const { crs, ...rest } = data; // the old crs member would no longer be true
  return mapGeometries(rest, ([east, north]) => {
    const { lat, lon } = vn2000ToWgs84(north, east, frame.ktt, frame.zone);
    if (!isInVietnam(lat, lon)) {
      throw new Error(
        isInVietnam(...Object.values(vn2000ToWgs84(east, north, frame.ktt, frame.zone)))
          ? 'Tọa độ bị đảo: GeoJSON ghi [Y Đông, X Bắc], file này ghi ngược lại.'
          : `Đọc theo KTT ${frame.ktt}° thì đối tượng nằm ngoài Việt Nam. Kiểm tra lại hệ tọa độ của file.`
      );
    }
    return [lon, lat];
  });
}

// Control points of a file that holds nothing but points
export function pointsFromGeoJson(data) {
  const features = data.features ?? [data.type === 'Feature' ? data : { geometry: data, properties: {} }];
  return features
    .filter((feature) => feature.geometry)
    .flatMap(({ geometry, properties }, index) => {
      const names = Object.keys(properties ?? {});
      const value = (kind) => properties?.[names[findTitle(names, kind)]] ?? '';
      const places = [...geometriesOf(geometry)].flatMap(({ type, coordinates }) => [...positionsOf(coordinates, DEPTH[type])]);
      return places.map(([lon, lat], part) => ({
        code: String(value('code') || `Điểm ${index + 1}`) + (places.length > 1 ? `.${part + 1}` : ''),
        lat,
        lon,
        h: parseNumber(value('h')),
        note: String(value('note')),
      }));
    });
}

const round = (value) => Number(value.toFixed(9)); // 0.1 mm, so that metres read back unchanged
const collection = (features) => ({ type: 'FeatureCollection', features });

// Heights stay a property: a third coordinate would mean height above the WGS-84 ellipsoid,
// which a levelled height is not.
export function pointsToGeoJson(points, frame) {
  return collection(
    points.map(({ code, lat, lon, x, y, h, note }) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [round(lon), round(lat)] },
      properties: { code, x_vn2000: x, y_vn2000: y, ktt: frame.ktt, mui: frame.zone, h: h ?? null, note: note || null },
    }))
  );
}

export function measurementToGeoJson(coords, { area, length }, frame) {
  const line = coords.map(([lat, lon]) => [round(lon), round(lat)]);
  const properties = { chieu_dai_m: Number(length.toFixed(3)), ktt: frame.ktt, mui: frame.zone };
  if (area === null) {
    return collection([{ type: 'Feature', geometry: { type: 'LineString', coordinates: line }, properties }]);
  }
  const twiceArea = line.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = line[(i + 1) % line.length];
    return sum + x * nextY - nextX * y;
  }, 0);
  const ring = twiceArea < 0 ? line.toReversed() : line; // the standard wants outer rings counterclockwise
  return collection([
    {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] },
      properties: { dien_tich_m2: Number(area.toFixed(2)), chu_vi_m: properties.chieu_dai_m, ktt: frame.ktt, mui: frame.zone },
    },
  ]);
}
