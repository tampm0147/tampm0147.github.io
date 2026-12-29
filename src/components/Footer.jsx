import React from 'react';
import SurveyMark from './SurveyMark.jsx';
import { SITE_NAME, TABS } from '../data/tabs.js';
import { buildHash } from '../utils/routes.js';

export default function Footer({ onIntent }) {
  return (
    <footer className="mt-20 border-t border-[#1e3a5f]/70 text-sm text-[#94a3b8] pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="flex items-center gap-2 font-bold text-white">
            <SurveyMark className="w-5 h-5 text-[#00d4aa]" />
            {SITE_NAME}
          </p>
          <p className="max-w-sm leading-relaxed">
            Trang cá nhân của Trần Thanh Tâm, sinh viên ngành Kỹ thuật Trắc địa – Bản đồ, Trường Đại học Tài nguyên và
            Môi trường TP.HCM. Các công cụ chạy ngay trên trình duyệt; file bạn nạp không được tải lên máy chủ nào.
          </p>
        </div>

        <nav aria-label="Các phần của trang" className="space-y-2">
          <h2 className="font-semibold text-white">Các phần của trang</h2>
          <ul>
            {TABS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={buildHash(id)}
                  onPointerEnter={() => onIntent(id)}
                  className="inline-block py-1 hover:text-[#00d4aa] transition-colors"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-2">
          <h2 className="font-semibold text-white">Mã nguồn</h2>
          <a
            href="https://github.com/tampm0147/tampm0147.github.io"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-1 hover:text-[#00d4aa] transition-colors"
          >
            github.com/tampm0147
          </a>
          <p>© 2026 Trần Thanh Tâm</p>
        </div>
      </div>
    </footer>
  );
}
