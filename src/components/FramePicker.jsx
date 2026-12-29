import React from 'react';
import { Field } from './ui.jsx';
import { resolveFrame, VN2000_PROVINCES, ZONE6_MERIDIANS } from '../data/vn2000.js';

const PROVINCES = VN2000_PROVINCES.toSorted((a, b) => a.name.localeCompare(b.name, 'vi'));

// The projection both tools work in. Never guessed: it is always the user's own choice.
export default function FramePicker({ selection, onChange, className = '' }) {
  const frame = resolveFrame(selection);
  return (
    <Field label="Hệ chiếu VN-2000" className={className}>
      {(attributes) => (
        <div className="space-y-2">
          <select
            {...attributes}
            className="control"
            value={selection.zone6Ktt ?? selection.provinceId}
            onChange={({ target: { value } }) =>
              onChange(
                /^\d+$/.test(value)
                  ? { ...selection, zone6Ktt: Number(value) }
                  : { provinceId: value, zone6Ktt: null }
              )
            }
          >
            <optgroup label="Múi 3° theo tỉnh (địa giới trước 01/7/2025)">
              {PROVINCES.map(({ id, name, kttStr }) => (
                <option key={id} value={id}>{`${name}, KTT ${kttStr}`}</option>
              ))}
            </optgroup>
            <optgroup label="Múi 6° (bản đồ địa hình tỷ lệ nhỏ)">
              {ZONE6_MERIDIANS.map(({ ktt, label }) => (
                <option key={ktt} value={ktt}>{label}</option>
              ))}
            </optgroup>
          </select>
          <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
            <span>KTT {frame.kttStr}</span>
            <span>k₀ = {frame.k0}</span>
            <span>Y₀ = 500 000 m</span>
            {frame.epsg && <span>EPSG:{frame.epsg}</span>}
          </p>
        </div>
      )}
    </Field>
  );
}
