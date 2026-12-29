# Học phần — kho tri thức chuyên ngành trên Geomatics Studio

Ngày: 2026-12-30  
Dự án: `C:\Users\Admin\workspace\tampm0147.github.io`  
Nguồn kiến thức: `D:\DAI_HOC` (chỉ đọc)

## Mục tiêu

Đưa kiến thức chuyên ngành Trắc địa – Bản đồ / GIS / Viễn thám / Địa chính từ kho `D:\DAI_HOC` lên website công khai dưới dạng tab **Học phần**. Người xem thấy danh mục môn HK1–HK6, tóm tắt gốc, và tên tài liệu nguồn. Site không phát hành file gốc.

## Phạm vi

Trong phạm vi bản đầu:

- Tab mới trên SPA hiện tại (Showcase, WebGIS, VN-2000, Terrain 3D).
- Chỉ môn chuyên ngành có thư mục trong HK1–HK6.
- Mỗi môn: tên, học kỳ, một câu tóm tắt, 5–8 ý chính, 2–5 nguồn (tên + loại).
- Hai môn HK6 chưa có file vẫn hiện thẻ, nhãn kho chưa có tài liệu, không bịa ý chính.

Ngoài phạm vi bản đầu:

- Copy PDF, slide, đề thi, đáp án, bài làm, MSSV, bộ cài, dữ liệu đo.
- Môn đại cương, lý luận, ngoại ngữ, Toán cao cấp (`TCC`/`TCC2`), Điện tử quang, Luật đất đai.
- HK7–HK9, NCKH, GEOAI, phần mềm trong `99_Phan_Mem_Va_Kien_Thuc`.
- Công cụ tính mới (bình sai, GNSS, NDVI). Chỉ liên kết tới 3 công cụ đang có.
- Hiện đường dẫn `D:\` hoặc cho tải file.

## Danh sách môn

| Học kỳ | Môn | Thư mục kho |
|---|---|---|
| HK1 | Nhập môn Trắc địa | `01_Hoc_Ky_1\Nhap_mon_Trac_dia` |
| HK1 | Địa mạo | `01_Hoc_Ky_1\Dia_mao` |
| HK2 | Trắc địa đại cương | `02_Hoc_Ky_2\Trac_dia_dai_cuong` |
| HK2 | Bản đồ đại cương | `02_Hoc_Ky_2\Ban_do_dai_cuong` |
| HK3 | GIS đại cương | `03_Hoc_Ky_3\GIS_Dai_cuong` |
| HK3 | Thực tập trắc địa đại cương | `03_Hoc_Ky_3\Thuc_tap_trac_dia_dai_cuong` |
| HK3 | Xử lý số liệu trắc địa | `03_Hoc_Ky_3\Xu_ly_so_lieu_trac_dia` |
| HK4 | Bản đồ địa hình | `04_Hoc_Ky_4\BandoDiaHinh` |
| HK4 | Biên tập bản đồ số | `04_Hoc_Ky_4\bien_tap_ban_do_so` |
| HK4 | Bình sai lưới trắc địa | `04_Hoc_Ky_4\Binh_sai_luoi_trac_dia` |
| HK4 | Cơ sở đo ảnh | `04_Hoc_Ky_4\Co_so_do_anh` |
| HK4 | Cơ sở trắc địa công trình | `04_Hoc_Ky_4\Co_so_trac_dia_cong_trinh` |
| HK4 | Đo đạc địa chính | `04_Hoc_Ky_4\Do_dac_dia_chinh` |
| HK4 | Trắc địa cao cấp đại cương | `04_Hoc_Ky_4\Trac_dia_cao_cap_dai_cuong` |
| HK5 | Bản đồ địa chính | `05_Hoc_Ky_5\Ban_do_dia_chinh` |
| HK5 | Cơ sở viễn thám | `05_Hoc_Ky_5\Co_so_vien_tham` |
| HK5 | Đo đạc địa hình | `05_Hoc_Ky_5\Do_dac_dia_hinh` |
| HK5 | Hệ thống định vị toàn cầu | `05_Hoc_Ky_5\He_thong_dinh_vi_toan_cau` |
| HK5 | Thành lập bản đồ từ ảnh hàng không | `05_Hoc_Ky_5\Phuong_phap_thanh_lap_ban_do_tu_anh_hang_khong` |
| HK5 | Thực tập | `05_Hoc_Ky_5\THUC_TAP` |
| HK5 | Xây dựng lưới | `05_Hoc_Ky_5\Xay_dung_luoi` |
| HK6 | Địa tin học | `06_Hoc_Ky_6\Dia_tin_hoc_tu_Ki_6` |
| HK6 | Phân tích không gian | `06_Hoc_Ky_6\PHAN TICH KHONG GIAN` |
| HK6 | Thống kê không gian | `06_Hoc_Ky_6\THONG_KE_KHONG_GIAN` |
| HK6 | Viễn thám | `06_Hoc_Ky_6\vientham` |
| HK6 | Xây dựng CSDL không gian | `06_Hoc_Ky_6\XAY_DUNG_CO_SO_DU_LIEU_KHONG_GIAN` |
| HK6 | Thể hiện dữ liệu địa lý | `06_Hoc_Ky_6\THE_HIEN_DU_LIEU_DIA_LY` (kho trống lúc khảo sát 2026-12-30) |
| HK6 | Xử lý và giải đoán ảnh vệ tinh | `06_Hoc_Ky_6\XU_LY_VA_GIAI_DOAN_ANH_VE_TINH` (kho trống lúc khảo sát 2026-12-30) |

## Kiến trúc

SPA React/Vite giữ nguyên mô hình tab trong `App.jsx`.

- `src/data/curriculum.js`: dữ liệu môn, hàm lọc.
- `src/data/curriculum.test.js`: kiểm tra schema.
- `src/components/Curriculum.jsx`: giao diện tab Học phần.
- Sửa `src/App.jsx`, `src/components/Header.jsx`, `src/components/Footer.jsx` để thêm tab `curriculum`.
- Showcase có nút mở tab Học phần.

Không thêm router, backend, hay bước fetch lúc chạy. `D:\DAI_HOC` chỉ dùng lúc soạn nội dung trên máy local.

## Mô hình dữ liệu

```js
{
  id: 'binh-sai-luoi',
  semester: 4,
  title: 'Bình sai lưới trắc địa',
  summary: 'Một câu.',
  status: 'ready', // hoặc 'missing'
  points: ['ý 1', '...'], // 5–8 phần tử khi status=ready; [] khi missing
  sources: [
    { title: 'Tên tài liệu đúng như trong kho', kind: 'Giáo trình' }
  ],
  tools: ['webgis'], // tập con của showcase không dùng; chỉ webgis | vn2000 | terrain3d
  sourceFolder: '04_Hoc_Ky_4/Binh_sai_luoi_trac_dia' // không render
}
```

`kind` chỉ nhận: `Giáo trình`, `Bài giảng`, `Quy phạm`, `Thực hành`, `Tham khảo`.

Quy tắc nguồn:

- Lấy 2–5 tài liệu có thật trong thư mục môn.
- Ưu tiên giáo trình, bài giảng, thông tư/quy phạm.
- Không lấy đề thi, đáp án, bài làm, file có MSSV.
- `title` là tên hiển thị đã làm sạch (bỏ đuôi file nếu cần), không phải đường dẫn đĩa.
- Môn `missing`: `points = []`, `sources = []`.

## Giao diện

- Header/Footer/mobile: tab **Học phần**, badge `Curriculum`.
- Đầu trang: số môn, chip lọc Tất cả / HK1–HK6, ô tìm theo tên môn.
- Lưới thẻ: tên, học kỳ, câu tóm tắt.
- Bấm thẻ: mở chi tiết ngay dưới lưới (không trang riêng).
- Chi tiết môn `ready`: 5–8 ý chính; danh sách nguồn dạng `Tên — Loại`; nút mở công cụ nếu `tools` có phần tử.
- Chi tiết môn `missing`: câu “Kho học kỳ này chưa có tài liệu để tóm tắt.”
- Không hiện `sourceFolder` hay `D:\`.
- Giữ palette và font hiện tại (`#060b18`, `#00d4aa`, mono).

