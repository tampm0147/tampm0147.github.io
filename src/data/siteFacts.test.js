import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDegrees, formatMetres } from '../utils/format.js';
import { analyseMeasurement } from '../utils/measure.js';
import { CURRICULUM_COURSES, SEMESTERS } from './curriculum.js';
import {
  CONVERSION_SAMPLE, COURSE_COUNT, COURSES_BY_SEMESTER, EMPTY_COURSE_COUNT, PARCEL_SAMPLE, PROVINCE_COUNT,
} from './siteFacts.js';
import { resolveFrame, VN2000_PROVINCES, vn2000ToWgs84, wgs84ToVn2000 } from './vn2000.js';

const HCM = resolveFrame({ provinceId: 'hcm' });

test('counts on the first page match the data', () => {
  assert.equal(PROVINCE_COUNT, VN2000_PROVINCES.length);
  assert.equal(COURSE_COUNT, CURRICULUM_COURSES.length);
  assert.equal(EMPTY_COURSE_COUNT, CURRICULUM_COURSES.filter((c) => c.status === 'missing').length);
  assert.deepEqual(
    COURSES_BY_SEMESTER,
    SEMESTERS.map((semester) => {
      const courses = CURRICULUM_COURSES.filter((c) => c.semester === semester);
      return { semester, courses: courses.length, empty: courses.filter((c) => c.status === 'missing').length };
    })
  );
});

test('the sample conversion is what the engine computes', () => {
  const { x, y } = wgs84ToVn2000(CONVERSION_SAMPLE.lat, CONVERSION_SAMPLE.lon, HCM.ktt);
  assert.deepEqual([formatMetres(x), formatMetres(y)], [CONVERSION_SAMPLE.x, CONVERSION_SAMPLE.y]);
  const back = vn2000ToWgs84(CONVERSION_SAMPLE.x, CONVERSION_SAMPLE.y, HCM.ktt);
  assert.ok(Math.abs(back.lat - CONVERSION_SAMPLE.lat) < 1e-8 && Math.abs(back.lon - CONVERSION_SAMPLE.lon) < 1e-8);
  assert.equal(formatDegrees(Number(CONVERSION_SAMPLE.lat)), CONVERSION_SAMPLE.lat);
  assert.deepEqual([HCM.name, HCM.kttStr], [CONVERSION_SAMPLE.province, CONVERSION_SAMPLE.ktt]);
});

test('the sample parcel is what the map measures', () => {
  const coords = PARCEL_SAMPLE.corners.map(([dx, dy]) => {
    const { lat, lon } = vn2000ToWgs84(1194600 + dx, 603400 + dy, HCM.ktt);
    return [lat, lon];
  });
  const { area, sides, issues } = analyseMeasurement(coords, 'area', HCM);
  assert.deepEqual(issues, []);
  assert.equal(area.toFixed(1), PARCEL_SAMPLE.area);
  assert.deepEqual(sides.map((side) => side.length.toFixed(2)), PARCEL_SAMPLE.sides);
});
