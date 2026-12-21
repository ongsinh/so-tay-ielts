"use client";
import { ArrowLeft, ArrowRight, Check, Clock, Flag, Lightbulb, RotateCcw, Send, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { call, HttpError } from "@/lib/client";
import { KIND, transformWarning, type Response } from "@/lib/grammar/grade";
import type { AttemptKind, Item, Saved, Session } from "@/lib/grammar/server";
import { Dialog, useApp } from "../ClientRoot";
import { isEmpty, Passage, QuestionBody } from "./QuestionBody";

const API = "/api/ngu-phap/";
type Done = { points?: number; status: string; note?: string; solution: string[]; explanation: string };
const REASONS = [["answer", "Đáp án sai hoặc thiếu đáp án đúng"], ["typo", "Lỗi chính tả"], ["unclear", "Câu hỏi khó hiểu"], ["other", "Lý do khác"]] as const;

export function Runner({ kind, target, restart, intro }: { kind: AttemptKind; target: string; restart: boolean; intro?: { title: string; lines: string[]; minutes?: number; back: string } }) {
  const [s, setS] = useState<Session | null>(null), [err, setErr] = useState(""), [go, setGo] = useState(!intro), [timer, setTimer] = useState(false), once = useRef(false);
  useEffect(() => { if (!go || once.current) return; once.current = true; call<Session>(`${API}start`, { kind, ref: target, restart }).then((x) => { setS(x); if (restart) window.history.replaceState(null, "", window.location.pathname); /* tải lại trang thì làm tiếp, không bắt đầu lại */ }).catch((e) => { once.current = false; setErr(e.message); }); }, [go, kind, target, restart]);
  if (err) return <section className="card empty"><p className="t-h3">{err}</p><div className="row"><Link href={intro?.back ?? "/ngu-phap"} className="btn btn--soft">Quay lại</Link></div></section>;
  if (!go && intro) return <section className="card card--grid stack" style={{ padding: 28 }}><h1 className="t-h1">{intro.title}</h1><ul className="stack-s ticks">{intro.lines.map((l) => <li key={l}><Check size={18} aria-hidden />{l}</li>)}</ul>
    {intro.minutes && <label className="check t-small"><input type="checkbox" checked={timer} onChange={(e) => setTimer(e.target.checked)} />Tính giờ {intro.minutes} phút, hết giờ tự nộp bài</label>}
    <div className="row"><Link href={intro.back} className="btn btn--soft">Để sau</Link><button type="button" className="btn btn--primary" onClick={() => setGo(true)}>Bắt đầu làm bài<ArrowRight size={18} /></button></div></section>;
  if (!s) return <section className="card empty" aria-busy><p className="t-h3">Đang chuẩn bị câu hỏi…</p></section>;
  return s.exam ? <Exam s={s} minutes={timer ? intro?.minutes : undefined} /> : <Practice s={s} />;
}

function Practice({ s }: { s: Session }) {
  const router = useRouter(), { toast } = useApp(), n = s.items.length;
  const [done, setDone] = useState<Record<number, Done & { r: Response }>>(() => Object.fromEntries(Object.entries(s.answers).filter(([, a]) => a.s !== undefined).map(([k, a]) => [k, { r: a.r, points: a.p, status: a.s!, solution: a.solution ?? [], explanation: a.explanation ?? "" }])));
  const first = s.items.findIndex((x) => !(x.id in done)), [i, setI] = useState(first < 0 ? n - 1 : first), [val, setVal] = useState<Response>(null), [busy, setBusy] = useState(false), [tip, setTip] = useState<{ title: string; lines: string[] } | null>(null), [flag, setFlag] = useState(false);
  const x = s.items[i], b = s.blocks[x.ex], d = done[x.id], kind = KIND[x.type], cnt = Object.keys(done).length, all = cnt >= n;
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (d) next.current?.focus({ preventScroll: true }); }, [d]);
  const move = (k: number) => { setI(k); setVal(null); setTip(null); };
  const act = useCallback(async (f: () => Promise<void>) => { setBusy(true); try { await f(); } catch (e) { toast((e as Error).message, true); } finally { setBusy(false); } }, [toast]);
  const finish = () => act(async () => { const r = await call<{ id: string }>(`${API}finish`, { attempt: s.id }); router.push(`/ngu-phap/ket-qua/${r.id}`); });
  const forward = () => { if (all) return finish(); const k = s.items.findIndex((z, j) => j > i && !(z.id in done)); move(k < 0 ? s.items.findIndex((z) => !(z.id in done)) : k); };
  const check = () => {
    if (isEmpty(val)) return toast("Hãy trả lời trước khi kiểm tra.", true);
    // sai số từ hoặc thiếu từ khoá: nhắc trước, không trừ lượt
    if (kind === "transform") { const w = transformWarning(x.data, String(val)); if (w) return toast(w, true); }
    return act(async () => { const r = await call<Done>(`${API}check`, { attempt: s.id, question: x.id, response: typeof val === "string" ? val.trim() : val }); setDone((o) => ({ ...o, [x.id]: { ...r, r: val } })); });
  };
  const self = (ok: boolean) => act(async () => { const r = await call<Done>(`${API}self`, { attempt: s.id, question: x.id, ok }); setDone((o) => ({ ...o, [x.id]: { ...r, r: d.r } })); });
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement, typing = /^(INPUT|TEXTAREA)$/.test(t.tagName);
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Enter" && !e.shiftKey && !(e as KeyboardEvent & { isComposing?: boolean }).isComposing && (typing || t.tagName === "BODY" || t.getAttribute("role") === "radio")) { e.preventDefault(); if (busy) return; if (d) { if (d.status !== "review") forward(); } else void check(); }
      else if (!typing && !d && /^[1-9]$/.test(e.key) && (kind === "choice" || kind === "pick")) { const o = x.data.options?.[Number(e.key) - 1]; if (o !== undefined) setVal(kind === "choice" ? Number(e.key) - 1 : o); }
    };
    window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on);
  });
  const sib = s.items.filter((z) => z.ex === x.ex), used = kind === "pick" && x.type === "Q05" ? sib.flatMap((z) => (done[z.id] && z.id !== x.id ? [done[z.id].status === "ok" ? String(done[z.id].r) : done[z.id].solution[0]] : [])) : [];
  const filled = x.data.n ? Object.fromEntries(sib.flatMap((z) => (done[z.id] ? [[z.data.n!, done[z.id].status === "ok" ? String(done[z.id].r) : done[z.id].solution[0]]] : []))) : undefined;
  return <div className="stack quizrun">
    <header className="page-header"><div className="row"><Link href={s.back} className="btn btn--icon" aria-label="Thoát, tiến độ đã được lưu"><ArrowLeft size={19} /></Link><h1 className="t-title grow clip">{s.title}</h1><span className="t-small num">Câu {i + 1}/{n}</span></div><div className="progress progress--accent" role="progressbar" aria-valuenow={cnt} aria-valuemin={0} aria-valuemax={n} aria-label="Tiến độ bài luyện"><div className="progress__bar" style={{ width: `${(cnt / n) * 100}%` }} /></div></header>
    <section className="card stack q" key={x.id}>
      <div className="row between"><div><h2 className="t-h3">{b.title}</h2><p className="t-small" lang="en">{b.en}</p></div><button type="button" className="btn btn--icon" aria-label="Báo lỗi câu hỏi" title="Báo lỗi câu hỏi" onClick={() => setFlag(true)}><Flag size={17} /></button></div>
      <QuestionBody name={String(x.id)} type={x.type} data={x.data} block={b.data} value={d ? d.r : val} onChange={setVal} done={Boolean(d)} ok={d?.status === "ok"} solution={d?.solution} used={used} filled={filled} autoFocus={!d} />
      {tip && !d && <div className="msg msg--info"><b>{tip.title}</b><ul className="bul">{tip.lines.map((l) => <li key={l}>{l}</li>)}</ul></div>}
      {d && <Feedback d={d} kps={x.kps} busy={busy} self={self} typed={kind !== "choice"} />}
      <div className="row between wrap">{!d ? <button type="button" className="btn btn--soft btn--sm" disabled={busy || Boolean(tip)} onClick={() => act(async () => setTip(await call(`${API}hint`, { attempt: s.id, question: x.id })))}><Lightbulb size={17} />Gợi ý (còn nửa điểm)</button> : <span className="t-small">{d.status === "review" ? "Đối chiếu với đáp án mẫu rồi tự đánh dấu." : all ? "Bạn đã trả lời hết các câu." : `Còn ${n - cnt} câu.`}</span>}
        {d ? <button type="button" ref={next} className="btn btn--primary" disabled={busy || d.status === "review"} onClick={forward}>{all ? "Xem kết quả" : "Câu tiếp"}<ArrowRight size={18} /></button> : <button type="button" className="btn btn--primary" disabled={busy || isEmpty(val)} onClick={check}>Kiểm tra</button>}</div>
    </section>
    <p className="t-small keys">Enter để kiểm tra và sang câu, phím 1–4 để chọn đáp án.</p>
    <ReportDialog open={flag} onClose={() => setFlag(false)} question={x.id} />
  </div>;
}
function Feedback({ d, kps, self, busy, typed }: { d: Done; kps: string[]; self: (ok: boolean) => void; busy: boolean; typed: boolean }) {
  const st = { ok: ["ok", "Chính xác"], half: ["info", "Đúng một nửa"], bad: ["err", "Chưa đúng"], review: ["info", "Cần xem lại"], free: ["info", "Câu trả lời tự do, không tính điểm"] }[d.status]!, I = d.status === "ok" ? Check : d.status === "bad" ? X : TriangleAlert;
  return <div className={`msg msg--${st[0]} stack-s`} role="status"><p className="row"><I size={20} aria-hidden /><b>{st[1]}</b>{d.points === 0.5 && d.status === "ok" && <span className="t-small">đã dùng gợi ý, tính nửa điểm</span>}</p>
    {d.note && <p>{d.note}</p>}
    {(typed || d.status !== "ok") && <p>{d.status === "free" || d.status === "review" ? "Đáp án mẫu" : "Đáp án"}: {d.solution.map((x, i) => <span key={i}>{i > 0 && " hoặc "}<b lang="en">{x}</b></span>)}</p>}
    <p className="feedback__why">{d.explanation} {kps.filter((k) => k[0] === "G").map((k) => <Link key={k} href={`/ngu-phap/chu-diem/${k.split(".")[0]}#${k}`} target="_blank" className="chip">Xem lý thuyết {k}</Link>)}</p>
    {d.status === "review" && <div className="row"><button type="button" className="btn btn--accent btn--sm" disabled={busy} onClick={() => self(true)}><Check size={17} />Tôi viết đúng</button><button type="button" className="btn btn--soft btn--sm" disabled={busy} onClick={() => self(false)}><X size={17} />Tôi viết sai</button></div>}</div>;
}
export function ReportDialog({ open, onClose, question }: { open: boolean; onClose: () => void; question: number }) {
  const { toast } = useApp(), [why, setWhy] = useState<string>("answer"), [note, setNote] = useState("");
  return <Dialog open={open} onClose={onClose} title="Báo lỗi câu hỏi"><div className="form"><div className="stack-s" role="radiogroup" aria-label="Lý do">{REASONS.map(([k, l]) => <label key={k} className="check"><input type="radio" name="why" checked={why === k} onChange={() => setWhy(k)} />{l}</label>)}</div><label className="lab">Ghi chú thêm<textarea className="input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label></div>
    <div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={onClose}>Huỷ</button><button type="button" className="btn btn--primary" onClick={async () => { try { await call(`${API}report`, { question, reason: why, note }); toast("Đã gửi báo lỗi. Cảm ơn bạn!"); setNote(""); onClose(); } catch (e) { toast((e as Error).message, true); } }}>Gửi báo lỗi</button></div></Dialog>;
}

