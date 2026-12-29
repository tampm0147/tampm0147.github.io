import React from 'react';
import { ArrowRight } from 'lucide-react';
import ContourSheet from './showcase/ContourSheet.jsx';
import { ConversionPreview, CoursePreview, ParcelPreview, TinPreview } from './showcase/previews.jsx';
import { buttonClass } from './ui.jsx';
import { COURSE_COUNT, EMPTY_COURSE_COUNT, PROVINCE_COUNT } from '../data/siteFacts.js';
import { buildHash } from '../utils/routes.js';

const MODULES = [
  {
    tab: 'vn2000',
    title: 'Chuyển hệ VN-2000',
    text: `Một điểm hoặc cả danh sách, theo kinh tuyến trục của ${PROVINCE_COUNT} tỉnh hay múi 6°. Dòng nào sai được chỉ ra kèm lý do.`,
    preview: ConversionPreview,
  },
  {
    tab: 'webgis',
    title: 'Bản đồ WebGIS',
    text: 'Đọc tọa độ hai hệ cùng lúc, đo cạnh và diện tích trên mặt phẳng VN-2000, nhập và xuất CSV, GeoJSON.',
    preview: ParcelPreview,
  },
  {
    tab: 'terrain3d',
    title: 'Địa hình 3D',
    text: 'Nạp file X, Y, Z để dựng bề mặt TIN, xem thống kê cao độ và mặt cắt. Chưa có file thì trang hiện mặt mô phỏng.',
    preview: TinPreview,
  },
  {
    tab: 'curriculum',
    title: 'Học phần chuyên ngành',
    text: `${COURSE_COUNT} môn từ học kỳ 1 đến học kỳ 6: ${COURSE_COUNT - EMPTY_COURSE_COUNT} môn có ý chính và danh mục tài liệu, ${EMPTY_COURSE_COUNT} môn còn chờ tài liệu.`,
    preview: CoursePreview,
  },
];

const STEPS = [
  ['Dán danh sách điểm VN-2000', 'Trang chuyển sang WGS-84 và đánh dấu từng dòng cần xem lại.'],
  ['Đưa điểm lên bản đồ', 'Hệ chiếu đi theo, nên X và Y trên bản đồ đúng bằng số đã nhập. Bấm vào mốc để đo cạnh, diện tích.'],
  ['Xuất kết quả', 'CSV mở bằng Excel, GeoJSON mở bằng QGIS. Cả hai đều nhập lại được vào trang.'],
];

const LIMITS = [
  ['Để tra cứu và học tập', 'Kết quả không thay cho số liệu đo đã kiểm nghiệm khi cắm mốc hay lập hồ sơ.'],
  ['Địa giới trước 01/7/2025', `Kinh tuyến trục lấy theo ${PROVINCE_COUNT} tỉnh, thành phố trước khi sáp nhập.`],
  ['Những việc trang không làm', 'Không bình sai lưới, không xử lý ảnh UAV, không kết nối máy thu GNSS.'],
];

export default function Showcase() {
  return (
    <div className="space-y-20 pt-4 sm:pt-8">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14 items-center">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
            Công cụ trắc địa chạy ngay trên trình duyệt
          </h1>
          <p className="mt-5 text-base sm:text-lg text-muted max-w-[52ch]">
            Chuyển hệ tọa độ, đo trên bản đồ, dựng địa hình từ file điểm và tra cứu {COURSE_COUNT} học phần. Em là{' '}
            <strong className="font-semibold text-ink">Trần Thanh Tâm</strong>, sinh viên Kỹ thuật Trắc địa – Bản đồ, Trường
            Đại học Tài nguyên và Môi trường TP.HCM; đây là trang cá nhân của em.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={buildHash('vn2000')} className={buttonClass('primary', 'min-h-12! px-5 text-base! hover:bg-[#33dfbd]')}>
              Chuyển hệ VN-2000
            </a>
            <a href={buildHash('webgis')} className={buttonClass('secondary', 'min-h-12! px-5 text-base! hover:border-contour')}>
              Mở bản đồ
            </a>
          </div>
        </div>
        <ContourSheet />
      </section>

      <section aria-labelledby="bon-phan" className="space-y-6">
        <h2 id="bon-phan" className="text-2xl font-bold text-white">Bốn phần của trang</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {MODULES.map(({ tab, title, text, preview: Preview }) => (
            <a
              key={tab}
              href={buildHash(tab)}
              className="group flex flex-col rounded-lg border border-line bg-deep overflow-hidden hover:border-contour/70 transition-colors"
            >
              <div className="h-36 bg-abyss border-b border-line/70">
                <Preview />
              </div>
              <div className="flex-1 p-5">
                <h3 className="flex items-center justify-between gap-3 text-lg font-semibold text-white group-hover:text-contour transition-colors">
                  {title}
                  <ArrowRight className="w-5 h-5 shrink-0 text-contour transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="noi-tiep" className="space-y-6">
        <h2 id="noi-tiep" className="text-2xl font-bold text-white">Từ danh sách điểm tới bản đồ</h2>
        <ol className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="pt-4 border-t-2 border-line">
              <h3 className="font-semibold text-white">
                <span className="mr-2 font-mono text-contour">{i + 1}</span>
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="gioi-han" className="space-y-6">
        <h2 id="gioi-han" className="text-2xl font-bold text-white">Giới hạn cần biết</h2>
        <dl className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          {LIMITS.map(([title, text]) => (
            <div key={title}>
              <dt className="font-semibold text-ink">{title}</dt>
              <dd className="mt-1.5 text-sm text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
