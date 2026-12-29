import React, { useDeferredValue, useMemo, useState } from 'react';
import { FileUp, MapPin, MapPinned } from 'lucide-react';
import ExportButtons from './ExportButtons.jsx';
import FramePicker from './FramePicker.jsx';
import { Button, CopyButton, Field, FileButton, Notice, PageHeader, Panel, Segmented, TableScroll } from './ui.jsx';
import { resolveFrame } from '../data/vn2000.js';
import { downloadCsv, downloadGeoJson, pointsToCsv } from '../utils/exports.js';
import { readTextFile } from '../utils/files.js';
import { formatDegrees, formatMetres, toDms } from '../utils/format.js';
import { pointsToGeoJson } from '../utils/geojson.js';
import { parseNumber } from '../utils/numbers.js';
import { convertPoint, convertRows, parsePoints, summarize, SWAP_HINT, SYSTEMS } from '../utils/points.js';

const DIRECTIONS = [
  { value: 'vn2000', label: 'VN-2000 sang WGS-84' },
  { value: 'wgs84', label: 'WGS-84 sang VN-2000' },
];

const EXAMPLES = {
  vn2000: 'Moc01, 1195420.500, 605120.300, 4.25\nMoc02, 1195600.250, 605300.800, 4.61\nMoc03, 1195850.120, 605050.450, 3.98',
  wgs84: 'Moc01, 10.80830601, 106.71309668, 4.25\nMoc02, 10.80992582, 106.71475235, 4.61\nMoc03, 10.81219182, 106.71247035, 3.98',
};

// Which decimals belong to which system
const show = (system) => (system === 'vn2000' ? formatMetres : formatDegrees);
const UNITS = { vn2000: 'm', wgs84: '°' };

