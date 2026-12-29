import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Search,
  X,
  FileText,
  Map,
  Satellite,
  Box,
  ArrowRight,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import {
  CURRICULUM_COURSES,
  SEMESTERS,
  TOOL_META,
  filterCourses,
} from '../data/curriculum.js';
import { pageTitle } from '../utils/routes.js';

const TOOL_ICONS = {
  webgis: Map,
  vn2000: Satellite,
  terrain3d: Box,
};

export default function Curriculum({ courseId, onNavigate }) {
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [query, setQuery] = useState('');
  const detailRef = useRef(null);

  const semesterCounts = useMemo(() => {
    const counts = {};
    for (const sem of SEMESTERS) {
      counts[sem] = CURRICULUM_COURSES.filter((c) => c.semester === sem).length;
    }
    return counts;
  }, []);

  const filteredCourses = useMemo(
    () =>
      filterCourses(CURRICULUM_COURSES, {
        semester: selectedSemester === 'all' ? null : selectedSemester,
        query,
      }),
    [selectedSemester, query]
  );

  const selectedCourse = useMemo(
    () => CURRICULUM_COURSES.find((c) => c.id === courseId) || null,
    [courseId]
  );

  useEffect(() => {
    document.title = pageTitle('curriculum', selectedCourse?.title);
    if (selectedCourse) detailRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [selectedCourse]);

  const readyCount = useMemo(
    () => CURRICULUM_COURSES.filter((c) => c.status === 'ready').length,
    []
  );

  const handleSelectCourse = (id) => onNavigate('curriculum', id === courseId ? null : id);

  const handleResetFilters = () => {
    setSelectedSemester('all');
    setQuery('');
  };

  return (
    <div className="space-y-8 py-4">
      {/* Header & Filter Controls */}
      <section className="rounded-2xl bg-gradient-to-b from-[#0a0f1a] to-[#060b18] border border-[#1e3a5f]/80 p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 text-[#00d4aa] text-xs font-mono">
              <BookOpen className="w-3.5 h-3.5" />
              <span>CURRICULUM • HK1 – HK6</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">
              Học phần Chuyên ngành Trắc địa – Bản đồ & GIS
            </h1>
            <p className="text-sm text-[#94a3b8] max-w-2xl">
              Danh mục môn chuyên ngành từ học kỳ 1 đến học kỳ 6 kèm tóm tắt nội dung cốt lõi và danh mục tài liệu đối chiếu.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs shrink-0">
            <span className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1e3a5f] text-white font-semibold">
              {filteredCourses.length === CURRICULUM_COURSES.length
                ? `${CURRICULUM_COURSES.length} môn học`
                : `${filteredCourses.length} / ${CURRICULUM_COURSES.length} môn`}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1e3a5f]/70 text-[#94a3b8]">
              {readyCount} có tóm tắt
            </span>
          </div>
        </div>

        {/* Semester chips + Search input */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-4 border-t border-[#1e3a5f]/50">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Lọc theo học kỳ"
          >
            <button
              type="button"
              onClick={() => setSelectedSemester('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer ${
                selectedSemester === 'all'
                  ? 'bg-[#00d4aa] text-[#060b18] font-bold shadow-sm shadow-[#00d4aa]/25'
                  : 'bg-[#111827] text-[#94a3b8] border border-[#1e3a5f] hover:text-white hover:border-[#00d4aa]/40'
              }`}
            >
              Tất cả ({CURRICULUM_COURSES.length})
            </button>

            {SEMESTERS.map((sem) => {
              const active = selectedSemester === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => setSelectedSemester(sem)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer ${
                    active
                      ? 'bg-[#00d4aa] text-[#060b18] font-bold shadow-sm shadow-[#00d4aa]/25'
                      : 'bg-[#111827] text-[#94a3b8] border border-[#1e3a5f] hover:text-white hover:border-[#00d4aa]/40'
                  }`}
                >
                  HK{sem} ({semesterCounts[sem]})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên môn..."
              aria-label="Tìm theo tên môn"
              className="w-full pl-9 pr-9 py-2 rounded-lg bg-[#111827] border border-[#1e3a5f] text-sm text-white placeholder-[#64748b] font-mono focus:outline-none focus:border-[#00d4aa] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {courseId && !selectedCourse && (
        <p role="status" className="p-4 rounded-lg bg-[#111827] border border-[#f5a623]/40 text-sm text-[#e8edf5]">
          Không có học phần nào ứng với liên kết này. Bạn có thể chọn môn trong danh sách dưới đây.
        </p>
      )}

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <section className="rounded-xl bg-[#0a0f1a] border border-[#1e3a5f]/70 p-10 text-center space-y-3">
          <p className="text-sm text-[#94a3b8] font-mono">
            Không tìm thấy môn học phù hợp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center px-4 py-2 rounded-lg bg-[#111827] border border-[#00d4aa]/40 text-[#00d4aa] text-xs font-mono hover:bg-[#00d4aa]/10 transition-colors cursor-pointer"
          >
            Xem lại tất cả {CURRICULUM_COURSES.length} môn
          </button>
        </section>
      ) : (
        <section
          aria-label="Danh sách học phần"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredCourses.map((course) => {
            const isSelected = selectedCourse?.id === course.id;
            const isMissing = course.status === 'missing';
            return (
              <button
                key={course.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectCourse(course.id)}
                className={`group text-left p-5 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#0d1628] border-[#00d4aa] ring-1 ring-[#00d4aa]/40 shadow-lg shadow-[#00d4aa]/10'
                    : 'bg-[#0a0f1a] border-[#1e3a5f]/70 hover:border-[#00d4aa]/50 hover:bg-[#0c1424]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2 py-0.5 rounded bg-[#111827] border border-[#00d4aa]/30 text-[#00d4aa] text-[11px] font-mono font-semibold">
                      HK{course.semester}
                    </span>
                    {isMissing ? (
                      <span className="px-2 py-0.5 rounded bg-[#f5a623]/10 border border-[#f5a623]/30 text-[#f5a623] text-[10px] font-mono">
                        Kho chưa có tài liệu
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-[#64748b]">
                        {course.points.length} ý chính
                      </span>
                    )}
                  </div>

                  <h2
                    className={`text-base font-bold mb-2 transition-colors ${
                      isSelected
                        ? 'text-[#00d4aa]'
                        : 'text-white group-hover:text-[#00d4aa]'
                    }`}
                  >
                    {course.title}
                  </h2>

                  <p className="text-xs text-[#94a3b8] leading-relaxed">
                    {course.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#1e3a5f]/40 flex items-center justify-between text-[11px] font-mono">
                  <span className={isSelected ? 'text-[#00d4aa]' : 'text-[#64748b] group-hover:text-[#94a3b8]'}>
                    {isSelected ? 'Đang xem chi tiết' : 'Mở chi tiết'}
                  </span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isSelected
                        ? 'text-[#00d4aa] translate-x-0.5'
                        : 'text-[#64748b] group-hover:text-[#00d4aa] group-hover:translate-x-0.5'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Inline Detail Panel directly below the grid */}
      {selectedCourse && (
        <section
          ref={detailRef}
          aria-label={`Chi tiết học phần ${selectedCourse.title}`}
          className="rounded-2xl bg-[#0a0f1a] border border-[#00d4aa]/50 p-6 sm:p-8 shadow-2xl shadow-[#00d4aa]/5 space-y-6"
        >
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#1e3a5f]/60">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-[#00d4aa]/15 border border-[#00d4aa]/40 text-[#00d4aa] text-xs font-mono font-semibold">
                  Học kỳ {selectedCourse.semester}
                </span>
                {selectedCourse.status === 'missing' && (
                  <span className="px-2.5 py-0.5 rounded bg-[#f5a623]/15 border border-[#f5a623]/40 text-[#f5a623] text-xs font-mono">
                    Kho chưa có tài liệu
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white font-sans">
                {selectedCourse.title}
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed max-w-3xl">
                {selectedCourse.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('curriculum')}
              aria-label="Đóng chi tiết học phần"
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1e3a5f] text-xs font-mono text-[#94a3b8] hover:text-white hover:border-[#00d4aa]/40 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Đóng</span>
            </button>
          </div>

          {selectedCourse.status === 'missing' ? (
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-[#111827] border border-[#f5a623]/30 text-sm text-[#e8edf5]">
              <AlertCircle className="w-5 h-5 text-[#f5a623] shrink-0 mt-0.5" />
              <p>Kho học kỳ này chưa có tài liệu để tóm tắt.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Key Points */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#00d4aa] font-semibold">
                  Nội dung trọng tâm ({selectedCourse.points.length} ý chính)
                </h4>
                <ol className="space-y-2.5">
                  {selectedCourse.points.map((point, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 p-3.5 rounded-lg bg-[#111827]/80 border border-[#1e3a5f]/50 text-sm text-[#e8edf5] leading-relaxed"
                    >
                      <span className="font-mono text-xs font-bold text-[#00d4aa] mt-0.5 shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Sources & Linked Tools */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#38bdf8] font-semibold">
                    Tài liệu nguồn đối chiếu ({selectedCourse.sources.length})
                  </h4>
                  <ul className="space-y-2">
                    {selectedCourse.sources.map((src, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 p-3 rounded-lg bg-[#111827]/80 border border-[#1e3a5f]/50 text-xs text-[#e8edf5] leading-relaxed"
                      >
                        <FileText className="w-4 h-4 text-[#38bdf8] shrink-0 mt-0.5" />
                        <span>
                          {src.title} —{' '}
                          <span className="font-mono text-[#00d4aa] font-semibold">
                            {src.kind}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedCourse.tools.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-[#1e3a5f]/50">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#94a3b8] font-semibold">
                      Công cụ thực hành liên quan
                    </h4>
                    <div className="flex flex-col gap-2">
                      {selectedCourse.tools.map((toolId) => {
                        const meta = TOOL_META[toolId];
                        const Icon = TOOL_ICONS[toolId];
                        if (!meta || !Icon) return null;
                        return (
                          <button
                            key={toolId}
                            type="button"
                            onClick={() => onNavigate?.(toolId)}
                            className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#00d4aa]/10 border border-[#00d4aa]/40 text-[#00d4aa] hover:bg-[#00d4aa] hover:text-[#060b18] font-mono text-xs font-semibold transition-all cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <span>{meta.label}</span>
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
