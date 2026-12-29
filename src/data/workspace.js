// What the VN-2000 converter and the map share when the page opens. Kept free of proj4, because
// the entry bundle needs it.

// { provinceId, zone6Ktt }: a province's 3° zone, or a 6° zone in its place. See resolveFrame().
export const DEFAULT_FRAME = { provinceId: 'hcm', zone6Ktt: null };

// Shown until the user adds points of their own. Rough places picked on the map: no survey, no
// heights.
export const SAMPLE_POINTS = [
  { id: 's1', code: 'MAU-01', lat: 10.801542, lon: 106.657821 },
  { id: 's2', code: 'MAU-02', lat: 10.776889, lon: 106.700806 },
  { id: 's3', code: 'MAU-03', lat: 10.7825, lon: 106.698 },
].map((point) => ({ ...point, h: null, note: 'Điểm mẫu, không phải số liệu đo', sample: true }));
