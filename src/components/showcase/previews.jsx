import React from 'react';
import { CONVERSION_SAMPLE, COURSES_BY_SEMESTER, PARCEL_SAMPLE } from '../../data/siteFacts.js';
import { rampColor } from '../../utils/ramp.js';
import { simulatedHeight } from '../../utils/simulation.js';

function Pair({ system, tone, rows }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs text-muted">{system}</p>
      {rows.map(([name, value]) => (
        <p key={name} className={`font-mono text-sm sm:text-base whitespace-nowrap ${tone}`}>
          <span className="inline-block w-5 text-muted">{name}</span>
          {value}
        </p>
      ))}
    </div>
  );
}

export function ConversionPreview() {
  const { x, y, lat, lon, ktt } = CONVERSION_SAMPLE;
  return (
    <div className="h-full flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4">
      <Pair system={`VN-2000, KTT ${ktt}`} tone="text-contour" rows={[['X', x], ['Y', y]]} />
      <Pair system="WGS-84" tone="text-wgs" rows={[['φ', `${lat}°`], ['λ', `${lon}°`]]} />
    </div>
  );
}

// The sample parcel at scale, with the lengths and the area the map measures for it
export function ParcelPreview() {
  const place = ([north, east]) => [30 + east * 12, 84 - north * 11];
  const corners = PARCEL_SAMPLE.corners.map(place);
  const middle = (i) => corners[i].map((value, k) => (value + corners[(i + 1) % corners.length][k]) / 2);
  const offsets = [[0, 17], [10, 4], [10, -5], [0, -8], [-9, 4]];
  const anchors = ['middle', 'start', 'start', 'middle', 'end'];
  return (
    <svg viewBox="-15 6 340 106" className="w-full h-full p-3" aria-hidden="true">
      <polygon points={corners.join(' ')} className="fill-amber/15 stroke-amber" strokeWidth="1.8" strokeLinejoin="round" />
      {corners.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" className="fill-abyss stroke-amber" strokeWidth="1.6" />
      ))}
      {PARCEL_SAMPLE.sides.map((side, i) => (
        <text key={i} x={middle(i)[0] + offsets[i][0]} y={middle(i)[1] + offsets[i][1]} textAnchor={anchors[i]} className="fill-muted font-mono text-[11.5px]">
          {side}
        </text>
      ))}
      <text x="150" y="61" textAnchor="middle" className="fill-ink font-mono text-[17px] font-semibold">{PARCEL_SAMPLE.area} m²</text>
    </svg>
  );
}

// A coarse TIN of the simulated terrain, seen from above
const TIN = (() => {
  const [columns, rows, width, height] = [15, 6, 380, 120];
  const node = (i, j) => {
    const inside = i > 0 && i < columns && j > 0 && j < rows;
    const shift = (seed) => (inside ? (((Math.sin(i * 12.9 + j * 78.2 + seed) * 43758.5) % 1) + 1) % 1 - 0.5 : 0) * 0.62;
    const [x, y] = [((i + shift(1)) / columns) * width, ((j + shift(5)) / rows) * height];
    return { x, y, h: simulatedHeight(x / 5.5 - 34, y / 5.5 - 8) };
  };
  const nodes = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: columns + 1 }, (_, i) => node(i, j)));
  const triangles = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const [a, b, c, d] = [nodes[j][i], nodes[j][i + 1], nodes[j + 1][i + 1], nodes[j + 1][i]];
      triangles.push(...((i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]));
    }
  }
  return triangles.map((corners) => ({
    points: corners.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
    fill: rampColor((corners.reduce((sum, { h }) => sum + h, 0) / 3 + 1) / 12),
  }));
})();

export function TinPreview() {
  return (
    <svg viewBox="0 0 380 120" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
      {TIN.map(({ points, fill }) => (
        <polygon key={points} points={points} fill={fill} className="stroke-abyss" strokeWidth="1" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

// One square per course, hollow while its documents are missing
export function CoursePreview() {
  return (
    <div className="h-full flex items-center justify-center gap-4 sm:gap-6 px-4" aria-hidden="true">
      {COURSES_BY_SEMESTER.map(({ semester, courses, empty }) => (
        <div key={semester} className="flex flex-col items-center gap-2">
          <div className="grid grid-cols-2 gap-1 content-end h-[4.75rem]">
            {Array.from({ length: courses }, (_, i) => (
              <span key={i} className={`w-4 h-4 rounded-xs border ${i < courses - empty ? 'bg-contour border-contour' : 'border-amber'}`} />
            ))}
          </div>
          <span className="font-mono text-xs text-muted">HK{semester}</span>
        </div>
      ))}
    </div>
  );
}
