import "../../game/game.css";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { one } from "@/lib/db";
import { adminMaps, adminSets } from "@/lib/game/server";
import { toggleMapForm, toggleSetForm } from "./actions";
export const metadata = { title: "Quản trị game" };
export default async function Page() {
  const user = await requireAdmin(), [sets, maps, c] = await Promise.all([adminSets(), adminMaps(), one("select count(*)::int plays,count(distinct user_id)::int players,count(*) filter (where status='active' and deadline>now())::int live from gm_sessions")]);
  const tiles: [number, string][] = [[sets.filter((s) => s.status === "published").length, "chặng đang mở"], [maps.filter((m) => m.status === "published").length, "bản đồ đang dùng"], [c.plays, "lượt chơi"], [c.players, "người chơi"], [c.live, "lượt đang chơi"]];
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row"><Link href="/quan-tri" className="btn btn--icon" aria-label="Về trang quản trị"><ArrowLeft size={19} /></Link><h1 className="t-display grow">Nội dung game</h1></div></header>
    <section className="tiles">{tiles.map(([n, l]) => <div key={l} className="tile"><b className="num">{n.toLocaleString("vi-VN")}</b><span className="t-small">{l}</span></div>)}</section>
    <p className="t-small">Nội dung 41 chặng nạp từ file <code>db/content/game/destination.json</code> (G1, G2, G3, G6) và <code>game-5-6-8.json</code> (G5, G8) bằng lệnh <code>npm run db:seed:game</code>; lệnh này kiểm tra số mục, trùng nghĩa, mẫu câu, số mảnh câu ghép, quy tắc từ thừa chữ cái và bản đồ trước khi nạp. Ở đây bạn ẩn hoặc hiện từng chặng và bản đồ.</p>
    <section className="card stack-s"><h2 className="t-h2">Các chặng</h2><div className="scroll"><table className="tb"><thead><tr><th>Mã</th><th>Chủ đề</th><th>Unit</th><th>Câu ghép</th><th>Từ thừa chữ</th><th>Lượt chơi</th><th>Người chơi</th><th><span className="sr">Thao tác</span></th></tr></thead><tbody>{sets.map((s) => <tr key={s.id}>
      <td className="num">{s.id}</td><td><b>{s.topic_en}</b>{s.status !== "published" && <span className="chip chip--warning" style={{ marginLeft: 6 }}>Đang ẩn</span>}<br /><span className="t-small">{s.topic_vi}</span></td><td>{s.units}</td><td className="num">{s.n5}</td><td className="num">{s.n8}</td><td className="num">{s.plays}</td><td className="num">{s.players}</td>
      <td><form action={toggleSetForm}><input type="hidden" name="id" value={s.id} /><button className="btn btn--icon" aria-label={`${s.status === "published" ? "Ẩn" : "Hiện"} chặng ${s.id}`}>{s.status === "published" ? <Eye size={17} /> : <EyeOff size={17} />}</button></form></td></tr>)}</tbody></table></div></section>
    <section className="card stack-s"><h2 className="t-h2">Bản đồ Giúp Gấu lấy mật</h2><div className="gm-maps">{maps.map((m) => <div key={m.id} className={`gm-map ${m.status !== "published" ? "is-off" : ""}`}>
      <div className="gm-map__grid" aria-label={`Bản đồ ${m.id}`}>{m.rows.join("").split("").map((ch, i) => <span key={i} className={`gm-map__c gm-map__c--${ch === "#" ? "s" : ch === "?" ? "q" : ch === "S" ? "a" : ch === "H" ? "h" : "g"}`} />)}</div>
      <form action={toggleMapForm} className="row between"><b className="t-small">{m.id}{m.status !== "published" ? " · ẩn" : ""}</b><input type="hidden" name="id" value={m.id} /><button className="btn btn--icon btn--sm" aria-label={`${m.status === "published" ? "Ẩn" : "Hiện"} ${m.id}`}>{m.status === "published" ? <Eye size={16} /> : <EyeOff size={16} />}</button></form>
    </div>)}</div></section>
  </div></Shell>;
}
