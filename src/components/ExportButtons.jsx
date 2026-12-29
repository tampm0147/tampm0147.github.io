import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui.jsx';

// Both formats every table offers. onCsv receives the options of toCsv().
export default function ExportButtons({ onCsv, onGeoJson, disabled = false, geoJsonDisabled = disabled }) {
  const [decimalComma, setDecimalComma] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button icon={Download} disabled={disabled} onClick={() => onCsv({ decimalComma })}>CSV</Button>
      <Button icon={Download} disabled={geoJsonDisabled} onClick={onGeoJson}>GeoJSON</Button>
      <label className="inline-flex items-center gap-2 min-h-11 md:min-h-10 px-1 text-sm text-muted cursor-pointer">
        <input
          type="checkbox"
          checked={decimalComma}
          onChange={(event) => setDecimalComma(event.target.checked)}
          className="w-4 h-4 accent-contour"
        />
        CSV cho Excel tiếng Việt (605120,300)
      </label>
    </div>
  );
}