## Nội dung

- Ý chính viết lại bằng lời của chủ site sau khi đọc tài liệu trong thư mục môn.
- Công thức, tên quy chuẩn, ngưỡng sai số chỉ ghi khi tài liệu kho nêu rõ.
- Không chép nguyên văn giáo trình.
- Không bịa số liệu thành tích hay KPI mới trên tab này.

## Kiểm thử và tiêu chí xong

- `curriculum.test.js`: đủ 28 môn; `id` không trùng; `semester` 1–6; môn `ready` có 5–8 `points` và 2–5 `sources` với `kind` hợp lệ; môn `missing` không có points/sources; `tools` chỉ gồm `webgis|vn2000|terrain3d`; không chuỗi nào chứa `D:\` hay `DAI_HOC`.
- `npm test` và `npm run build` chạy thành công.
- Trình duyệt: mở tab Học phần, lọc HK4, tìm “bình sai”, mở chi tiết, thấy nguồn dạng tên + loại, bấm công cụ sang đúng tab, kiểm tra mobile.

Xong khi tab chạy với đủ 28 môn đã liệt kê, nội dung `ready` đối chiếu được với kho, và không có file gốc nào bị đưa vào repo.

## Rủi ro

- Một số thư mục HK5 rất lớn (thực tập, ảnh hàng không). Chỉ đọc mục lục, đề cương, bài giảng, ghi chú; không nạp toàn bộ dữ liệu đo.
- Tên file trong kho có thể lệch tên môn. `title` môn dùng tên chương trình; `sources[].title` dùng tên tài liệu đã đối chiếu.
- Site đang public tại `tampm.is-a.dev`. Mọi nội dung tab này coi như công khai.
