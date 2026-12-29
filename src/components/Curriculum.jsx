import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import CourseDetail from './curriculum/CourseDetail.jsx';
import { Button, IconButton, Notice, PageHeader, Segmented } from './ui.jsx';
import { CURRICULUM_COURSES, searchCourses, SEMESTERS } from '../data/curriculum.js';
import { buildHash, pageTitle } from '../utils/routes.js';

const SEMESTER_OPTIONS = [{ value: 'all', label: 'Tất cả' }, ...SEMESTERS.map((semester) => ({ value: semester, label: `HK${semester}` }))];
const SUMMARISED = CURRICULUM_COURSES.filter((course) => course.status === 'ready').length;
const NO_FILTER = { semester: 'all', query: '' };

const search = ({ semester, query }) => searchCourses(CURRICULUM_COURSES, { semester: semester === 'all' ? null : semester, query });
const includes = (results, id) => results.some(({ course }) => course.id === id);

// A few words around the hit, which stands in <mark>
function Excerpt({ text, start, end }) {
  const from = start > 60 ? Math.min(start, text.indexOf(' ', start - 50) + 1) : 0;
  const to = end + 70 < text.length ? Math.max(end, text.lastIndexOf(' ', end + 70)) : text.length;
  return (
    <span className="block mt-2 text-sm text-ink">
      {from > 0 && '… '}
      {text.slice(from, start)}
      <mark className="bg-contour/25 text-white rounded-xs">{text.slice(start, end)}</mark>
      {text.slice(end, to)}
      {to < text.length && ' …'}
    </span>
  );
}

function CourseCard({ ref, course, excerpt, open, showSemester }) {
  return (
    <a
      ref={ref}
      href={buildHash('curriculum', open ? null : course.id)}
      aria-expanded={open}
      aria-controls={open ? `chi-tiet-${course.id}` : undefined}
      className={`flex flex-col p-4 rounded-lg border transition-colors ${
        open ? 'border-contour bg-surface' : 'border-line bg-deep hover:border-contour/70 hover:bg-surface'
      }`}
    >
      <h3 className="font-semibold text-white">{course.title}</h3>
      <span className="block mt-1.5 text-sm text-muted">{course.summary}</span>
      {excerpt && <Excerpt {...excerpt} />}
      <span className="mt-auto pt-3 flex items-center justify-between gap-3 text-xs">
        <span className={course.status === 'missing' ? 'text-amber' : 'text-muted'}>
          {showSemester && `Học kỳ ${course.semester}, `}
          {course.status === 'missing' ? 'chưa có tài liệu' : `${course.points.length} ý chính, ${course.sources.length} tài liệu`}
        </span>
        <ChevronDown className={`w-4 h-4 text-contour transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </span>
    </a>
  );
}

export default function Curriculum({ courseId, onNavigate }) {
  const [filter, setFilter] = useState(NO_FILTER);
  const [seenCourse, setSeenCourse] = useState(null);
  const cardRef = useRef(null);
  const opened = useRef(false);
  const results = useMemo(() => search(filter), [filter]);
  const course = CURRICULUM_COURSES.find((item) => item.id === courseId) ?? null;

  // A link or the Back button may open a course that the current filter hides
  if (courseId !== seenCourse) {
    setSeenCourse(courseId);
    if (course && !includes(results, course.id)) setFilter(NO_FILTER);
  }

  useEffect(() => {
    document.title = pageTitle('curriculum', course?.title);
    if (course) cardRef.current?.scrollIntoView({ block: 'start', behavior: opened.current ? 'smooth' : 'instant' });
    opened.current = true;
  }, [course]);

  const changeFilter = (change) => {
    const next = { ...filter, ...change };
    setFilter(next);
    if (course && !includes(search(next), course.id)) onNavigate('curriculum', null, { replace: true });
  };

  const searching = filter.query.trim() !== '';
  const groups = searching
    ? [{ key: 'ket-qua', title: 'Kết quả tìm kiếm', items: results }].filter(({ items }) => items.length)
    : SEMESTERS.map((semester) => ({
        key: semester,
        title: `Học kỳ ${semester}`,
        items: results.filter((result) => result.course.semester === semester),
      })).filter(({ items }) => items.length);
  const position = course ? CURRICULUM_COURSES.indexOf(course) : -1;

  return (
    <div className="space-y-6">
      <PageHeader title="Học phần chuyên ngành">
        {`${CURRICULUM_COURSES.length} môn từ học kỳ 1 đến học kỳ 6, ${SUMMARISED} môn đã có ý chính và danh mục tài liệu đối chiếu. Trang chỉ đăng phần tóm tắt, không đăng file gốc.`}
      </PageHeader>

      <div role="search" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] items-end">
        <Segmented label="Học kỳ" options={SEMESTER_OPTIONS} value={filter.semester} onChange={(semester) => changeFilter({ semester })} />
        <div>
          <label htmlFor="tim-hoc-phan" className="block mb-1.5 text-sm text-muted">Tìm theo tên môn, nội dung hoặc tài liệu</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" aria-hidden="true" />
            <input
              id="tim-hoc-phan"
              type="text"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Ví dụ: bình sai, RTK, PostGIS"
              value={filter.query}
              onChange={(event) => changeFilter({ query: event.target.value })}
              className="control pl-9! pr-11!"
            />
            {filter.query && (
              <IconButton icon={X} label="Xóa từ khóa" onClick={() => changeFilter({ query: '' })} className="absolute! right-0.5 top-1/2 -translate-y-1/2 min-h-9! min-w-9!" />
            )}
          </div>
        </div>
      </div>

      {courseId && !course && (
        <Notice level="warn">Không có học phần nào ứng với liên kết này. Bạn có thể chọn môn trong danh sách dưới đây.</Notice>
      )}

      <p role="status" className="text-sm text-muted">
        {results.length === CURRICULUM_COURSES.length ? `Đang hiện cả ${results.length} môn` : `${results.length} môn phù hợp`}
      </p>

      {results.length === 0 && (
        <div className="p-8 rounded-lg border border-line bg-deep text-center space-y-4">
          <p>Không có môn nào khớp với “{filter.query}”{filter.semester !== 'all' && ` ở học kỳ ${filter.semester}`}.</p>
          <Button onClick={() => changeFilter(NO_FILTER)}>Xem tất cả {CURRICULUM_COURSES.length} môn</Button>
        </div>
      )}

      {groups.map(({ key, title, items }) => (
        <section key={key} aria-label={title} className="space-y-3">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          {/* "dense" lets the cards after an open one fill its row, so the detail spans the line below */}
          <div className="grid grid-flow-dense gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ course: item, excerpt }) => {
              const open = item.id === course?.id;
              return (
                <Fragment key={item.id}>
                  <CourseCard ref={open ? cardRef : undefined} course={item} excerpt={excerpt} open={open} showSemester={searching} />
                  {open && (
                    <CourseDetail
                      id={`chi-tiet-${item.id}`}
                      course={item}
                      previous={CURRICULUM_COURSES[position - 1]}
                      next={CURRICULUM_COURSES[position + 1]}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
