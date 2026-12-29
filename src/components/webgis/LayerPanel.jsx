import React from 'react';
import { Eye, EyeOff, FileUp, Maximize, Trash2 } from 'lucide-react';
import { FileButton, IconButton, Panel } from '../ui.jsx';

const describeCounts = ({ points, lines, polygons }) =>
  [points && `${points} điểm`, lines && `${lines} đường`, polygons && `${polygons} vùng`].filter(Boolean).join(', ');

function LayerRow({ name, detail, visible, color, onToggle, onZoom, onRemove }) {
  return (
    <li className="flex items-center gap-1 py-1">
      <span className={`w-3 h-3 mr-2 shrink-0 rounded-sm border-2 ${color} ${visible ? '' : 'opacity-30'}`} aria-hidden="true" />
      <span className={`flex-1 min-w-0 ${visible ? '' : 'text-muted'}`}>
        <span className="block truncate text-sm" title={name}>{name}</span>
        <span className="block text-xs text-muted">{detail}</span>
      </span>
      <IconButton icon={visible ? Eye : EyeOff} label={`${visible ? 'Ẩn' : 'Hiện'} lớp ${name}`} aria-pressed={visible} onClick={onToggle} />
      <IconButton icon={Maximize} label={`Phóng tới lớp ${name}`} onClick={onZoom} />
      {onRemove && <IconButton icon={Trash2} variant="danger" label={`Xóa lớp ${name}`} onClick={onRemove} />}
    </li>
  );
}

export default function LayerPanel({ points, pointsVisible, layers, onTogglePoints, onZoomPoints, onToggle, onZoom, onRemove, onFile }) {
  return (
    <Panel title="Lớp dữ liệu" bodyClassName="px-4 py-2">
      <ul className="divide-y divide-line/50">
        <LayerRow
          name="Mốc"
          detail={points.length ? `${points.length} điểm` : 'chưa có mốc'}
          visible={pointsVisible}
          color="border-contour"
          onToggle={onTogglePoints}
          onZoom={onZoomPoints}
        />
        {layers.map(({ id, name, counts, visible }) => (
          <LayerRow
            key={id}
            name={name}
            detail={describeCounts(counts)}
            visible={visible}
            color="border-wgs"
            onToggle={() => onToggle(id)}
            onZoom={() => onZoom(id)}
            onRemove={() => onRemove(id)}
          />
        ))}
      </ul>
      <div className="pt-2 pb-2">
        <FileButton accept=".csv,.txt,.geojson,.json,application/geo+json,text/csv,text/plain" icon={FileUp} onFile={onFile}>
          Nhập CSV hoặc GeoJSON
        </FileButton>
      </div>
    </Panel>
  );
}
