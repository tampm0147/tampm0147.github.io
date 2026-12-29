# Capability Map: Geomatics Studio

Initiative: hoàn thiện app hiện có tại `C:\Users\Admin\workspace\tampm0147.github.io` để 4 tab chạy thật và chỉ nêu tính năng code đang làm được.

| Module id | Responsibility | Depends on |
|---|---|---|
| vn2000 | Chuyển hệ VN-2000 ↔ WGS-84, batch CSV, đo chiều dài/diện tích trên mặt phẳng VN-2000 | — |
| webgis | Bản đồ Leaflet, lớp nền, click tọa độ, đo, nhập GeoJSON, xuất CSV mốc mẫu | vn2000 |
| terrain3d | Xem mô phỏng địa hình 3D trên trình duyệt | — |
| showcase | Trang giới thiệu và điều hướng tới 3 module trên | vn2000, webgis, terrain3d |

Build order: vn2000 → webgis → terrain3d → showcase

## Boundaries

- `vn2000` sở hữu công thức chiếu, KTT, kiểm tra tọa độ hợp lệ, và phép đo mặt phẳng.
- `webgis` gọi `wgs84ToVn2000` / `vn2000Measure`; không tự viết lại công thức chiếu.
- `terrain3d` không đọc DEM/LiDAR thật trong phạm vi này.
- `showcase` chỉ được mô tả tính năng đã có trong spec của 3 module kia.

## Out of scope

PostGIS, backend, bình sai lưới, xử lý UAV, tài khoản người dùng, deploy production.
