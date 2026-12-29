import React, { useEffect, useState } from 'react';
import { useMap } from './MapCanvas.jsx';
import { isInVietnam, wgs84ToVn2000 } from '../../data/vn2000.js';
import { formatMetres } from '../../utils/format.js';

// The line below the map, as in desktop GIS: coordinates under the pointer or, on touch screens,
// the latest result. Kept apart so that moving the mouse re-renders nothing else.
export default function StatusBar({ frame, children }) {
  const map = useMap();
  const [pointer, setPointer] = useState(null);

  useEffect(() => {
    if (!map || !window.matchMedia('(hover: hover)').matches) return undefined;
    let pending = 0;
    const move = ({ latlng }) => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => setPointer(latlng.wrap()));
    };
    const leave = () => {
      cancelAnimationFrame(pending);
      setPointer(null);
    };
    map.on('mousemove', move).on('mouseout', leave);
    return () => {
      cancelAnimationFrame(pending);
      map.off('mousemove', move).off('mouseout', leave);
    };
  }, [map]);

  return (
    <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-4 py-2 border-t border-line/70 font-mono text-xs text-muted tabular-nums">
      {pointer ? <Coordinates lat={pointer.lat} lon={pointer.lng} frame={frame} /> : children}
      <span>KTT {frame.kttStr}, múi {frame.zone}°</span>
    </div>
  );
}

export function Coordinates({ lat, lon, frame }) {
  const vn = isInVietnam(lat, lon) ? wgs84ToVn2000(lat, lon, frame.ktt, frame.zone) : null;
  return (
    <span className="flex flex-wrap gap-x-5">
      <span className="text-wgs">{lat.toFixed(6)}, {lon.toFixed(6)}</span>
      {vn ? (
        <span className="text-contour">X {formatMetres(vn.x, 1)}, Y {formatMetres(vn.y, 1)}</span>
      ) : (
        <span>ngoài phạm vi VN-2000</span>
      )}
    </span>
  );
}
