"use client";

import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Guest } from "./Guest";
import { HomeLink } from "./HomeLink";
import { Panels, type Panel } from "./Panels";
import { Pixel } from "./Pixel";
import { createAmbience } from "./sound";
import { useStairs, type Crossing } from "./useStairs";
import { keys, useWalker } from "./useWalker";
import { drawYard } from "./yard";
import { HEIGHT, WIDTH, booking, cameraOffset, ids, spots, walkable, type Direction, type Scene, type SpotId } from "./world";
import "./tour.css";

const arrows = { left: "왼쪽", up: "위", down: "아래", right: "오른쪽" };
function at(x: number, y: number) {
  return { left: x / WIDTH * 100 + "%", top: y / HEIGHT * 100 + "%" };
}

function Backdrop({ scene, active }: { scene: Scene; active: boolean }) {
  const surface = useRef<HTMLCanvasElement>(null);
  return <span hidden={!active} aria-hidden="true">
    <img className="bm-backdrop" src={`/images/pixel-${scene}.png`} alt="" draggable={false}
      fetchPriority={scene === "room" ? "high" : "low"} onLoad={event => {
        if (surface.current) drawYard(surface.current, event.currentTarget);
      }} />
    {scene === "yard" && <canvas className="bm-backdrop" ref={surface} width={432} height={243} />}
  </span>;
}

function Twinkles({ scene }: { scene: Scene }) {
  const sparkles = scene === "room"
    ? [[320, 24], [476, 38], [953, 42], [1113, 22], [1390, 57], [817, 28], [630, 18]]
    : [[507, 218], [418, 258], [391, 192], [542, 262], [455, 237], [566, 289], [93, 202]];
  return sparkles.map(([x, y], i) =>
    <i key={i} className="bm-glint" style={{ ...at(x, y), animationDelay: -i * 0.79 + "s" }} />
  );
}

