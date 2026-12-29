# Implementation Plan: Geomatics Studio honesty pass

## Overview

Giữ engine VN-2000 và WebGIS đang chạy. Sửa UI để chỉ nêu tính năng code làm được: bỏ claim GNSS/PostGIS/UAV, ghi nhãn mốc mẫu, ghi tab 3D là mô phỏng.

## Architecture Decisions

- Không đổi công thức chiếu hay 7 tham số Helmert.
- Không thêm dependency, backend, hay nhập mốc người dùng.
- `webgis` tiếp tục gọi `vn2000.js`; không nhân bản công thức.
- Showcase và Header chỉ mô tả 3 công cụ trong spec.

## Task List

### Phase 1: vn2000
- [ ] Task 1: Làm sạch copy VN-2000 cho khớp spec

### Checkpoint: vn2000
- [ ] `npm test` pass

### Phase 2: webgis
- [ ] Task 2: Ghi nhãn mốc mẫu và giữ đo/CSV

### Checkpoint: webgis
- [ ] Click bản đồ, đo, xuất CSV vẫn dùng được

### Phase 3: terrain3d + showcase
- [ ] Task 3: Tab 3D ghi rõ mô phỏng, bỏ số liệu giả
- [ ] Task 4: Showcase, Header, Footer chỉ nêu tính năng thật

### Checkpoint: Complete
- [ ] `npm test` và `npm run build` pass
- [ ] Mở đủ 4 tab trên dev server

## Risks and Mitigations

- Đổi copy quá tay làm mất thông tin học thuật: chỉ xóa claim app không làm được.
- Google Maps thiếu key: giữ fallback OSM như hiện tại.
- Working tree đã có sửa chưa commit: không reset, chỉ sửa file cần cho spec.

## Open Questions

Giữ mặc định trong SPEC.md: không nạp DEM thật, không nhập mốc, giữ 63 tỉnh trước 7/2025.
