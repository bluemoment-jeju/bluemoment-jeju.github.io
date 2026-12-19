import { Pixel } from "./Pixel";

// This link is shared by the full-screen tour and its native modal dialogs.
export function HomeLink({ compact = false }: { compact?: boolean }) {
  const homepage = "/";
  return (
    <a href={homepage} className="bm-tile bm-home" aria-label="홈페이지로" title="블루모먼트 홈페이지로">
      <Pixel name="house" />
      <span>{!compact && <small>블루모먼트</small>}홈페이지로</span>
    </a>
  );
}
