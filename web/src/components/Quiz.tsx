"use client";
import { PencilLine, RotateCcw, SkipBack } from "lucide-react";
import { useState } from "react";
import { call } from "@/lib/client";
import { useApp } from "./ClientRoot";

type Result = { correct: number; total: number; percent: number; xp: number; results: { correct: number; chosen: number; explanation: string; seg: number | null }[] };
export function Quiz({ videoId, quiz, onSeg, onDictation }: { videoId: number; quiz: { question: string; options: string[] }[]; onSeg: (i: number) => void; onDictation: () => void }) {
  const { toast } = useApp(), [pick, setPick] = useState<(number | null)[]>(() => quiz.map(() => null)), [res, setRes] = useState<Result | null>(null), [busy, setBusy] = useState(false);
  const n = pick.filter((x) => x !== null).length;
  if (!quiz.length) return <div className="panel empty"><p>Video này chưa có câu hỏi trắc nghiệm.</p></div>;
  async function submit() {
    setBusy(true);
    try { const r = await call<Result>("/api/quiz", { videoId, answers: pick }); setRes(r); if (r.xp) toast(`+${r.xp} XP`); document.getElementById("quiz-top")?.scrollIntoView({ block: "start", behavior: "smooth" }); }
    catch (e) { toast((e as Error).message || "Không nộp được bài. Kiểm tra mạng rồi thử lại.", true); }
    setBusy(false);
  }
  return (
    <section className="panel" aria-label="Trắc nghiệm">
      <div className="row between" id="quiz-top"><h2 className="t-h3">Trắc nghiệm</h2><span className="chip chip--tag num">{n}/{quiz.length} đã chọn</span></div>
      {res && <div className={`msg ${res.percent >= 60 ? "msg--ok" : "msg--err"}`} style={{ marginTop: 12 }} role="status"><b className="t-h3">{res.correct}/{res.total} câu đúng – {res.percent}%</b></div>}
      <ol className="quiz" style={{ marginTop: 14 }}>{quiz.map((x, i) => { const r = res?.results[i]; return (
        <li key={i} className="stack-s"><p className="quiz__q" id={`q${i}`}>{i + 1}. {x.question}</p>
          <div className="stack-s" role="radiogroup" aria-labelledby={`q${i}`} style={{ gap: 7 }}>{x.options.map((o, k) => (
            <button key={k} type="button" role="radio" aria-checked={!res && pick[i] === k} disabled={Boolean(res)} className={`option ${r && k === r.correct ? "option--correct" : r && k === r.chosen ? "option--wrong" : ""}`} onClick={() => setPick((p) => p.map((y, j) => (j === i ? k : y)))}>
              <span className="option__icon">{"ABC"[k]}</span><span style={{ fontWeight: 700 }}>{o}{r && k === r.correct && <span className="sr"> (đáp án đúng)</span>}{r && k === r.chosen && k !== r.correct && <span className="sr"> (bạn đã chọn, sai)</span>}</span></button>))}</div>
          {r && <div className="msg msg--info" style={{ fontWeight: 600 }}>{r.explanation}{r.seg !== null && <div style={{ marginTop: 8 }}><button type="button" className="btn btn--sm btn--outline" onClick={() => onSeg(r.seg!)}><SkipBack size={16} />Xem đoạn</button></div>}</div>}
        </li>); })}</ol>
      <div className="row wrap" style={{ marginTop: 16 }}>{res ? <><button type="button" className="btn btn--primary" onClick={onDictation}><PencilLine size={18} />Chép chính tả bài này</button><button type="button" className="btn btn--outline" onClick={() => { setRes(null); setPick(quiz.map(() => null)); }}><RotateCcw size={18} />Làm lại</button></>
        : <button type="button" className="btn btn--primary" disabled={n < quiz.length || busy} onClick={submit}>{busy ? "Đang chấm…" : `Nộp bài (${n}/${quiz.length})`}</button>}</div>
    </section>
  );
}
