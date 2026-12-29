import React from 'react';
import { ArrowLeft, ArrowRight, FileText, X } from 'lucide-react';
import { buttonClass, CopyButton, Notice } from '../ui.jsx';
import { TOOL_META } from '../../data/curriculum.js';
import { buildHash } from '../../utils/routes.js';

function Neighbour({ course, icon: Icon, label, after }) {
  if (!course) return <span />;
  return (
    <a
      href={buildHash('curriculum', course.id)}
      className={`group flex items-center gap-3 py-2 text-sm hover:text-contour ${after ? 'text-right justify-end' : ''}`}
    >
      {!after && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
      <span>
        <span className="block text-xs text-muted">{label}</span>
        {course.title}
      </span>
      {after && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </a>
  );
}

export default function CourseDetail({ id, course, previous, next }) {
  const { title, semester, status, points, sources, tools } = course;
  const link = `${window.location.origin}${window.location.pathname}${buildHash('curriculum', course.id)}`;
  return (
    <section id={id} aria-label={`Chi tiết học phần ${title}`} className="col-span-full rounded-lg border border-contour/60 bg-deep">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-line/70">
        <p className="text-lg font-bold text-white">
          {title} <span className="ml-2 text-sm font-normal text-muted">Học kỳ {semester}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={link}>Sao chép liên kết</CopyButton>
          <a href={buildHash('curriculum')} className={buttonClass('quiet', 'hover:text-ink hover:bg-surface')}>
            <X className="w-4 h-4" aria-hidden="true" />
            Đóng
          </a>
        </div>
      </div>

      {status === 'missing' ? (
        <div className="p-4 sm:p-6">
          <Notice level="warn">Kho học kỳ này chưa có tài liệu để tóm tắt, nên trang chưa ghi nội dung cho môn này.</Notice>
        </div>
      ) : (
        <div className="p-4 sm:p-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <h4 className="mb-3 font-semibold text-white">Ý chính</h4>
            <ol className="list-decimal pl-6 space-y-3 max-w-[70ch] marker:text-contour marker:font-mono marker:text-sm">
              {points.map((point) => (
                <li key={point} className="pl-1.5">{point}</li>
              ))}
            </ol>
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="mb-3 font-semibold text-white">Tài liệu đã đối chiếu</h4>
              <ul className="space-y-3 text-sm">
                {sources.map((source) => (
                  <li key={source.title} className="flex gap-2.5">
                    <FileText className="w-4 h-4 mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                    <span>
                      {source.title}
                      <span className="block text-muted">{source.kind}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {tools.length > 0 && (
              <div>
                <h4 className="mb-3 font-semibold text-white">Thực hành trên trang này</h4>
                <ul className="flex flex-wrap gap-2">
                  {tools.map((tool) => (
                    <li key={tool}>
                      <a href={buildHash(tool)} className={buttonClass('secondary', 'hover:border-contour')}>
                        {TOOL_META[tool].label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      <nav aria-label="Môn trước và môn sau" className="grid grid-cols-2 gap-4 px-4 sm:px-6 py-2 border-t border-line/70">
        <Neighbour course={previous} icon={ArrowLeft} label="Môn trước" />
        <Neighbour course={next} icon={ArrowRight} label="Môn sau" after />
      </nav>
    </section>
  );
}
