"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { HttpError, save } from "@/lib/client";
import type { LearnWord } from "@/lib/vocab/server";
import { useApp } from "../ClientRoot";
import { Ask } from "./Ask";
import { Finish, Ipa, mmss, say, useStudyTime, WordBody } from "./ui";

type Step = { w: LearnWord; kind: "intro" | "choice" | "type"; again?: boolean };
type Res = { xp: number; completed: boolean };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
/** Học bộ từ: cứ 4 từ một nhóm, xem thẻ → chọn nghĩa → gõ từ. Gõ đúng thì từ vào kho và được hẹn ôn. */
export function Learn({ set, words }: { set: { id: number; slug: string; name: string; total: number; learned: number }; words: LearnWord[] }) {
  const { toast } = useApp(); useStudyTime();
  const first = useMemo(() => { const o: Step[] = []; for (let i = 0; i < words.length; i += 4) { const g = words.slice(i, i + 4); o.push(...g.map((w) => ({ w, kind: "intro" as const })), ...mix(g).map((w) => ({ w, kind: "choice" as const })), ...mix(g).map((w) => ({ w, kind: "type" as const }))); } return o; }, [words]);
  const [queue, setQueue] = useState(first), [n, setN] = useState(0), [done, setDone] = useState<string[]>([]), [xp, setXp] = useState(0), [all, setAll] = useState(false), began = useRef(Date.now()), at = useRef(Date.now()), missed = useRef(new Set<number>()), last = useRef(true);
  const cur = queue[0], seconds = Math.round((Date.now() - began.current) / 1000);
  const step = (f: (q: Step[]) => Step[] = (q) => q) => { setQueue((x) => f(x.slice(1))); setN((x) => x + 1); at.current = Date.now(); };
  async function send(w: LearnWord, b: { answer?: string; known?: boolean }) {
    setDone((d) => (d.includes(w.word) ? d : [...d, w.word]));
    try { const r = await save<Res>("/api/tu-vung/hoc", { set: set.id, word: w.id, seconds: Math.min(600, (Date.now() - at.current) / 1000), ...b }); if (r) { setXp((x) => x + r.xp); if (r.completed) { setAll(true); toast(`Học xong bộ “${set.name}”!`); } } }
    catch (e) { setDone((d) => d.filter((x) => x !== w.word)); toast(e instanceof HttpError ? e.message : "Chưa lưu được kết quả.", true); }
  }
  if (!cur) { const left = set.total - set.learned - done.length; return <div className="quizrun"><Finish title={all ? "Xong cả bộ!" : "Xong một lượt!"} tiles={[[done.length, "từ vào kho"], [xp, "XP"], [mmss(seconds), "thời gian"]]}>
    <Link href={`/tu-vung/bo/${set.slug}`} className="btn btn--soft">Về bộ từ</Link>{left > 0 && <a href={`/tu-vung/hoc/${set.slug}`} className="btn btn--primary">Học tiếp {Math.min(left, words.length)} từ<ArrowRight size={18} /></a>}</Finish><p className="t-note" style={{ textAlign: "center", marginTop: 12 }}>Từ vừa học sẽ được hỏi lại vào ngày mai</p></div>; }
  const pct = Math.round((n / (n + queue.length)) * 100);
  return <div className="quizrun stack">
    <header className="page-header"><div className="row"><Link href={`/tu-vung/bo/${set.slug}`} className="btn btn--icon" aria-label="Dừng học"><ArrowLeft size={20} /></Link><h1 className="t-h3 grow clip">{set.name}</h1><b className="num" style={{ whiteSpace: "nowrap" }}>{done.length}/{words.length} từ</b></div>
      <div className="progress progress--accent" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ lượt học"><div className="progress__bar" style={{ width: `${pct}%` }} /></div></header>
    {cur.kind === "intro" ? <section key={`i${cur.w.id}`} className="card q stack"><div className="row between wrap"><span className="chip chip--tag">Từ mới</span><span className="t-small">{[cur.w.pos, cur.w.cefr].filter(Boolean).join(" · ")}</span></div>
        <div className="stack-s"><h2 className="flash__w" lang="en">{cur.w.word}</h2><Ipa w={cur.w} /><p className="flip__m">{cur.w.meaning}</p></div><WordBody w={cur.w} />
        <div className="row wrap between"><button type="button" className="btn btn--soft" onClick={() => { const w = cur.w; void send(w, { known: true }); step((q) => q.filter((s) => s.w.id !== w.id)); }}>Tôi đã biết từ này</button><div className="row"><button type="button" className="btn btn--outline" onClick={() => say(cur.w.word)}>Nghe</button><button type="button" className="btn btn--primary" autoFocus onClick={() => step()}>Tiếp tục</button></div></div></section>
      : <Ask key={`${cur.kind}${cur.w.id}-${n}`} c={{ ...cur.w, form: cur.kind }} retype
          onDone={(ok, answer) => { last.current = ok; if (!ok) missed.current.add(cur.w.id); if (ok && cur.kind === "type") void send(cur.w, { answer }); }}
          onNext={() => { const s = cur; step((q) => (last.current ? q : [...q, { ...s, again: true }])); }} />}
    {cur.again && <p className="t-note" style={{ textAlign: "center" }}>Từ này bạn vừa sai, thử lại nhé</p>}
  </div>;
}