// ---------- Chế độ thi ----------
function Exam({ s, minutes }: { s: Session; minutes?: number }) {
  const router = useRouter(), { toast } = useApp(), key = `sti_exam_${s.id}`;
  const [ans, setAns] = useState<Record<string, Response>>(() => Object.fromEntries(Object.entries(s.answers).map(([k, a]: [string, Saved]) => [k, a.r])));
  const [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), [state, setState] = useState<"saved" | "dirty" | "offline">("saved"), [left, setLeft] = useState<number | null>(null), latest = useRef(ans), sent = useRef(false);
  latest.current = ans;
  const filled = s.items.filter((x) => !isEmpty(ans[x.id] ?? null)).length, n = s.items.length;
  useEffect(() => { try { const l = localStorage.getItem(key); if (l) setAns((o) => ({ ...o, ...JSON.parse(l) })); } catch { /* không có bản lưu trên máy */ } }, [key]);
  const set = (id: number, r: Response) => setAns((o) => { const v = { ...o, [id]: r }; try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* bộ nhớ đầy */ } setState("dirty"); return v; });
  useEffect(() => { // lưu nháp lên máy chủ sau khi ngừng gõ 2 giây; mất mạng thì thử lại sau 8 giây
    if (state === "saved") return;
    const t = setTimeout(async () => { try { await call(`${API}draft`, { attempt: s.id, answers: latest.current }); setState("saved"); } catch (e) { if (!(e instanceof HttpError) || e.status >= 500) setState("offline"); } }, state === "offline" ? 8000 : 2000);
    return () => clearTimeout(t);
  }, [ans, state, s.id]);
  const submit = useCallback(async () => {
    if (sent.current) return; sent.current = true; setBusy(true);
    try { const r = await call<{ id: string }>(`${API}finish`, { attempt: s.id, answers: latest.current }); localStorage.removeItem(key); router.push(`/ngu-phap/ket-qua/${r.id}`); }
    catch (e) { sent.current = false; setBusy(false); setAsk(false); toast(e instanceof HttpError ? e.message : "Mất kết nối. Bài làm vẫn được giữ trên máy, hãy nộp lại khi có mạng.", true); }
  }, [key, router, s.id, toast]);
  useEffect(() => {
    if (!minutes) return; const end = new Date(s.started).getTime() + minutes * 60e3 > Date.now() + 60e3 ? new Date(s.started).getTime() + minutes * 60e3 : Date.now() + minutes * 60e3;
    const t = setInterval(() => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(l); if (l === 0) { clearInterval(t); void submit(); } }, 500); return () => clearInterval(t);
  }, [minutes, s.started, submit]);
  const groups = useMemo(() => { const g: { name: string; items: { x: Item; no: number }[] }[] = []; s.items.forEach((x, k) => { const name = s.kind === "test" ? x.part! : "Trả lời tất cả các câu"; if (g.at(-1)?.name !== name) g.push({ name, items: [] }); g.at(-1)!.items.push({ x, no: k + 1 }); }); return g; }, [s]);
  return <div className="stack quizrun">
    <header className="page-header sticky"><div className="row"><h1 className="t-title grow clip">{s.title}</h1>{left !== null && <span className={`chip ${left < 120 ? "chip--danger" : ""} num`} role="timer"><Clock />{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>}<span className="t-small num">{filled}/{n} câu</span><button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => setAsk(true)}><Send size={16} />Nộp bài</button></div>
      <div className="progress progress--accent"><div className="progress__bar" style={{ width: `${(filled / n) * 100}%` }} /></div><p className="t-small" role="status">{state === "saved" ? "Bài làm đã được lưu." : state === "dirty" ? "Đang lưu…" : "Mất kết nối, bài làm đang được giữ trên máy này."}</p></header>
    {groups.map((g) => { const pass = g.items[0].x.data.n && s.kind === "test" ? g.items : null; return <section key={g.name} className="card stack"><h2 className="t-h2">{g.name}</h2>
      {pass ? <Passage data={s.blocks[pass[0].x.ex].data} render={(k) => { const it = pass.find((z) => z.x.data.n === k); return it ? <input className="blank gap" size={10} maxLength={60} aria-label={`Chỗ trống ${k}`} placeholder={`(${k})`} value={String(ans[it.x.id] ?? "")} onChange={(e) => set(it.x.id, e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /> : `(${k})`; }} />
        : <ol className="exam">{g.items.map(({ x, no }) => <li key={x.id} id={`cau-${no}`} className="stack-s"><span className="exam__no num">{no}</span><div className="stack-s">{s.kind !== "test" && <p className="t-small">{s.blocks[x.ex].title}</p>}<QuestionBody name={String(x.id)} type={x.type} data={x.data} block={s.blocks[x.ex].data} value={ans[x.id] ?? null} onChange={(r) => set(x.id, r)} /></div></li>)}</ol>}</section>; })}
    <div className="row between"><Link href={s.back} className="btn btn--soft">Tạm dừng, làm tiếp sau</Link><button type="button" className="btn btn--primary" disabled={busy} onClick={() => setAsk(true)}>Nộp bài</button></div>
    <Dialog open={ask} onClose={() => setAsk(false)} title="Nộp bài?"><p>{filled < n ? `Còn ${n - filled} câu chưa trả lời. Câu bỏ trống tính là sai.` : "Bạn đã trả lời tất cả các câu."} Sau khi nộp, bạn không sửa được lượt này.</p><div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={() => setAsk(false)}>Xem lại bài</button><button type="button" className="btn btn--primary" disabled={busy} onClick={submit}>{busy ? "Đang chấm…" : "Nộp bài"}</button></div></Dialog>
  </div>;
}
export function AgainButton({ href }: { href: string }) { return <Link href={`${href}?lai=1`} className="btn btn--soft"><RotateCcw size={17} />Làm lại</Link>; }
