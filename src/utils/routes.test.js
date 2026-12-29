import test from 'node:test';
import assert from 'node:assert/strict';
import { TABS } from '../data/tabs.js';
import { CURRICULUM_COURSES } from '../data/curriculum.js';
import { buildHash, pageTitle, parseHash } from './routes.js';

test('every tab survives a round trip through the URL', () => {
  assert.deepEqual(TABS.map((t) => t.id), ['showcase', 'curriculum', 'webgis', 'vn2000', 'terrain3d']);
  for (const { id } of TABS) assert.deepEqual(parseHash(buildHash(id)), { tab: id, courseId: null });
});

test('all 28 courses have a shareable link', () => {
  const links = new Set();
  for (const { id } of CURRICULUM_COURSES) {
    const hash = buildHash('curriculum', id);
    assert.equal(hash, `#curriculum/${id}`, 'course ids must stay readable in the link');
    assert.deepEqual(parseHash(hash), { tab: 'curriculum', courseId: id });
    links.add(hash);
  }
  assert.equal(links.size, 28);
});

test('an empty or unknown hash opens the first tab', () => {
  for (const hash of ['', '#', undefined, null, '#khong-co', '#/', '#constructor', '#__proto__', '#%E0%A4']) {
    assert.deepEqual(parseHash(hash), { tab: 'showcase', courseId: null }, String(hash));
  }
});

test('hand-typed variants are understood', () => {
  assert.equal(parseHash('#VN2000').tab, 'vn2000');
  assert.equal(parseHash('#/webgis/').tab, 'webgis');
  assert.equal(parseHash('webgis').tab, 'webgis');
  assert.deepEqual(parseHash('#Curriculum/Vien-Tham/'), { tab: 'curriculum', courseId: 'vien-tham' });
});

test('a course id is only read on the curriculum tab', () => {
  assert.deepEqual(parseHash('#webgis/vien-tham'), { tab: 'webgis', courseId: null });
  assert.equal(buildHash('webgis', 'vien-tham'), '#webgis');
  assert.equal(buildHash('khong-co'), '#showcase');
});

test('page titles name the course, the section and the site', () => {
  assert.equal(pageTitle('showcase'), 'Geomatics Studio | Trần Thanh Tâm');
  assert.equal(pageTitle('webgis'), 'Bản đồ WebGIS | Geomatics Studio');
  assert.equal(pageTitle('curriculum', 'Viễn thám'), 'Viễn thám | Học phần chuyên ngành | Geomatics Studio');
});
