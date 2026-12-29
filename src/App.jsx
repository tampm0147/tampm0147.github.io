import React, { Activity, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import LoadingPanel from './components/LoadingPanel.jsx';
import Showcase from './components/Showcase.jsx';
import { TABS } from './data/tabs.js';
import { DEFAULT_FRAME, SAMPLE_POINTS } from './data/workspace.js';
import { navigate, useHashRoute } from './hooks/useHashRoute.js';
import { mergePoints, toMapPoints } from './utils/pointList.js';
import { pageTitle } from './utils/routes.js';

// Every tool is a separate download, so the first page does not pay for Leaflet or Three.js
const loaders = {
  curriculum: () => import('./components/Curriculum.jsx'),
  webgis: () => import('./components/WebGISMap.jsx'),
  vn2000: () => import('./components/VN2000Engine.jsx'),
  terrain3d: () => import('./components/TerrainViewer3D.jsx'),
};
const Curriculum = lazy(loaders.curriculum);
const WebGISMap = lazy(loaders.webgis);
const VN2000Engine = lazy(loaders.vn2000);
const TerrainViewer3D = lazy(loaders.terrain3d);

// Called when a link is about to be used. A failure here is not an error yet: opening the tab
// asks again and reports it.
const preloadTab = (tab) => loaders[tab]?.().catch(() => {});

export default function App() {
  const { tab, courseId } = useHashRoute();
  const [visited, setVisited] = useState([tab]);
  if (!visited.includes(tab)) setVisited([...visited, tab]);

  // Shared by the converter and the map, so both always work in the same projection
  const [frameSelection, setFrameSelection] = useState(DEFAULT_FRAME);
  const [points, setPoints] = useState(SAMPLE_POINTS);
  const [focus, setFocus] = useState(null);

  const mainRef = useRef(null);
  const shownTab = useRef(tab);

  // Layout effect: runs before the curriculum tab puts the course name in the title
  useLayoutEffect(() => {
    document.title = pageTitle(tab);
  }, [tab]);

  useEffect(() => {
    if (shownTab.current === tab) return;
    shownTab.current = tab;
    if (!courseId) window.scrollTo({ top: 0, behavior: 'instant' }); // an open course scrolls to itself
    mainRef.current?.focus({ preventScroll: true }); // keyboard and screen reader users start in the new section
  }, [tab, courseId]);

  const showOnMap = (places) => {
    setFocus((last) => ({ id: (last?.id ?? 0) + 1, places }));
    navigate('webgis');
  };
  const sendPoints = (rows) => {
    setPoints((list) => mergePoints(list, toMapPoints(rows)).points);
    showOnMap(rows.map(({ lat, lon }) => ({ lat, lon })));
  };

  const frameProps = { frameSelection, onFrameChange: setFrameSelection };
  const views = {
    showcase: <Showcase />,
    curriculum: <Curriculum courseId={courseId} onNavigate={navigate} />,
    webgis: <WebGISMap {...frameProps} points={points} onPointsChange={setPoints} focus={focus} />,
    vn2000: <VN2000Engine {...frameProps} onShowOnMap={(place) => showOnMap([place])} onSendPoints={sendPoints} />,
    terrain3d: <TerrainViewer3D />,
  };

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#noi-dung"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault(); // the hash belongs to the router
          mainRef.current?.focus();
        }}
      >
        Tới nội dung chính
      </a>

      <Header activeTab={tab} onIntent={preloadTab} />

      <main
        ref={mainRef}
        id="noi-dung"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 outline-none"
      >
        {/* A visited tab is hidden, not removed: what the user typed or imported is still there
            on return, while its effects (map, animation, listeners) are switched off */}
        {TABS.filter(({ id }) => visited.includes(id)).map(({ id, label }) => (
          <Activity key={id} mode={id === tab ? 'visible' : 'hidden'}>
            <ErrorBoundary>
              <Suspense fallback={<LoadingPanel label={label} />}>{views[id]}</Suspense>
            </ErrorBoundary>
          </Activity>
        ))}
      </main>

      <Footer onIntent={preloadTab} />
    </div>
  );
}
