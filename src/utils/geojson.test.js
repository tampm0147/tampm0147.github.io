import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFrame, wgs84ToVn2000 } from '../data/vn2000.js';
import { geoJsonCorners, measurementToGeoJson, metresToDegrees, pointsFromGeoJson, pointsToGeoJson, readGeoJson } from './geojson.js';

const HCM = resolveFrame({ provinceId: 'hcm' });
const read = (value) => readGeoJson(JSON.stringify(value));
const polygon = (ring, extra = {}) => ({
  type: 'FeatureCollection',
  ...extra,
  features: [{ type: 'Feature', properties: { ten: 'Thửa 1' }, geometry: { type: 'Polygon', coordinates: [ring] } }],
});

test('a standard file is recognised and counted', () => {
  const { units, counts, source } = read({
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [106.7, 10.8] } },
      { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: [[[106.7, 10.8], [106.8, 10.9]]] } },
      { type: 'Feature', properties: {}, geometry: null },
      { type: 'Feature', properties: {}, geometry: { type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [106, 10] }] } },
    ],
  });
  assert.deepEqual([units, counts, source], ['degrees', { points: 2, lines: 1, polygons: 0 }, null]);
});

test('the extent of a file covers all of its objects', () => {
  const file = polygon([[106.6, 10.7], [106.9, 10.8], [106.7, 11], [106.6, 10.7]]);
  file.features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [107, 10.75] } });
  assert.deepEqual(geoJsonCorners(file), [{ lat: 10.7, lon: 106.6 }, { lat: 11, lon: 107 }]);
});

test('unusable files are refused with a reason', () => {
  const cases = [
    ['{', /không phải JSON/],
    ['{"a":1}', /thiếu trường type/],
    ['null', /thiếu trường type/],
    ['{"type":"Topology"}', /“Topology” không có trong chuẩn/],
    ['{"type":"FeatureCollection","features":[]}', /không có đối tượng nào/],
    ['{"type":"Point","coordinates":["a",1]}', /không phải là số/],
    ['{"type":"Point"}', /thiếu tọa độ/],
    ['{"type":"Point","coordinates":[10.8,106.7]}', /Tọa độ bị đảo/],
    ['{"type":"Point","coordinates":[11883000,1210000],"crs":{"properties":{"name":"urn:ogc:def:crs:EPSG::3857"}}}', /EPSG:3857/],
  ];
  for (const [text, message] of cases) assert.throws(() => readGeoJson(text), message, text);
});

test('metres are never drawn as degrees', () => {
  const ring = [[605120, 1195420], [605220, 1195420], [605220, 1195520], [605120, 1195420]];
  const { units, data, source } = read(polygon(ring, { crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:EPSG::9210' } } }));
  assert.equal(units, 'metres');
  assert.deepEqual(source, { ktt: 105.75, zone: 3 });

  const converted = metresToDegrees(data, HCM);
  assert.equal(converted.crs, undefined);
  assert.equal(converted.features[0].properties.ten, 'Thửa 1');
  converted.features[0].geometry.coordinates[0].forEach(([lon, lat], i) => {
    const { x, y } = wgs84ToVn2000(lat, lon, HCM.ktt);
    assert.ok(Math.abs(y - ring[i][0]) < 0.02 && Math.abs(x - ring[i][1]) < 0.02);
  });
  assert.throws(() => metresToDegrees(polygon([[1195420, 605120]]), HCM), /Tọa độ bị đảo/);
  assert.throws(() => metresToDegrees(polygon([[1, 1]]), HCM), /ngoài Việt Nam/);
});

test('exported points read back unchanged', () => {
  const points = [
    { code: 'A1', lat: 10.801542, lon: 106.657821, h: 4.25, note: 'cột mốc' },
    { code: 'A2', lat: 10.776889, lon: 106.700806, h: null, note: '' },
  ];
  const file = pointsToGeoJson(points.map((p) => ({ ...p, ...wgs84ToVn2000(p.lat, p.lon, HCM.ktt) })), HCM);
  assert.equal(file.features[0].geometry.coordinates.length, 2, 'heights are not ellipsoidal heights');
  assert.deepEqual(pointsFromGeoJson(read(file).data), points);
});

test('points of other programs get a code', () => {
  const file = { type: 'FeatureCollection', features: [
    { type: 'Feature', properties: { Name: 'GCP-7', elev: '12,5' }, geometry: { type: 'Point', coordinates: [106.7, 10.8] } },
    { type: 'Feature', properties: null, geometry: { type: 'MultiPoint', coordinates: [[106.7, 10.8], [106.8, 10.9]] } },
  ] };
  assert.deepEqual(pointsFromGeoJson(file).map((p) => [p.code, p.h]), [['GCP-7', 12.5], ['Điểm 2.1', null], ['Điểm 2.2', null]]);
  const nested = { type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [106.7, 10.8] }, { type: 'Point', coordinates: [106.8, 10.9] }] };
  assert.deepEqual(pointsFromGeoJson(nested).map((p) => [p.code, p.lat]), [['Điểm 1.1', 10.8], ['Điểm 1.2', 10.9]]);
});

test('measurements become a line or a counterclockwise polygon', () => {
  const coords = [[10.8, 106.7], [10.9, 106.7], [10.9, 106.8]]; // clockwise on the map
  const line = measurementToGeoJson(coords, { area: null, length: 123.4567 }, HCM).features[0];
  assert.deepEqual([line.geometry.type, line.properties.chieu_dai_m], ['LineString', 123.457]);
  const area = measurementToGeoJson(coords, { area: 1000.129, length: 10 }, HCM).features[0];
  assert.deepEqual(area.geometry.coordinates[0], [[106.8, 10.9], [106.7, 10.9], [106.7, 10.8], [106.8, 10.9]]);
  assert.equal(area.properties.dien_tich_m2, 1000.13);
});
