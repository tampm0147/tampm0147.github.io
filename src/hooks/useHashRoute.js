import { useMemo, useSyncExternalStore } from 'react';
import { buildHash, parseHash } from '../utils/routes.js';

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const readHash = () => window.location.hash;

// The URL is the only owner of "which tab is open", so reload, Back and shared links agree.
export function useHashRoute() {
  const hash = useSyncExternalStore(subscribe, readHash);
  return useMemo(() => parseHash(hash), [hash]);
}

export function navigate(tab, courseId = null) {
  window.location.hash = buildHash(tab, courseId);
}
