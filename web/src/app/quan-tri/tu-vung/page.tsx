import { ArrowLeft, Eye, EyeOff, Pencil } from "lucide-react";
import Link from "next/link";
import { AdminForm } from "@/components/AdminForms";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { adminSets, vocabStats } from "@/lib/vocab/admin";
import { GROUPS } from "@/lib/vocab/server";
import { saveSetForm, toggleSetForm } from "./actions";
import { SetFields } from "./SetFields";
export const metadata = { title: "Quản trị từ vựng" };
export default async function Page() {
  const user = await requireAdmin(), [sets, c] = await Promise.all([adminSets(), vocabStats()]);
  const tiles: [number, string][] = [[c.sets, "bộ từ"], [c.words, "từ hệ thống"], [c.users, "người có kho từ"], [c.ai, "lượt AI hôm nay"], [c.push, "thiết bị bật nhắc"]];
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row"><Link href="/quan-tri" className="btn btn--icon" aria-label="Về trang quản trị"><ArrowLeft size={19} /></Link><h1 className="t-display grow">Nội dung từ vựng</h1></div></header>
    <section className="tiles">{tiles.map(([n, l]) => <div key={l} className="tile"><b className="num">{n.toLocaleString("vi-VN")}</b><span className="t-small">{l}</span></div>)}</section>
    <details className="card"><summary className="t-h3">Tạo bộ từ mới</summary><div style={{ marginTop: 14 }}><AdminForm action={saveSetForm} label="Tạo bộ từ"><SetFields /></AdminForm><p className="t-small" style={{ marginTop: 8 }}>Bộ mới ở trạng thái ẩn cho tới khi bạn bấm Hiện.</p></div></details>
    <section className="card stack-s"><h2 className="t-h2">Các bộ từ</h2><div className="scroll"><table className="tb"><thead><tr><th>Bộ từ</th><th>Nhóm</th><th>Trình độ</th><th>Số từ</th><th>Người học</th><th><span className="sr">Thao tác</span></th></tr></thead><tbody>{sets.map((s) => <tr key={s.id}><td><Link href={`/quan-tri/tu-vung/${s.id}`}><b>{s.name}</b></Link>{!s.published && <span className="chip chip--warning" style={{ marginLeft: 6 }}>Đang ẩn</span>}</td><td>{GROUPS.find((g) => g[0] === s.grp)?.[1] ?? s.grp}</td><td>{s.cefr}</td><td className="num">{s.words}</td><td className="num">{s.learners}</td>
      <td><div className="row" style={{ gap: 4 }}><form action={toggleSetForm}><input type="hidden" name="id" value={s.id} /><button className="btn btn--icon" aria-label={`${s.published ? "Ẩn" : "Hiện"} bộ ${s.name}`}>{s.published ? <Eye size={17} /> : <EyeOff size={17} />}</button></form><Link className="btn btn--icon" aria-label={`Sửa bộ ${s.name}`} href={`/quan-tri/tu-vung/${s.id}`}><Pencil size={17} /></Link></div></td></tr>)}</tbody></table></div></section>
  </div></Shell>;
}
