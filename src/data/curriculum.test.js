import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRICULUM_COURSES,
  SEMESTERS,
  VALID_SOURCE_KINDS,
  VALID_TOOLS,
  filterCourses,
} from './curriculum.js';

test('curriculum contains exactly 28 courses with unique ids and valid semesters', () => {
  assert.equal(CURRICULUM_COURSES.length, 28);

  const ids = new Set();
  for (const course of CURRICULUM_COURSES) {
    assert.ok(typeof course.id === 'string' && course.id.length > 0, 'id must be non-empty');
    assert.equal(ids.has(course.id), false, `duplicate id: ${course.id}`);
    ids.add(course.id);

    assert.ok(
      Number.isInteger(course.semester) && SEMESTERS.includes(course.semester),
      `invalid semester for ${course.id}: ${course.semester}`
    );
    assert.ok(typeof course.title === 'string' && course.title.trim().length > 0, `empty title: ${course.id}`);
    assert.ok(typeof course.summary === 'string' && course.summary.trim().length > 0, `empty summary: ${course.id}`);
    assert.ok(['ready', 'missing'].includes(course.status), `invalid status for ${course.id}`);
    assert.ok(
      typeof course.sourceFolder === 'string' && course.sourceFolder.trim().length > 0,
      `empty sourceFolder: ${course.id}`
    );
  }
});

test('ready courses have 5-8 points and 2-5 valid sources; missing courses have none', () => {
  const ready = CURRICULUM_COURSES.filter((c) => c.status === 'ready');
  const missing = CURRICULUM_COURSES.filter((c) => c.status === 'missing');

  assert.equal(ready.length, 26);
  assert.equal(missing.length, 2);

  for (const course of ready) {
    assert.ok(
      Array.isArray(course.points) && course.points.length >= 5 && course.points.length <= 8,
      `${course.id} must have 5-8 points, got ${course.points?.length}`
    );
    for (const pt of course.points) {
      assert.ok(typeof pt === 'string' && pt.trim().length > 0, `${course.id} has empty point`);
    }

    assert.ok(
      Array.isArray(course.sources) && course.sources.length >= 2 && course.sources.length <= 5,
      `${course.id} must have 2-5 sources, got ${course.sources?.length}`
    );
    for (const src of course.sources) {
      assert.ok(typeof src.title === 'string' && src.title.trim().length > 0, `${course.id} has empty source title`);
      assert.ok(
        VALID_SOURCE_KINDS.includes(src.kind),
        `${course.id} has invalid source kind: ${src.kind}`
      );
    }
  }

  for (const course of missing) {
    assert.deepEqual(course.points, [], `${course.id} missing course must have no points`);
    assert.deepEqual(course.sources, [], `${course.id} missing course must have no sources`);
  }
});

test('tools only reference allowed tool tabs and contain no duplicates', () => {
  for (const course of CURRICULUM_COURSES) {
    assert.ok(Array.isArray(course.tools), `${course.id} tools must be an array`);
    assert.equal(new Set(course.tools).size, course.tools.length, `${course.id} has duplicate tools`);
    for (const tool of course.tools) {
      assert.ok(VALID_TOOLS.includes(tool), `${course.id} has disallowed tool: ${tool}`);
    }
  }
});

test('no curriculum field leaks local disk paths or student identifiers', () => {
  const serialized = JSON.stringify(CURRICULUM_COURSES);
  assert.equal(/D:\\|D:\/|DAI_HOC|\b\d{10}\b/i.test(serialized), false, 'found leaked local path or student id');
});

test('filterCourses filters by semester and Vietnamese title search (with or without accents)', () => {
  const hk4 = filterCourses(CURRICULUM_COURSES, { semester: 4 });
  assert.equal(hk4.length, 7);
  assert.ok(hk4.every((c) => c.semester === 4));

  const accented = filterCourses(CURRICULUM_COURSES, { query: 'bình sai' });
  assert.equal(accented.length, 1);
  assert.equal(accented[0].id, 'binh-sai-luoi-trac-dia');

  const unaccented = filterCourses(CURRICULUM_COURSES, { query: 'binh sai' });
  assert.deepEqual(unaccented.map((c) => c.id), ['binh-sai-luoi-trac-dia']);

  const combined = filterCourses(CURRICULUM_COURSES, { semester: 6, query: 'khong gian' });
  assert.equal(combined.length, 3);
});
