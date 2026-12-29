import React from 'react';
import { Trash2, Undo2 } from 'lucide-react';
import ExportButtons from '../ExportButtons.jsx';
import { Button, Notice, Panel, TableScroll } from '../ui.jsx';
import { downloadCsv, downloadGeoJson, measurementToCsv } from '../../utils/exports.js';
import { formatArea, formatLength, formatMetres, toDms } from '../../utils/format.js';
import { measurementToGeoJson } from '../../utils/geojson.js';

export default function MeasurePanel({ mode, vertices, analysis, frame, pixelSize, onUndo, onClear }) {
  const { missing, issues, length, area, scale, sides } = analysis;
  const usable = length !== null && (mode === 'distance' || area !== null);
  const result = area === null ? null : formatArea(area);
  return (
    <Panel title={mode === 'area' ? 'Đo diện tích' : 'Đo khoảng cách'} bodyClassName="p-4 space-y-4">
      <div aria-live="polite" className="space-y-3">
        {missing > 0 && (
          <p className="text-sm text-muted">
            Bấm lên bản đồ để thêm đỉnh, còn thiếu {missing}. Bấm vào một mốc thì lấy đúng tọa độ của mốc đó.
          </p>
        )}
        {mode === 'distance' && length !== null && (
          <p className="font-mono text-2xl font-semibold text-amber tabular-nums">{formatLength(length)}</p>
        )}
        {result && (
          <div>
            <p className="font-mono text-2xl font-semibold text-amber tabular-nums">{result.m2}</p>
            <p className="font-mono text-sm text-muted">{result.ha}, chu vi {formatLength(length)}</p>
          </div>
        )}
        {issues.map(({ level, text }) => (
          <Notice key={text} level={level}>{text}</Notice>
        ))}
        {scale !== null && (
          <p className="text-xs text-muted">
            Tính trên mặt phẳng VN-2000, KTT {frame.kttStr}; hệ số tỷ lệ k = {scale.toFixed(6)}. Một điểm ảnh lúc này rộng{' '}
            {pixelSize < 10 ? pixelSize.toFixed(1) : Math.round(pixelSize)} m, phóng to để bấm chính xác hơn.
          </p>
        )}
      </div>

      {vertices.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button icon={Undo2} onClick={onUndo}>Bỏ đỉnh cuối</Button>
          <Button variant="danger" icon={Trash2} onClick={onClear}>Xóa phép đo</Button>
        </div>
      )}

      {usable && (
        <details className="group">
          <summary className="min-h-10 flex items-center text-sm text-ink hover:text-contour">
            Bảng đỉnh và cạnh ({vertices.length} đỉnh)
          </summary>
          <div className="space-y-3 pt-2">
            <TableScroll label="Tọa độ đỉnh và chiều dài cạnh">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="number">Đỉnh</th>
                    <th className="number">X (m)</th>
                    <th className="number">Y (m)</th>
                    <th className="number">Cạnh sau (m)</th>
                    <th className="number">Góc định hướng</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.vertices.map(({ x, y }, i) => (
                    <tr key={i}>
                      <td className="number">{i + 1}</td>
                      <td className="number">{formatMetres(x, 2)}</td>
                      <td className="number">{formatMetres(y, 2)}</td>
                      <td className="number">{sides[i] && sides[i].length.toFixed(2)}</td>
                      <td className="number">{sides[i] && toDms(sides[i].bearing, 'lon', 0).slice(0, -1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <ExportButtons
              onCsv={(options) => downloadCsv('phep-do.csv', measurementToCsv(vertices, analysis, frame, options))}
              onGeoJson={() => downloadGeoJson('phep-do.geojson', measurementToGeoJson(vertices, analysis, frame))}
            />
          </div>
        </details>
      )}
    </Panel>
  );
}
