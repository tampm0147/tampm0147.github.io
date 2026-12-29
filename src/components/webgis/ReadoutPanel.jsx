import React from 'react';
import { ExternalLink, MapPinPlus } from 'lucide-react';
import { Button, buttonClass, CopyButton, Notice, Panel } from '../ui.jsx';
import { isInVietnam, wgs84ToVn2000 } from '../../data/vn2000.js';
import { formatDegrees, formatMetres, toDms } from '../../utils/format.js';

function Row({ label, value, detail, tone }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`font-mono text-[0.9375rem] tabular-nums ${tone}`}>{value}</dd>
      {detail && <dd className="basis-full text-right font-mono text-xs text-muted">{detail}</dd>}
    </div>
  );
}

// place: { lat, lon, source, accuracy? } with source 'click' | 'gps' | 'exact'
export default function ReadoutPanel({ place, frame, pixelSize, onSave }) {
  const vn = place && isInVietnam(place.lat, place.lon) ? wgs84ToVn2000(place.lat, place.lon, frame.ktt, frame.zone) : null;
  // A click cannot be finer than a pixel, so it is not shown as if it were
  const metres = (value) => `${formatMetres(value, place.source === 'exact' ? 3 : 1)} m`;
  const digits = place?.source === 'exact' ? 8 : 6;
  return (
    <Panel title="Tọa độ">
      {!place ? (
        <p className="text-sm text-muted">Bấm lên bản đồ để đọc tọa độ một điểm trong cả hai hệ.</p>
      ) : (
        <div className="space-y-4" aria-live="polite">
          <dl className="space-y-1.5">
            {vn && (
              <>
                <Row label="X (Bắc)" value={metres(vn.x)} tone="text-contour" />
                <Row label="Y (Đông)" value={metres(vn.y)} tone="text-contour" />
              </>
            )}
            <Row label="Vĩ độ" value={`${formatDegrees(place.lat, digits)}°`} detail={toDms(place.lat, 'lat')} tone="text-wgs" />
            <Row label="Kinh độ" value={`${formatDegrees(place.lon, digits)}°`} detail={toDms(place.lon, 'lon')} tone="text-wgs" />
          </dl>
          {vn ? (
            <p className="text-xs text-muted">
              VN-2000 theo KTT {frame.kttStr}, múi {frame.zone}° ({frame.name}).
              {place.source === 'click' && ` Bấm tay ở mức phóng này lệch cỡ ${pixelSize < 10 ? pixelSize.toFixed(1) : Math.round(pixelSize)} m.`}
              {place.source === 'gps' && ` Thiết bị báo sai số khoảng ${Math.round(place.accuracy)} m.`}
            </p>
          ) : (
            <Notice level="warn">Điểm nằm ngoài Việt Nam, VN-2000 không áp dụng ở đây.</Notice>
          )}
          <div className="flex flex-wrap gap-2">
            {vn && <CopyButton text={`${metres(vn.x).slice(0, -2)}, ${metres(vn.y).slice(0, -2)}`}>X, Y</CopyButton>}
            <CopyButton text={`${formatDegrees(place.lat, digits)}, ${formatDegrees(place.lon, digits)}`}>Vĩ, kinh độ</CopyButton>
            <Button icon={MapPinPlus} onClick={() => onSave(place)}>Lưu thành mốc</Button>
            <a
              href={`https://www.google.com/maps?q=${place.lat},${place.lon}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass('quiet', 'hover:text-ink hover:bg-surface')}
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Google Maps
            </a>
          </div>
        </div>
      )}
    </Panel>
  );
}
