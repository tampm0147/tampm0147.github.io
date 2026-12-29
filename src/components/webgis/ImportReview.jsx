import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, MapPinPlus, X } from 'lucide-react';
import { Button, Notice, Panel, Segmented, TableScroll } from '../ui.jsx';
import { formatDegrees, formatMetres } from '../../utils/format.js';
import { metresToDegrees } from '../../utils/geojson.js';
import { convertRows, parsePoints, summarize, SWAP_HINT, SYSTEMS } from '../../utils/points.js';

const SYSTEM_OPTIONS = [
  { value: 'vn2000', label: 'VN-2000 (mét)' },
  { value: 'wgs84', label: 'WGS-84 (độ)' },
];
const PREVIEW = 6;

// What a CSV file will become, before anything is added to the map
function PointFileReview({ file, frame, onAdd, onCancel }) {
  const [system, setSystem] = useState(() => parsePoints(file.text).system);
  const [swap, setSwap] = useState(false);
  const parsed = useMemo(() => parsePoints(file.text, { system, swap }), [file.text, system, swap]);
  const rows = useMemo(() => convertRows(parsed, frame), [parsed, frame.ktt, frame.zone]);
  const count = summarize(rows);
  const usable = rows.filter((row) => row.status !== 'error');
  const problems = rows.filter((row) => row.status !== 'ok');
  const format = system === 'vn2000' ? formatMetres : formatDegrees;

  return (
    <>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Segmented label="Tọa độ trong file" options={SYSTEM_OPTIONS} value={system} onChange={(value) => { setSystem(value); setSwap(false); }} />
        <p className="flex-1 basis-64 text-sm text-muted">
          {system === 'vn2000'
            ? `Đọc theo hệ chiếu đang chọn: ${frame.name}, KTT ${frame.kttStr}, múi ${frame.zone}°. Nếu file thuộc tỉnh khác, đổi “Hệ chiếu VN-2000” trước khi thêm.`
            : 'Vĩ độ, kinh độ tính bằng độ thập phân.'}
        </p>
      </div>

      {count.swapped > 0 && (
        <Notice level="warn" action={<Button icon={ArrowLeftRight} onClick={() => setSwap(!swap)}>Đảo hai cột</Button>}>
          {SWAP_HINT[system]} ({count.swapped} dòng).
        </Notice>
      )}

      {rows.length > 0 && (
        <TableScroll label="Xem trước các dòng của file">
          <table className="data-table">
            <thead>
              <tr>
                <th className="number">Dòng</th>
                <th>Mã điểm</th>
                <th className="number">{SYSTEMS[system].first}</th>
                <th className="number">{SYSTEMS[system].second}</th>
                <th>Kiểm tra</th>
              </tr>
            </thead>
            <tbody>
              {(problems.length ? problems : rows).slice(0, PREVIEW).map((row) => (
                <tr key={row.line}>
                  <td className="number text-muted">{row.line}</td>
                  <td className="font-mono max-w-40 truncate">{row.code}</td>
                  <td className="number">{row.first === null ? '' : format(row.first)}</td>
                  <td className="number">{row.second === null ? '' : format(row.second)}</td>
                  <td className={`min-w-56 ${{ ok: 'text-contour', warn: 'text-amber', error: 'text-danger' }[row.status]}`}>{row.message || 'Hợp lệ'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
      <p className="text-sm text-muted">
        {problems.length
          ? `Đang hiện ${Math.min(PREVIEW, problems.length)} trong ${problems.length} dòng cần xem lại. ${count.error} dòng lỗi sẽ không được thêm.`
          : `Đang hiện ${Math.min(PREVIEW, rows.length)} dòng đầu, cả ${rows.length} dòng đều hợp lệ.`}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" icon={MapPinPlus} disabled={!usable.length} onClick={() => onAdd(usable)}>
          Thêm {usable.length} mốc
        </Button>
        <Button variant="quiet" icon={X} onClick={onCancel}>Hủy</Button>
      </div>
    </>
  );
}

// A GeoJSON file in metres does not follow the standard; the user confirms its meridian
function ProjectedFileReview({ file, frame, onAdd, onCancel }) {
  const { source, data } = file.info;
  const target = source ?? frame;
  const outcome = useMemo(() => {
    try {
      return { data: metresToDegrees(data, target) };
    } catch (error) {
      return { error: error.message };
    }
  }, [data, target.ktt, target.zone]);

  return (
    <>
      <p className="text-sm">
        Tọa độ trong file là mét, không phải kinh độ và vĩ độ.{' '}
        {source
          ? `File ghi hệ VN-2000 với KTT ${source.ktt}°, múi ${source.zone}°, trang sẽ đọc theo đúng hệ đó.`
          : `File không ghi kinh tuyến trục. Trang sẽ đọc theo hệ chiếu đang chọn: ${frame.name}, KTT ${frame.kttStr}, múi ${frame.zone}°. Nếu không đúng, đổi “Hệ chiếu VN-2000” trước khi thêm.`}
      </p>
      {outcome.error && <Notice level="error">{outcome.error}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" icon={MapPinPlus} disabled={!outcome.data} onClick={() => onAdd(outcome.data)}>
          Chuyển và thêm vào bản đồ
        </Button>
        <Button variant="quiet" icon={X} onClick={onCancel}>Hủy</Button>
      </div>
    </>
  );
}

export default function ImportReview({ file, frame, onAddPoints, onAddGeoJson, onCancel }) {
  return (
    <Panel title={`Nhập ${file.name}`} className="border-contour/60" bodyClassName="p-4 space-y-4">
      {file.kind === 'points' ? (
        <PointFileReview file={file} frame={frame} onAdd={onAddPoints} onCancel={onCancel} />
      ) : (
        <ProjectedFileReview file={file} frame={frame} onAdd={onAddGeoJson} onCancel={onCancel} />
      )}
    </Panel>
  );
}
