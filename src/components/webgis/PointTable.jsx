import React, { useState } from 'react';
import { LocateFixed, Trash2 } from 'lucide-react';
import ExportButtons from '../ExportButtons.jsx';
import { Button, IconButton, Notice, Panel, TableScroll } from '../ui.jsx';
import { wgs84ToVn2000 } from '../../data/vn2000.js';
import { downloadCsv, downloadGeoJson, pointsToCsv } from '../../utils/exports.js';
import { formatDegrees, formatMetres } from '../../utils/format.js';
import { pointsToGeoJson } from '../../utils/geojson.js';

const PAGE = 100;

export default function PointTable({ points, frame, onRename, onRemove, onClear, onZoom, onRestoreSamples }) {
  const [limit, setLimit] = useState(PAGE);
  const inFrame = (point) => {
    const { x, y, isValid } = wgs84ToVn2000(point.lat, point.lon, frame.ktt, frame.zone);
    return isValid ? { ...point, x, y } : { ...point, x: NaN, y: NaN }; // VN-2000 ends at the border
  };
  const metres = (value) => (Number.isFinite(value) ? formatMetres(value) : 'ngoài VN-2000');
  const samples = points.some((point) => point.sample);
  const name = `moc-ktt-${frame.ktt}`;

  return (
    <Panel
      title={`Danh sách mốc (${points.length})`}
      actions={points.length > 0 && <Button variant="danger" icon={Trash2} onClick={onClear}>{samples ? 'Xóa điểm mẫu' : 'Xóa hết'}</Button>}
      bodyClassName="p-4 space-y-4"
    >
      {samples && (
        <Notice>
          Ba điểm này là dữ liệu mẫu, không phải số liệu đo. Chúng tự biến mất khi bạn thêm mốc của mình.
        </Notice>
      )}
      {points.length === 0 ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <p>Chưa có mốc nào. Nhập file, hoặc chọn “Thêm mốc” rồi bấm lên bản đồ.</p>
          <Button onClick={onRestoreSamples}>Hiện lại điểm mẫu</Button>
        </div>
      ) : (
        <>
          <TableScroll label="Danh sách mốc">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã điểm</th>
                  <th className="number">X (Bắc)</th>
                  <th className="number">Y (Đông)</th>
                  <th className="number">Vĩ độ</th>
                  <th className="number">Kinh độ</th>
                  <th className="number">H (m)</th>
                  <th>Ghi chú</th>
                  <th><span className="sr-only">Thao tác</span></th>
                </tr>
              </thead>
              <tbody>
                {points.slice(0, limit).map((point) => {
                  const { x, y } = inFrame(point);
                  return (
                    <tr key={point.id}>
                      <td className="min-w-36">
                        <input
                          aria-label={`Mã của điểm ${point.code}`}
                          value={point.code}
                          onChange={(event) => onRename(point.id, event.target.value)}
                          className="w-full min-h-9 px-2 -mx-2 rounded bg-transparent border border-transparent hover:border-edge focus:border-edge font-mono text-ink"
                        />
                      </td>
                      <td className="number text-contour">{metres(x)}</td>
                      <td className="number text-contour">{metres(y)}</td>
                      <td className="number text-wgs">{formatDegrees(point.lat)}</td>
                      <td className="number text-wgs">{formatDegrees(point.lon)}</td>
                      <td className="number">{point.h === null ? '' : formatMetres(point.h)}</td>
                      <td className="min-w-40 max-w-64 truncate text-muted" title={point.note}>{point.note}</td>
                      <td>
                        <div className="flex justify-end">
                          <IconButton icon={LocateFixed} label={`Phóng tới ${point.code}`} onClick={() => onZoom([point])} />
                          <IconButton icon={Trash2} variant="danger" label={`Xóa ${point.code}`} onClick={() => onRemove(point.id)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
          {points.length > limit && (
            <Button onClick={() => setLimit(limit + PAGE)}>Hiện thêm (còn {points.length - limit} mốc)</Button>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-sm text-muted">Xuất danh sách:</span>
            <ExportButtons
              onCsv={(options) => downloadCsv(`${name}.csv`, pointsToCsv(points.map(inFrame), frame, options))}
              onGeoJson={() => downloadGeoJson(`${name}.geojson`, pointsToGeoJson(points.map(inFrame), frame))}
            />
          </div>
          <p className="text-xs text-muted">Cả hai loại file đều nhập lại được vào trang này. GeoJSON luôn dùng WGS-84 theo chuẩn RFC 7946.</p>
        </>
      )}
    </Panel>
  );
}
