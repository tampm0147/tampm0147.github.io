import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, LocateFixed, MapPinPlus, Maximize, MousePointerClick, Plus, Ruler, Square, X } from 'lucide-react';
import FramePicker from './FramePicker.jsx';
import { IconButton, Notice, PageHeader, Panel, Segmented } from './ui.jsx';
import ImportReview from './webgis/ImportReview.jsx';
import LayerPanel from './webgis/LayerPanel.jsx';
import MapCanvas, { BASEMAPS, FocusLayer, GeoJsonLayer, MeasureLayer, PointLayer, ReadoutLayer } from './webgis/MapCanvas.jsx';
import MeasurePanel from './webgis/MeasurePanel.jsx';
import PointTable from './webgis/PointTable.jsx';
import ReadoutPanel from './webgis/ReadoutPanel.jsx';
import StatusBar, { Coordinates } from './webgis/StatusBar.jsx';
import { resolveFrame } from '../data/vn2000.js';
import { SAMPLE_POINTS } from '../data/workspace.js';
import { readTextFile } from '../utils/files.js';
import { formatArea, formatLength } from '../utils/format.js';
import { geoJsonCorners, pointsFromGeoJson, readGeoJson } from '../utils/geojson.js';
import { analyseMeasurement, metresPerPixel } from '../utils/measure.js';
import { mergePoints, nextCode, toMapPoints } from '../utils/pointList.js';

const TOOLS = [
  { value: 'pick', label: 'Đọc tọa độ', icon: MousePointerClick },
  { value: 'add', label: 'Thêm mốc', icon: MapPinPlus },
  { value: 'distance', label: 'Đo dài', icon: Ruler },
  { value: 'area', label: 'Đo diện tích', icon: Square },
];
const BASEMAP_OPTIONS = Object.entries(BASEMAPS).map(([value, { label }]) => ({ value, label }));
const BASEMAP_KEY = 'geosurvey_basemap';

function savedBasemap() {
  try {
    const saved = window.localStorage.getItem(BASEMAP_KEY);
    return Object.hasOwn(BASEMAPS, saved ?? '') ? saved : 'dark';
  } catch {
    return 'dark'; // storage can be blocked
  }
}

let lastId = 0;
const newId = () => ++lastId;

