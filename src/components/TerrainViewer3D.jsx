import React, { useDeferredValue, useMemo, useState, useTransition } from 'react';
import { Download, FileUp, Undo2 } from 'lucide-react';
import SectionChart from './terrain/SectionChart.jsx';
import SurfaceCanvas from './terrain/SurfaceCanvas.jsx';
import { Button, Field, FileButton, Notice, PageHeader, Panel, Segmented } from './ui.jsx';
import { downloadCsv } from '../utils/exports.js';
import { readTextFile } from '../utils/files.js';
import { RAMP_CSS } from '../utils/ramp.js';
import {
  boundsOf, dropLongTriangles, exampleFile, GRID_SIZE, heightStats, longestSides, median, parseHeights, sectionThrough,
  simulatedSurface, surfaceFromPoints,
} from '../utils/terrain.js';

const SIMULATION = simulatedSurface();
const EXAMPLE = 'mau-mo-phong.csv';
const MODES = [
  { value: 'surface', label: 'Bề mặt' },
  { value: 'wireframe', label: 'Lưới tam giác' },
  { value: 'points', label: 'Điểm' },
];
const ORDERS = [
  { value: 'north', label: 'X Bắc, Y Đông' },
  { value: 'east', label: 'X Đông, Y Bắc' },
];
const AXES = [
  { value: 'ew', label: 'Tây sang Đông' },
  { value: 'ns', label: 'Nam lên Bắc' },
];
const GAPS = [
  { value: 0, label: 'Nối tất cả các điểm' },
  { value: 10, label: 'Bỏ cạnh dài hơn 10 lần thường gặp' },
  { value: 5, label: 'Bỏ cạnh dài hơn 5 lần thường gặp' },
  { value: 3, label: 'Bỏ cạnh dài hơn 3 lần thường gặp' },
];
const metres = (value, digits = 2) => `${value.toFixed(digits)} m`;
const wantsStillness = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function readSource(source, order, hasCode) {
  if (!source) return { surface: SIMULATION, points: null, error: null };
  try {
    const points = parseHeights(source.text, { order, hasCode });
    return { surface: surfaceFromPoints(points, source.name), points, error: null };
  } catch (error) {
    return { surface: null, points: null, error: error.message };
  }
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-mono text-lg font-semibold text-ink">{value}</dd>
    </div>
  );
}

function FileNotes({ points, surface, order }) {
  const { skipped, noData, problems, orderKnown, contradiction } = points;
  return (
    <>
      {contradiction && (
        <Notice level="warn">Số liệu giống thứ tự ngược lại. Chọn sai thứ tự thì địa hình bị lật như soi gương.</Notice>
      )}
      {!orderKnown && order === 'auto' && (
        <Notice>
          Số liệu không cho biết cột nào là hướng Bắc. Trang đang đọc X là Bắc; nếu file ghi hướng Đông trước, hãy đổi lại.
        </Notice>
      )}
      {skipped > 0 && (
        <Notice level="warn">
          Bỏ qua {skipped} dòng: {problems.map(({ line, reason }) => `dòng ${line} ${reason}`).join('; ')}
          {skipped > problems.length && '…'}
        </Notice>
      )}
      {noData > 0 && <Notice>{noData} điểm mang mã “không có số liệu” (như -9999) đã được loại.</Notice>}
      {surface.thinned && (
        <Notice>
          File có {points.count} điểm. Bề mặt dựng từ mỗi {surface.thinned} điểm lấy 1; thống kê tính trên toàn bộ.
        </Notice>
      )}
      {surface.unused > 0 && <Notice>{surface.unused} điểm trùng vị trí với điểm khác, không dùng để dựng bề mặt.</Notice>}
    </>
  );
}

