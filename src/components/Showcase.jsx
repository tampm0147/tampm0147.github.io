import React from 'react';
import { Satellite, Map, Box, BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Showcase({ onNavigate }) {
  const tools = [
    { value: '63', label: 'KTT tỉnh', desc: 'Địa giới trước 01/7/2025, dùng cho múi 3°' },
    { value: '3° / 6°', label: 'Múi chiếu', desc: 'k = 0.9999 hoặc k = 0.9996' },
    { value: 'X Bắc', label: 'Y Đông', desc: 'Quy ước tọa độ VN-2000 trên trang này' },
    { value: '5 tab', label: 'Mục đang chạy', desc: 'Showcase, Học phần, WebGIS, VN-2000, mô phỏng 3D' },
  ];

  const projects = [
    {
      title: 'Chuyển hệ tọa độ VN-2000 ↔ WGS-84',
      category: 'VN-2000 Engine',
      badge: 'Có kiểm thử',
      desc: 'Nhập một điểm hoặc danh sách điểm, chọn KTT tỉnh hoặc múi 6°, rồi xuất CSV. Engine dùng Transverse Mercator trên ellipsoid WGS-84.',
      tags: ['VN-2000', 'WGS-84', 'KTT', 'Batch CSV'],
      metric: 'Sai số X/Y trong test ≤ 0.002 m so với PROJ',
      tab: 'vn2000',
    },
    {
      title: 'Bản đồ WebGIS đo đạc',
      category: 'WebGIS',
      badge: 'Leaflet',
      desc: 'Xem lớp nền OSM/Esri, click lấy WGS-84 và VN-2000, đo khoảng cách và diện tích trên mặt phẳng VN-2000, nhập GeoJSON, xuất CSV mốc mẫu.',
      tags: ['Leaflet', 'GeoJSON', 'Đo mặt phẳng', 'CSV'],
      metric: 'Đo ô 1 km nằm trong ngưỡng test hiện có',
      tab: 'webgis',
    },
    {
      title: 'Mô phỏng địa hình 3D',
      category: 'WebGL',
      badge: 'Mô phỏng',
      desc: 'Xem mặt địa hình sinh bằng hàm tuần hoàn trên lưới 128 × 128. Không nạp DEM, DSM hay point cloud đo thật.',
      tags: ['Three.js', 'Lưới 128×128', 'Khung dây'],
      metric: 'Nguồn độ cao: hàm mô phỏng',
      tab: 'terrain3d',
    },
    {
      title: 'Kho Học phần Chuyên ngành (HK1–HK6)',
      category: 'Curriculum',
      badge: '28 học phần',
      desc: 'Tổng hợp tóm tắt kiến thức trọng tâm và danh mục tài liệu nguồn đối chiếu của 28 môn chuyên ngành Trắc địa – Bản đồ, GIS và Viễn thám.',
      tags: ['HK1–HK6', 'Tóm tắt gốc', 'Nguồn đối chiếu'],
      metric: '26 môn đã tóm tắt • 2 môn chờ tài liệu',
      tab: 'curriculum',
    },
  ];

  const notes = [
    { title: 'Hệ tọa độ', detail: 'VN-2000 trên trang này dùng X là hướng Bắc, Y là hướng Đông. KTT lấy từ tỉnh hoặc múi 6° người dùng chọn.' },
    { title: 'Dữ liệu mẫu', detail: 'Ba điểm trên WebGIS là mốc mẫu để minh họa chuyển hệ và xuất CSV, không phải số liệu đo hiện trường.' },
    { title: 'Phạm vi', detail: 'Trang không bình sai lưới, không xử lý ảnh UAV, và không kết nối GNSS thời gian thực.' },
  ];

  return (
    <div className="space-y-16 py-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0a0f1a] to-[#060b18] border border-[#1e3a5f]/80 p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#00d4aa_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#00d4aa]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 text-[#00d4aa] text-xs font-mono mb-6">
            <span className="w-2 h-2 rounded-full bg-[#00d4aa] animate-ping" />
            <span>HCMUNRE • KỸ THUẬT TRẮC ĐỊA BẢN ĐỒ & GIS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight font-sans">
            Geomatics Studio: <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00d4aa] via-[#38bdf8] to-[#2347e8]">
              VN-2000, WebGIS và mô phỏng 3D
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#94a3b8] leading-relaxed max-w-3xl">
            Em là <strong>Trần Thanh Tâm</strong> (sinh viên ngành Trắc địa Bản đồ - Trường ĐH Tài nguyên và Môi trường TP.HCM).
            Trang này gồm công cụ chuyển hệ VN-2000, bản đồ đo đạc WebGIS, và mô phỏng địa hình 3D trên trình duyệt.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => onNavigate('webgis')}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-[#00d4aa] text-[#060b18] font-bold text-sm hover:bg-[#00d4aa]/90 transition-all shadow-lg shadow-[#00d4aa]/20"
            >
              <Map className="w-4 h-4" />
              <span>Mở Bản đồ WebGIS</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('vn2000')}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-[#111827] text-white border border-[#1e3a5f] hover:border-[#00d4aa]/50 font-mono text-sm transition-all"
            >
              <Satellite className="w-4 h-4 text-[#00d4aa]" />
              <span>Chuyển đổi VN-2000</span>
            </button>

            <button
              onClick={() => onNavigate('terrain3d')}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-[#111827] text-white border border-[#1e3a5f] hover:border-[#00d4aa]/50 font-mono text-sm transition-all"
            >
              <Box className="w-4 h-4 text-[#38bdf8]" />
              <span>Xem mô phỏng 3D</span>
            </button>

            <button
              onClick={() => onNavigate('curriculum')}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-[#111827] text-white border border-[#1e3a5f] hover:border-[#00d4aa]/50 font-mono text-sm transition-all"
            >
              <BookOpen className="w-4 h-4 text-[#00d4aa]" />
              <span>Mở tab Học phần</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tools.map((tool) => (
          <div
            key={tool.label}
            className="p-5 rounded-xl bg-[#0a0f1a] border border-[#1e3a5f]/60 hover:border-[#00d4aa]/40 transition-colors"
          >
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#00d4aa] mb-1">
              {tool.value}
            </div>
            <div className="text-sm font-semibold text-white mb-1">{tool.label}</div>
            <div className="text-xs text-[#94a3b8]">{tool.desc}</div>
          </div>
        ))}
      </section>

      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#1e3a5f]/60 pb-4">
          <div>
            <div className="text-xs font-mono text-[#00d4aa] tracking-widest uppercase mb-1">
              CÔNG CỤ ĐANG CHẠY
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-sans">
              Bốn module trên trang này
            </h2>
          </div>
          <span className="text-xs font-mono text-[#94a3b8] mt-2 sm:mt-0">
            Chỉ nêu tính năng code đang làm được
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((proj) => (
            <button
              key={proj.tab}
              type="button"
              onClick={() => onNavigate(proj.tab)}
              className="group p-6 rounded-xl bg-[#0a0f1a] border border-[#1e3a5f]/70 hover:border-[#00d4aa]/50 transition-all flex flex-col justify-between hover:shadow-xl hover:shadow-[#00d4aa]/5 text-left"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#111827] text-[#00d4aa] border border-[#00d4aa]/30">
                    {proj.category}
                  </span>
                  <span className="text-[11px] font-mono text-[#f5a623]">{proj.badge}</span>
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-[#00d4aa] transition-colors mb-2">
                  {proj.title}
                </h3>
                <p className="text-sm text-[#94a3b8] leading-relaxed mb-4">
                  {proj.desc}
                </p>
              </div>

              <div>
                <div className="text-xs font-mono text-[#38bdf8] mb-3 font-semibold">
                  {proj.metric}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#1e3a5f]/40">
                  {proj.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#111827] text-[#94a3b8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8 rounded-xl bg-[#0a0f1a] border border-[#1e3a5f]/60">
        {notes.map((note) => (
          <div key={note.title} className="space-y-2">
            <div className="flex items-center space-x-2 text-[#00d4aa]">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <h4 className="font-bold text-sm text-white">{note.title}</h4>
            </div>
            <p className="text-xs text-[#94a3b8] leading-relaxed pl-7">{note.detail}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
