type Point = { x: number; y: number };
type Floor = readonly (readonly [number, number, number, number])[];

// Clip the segment to each floor rectangle. Its full length must be covered,
// even when a frame's movement is longer than the thickness of a wall.
export function canTraverse(from: Point, to: Point, areas: Floor) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const spans: [number, number][] = [];
  for (const [l, t, r, b] of areas) {
    if (!dx && (from.x < l || from.x > r)) continue;
    if (!dy && (from.y < t || from.y > b)) continue;
    const start = Math.max(0,
      dx ? ((dx > 0 ? l : r) - from.x) / dx : 0,
      dy ? ((dy > 0 ? t : b) - from.y) / dy : 0);
    const end = Math.min(1,
      dx ? ((dx > 0 ? r : l) - from.x) / dx : 1,
      dy ? ((dy > 0 ? b : t) - from.y) / dy : 1);
    if (start === 0 && end === 1) return true;
    if (start <= end) spans.push([start, end]);
  }
  let covered = 0;
  for (const [start, end] of spans.sort((a, b) => a[0] - b[0])) {
    if (start > covered) return false;
    covered = Math.max(covered, end);
  }
  return covered === 1;
}

// A shortest route can turn at inside corners. These are corners of overlaps
// between rectangles, including narrow doorways that a fixed grid might miss.
function corners(areas: Floor) {
  const points = new Map<string, Point>();
  areas.forEach(([l, t, r, b], i) => {
    for (let j = 0; j < i; j++) {
      const [left, top, right, bottom] = areas[j];
      if (l > right || r < left || t > bottom || b < top) continue;
      for (const x of [Math.max(l, left), Math.min(r, right)]) {
        for (const y of [Math.max(t, top), Math.min(b, bottom)]) {
          points.set(`${x},${y}`, { x, y });
        }
      }
    }
  });
  return points.values();
}

export function findPath(from: Point, to: Point, areas: Floor): Point[] {
  if (canTraverse(from, to, areas)) return [to];
  const nodes = [from, to, ...corners(areas)];
  const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
  const remaining = nodes.map(point => distance(point, to));
  const cost = nodes.map(() => Infinity);
  const parent: number[] = [];
  const pending = new Set([0]);
  cost[0] = 0;

  // A* on straight, unobstructed segments. Prefer fewer stops on equal routes.
  while (pending.size) {
    let i = -1;
    for (const k of pending) {
      if (i < 0 || cost[k] + remaining[k] < cost[i] + remaining[i]) i = k;
    }
    if (i === 1) {
      const path: Point[] = [];
      for (let k = i; k !== 0; k = parent[k]) path.push(nodes[k]);
      return path.reverse();
    }
    pending.delete(i);
    for (let j = 1; j < nodes.length; j++) {
      const next = cost[i] + distance(nodes[i], nodes[j]) + 1e-6;
      if (next >= cost[j] || !canTraverse(nodes[i], nodes[j], areas)) continue;
      cost[j] = next;
      parent[j] = i;
      pending.add(j);
    }
  }
  return [];
}
