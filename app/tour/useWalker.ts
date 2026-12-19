import { useCallback, useEffect, useRef, useState } from "react";
import { START, nearby, floor, spots, walk, type Direction, type Point, type Scene, type SpotId } from "./world";

import { findPath } from "./path";

export const keys = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  KeyW: "up", KeyA: "left", KeyS: "down", KeyD: "right",
} as const;

type Pose = Point & { face: Direction; step: 0 | 1 | 2 | 3 };
const start: Pose = { ...START.room, face: "down", step: 0 };
type Trip = { path: Point[]; target?: SpotId };

export function useWalker(scene: Scene, paused: boolean, open: (target: SpotId) => void) {
  const [pose, setPose] = useState(start);
  const current = useRef(start);
  const pressed = useRef(new Map<string, Direction>());
  const trip = useRef<Trip | null>(null);

  const stop = useCallback(() => {
    pressed.current.clear();
    trip.current = null;
  }, []);

  const reset = useCallback((area: Scene) => {
    stop();
    const arrival = area === "room" ? { x: 639, y: 720, face: "right" as const } : START.yard;
    setPose(current.current = { ...start, ...arrival });
  }, [stop]);

  function go(destination: Point, target?: SpotId, area = scene) {
    stop();
    const path = findPath(current.current, destination, floor[area]);
    if (path.length) trip.current = { path, target };
  }

  function hold(button: string, direction: Direction) {
    trip.current = null;
    // Even an input released between two frames gets a short step.
    if (!pressed.current.size) {
      const pos = walk(scene, current.current,
        direction === "left" ? -6 : direction === "right" ? 6 : 0,
        direction === "up" ? -6 : direction === "down" ? 6 : 0);
      setPose(current.current = { ...pos, face: direction, step: 1 });
    }
    pressed.current.set(button, direction);
  }

  function release(button: string) {
    pressed.current.delete(button);
  }

  useEffect(() => {
    if (paused) return;
    let last = 0;
    let frame = 0;
    let stride = 0;
    function tick(time: number) {
      const delta = Math.min(time - last, 40) / 1000;
      last = time;
      const auto = trip.current;
      const before = current.current;
      const directions = [...pressed.current.values()];
      if (directions.length || auto || before.step) {
        const goal = auto?.path[0];
        const dx = goal ? goal.x - before.x : +directions.includes("right") - +directions.includes("left");
        const dy = goal ? goal.y - before.y : +directions.includes("down") - +directions.includes("up");
        const distance = Math.hypot(dx, dy);
        const speed = (auto ? 480 : scene === "yard" ? 365 : 270) * delta;
        const amount = distance ? speed / distance : 0;
        const arrived = goal && distance <= speed;
        const next = goal
          ? arrived ? goal : { x: before.x + dx * amount, y: before.y + dy * amount }
          : walk(scene, before, dx * amount, dy * amount);
        const moved = next.x !== before.x || next.y !== before.y;
        stride = moved ? stride + delta * 10 : 0;
        let face = before.face;
        if (distance) face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        const pose = { ...next, face, step: Math.floor(stride % 4) as Pose["step"] };
        if (arrived && auto) {
          auto.path.shift();
          if (!auto.path.length) {
            trip.current = null;
            pose.step = 0;
            if (auto.target) {
              pose.face = spots[auto.target].face;
              open(auto.target);
            }
          }
        }
        if (moved || before.face !== pose.face || before.step !== pose.step) {
          setPose(current.current = pose);
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      stop();
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [scene, paused, open, stop]);

  return { pose, near: nearby(scene, pose), go, hold, release, reset };
}
