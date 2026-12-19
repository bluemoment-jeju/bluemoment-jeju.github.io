import { useEffect, useRef, useState } from "react";
import { Pixel } from "./Pixel";
import { HomeLink } from "./HomeLink";
import { booking, ids, locationLink, scenes, spots, type Scene, type SpotId } from "./world";

export type Panel = Exclude<SpotId, "stairs" | "upstairs"> | "map" | "help";

type PanelProps = {
  panel: Panel;
  scene: Scene;
  seen: SpotId[];
  close: () => void;
  travel: (scene: Scene, id?: SpotId) => void;
};

function MapPanel({ scene, seen, travel }: PanelProps) {
  return <>
    <div className="bm-places">
      {(Object.keys(scenes) as Scene[]).map(area => (
        <section className={scene === area ? "bm-current" : ""} key={area}>
          <button className="bm-place" onClick={() => travel(area)}>
            <img className={area === "room" ? "bm-room-preview" : undefined} src={`/images/pixel-${area}.png`} alt="" />
            <strong>{scene === area ? scenes[area] : area === "yard" ? "1층으로 내려가기" : "2층으로 올라가기"}</strong>
            {area === scene && <span>현재 위치</span>}
          </button>
          {scene === area && <div className="bm-links">{ids.filter(id => spots[id].scene === area).map(id =>
            <button className="bm-destination" key={id} onClick={() => travel(area, id)}>
              {seen.includes(id) ? <span aria-label="발견한 장소">✓</span> : <Pixel name="star" />}
              {spots[id].name}
            </button>
          )}</div>}
        </section>
      ))}
    </div>
    <div className="bm-row">
      <span>발견한 장소 {seen.length} / {ids.length}</span>
      <a href={locationLink} target="_blank" rel="noreferrer">오시는 길</a>
    </div>
  </>;
}

function Note() {
  const [note, setNote] = useState(() => {
    try {
      return localStorage.getItem("bluemoment.note") ?? "";
    } catch {
      return null;
    }
  });
  const [message, setMessage] = useState(note === null
    ? "이 브라우저에서는 노트를 저장할 수 없어요."
    : "이 브라우저에만 저장돼요.");
  return <form onSubmit={e => {
    e.preventDefault();
    try {
      localStorage.setItem("bluemoment.note", note ?? "");
      setMessage(note ? "이 브라우저에 노트를 저장했어요." : "노트를 비웠어요.");
    } catch {
      setMessage("저장하지 못했어요. 브라우저의 저장 설정을 확인해 주세요.");
    }
  }}>
    <label htmlFor="bm-note">{spots.desk.description}</label>
    <textarea id="bm-note" maxLength={300} placeholder="월령리에서 기억하고 싶은 순간은…" value={note ?? ""}
      onChange={e => { setNote(e.target.value); setMessage("이 브라우저에만 저장돼요."); }} />
    <div className="bm-row"><small role="status">{message}</small><button className="bm-tile bm-blue">저장하기</button></div>
  </form>;
}

function Help() {
  return <div className="bm-help">
    <p><Pixel name="star" />복도 왼쪽은 202호, 오른쪽은 201호예요.</p>
    <dl>
      <dt>방향키 / WASD</dt><dd>캐릭터 이동</dd>
      <dt>E / 스페이스바</dt><dd>가까운 장소 살펴보기</dd>
      <dt>M</dt><dd>지도에서 장소 선택</dd>
      <dt>Esc</dt><dd>열린 창 닫기</dd>
    </dl>
    <p>열린 문을 지나 창가까지 걸어가 보세요. 바닥을 누르면 그곳으로 이동해요. 별을 누르면 자동으로 다가가서 살펴봐요.</p>
    <p>객실과 마당은 펜션 도면과 사진을 바탕으로 그렸어요. 1층으로 내려가려면 복도 아래 왼쪽 계단으로 가세요. 마당에서 2층으로 올라가는 계단은 편의점 왼쪽에 있어요.</p>
  </div>;
}

function Gallery({ id, close }: { id: SpotId; close: () => void }) {
  const spot = spots[id];
  const [index, setIndex] = useState(0);
  const count = spot.photos.length;
  const [file, caption] = spot.photos[index];
  useEffect(() => {
    if (count < 2) return;
    const change = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        setIndex(i => (i + count + (e.key === "ArrowRight" ? 1 : -1)) % count);
      }
    };
    window.addEventListener("keydown", change);
    return () => window.removeEventListener("keydown", change);
  }, [count]);

  return <>
    <figure className={count === 1 ? "bm-photo bm-single" : "bm-photo"}>
      <img key={file} src={`/images/${file}.jpg`} alt={caption}
        className={file.includes("illustrated") || file === "room201-01" ? "bm-fit" : ""} />
      <figcaption aria-live="polite">{caption}{count > 1 && ` · ${index + 1} / ${count}`}</figcaption>
      {count > 1 && <>
        <button aria-label="이전 사진" onClick={() => setIndex((index + count - 1) % count)}><Pixel name="left" /></button>
        <button aria-label="다음 사진" onClick={() => setIndex((index + 1) % count)}><Pixel name="left" /></button>
      </>}
    </figure>
    <p>{spot.description}</p>
    <div className="bm-row bm-gallery-actions">
      {spot.scene === "yard" ? <button className="bm-tile bm-blue" onClick={close}>마당으로 돌아가기</button>
        : <a className="bm-tile bm-blue" href={booking} target="_blank" rel="noreferrer">네이버 예약</a>}
    </div>
  </>;
}

export function Panels(props: PanelProps) {
  const { panel, close } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.setAttribute("closedby", "any");
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog className="bm-dialog" ref={dialog} aria-labelledby="bm-heading" onCancel={close}>
      <div className="bm-paper">
        <div className="bm-dialog-title">
          <h2 id="bm-heading">{panel === "map" ? "펜션 지도" : panel === "help" ? "조작 방법" : spots[panel].title}</h2>
          <HomeLink compact />
          <button aria-label="닫기" className="bm-tile bm-square" onClick={close}><Pixel name="close" /></button>
        </div>
        {panel === "map" ? <MapPanel {...props} /> : panel === "help" ? <Help /> : panel === "desk" ? <Note />
          : <Gallery id={panel} close={close} />}
      </div>
    </dialog>
  );
}
