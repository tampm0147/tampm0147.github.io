// Height colours, low to high. Lightness rises all the way, so the order survives grey printing
// and colour blindness.
export const RAMP = ['#0f4a66', '#12776f', '#4a9f58', '#b3b44f', '#f3e7c4'];
export const RAMP_CSS = `linear-gradient(to top, ${RAMP.join(', ')})`;
