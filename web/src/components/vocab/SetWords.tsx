"use client";
import { ChevronDown, EyeOff, Eye, Star } from "lucide-react";
import { useState } from "react";
import { call } from "@/lib/client";
import type { SetWord } from "@/lib/vocab/server";
import { useApp } from "../ClientRoot";
import { Ipa, LevelChip, WordBody } from "./ui";
export function SetWords({ words, guest }: { words: SetWord[]; guest: boolean }) {
  const { toast } = useApp(), [saved, setSaved] = useState(() => new Set(words.filter((w) => w.saved).map((w) => w.word))), [hide, setHide] = useState(false), [peek, setPeek] = useState<Set<number>>(new Set()), [open, setOpen] = useState<number | null>(null);
  async function star(w: SetWord) { const had = saved.has(w.word); try { await call("/api/words", { word: w.word, remove: had }); setSaved((s) => { const n = new Set(s); if (had) n.delete(w.word); else n.add(w.word); return n; }); toast(had ? `Đã bỏ “${w.word}” khỏi kho từ` : `Đã lưu “${w.word}” vào kho từ`, false, had ? { label: "Hoàn tác", run: () => void star2(w) } : undefined); } catch (e) { toast((e as Error).message, true); } }
  async function star2(w: SetWord) { try { await call("/api/words", { word: w.word }); setSaved((s) => new Set(s).add(w.word)); toast("Đã khôi phục, lịch ôn giữ nguyên."); } catch (e) { toast((e as Error).message, true); } }
  return <section className="stack-s"><div className="row between"><h2 className="t-h2">Các từ trong bộ</h2><button className="btn btn--soft btn--sm" aria-pressed={hide} onClick={() => { setHide(!hide); setPeek(new Set()); }}>{hide ? <Eye size={17} /> : <EyeOff size={17} />}{hide ? "Hiện nghĩa" : "Che nghĩa để tự kiểm tra"}</button></div>
    <ul className="wcards">{words.map((w) => { const covered = hide && !peek.has(w.id), more = w.collocations.length + w.synonyms.length + w.family.length > 0; return <li key={w.id} className="card wcard"><div className="row between" style={{ alignItems: "flex-start" }}><div><h3 className="vocab__w" lang="en">{w.word}</h3><Ipa w={w} /></div>{!guest && <button className="btn btn--icon" aria-label={saved.has(w.word) ? `Bỏ lưu ${w.word}` : `Lưu ${w.word}`} aria-pressed={saved.has(w.word)} onClick={() => star(w)}><Star size={18} fill={saved.has(w.word) ? "var(--accent)" : "none"} color={saved.has(w.word) ? "var(--accent)" : "currentColor"} /></button>}</div>
      {covered ? <button className="btn btn--soft btn--sm" style={{ justifySelf: "start" }} onClick={() => setPeek((s) => new Set(s).add(w.id))}>Xem nghĩa</button> : <p>{w.pos && <span className="t-small">{w.pos} </span>}<b>{w.meaning}</b></p>}
      {open === w.id || !more ? <WordBody w={covered ? { ...w, example_vi: "" } : w} /> : <><p className="t-small" lang="en">{w.example}</p><button className="btn btn--link wcard__m" onClick={() => setOpen(w.id)}>Cụm từ, đồng nghĩa<ChevronDown size={16} /></button></>}
      {w.box !== null && w.box > 0 && <LevelChip box={w.box} />}</li>; })}</ul></section>;
}
