// Height colours, low to high. Lightness rises all the way, so the order survives grey printing
// and colour blindness.
export const RAMP = ['#0f4a66', '#12776f', '#4a9f58', '#b3b44f', '#f3e7c4'];
export const RAMP_CSS = `linear-gradient(to top, ${RAMP.join(', ')})`;

const CHANNELS = RAMP.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

// CSS colour for a height between 0 (lowest) and 1 (highest)
export function rampColor(ratio) {
  const place = Math.min(0.99999, Math.max(0, ratio)) * (RAMP.length - 1);
  const i = Math.floor(place);
  const mix = CHANNELS[i].map((from, k) => Math.round(from + (CHANNELS[i + 1][k] - from) * (place - i)));
  return `rgb(${mix.join(' ')})`;
}
