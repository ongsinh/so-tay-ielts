"use client";
import { fmtTime, type Mode } from "@/lib/text";
import type { VideoCard as V } from "@/lib/videos";
import { MODE_ICON } from "@/lib/icons";
import { useApp } from "./ClientRoot";

export function Thumb({ v }: { v: V }) {
  return <div className="thumb"><img src={`https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg`} alt="" loading="lazy" /><span className="chip chip--level thumb__level">{v.cefr}</span><span className="thumb__time">{fmtTime(v.duration)}</span>{v.percent > 0 && <span className="thumb__bar"><i style={{ width: `${v.percent}%` }} /></span>}</div>;
}
export function VideoCard({ v }: { v: V }) {
  const { openVideo } = useApp();
  return (
    <button type="button" className="vcard" onClick={() => openVideo(v)}>
      <Thumb v={v} /><span className="vcard__t">{v.title_en}</span>{v.title_vi && <span className="vcard__vi">{v.title_vi}</span>}
      <span className="vcard__m"><span className="clip">{v.channel}</span><span>{v.percent > 0 ? `Đã học ${v.percent}%` : `${v.segs} câu`}</span></span>
    </button>
  );
}
export function StartButton({ v, mode, label }: { v: V; mode?: Mode; label: string }) {
  const { openVideo } = useApp();
  return <button type="button" className="btn btn--primary btn--pill" onClick={() => openVideo(v, mode)}>{label}</button>;
}
export function ModeCard({ v, id, name, desc, theme }: { v: V | null; id: Mode; name: string; desc: string; theme: string }) {
  const { openVideo, toast } = useApp(), I = MODE_ICON[id];
  return <button type="button" className={`feature card--dots theme-${theme}`} onClick={() => (v ? openVideo(v, id) : toast("Hãy chọn một video bên dưới."))}><span className="option__icon"><I size={20} /></span><span className="t-h3">{name}</span><span className="feature__desc">{desc}</span></button>;
}
