import { Gamepad2, BookMarked, Eye, EyeOff, GraduationCap, Pencil, Star, Users } from "lucide-react";
import Link from "next/link";
import { geminiEnabled } from "@/lib/gemini";
import { AddVideo } from "@/components/MyVideos";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { fmtTime } from "@/lib/text";
import { reviewVideo, toggleVideo } from "./actions";
export const metadata = { title: "Quản trị nội dung" };
export default async function Page() {
  const user = await requireAdmin();
  const [s, pending, videos] = await Promise.all([
    one("select (select count(*) from users) users,(select count(*) from videos where kind='library') lib,(select count(*) from videos where kind='user') mine,(select count(*) from video_requests where status='error' and created_at>now()-interval '7 days') errs"),
    q("select v.id,v.slug,v.title_en,v.channel_name,v.duration_sec,v.cefr,u.name from videos v join users u on u.id=v.owner_id where v.review='pending' and v.expires_at>now() order by v.created_at"),
    q("select v.id,v.slug,v.title_en,v.channel_name,v.cefr,v.featured,v.hidden,(select count(*) from segments x where x.video_id=v.id) segs,(select count(*) from quiz_questions x where x.video_id=v.id) quiz from videos v where kind='library' order by v.id desc limit 500"),
  ]);
  const tiles: [number, string][] = [[s.users, "tài khoản"], [s.lib, "video thư viện"], [s.mine, "video người dùng"], [s.errs, "lượt thêm lỗi (7 ngày)"]];
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row wrap"><h1 className="t-display grow">Quản trị nội dung</h1><Link href="/quan-tri/tai-khoan" className="btn btn--soft btn--sm"><Users size={17} />Tài khoản</Link><Link href="/quan-tri/ngu-phap" className="btn btn--soft btn--sm"><GraduationCap size={17} />Nội dung ngữ pháp</Link><Link href="/quan-tri/tu-vung" className="btn btn--soft btn--sm"><BookMarked size={17} />Nội dung từ vựng</Link><Link href="/quan-tri/game" className="btn btn--soft btn--sm"><Gamepad2 size={17} />Nội dung game</Link></div></header>
    <section className="tiles">{tiles.map(([n, l]) => <div key={l} className="tile"><b className="num">{n}</b><span className="t-small">{l}</span></div>)}</section>
    <section className="card stack-s"><h2 className="t-h2">Chờ duyệt ({pending.length}).</h2>{pending.length ? <ul className="list">{pending.map((v) => <li key={v.id}><div className="grow"><Link href={`/video/${v.slug}?mode=chill`}><b>{v.title_en}</b></Link><p className="t-small">{v.channel_name} · {fmtTime(v.duration_sec)} · {v.cefr} · {v.name} đề xuất</p></div><Link className="btn btn--outline btn--sm" href={`/quan-tri/video/${v.id}`}>Sửa</Link><form action={reviewVideo} className="row"><input type="hidden" name="id" value={v.id} /><button className="btn btn--soft btn--sm" name="ok" value="0">Từ chối</button><button className="btn btn--accent btn--sm" name="ok" value="1">Duyệt</button></form></li>)}</ul> : <p>Không có video nào chờ duyệt.</p>}</section>
    <section className="card stack-s"><h2 className="t-h2">Thêm video vào thư viện.</h2><AddVideo auto={geminiEnabled()} left={99} asLibrary /></section>
    <section className="card stack-s"><h2 className="t-h2">Thư viện chung.</h2><div className="scroll"><table className="tb"><thead><tr><th>Video</th><th>Kênh</th><th>CEFR</th><th>Câu</th><th>Quiz</th><th><span className="sr">Thao tác</span></th></tr></thead><tbody>{videos.map((v) => <tr key={v.id}><td><Link href={`/video/${v.slug}`}><b>{v.title_en}</b></Link>{v.hidden && <span className="chip chip--warning" style={{ marginLeft: 6 }}>Đang ẩn</span>}</td><td>{v.channel_name}</td><td>{v.cefr}</td><td className="num">{v.segs}</td><td className="num">{v.quiz}/5</td><td><div className="row" style={{ gap: 4 }}>
      <form action={toggleVideo}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="col" value="featured" /><button className="btn btn--icon" aria-label={v.featured ? "Bỏ nổi bật" : "Đặt nổi bật"} title={v.featured ? "Bỏ nổi bật" : "Đặt nổi bật"}><Star size={17} fill={v.featured ? "var(--accent)" : "none"} /></button></form>
      <form action={toggleVideo}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="col" value="hidden" /><button className="btn btn--icon" aria-label={v.hidden ? "Hiện video" : "Ẩn video"} title={v.hidden ? "Hiện video" : "Ẩn video"}>{v.hidden ? <EyeOff size={17} /> : <Eye size={17} />}</button></form>
      <Link className="btn btn--icon" aria-label="Sửa nội dung" title="Sửa nội dung" href={`/quan-tri/video/${v.id}`}><Pencil size={17} /></Link></div></td></tr>)}</tbody></table></div></section>
  </div></Shell>;
}
