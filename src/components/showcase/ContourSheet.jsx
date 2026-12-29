import React, { useMemo } from 'react';
import { buildHash } from '../../utils/routes.js';
import { contourPaths } from '../../utils/contours.js';
import { rampColor } from '../../utils/ramp.js';
import { simulatedHeight } from '../../utils/simulation.js';

const SHEET = { width: 640, height: 480 };
const SCALE = 60 / SHEET.height; // the sheet is as high as the terrain is deep
const [LOW, HIGH] = [-1.5, 11];
const LEVELS = Array.from({ length: 26 }, (_, i) => LOW + i * 0.5);
const drawLines = () =>
  contourPaths((x, y) => simulatedHeight((x - SHEET.width / 2) * SCALE, (SHEET.height / 2 - y) * SCALE), {
    ...SHEET,
    columns: 96,
    rows: 72,
    levels: LEVELS,
  });

const ticksAlong = (length) => Array.from({ length: length / 80 - 1 }, (_, i) => (i + 1) * 80);

// The simulated terrain of the 3D tab drawn as a map sheet: contour lines, every fifth one
// heavier, inside a neat line with grid ticks
export default function ContourSheet() {
  const { width, height } = SHEET;
  const lines = useMemo(drawLines, []);
  return (
    <figure className="group">
      <a href={buildHash('terrain3d')} aria-label="Xem mặt mô phỏng này trong tab Địa hình 3D" className="block rounded-sm">
        <svg viewBox={`-1 -1 ${width + 2} ${height + 2}`} className="block w-full h-auto" aria-hidden="true">
          {lines.map(({ level, path }, i) => (
            <path
              key={level}
              d={path}
              pathLength="1"
              fill="none"
              stroke={rampColor((level - LOW) / (HIGH - LOW))}
              strokeWidth={i % 5 === 0 ? 2.2 : 1}
              className="contour-line"
              style={{ '--order': i }}
            />
          ))}
          <rect width={width} height={height} fill="none" className="stroke-muted group-hover:stroke-contour transition-colors" strokeWidth="1.5" />
          <g className="stroke-muted" strokeWidth="1.5">
            {ticksAlong(width).map((x) => <path key={x} d={`M${x} 0v9M${x} ${height}v-9`} />)}
            {ticksAlong(height).map((y) => <path key={y} d={`M0 ${y}h9M${width} ${y}h-9`} />)}
          </g>
        </svg>
      </a>
      <figcaption className="mt-2 text-sm text-muted">
        Đường bình độ của mặt mô phỏng trong tab Địa hình 3D, không phải một địa điểm có thật.
      </figcaption>
    </figure>
  );
}
