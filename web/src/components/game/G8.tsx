"use client";
import { Check, Lightbulb, Volume2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Res } from "@/lib/game/engine";
import type { Final } from "@/lib/game/server";
import type { GameProps } from "./Play";
import { play } from "./sound";

/** Game 8: Loại chữ cái thừa. */
export function G8({ v, send, done, label }: GameProps) {
  const [cur, setCur] = useState<{ word: string; hint: string; i: number } | null>(v.word ? { word: v.word, hint: v.hint ?? "", i: v.idx } : null);
  const [sel, setSel] = useState<number | null>(null), [res, setRes] = useState<Res | null>(null), [busy, setBusy] = useState(false), [tip, setTip] = useState(!v.hintBtn), [joined, setJoined] = useState(false);
  const [focus, setFocus] = useState(0);
  const latest = useRef(v), fin = useRef<Final | null>(null), auto = useRef<ReturnType<typeof setTimeout>>(undefined), tiles = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { latest.current = v; }, [v]);
  useEffect(() => () => clearTimeout(auto.current), []);
  useEffect(() => { if (cur) label?.(`Câu ${cur.i + 1}/${v.total}`); }, [cur, v.total, label]);

  const next = useCallback(() => {
    clearTimeout(auto.current);
    if (fin.current) return done(fin.current);
    const n = latest.current; setRes(null); setSel(null); setJoined(false); setFocus(0); setTip(!n.hintBtn);
    setCur(n.word ? { word: n.word, hint: n.hint ?? "", i: n.idx } : null);
  }, [done]);

  // G8-02 đến G8-04: tách chữ, đổi chữ (chữ cũ về chỗ), bấm lại để bỏ chọn
  const pick = useCallback((k: number) => {
    if (res || busy) return;
    setFocus(k);
    if (sel === k) { setSel(null); play("g8-return", 0.6); return; }
    if (sel !== null) play("g8-return", 0.5);
    setSel(k); play("g8-select", 0.7);
  }, [res, busy, sel]);

  const submit = useCallback(async () => {
    if (!cur || sel === null || res || busy) return; // G8-05
    setBusy(true);
    const s = await send({ type: "drop", i: cur.i, at: sel });
    setBusy(false);
    if (!s) return;
    if (s.final) fin.current = s.final;
    if (s.res.ok === undefined) return; // hết giờ: câu chưa Submit không tính (AC-31)
    setRes(s.res);
    if (s.res.ok) {
      play("g8-remove"); play("correct", 0.5);
      setTimeout(() => { setJoined(true); play("g8-join", 0.6); }, 350);
      setTimeout(() => play(s.res.audio), 800);
      auto.current = setTimeout(next, 2400);
    } else { play("wrong", 0.7); setTimeout(() => play("voice:g8-wrong", 0.9), 300); }
  }, [cur, sel, res, busy, send, next]);

  // G8-10: ← → để di chuyển, phím cách để chọn, Enter để Submit
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || !cur || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      const n = cur.word.length;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); if (res) return; const f = (focus + (e.key === "ArrowRight" ? 1 : n - 1)) % n; setFocus(f); tiles.current[f]?.focus(); }
      else if (e.key === " " && !res) { e.preventDefault(); pick(focus); }
      else if (e.key === "Enter") { e.preventDefault(); if (res) next(); else submit(); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [cur, focus, res, pick, submit, next]);

  if (!cur) return null;
  const letters = [...cur.word], mood = res ? (res.ok ? "happy" : "sad") : "idle";
  return <div className="g8">
    <img className="g8__balloon" src="/game/img/objects/hot-air-balloon.svg" alt="" aria-hidden />
    <h2 className="g8__title">Chữ cái nào thừa?</h2>
    <div className={`g8__word ${letters.length > 10 ? "is-long" : ""}`} role="group" aria-label={`Từ ${cur.word}`} lang="en">{letters.map((ch, k) => {
      // Đúng: bỏ chữ người chơi đã chọn (G8-07, "lettter" bỏ chữ t nào cũng đúng). Sai: chữ thừa xanh, chữ đã chọn đỏ.
      const out = sel === k && !res, cls = res ? (res.ok ? (k === sel ? "is-gone" : "") : k === res.at ? "is-ok" : k === sel ? "is-bad" : "") : out ? "is-out" : "";
      if (res?.ok && k === sel && joined) return null;
      return <span key={k} className={`g8__col ${cls === "is-gone" ? "is-gone" : ""}`}>
        {out && <span className="g8__gap" aria-hidden />}
        <button ref={(e) => { tiles.current[k] = e; }} className={`g8__tile ${cls}`} tabIndex={k === focus ? 0 : -1} disabled={!!res || busy} aria-pressed={sel === k}
          aria-label={`Chữ ${ch}, vị trí ${k + 1}${sel === k ? ", đang tách ra" : ""}`} onClick={() => pick(k)}>{ch}</button>
      </span>;
    })}</div>
    {res ? <div className={`g8__fb ${res.ok ? "is-ok" : ""}`} role="status">
      {res.ok ? <p className="g8__fbt"><Check size={20} /> Chính xác! Bỏ chữ “{res.extra}”.</p> : <p className="g8__fbt"><X size={20} /> Chữ thừa là “{res.extra}”, không phải “{sel !== null ? letters[sel] : ""}”</p>}
      <p>Từ đúng: <b lang="en">{res.answer}</b>, {res.vi} <button className="btn btn--icon btn--sm" aria-label={`Nghe từ ${res.answer}`} onClick={() => play(res.audio)}><Volume2 size={18} /></button></p>
    </div> : <div className="g8__hint">{tip ? <p className="gm-bubble">Gợi ý: {cur.hint}</p> : <button className="btn btn--soft" onClick={() => setTip(true)}><Lightbulb size={18} />Gợi ý</button>}</div>}
    <div className="g8__acts">{res ? <button className="g8__submit" onClick={next} autoFocus>{fin.current ? "Xem kết quả" : "Câu tiếp"}</button>
      : <button className="g8__submit" disabled={sel === null || busy} onClick={submit}>Submit</button>}</div>
    <img className="g8__duck" src={`/game/img/characters/duckling-${mood}.svg`} alt="" />
  </div>;
}
