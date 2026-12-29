import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeText } from '../utils/text.js';
import { CURRICULUM_COURSES, searchCourses } from './curriculum.js';

const ids = (query, semester) => searchCourses(CURRICULUM_COURSES, { query, semester }).map(({ course }) => course.id);

test('courses named after the query come before those that only mention it', () => {
  const found = ids('bình sai');
  assert.equal(found[0], 'binh-sai-luoi-trac-dia');
  assert.ok(found.length > 1);
  assert.equal(found.includes('vien-tham'), false, '"trung bình" and "sai số" are not "bình sai"');
  assert.deepEqual(ids('binh sai'), found, 'accents do not matter');
  assert.deepEqual(ids('  BÌNH   SAI '), found, 'nor do case and spaces');
});

test('the text and the sources of a course are searched', () => {
  assert.deepEqual(ids('PostGIS'), ['xay-dung-csdl-khong-gian']);
  assert.ok(ids('Phạm Văn Chuyên').includes('trac-dia-dai-cuong'), 'author of a source');
  assert.ok(ids('RTK').includes('he-thong-dinh-vi-toan-cau'));
  assert.ok(ids('rtk multipath').includes('he-thong-dinh-vi-toan-cau'), 'words far apart');
  assert.deepEqual(ids('không có môn này đâu'), []);
});

test('the excerpt marks the hit in the original spelling', () => {
  for (const query of ['bình sai', 'dia chinh', 'gnss', 'ANH VE TINH']) {
    for (const { course, excerpt } of searchCourses(CURRICULUM_COURSES, { query })) {
      if (!excerpt) continue;
      const marked = normalizeText(excerpt.text.slice(excerpt.start, excerpt.end));
      const phrase = normalizeText(query);
      assert.ok([phrase, ...phrase.split(' ')].includes(marked), `${course.id}: ${marked}`);
    }
  }
});

test('removing accents keeps every position, which the excerpts rely on', () => {
  for (const { title, summary, points, sources } of CURRICULUM_COURSES) {
    for (const text of [title, summary, ...points, ...sources.map((s) => s.title)]) {
      assert.equal(normalizeText(text).length, text.length, text);
    }
  }
});

test('semester and query work together; an empty query lists everything', () => {
  assert.equal(ids('').length, 28);
  assert.equal(ids('', 4).length, 7);
  assert.ok(searchCourses(CURRICULUM_COURSES, { semester: 6, query: 'viễn thám' }).every(({ course }) => course.semester === 6));
});
