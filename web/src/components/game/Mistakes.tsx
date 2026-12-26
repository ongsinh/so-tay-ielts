"use client";
import { Check } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/ClientRoot";
import { call } from "@/lib/client";

type M = { item_id: string; set_id: string; topic: string; kind: string; prompt: string; given: string; answer: string; explain: string; times: number; last_at: string };
const KIND: Record<string, string> = { vocab: "Từ vựng", grammar: "Ngữ pháp", q19: "Điền chữ cái", q07: "Gõ từ", order: "Xếp câu" };
export function MistakeList({ items }: { items: M[] }) {
  const [list, setList] = useState(items), { toast } = useApp();
  async function drop(id: string) {
    try { await call("/api/game/bo-loi", { item: id }); setList((l) => l.filter((x) => x.item_id !== id)); toast("Đã bỏ câu này khỏi sổ."); } catch (e) { toast((e as Error).message, true); }
  }
  if (!list.length) return <section className="card empty"><p className="t-h3">Sổ đang trống</p><p>Câu nào trả lời sai trong game sẽ hiện ở đây để bạn xem lại.</p></section>;
  return <ol className="stack-s gm-mis">{list.map((m) => <li key={m.item_id} className="card stack-s">
    <div className="row between wrap"><span className="t-small">{m.set_id} · {m.topic} · {KIND[m.kind] ?? m.kind}{m.times > 1 ? ` · sai ${m.times} lần` : ""}</span><button className="btn btn--soft btn--sm" onClick={() => drop(m.item_id)}><Check size={16} />Đã hiểu</button></div>
    <p lang="en"><b>{m.prompt}</b></p>
    <p>Bạn trả lời: <s>{m.given || "(bỏ trống)"}</s> · Đáp án: <b>{m.answer}</b></p>
    {m.explain && <p className="t-small">{m.explain}</p>}
  </li>)}</ol>;
}
