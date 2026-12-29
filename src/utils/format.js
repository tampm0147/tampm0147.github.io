// One notation everywhere: what the page shows can be pasted back into it, or into CAD and GIS software
export const formatMetres = (value, digits = 3) => value.toFixed(digits);
// 8 decimals of a degree are about 1 mm, the resolution of the metric values
export const formatDegrees = (value, digits = 8) => value.toFixed(digits);

export function formatLength(metres) {
  return metres < 1000 ? `${metres.toFixed(2)} m` : `${(metres / 1000).toFixed(3)} km`;
}

export function formatArea(squareMetres) {
  return { m2: `${squareMetres.toFixed(1)} m²`, ha: `${(squareMetres / 10000).toFixed(4)} ha` };
}

// Rounds the whole angle before splitting it, so 10.1 is 10°06'00.00" and never 10°05'60.00"
export function toDms(degrees, axis, digits = 2) {
  const unit = 10 ** digits;
  const total = Math.round(Math.abs(degrees) * 3600 * unit);
  const seconds = (total % (60 * unit)) / unit;
  const minutes = Math.floor(total / (60 * unit)) % 60;
  const whole = Math.floor(total / (3600 * unit));
  const hemisphere = axis === 'lat' ? (degrees < 0 ? 'S' : 'N') : degrees < 0 ? 'W' : 'E';
  const two = (value) => String(value).padStart(2, '0');
  return `${whole}°${two(minutes)}'${seconds.toFixed(digits).padStart(digits ? digits + 3 : 2, '0')}"${hemisphere}`;
}
