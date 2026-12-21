import { Check, CircleCheck, Lock, X } from "lucide-react";
import Link from "next/link";
import { LEVEL_NAME, type Level } from "@/lib/grammar/progress";
import type { KpRow, LessonRow } from "@/lib/grammar/server";

export const STATUS: Record<LessonRow["status"], [string, string]> = { locked: ["Chưa mở", ""], open: ["Sẵn sàng", ""], learning: ["Đang học", "chip--warning"], done: ["Hoàn thành", "chip--success"], master: ["Thành thạo", "chip--success"] };
export function LevelChip({ level, score }: { level: Level; score?: number }) {
  return <span className={`chip ${level === "master" ? "chip--success" : level === "fair" ? "chip--warning" : level === "learning" ? "chip--danger" : ""}`}>{level === "master" && <Check />}{LEVEL_NAME[level]}{level !== "new" && score !== undefined && ` ${score}%`}</span>;
}
/** Lý thuyết một điểm kiến thức: bảng cấu trúc, cách dùng kèm ví dụ, tín hiệu, lỗi hay gặp (BR-08). */
export function Theory({ kp, only, children, badge }: { kp: KpRow; only?: "B1" | "B2"; badge?: React.ReactNode; children?: React.ReactNode }) {
  const b = kp.body, uses = b.uses.filter((u) => only !== "B1" || !u.b2);
  return <article className="card stack theory" id={kp.code}>
    <header className="row wrap"><span className="chip chip--tag">{kp.code}</span><h2 className="t-h2 grow">{kp.title}</h2>{badge}</header>
    {b.table.length > 0 && <div className="scroll"><table className="tb tb--form"><thead><tr><th>Dạng</th><th>Cấu trúc</th><th>Ví dụ</th></tr></thead><tbody>{b.table.map((r) => <tr key={r.join()}><td><b>{r[0]}</b></td><td>{r[1]}</td><td lang="en"><i>{r[2]}</i></td></tr>)}</tbody></table></div>}
    {uses.length > 0 && <ul className="uses">{uses.map((u, i) => <li key={i}><p><b>{u.text}</b>{u.items && <>: <span lang="en">{u.items}</span></>}{u.b2 && <span className="chip chip--level" style={{ marginLeft: 8 }}>B2</span>}</p>{u.en && <p className="uses__en" lang="en">{u.en}</p>}{u.vi && <p className="t-small">{u.vi}</p>}</li>)}</ul>}
    {b.signals && <p><span className="t-note">Dấu hiệu</span> <span lang="en">{b.signals}</span></p>}
    {b.watch.length > 0 && <div className="watch">{b.watch.map((w) => <div key={w.wrong}><p className="miss--plain"><X size={17} aria-label="Sai" /><s lang="en">{w.wrong}</s></p><p className="hit"><Check size={17} aria-label="Đúng" /><b lang="en">{w.right}</b></p>{w.note && <p className="t-small">{w.note}</p>}</div>)}</div>}
    {children}
  </article>;
}
export function LessonItem({ l }: { l: LessonRow }) {
  const [name, cls] = STATUS[l.status], locked = l.status === "locked";
  return <li className={locked ? "is-locked" : ""}><Link href={`/ngu-phap/bai/${l.id}`} className="unit"><span className={`unit__no theme-${l.kind === "G" ? "mint" : "lavender"}`}>{locked ? <Lock size={17} aria-hidden /> : l.status === "done" || l.status === "master" ? <CircleCheck size={19} aria-hidden /> : l.unit}</span>
    <span className="grow"><b>{l.name_vi}</b><span className="t-small unit__en" lang="en">U{l.unit} · {l.name_en}</span></span>
    <span className="unit__meta"><span className={`chip ${cls}`}>{name}</span><span className="t-small num">{l.status === "locked" || l.percent === 0 ? `${l.total} câu` : `${l.percent}%`}</span></span></Link></li>;
}
