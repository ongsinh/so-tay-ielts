"use client";
import { Moon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { pending, setAccent, startQueue } from "@/lib/client";
import { MODE_ICON } from "@/lib/icons";
import { BANDS, fmtTime, MODES, type Mode } from "@/lib/text";
import type { VideoCard } from "@/lib/videos";

type Act = { label: string; run: () => void };
type Ctx = { toast: (t: string, err?: boolean, act?: Act) => void; openVideo: (v: VideoCard, mode?: Mode) => void };
const C = createContext<Ctx>({ toast: () => {}, openVideo: () => {} });
export const useApp = () => useContext(C);

export function Dialog({ open, onClose, title, wide, children }: { open: boolean; onClose: () => void; title: string; wide?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (open && !d?.open) d?.showModal(); if (!open && d?.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} className={`dialog ${wide ? "wide" : ""}`} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && <><div className="dialog__head"><h2 className="t-title">{title}</h2><button type="button" className="btn btn--icon" aria-label="Đóng" onClick={onClose}><X size={20} /></button></div>{children}</>}
    </dialog>
  );
}
export function ThemeButton() {
  return <button type="button" className="rail__item theme-ivory hide-m" onClick={() => {
    const d = document.documentElement, dark = d.dataset.theme !== "dark";
    if (dark) d.dataset.theme = "dark"; else delete d.dataset.theme;
    localStorage.theme = dark ? "dark" : "light";
  }}><span className="rail__icon"><Moon size={18} /></span>Sáng / tối</button>;
}
export function ClientRoot({ uid, voice = "uk", children }: { uid: string; voice?: "uk" | "us"; children: React.ReactNode }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<{ id: number; t: string; err?: boolean; act?: Act }[]>([]), [v, setV] = useState<VideoCard | null>(null), [mode, setMode] = useState<Mode>("dictation"), [wait, setWait] = useState(0);
  const toast = useCallback((t: string, err?: boolean, act?: Act) => { const id = Math.random(); setToasts((x) => [...x.slice(-2), { id, t, err, act }]); setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), act ? 9000 : err ? 6000 : 3200); }, []);
  const openVideo = useCallback((x: VideoCard, m: Mode = "dictation") => { setMode(m); setV(x); }, []);
  useEffect(() => setAccent(voice), [voice]);
  useEffect(() => { const up = () => setWait(pending()); window.addEventListener("sti-queue", up); const stop = startQueue(uid); up(); return () => { stop(); window.removeEventListener("sti-queue", up); }; }, [uid]);
  return (
    <C.Provider value={{ toast, openVideo }}>
      {children}
      <Dialog open={Boolean(v)} onClose={() => setV(null)} title="Chọn cách học">
        {v && <div className="stack-s theme-pink">
          <div className="mini" style={{ padding: 0 }}><div className="thumb"><img src={`https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg`} alt="" /></div>
            <div className="stack-s" style={{ gap: 4 }}><b className="vcard__t">{v.title_en}</b><span className="t-small">{v.channel} · {fmtTime(v.duration)} · {v.segs} câu</span><span><span className="chip chip--level">{v.cefr} · Band {BANDS[v.cefr]}</span></span></div></div>
          <div className="options" role="radiogroup" aria-label="Cách học">{MODES.map((m) => { const I = MODE_ICON[m.id]; return (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className="option" onClick={() => setMode(m.id)}><span className="option__icon"><I size={20} /></span><span><span className="option__title">{m.name}</span><br /><span className="option__desc">{m.desc}</span></span></button>); })}</div>
          <div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={() => setV(null)}>Huỷ</button><button type="button" className="btn btn--primary" onClick={() => { router.push(`/video/${v.slug}?mode=${mode}`); setV(null); }}>Bắt đầu học</button></div>
        </div>}
      </Dialog>
      <div className="toasts" role="status">{wait > 0 && <div className="toast">Mất kết nối: {wait} kết quả đang chờ gửi</div>}{toasts.map((t) => <div key={t.id} className={`toast ${t.err ? "toast--err" : "toast--ok"}`}>{t.t}{t.act && <button type="button" className="toast__act" onClick={() => { t.act!.run(); setToasts((x) => x.filter((y) => y.id !== t.id)); }}>{t.act.label}</button>}</div>)}</div>
    </C.Provider>
  );
}
