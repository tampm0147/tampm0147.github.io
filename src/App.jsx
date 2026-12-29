import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import LoadingPanel from './components/LoadingPanel.jsx';
import Showcase from './components/Showcase.jsx';
import { TABS } from './data/tabs.js';
import { navigate, useHashRoute } from './hooks/useHashRoute.js';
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
  const [mapTargetCoord, setMapTargetCoord] = useState(null);
  const mainRef = useRef(null);
  const shownTab = useRef(tab);

  // Layout effect: runs before the curriculum tab puts the course name in the title
  useLayoutEffect(() => {
    document.title = pageTitle(tab);
  }, [tab]);

  useEffect(() => {
    if (shownTab.current === tab) return;
    shownTab.current = tab;
    window.scrollTo({ top: 0, behavior: 'instant' });
    mainRef.current?.focus({ preventScroll: true }); // keyboard and screen reader users start in the new section
  }, [tab]);

  const handleLocateOnMap = (coord) => {
    setMapTargetCoord(coord);
    navigate('webgis');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060b18] text-[#e8edf5]">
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
        <ErrorBoundary key={tab}>
          <Suspense fallback={<LoadingPanel label={TABS.find((item) => item.id === tab).label} />}>
            {tab === 'showcase' && <Showcase onNavigate={navigate} />}
            {tab === 'curriculum' && <Curriculum courseId={courseId} onNavigate={navigate} />}
            {tab === 'webgis' && <WebGISMap selectedCoordinate={mapTargetCoord} />}
            {tab === 'vn2000' && <VN2000Engine onLocateOnMap={handleLocateOnMap} />}
            {tab === 'terrain3d' && <TerrainViewer3D />}
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer onIntent={preloadTab} />
    </div>
  );
}
