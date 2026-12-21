import { ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { TYPE_NAME } from "@/lib/grammar/parse";
import { mistakes, roadmap, topicList } from "@/lib/grammar/server";
export const metadata = { title: "Sổ lỗi sai" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser("/ngu-phap/loi-sai"), s = await searchParams;
  const topic = /^(G\d\d|V[12]-\d\d)$/.test(s.chude ?? "") ? s.chude! : "", type = /^Q\d\d$/.test(s.dang ?? "") ? s.dang! : "", days = [7, 30, 3650].includes(Number(s.ngay)) ? Number(s.ngay) : 3650, done = s.xong === "1";
  const [list, topics, r] = await Promise.all([mistakes(user.id, { topic, type, days, done }), topicList(), roadmap(user)]);
  return <Shell user={user} active="/ngu-phap" theme="mint"><div className="stack">
    <header className="page-header"><div className="row wrap"><Link href="/ngu-phap" className="btn btn--icon" aria-label="Quay lại"><ArrowLeft size={19} /></Link><h1 className="t-display grow">Sổ lỗi sai</h1>{!done && list.length > 0 && <Link href={`/ngu-phap/lam/mistakes/${topic || "all"}?lai=1`} className="btn btn--primary"><RotateCcw size={17} />Luyện lại câu sai</Link>}</div></header>
    <form className="filters"><label className="sr" htmlFor="chude">Chủ điểm</label><select id="chude" name="chude" defaultValue={topic} className="input select" style={{ width: "auto", maxWidth: 260 }}><option value="">Mọi chủ điểm</option><optgroup label="Ngữ pháp">{topics.map((t) => <option key={t.code} value={t.code}>{t.code} · {t.name_vi}</option>)}</optgroup><optgroup label="Từ vựng">{r.lessons.filter((l) => l.vocab).map((l) => <option key={l.vocab} value={l.vocab!}>{l.vocab} · {l.name_vi}</option>)}</optgroup></select>
      <label className="sr" htmlFor="dang">Dạng câu</label><select id="dang" name="dang" defaultValue={type} className="input select" style={{ width: "auto", maxWidth: 240 }}><option value="">Mọi dạng câu</option>{Object.entries(TYPE_NAME).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select>
      <label className="sr" htmlFor="ngay">Thời gian</label><select id="ngay" name="ngay" defaultValue={String(days)} className="input select" style={{ width: "auto" }}><option value="3650">Mọi lúc</option><option value="7">7 ngày qua</option><option value="30">30 ngày qua</option></select>
      <label className="sr" htmlFor="xong">Trạng thái</label><select id="xong" name="xong" defaultValue={done ? "1" : "0"} className="input select" style={{ width: "auto" }}><option value="0">Chưa sửa được</option><option value="1">Đã làm đúng lại</option></select><button className="btn btn--soft btn--sm">Lọc</button></form>
    <section className="card">{list.length ? <ul className="list">{list.map((x) => <li key={x.id} style={{ alignItems: "flex-start" }}><div className="grow stack-s" style={{ gap: 4 }}><p lang="en">{x.question}</p><p className="t-small">Bạn trả lời: <s lang="en">{x.given || "bỏ trống"}</s></p><p>Đáp án: <b lang="en">{x.solution.join(" hoặc ")}</b></p><p className="t-small">{x.explanation}</p><div className="row wrap">{x.kps.map((k) => <Link key={k} className="chip" href={k[0] === "G" ? `/ngu-phap/chu-diem/${k.split(".")[0]}#${k}` : `/ngu-phap/bai/${r.lessons.find((l) => l.vocab === k)?.id}`}>{k}</Link>)}<span className="t-small">{TYPE_NAME[x.type][0]} · sai {x.times} lần</span></div></div></li>)}</ul> : <div className="empty"><p className="t-h3">{done ? "Chưa có câu nào được sửa" : "Không có câu sai nào ở đây"}</p><p>Câu làm sai sẽ tự vào sổ, và rời sổ khi bạn làm đúng lại.</p><Link href="/ngu-phap" className="btn btn--primary">Về trang ngữ pháp</Link></div>}</section>
    {list.length === 100 && <p className="t-small">Đang hiện 100 câu gần nhất. Dùng bộ lọc để xem các câu khác.</p>}
  </div></Shell>;
}
