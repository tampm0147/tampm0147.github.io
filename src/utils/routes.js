import { DEFAULT_TAB, SITE_NAME, TABS } from '../data/tabs.js';

const TAB_IDS = new Set(TABS.map((tab) => tab.id));

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // a malformed escape such as "%E0%A4" is just an unknown route
  }
}

// Reads "#curriculum/binh-sai-luoi-trac-dia" and the like. Anything unknown falls back to the
// first tab. Whether a course id exists is left to the curriculum tab: checking it here would
// pull the whole course list into the entry bundle.
export function parseHash(hash) {
  const [rawTab = '', rawCourse = ''] = decode(String(hash ?? ''))
    .replace(/^#?\/*/, '')
    .toLowerCase()
    .split('/');
  const tab = rawTab.trim();
  if (!TAB_IDS.has(tab)) return { tab: DEFAULT_TAB, courseId: null };
  const courseId = tab === 'curriculum' && rawCourse.trim() ? rawCourse.trim() : null;
  return { tab, courseId };
}

export function buildHash(tab, courseId = null) {
  const id = TAB_IDS.has(tab) ? tab : DEFAULT_TAB;
  return id === 'curriculum' && courseId ? `#${id}/${encodeURIComponent(courseId)}` : `#${id}`;
}

export function pageTitle(tab, detail = '') {
  const { id, title } = TABS.find((item) => item.id === tab) ?? TABS[0];
  if (id === DEFAULT_TAB) return `${SITE_NAME} | Trần Thanh Tâm`;
  return [detail, title, SITE_NAME].filter(Boolean).join(' | ');
}
