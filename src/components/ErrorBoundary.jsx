import React from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

// Browsers word a failed download of a code chunk differently
const isDownloadError = (error) =>
  /dynamically imported module|importing a module script|Unable to preload|Failed to fetch/i.test(error?.message ?? '');

function explain(error) {
  if (isDownloadError(error)) {
    return 'Không tải được dữ liệu của phần này. Mạng có thể bị ngắt, hoặc trang vừa được cập nhật. Tải lại trang thường là đủ.';
  }
  if (/WebGL/i.test(error?.message ?? '')) {
    return 'Trình duyệt này chưa bật WebGL nên không dựng được mô hình 3D. Các phần khác vẫn dùng bình thường.';
  }
  return 'Công cụ này gặp lỗi khi chạy. Các phần khác của trang vẫn dùng bình thường.';
}

// Keeps a failure inside one tab: without it React removes the whole page
export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <section role="alert" className="my-10 max-w-xl mx-auto p-6 rounded-lg bg-[#0a0f1a] border border-[#f5a623]/50 space-y-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-white">
          <TriangleAlert className="w-5 h-5 text-[#f5a623]" aria-hidden="true" />
          Phần này chưa mở được
        </h1>
        <p className="text-sm text-[#e8edf5] leading-relaxed">{explain(error)}</p>
        <p className="text-xs font-mono text-[#94a3b8] break-words">{error.message}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#00d4aa] text-[#060b18] text-sm font-bold"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Tải lại trang
        </button>
      </section>
    );
  }
}
