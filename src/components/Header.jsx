import React from 'react';
import { BookOpen, Box, Compass, GitBranch, Map, Satellite } from 'lucide-react';
import SurveyMark from './SurveyMark.jsx';
import { SITE_NAME, TABS } from '../data/tabs.js';
import { buildHash } from '../utils/routes.js';

const ICONS = { showcase: Compass, curriculum: BookOpen, webgis: Map, vn2000: Satellite, terrain3d: Box };

export default function Header({ activeTab, onIntent }) {
  const linkProps = (id) => ({
    href: buildHash(id),
    'aria-current': activeTab === id ? 'page' : undefined,
    onPointerEnter: () => onIntent(id),
    onFocus: () => onIntent(id),
  });

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#060b18]/95 backdrop-blur-md border-b border-[#1e3a5f]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href={buildHash('showcase')} className="flex items-center gap-3 rounded-md">
            <SurveyMark className="w-8 h-8 text-[#00d4aa] shrink-0" />
            <span className="leading-tight">
              <span className="block font-bold text-white">{SITE_NAME}</span>
              <span className="block text-xs text-[#94a3b8]">Trần Thanh Tâm, HCMUNRE</span>
            </span>
          </a>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-stretch h-full">
            {TABS.map(({ id, label, shortLabel }) => (
              <a
                key={id}
                {...linkProps(id)}
                className="flex items-center px-3 lg:px-4 text-sm border-b-2 border-transparent text-[#94a3b8] hover:text-white transition-colors aria-[current=page]:text-[#00d4aa] aria-[current=page]:border-[#00d4aa]"
              >
                <span className="lg:hidden">{shortLabel}</span>
                <span className="hidden lg:inline">{label}</span>
              </a>
            ))}
          </nav>

          <a
            href="https://github.com/tampm0147"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub của Trần Thanh Tâm (mở tab mới)"
            className="inline-flex items-center gap-2 min-w-11 min-h-11 md:min-h-9 justify-center px-3 rounded-md bg-[#111827] border border-[#1e3a5f] text-sm text-[#94a3b8] hover:text-white hover:border-[#00d4aa]/50 transition-colors"
          >
            <GitBranch className="w-4 h-4" aria-hidden="true" />
            <span className="hidden lg:inline">GitHub</span>
          </a>
        </div>
      </header>

      {/* On phones the sections sit at the bottom edge, within reach of the thumb */}
      <nav
        aria-label="Điều hướng chính"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 flex bg-[#060b18]/95 backdrop-blur-md border-t border-[#1e3a5f] pb-[env(safe-area-inset-bottom)]"
      >
        {TABS.map(({ id, shortLabel }) => {
          const Icon = ICONS[id];
          return (
            <a
              key={id}
              {...linkProps(id)}
              className="flex-1 min-w-0 min-h-14 flex flex-col items-center justify-center gap-1 text-[11px] border-t-2 -mt-px border-transparent text-[#94a3b8] aria-[current=page]:text-[#00d4aa] aria-[current=page]:border-[#00d4aa] aria-[current=page]:font-semibold"
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              {shortLabel}
            </a>
          );
        })}
      </nav>
    </>
  );
}
