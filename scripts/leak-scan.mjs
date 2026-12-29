// Stops private data from reaching the public repository or the built site.
//   node scripts/leak-scan.mjs         scans the files tracked by git
//   node scripts/leak-scan.mjs dist    scans a build folder
// Reports file, line and rule only: printing the match would publish it in the CI log.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RULES = [
  { id: 'windows-path', pattern: /\b[A-Za-z]:\\{1,2}[\w.-]/ },
  { id: 'home-folder', pattern: /\/(?:Users|home)\/[\w.-]+/ },
  { id: 'email', pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/i },
  { id: 'private-key', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    id: 'api-key',
    pattern: /\b(?:AIza[\w-]{35}|gh[opsur]_[A-Za-z0-9]{36}|github_pat_\w{40,}|sk-[\w-]{20,}|AKIA[A-Z0-9]{16}|xox[abprs]-[\w-]{10,})/,
  },
  // Minified libraries are full of ten-digit constants, so numbers are only checked in our own files
  { id: 'student-or-phone-number', pattern: /(?<![\w.])(?:\+84\d{9}|\d{10})(?![\w.])/, sourceOnly: true },
  { id: 'drive-path', pattern: /\b[A-Z]:\/(?!\/)[\w.-]/, sourceOnly: true },
  // The course list names them for its tests; vite.config.js takes them out of the build
  { id: 'archive-folder', pattern: /\b\d\d_Hoc_Ky_\d/, builtOnly: true },
];

// Checksums, not text anyone wrote
const SKIPPED_FILES = new Set(['package-lock.json']);

export function findLeaks(text, { source = true } = {}) {
  const rules = RULES.filter((rule) => (source ? !rule.builtOnly : !rule.sourceOnly));
  return text.split('\n').flatMap((line, index) =>
    rules.filter(({ pattern }) => pattern.test(line)).map(({ id }) => ({ line: index + 1, rule: id }))
  );
}

function listFolder(folder) {
  return readdirSync(folder, { recursive: true })
    .map((name) => path.join(folder, name))
    .filter((file) => statSync(file).isFile());
}

export function scanFiles(files, options) {
  return files.flatMap((file) => {
    const content = readFileSync(file);
    if (SKIPPED_FILES.has(path.basename(file)) || content.includes(0)) return []; // 0 byte: binary
    return findLeaks(content.toString('utf8'), options).map((leak) => ({ file, ...leak }));
  });
}

export function trackedFiles(root) {
  return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)
    .map((name) => path.join(root, name))
    .filter((file) => statSync(file, { throwIfNoEntry: false })?.isFile());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2];
  const files = folder ? listFolder(folder) : trackedFiles(process.cwd());
  const leaks = scanFiles(files, { source: !folder });
  for (const { file, line, rule } of leaks) console.error(`${path.relative(process.cwd(), file)}:${line} ${rule}`);
  console.log(`leak-scan: ${files.length} files, ${leaks.length} problems`);
  process.exitCode = leaks.length || !files.length ? 1 : 0;
}
