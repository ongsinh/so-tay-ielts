"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { HttpError, save } from "@/lib/client";
import type { Card } from "@/lib/vocab/server";
import { useApp } from "../ClientRoot";
import { Ask, Flip } from "./Ask";
import { Finish, mmss, useStudyTime } from "./ui";

type Res = { ok: boolean; box: number; days: number | null; xp: number };
/** Phiên ôn: từ sai được hỏi lại cuối phiên, lần hỏi lại không tính điểm. */
export function Review({ cards, title, back, again }: { cards: Card[]; title: string; back: string; again: string }) {
  const { toast } = useApp(); useStudyTime();
  const [queue, setQueue] = useState(() => cards.map((c) => ({ c, retry: false }))), [n, setN] = useState(0), [good, setGood] = useState(0), [bad, setBad] = useState<Card[]>([]), [xp, setXp] = useState(0), began = useRef(Date.now()), at = useRef(Date.now()), last = useRef(true), cur = queue[0];
  async function send(c: Card, b: { ok?: boolean; answer?: string }) {
    try { const r = await save<Res>("/api/tu-vung/cham", { id: c.id, form: c.form, seconds: Math.min(600, (Date.now() - at.current) / 1000), ...b }); if (r) setXp((x) => x + r.xp); }
    catch (e) { toast(e instanceof HttpError ? e.message : "Chưa lưu được kết quả.", true); }
  }
  function result(ok: boolean, answer?: string) {
    last.current = ok; if (cur.retry) return;
    if (ok) setGood((x) => x + 1); else setBad((x) => [...x, cur.c]);
    void send(cur.c, cur.c.form === "flash" ? { ok } : { answer: answer ?? "" });
  }
  const next = () => { const s = cur, ok = last.current; setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), { c: s.c, retry: true }])); setN((x) => x + 1); at.current = Date.now(); };
  if (!cur) return <div className="quizrun stack"><Finish title="Ôn xong rồi!" tiles={[[cards.length, "từ đã ôn"], [`${Math.round((good / cards.length) * 100)}%`, "nhớ đúng"], [xp, "XP"], [mmss(Math.round((Date.now() - began.current) / 1000)), "thời gian"]]}><Link href={back} className="btn btn--soft">Quay lại</Link><a href={again} className="btn btn--primary">Ôn tiếp</a></Finish>
    {bad.length > 0 && <section className="card stack-s"><h2 className="t-h3">Từ cần để ý</h2><ul className="list">{bad.map((c) => <li key={c.id}><p className="grow"><b lang="en">{c.word}</b> · {c.meaning}</p></li>)}</ul><p className="t-small">Các từ này về mức 1 và sẽ được hỏi lại vào ngày mai.</p></section>}</div>;
  const pct = Math.round((n / (n + queue.length)) * 100);
  return <div className="quizrun stack">
    <header className="page-header"><div className="row"><Link href={back} className="btn btn--icon" aria-label="Dừng ôn"><ArrowLeft size={20} /></Link><h1 className="t-h3 grow clip">{title}</h1><b className="num" style={{ whiteSpace: "nowrap" }}>Còn {queue.length} từ</b></div>
      <div className="progress progress--accent" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ phiên ôn"><div className="progress__bar" style={{ width: `${pct}%` }} /></div></header>
    {cur.c.form === "flash" ? <Flip key={n} c={cur.c} onRate={(ok) => { result(ok); next(); }} /> : <Ask key={n} c={cur.c} onDone={result} onNext={next} />}
    {cur.retry && <p className="t-note" style={{ textAlign: "center" }}>Hỏi lại từ vừa sai, lần này không tính điểm</p>}
  </div>;
}
/** Bộ thẻ duyệt nhanh, tương đương widget Known / Not yet (UC-09). */
export function Deck({ cards, small }: { cards: Card[]; small?: boolean }) {
  const { toast } = useApp(), [i, setI] = useState(0), [ok, setOk] = useState(0), [busy, setBusy] = useState(false), c = cards[i];
  async function rate(v: boolean) {
    if (busy) return; setBusy(true);
    try { await save<Res>("/api/tu-vung/cham", { id: c.id, form: "flash", ok: v }); if (v) setOk(ok + 1); setI(i + 1); } catch (e) { toast((e as Error).message, true); }
    setBusy(false);
  }
  if (!c) return <section className="card flash"><p className="t-h2">Hết thẻ rồi</p><p>{ok} đã thuộc, {cards.length - ok} chưa thuộc.</p>{!small && <a href="" className="btn btn--primary">Duyệt lại</a>}</section>;
  return <div className={small ? "deck--s" : "quizrun"}><p className="t-small num" style={{ marginBottom: 8 }}>Thẻ {i + 1}/{cards.length}</p><Flip key={c.id} c={c} busy={busy} onRate={rate} /></div>;
}
