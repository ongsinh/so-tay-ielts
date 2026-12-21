"use client";
import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { countWords, KIND, transformWarning, words, type QData, type Response } from "@/lib/grammar/grade";
import type { ExData } from "@/lib/grammar/parse";

export type BodyProps = {
  type: string; data: QData; value: Response; onChange: (r: Response) => void; done?: boolean; ok?: boolean; block?: ExData;
  /** Từ trong hộp đã dùng ở câu khác */ used?: string[]; /** Đáp án đã điền ở các chỗ trống khác của đoạn văn */ filled?: Record<number, string>;
  solution?: string[]; autoFocus?: boolean; name: string;
};
const Gap = ({ v, set, done, ok, wide, label, auto, hint }: { v: string; set: (s: string) => void; done?: boolean; ok?: boolean; wide?: boolean; label: string; auto?: boolean; hint?: string }) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (auto) ref.current?.focus({ preventScroll: true }); }, [auto]);
  return <input ref={ref} className={`blank gap ${wide ? "gap--wide" : ""} ${done ? (ok ? "ok" : "bad") : ""}`} value={v} readOnly={done} onChange={(e) => set(e.target.value)} aria-label={label} placeholder={hint} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} size={Math.max(wide ? 22 : 8, v.length + 1)} maxLength={160} lang="en" />;
};
const strong = (s: string) => s.split(/(\*\*.+?\*\*)/).map((p, i) => (p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : p));

