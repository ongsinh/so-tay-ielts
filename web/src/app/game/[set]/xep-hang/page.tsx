import { ArrowLeft, Trophy } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { fmtClock, GAMES } from "@/lib/game/meta";
import { board, setInfo } from "@/lib/game/server";
export const metadata = { title: "Bảng xếp hạng tuần" };
type P = { params: Promise<{ set: string }>; searchParams: Promise<{ g?: string }> };
export default async function Page({ params, searchParams }: P) {
  const [{ set: id }, sp] = await Promise.all([params, searchParams]);
  const u = await requireUser(`/game/${id}/xep-hang`), set = /^(B1|B2|C)-\d{2}$/.test(id) ? await setInfo(id) : null;
  if (!set || set.status !== "published") notFound();
  const g = GAMES.some((x) => x.g === Number(sp.g)) ? Number(sp.g) : 1, rows = await board(id, g, u.id), me = rows.find((r) => r.me);
  return <Shell user={u} active="/game" theme="sky"><div className="stack">
    <Link href={`/game?chang=${id}`} className="btn btn--link" style={{ alignSelf: "flex-start" }}><ArrowLeft size={18} />Về sảnh game</Link>
    <header><span className="t-note">{set.id} · Unit {set.units}</span><h1 className="t-display">Bảng xếp hạng tuần</h1><p>{set.topic_en} ({set.topic_vi}). Mỗi người lấy lượt tốt nhất trong tuần: điểm cao hơn xếp trên, bằng điểm thì ai nhanh hơn xếp trên. Lượt bỏ dở không được tính.</p></header>
    <nav className="filters" aria-label="Chọn game">{GAMES.map((x) => <Link key={x.g} href={`/game/${id}/xep-hang?g=${x.g}`} className={`btn btn--sm ${x.g === g ? "btn--primary" : "btn--soft"}`} aria-current={x.g === g ? "page" : undefined}>{x.name}</Link>)}</nav>
    <section className="card">{rows.length ? <table className="gm-board"><thead><tr><th>Hạng</th><th>Học viên</th><th>Điểm</th><th>Thời gian</th></tr></thead><tbody>
      {rows.map((r, i) => <tr key={i} className={r.me ? "is-me" : ""}><td className="num">{r.rank <= 3 ? <Trophy size={16} className={`gm-medal gm-medal--${r.rank}`} /> : null}{r.rank}</td><td>{r.me ? `${r.name} (bạn)` : r.name}</td><td className="num"><b>{r.score}</b></td><td className="num">{fmtClock(r.seconds)}</td></tr>)}
    </tbody></table> : <div className="empty"><p className="t-h3">Tuần này chưa có ai chơi game này</p><p>Chơi một lượt để mở hàng cho bảng xếp hạng.</p></div>}
      {!me && rows.length > 0 && <p className="t-small">Bạn chưa có lượt nào trong tuần này ở game này.</p>}</section>
  </div></Shell>;
}
