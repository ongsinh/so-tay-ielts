"use client";
import { ArrowRight, Check, Eye, Headphones, Star, Volume2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { call, speak } from "@/lib/client";
import { same } from "@/lib/grammar/grade";
import type { Card, Entry } from "@/lib/grammar/server";
import { useApp } from "../ClientRoot";

const API = "/api/ngu-phap/";
/** Nút xác nhận đã học một phần lý thuyết. */
export function TheoryDone({ lesson, kp, done, nextId }: { lesson: string; kp: string; done: boolean; nextId?: string }) {
  const [ok, setOk] = useState(done), [busy, setBusy] = useState(false), { toast } = useApp(), router = useRouter();
  return <button type="button" className={`btn btn--sm ${ok ? "btn--soft" : "btn--accent"}`} disabled={busy} aria-pressed={ok} onClick={async () => {
    if (!ok) { setBusy(true); try { const r = await call<{ xp: number }>(`${API}theory`, { lesson, kp }); setOk(true); if (r.xp) toast(`Hoàn thành bài học, +${r.xp} XP`); router.refresh(); } catch (e) { toast((e as Error).message, true); return; } finally { setBusy(false); } }
    if (nextId) document.getElementById(nextId)?.scrollIntoView({ behavior: "smooth" });
  }}><Check size={17} />{ok ? "Đã học phần này" : "Đã hiểu, sang phần sau"}</button>;
}
export function TrackButton({ track, active }: { track: "B1" | "B2"; active: boolean }) {
  const router = useRouter(), { toast } = useApp();
  return active ? <span className="chip chip--success"><Check />Lộ trình đang học</span> : <button type="button" className="btn btn--soft btn--sm" onClick={async () => { try { await call(`${API}track`, { track }); toast(`Đã chọn lộ trình ${track}.`); router.refresh(); } catch (e) { toast((e as Error).message, true); } }}>Chọn lộ trình {track}</button>;
}
const TABS: [string, Entry["kind"][]][] = [["Từ chủ đề", ["T", "C"]], ["Cụm động từ", ["P"]], ["Cụm cố định", ["G"]], ["Từ đi với giới từ", ["W"]], ["Biến đổi từ", ["F"]]];
const Ex = ({ s }: { s: string }) => <span lang="en">{s.split(/(\*[^*]+\*)/).map((p, i) => (p[0] === "*" ? <b key={i} className="mark">{p.slice(1, -1)}</b> : p))}</span>;
export function VocabTabs({ entries, saved, guest }: { entries: Entry[]; saved: string[]; guest: boolean }) {
  const [tab, setTab] = useState(0), [show, setShow] = useState(true), [open, setOpen] = useState<Set<number>>(new Set()), [star, setStar] = useState(new Set(saved)), { toast } = useApp();
  const list = entries.filter((e) => TABS[tab][1].includes(e.kind)), groups = list[0]?.kind === "C" ? [...new Set(list.map((e) => e.grp))].map((g) => list.filter((e) => e.grp === g)) : list.map((e) => [e]);
  const save = async (e: Entry) => { const remove = star.has(e.term); try { await call(`${API}save`, { entry: e.id, remove }); setStar((o) => { const n = new Set(o); if (remove) n.delete(e.term); else n.add(e.term); return n; }); toast(remove ? "Đã bỏ lưu." : "Đã lưu vào kho từ vựng."); } catch (x) { toast((x as Error).message, true); } };
  return <section className="card stack"><div className="row wrap between"><div className="seg seg--scroll" role="tablist" aria-label="Thành phần bài học">{TABS.map(([n, k], i) => <button key={n} type="button" role="tab" aria-selected={tab === i} className="seg__item" onClick={() => { setTab(i); setOpen(new Set()); }}>{k.includes("T") && list.some((e) => e.kind === "C") && i === tab ? "Từ dễ nhầm" : n} <span className="num t-muted">{entries.filter((e) => k.includes(e.kind)).length}</span></button>)}</div>
    <button type="button" className="toggle" aria-pressed={show} onClick={() => { setShow(!show); setOpen(new Set()); }}><span className="toggle__track" />Hiện nghĩa</button></div>
    <div className="vocab">{groups.map((g) => <article key={g[0].id} className={`vocab__card ${g.length > 1 ? "vocab__card--group" : ""}`}>{g.map((e) => { const vis = show || open.has(e.id); return <div key={e.id} className="vocab__row">
      <div className="grow stack-s" style={{ gap: 3 }}><p className="row wrap" style={{ gap: 6 }}><b className="vocab__w" lang="en">{e.term}</b>{e.pos && <span className="chip chip--tag">{e.pos}</span>}{e.ipa && <span className="t-muted">/{e.ipa}/</span>}</p>
        {e.kind === "F" ? <p className="t-small" lang="en">→ {e.family.join(", ")}</p> : vis ? <p>{e.meaning}</p> : <button type="button" className="btn btn--link t-small" style={{ justifySelf: "start" }} onClick={() => setOpen((o) => new Set(o).add(e.id))}><Eye size={15} />Xem nghĩa</button>}
        {e.examples.map((s) => <p key={s} className="t-small"><Ex s={s} /></p>)}</div>
      <div className="vocab__act"><button type="button" className="btn btn--icon" aria-label={`Nghe ${e.term}`} onClick={() => speak(e.term.replace(/\(.*?\)/g, "").replace(/\bsb\b/g, "somebody").replace(/\bsth\b/g, "something"))}><Volume2 size={17} /></button>{!guest && <button type="button" className="btn btn--icon" aria-pressed={star.has(e.term)} aria-label={star.has(e.term) ? `Bỏ lưu ${e.term}` : `Lưu ${e.term}`} onClick={() => save(e)}><Star size={17} fill={star.has(e.term) ? "var(--accent)" : "none"} /></button>}</div></div>; })}</article>)}</div></section>;
}

const FORM: Record<Card["form"], string> = { flip: "Từ mới", meaning: "Chọn nghĩa đúng", listen: "Nghe và chọn từ", word: "Chọn từ đúng", particle: "Chọn từ điền vào chỗ trống", type: "Biến đổi từ in hoa" };
export function CardSession({ vocab, name }: { vocab: string | null; name: string }) {
  const [list, setList] = useState<Card[] | null>(null), [err, setErr] = useState(""), [i, setI] = useState(0), [face, setFace] = useState(false), [pick, setPick] = useState<string | null>(null), [typed, setTyped] = useState(""), [res, setRes] = useState<boolean[]>([]), [xp, setXp] = useState(0), got = useRef(false), { toast } = useApp();
  const back = "/ngu-phap?tab=tu-vung", c = list?.[i];
  useEffect(() => { if (got.current) return; got.current = true; call<{ cards: Card[] }>(`${API}cards`, { vocab }).then((r) => setList(r.cards)).catch((e) => setErr(e.message)); }, [vocab]);
  useEffect(() => { if (c?.form === "listen") speak(c.term); }, [c]);
  const answer = (ok: boolean) => { if (!c) return; setRes((r) => [...r, ok]); call<{ xp: number }>(`${API}card`, { id: c.id, ok }).then((r) => { if (r.xp) { setXp((x) => x + r.xp); toast(`+${r.xp} XP cho phiên ôn thẻ`); } }).catch((e) => toast(`Chưa lưu được thẻ này: ${(e as Error).message}`, true)); };
  const step = () => { setI(i + 1); setFace(false); setPick(null); setTyped(""); };
  const choose = (v: string) => { if (pick !== null || !c || !v.trim()) return; setPick(v); answer(same(v, c.answer)); };
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (!c || (e.target as HTMLElement).tagName === "INPUT") return; if (c.form === "flip") { if (e.key === " ") { e.preventDefault(); setFace(!face); } } else if (pick === null && /^[1-4]$/.test(e.key) && c.options?.[Number(e.key) - 1]) choose(c.options[Number(e.key) - 1]); else if (pick !== null && e.key === "Enter") { e.preventDefault(); step(); } };
    window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on);
  });
  if (err) return <section className="card empty"><p className="t-h3">{err}</p><Link className="btn btn--soft" href={back}>Quay lại</Link></section>;
  if (!list) return <section className="card empty" aria-busy><p className="t-h3">Đang lấy thẻ…</p></section>;
  if (!c) return <section className="card card--grid empty"><p className="t-h2">{list.length ? "Xong phiên ôn!" : "Hôm nay không còn thẻ nào"}</p>{list.length ? <p>Nhớ {res.filter(Boolean).length} thẻ, chưa nhớ {res.filter((x) => !x).length} thẻ{xp ? `, nhận ${xp} XP` : ""}. Thẻ chưa nhớ sẽ quay lại vào ngày mai.</p> : <p>{vocab ? "Bạn đã học đủ 10 thẻ mới của hôm nay và không có thẻ nào tới hạn." : "Mở một chủ đề rồi bấm Học thẻ để thêm thẻ mới."}</p>}<div className="row"><Link className="btn btn--primary" href={back}>Về danh sách chủ đề</Link></div></section>;
  const right = pick !== null && same(pick, c.answer);
  return <div className="stack quizrun"><header className="page-header"><div className="row"><Link href={back} className="btn btn--icon" aria-label="Thoát"><X size={19} /></Link><h1 className="t-title grow clip">{name}</h1><span className="t-small num">Thẻ {i + 1}/{list.length}</span></div><div className="progress progress--accent"><div className="progress__bar" style={{ width: `${(i / list.length) * 100}%` }} /></div></header>
    <section className="card stack" key={c.id}><div className="row between"><h2 className="t-h3">{FORM[c.form]}</h2>{c.form === "flip" && <span className="chip">Thẻ mới</span>}</div>
      {c.form === "flip" ? <><button type="button" className="flash card--dots flash--btn" onClick={() => setFace(!face)} aria-label="Lật thẻ">{!face ? <><span className="flash__w" lang="en">{c.term}</span>{c.ipa && <span className="t-muted">/{c.ipa}/</span>}{c.pos && <span className="chip chip--tag">{c.pos}</span>}<span className="t-note">Chạm để lật thẻ</span></> : <><span className="t-h2">{c.meaning}</span><span lang="en">{c.example}</span></>}</button>
        <div className="row between wrap"><button type="button" className="btn btn--soft" onClick={() => speak(c.term)}><Volume2 size={18} />Nghe</button><div className="row"><button type="button" className="btn btn--outline" onClick={() => { answer(false); step(); }}>Chưa nhớ</button><button type="button" className="btn btn--primary" onClick={() => { answer(true); step(); }}>Nhớ</button></div></div></>
        : <>{c.form === "listen" ? <button type="button" className="rec" aria-label="Nghe lại" onClick={() => speak(c.term)}><Headphones size={30} /></button> : <p className="q__stem" lang={c.form === "word" && !c.prompt.includes("___") ? "vi" : "en"}>{c.prompt.replace(/___/g, "______")}{c.base && <span className="chip chip--tag chip--base">{c.base}</span>}</p>}
          {c.form === "particle" && <p className="t-small">{c.meaning}</p>}
          {c.options ? <div className="options" role="radiogroup">{c.options.map((o, k) => <button key={o} type="button" role="radio" aria-checked={pick === o} disabled={pick !== null} className={`option option--q ${pick !== null && o === c.answer ? "option--correct" : pick === o ? "option--wrong" : ""}`} onClick={() => choose(o)}><span className="option__icon">{pick !== null && o === c.answer ? <Check size={18} aria-label="Đáp án đúng" /> : pick === o ? <X size={18} aria-label="Bạn chọn sai" /> : k + 1}</span>{o}</button>)}</div>
            : <form className="row" onSubmit={(e) => { e.preventDefault(); if (pick === null) choose(typed); else step(); }}><input className={`input ${pick !== null && !right ? "input--error" : ""}`} value={typed} readOnly={pick !== null} onChange={(e) => setTyped(e.target.value)} aria-label="Dạng đúng của từ" autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} lang="en" />{pick === null && <button className="btn btn--primary btn--sm">Kiểm tra</button>}</form>}
          {pick !== null && <div className={`msg msg--${right ? "ok" : "err"} stack-s`} role="status"><p className="row">{right ? <Check size={20} aria-hidden /> : <X size={20} aria-hidden />}<b>{right ? "Chính xác" : `Đáp án: ${c.answer}`}</b></p><p><b lang="en">{c.term}</b>: {c.meaning}</p><p className="t-small" lang="en">{c.example}</p></div>}
          {pick !== null && <div className="row" style={{ justifyContent: "flex-end" }}><button type="button" className="btn btn--primary" autoFocus onClick={step}>Thẻ tiếp<ArrowRight size={18} /></button></div>}</>}
    </section></div>;
}
