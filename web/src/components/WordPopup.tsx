"use client";
import { BookOpen, Star, Volume2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { call, speak } from "@/lib/client";
import type { Entry } from "@/lib/dictionary";
import type { Info } from "@/lib/vocab/server";
import { useApp } from "./ClientRoot";

type R = { word: string; base: string; ipa: string; entries: Entry[]; saved: boolean; info: Info | null };
export function WordPopup({ word, segmentId, sentence = "", onClose }: { word: string; segmentId?: number; sentence?: string; onClose: () => void }) {
  const { toast } = useApp(), [r, setR] = useState<R | null>(null), [err, setErr] = useState(""), [phrase, setPhrase] = useState(false);
  useEffect(() => {
    let dead = false;
    setR(null); setErr(""); setPhrase(false);
    call<R>(`/api/dictionary?q=${encodeURIComponent(word)}`).then((x) => !dead && setR(x)).catch((e) => !dead && setErr(e.message || "Không tra được từ này."));
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => { dead = true; window.removeEventListener("keydown", k); };
  }, [word, onClose]);
  async function star(on: boolean) {
    if (!r) return;
    try {
      await call("/api/words", { word: r.base, segmentId, remove: !on }); setR((x) => (x ? { ...x, saved: on } : x));
      toast(on ? `Đã lưu “${r.base}” vào kho từ` : `Đã bỏ “${r.base}” khỏi kho từ`, false, on ? undefined : { label: "Hoàn tác", run: () => void star(true) });
    } catch (e) { toast((e as Error).message, true); }
  }
  const [a, ...rest] = r?.entries ?? [], i = r?.info, tags = (label: string, list?: string[]) => list?.length ? <div><dt>{label}</dt><dd>{list.slice(0, 4).map((x) => <span key={x} className="tagword" lang="en">{x}</span>)}</dd></div> : null;
  return (
    <aside className="popup theme-lavender" aria-label={`Nghĩa của từ ${word}`}>
      <div className="row"><h3 className="t-h3 grow" lang="en">{r?.word ?? word}</h3>
        <button className="btn btn--icon" aria-label="Nghe phát âm" onClick={() => speak(word)}><Volume2 size={19} /></button>
        <button className="btn btn--icon" aria-label={r?.saved ? "Bỏ lưu từ" : "Lưu từ"} aria-pressed={r?.saved ?? false} disabled={!r} onClick={() => star(!r?.saved)}><Star size={19} fill={r?.saved ? "var(--accent)" : "none"} color={r?.saved ? "var(--accent)" : "currentColor"} /></button>
        <button className="btn btn--icon" aria-label="Đóng" onClick={onClose}><X size={19} /></button></div>
      <div className="stack-s" aria-live="polite">
        {(i?.ipa_uk || r?.ipa) && <span className="t-muted">/{i?.ipa_uk || r!.ipa}/</span>}
        {!r && !err && <p className="t-muted">Đang tra từ…</p>}{err && <p className="msg msg--err">{err}</p>}
        {r && !a && !i && <p>Chưa có từ này trong từ điển. Bạn vẫn có thể lưu lại và tự ghi nghĩa.</p>}
        {r && r.base !== r.word && <span className="t-small">Dạng gốc: <b lang="en">{r.base}</b>, từ này sẽ được lưu vào kho</span>}
        {i ? <><span className="chip chip--tag" style={{ justifySelf: "start" }}>{i.pos}</span><p style={{ fontWeight: 800, fontSize: 17 }}>{i.meaning}</p></>
          : a && <><span className="chip chip--tag" style={{ justifySelf: "start" }}>{a.pos}</span><p style={{ fontWeight: 800, fontSize: 17 }}>{a.senses[0].g}</p></>}
        {a && [...a.senses.slice(i ? 0 : 1, i ? 2 : 3).map((s) => ({ s, p: "" })), ...rest.filter((e) => e.pos !== a.pos).slice(0, 2).map((e) => ({ s: e.senses[0], p: e.pos }))].map(({ s, p }, k) => <div key={k} className="sense">{p && <span className="t-small">{p}: </span>}{s.g}</div>)}
        {i && <div className="wbody"><dl>{tags("Hay đi cùng", i.collocations)}{tags("Đồng nghĩa", i.synonyms)}</dl></div>}
        <div className="row wrap">{sentence.trim().includes(" ") && <button className="btn btn--soft btn--sm" aria-expanded={phrase} onClick={() => setPhrase(!phrase)}>Lưu cả cụm từ</button>}
          <Link className="btn btn--outline btn--sm" href={`/tu-dien?q=${encodeURIComponent(r?.word ?? word)}`} target="_blank"><BookOpen size={17} />Mở từ điển</Link></div>
        {phrase && <Phrase sentence={sentence} word={word} segmentId={segmentId} onDone={() => setPhrase(false)} />}
      </div>
    </aside>
  );
}
/** UC-07: chọn từ đầu và từ cuối trong câu để lưu cả cụm. */
function Phrase({ sentence, word, segmentId, onDone }: { sentence: string; word: string; segmentId?: number; onDone: () => void }) {
  const { toast } = useApp(), parts = useMemo(() => sentence.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [], [sentence]), at = Math.max(0, parts.findIndex((p) => p.toLowerCase() === word.toLowerCase()));
  const [from, setFrom] = useState(at), [to, setTo] = useState(at), [half, setHalf] = useState(false), [meaning, setMeaning] = useState(""), [busy, setBusy] = useState(false), text = parts.slice(from, to + 1).join(" ").toLowerCase();
  const pick = (k: number) => { if (half) { setFrom(Math.min(from, k)); setTo(Math.max(from, k)); setHalf(false); } else { setFrom(k); setTo(k); setHalf(true); } };
  return <form className="stack-s wcheck" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await call("/api/words", { word: text, segmentId, meaning: meaning.trim() }); toast(`Đã lưu “${text}” vào kho từ`); onDone(); } catch (x) { toast((x as Error).message, true); } setBusy(false); }}>
    <p className="t-small">Bấm từ đầu rồi từ cuối của cụm.</p><div className="phrase" lang="en">{parts.map((p, k) => <button type="button" key={k} className={`btn btn--sm ${k >= from && k <= to ? "btn--accent" : "btn--link"}`} aria-pressed={k >= from && k <= to} onClick={() => pick(k)}>{p}</button>)}</div>
    <input className="input" value={meaning} maxLength={400} onChange={(e) => setMeaning(e.target.value)} placeholder="Nghĩa của cụm từ" aria-label="Nghĩa của cụm từ" required />
    <button className="btn btn--primary btn--sm" style={{ justifySelf: "start" }} disabled={busy || to <= from || text.length > 60 || !meaning.trim()}>{to <= from ? "Chọn ít nhất 2 từ" : text.length > 60 ? "Cụm quá dài" : `Lưu “${text}”`}</button></form>;
}