export default function TerrainViewer3D() {
  const [source, setSource] = useState(null); // { name, text }; null shows the simulation
  const [order, setOrder] = useState('auto');
  const [hasCode, setHasCode] = useState('auto');
  const [fileError, setFileError] = useState(null);
  const [reading, startReading] = useTransition();
  const [mode, setMode] = useState('surface');
  const [exaggeration, setExaggeration] = useState(1.5);
  const [gap, setGap] = useState(0);
  const [spin, setSpin] = useState(() => !wantsStillness());
  const [axis, setAxis] = useState('ew');
  const [position, setPosition] = useState(50);
  const [probe, setProbe] = useState(null);

  const { surface: ownSurface, points, error } = useMemo(() => readSource(source, order, hasCode), [source, order, hasCode]);
  const surface = ownSurface ?? SIMULATION;
  const own = surface !== SIMULATION;
  const sides = useMemo(() => (own ? longestSides(surface) : null), [surface]);
  const usual = useMemo(() => (sides ? median(sides) : 0), [sides]);
  const triangles = useMemo(
    () => (own && gap ? dropLongTriangles(surface.triangles, sides, usual * gap) : surface.triangles),
    [surface, sides, usual, gap]
  );
  const stats = useMemo(() => (own ? heightStats(points.height) : null), [points, own]);
  const bounds = useMemo(() => boundsOf(surface), [surface]);

  const cutAt = useDeferredValue(position); // the slider stays smooth on large files
  const section = useMemo(() => {
    const [min, max] = axis === 'ew' ? [bounds.minN, bounds.maxN] : [bounds.minE, bounds.maxE];
    const value = min + ((max - min) * cutAt) / 100;
    return { axis, value, lines: sectionThrough({ ...surface, triangles }, axis, value) };
  }, [surface, triangles, bounds, axis, cutAt]);
  const length = axis === 'ew' ? bounds.maxE - bounds.minE : bounds.maxN - bounds.minN;

  const load = (name, text) => {
    setFileError(null);
    setProbe(null);
    setOrder('auto');
    setHasCode('auto');
    setGap(0);
    setSpin(false);
    setExaggeration(1);
    startReading(() => setSource({ name, text }));
  };
  const openFile = async (file) => {
    try {
      load(file.name, await readTextFile(file, 60));
    } catch (reason) {
      setFileError(reason.message);
    }
  };
  const showSimulation = () => {
    setSource(null);
    setProbe(null);
    setExaggeration(1.5);
    setFileError(null);
  };
  const usedOrder = points?.order ?? 'north';

  return (
    <div className="space-y-6">
      <PageHeader title="Địa hình 3D">
        Mặc định là mặt mô phỏng sinh bằng công thức. Nạp file điểm X, Y, Z của bạn để dựng bề mặt TIN thật, ngay trên trình
        duyệt.
      </PageHeader>

      {/* Document order is the order on phones: model, data, section. Wide screens put the data beside both. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] items-start">
        <section aria-label="Mô hình 3D" className="min-w-0 rounded-lg border border-line bg-deep overflow-hidden">
          <div className="p-3 border-b border-line/70">
            <Segmented label="Cách hiển thị" hideLabel options={MODES} value={mode} onChange={setMode} />
          </div>
          <div className={`relative h-[56svh] min-h-80 lg:h-[34rem] transition-opacity ${reading ? 'opacity-40' : ''}`}>
            <SurfaceCanvas
              surface={surface}
              triangles={triangles}
              mode={mode}
              exaggeration={exaggeration}
              spin={spin}
              onSpinEnd={() => setSpin(false)}
              section={section}
              probe={probe}
              label={own ? `Bề mặt TIN từ ${surface.name}` : 'Mặt địa hình mô phỏng'}
            />
            <div className="absolute bottom-3 left-3 flex items-stretch gap-2 text-xs text-ink pointer-events-none">
              <div className="w-3 h-24 rounded-sm" style={{ background: RAMP_CSS }} />
              <div className="flex flex-col justify-between font-mono">
                <span>{own ? metres(bounds.maxH) : 'cao'}</span>
                <span>{own ? metres(bounds.minH) : 'thấp'}</span>
              </div>
            </div>
          </div>
          <p className="px-4 py-2 border-t border-line/70 text-xs text-muted">
            {own ? (
              <>Nguồn: {surface.name}, {triangles.length / 3} tam giác. Điểm và cao độ lấy nguyên từ file.</>
            ) : (
              <>Mô phỏng bằng hàm lượng giác trên lưới {GRID_SIZE} × {GRID_SIZE}, không phải DEM hay số liệu đo.</>
            )}
          </p>
        </section>

        <div className="space-y-6 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <Panel title="Dữ liệu" bodyClassName="p-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <FileButton variant="primary" accept=".xyz,.csv,.txt,.asc,.pts,text/csv,text/plain" icon={FileUp} onFile={openFile}>
                Nạp file X, Y, Z
              </FileButton>
              {own || error ? (
                <Button icon={Undo2} onClick={showSimulation}>Về mặt mô phỏng</Button>
              ) : (
                <Button onClick={() => load(EXAMPLE, exampleFile())}>Thử với file mẫu</Button>
              )}
            </div>
            <div aria-live="polite" className="space-y-3 empty:mb-0!">
              {reading && <p className="text-sm text-muted">Đang dựng bề mặt…</p>}
              {(fileError || error) && <Notice level="error">{fileError ?? error}</Notice>}
              {own && source.name === EXAMPLE && (
                <Notice action={<Button icon={Download} onClick={() => downloadCsv(EXAMPLE, source.text)}>Tải về</Button>}>
                  File mẫu sinh bằng hàm mô phỏng, không phải số liệu đo.
                </Notice>
              )}
              {own && <FileNotes points={points} surface={surface} order={order} />}
            </div>
            {own ? (
              <>
                <Segmented label="Hai cột đầu của tọa độ" options={ORDERS} value={usedOrder} onChange={setOrder} />
                <label className="flex items-center gap-2 min-h-10 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-contour"
                    checked={points.hasCode}
                    onChange={(event) => setHasCode(event.target.checked)}
                  />
                  Cột đầu tiên là mã điểm
                </label>
              </>
            ) : (
              <p className="text-sm text-muted">
                Mỗi dòng một điểm: X (Bắc), Y (Đông), Z, tính bằng mét; có thể có mã điểm ở đầu. Nhận file CSV, TXT, XYZ tới 60
                MB. File được đọc trên máy bạn, không tải lên đâu.
              </p>
            )}
          </Panel>

          {own && (
            <Panel title="Thống kê cao độ">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                <Stat label="Cao nhất" value={metres(stats.max, 3)} />
                <Stat label="Thấp nhất" value={metres(stats.min, 3)} />
                <Stat label="Trung bình" value={metres(stats.mean, 3)} />
                <Stat label="Chênh cao" value={metres(stats.range, 3)} />
                <Stat label="Số điểm" value={stats.count} />
                <Stat label="Cạnh thường gặp" value={`~${usual.toFixed(usual < 10 ? 1 : 0)} m`} />
              </dl>
              <p className="mt-3 text-xs text-muted">
                Phạm vi {(bounds.maxE - bounds.minE).toFixed(0)} m theo hướng Đông, {(bounds.maxN - bounds.minN).toFixed(0)} m theo
                hướng Bắc. Trung bình là trung bình cộng của các điểm trong file.
              </p>
            </Panel>
          )}

          <Panel title="Hiển thị" bodyClassName="p-4 space-y-4">
            <Field label={`Phóng đại cao độ: ${exaggeration} lần`} hint={own && exaggeration !== 1 ? 'Chỉ đổi hình vẽ, không đổi số liệu.' : undefined}>
              {(attributes) => (
                <input
                  {...attributes}
                  type="range"
                  min="0.5"
                  max={own ? 10 : 3}
                  step="0.5"
                  value={exaggeration}
                  onChange={(event) => setExaggeration(Number(event.target.value))}
                  className="w-full h-10 accent-contour"
                />
              )}
            </Field>
            {own && (
              <Field label="Khoảng trống giữa các điểm">
                {(attributes) => (
                  <select {...attributes} className="control" value={gap} onChange={(event) => setGap(Number(event.target.value))}>
                    {GAPS.map(({ value, label }) => (
                      <option key={value} value={value}>{value ? `${label} (${(usual * value).toFixed(0)} m)` : label}</option>
                    ))}
                  </select>
                )}
              </Field>
            )}
            <label className="flex items-center gap-2 min-h-10 text-sm cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-contour" checked={spin} onChange={(event) => setSpin(event.target.checked)} />
              Tự xoay
            </label>
          </Panel>
        </div>

        <Panel title="Mặt cắt địa hình" className="min-w-0" bodyClassName="p-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 items-end">
            <Segmented label="Hướng cắt" options={AXES} value={axis} onChange={(next) => { setAxis(next); setProbe(null); }} />
            <Field label={`Vị trí đường cắt: ${position}% từ mép ${axis === 'ew' ? 'nam' : 'tây'}`}>
              {(attributes) => (
                <input
                  {...attributes}
                  type="range"
                  min="1"
                  max="99"
                  value={position}
                  onChange={(event) => { setPosition(Number(event.target.value)); setProbe(null); }}
                  className="w-full h-10 accent-amber"
                />
              )}
            </Field>
          </div>
          {section.lines.length ? (
            <SectionChart lines={section.lines} length={length} axis={axis} simulated={!own} probe={probe} onProbe={setProbe} />
          ) : (
            <p className="text-sm text-muted">Đường cắt không gặp bề mặt ở vị trí này.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
