import React, { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MapContext = createContext(null);
export const useMap = () => useContext(MapContext);

const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
export const BASEMAPS = {
  dark: {
    label: 'Nền tối',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', // recoloured by .dark-tiles
    className: 'dark-tiles',
    attribution: OSM,
  },
  osm: { label: 'Nền sáng', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: OSM },
  satellite: {
    label: 'Vệ tinh',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Ảnh &copy; Esri, Maxar, Earthstar Geographics',
  },
};

const prefersStillness = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Owns the Leaflet map. Everything on it is drawn by the layer components below, which receive
// the map through context and take their layer away again when they unmount.
//   viewRef  keeps centre and zoom while the tab is hidden and the map does not exist
export default function MapCanvas({ viewRef, basemap, measuring, onPick, onZoom, children }) {
  const containerRef = useRef(null);
  const [map, setMap] = useState(null);
  const pick = useEffectEvent(onPick);
  const zoomed = useEffectEvent(onZoom);

  useEffect(() => {
    const instance = L.map(containerRef.current, {
      ...viewRef.current,
      zoomControl: false,
      maxZoom: 19,
      worldCopyJump: true,
      renderer: L.canvas({ tolerance: 6, padding: 0.5 }),
    });
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(instance);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(instance);
    instance.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    instance.on('click', (event) => pick(event.latlng.wrap()));
    instance.on('moveend', () => {
      viewRef.current = { center: instance.getCenter(), zoom: instance.getZoom() };
    });
    instance.on('zoomend', () => zoomed(instance.getZoom()));
    zoomed(instance.getZoom());

    const resized = new ResizeObserver(() => instance.invalidateSize());
    resized.observe(containerRef.current);
    setMap(instance);
    return () => {
      resized.disconnect();
      instance.remove();
      setMap(null);
    };
  }, []);

  useEffect(() => {
    if (!map) return undefined;
    const { url, attribution, className = '' } = BASEMAPS[basemap];
    const layer = L.tileLayer(url, { attribution, className, maxZoom: 19 }).addTo(map);
    return () => layer.remove();
  }, [map, basemap]);

  useEffect(() => {
    if (!map) return;
    // A double click while measuring means two quick vertices, not "zoom in"
    if (measuring) map.doubleClickZoom.disable();
    else map.doubleClickZoom.enable();
    map.getContainer().classList.toggle('cursor-crosshair!', measuring);
  }, [map, measuring]);

  return (
    <MapContext value={map}>
      <div
        ref={containerRef}
        role="application"
        aria-label="Bản đồ. Dùng phím mũi tên để di chuyển, phím cộng và trừ để phóng to, thu nhỏ."
        className="isolate w-full h-[56svh] min-h-80 lg:h-[36rem]" // must stay constant: Leaflet adds classes of its own
      />
      {children}
    </MapContext>
  );
}

// Adds a layer built by create() and rebuilds it when one of the dependencies changes
function useLayer(create, dependencies) {
  const map = useMap();
  useEffect(() => {
    if (!map) return undefined;
    const layer = create()?.addTo(map);
    return () => layer?.remove();
  }, [map, ...dependencies]);
}

// Text from files goes into the page as text, never as HTML
function label(text) {
  const node = document.createElement('span');
  node.textContent = text;
  return node;
}

const icon = (html, size, anchor) => L.divIcon({ className: '', html, iconSize: [size, size], iconAnchor: anchor });

const POINT_ICON = icon(
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M12 3.2 22 20.5H2Z" fill="#060b18" stroke="#00d4aa" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="14.6" r="2.1" fill="#00d4aa"/></svg>',
  22,
  [11, 13]
);
const MAX_LABELS = 150;

export function PointLayer({ points, onSelect }) {
  const select = useEffectEvent(onSelect);
  useLayer(() => {
    const few = points.length <= MAX_LABELS;
    return L.featureGroup(
      points.map((point) => {
        const place = [point.lat, point.lon];
        const marker = few
          ? L.marker(place, { icon: POINT_ICON, keyboard: false })
          : L.circleMarker(place, { radius: 4, weight: 1.5, color: '#00d4aa', fillColor: '#060b18', fillOpacity: 1, bubblingMouseEvents: false });
        return marker
          .bindTooltip(label(point.code), { permanent: few, direction: 'right', offset: [10, 0], className: 'map-label' })
          .on('click', () => select(point));
      })
    );
  }, [points]);
  return null;
}

function describe(properties) {
  const list = document.createElement('dl');
  list.className = 'grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 max-h-48 overflow-auto';
  for (const [key, value] of Object.entries(properties).slice(0, 30)) {
    const [name, text] = [document.createElement('dt'), document.createElement('dd')];
    name.className = 'text-muted';
    name.textContent = key;
    text.textContent = value === null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
    list.append(name, text);
  }
  return list;
}

export function GeoJsonLayer({ data, interactive }) {
  const map = useMap();
  const popupWanted = useEffectEvent(() => interactive);
  useLayer(
    () =>
      L.geoJSON(data, {
        style: { color: '#5cc8ff', weight: 2, fillOpacity: 0.12 },
        pointToLayer: (_, place) => L.circleMarker(place, { radius: 5, weight: 2, color: '#5cc8ff', fillOpacity: 0.4 }),
        onEachFeature: ({ properties }, layer) => {
          if (!properties || !Object.keys(properties).length) return;
          layer.on('click', ({ latlng }) => {
            if (popupWanted()) L.popup({ maxWidth: 280 }).setLatLng(latlng).setContent(describe(properties)).openOn(map);
          });
        },
      }),
    [data]
  );
  return null;
}

export function MeasureLayer({ vertices, mode, crossings }) {
  useLayer(() => {
    const closed = mode === 'area' && vertices.length > 2;
    const broken = crossings.length > 0;
    const color = broken ? '#ff7b7b' : '#f5a623';
    const shape = closed
      ? L.polygon(vertices, { color, weight: 2.5, fillOpacity: broken ? 0 : 0.15, interactive: false })
      : L.polyline(vertices, { color, weight: 2.5, interactive: false });
    return L.layerGroup([
      shape,
      ...vertices.map((place, i) =>
        L.circleMarker(place, { radius: 5, weight: 2, color, fillColor: '#060b18', fillOpacity: 1, interactive: false }).bindTooltip(
          String(i + 1),
          { permanent: true, direction: 'top', offset: [0, -6], className: 'map-label' }
        )
      ),
    ]);
  }, [vertices, mode, crossings]);
  return null;
}

export function ReadoutLayer({ place }) {
  useLayer(() => {
    if (!place) return null;
    const mark = L.marker([place.lat, place.lon], {
      keyboard: false,
      interactive: false,
      icon: icon(
        '<svg viewBox="0 0 32 32" width="32" height="32" fill="none"><g stroke="#060b18" stroke-width="5"><circle cx="16" cy="16" r="8"/><path d="M16 1v9M16 22v9M1 16h9M22 16h9"/></g><g stroke="#f5a623" stroke-width="2.2"><circle cx="16" cy="16" r="8"/><path d="M16 1v9M16 22v9M1 16h9M22 16h9"/></g></svg>',
        32,
        [16, 16]
      ),
    });
    const accuracy =
      place.accuracy &&
      L.circle([place.lat, place.lon], { radius: place.accuracy, color: '#f5a623', weight: 1, fillOpacity: 0.08, interactive: false });
    return L.layerGroup(accuracy ? [accuracy, mark] : [mark]);
  }, [place]);
  return null;
}

// Moves the map once for each new request: { id, places: [{ lat, lon }, ...] }
export function FocusLayer({ request }) {
  const map = useMap();
  const handled = useRef(null);
  useEffect(() => {
    if (!map || !request || handled.current === request.id) return;
    handled.current = request.id;
    map.invalidateSize();
    const bounds = L.latLngBounds(request.places.map(({ lat, lon }) => [lat, lon]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 17, animate: !prefersStillness() });
  }, [map, request]);
  return null;
}