/** Phần trả lời cho mọi dạng câu hỏi Q01–Q18. Giá trị trả lời do nơi gọi giữ. */
export function QuestionBody(p: BodyProps) {
  const { type, data, value, onChange, done, ok, name } = p, kind = KIND[type];
  const text = typeof value === "string" ? value : "", list = Array.isArray(value) ? value : [];
  if (kind === "choice") {
    const parts = data.stem.split("___"), chosen = value === null ? "" : data.options![Number(value)];
    return <>
      <p className="q__stem" lang="en">{parts.length > 1 ? parts.map((x, i) => <span key={i}>{x}{i < parts.length - 1 && <span className={`slot ${chosen ? "slot--on" : ""}`}>{chosen || " "}</span>}</span>) : strong(data.stem)}</p>
      <div className={`options ${data.options!.some((o) => o.length > 34) ? "options--one" : ""}`} role="radiogroup" aria-label="Các lựa chọn">{data.options!.map((o, i) => {
        const right = done && p.solution?.includes(o), wrong = done && Number(value) === i && value !== null && !right;
        return <button key={i} type="button" role="radio" aria-checked={value !== null && Number(value) === i} disabled={done} className={`option option--q ${right ? "option--correct" : ""} ${wrong ? "option--wrong" : ""}`} onClick={() => onChange(i)}><span className="option__icon">{right ? <Check size={18} aria-label="Đáp án đúng" /> : wrong ? <X size={18} aria-label="Bạn chọn sai" /> : i + 1}</span><span lang={/[à-ỹđ]/i.test(o) ? "vi" : "en"}>{o}</span></button>;
      })}</div></>;
  }
  if (kind === "pick") {
    const parts = data.stem.split("___"), shown = text.split(" ");
    return <>
      <div className="box" role="radiogroup" aria-label="Hộp từ">{(data.options ?? []).map((o) => <button key={o} type="button" role="radio" aria-checked={text === o} disabled={done} className={`word ${p.used?.includes(o) ? "word--used" : ""}`} onClick={() => onChange(text === o ? "" : o)} lang="en">{o}</button>)}</div>
      <p className="q__stem" lang="en">{parts.map((x, i) => <span key={i}>{x}{i < parts.length - 1 && <span className={`slot ${text ? "slot--on" : ""} ${done ? (ok ? "slot--ok" : "slot--bad") : ""}`}>{(parts.length > 2 ? (i === parts.length - 2 ? shown.slice(i).join(" ") : shown[i]) : text) || " "}</span>}</span>)}</p></>;
  }
  if (type === "Q13") return <Letters data={data} v={text} set={onChange} done={done} ok={ok} auto={p.autoFocus} />;
  if (kind === "gaps") {
    if (data.n) return <Passage data={p.block ?? {}} render={(n) => n === data.n ? <Gap v={text} set={onChange} done={done} ok={ok} label={`Chỗ trống ${n}`} auto={p.autoFocus} /> : <span className={`slot ${p.filled?.[n] ? "slot--on" : ""}`}>{p.filled?.[n] || `(${n})`}</span>} />;
    const parts = data.stem.split("___"), many = parts.length > 2;
    return <p className="q__stem" lang="en">{parts.map((x, i) => <span key={i}>{strong(x)}{i < parts.length - 1 && <Gap v={many ? list[i] ?? "" : text} set={(s) => { if (!many) return onChange(s); const n = Array.from({ length: parts.length - 1 }, (_, k) => list[k] ?? ""); n[i] = s; onChange(n); }} done={done} ok={ok} label={`Chỗ trống ${i + 1}`} auto={p.autoFocus && i === 0} />}</span>)}{type === "Q09" && <span className="chip chip--tag chip--base">{data.hint}</span>}</p>;
  }
  if (kind === "transform") {
    const [a, b] = data.second!.split("___"), n = text.trim() ? countWords(text) : 0, warn = text.trim() ? transformWarning(data, text) : null, [min, max] = data.limit ?? [2, 5];
    return <><p className="q__stem" lang="en">{data.stem}</p><p><span className="chip chip--tag chip--base">{data.keyword}</span></p>
      <p className="q__stem" lang="en">{a}<Gap v={text} set={onChange} done={done} ok={ok} wide label="Phần còn thiếu" auto={p.autoFocus} />{b}</p>
      {!done && <p className={`t-small ${warn ? "danger" : ""}`} aria-live="polite">{warn ?? `${n ? `${n} từ. ` : ""}Viết từ ${min} đến ${max} từ, giữ nguyên từ ${data.keyword}.`}</p>}</>;
  }
  if (kind === "extra") return <>
    <p className="q__stem words" lang="en">{words(data.stem).map((w, i) => <button key={i} type="button" disabled={done} aria-pressed={value === i} className={`w w--pick ${value === i ? (done ? (ok ? "is-ok" : "is-bad") : "is-on") : ""}`} onClick={() => onChange(value === i ? null : i)}>{w}</button>)}</p>
    <div><button type="button" className={`btn btn--outline btn--sm ${value === -1 ? "is-picked" : ""}`} aria-pressed={value === -1} disabled={done} onClick={() => onChange(value === -1 ? null : -1)}><Check size={17} />Câu này đã đúng</button></div></>;
  if (kind === "fix") return <Fix key={name} stem={data.stem} set={onChange} done={done} ok={ok} value={text} />;
  return <><p className="q__stem">{data.stem}</p><textarea className="input" lang="en" rows={2} value={text} readOnly={done} onChange={(e) => onChange(e.target.value)} placeholder="Viết câu tiếng Anh của bạn…" aria-label="Câu trả lời" spellCheck={false} maxLength={600} /></>;
}
export function Passage({ data, render }: { data: ExData; render: (n: number) => React.ReactNode }) {
  return <article className="passage">{data.title && <h3 className="t-h3">{data.title}</h3>}<p className="q__stem" lang="en">{(data.passage ?? "").split(/(\(\d+\))/).map((x, i) => { const m = x.match(/^\((\d+)\)$/); return <span key={i}>{m ? render(Number(m[1])) : x}</span>; })}</p></article>;
}
function Letters({ data, v, set, done, ok, auto }: { data: QData; v: string; set: (s: string) => void; done?: boolean; ok?: boolean; auto?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (auto) ref.current?.focus({ preventScroll: true }); }, [auto]);
  return <><p className="q__stem">{data.stem}</p><label className={`cells ${done ? (ok ? "ok" : "bad") : ""}`}><span className="sr">Từ có {data.len} chữ cái, bắt đầu bằng {data.first}</span>
    {Array.from({ length: data.len! }, (_, i) => <span key={i} aria-hidden className={`cell ${i === v.length && !done ? "cell--now" : ""}`}>{v[i] ?? (i === 0 ? <i>{data.first}</i> : "")}</span>)}
    <input ref={ref} value={v} readOnly={done} maxLength={data.len} onChange={(e) => set(e.target.value.toLowerCase().replace(/[^a-z]/g, ""))} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>
    {!done && <p className="t-small">{data.len} chữ cái, bắt đầu bằng “{data.first}”.</p>}</>;
}
/** Q11: chạm đoạn sai rồi nhập phần thay thế; câu trả lời là cả câu sau khi sửa. */
function Fix({ stem, set, done, ok, value }: { stem: string; set: (r: Response) => void; done?: boolean; ok?: boolean; value: string }) {
  const ws = words(stem), [sel, setSel] = useState<[number, number] | null>(null), [to, setTo] = useState("");
  const build = (s: [number, number] | null, t: string) => { if (!s || !t.trim()) return set(""); const tail = ws[s[1]].match(/[.,!?]+$/)?.[0] ?? ""; set([...ws.slice(0, s[0]), t.trim().replace(/[.,!?]+$/, "") + tail, ...ws.slice(s[1] + 1)].join(" ")); };
  const tap = (i: number) => { const s: [number, number] = !sel || sel[0] !== sel[1] || sel[0] === i ? [i, i] : [Math.min(sel[0], i), Math.max(sel[1], i)]; setSel(s); build(s, to); };
  return <><p className="q__stem words" lang="en">{ws.map((w, i) => <button key={i} type="button" disabled={done} aria-pressed={Boolean(sel && i >= sel[0] && i <= sel[1])} className={`w w--pick ${sel && i >= sel[0] && i <= sel[1] ? "is-on" : ""}`} onClick={() => tap(i)}>{w}</button>)}</p>
    {sel ? <div className="stack-s"><label className="lab">Sửa “{ws.slice(sel[0], sel[1] + 1).join(" ").replace(/[.,!?]+$/, "")}” thành<input className={`input ${done && !ok ? "input--error" : ""}`} lang="en" value={to} readOnly={done} autoFocus onChange={(e) => { setTo(e.target.value); build(sel, e.target.value); }} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={120} /></label>{value && <p className="t-small" lang="en">→ {value}</p>}</div>
      : <p className="t-small">{done && value ? <span lang="en">Bạn đã viết: {value}</span> : "Chạm vào từ sai. Nếu đoạn sai dài hơn một từ, chạm thêm từ cuối của đoạn đó."}</p>}</>;
}
export const isEmpty = (r: Response) => r === null || r === "" || (Array.isArray(r) && r.every((x) => !x?.trim())) || (typeof r === "string" && !r.trim());
