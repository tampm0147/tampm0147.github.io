import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { Button, TableScroll } from '../ui.jsx';
import { toCsv } from '../../utils/csv.js';
import { downloadCsv } from '../../utils/exports.js';
import { heightAt, ticks } from '../../utils/terrain.js';

const HEIGHT = 240;
const MARGIN = { top: 26, right: 20, bottom: 40, left: 58 };
const ENDS = { ew: ['Tây', 'Đông'], ns: ['Nam', 'Bắc'] };

function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return width;
}

// Heights along a cut through the terrain.
//   lines  from sectionThrough(); length  of the whole cut; probe  { distance, height } or null
export default function SectionChart({ lines, length, axis, simulated, probe, onProbe }) {
  const boxRef = useRef(null);
  const width = useWidth(boxRef);
  const all = lines.flat();
  const highest = all.reduce((best, point) => (point[1] > best[1] ? point : best));
  const lowest = all.reduce((best, point) => (point[1] < best[1] ? point : best));
  const unit = simulated ? '' : ' m';
  const span = highest[1] - lowest[1] || 1;
  const [bottom, top] = [lowest[1] - span * 0.24, highest[1] + span * 0.14]; // room for both labels
  const plot = { width: Math.max(1, width - MARGIN.left - MARGIN.right), height: HEIGHT - MARGIN.top - MARGIN.bottom };
  const x = (distance) => MARGIN.left + (distance / length) * plot.width;
  const y = (height) => MARGIN.top + ((top - height) / (top - bottom)) * plot.height;
  const path = (points) => `M${points.map(([d, h]) => `${x(d).toFixed(1)} ${y(h).toFixed(1)}`).join('L')}`;
  const base = MARGIN.top + plot.height;
  const digits = span < 1 ? 3 : 2;
  const [from, to] = ENDS[axis];
  const stretch = plot.height / (top - bottom) / (plot.width / length);

  const probeAt = (distance) => {
    const place = Math.min(length, Math.max(0, distance));
    const height = heightAt(lines, place);
    onProbe(height === null ? null : { distance: place, height });
  };
  const onKeyDown = (event) => {
    const now = probe?.distance ?? 0;
    const next = { ArrowRight: now + length / 100, ArrowLeft: now - length / 100, Home: 0, End: length }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    probeAt(next);
  };

  const label = ([distance, height], above) => {
    const anchor = x(distance) < MARGIN.left + 60 ? 'start' : x(distance) > width - 80 ? 'end' : 'middle';
    return (
      <g>
        <circle cx={x(distance)} cy={y(height)} r="4" className="fill-amber stroke-deep" strokeWidth="2" />
        <text x={x(distance)} y={y(height) + (above ? -10 : 18)} textAnchor={anchor} className="fill-ink text-xs font-mono">
          {height.toFixed(digits)}{unit}
        </text>
      </g>
    );
  };

  const samples = Array.from({ length: 21 }, (_, i) => (length * i) / 20).map((distance) => ({ distance, height: heightAt(lines, distance) }));
  const columns = [
    { title: `Cách mép ${from.toLowerCase()} (m)`, get: ([distance]) => distance, digits: 3 },
    { title: 'Cao độ (m)', get: ([, height]) => height, digits: 3 },
  ];

  return (
    <div className="space-y-3">
      <div ref={boxRef} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="slider"
            tabIndex={0}
            aria-label={`Mặt cắt từ ${from.toLowerCase()} sang ${to.toLowerCase()}, thấp nhất ${lowest[1].toFixed(digits)}${unit}, cao nhất ${highest[1].toFixed(digits)}${unit}`}
            aria-valuemin={0}
            aria-valuemax={Math.round(length)}
            aria-valuenow={Math.round(probe?.distance ?? 0)}
            aria-valuetext={probe ? `Cách mép ${from.toLowerCase()} ${probe.distance.toFixed(1)}${unit}, cao độ ${probe.height.toFixed(digits)}${unit}` : 'Dùng phím mũi tên để dò cao độ'}
            className="block touch-pan-y rounded-sm"
            onKeyDown={onKeyDown}
            onPointerMove={(event) => probeAt(((event.nativeEvent.offsetX - MARGIN.left) / plot.width) * length)}
            onPointerLeave={() => onProbe(null)}
            onBlur={() => onProbe(null)}
          >
            {ticks(bottom, top, 4).map((value) => (
              <g key={value}>
                <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(value)} y2={y(value)} className="stroke-line" />
                <text x={MARGIN.left - 8} y={y(value)} dy="0.32em" textAnchor="end" className="fill-muted text-xs font-mono">{value}</text>
              </g>
            ))}
            {ticks(0, length, width < 500 ? 4 : 8).map((value) => (
              <text key={value} x={x(value)} y={base + 17} textAnchor="middle" className="fill-muted text-xs font-mono">{value}</text>
            ))}
            <line x1={MARGIN.left} x2={width - MARGIN.right} y1={base} y2={base} className="stroke-edge" />
            <text x={MARGIN.left} y={HEIGHT - 4} className="fill-ink text-xs font-semibold">{from}</text>
            <text x={width - MARGIN.right} y={HEIGHT - 4} textAnchor="end" className="fill-ink text-xs font-semibold">{to}</text>
            <text x={MARGIN.left + plot.width / 2} y={HEIGHT - 4} textAnchor="middle" className="fill-muted text-xs">
              {simulated ? 'khoảng cách, không có đơn vị' : 'khoảng cách (m)'}
            </text>
            <text x="0" y="12" className="fill-muted text-xs">{simulated ? 'cao độ mô phỏng, không có đơn vị' : 'cao độ (m)'}</text>

            {lines.map((points) => (
              <g key={points[0][0]}>
                <path d={`${path(points)}L${x(points.at(-1)[0])} ${base}L${x(points[0][0])} ${base}Z`} className="fill-amber/10" />
                <path d={path(points)} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-amber" />
              </g>
            ))}
            {label(highest, true)}
            {label(lowest, false)}

            {probe && (
              <g pointerEvents="none">
                <line x1={x(probe.distance)} x2={x(probe.distance)} y1={MARGIN.top} y2={base} className="stroke-muted" />
                <circle cx={x(probe.distance)} cy={y(probe.height)} r="5" className="fill-amber stroke-deep" strokeWidth="2" />
              </g>
            )}
          </svg>
        )}
        {probe && width > 0 && (
          <div
            className="absolute top-1 px-2.5 py-1.5 rounded border border-line bg-surface/95 text-xs whitespace-nowrap pointer-events-none"
            style={x(probe.distance) < width / 2 ? { left: x(probe.distance) + 12 } : { right: width - x(probe.distance) + 12 }}
          >
            <p className="font-mono text-sm font-semibold text-ink">{probe.height.toFixed(digits)}{unit}</p>
            <p className="text-muted">cách mép {from.toLowerCase()} {probe.distance.toFixed(1)}{unit}</p>
          </div>
        )}
      </div>
      <p className="text-xs text-muted">
        {simulated
          ? 'Mặt cắt của mô hình mô phỏng, tính từ chính bề mặt đang xem.'
          : `Mặt cắt nội suy trên TIN. Tỷ lệ đứng gấp ${stretch >= 10 ? Math.round(stretch) : stretch.toFixed(1)} lần tỷ lệ ngang.`}
        {lines.length > 1 && ' Chỗ đứt đoạn là nơi không có bề mặt.'}
      </p>

      {!simulated && (
        <details>
          <summary className="inline-flex items-center min-h-10 text-sm hover:text-contour">Bảng số liệu mặt cắt</summary>
          <div className="space-y-3 pt-2 max-w-md">
            <TableScroll label="Cao độ dọc mặt cắt">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="number">Cách mép {from.toLowerCase()} (m)</th>
                    <th className="number">Cao độ (m)</th>
                  </tr>
                </thead>
                <tbody>
                  {samples.map(({ distance, height }) => (
                    <tr key={distance}>
                      <td className="number">{distance.toFixed(2)}</td>
                      <td className="number">{height === null ? 'không có bề mặt' : height.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <Button icon={Download} onClick={() => downloadCsv('mat-cat.csv', toCsv(columns, lines.flat()))}>
              Tải đủ {all.length} điểm gãy (CSV)
            </Button>
          </div>
        </details>
      )}
    </div>
  );
}
