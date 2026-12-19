import { useEffect, useEffectEvent, useState } from "react";
import type { Direction } from "./world";

export type Crossing = "up" | "down";

// Follow the two flights, with a level turn at the far end. Depth increases
// by half a floor on each flight and stays constant on the landing.
const path = [
  { t: 0, x: 617, y: 717, depth: 0 },
  { t: 170, x: 552, y: 725, depth: 0 },
  { t: 1230, x: 293, y: 743, depth: .5 },
  { t: 1390, x: 245, y: 743, depth: .5 },
  { t: 1660, x: 245, y: 799, depth: .5 },
  { t: 1810, x: 294, y: 810, depth: .5 },
  { t: 2860, x: 564, y: 824, depth: 1 },
];

export function useStairs(crossing: Crossing | null, finish: (dir: Crossing) => void) {
  const [elapsed, setElapsed] = useState(0);
  const done = useEffectEvent(finish);
  const duration = path[path.length - 1].t;
  useEffect(() => {
    if (!crossing) return;
    const start = performance.now();
    let frame = 0;
    const skip = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function tick(now: number) {
      if (skip || (now - start) * 1.3 >= duration) {
        setElapsed(0);
        done(crossing!);
      } else {
        setElapsed((now - start) * 1.3);
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [crossing, duration]);
  if (!crossing) return null;

  const reverse = crossing === "up";
  const t = reverse ? duration - elapsed : elapsed;
  const index = Math.max(1, path.findIndex(p => p.t >= t));
  const a = path[index - 1], b = path[index];
  const fraction = (t - a.t) / (b.t - a.t);
  const depth = a.depth + (b.depth - a.depth) * fraction;
  const face: Direction = a.x === b.x ? reverse ? "up" : "down" :
    (b.x > a.x) !== reverse ? "right" : "left";
  return {
    x: a.x + (b.x - a.x) * fraction,
    y: a.y + (b.y - a.y) * fraction,
    step: Math.floor(elapsed / 103 % 4) as 0 | 1 | 2 | 3,
    face, depth,
  };
}