function CoordinateInput({ system, part, value, onChange, error, example }) {
  return (
    <Field label={`${SYSTEMS[system][part]} (${UNITS[system]})`} error={error}>
      {(attributes) => (
        <input
          {...attributes}
          type="text" // number fields refuse pasted values such as 1.195.420,500
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          className="control font-mono"
          placeholder={example}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

function ResultValue({ label, value, detail, tone }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`font-mono text-xl font-semibold tabular-nums break-words ${tone}`}>{value}</dd>
      {detail && <dd className="font-mono text-sm text-muted">{detail}</dd>}
    </div>
  );
}

function SinglePoint({ system, frame, input, onInput, onShowOnMap }) {
  const values = { first: parseNumber(input.first), second: parseNumber(input.second) };
  const errorOf = (part) => (input[part].trim() && values[part] === null ? 'Không phải là một số' : null);
  const complete = values.first !== null && values.second !== null;
  const result = complete ? convertPoint(values, system, frame) : null;
  const usable = result && result.status !== 'error';
  const examples = system === 'vn2000' ? ['1195420.500', '605120.300'] : ['10.80830601', '106.71309668'];
  const output =
    usable &&
    (system === 'vn2000'
      ? [
          ['Vĩ độ', `${formatDegrees(result.lat)}°`, toDms(result.lat, 'lat', 3)],
          ['Kinh độ', `${formatDegrees(result.lon)}°`, toDms(result.lon, 'lon', 3)],
        ]
      : [
          ['X (Bắc)', `${formatMetres(result.x)} m`],
          ['Y (Đông)', `${formatMetres(result.y)} m`],
        ]);

  return (
    <Panel title="Một điểm" bodyClassName="p-4 grid gap-6 lg:grid-cols-2">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 content-start">
        {['first', 'second'].map((part, i) => (
          <CoordinateInput
            key={part}
            system={system}
            part={part}
            value={input[part]}
            onChange={(value) => onInput({ ...input, [part]: value })}
            error={errorOf(part)}
            example={examples[i]}
          />
        ))}
      </div>

      <div className="space-y-4" aria-live="polite">
        {!complete && (
          <p className="text-sm text-muted">
            Nhập {SYSTEMS[system].first} và {SYSTEMS[system].second} để xem kết quả. Số có thể viết kiểu 1195420.5 hoặc
            1.195.420,5.
          </p>
        )}
        {result && result.status !== 'ok' && <Notice level={result.status}>{result.message}.</Notice>}
        {usable && (
          <>
            <dl className="grid gap-4 sm:grid-cols-2">
              {output.map(([label, value, detail]) => (
                <ResultValue key={label} label={label} value={value} detail={detail} tone={system === 'vn2000' ? 'text-wgs' : 'text-contour'} />
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              <CopyButton
                text={
                  system === 'vn2000'
                    ? `${formatDegrees(result.lat)}, ${formatDegrees(result.lon)}`
                    : `${formatMetres(result.x)}, ${formatMetres(result.y)}`
                }
              >
                Sao chép kết quả
              </CopyButton>
              <Button variant="primary" icon={MapPin} onClick={() => onShowOnMap({ lat: result.lat, lon: result.lon })}>
                Xem trên bản đồ
              </Button>
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

const STATUS = {
  ok: { label: 'Hợp lệ', style: 'text-contour' },
  warn: { label: 'Lưu ý', style: 'text-amber' },
  error: { label: 'Lỗi', style: 'text-danger' },
};
const MAX_ROWS = 200;

function PointList({ system, frame, onSendPoints }) {
  const [ownText, setOwnText] = useState(null); // null: the example, which follows the direction
  const text = ownText ?? EXAMPLES[system];
  const [swap, setSwap] = useState(false);
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [fileError, setFileError] = useState(null);

  // Typing stays smooth while a long list is converted
  const deferredText = useDeferredValue(text);
  const parsed = useMemo(() => parsePoints(deferredText, { system, swap }), [deferredText, system, swap]);
  const rows = useMemo(() => convertRows(parsed, frame), [parsed, frame.ktt, frame.zone]);
  const count = summarize(rows);
  const problems = count.warn + count.error;
  const usable = rows.filter((row) => row.status !== 'error');
  const visible = onlyProblems && problems ? rows.filter((row) => row.status !== 'ok') : rows;

  const replaceText = (value) => {
    setOwnText(value);
    setSwap(false);
    setFileError(null);
  };
  const openFile = async (file) => {
    try {
      replaceText(await readTextFile(file, 20));
    } catch (error) {
      setFileError(error.message);
    }
  };
  const name = `toa-do-ktt-${frame.ktt}`;
  const [inFirst, inSecond, outFirst, outSecond] =
    system === 'vn2000' ? ['first', 'second', 'lat', 'lon'] : ['first', 'second', 'x', 'y'];
  const other = system === 'vn2000' ? 'wgs84' : 'vn2000';
  const cell = (value, format) => (Number.isFinite(value) ? format(value) : '');

  return (
    <Panel title="Danh sách điểm" bodyClassName="p-4 space-y-4">
      <Field
        label="Dán danh sách, mỗi dòng một điểm"
        hint={`Thứ tự: mã điểm, ${SYSTEMS[system].first}, ${SYSTEMS[system].second}, có thể thêm H và ghi chú. Ngăn cách bằng dấu phẩy, chấm phẩy, tab hoặc khoảng trắng. H giữ nguyên, không đổi hệ độ cao.`}
      >
        {(attributes) => (
          <textarea
            {...attributes}
            rows={6}
            spellCheck={false}
            className="control font-mono leading-relaxed whitespace-pre"
            value={text}
            onChange={(event) => replaceText(event.target.value)}
          />
        )}
      </Field>

      <div className="flex flex-wrap gap-2">
        <FileButton accept=".csv,.txt,.xyz,.asc,text/csv,text/plain" icon={FileUp} onFile={openFile}>Chọn file CSV, TXT</FileButton>
        <Button variant="quiet" onClick={() => replaceText(null)}>Dùng ví dụ</Button>
        <Button variant="quiet" onClick={() => replaceText('')} disabled={!text}>Xóa hết</Button>
      </div>

      {fileError && <Notice level="error" live>{fileError}</Notice>}
      {count.swapped > 0 && (
        <Notice level="warn" action={<Button onClick={() => setSwap(!swap)}>Đảo hai cột</Button>}>
          {SWAP_HINT[system]} ({count.swapped} dòng).
        </Notice>
      )}
      {parsed.header && <Notice>Dòng {parsed.header.line} được đọc là tiêu đề cột: {parsed.header.raw}</Notice>}
      {parsed.duplicates.length > 0 && (
        <Notice level="warn">Mã điểm bị trùng: {parsed.duplicates.slice(0, 5).join(', ')}{parsed.duplicates.length > 5 && ` và ${parsed.duplicates.length - 5} mã khác`}.</Notice>
      )}

      {rows.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-sm">
              {ownText === null && <span className="text-muted">Dữ liệu ví dụ, hãy thay bằng danh sách của bạn. </span>}
              {count.total} dòng: <span className="text-contour">{count.ok} hợp lệ</span>
              {count.warn > 0 && <>, <span className="text-amber">{count.warn} cần lưu ý</span></>}
              {count.error > 0 && <>, <span className="text-danger">{count.error} lỗi</span></>}
            </p>
            {problems > 0 && (
              <label className="inline-flex items-center gap-2 min-h-10 text-sm text-muted cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-contour" checked={onlyProblems} onChange={(event) => setOnlyProblems(event.target.checked)} />
                Chỉ hiện dòng cần xem lại
              </label>
            )}
          </div>

          <TableScroll label="Kết quả chuyển đổi">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="number">Dòng</th>
                  <th>Mã điểm</th>
                  <th className="number">{SYSTEMS[system].first}</th>
                  <th className="number">{SYSTEMS[system].second}</th>
                  <th className="number">{SYSTEMS[other].first}</th>
                  <th className="number">{SYSTEMS[other].second}</th>
                  <th>Kiểm tra</th>
                </tr>
              </thead>
              <tbody>
                {visible.slice(0, MAX_ROWS).map((row) => {
                  const { label, style } = STATUS[row.status];
                  return (
                    <tr key={row.line}>
                      <td className="number text-muted">{row.line}</td>
                      <td className="font-mono max-w-48 truncate" title={row.code}>{row.code}</td>
                      <td className="number">{cell(row[inFirst], show(system))}</td>
                      <td className="number">{cell(row[inSecond], show(system))}</td>
                      <td className={`number ${other === 'wgs84' ? 'text-wgs' : 'text-contour'}`}>{row.status !== 'error' && cell(row[outFirst], show(other))}</td>
                      <td className={`number ${other === 'wgs84' ? 'text-wgs' : 'text-contour'}`}>{row.status !== 'error' && cell(row[outSecond], show(other))}</td>
                      <td className="min-w-56">
                        <span className={`font-medium ${style}`}>{label}</span>
                        {row.message && <span className="text-muted">. {row.message}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
          {visible.length > MAX_ROWS && (
            <p className="text-sm text-muted">Bảng hiện {MAX_ROWS} trong {visible.length} dòng. File xuất ra có đủ tất cả.</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <ExportButtons
              onCsv={(options) => downloadCsv(`${name}.csv`, pointsToCsv(rows, frame, { ...options, status: true }))}
              onGeoJson={() => downloadGeoJson(`${name}.geojson`, pointsToGeoJson(usable, frame))}
              geoJsonDisabled={!usable.length}
            />
            <Button variant="primary" icon={MapPinned} disabled={!usable.length} onClick={() => onSendPoints(usable)}>
              Đưa {usable.length} điểm lên bản đồ
            </Button>
          </div>
        </>
      )}
      {rows.length === 0 && <p className="text-sm text-muted">Chưa có điểm nào. Dán danh sách hoặc chọn file để bắt đầu.</p>}
    </Panel>
  );
}

export default function VN2000Engine({ frameSelection, onFrameChange, onShowOnMap, onSendPoints }) {
  const [system, setSystem] = useState('vn2000');
  const [input, setInput] = useState({ first: '1195420.500', second: '605120.300' });
  const frame = resolveFrame(frameSelection);

  // Turning the direction round carries the result over, so a conversion can be checked backwards
  const changeSystem = (next) => {
    const [first, second] = [parseNumber(input.first), parseNumber(input.second)];
    const result = first !== null && second !== null ? convertPoint({ first, second }, system, frame) : null;
    if (result && result.status !== 'error') {
      setInput(
        next === 'wgs84'
          ? { first: formatDegrees(result.lat, 9), second: formatDegrees(result.lon, 9) } // exact to the millimetre
          : { first: formatMetres(result.x), second: formatMetres(result.y) }
      );
    } else setInput({ first: '', second: '' });
    setSystem(next);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Chuyển hệ VN-2000 và WGS-84">
        Chuyển một điểm hoặc cả danh sách, ngay trên máy bạn. Trong VN-2000, X là hướng Bắc và Y là hướng Đông.
      </PageHeader>

      <Panel bodyClassName="p-4 grid gap-5 lg:grid-cols-2">
        <FramePicker selection={frameSelection} onChange={onFrameChange} />
        <Segmented label="Chiều chuyển" options={DIRECTIONS} value={system} onChange={changeSystem} />
      </Panel>

      <SinglePoint system={system} frame={frame} input={input} onInput={setInput} onShowOnMap={onShowOnMap} />
      <PointList system={system} frame={frame} onSendPoints={onSendPoints} />

      <Panel title="Phạm vi sử dụng" bodyClassName="p-4 text-sm text-muted space-y-2 max-w-[80ch]">
        <p>
          Phép chiếu Transverse Mercator trên ellipsoid WGS-84, bộ 7 tham số tính chuyển EPSG:6960. Phép tính được kiểm
          thử với phần mềm PROJ (lệch không quá 2 mm) và với các điểm ở Cù Lao Chàm do Trường Đại học Mỏ – Địa chất công
          bố năm 2014.
        </p>
        <p>
          Kết quả dùng để tra cứu và học tập. Khi cắm mốc hoặc lập hồ sơ, hãy dùng số liệu đo và tham số đã được cơ quan
          có thẩm quyền xác nhận.
        </p>
      </Panel>
    </div>
  );
}
