# Spec: Geomatics Studio

Nguồn sự thật cho app hiện có. Capability map: [CAPABILITY-MAP.md](CAPABILITY-MAP.md).

## Objective

Geomatics Studio là trang web tĩnh của Trần Thanh Tâm (HCMUNRE) để:

1. Giới thiệu đúng những công cụ đang chạy trên trang.
2. Chuyển tọa độ VN-2000 ↔ WGS-84 theo KTT tỉnh (địa giới trước 01/07/2025) hoặc múi 6°.
3. Xem bản đồ, lấy tọa độ, đo khoảng cách/diện tích trên mặt phẳng VN-2000.
4. Xem mô phỏng địa hình 3D trên trình duyệt.

Người dùng: anh Tâm và người mở trang portfolio. Thành công khi 4 tab mở được, số liệu chuyển hệ khớp test, và UI không bịa GNSS/PostGIS/UAV/DEM.

### Module `vn2000`

- Đầu vào VN-2000: X = Bắc (northing, m), Y = Đông (easting, m).
- Đầu vào WGS-84: vĩ độ, kinh độ (độ thập phân).
- Hệ quy chiếu tính toán: VN-2000 Transverse Mercator trên ellipsoid WGS-84, false easting 500000 m, false northing 0 m.
- Múi 3°: k = 0.9999, KTT lấy từ bảng 63 tỉnh trong `src/data/vn2000.js`.
- Múi 6°: k = 0.9996, KTT 105°, 111° hoặc 117°.
- 7 tham số Helmert trong `getVN2000ProjDef` là bộ đang dùng trong code; UI không được gọi chúng là “chuẩn xác của Cục Đo đạc” nếu chưa gắn nguồn kiểm chứng trong spec này.
- Điểm ngoài hộp Việt Nam (lat 6.5–24, lon 102–117.5) bị gắn `isValid = false`.
- Batch: mỗi dòng `id, value1, value2`.
- Đo: đổi các đỉnh sang VN-2000 múi 3° của KTT đang chọn, rồi tính chiều dài đường gãy và diện tích vòng khép.

### Module `webgis`

- Bản đồ Leaflet, tâm mặc định khu vực TP.HCM.
- Lớp nền bắt buộc: OSM tối, Esri vệ tinh, OSM.
- Lớp nền Google chỉ bật khi có `VITE_GOOGLE_MAPS_API_KEY`; thiếu key thì nút bị khóa, app vẫn chạy.
- Click bản đồ hiện WGS-84 và VN-2000 theo tỉnh/KTT đang chọn.
- Đo khoảng cách (≥ 2 điểm) và diện tích (≥ 3 điểm) bằng `vn2000Measure`.
- Nhập GeoJSON để vẽ lên bản đồ; file sai thì báo lỗi, không crash.
- Danh mục mốc hiện tại là 3 điểm mẫu cứng. UI phải ghi rõ “mốc mẫu”, không gọi là dữ liệu đo thật.
- Xuất CSV các mốc đang hiện, tọa độ VN-2000 theo KTT đang chọn.

### Module `terrain3d`

- Đây là mô phỏng WebGL: mặt địa hình sinh bằng hàm tuần hoàn, không nạp DEM, DSM hay point cloud thật.
- HUD không được hiện số liệu đo thật như “840m” hay “16,384 pts” nếu đó không phải dữ liệu nạp vào.
- Mặt cắt SVG là hình minh họa, phải ghi rõ là minh họa.

### Module `showcase`

- Chỉ mô tả 3 công cụ đang có: chuyển hệ VN-2000, WebGIS đo đạc, mô phỏng 3D.
- Không nêu PostGIS, UAV processing, bình sai lưới, hay KPI đo đạc nếu app không làm các việc đó.
- Header không giả lập trạng thái GNSS RTK.

## Tech Stack

- React 19, Vite 8, Tailwind CSS 4
- Leaflet 1.9, proj4 2.22, Three.js 0.186
- Kiểm thử: Node.js built-in test runner (`node --test`)
- Không thêm dependency mới trong phạm vi spec này

## Commands

