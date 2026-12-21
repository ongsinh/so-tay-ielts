"use client";
import { Eraser, Eye, Lightbulb, SkipForward } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { save } from "@/lib/client";
import { checkWords, tokens } from "@/lib/text";
import type { Segment } from "@/lib/videos";
import { useApp } from "./ClientRoot";

export type SaveResult = { done: number | null; percent: number | null; xp: number; completed: boolean; score: number; passed: boolean };
export function Dictation({ seg, total, already, auto, showIpa, onDone, onNext, isLast, replay }: {
  seg: Segment; total: number; already: boolean; auto: boolean; showIpa: boolean; onDone: (idx: number, r: SaveResult | null) => void; onNext: () => void; isLast: boolean; replay: () => void;
}) {
  const { toast } = useApp();
  const words = useMemo(() => tokens(seg.en), [seg.en]);
  const [typed, setTyped] = useState<string[]>(() => words.map(() => "")), [state, setState] = useState<(boolean | null)[]>(() => words.map(() => null));
  const [shown, setShown] = useState<Set<number>>(new Set()), [wrong, setWrong] = useState(0), [ok, setOk] = useState(false), [full, setFull] = useState(false), [at, setAt] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { inputs.current[0]?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (!ok || !auto || isLast) return; const t = setTimeout(onNext, 3000); return () => clearTimeout(t); }, [ok, auto, isLast, onNext]);

  const focus = (i: number) => { const el = inputs.current[i]; el?.focus(); el?.select(); };
  const set = (i: number, v: string) => { setTyped((t) => t.map((x, k) => (k === i ? v : x))); setState((s) => s.map((x, k) => (k === i ? null : x))); };
  function change(i: number, v: string) {
    const parts = v.split(/[\s\-–]+/);
    if (parts.length < 2) return set(i, v);
    // gõ dấu cách (hoặc dán cả câu) → chia vào các ô tiếp theo
    const rest = parts.filter(Boolean);
    setTyped((t) => t.map((x, k) => (k >= i && k < i + rest.length ? rest[k - i] : x)));
    setState((s) => s.map((x, k) => (k >= i && k < i + rest.length ? null : x)));
    // chuyển ô ngay trong sự kiện gõ, để gõ nhanh không rơi ký tự nhầm ô
    if (rest.length) focus(Math.min(words.length - 1, i + (parts[parts.length - 1] === "" ? rest.length : rest.length - 1)));
  }
  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (ok) { if (!isLast) onNext(); return; }
    const res = checkWords(seg.en, typed), bad = res.findIndex((x) => !x);
    setState(res);
    if (bad >= 0) { setWrong((w) => w + 1); focus(bad); return; }
    setOk(true);
    try { onDone(seg.idx, await save<SaveResult>("/api/progress/segment", { segmentId: seg.id, mode: "dictation", input: typed, hints: full ? words.length : shown.size, wrong })); }
    catch (x) { toast((x as Error).message, true); }
  }
  const hintWord = () => { setShown((s) => new Set(s).add(at)); if (checkWords(seg.en, typed)[at] === false) set(at, ""); focus(at); };
  return (
    <form className="card work" onSubmit={submit} onKeyDown={(e) => { if (e.ctrlKey && e.code === "Space") { e.preventDefault(); replay(); } }}>
      <div className="row wrap between"><span className="chip chip--tag">Câu {seg.idx + 1} / {total}</span>{seg.proper_nouns.length > 0 && <span className="t-small">Danh từ riêng: {seg.proper_nouns.map((n) => <b key={n} className="chip" style={{ marginLeft: 6 }}>{n}</b>)}</span>}{already && !ok && <span className="chip chip--success">✓ Đã chép</span>}</div>
      <div className="blanks" role="group" aria-label="Gõ từng từ bạn nghe được">
        {words.map((w, i) => (
          <input key={i} ref={(el) => { inputs.current[i] = el; }} className={`blank ${state[i] === true ? "ok" : state[i] === false ? "bad" : ""}`} style={{ width: `calc(${Math.max(2, w.text.length)} * 11.5px * var(--fs) + 24px)` }}
            value={typed[i]} readOnly={ok} aria-label={`Từ ${i + 1} trên ${words.length}`} aria-invalid={state[i] === false} placeholder={shown.has(i) ? w.text : ""} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done"
            onFocus={() => setAt(i)} onChange={(e) => change(i, e.target.value)}
            onKeyDown={(e) => {
              const el = e.currentTarget;
              if (e.key === " " && !e.ctrlKey) { e.preventDefault(); if (typed[i] && i < words.length - 1) focus(i + 1); }
              else if (e.key === "Backspace" && !typed[i] && i > 0) { e.preventDefault(); focus(i - 1); }
              else if (e.key === "ArrowLeft" && !e.ctrlKey && el.selectionStart === 0 && el.selectionEnd === 0 && i > 0) { e.preventDefault(); focus(i - 1); }
              else if (e.key === "ArrowRight" && !e.ctrlKey && el.selectionStart === typed[i].length && i < words.length - 1) { e.preventDefault(); focus(i + 1); }
            }} />
        ))}
      </div>
      <div aria-live="polite">
        {ok ? <p className="msg msg--ok">Chính xác! {auto && !isLast ? "Tự sang câu sau 3 giây." : ""}</p> : state.includes(false) && <p className="msg msg--err">Còn {state.filter((x) => x === false).length} từ chưa đúng. Sửa ô màu đỏ rồi nhấn Enter.</p>}
      </div>
      <div className="stack-s" style={{ gap: 4 }}>
        <p className="work__en">{ok || full ? seg.en : <span className="blur" aria-hidden>{seg.en.replace(/[\p{L}\p{N}]/gu, "x")}</span>}</p>
        {showIpa && (ok || full) && <p className="t-muted">/{seg.ipa}/</p>}
        {seg.vi && <p className="work__vi">{seg.vi}</p>}
      </div>
      <div className="row wrap">
        {ok ? (!isLast && <button type="submit" className="btn btn--primary" autoFocus><SkipForward size={18} />Câu tiếp theo</button>) : <button type="submit" className="btn btn--primary">Kiểm tra (Enter)</button>}
        {!ok && <><button type="button" className="btn btn--outline" onClick={hintWord}><Lightbulb size={18} />Hiện từ này</button><button type="button" className="btn btn--outline" onClick={() => setFull(true)} disabled={full}><Eye size={18} />Hiện cả câu</button>
          <button type="button" className="btn btn--soft" onClick={() => { setTyped(words.map(() => "")); setState(words.map(() => null)); focus(0); }}><Eraser size={18} />Xoá chữ đã gõ</button></>}
      </div>
    </form>
  );
}
