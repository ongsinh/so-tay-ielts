import { Check } from "lucide-react";
import Link from "next/link";
import { setTheme, type SetCard } from "@/lib/vocab/server";
export function SetTile({ s }: { s: SetCard }) {
  const pct = Math.round((s.learned / s.words) * 100);
  return <Link href={`/tu-vung/bo/${s.slug}`} className={`card card--dots topic settile theme-${setTheme(s.grp)}`}><span className="row between"><span className="chip">{s.cefr}</span>{pct === 100 ? <span className="chip chip--success"><Check />Xong</span> : <span className="t-small num">{s.words} từ</span>}</span>
    <b className="t-title">{s.name}</b><span className="t-small settile__p" lang="en">{s.peek.join(", ")}…</span>{s.learned > 0 && <span className="stack-s" style={{ gap: 5, marginTop: "auto" }}><span className="t-small num">{s.learned}/{s.words} từ đã học</span><span className="progress progress--accent"><span className="progress__bar" style={{ width: `${pct}%`, display: "block" }} /></span></span>}</Link>;
}
