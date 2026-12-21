"use client";
import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { accepts, gapOf, type Form } from "@/lib/vocab/core";
import { Example, Ipa, Say, say, WordBody, type Face } from "./ui";

export type AskCard = Face & { form: Form; options: string[] };
/** Một câu hỏi: chọn nghĩa, gõ từ, nghe chép hoặc điền câu. Trả lời xong hiện đáp án rồi mới sang từ kế. */
export function Ask({ c, onDone, onNext, retype }: { c: AskCard; onDone: (ok: boolean, answer: string) => void; onNext: () => void; retype?: boolean }) {
  const [v, setV] = useState(""), [ans, setAns] = useState<{ ok: boolean; v: string } | null>(null), [hint, setHint] = useState(0), [fix, setFix] = useState(""), next = useRef<HTMLButtonElement>(null);
  const sentence = c.example ?? c.context ?? "", gap = c.form === "gap" ? gapOf(c.word, sentence) : null, typing = c.form !== "choice", fixed = !retype || !typing || !ans || ans.ok || accepts(c.word, fix, gap?.hit);
  useEffect(() => { if (c.form === "listen" || c.form === "choice") say(c.word); }, [c]);
  useEffect(() => { if (ans && fixed) next.current?.focus(); }, [ans, fixed]);
  function check(answer: string) {
    if (ans || !answer.trim()) return;
    const ok = typing ? accepts(c.word, answer, gap?.hit) : answer === c.meaning, good = ok && hint < 2;
    setAns({ ok: good, v: answer }); if (typing) say(c.word); onDone(good, good ? answer : ok ? "" : answer);
  }
  useEffect(() => {
    if (typing || ans) return;
    const k = (e: KeyboardEvent) => { const o = c.options[Number(e.key) - 1]; if (o) check(o); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  return <section className="card q stack">
    <div className="row between wrap"><span className="chip chip--tag">{{ choice: "Chọn nghĩa đúng", type: "Gõ từ tiếng Anh", listen: "Nghe rồi gõ lại", gap: "Điền từ vào câu", flash: "" }[c.form]}</span>{c.pos && <span className="t-small">{c.pos}</span>}</div>
    {c.form === "choice" && <div className="row wrap"><h2 className="flash__w" lang="en">{c.word}</h2><Say word={c.word} /></div>}
    {c.form === "type" && <h2 className="t-h1">{c.meaning}</h2>}
    {c.form === "listen" && <Say word={c.word} big />}
    {gap && <div className="stack-s"><p className="q__stem" lang="en">{gap.before}<span className={`slot ${ans ? "slot--on" : ""}`}>{ans ? gap.hit : " "}</span>{gap.after}</p>{c.example_vi && <p className="t-small">{c.example_vi}</p>}<p><b>{c.meaning}</b></p></div>}
    {c.form === "choice" ? <div className="options">{c.options.map((o, i) => <button key={o} type="button" className={`option option--q ${ans ? (o === c.meaning ? "option--correct" : o === ans.v ? "option--wrong" : "") : ""}`} disabled={Boolean(ans)} onClick={() => check(o)}><span className="option__icon">{i + 1}</span><span>{o}</span></button>)}</div>
      : !ans && <form className="stack-s" onSubmit={(e) => { e.preventDefault(); check(v); }}><div className="row wrap"><input className="input ask__in" autoFocus value={v} onChange={(e) => setV(e.target.value)} aria-label="Từ tiếng Anh" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} lang="en" maxLength={80} /><button className="btn btn--primary" disabled={!v.trim()}>Kiểm tra</button></div>
        <div className="row wrap"><button type="button" className="btn btn--soft btn--sm" disabled={hint > 1} onClick={() => setHint(hint + 1)}>{hint ? "Hiện đáp án" : "Gợi ý"}</button><button type="button" className="btn btn--soft btn--sm" onClick={() => { setAns({ ok: false, v: "" }); say(c.word); onDone(false, ""); }}>Không nhớ</button>{hint > 0 && <span className="hint" lang="en">{hint > 1 ? c.word : c.word.replace(/[A-Za-z]+/g, (w) => w[0] + " _".repeat(w.length - 1))}</span>}</div></form>}
    {ans && <div className="stack" aria-live="polite">
      <p className={`msg ${ans.ok ? "msg--ok" : "msg--err"} row`}>{ans.ok ? <Check size={20} /> : <X size={20} />}<span>{ans.ok ? "Đúng rồi" : typing && ans.v && accepts(c.word, ans.v, gap?.hit) ? "Bạn đã xem đáp án, từ này sẽ hỏi lại" : typing && ans.v ? <>Bạn gõ “{ans.v}”. Đáp án là <b lang="en">{gap?.hit ?? c.word}</b></> : <>Đáp án là <b>{typing ? gap?.hit ?? c.word : c.meaning}</b></>}</span></p>
      <div className="row wrap"><h3 className="t-h2" lang="en">{c.word}</h3><Ipa w={c} /></div><p><b>{c.meaning}</b></p><WordBody w={c} />
      {!fixed && <label className="lab">Gõ lại cho đúng để nhớ lâu hơn<input className="input ask__in" autoFocus value={fix} onChange={(e) => setFix(e.target.value)} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} lang="en" /></label>}
      <button ref={next} type="button" className="btn btn--primary" style={{ justifySelf: "end" }} disabled={!fixed} onClick={onNext}>Tiếp tục</button></div>}
  </section>;
}
/** Thẻ lật: nhớ nghĩa, lật ra, tự đánh giá Chưa thuộc / Đã thuộc. */
export function Flip({ c, busy, onRate }: { c: Face; busy?: boolean; onRate: (ok: boolean) => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("input,textarea,select,a,dialog,.btn")) return; if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); setOpen(true); } else if (open && e.key === "ArrowLeft") onRate(false); else if (open && e.key === "ArrowRight") onRate(true); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  return <section className="stack-s flip"><div className="card card--dots flash"><h2 className="flash__w" lang="en">{c.word}</h2><Ipa w={c} />{!c.ipa && !c.ipa_uk && !c.ipa_us && <Say word={c.word} />}
    {open ? <div className="stack-s" aria-live="polite"><p className="flip__m">{c.meaning || "Chưa ghi nghĩa. Bạn có thể thêm ở Kho từ của tôi."}</p>{(c.context || c.example) && <p className="t-small"><Example word={c.word} text={c.context || c.example!} /></p>}{c.collocations && c.collocations.length > 0 && <p className="t-small" lang="en">{c.collocations.join(" · ")}</p>}</div> : <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>Lật thẻ</button>}</div>
    {open && <div className="flip__btns"><button type="button" className="btn btn--outline" disabled={busy} onClick={() => onRate(false)}><X size={18} />Chưa thuộc</button><button type="button" className="btn btn--accent" disabled={busy} onClick={() => onRate(true)}><Check size={18} />Đã thuộc</button></div>}</section>;
}
