"use client";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Final } from "@/lib/game/server";
import type { GameProps } from "./Play";
import { play } from "./sound";

type Sign = { t: number; text: string };
const HELLO = "Click tấm biển cùng nghĩa với biển mình đang cầm!";

/** Game 6: Chú khỉ thông minh. Biển chạy trên băng chuyền từ phải sang trái và quay vòng (G6-09). */
export function G6({ v, send, done }: GameProps) {
  const [signs, setSigns] = useState<Sign[]>(v.belt), [flash, setFlash] = useState<{ t: number; ok: boolean } | null>(null);
  const [hold, setHold] = useState(v.hold), [mood, setMood] = useState<"sign" | "happy" | "sad">("sign"), [say, setSay] = useState<{ text: ReactNode; bad?: boolean }>({ text: HELLO });
  const [still, setStill] = useState(false), [narrow, setNarrow] = useState(false), [page, setPage] = useState(0);
  const lane = useRef<HTMLDivElement>(null), els = useRef(new Map<number, HTMLButtonElement>()), xs = useRef(new Map<number, number>());
  const live = useRef(signs), frozen = useRef(new Set<number>()), hover = useRef(false), halt = useRef(false), lock = useRef(0), fin = useRef<Final | null>(null);
  useEffect(() => { live.current = signs; }, [signs]);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)"), w = window.matchMedia("(max-width: 700px)");
    const f = () => { setStill(m.matches); setNarrow(w.matches); }; f();
    m.addEventListener("change", f); w.addEventListener("change", f);
    play("g6-belt", 0.6);
    return () => { m.removeEventListener("change", f); w.removeEventListener("change", f); };
  }, []);

  // Băng chuyền: vị trí từng biển giữ trong ref, cập nhật mỗi khung hình (NFR-11), không render lại React
  useEffect(() => {
    if (still) return;
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const el = lane.current; if (!el) return;
      const W = el.clientWidth, V = W < 700 ? 2 : 4, moving = live.current.map((s) => s.t).filter((t) => !frozen.current.has(t));
      if (!moving.length) return;
      const sw = els.current.get(moving[0])?.offsetWidth ?? W / V, n = moving.length;
      const gap = Math.max(W / V, (W + sw) / n); // khoảng cách đều; còn ít biển thì giãn ra để băng chuyền không trống
      const vel = halt.current ? 0 : ((W + sw) / v.speed) * (hover.current && v.slow ? 0.5 : 1);
      moving.forEach((t, k) => { if (!xs.current.has(t)) xs.current.set(t, gap * 0.12 + k * gap); });
      for (const t of moving) xs.current.set(t, xs.current.get(t)! - vel * dt);
      const sorted = [...moving].sort((a, b) => xs.current.get(a)! - xs.current.get(b)!);
      for (let k = 1; k < sorted.length; k++) { // dồn biển lại khi có biển vừa được treo
        const prev = xs.current.get(sorted[k - 1])!, cur = xs.current.get(sorted[k])!;
        if (cur - prev > gap + 1) xs.current.set(sorted[k], Math.max(prev + gap, cur - Math.max(vel, W / v.speed) * 1.6 * dt));
      }
      for (const t of sorted) if (xs.current.get(t)! < -sw) { // ra khỏi mép trái thì vào lại từ mép phải (AC-26)
        const right = Math.max(...moving.map((u) => xs.current.get(u)!));
        xs.current.set(t, Math.max(W, right + gap));
      }
      for (const t of moving) { const e = els.current.get(t); if (e) e.style.transform = `translateX(${xs.current.get(t)!.toFixed(1)}px)`; }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [still, v.speed, v.slow]);

  async function hang(t: number) {
    if (Date.now() < lock.current || fin.current || flash) return;
    lock.current = Date.now() + 600; // G6-13: khoá 0,6 giây sau mỗi lần click
    play("g6-hang", 0.7);
    const s = await send({ type: "hang", t });
    if (!s) return;
    if (s.final) fin.current = s.final;
    if (s.res.ok === undefined || s.res.dup) return;
    const r = s.res;
    if (r.ok) {
      frozen.current.add(t); setFlash({ t, ok: true }); setMood("happy"); setSay({ text: <><Check size={18} /> <b lang="en">{r.en}</b>: {r.vi}</> });
      play("g6-match"); setTimeout(() => play(r.audio), 300);
      setTimeout(() => {
        setSigns((l) => l.filter((x) => x.t !== t)); frozen.current.delete(t); xs.current.delete(t); els.current.delete(t); setFlash(null);
        if (fin.current) return done(fin.current);
        setHold(s.view.hold); setMood("sign"); setSay({ text: HELLO }); play("g6-new", 0.6);
      }, 950);
    } else {
      const n = s.view.streak;
      setFlash({ t, ok: false }); setMood("sad"); play("g6-mismatch");
      setSay({ bad: true, text: <><b><X size={18} /> <span lang="en">{r.en}</span>: {r.vi}</b><br />{n >= 3 ? "Sai 3 lần liên tiếp rồi!" : n === 2 ? "Sai 2 lần liên tiếp. Sai thêm 1 lần là kết thúc!" : "Chưa đúng, chọn lại nhé!"}</> });
      if (n === 2) { play("g6-warning"); setTimeout(() => play("voice:g6-last-chance", 0.9), 450); } // G6-08
      if (n >= 3) halt.current = true;
      setTimeout(() => { setFlash(null); if (fin.current) return done(fin.current); setMood("sign"); }, n >= 3 ? 900 : 600); // G6-13: chọn lại được sau 0,6 giây
    }
  }

  const per = narrow ? 2 : 4, pages = Math.max(1, Math.ceil(signs.length / per)), pg = Math.min(page, pages - 1);
  const shown = still ? signs.slice(pg * per, pg * per + per) : signs;
  const btn = (s: Sign) => {
    const f = flash?.t === s.t ? (flash.ok ? "is-ok" : "is-bad") : "";
    return <button key={s.t} ref={(e) => { if (e) els.current.set(s.t, e); else els.current.delete(s.t); }} className={`g6__sign ${f}`} lang="en" onClick={() => hang(s.t)}
      onPointerEnter={() => { hover.current = true; }} onPointerLeave={() => { hover.current = false; }} aria-label={`Biển ${s.text}`}>
      <span className="g6__plate"><span>{s.text}</span>{f === "is-ok" ? <Check size={22} /> : f === "is-bad" ? <X size={22} /> : null}</span>
    </button>;
  };
  return <div className="g6">
    <div className="g6__belt" aria-hidden />
    <div className={`g6__lane ${still ? "is-still" : ""}`} ref={lane} role="group" aria-label="Các tấm biển trên băng chuyền">
      {still && <button className="gm-btn g6__nav" aria-label="Biển trước" disabled={pg === 0} onClick={() => setPage(pg - 1)}><ChevronLeft size={22} /></button>}
      {shown.map(btn)}
      {still && <button className="gm-btn g6__nav" aria-label="Biển sau" disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)}><ChevronRight size={22} /></button>}
    </div>
    <p className="g6__dir">{still ? "Bấm ◀ ▶ để xem các biển khác" : "← Băng chuyền chạy từ phải sang trái"}</p>
    <div className="g6__sign-board" aria-live="polite"><span>Đã treo: <b className="num">{v.correct}/{v.total}</b></span><span className={v.streak ? "is-on" : ""}>Sai liên tiếp: <b className="num">{v.streak}/3</b></span></div>
    <div className="g6__monkey">
      {mood === "sign" && hold ? <div className="g6__holder">
        <img src="/game/img/characters/monkey-sign.svg" alt="" />
        <span className="g6__held" aria-live="polite"><span className="sr">Biển khỉ cầm: </span>{hold.img && <img src={hold.img} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} />}<b>{hold.vi}</b></span>
      </div> : <img className="g6__mood" src={`/game/img/characters/monkey-${mood === "sign" ? "idle" : mood}.svg`} alt="" />}
    </div>
    <p className={`gm-bubble g6__say ${say.bad ? "is-bad" : ""}`} aria-live="polite">{say.text}</p>
  </div>;
}
