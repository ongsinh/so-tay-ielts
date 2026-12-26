import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { MODE_ICON } from "@/lib/icons";
import { MODES, type Mode } from "@/lib/text";
export const metadata = { title: "Bảng tin" };
const EXTRA: Record<string, string> = { grammar: "Ngữ pháp và từ vựng", "grammar-test": "kiểm tra ngữ pháp", vocab: "Từ vựng", game: "Game Destination" };
const ago = (d: Date) => { const s = (Date.now() - d.getTime()) / 1000; return s < 60 ? "vừa xong" : s < 3600 ? `${Math.floor(s / 60)} phút trước` : s < 86400 ? `${Math.floor(s / 3600)} giờ trước` : `${Math.floor(s / 86400)} ngày trước`; };
export default async function Page() {
  const user = await requireUser("/bang-tin");
  // Chỉ lộ tên tính năng và thời điểm, không lộ tên bài (BR-21)
  const feed = await q<{ id: number; feature: Mode; created_at: Date; name: string; me: boolean }>("select f.id,f.feature,f.created_at,u.name,u.id=$1 me from feed_events f join users u on u.id=f.user_id where (u.feed_public and u.locked_at is null) or u.id=$1 order by f.created_at desc limit 60", [user.id]);
  return <Shell user={user} active="/bang-tin" theme="peach"><div className="stack"><header className="page-header"><h1 className="t-display">Bảng tin</h1><p className="t-small">{user.feed_public ? "Hoạt động của bạn đang hiện với mọi người." : "Hoạt động của bạn chỉ mình bạn thấy."} <Link href="/ho-so"><b>Đổi quyền riêng tư</b></Link></p></header>
    <section className="card">{feed.length ? <ul className="list">{feed.map((f) => { const m = MODES.find((x) => x.id === f.feature), I = MODE_ICON[f.feature] ?? GraduationCap; return <li key={f.id}><span className="rail__icon" style={{ flex: "none" }}><I size={19} /></span><p className="grow"><b>{f.me ? "Bạn" : f.name}</b> vừa hoàn thành một bài <b>{m?.name ?? EXTRA[f.feature]}</b></p><time className="t-small" dateTime={f.created_at.toISOString()}>{ago(f.created_at)}</time></li>; })}</ul> : <div className="empty"><p className="t-h3">Chưa có hoạt động nào</p><p>Hoàn thành một bài để mở hàng cho bảng tin.</p><Link href="/video" className="btn btn--primary">Chọn video</Link></div>}</section></div></Shell>;
}
