"use client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { libUrl, type Params } from "@/lib/liburl";
import { Dialog } from "./ClientRoot";

export function SearchBox({ params }: { params: Params }) {
  const r = useRouter();
  return <form className="field search" role="search" onSubmit={(e) => { e.preventDefault(); r.push(libUrl({ ...params, q: String(new FormData(e.currentTarget).get("q") ?? "").trim() })); }}>
    <Search className="field__icon" /><input className="input" name="q" key={params.q} defaultValue={params.q} placeholder="Tìm video, kênh…" aria-label="Tìm video, kênh" enterKeyHint="search" /></form>;
}
export function FilterButton({ topics, params }: { topics: { slug: string; name: string; grp: string; n: number }[]; params: Params }) {
  const r = useRouter(), [open, setOpen] = useState(false), [level, setLevel] = useState(""), [sel, setSel] = useState<string[]>([]);
  const n = (params.level ? 1 : 0) + (params.topic ? params.topic.split(",").length : 0);
  return <>
    <button type="button" className="btn btn--outline btn--sm" onClick={() => { setLevel(params.level ?? ""); setSel(params.topic ? params.topic.split(",") : []); setOpen(true); }}><SlidersHorizontal size={17} />Chủ đề & độ khó{n > 0 && <span className="count">{n}</span>}</button>
    <Dialog open={open} onClose={() => setOpen(false)} title="Chọn chủ đề & độ khó" wide>
      <div className="stack theme-pink">
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend className="t-h3" style={{ marginBottom: 10 }}>Độ khó</legend><div className="filters">{[["", "Tất cả", ""], ["A", "A1–A2", "Band 2.0–3.5"], ["B", "B1–B2", "Band 4.0–6.5"], ["C", "C1–C2", "Band 7.0–9.0"]].map(([k, l, b]) => <label key={k} className="pick"><input type="radio" name="lv" checked={level === k} onChange={() => setLevel(k)} /><span>{l} <small>{b}</small></span></label>)}</div></fieldset>
        {[...new Set(topics.map((t) => t.grp))].map((g) => <fieldset key={g} style={{ border: 0, padding: 0, margin: 0 }}><legend className="t-h3" style={{ marginBottom: 10 }}>{g}</legend><div className="filters">{topics.filter((t) => t.grp === g).map((t) => <label key={t.slug} className="pick"><input type="checkbox" checked={sel.includes(t.slug)} onChange={() => setSel((s) => (s.includes(t.slug) ? s.filter((x) => x !== t.slug) : [...s, t.slug]))} /><span>{t.name} <small>{t.n}</small></span></label>)}</div></fieldset>)}
      </div>
      <div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={() => { setLevel(""); setSel([]); }}><X size={17} />Xoá hết bộ lọc</button><button type="button" className="btn btn--primary" onClick={() => { setOpen(false); r.push(libUrl({ ...params, level, topic: sel.join(",") })); }}>Xem video</button></div>
    </Dialog>
  </>;
}
