"use client";
import { Check, Volume2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Res } from "@/lib/game/engine";
import type { Final } from "@/lib/game/server";
import type { GameProps } from "./Play";
import { play } from "./sound";

const TILT = [-3, 2.2, -1.4, 2.8, -2.4, 1.6];

/** Game 5: Thứ tự nào đúng? Xếp mảnh giấy thành câu. */
export function G5({ v, send, done, label }: GameProps) {
  const [cur, setCur] = useState<{ pieces: string[]; i: number } | null>(v.pieces ? { pieces: v.pieces, i: v.idx } : null);
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(v.pieces?.length ?? 0).fill(null));
  const [res, setRes] = useState<Res | null>(null), [busy, setBusy] = useState(false), [last, setLast] = useState<number | null>(null);
  const latest = useRef(v), fin = useRef<Final | null>(null), auto = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { latest.current = v; }, [v]);
  useEffect(() => () => clearTimeout(auto.current), []);
  useEffect(() => { if (cur) { label?.(`Câu ${cur.i + 1}/${v.total}`); play("g5-chalk", 0.5); } }, [cur, v.total, label]);

  const next = useCallback(() => {
    clearTimeout(auto.current);
    if (fin.current) return done(fin.current);
    const n = latest.current; setRes(null); setLast(null);
    setCur(n.pieces ? { pieces: n.pieces, i: n.idx } : null); setSlots(Array(n.pieces?.length ?? 0).fill(null));
  }, [done]);

  // G5-02: mảnh bay vào ô trống đầu tiên
  const place = useCallback((k: number) => {
    if (res || busy || slots.includes(k)) return;
    const j = slots.indexOf(null); if (j < 0) return;
    play("g5-pick", 0.6); setTimeout(() => play("g5-place", 0.6), 160);
    setSlots((s) => s.map((x, i) => (i === j ? k : x))); setLast(j);
  }, [res, busy, slots]);
  // G5-03: trả mảnh về chỗ cũ, các mảnh khác giữ nguyên ô
  const back = useCallback((j: number) => {
    if (res || busy || slots[j] === null) return;
    play("g5-return", 0.6); setSlots((s) => s.map((x, i) => (i === j ? null : x))); setLast(null);
  }, [res, busy, slots]);
  const full = slots.length > 0 && slots.every((x) => x !== null);

  const submit = useCallback(async () => {
    if (!cur || !full || res || busy) return; // G5-04
    setBusy(true);
    const s = await send({ type: "order", i: cur.i, order: slots as number[] });
    setBusy(false);
    if (!s) return;
    if (s.final) fin.current = s.final;
    if (s.res.ok === undefined) return; // hết giờ: Play tự chuyển sang kết quả
    setRes(s.res);
    if (s.res.ok) { play("g5-correct"); play("correct", 0.6); setTimeout(() => play(s.res.audio), 500); auto.current = setTimeout(next, 3200); }
    else { play("wrong", 0.7); setTimeout(() => play("voice:g5-wrong", 0.9), 300); }
  }, [cur, full, res, busy, send, slots, next]);

  // G5-11: phím số chọn mảnh, Backspace trả mảnh cuối, Enter để Submit
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      const d = "123456".indexOf(e.key);
      if (d >= 0 && cur && d < cur.pieces.length) { e.preventDefault(); place(d); }
      else if (e.key === "Backspace") { e.preventDefault(); const filled = slots.map((x, i) => (x === null ? -1 : i)).filter((i) => i >= 0); if (filled.length) back(last !== null && slots[last] !== null ? last : filled[filled.length - 1]); }
      else if (e.key === "Enter" && !(e.target as HTMLElement)?.closest?.("button")) { e.preventDefault(); if (res) next(); else submit(); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [cur, slots, last, res, place, back, submit, next]);

  if (!cur) return null;
  const mood = res ? (res.ok ? "happy" : "sad") : "idle", n = cur.pieces.length;
  const say = res ? (res.ok ? "Giỏi quá! Nghe lại cả câu nhé." : "Chưa đúng rồi, xem câu đúng nhé.") : full ? "Đủ mảnh rồi, bấm Submit nhé!" : slots.some((x) => x !== null) ? "Bấm mảnh trên bảng để trả về chỗ cũ nhé!" : "Bấm các mảnh theo thứ tự để xếp thành câu!";
  return <div className="g5">
    <div className="g5__board">
      <h2 className="g5__title">Sắp xếp các mảnh thành câu đúng</h2>
      <div className="g5__slots" style={{ "--n": n } as React.CSSProperties} role="group" aria-label="Các ô trên bảng">{slots.map((k, j) => k === null
        ? <span key={j} className="g5__slot" aria-label={`Ô ${j + 1} trống`}><span className="g5__no" aria-hidden>{j + 1}</span></span>
        : <button key={`${j}-${k}`} className={`g5__note is-in ${res ? (res.ok ? "is-ok" : "is-bad") : ""}`} lang="en" disabled={!!res || busy} onClick={() => back(j)} aria-label={`Ô ${j + 1}: ${cur.pieces[k]}. Bấm để trả về`}>
          <span>{cur.pieces[k]}</span>{res && (res.ok ? <Check className="g5__mark" size={22} /> : <X className="g5__mark" size={22} />)}
        </button>)}</div>
      {!res && <button className="g5__submit" disabled={!full || busy} onClick={submit}>Submit</button>}
      {res && <div className={`g5__fb ${res.ok ? "is-ok" : ""}`} role="status">
        <p className="g5__fbt">{res.ok ? <><Check size={20} /> Chính xác!</> : <><X size={20} /> Chưa đúng</>}</p>
        <p>{res.ok ? "" : "Câu đúng: "}<b lang="en">{res.answer}</b></p>
        <div className="row wrap between"><button className="btn btn--link g5__listen" onClick={() => play(res.audio)}><Volume2 size={18} />Nghe câu đúng</button>
          <button className="btn btn--primary" onClick={next} autoFocus>{fin.current ? "Xem kết quả" : "Câu tiếp"}</button></div>
      </div>}
      {!res && <div className="g5__pool" role="group" aria-label="Các mảnh giấy">{cur.pieces.map((t, k) => slots.includes(k)
        ? <span key={k} className="g5__ghost" aria-hidden />
        : <button key={k} className="g5__note" lang="en" style={{ "--tilt": `${TILT[k % TILT.length]}deg` } as React.CSSProperties} disabled={busy} onClick={() => place(k)} aria-label={`Mảnh ${k + 1}: ${t}`}>
          <span className="g5__key" aria-hidden>{k + 1}</span><span>{t}</span>
        </button>)}</div>}
    </div>
    <aside className="g5__side">
      <p className="gm-bubble" aria-live="polite">{say}</p>
      <img className="g5__girl" src={`/game/img/characters/student-${mood}.svg`} alt="" />
    </aside>
  </div>;
}
