// The built-in terrain: a sum of waves without unit, not a place. The 3D tab shows it as a
// surface, the first page as contour lines.
export function simulatedHeight(x, y) {
  const ridges = Math.sin(x * 0.12) * Math.cos(y * 0.12) * 5;
  const hills = Math.sin(x * 0.25 + 1.2) * Math.sin(-y * 0.25) * 2.5;
  const dome = Math.cos(Math.hypot(x, y) * 0.15) * 4;
  return (ridges + hills + dome + 6) * 0.8;
}
