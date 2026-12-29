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

// replace: the current entry of the history gives way instead of getting a successor
export function navigate(tab, courseId = null, { replace = false } = {}) {
  const hash = buildHash(tab, courseId);
  if (replace) window.location.replace(hash);
  else window.location.hash = hash;
}
