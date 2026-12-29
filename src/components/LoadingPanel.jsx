import React from 'react';

export default function LoadingPanel({ label }) {
  return (
    <div role="status" className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-sm text-[#94a3b8]">
      <div className="loading-bar" aria-hidden="true" />
      <p>Đang tải {label}…</p>
    </div>
  );
}
