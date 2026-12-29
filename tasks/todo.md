# Tasks: Geomatics Studio

## Task 1: Làm sạch copy VN-2000 cho khớp spec

**Description:** Engine đã có test. Chỉ sửa câu UI đang claim quá mức về 7 tham số / độ chính xác, không đổi công thức.

**Acceptance criteria:**
- [x] `npm test` pass, gồm 6 test hiện có
- [x] Trang VN-2000 không còn câu “7 tham số … chuẩn xác của Cục Đo đạc”
- [ ] Vẫn chuyển được một điểm và batch, xuất CSV

**Verification:**
- [x] Tests pass: `npm test`
- [ ] Manual check: tab VN-2000, đổi chiều, batch

**Dependencies:** None

**Files likely touched:**
- `src/components/VN2000Engine.jsx`

**Estimated scope:** Small: 1 file

## Task 2: Ghi nhãn mốc mẫu và giữ đo/CSV

**Description:** 3 mốc trên WebGIS là dữ liệu mẫu. Ghi rõ trên bảng, giữ click tọa độ, đo, GeoJSON, CSV.

**Acceptance criteria:**
- [ ] Bảng mốc ghi “mốc mẫu”
- [ ] Click bản đồ hiện WGS-84 và VN-2000 theo KTT đang chọn
- [ ] Đo khoảng cách/diện tích và xuất CSV vẫn chạy

**Verification:**
- [ ] Tests pass: `npm test`
- [ ] Manual check: tab WebGIS

**Dependencies:** Task 1

**Files likely touched:**
- `src/components/WebGISMap.jsx`

**Estimated scope:** Small: 1 file

## Task 3: Tab 3D ghi rõ mô phỏng, bỏ số liệu giả

**Description:** Địa hình procedural không phải DEM/LiDAR. Sửa tiêu đề, HUD và mặt cắt để không bịa số đo.

**Acceptance criteria:**
- [ ] Tiêu đề/mô tả ghi “mô phỏng”
- [ ] HUD không hiện 16,384 pts hay 12m–840m như số đo thật
- [ ] Mặt cắt SVG ghi là hình minh họa

**Verification:**
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: tab 3D

**Dependencies:** None

**Files likely touched:**
- `src/components/TerrainViewer3D.jsx`

**Estimated scope:** Small: 1 file

## Task 4: Showcase, Header, Footer chỉ nêu tính năng thật

**Description:** Bỏ KPI/dự án/GNSS giả. Điều hướng 4 tab giữ nguyên.

**Acceptance criteria:**
- [ ] Header không còn `GNSS: RTK FIX`
- [ ] Showcase không còn PostGIS, UAV processing, bình sai lưới, KPI ±0.005m
- [ ] 4 tab vẫn chuyển được

**Verification:**
- [ ] Tests pass: `npm test`
- [ ] Build succeeds: `npm run build`
- [ ] Manual check: Showcase, Header, Footer, 4 tab

**Dependencies:** Task 2, Task 3

**Files likely touched:**
- `src/components/Showcase.jsx`
- `src/components/Header.jsx`
- `src/components/Footer.jsx`

**Estimated scope:** Medium: 3 files

## Checkpoint: Complete
- [ ] All acceptance criteria met
- [ ] `npm test` pass
- [ ] `npm run build` pass
- [ ] Dev server mở đủ 4 tab
