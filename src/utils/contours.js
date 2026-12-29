// Contour lines of heightAt(x, y) over a rectangle, as SVG path data for each level.
// Marching squares: a crossing is identified by the grid edge it lies on, so the pieces of
// neighbouring cells join into long lines.
export function contourPaths(heightAt, { width, height, columns, rows, levels }) {
  const [stepX, stepY] = [width / columns, height / rows];
  const grid = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: columns + 1 }, (_, i) => heightAt(i * stepX, j * stepY))
  );

  return levels.map((level) => {
    const points = new Map(); // edge -> "x y"
    const links = new Map(); // edge -> edges joined to it, two at most
    const crossing = (i, j, vertical) => {
      const edge = `${i},${j},${vertical}`;
      if (!points.has(edge)) {
        const from = grid[j][i];
        const to = vertical ? grid[j + 1][i] : grid[j][i + 1];
        const ratio = (level - from) / (to - from);
        const [x, y] = vertical ? [i, j + ratio] : [i + ratio, j];
        points.set(edge, `${(x * stepX).toFixed(1)} ${(y * stepY).toFixed(1)}`);
        links.set(edge, []);
      }
      return edge;
    };
    const join = (a, b) => {
      links.get(a).push(b);
      links.get(b).push(a);
    };

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const corners = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const [a, b, c, d] = corners.map((value) => value >= level);
        const edges = [];
        if (a !== b) edges.push(crossing(i, j, false)); // top
        if (b !== c) edges.push(crossing(i + 1, j, true)); // right
        if (d !== c) edges.push(crossing(i, j + 1, false)); // bottom
        if (a !== d) edges.push(crossing(i, j, true)); // left
        if (edges.length === 2) join(...edges);
        if (edges.length === 4) {
          // Saddle: the height in the middle decides which corners belong together
          const [top, right, bottom, left] = edges;
          const middle = corners.reduce((sum, value) => sum + value, 0) / 4 >= level;
          if (middle === a) [[top, right], [bottom, left]].forEach((pair) => join(...pair));
          else [[top, left], [bottom, right]].forEach((pair) => join(...pair));
        }
      }
    }

    const seen = new Set();
    const follow = (start) => {
      const line = [];
      let edge = start;
      let last = start;
      while (edge !== undefined) {
        seen.add(edge);
        line.push(points.get(edge));
        last = edge;
        edge = links.get(edge).find((next) => !seen.has(next));
      }
      const closed = line.length > 2 && links.get(last).includes(start);
      return `M${line.join('L')}${closed ? 'Z' : ''}`;
    };
    // Lines that leave the rectangle first, from their ends; what remains are closed rings
    const ends = [...links.keys()].filter((edge) => links.get(edge).length === 1);
    const path = [...ends, ...links.keys()].map((edge) => (seen.has(edge) ? '' : follow(edge))).join('');
    return { level, path };
  });
}
