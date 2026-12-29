import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findLeaks, scanFiles, trackedFiles } from './leak-scan.mjs';

// Samples are assembled at run time, otherwise this file would fail its own scan
const join = (...parts) => parts.join('');
const rulesOf = (text, options) => findLeaks(text, options).map((leak) => leak.rule);

test('private data is recognised', () => {
  const samples = {
    'windows-path': [join('C:', '\\Users\\ai-do'), join('"D:', '\\\\DAI_HOC"')],
    'drive-path': [join('D:', '/DAI_HOC/HK4')],
    'home-folder': [join('/ho', 'me/ai-do/repo'), join('/Us', 'ers/ai-do')],
    email: [join('ai.do', '@', 'example.com')],
    'student-or-phone-number': [join('12345', '67890'), join('+84', '912345678')],
    'private-key': [join('-----BEGIN ', 'PRIVATE KEY-----')],
    'api-key': [join('AIza', 'x'.repeat(35)), join('ghp_', 'a'.repeat(36))],
  };
  for (const [rule, texts] of Object.entries(samples)) {
    for (const text of texts) assert.ok(rulesOf(`ok\n${text}\n`).includes(rule), rule);
  }
  assert.deepEqual(findLeaks(`a\nb ${samples.email[0]}`), [{ line: 2, rule: 'email' }]);
});

test('coordinates, links and package versions are not mistaken for private data', () => {
  const harmless = [
    '1195420.500, 605120.300',
    'https://tampm.is-a.dev/#curriculum/vien-tham',
    'leaflet@1.9.4/dist/leaflet.css',
    "import x from './data/vn2000.js'",
    '10.801542, 106.657821',
    'Thông tư 973/2001/TT-TCĐC',
  ];
  for (const text of harmless) assert.deepEqual(rulesOf(text), [], text);
});

test('ten-digit constants are ignored in built files only', () => {
  const constant = `x=${2 ** 32 - 1}`;
  assert.deepEqual(rulesOf(constant, { source: false }), []);
  assert.deepEqual(rulesOf(constant), ['student-or-phone-number']);
});

test('archive folders may be named in the sources but not in the build', () => {
  const text = "sourceFolder:'04_Hoc_Ky_4/Co_so_do_anh'";
  assert.deepEqual(rulesOf(text), []);
  assert.deepEqual(rulesOf(text, { source: false }), ['archive-folder']);
});

test('no file of this repository leaks private data', () => {
  const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const files = trackedFiles(root);
  assert.ok(files.length > 10, 'the scan must see the repository');
  const leaks = scanFiles(files).map(({ file, line, rule }) => `${path.relative(root, file)}:${line} ${rule}`);
  assert.deepEqual(leaks, []);
});