```
Dev:   npm run dev
Test:  npm test
Build: npm run build
Preview sau build: npm run preview
```

Thư mục làm việc: `C:\Users\Admin\workspace\tampm0147.github.io`

## Project Structure

```
CAPABILITY-MAP.md     → ranh giới module và thứ tự làm
SPEC.md               → spec này
tasks/plan.md         → kế hoạch triển khai
tasks/todo.md         → danh sách task
src/App.jsx           → chuyển 4 tab
src/data/vn2000.js    → engine chiếu và đo
src/data/vn2000.test.js
src/components/VN2000Engine.jsx
src/components/WebGISMap.jsx
src/components/TerrainViewer3D.jsx
src/components/Showcase.jsx
src/components/Header.jsx
src/components/Footer.jsx
src/utils/googleMapsLoader.js
```

## Code Style

Giữ JSX hiện tại: function component, named export default, tiếng Việt trên UI.

```javascript
export function wgs84ToVn2000(lat, lon, ktt, zone = 3) {
  const vnDef = getVN2000ProjDef(ktt, zone);
  const [y, x] = proj4('EPSG:4326', vnDef, [parseFloat(lon), parseFloat(lat)]);
  return {
    x: Number(x.toFixed(3)),
    y: Number(y.toFixed(3)),
    isValid: isPlausible(parseFloat(lat), parseFloat(lon)),
  };
}
```

- Tọa độ VN-2000 luôn ghi X Bắc, Y Đông.
- Không tự giả định KTT; luôn lấy từ tỉnh hoặc múi 6° người dùng chọn.
- Comment chỉ khi giải thích lý do, bằng tiếng Anh.

## Testing Strategy

- Unit: `npm test` cho `src/data/vn2000.test.js`.
- Giữ các test hiện có: 63 KTT, so với PROJ, điểm Cù Lao Chàm, đo ô 1 km, tọa độ đảo, Hoàng Sa/Trường Sa.
- Không bắt buộc thêm E2E framework.
- UI: mở `npm run dev`, đi hết 4 tab, click bản đồ, đo, chuyển tab VN-2000.
- Build: `npm run build` phải exit 0.

Ngưỡng số đang dùng trong test:

- X/Y so với PROJ: ≤ 0.002 m
- Lat/lon Cù Lao Chàm: ≤ 1e-7 độ
- Đường qua 4 góc ô 1 km: 3000 m ± 0.1 m
- Diện tích ô 1 km: 1 000 000 m² ± 100 m²

## Boundaries

- Always: chạy `npm test` trước khi coi module `vn2000` xong; giữ X/Y đúng nghĩa Bắc/Đông; ghi rõ dữ liệu mẫu và mô phỏng.
- Ask first: thêm dependency, đổi công thức chiếu, đổi 7 tham số Helmert, thêm backend, deploy, commit, push.
- Never: commit secret hoặc `.env`; sửa `node_modules`; xóa test đang fail để lấy màu xanh; bịa số GNSS/DEM/KPI.

## Success Criteria

- `npm test` pass; `npm run build` pass.
- `npm run dev` mở được 4 tab Showcase, WebGIS, VN-2000, 3D.
- VN-2000 khớp test hiện có (sai số X/Y ≤ 0.002 m so với PROJ).
- WebGIS click ra WGS-84 + VN-2000 theo KTT đã chọn; đo ô 1 km nằm trong ngưỡng test.
- Showcase và Header không còn claim GNSS RTK, PostGIS, UAV processing.
- Tab 3D ghi rõ “mô phỏng”, không ghi số liệu DEM/LiDAR giả.
- Danh mục mốc WebGIS ghi rõ là mốc mẫu.

## Open Questions

- Có nạp DEM thật vào tab 3D không? Mặc định spec này: không, chỉ mô phỏng trung thực.
- Có cho nhập/lưu mốc người dùng không? Mặc định spec này: không, giữ 3 mốc mẫu và ghi nhãn.
- Có cập nhật danh sách tỉnh sau sáp nhập 01/07/2025 không? Mặc định: giữ 63 tỉnh trước 7/2025 như code và test hiện tại.