// focus: { id, places } asks the map to show places chosen in another tool
export default function WebGISMap({ frameSelection, onFrameChange, points, onPointsChange, focus }) {
  const frame = resolveFrame(frameSelection);
  const viewRef = useRef({ center: [10.785, 106.68], zoom: 13 });
  const [zoom, setZoom] = useState(13);
  const [basemap, setBasemap] = useState(savedBasemap);
  const [tool, setTool] = useState('pick');
  const [place, setPlace] = useState(null);
  const [locating, setLocating] = useState(false);
  const [measureMode, setMeasureMode] = useState('distance');
  const [vertices, setVertices] = useState([]);
  const [layers, setLayers] = useState([]);
  const [pointsVisible, setPointsVisible] = useState(true);
  const [importing, setImporting] = useState(null);
  const [notice, setNotice] = useState(null);
  const [request, setRequest] = useState(null);
  const [seenFocus, setSeenFocus] = useState(null);

  const zoomTo = (places) => places.length && setRequest({ id: newId(), places });

  if (focus && focus.id !== seenFocus) {
    setSeenFocus(focus.id);
    setTool('pick');
    setRequest({ id: `focus-${focus.id}`, places: focus.places });
    setPlace(focus.places.length === 1 ? { ...focus.places[0], source: 'exact' } : null);
  }

  // The file button sits below the map on phones, the answer above it
  const messagesRef = useRef(null);
  useEffect(() => {
    if (importing || notice?.level === 'error') messagesRef.current?.scrollIntoView({ block: 'nearest' });
  }, [importing, notice]);

  const measuring = tool === 'distance' || tool === 'area';
  const analysis = useMemo(
    () => analyseMeasurement(vertices, measureMode, frame),
    [vertices, measureMode, frame.ktt, frame.zone]
  );
  const latitude = vertices.at(-1)?.[0] ?? place?.lat ?? 10.8;
  const pixelSize = metresPerPixel(latitude, zoom);

  const chooseTool = (next) => {
    setTool(next);
    if (next === 'distance' || next === 'area') setMeasureMode(next);
  };

  const addVertex = (lat, lon) =>
    setVertices((list) => {
      const last = list.at(-1);
      return last && last[0] === lat && last[1] === lon ? list : [...list, [lat, lon]]; // double click
    });

  const addPoints = (items) => {
    const { points: next, replaced } = mergePoints(points, toMapPoints(items));
    onPointsChange(next);
    setPointsVisible(true);
    return replaced;
  };

  const saveAsPoint = ({ lat, lon }) => {
    const code = nextCode(points);
    addPoints([{ code, lat, lon }]);
    setNotice({ level: 'ok', text: `Đã lưu mốc ${code}. Đổi mã trong danh sách bên dưới.` });
  };

  const takeCoordinate = (lat, lon, source) => {
    if (measuring) addVertex(lat, lon);
    else if (tool === 'add') saveAsPoint({ lat, lon });
    else setPlace({ lat, lon, source });
  };

  const takeMapCentre = () => {
    const { center } = viewRef.current;
    const [lat, lon] = Array.isArray(center) ? center : [center.lat, center.lng];
    takeCoordinate(lat, lon, 'click');
  };

  const selectPoint = ({ lat, lon }) => (measuring ? addVertex(lat, lon) : setPlace({ lat, lon, source: 'exact' }));

  const locate = () => {
    if (!navigator.geolocation) {
      setNotice({ level: 'error', text: 'Trình duyệt này không hỗ trợ định vị.' });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude: lat, longitude: lon, accuracy } }) => {
        setLocating(false);
        setPlace({ lat, lon, accuracy, source: 'gps' });
        zoomTo([{ lat, lon }]);
      },
      ({ code }) => {
        setLocating(false);
        setNotice({
          level: 'error',
          text:
            code === 1
              ? 'Trang chưa được phép dùng vị trí. Bật quyền vị trí trong cài đặt của trình duyệt rồi thử lại.'
              : 'Chưa xác định được vị trí. Thử lại ở nơi thoáng hơn.',
        });
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const finishImport = (text) => {
    setImporting(null);
    setNotice({ level: 'ok', text });
  };

  const importPoints = (items, name) => {
    const replaced = addPoints(items);
    zoomTo(items);
    finishImport(`Đã thêm ${items.length} mốc từ ${name}${replaced ? `, trong đó ${replaced} mốc thay cho mốc cùng mã` : ''}.`);
  };

  const importGeoJson = (data, counts, name) => {
    if (!counts.lines && !counts.polygons) {
      importPoints(pointsFromGeoJson(data), name);
      return;
    }
    setLayers((list) => [...list, { id: newId(), name, data, counts, visible: true }]);
    zoomTo(geoJsonCorners(data));
    finishImport(`Đã thêm lớp ${name}. Bấm vào đối tượng để xem thuộc tính.`);
  };

  const openFile = async (file) => {
    setNotice(null);
    setImporting(null);
    try {
      const text = await readTextFile(file, 20);
      if (!/^\s*[{[]/.test(text)) setImporting({ id: newId(), kind: 'points', name: file.name, text });
      else {
        const info = readGeoJson(text);
        if (info.units === 'degrees') importGeoJson(info.data, info.counts, file.name);
        else setImporting({ id: newId(), kind: 'geojson', name: file.name, info });
      }
    } catch (error) {
      setNotice({ level: 'error', text: `${file.name}: ${error.message}` });
    }
  };

  const chooseBasemap = (next) => {
    setBasemap(next);
    try {
      window.localStorage.setItem(BASEMAP_KEY, next);
    } catch {
      // storage can be blocked; the choice then lasts for this visit only
    }
  };

  const updateLayer = (id, change) => setLayers((list) => list.map((layer) => (layer.id === id ? { ...layer, ...change } : layer)));

  return (
    <div className="space-y-6">
      <PageHeader title="Bản đồ WebGIS">
        Đọc tọa độ song song WGS-84 và VN-2000, đo chiều dài và diện tích trên mặt phẳng VN-2000, nhập và xuất CSV, GeoJSON.
      </PageHeader>

      <div ref={messagesRef} aria-live="polite" className="space-y-6 empty:mb-0!">
        {notice && (
          <Notice
            level={notice.level}
            live={notice.level === 'error'}
            action={<IconButton icon={X} label="Đóng thông báo" onClick={() => setNotice(null)} />}
          >
            {notice.text}
          </Notice>
        )}
        {importing && (
          <ImportReview
            key={importing.id}
            file={importing}
            frame={frame}
            onAddPoints={(rows) => importPoints(rows, importing.name)}
            onAddGeoJson={(data) => importGeoJson(data, importing.info.counts, importing.name)}
            onCancel={() => setImporting(null)}
          />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] items-start">
        <section aria-label="Bản đồ" className="rounded-lg border border-line bg-deep overflow-hidden">
          <div className="p-3 flex flex-wrap gap-3 border-b border-line/70">
            <Segmented label="Công cụ" hideLabel options={TOOLS} value={tool} onChange={chooseTool} className="flex-1 basis-[30rem]" />
            <Segmented label="Bản đồ nền" hideLabel options={BASEMAP_OPTIONS} value={basemap} onChange={chooseBasemap} className="flex-1 basis-72" />
          </div>

          <div className="relative">
            <div className="absolute inset-x-0 top-0 h-[56svh] min-h-80 lg:h-[36rem] z-10 grid place-items-center pointer-events-none" aria-hidden="true">
              <Plus className="w-6 h-6 text-white mix-blend-difference" />
            </div>
            <MapCanvas
              viewRef={viewRef}
              basemap={basemap}
              measuring={measuring}
              onPick={({ lat, lng }) => takeCoordinate(lat, lng, 'click')}
              onZoom={setZoom}
            >
              {layers.filter((layer) => layer.visible).map((layer) => (
                <GeoJsonLayer key={layer.id} data={layer.data} interactive={tool === 'pick'} />
              ))}
              {pointsVisible && <PointLayer points={points} onSelect={selectPoint} />}
              <MeasureLayer vertices={vertices} mode={measureMode} crossings={analysis.crossings} />
              <ReadoutLayer place={place} />
              <FocusLayer request={request} />

              <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                <IconButton variant="secondary" icon={Maximize} label="Xem tất cả mốc" onClick={() => zoomTo(points)} disabled={!points.length} />
                <IconButton variant="secondary" icon={LocateFixed} label={locating ? 'Đang xác định vị trí' : 'Vị trí của tôi'} onClick={locate} disabled={locating} />
                <IconButton variant="secondary" icon={Crosshair} label={measuring ? 'Thêm đỉnh tại tâm bản đồ' : tool === 'add' ? 'Thêm mốc tại tâm bản đồ' : 'Đọc tọa độ tại tâm bản đồ'} onClick={takeMapCentre} />
              </div>

              <StatusBar frame={frame}>
                {measuring ? (
                  <span className="text-amber">
                    {analysis.missing > 0
                      ? `Còn thiếu ${analysis.missing} đỉnh`
                      : tool === 'area'
                        ? analysis.area === null ? 'Chưa tính được diện tích' : formatArea(analysis.area).m2
                        : analysis.length === null ? 'Chưa tính được chiều dài' : formatLength(analysis.length)}
                  </span>
                ) : place ? (
                  <Coordinates lat={place.lat} lon={place.lon} frame={frame} />
                ) : (
                  <span>Bấm lên bản đồ để đọc tọa độ</span>
                )}
              </StatusBar>
            </MapCanvas>
          </div>
        </section>

        <div className="space-y-6">
          {(measuring || vertices.length > 0) && (
            <MeasurePanel
              mode={measureMode}
              vertices={vertices}
              analysis={analysis}
              frame={frame}
              pixelSize={pixelSize}
              onUndo={() => setVertices((list) => list.slice(0, -1))}
              onClear={() => setVertices([])}
            />
          )}
          <ReadoutPanel place={place} frame={frame} pixelSize={pixelSize} onSave={saveAsPoint} />
          <Panel>
            <FramePicker selection={frameSelection} onChange={onFrameChange} />
          </Panel>
          <LayerPanel
            points={points}
            pointsVisible={pointsVisible}
            layers={layers}
            onTogglePoints={() => setPointsVisible(!pointsVisible)}
            onZoomPoints={() => zoomTo(points)}
            onToggle={(id) => updateLayer(id, { visible: !layers.find((layer) => layer.id === id).visible })}
            onZoom={(id) => zoomTo(geoJsonCorners(layers.find((layer) => layer.id === id).data))}
            onRemove={(id) => setLayers((list) => list.filter((layer) => layer.id !== id))}
            onFile={openFile}
          />
        </div>
      </div>

      <PointTable
        points={points}
        frame={frame}
        onRename={(id, code) => onPointsChange(points.map((point) => (point.id === id ? { ...point, code } : point)))}
        onRemove={(id) => onPointsChange(points.filter((point) => point.id !== id))}
        onClear={() => onPointsChange([])}
        onZoom={zoomTo}
        onRestoreSamples={() => onPointsChange(SAMPLE_POINTS)}
      />
    </div>
  );
}