export default function Tour() {
  const [scene, setScene] = useState<Scene>("room");
  const [crossing, setCrossing] = useState<Crossing | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [seen, setSeen] = useState<SpotId[]>([]);
  const [blink, setBlink] = useState(false);
  const [notice, setNotice] = useState("");
  const [playing, setPlaying] = useState(false);
  const audio = useRef<ReturnType<typeof createAmbience> | null>(null);
  const timer = useRef(0);
  const game = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ viewport: 0, world: 0, ratio: 1 });

  // Measure only on layout changes, never as part of a walking frame.
  useLayoutEffect(() => {
    const viewport = game.current!;
    const map = world.current!;
    function measure() {
      setSize({
        viewport: viewport.getBoundingClientRect().width,
        world: map.getBoundingClientRect().width,
        ratio: window.devicePixelRatio || 1,
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(map);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [scene]);

  const open = useCallback((id: SpotId) => {
    setNotice("");
    setSeen(previous => previous.includes(id) ? previous : [...previous, id]);
    if (id === "stairs") setCrossing("down");
    else if (id === "upstairs") {
      setScene("room");
      setCrossing("up");
    } else setPanel(id);
    audio.current?.chime();
  }, []);
  const walker = useWalker(scene, !!panel || !!crossing, open);
  const { go, hold, release, reset } = walker;
  const stairs = useStairs(crossing, direction => {
    const area = direction === "down" ? "yard" : "room";
    setScene(area);
    reset(area);
    setCrossing(null);
    audio.current?.chime();
  });
  const pose = stairs ?? walker.pose;
  const near = crossing ? undefined : walker.near;

  useEffect(() => {
    let reopen = 0;
    const interval = window.setInterval(() => {
      setBlink(true);
      reopen = window.setTimeout(() => setBlink(false), 135);
    }, 3900);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(reopen);
      window.clearTimeout(timer.current);
      audio.current?.dispose();
    };
  }, []);

  function say(text: string) {
    setNotice(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 2100);
  }

  function toggleSound() {
    if (audio.current) {
      audio.current.dispose();
      audio.current = null;
    } else {
      try { audio.current = createAmbience(); }
      catch { say("이 브라우저에서는 소리를 재생할 수 없어요."); }
    }
    setPlaying(!!audio.current);
  }

  function close() {
    setPanel(null);
    game.current?.focus({ preventScroll: true });
  }

  function visit(id: SpotId) {
    if (id === near) open(id);
    else go(spots[id].stand, id);
  }

  function travel(area: Scene, id?: SpotId) {
    close();
    setNotice("");
    if (area !== scene) {
      visit(scene === "room" ? "stairs" : "upstairs");
    } else if (id) {
      visit(id);
    }
  }

  function interact() {
    if (near) open(near);
    else say("반짝이는 곳에 더 가까이 가 보세요!");
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (crossing) return;
    if (e.altKey || e.ctrlKey || e.metaKey || (e.isComposing && panel === "desk")) return;
    if (panel) {
      if (panel === "map" && e.code === "KeyM" && !e.repeat) close();
      return;
    }
    const dir = keys[e.code as keyof typeof keys];
    if (dir) {
      e.preventDefault();
      if (!e.repeat) {
        game.current?.focus({ preventScroll: true });
        hold(e.code, dir);
      }
    } else if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") {
      if (e.code !== "KeyE" && e.target instanceof Element && e.target.closest("button, a")) return;
      e.preventDefault();
      if (!e.repeat) interact();
    } else if (e.code === "KeyM" && !e.repeat) {
      setPanel("map");
    } else if (e.key === "?" && !e.repeat) {
      setPanel("help");
    }
  });
  const onRelease = useEffectEvent((code: string) => release(code));
  useEffect(() => {
    const keyDown = (e: KeyboardEvent) => onKey(e);
    const keyUp = (e: KeyboardEvent) => onRelease(e.code);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, []);

  const offset = cameraOffset(pose.x, size.viewport, size.world, size.ratio);
  return (
    <main ref={game} className="bm-game" tabIndex={-1} aria-label="블루모먼트 펜션 투어" aria-describedby="bm-instructions">
      <p id="bm-instructions" className="bm-sr">방향키 또는 WASD로 이동하고, 별 근처에서 E를 누르세요. M으로 지도를 열 수 있어요.</p>
      {/* Warm the bright neutrals in the upstairs artwork, preserving the blues and dark outlines. */}
      <svg className="bm-palette" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="bm-ivory" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feColorMatrix type="matrix" values="
              1.035 0     0     0  0
              0     0.992 0     0  0
              0     0     0.89  0  0
              1.25  1.25  1.25  0 -2.7" />
            <feComposite in2="SourceGraphic" operator="over" />
          </filter>
        </defs>
      </svg>
      <div ref={world} inert={!!crossing} className={`bm-world bm-${scene}`}
        style={offset === 0 ? undefined : { transform: `translate3d(${offset}px, 0, 0)` }}>
        <button className="bm-floor" aria-label="바닥을 눌러 이동" tabIndex={-1}
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const point = { x: (e.clientX - rect.x) * WIDTH / rect.width, y: (e.clientY - rect.y) * HEIGHT / rect.height };
            game.current?.focus({ preventScroll: true });
            if (walkable(scene, point)) go(point);
          }}>
          {/* Prepare the yard while guests explore upstairs and reuse it on every trip. */}
          <Backdrop scene="room" active={scene === "room"} />
          <Backdrop scene="yard" active={scene === "yard"} />
        </button>
        <Twinkles scene={scene} />
        {scene === "room" && <>
          <i className="bm-stair-shadow" />
          <i className="bm-wall bm-west" />
          <i className="bm-wall bm-east" />
          <span className="bm-plate" style={at(703, 518)}>202호</span>
          <span className="bm-plate" style={at(1265, 518)}>201호</span>
        </>}
        {scene === "yard" && <>
          <span className="bm-plate bm-stair-plate" style={at(744, 324)}>2층 계단</span>
          <span className="bm-plate" style={at(1422, 350)}>편의점</span>
        </>}
        {!crossing && ids.filter(id => spots[id].scene === scene).map((id, i) => {
          const spot = spots[id];
          return (
            <button key={id} className="bm-spot" hidden={near === id}
              onClick={() => visit(id)} aria-label={spot.name}
              style={{ ...at(...spot.marker), "--delay": i * -0.43 + "s" } as CSSProperties}>
              <Pixel name="star" />
              <span className="bm-hint">{spot.name}</span>
            </button>
          );
        })}
        <div className={`bm-player${pose.y < 236 ? " bm-high" : ""}${stairs ? " bm-on-stairs" : ""}`} style={{
          ...at(pose.x, pose.y),
          ...(stairs && {
            transformOrigin: "50% 100%",
            transform: `translate(-50%, -100%) scale(${1 - stairs.depth * .36})`,
            filter: `brightness(${1 - stairs.depth * .4})`,
            opacity: Math.min(1, (1 - stairs.depth) * 7),
          }),
        }}>
          <div className="bm-shadow" />
          <div className="bm-avatar"><Guest facing={pose.face} step={pose.step} blink={blink} /></div>
          {stairs ? null : near ? <button className="bm-use" onClick={interact}>
            <kbd>E</kbd> {spots[near].name}
          </button> : <span className="bm-pointer" />}
        </div>
      </div>
      <div className="bm-hud">
        <h1 className="bm-title"><HomeLink /></h1>
        <div className="bm-tools" inert={!!crossing}>
          <button className="bm-tile bm-square" aria-label={playing ? "소리 끄기" : "소리 켜기"}
            title={playing ? "소리 끄기" : "소리 켜기"} aria-pressed={playing} onClick={toggleSound}>
            <Pixel name={playing ? "sound" : "muted"} />
          </button>
          <button className="bm-tile bm-square" aria-label="조작 방법" title="조작 방법" onClick={() => setPanel("help")}><Pixel name="help" /></button>
          <a href={booking} className="bm-tile bm-blue" target="_blank" rel="noreferrer" aria-label="네이버 예약하기">
            <Pixel name="calendar" />예약하기
          </a>
        </div>
      </div>
      <div className="bm-controls" hidden={!!crossing}>
        <div className="bm-pad">
          {(Object.keys(arrows) as Direction[]).map(dir =>
            <button key={dir} className={`bm-key bm-${dir}`} aria-label={arrows[dir] + " 이동"}
              onClick={e => { if (e.detail === 0) { hold("tap", dir); release("tap"); } }}
              onPointerDown={e => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                hold(String(e.pointerId), dir);
              }}
              onLostPointerCapture={e => release(String(e.pointerId))}
              onContextMenu={e => e.preventDefault()}>
              <Pixel name="left" />
            </button>
          )}
          <span>이동</span>
        </div>
        <button className={`bm-act${near ? " bm-ready" : ""}`} onClick={interact}><kbd className="bm-key">E</kbd><span>상호작용</span></button>
        <button className="bm-guide" onClick={() => setPanel("map")}><kbd className="bm-key">M</kbd><Pixel name="map" /><span>지도</span></button>
      </div>
      <div aria-live="polite" className="bm-notice">
        {stairs ? <span>{stairs.depth === .5 ? "계단참" : crossing === "down" ? "1층으로 내려가는 중" : "2층으로 올라가는 중"}</span> : notice && !near ? <span>{notice}</span> : near && <span className="bm-sr">E {spots[near].name}</span>}
      </div>
      {panel && <Panels panel={panel} scene={scene} seen={seen} close={close} travel={travel} />}
    </main>
  );
}
