"use client";
import { Search, Star, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { call, speak } from "@/lib/client";
import { useApp } from "./ClientRoot";
export function DictSearch({ word }: { word: string }) {
  const r = useRouter(), [v, setV] = useState(word), [list, setList] = useState<string[]>([]);
  useEffect(() => { if (v.trim().length < 2) { setList([]); return; } const t = setTimeout(() => call<{ words: string[] }>(`/api/dictionary?goiy=${encodeURIComponent(v.trim())}`).then((x) => setList(x.words)).catch(() => {}), 200); return () => clearTimeout(t); }, [v]);
  return <form role="search" className="row" style={{ flex: "1 1 260px" }} onSubmit={(e) => { e.preventDefault(); if (v.trim()) r.push(`/tu-dien?q=${encodeURIComponent(v.trim())}`); }}><div className="field grow"><Search className="field__icon" /><input className="input" list="goi-y" value={v} onChange={(e) => setV(e.target.value)} placeholder="Nhập từ tiếng Anh…" aria-label="Từ cần tra" autoCapitalize="off" spellCheck={false} /><datalist id="goi-y">{list.map((w) => <option key={w} value={w} />)}</datalist></div><button className="btn btn--primary btn--sm">Tra từ</button></form>;
}
export function WordActions({ word, saved }: { word: string; saved: boolean }) {
  const { toast } = useApp(), [s, setS] = useState(saved);
  return <span className="row" style={{ gap: 6 }}><button className="btn btn--icon" aria-label="Nghe phát âm" onClick={() => speak(word)}><Volume2 size={19} /></button><button className="btn btn--outline" aria-pressed={s} onClick={async () => { try { const x = await call<{ saved: boolean }>("/api/words", { word, remove: s }); setS(x.saved); toast(x.saved ? "Đã lưu vào kho từ." : "Đã bỏ khỏi kho từ."); } catch (e) { toast((e as Error).message, true); } }}><Star size={18} fill={s ? "var(--accent)" : "none"} />{s ? "Đã lưu" : "Lưu từ"}</button></span>;
}
