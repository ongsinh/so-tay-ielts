"use client";
import { Check, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { QView, Res } from "@/lib/game/engine";
import type { Final } from "@/lib/game/server";
import type { GameProps } from "./Play";
import { play } from "./sound";

const L = ["A", "B", "C", "D"], SLOT = [0, 2, 1, 3]; // A, C bên trái; B, D bên phải (mục 6.2)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Stage = "idle" | "kick" | "fly" | "result";

/** Game 1: Thủ môn bắt bóng. */
export function G1({ v, send, done, label }: GameProps) {
  const [cur, setCur] = useState<{ q: QView; i: number } | null>(v.q ? { q: v.q, i: v.idx } : null);
  const [pick, setPick] = useState<number | null>(null), [res, setRes] = useState<Res | null>(null), [stage, setStage] = useState<Stage>("idle"), [dir, setDir] = useState<"l" | "r">("l");
  const latest = useRef(v), fin = useRef<Final | null>(null), auto = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { latest.current = v; }, [v]);
  useEffect(() => () => clearTimeout(auto.current), []);
  useEffect(() => { if (cur) label?.(`Câu ${cur.i + 1}/${v.total}`); }, [cur, v.total, label]);

  const next = useCallback(() => {
    clearTimeout(auto.current);
    if (fin.current) return done(fin.current);
    const n = latest.current; setPick(null); setRes(null); setStage("idle");
    setCur(n.q ? { q: n.q, i: n.idx } : null);
  }, [done]);

  const choose = useCallback(async (c: number) => {
    if (!cur || pick !== null) return;
    const side = Math.random() < 0.5 ? "l" : "r"; // hướng bóng ngẫu nhiên, không gắn với vị trí đáp án
    setPick(c); setDir(side); setStage("kick"); play("g1-kick");
    const t0 = Date.now(), s = await send({ type: "answer", i: cur.i, choice: c });
    if (!s) { setPick(null); setStage("idle"); return; }
    if (s.final) fin.current = s.final;
    if (s.res.ok === undefined) return; // hết giờ: Play tự chuyển sang kết quả
    await wait(Math.max(0, 200 - (Date.now() - t0)));
    setRes(s.res); setStage("fly"); play("g1-ball-fly", 0.7);
    await wait(500);
    setStage("result");
    if (s.res.ok) { play("g1-goal"); play("correct", 0.6); auto.current = setTimeout(next, 1600); }
    else { play("g1-saved"); play("wrong", 0.6); }
    setTimeout(() => play(s.res.audio), 700); // đọc từ sau khi đã trả lời (mục 12.3)
  }, [cur, pick, send, next]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      const i = "abcd".indexOf(e.key.toLowerCase()), j = "1234".indexOf(e.key);
      if (pick === null && (i >= 0 || j >= 0)) { e.preventDefault(); choose(i >= 0 ? i : j); }
      else if (stage === "result" && res && !res.ok && e.key === "Enter") { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [pick, stage, res, choose, next]);

  if (!cur || cur.q.k !== "mcq") return null;
  const q = cur.q, ok = res?.ok, keeper = stage === "fly" ? (ok ? (dir === "l" ? "dive-right" : "dive-left") : dir === "l" ? "dive-left" : "dive-right") : stage === "result" ? (ok ? "conceded" : "save") : "ready";
  const [a, b] = q.prompt.split(/_{3,}/);
  return <div className="g1">
    <p className="g1__q" aria-live="polite">{b === undefined ? q.prompt : <>{a}<span className="g1__gap">{pick !== null && res ? q.options[res.ans!] : "____"}</span>{b}</>}</p>
    <div className="g1__field">
      <img className="g1__goal" src="/game/img/objects/goal.svg" alt="" />
      <img className={`g1__keeper g1__keeper--${keeper} ${stage === "result" && !ok ? `g1__keeper--at-${dir}` : ""}`} src={`/game/img/characters/keeper-${keeper}.svg`} alt={stage === "result" ? (ok ? "Thủ môn để lọt lưới" : "Thủ môn bắt được bóng") : "Thủ môn"} />
      <img className={`g1__ball g1__ball--${stage} g1__ball--${dir} ${stage === "result" && !ok ? "g1__ball--held" : ""}`} src="/game/img/objects/football.webp" alt="" />
      {stage === "result" && ok && <span className="g1__plus" aria-hidden>+10</span>}
    </div>
    <div className="g1__answers">{SLOT.map((i) => {
      const chosen = pick === i, right = res && res.ans === i, cls = res ? (right ? (chosen ? "is-ok" : "is-answer") : chosen ? "is-bad" : "") : chosen ? "is-chosen" : "";
      return <button key={i} className={`g1__opt g1__opt--${i % 2 ? "r" : "l"} ${cls}`} style={{ gridArea: L[i].toLowerCase() }} disabled={pick !== null} onClick={() => choose(i)} aria-label={`${L[i]}: ${q.options[i]}`}>
        <span className="g1__letter">{res && right && chosen ? <Check size={18} /> : res && chosen ? <X size={18} /> : res && right ? <Check size={18} /> : L[i]}</span>{q.options[i]}
      </button>;
    })}</div>
    {stage === "result" && res && !res.ok && <div className="gm-feedback" role="status"><p><b>Đáp án: {res.answer}.</b> {res.explain}</p><button className="btn btn--primary" onClick={next} autoFocus>{fin.current ? "Xem kết quả" : "Câu tiếp"}</button></div>}
    {stage === "result" && res?.ok && <div className="gm-feedback gm-feedback--ok" role="status"><p><b>Chính xác!</b> {res.explain}</p></div>}
  </div>;
}
