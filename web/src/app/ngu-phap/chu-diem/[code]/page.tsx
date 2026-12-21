import { ArrowLeft, Dumbbell, Lock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelChip, Theory } from "@/components/grammar/Theory";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { kpList, mastery, prefs, topicB2Open, topicList } from "@/lib/grammar/server";
export const metadata = { title: "Chủ điểm ngữ pháp" };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params, user = await requireUser(`/ngu-phap/chu-diem/${code}`);
  const [topics, all, m, pf, lessons] = await Promise.all([topicList(), kpList(), mastery(user.id), prefs(user.id), q<{ id: string; name_vi: string }>("select id,name_vi from g_lessons where exists(select 1 from unnest(kps) k where k like $1||'.%') order by track,unit", [code])]);
  const t = topics.find((x) => x.code === code); if (!t) notFound();
  const kps = all.filter((k) => k.topic === code), open = user.role === "admin" || topicB2Open(code, all, m, pf.mastered), b1 = kps.some((k) => k.levels.includes("B1")), b2 = kps.some((k) => k.levels.includes("B2"));
  return <Shell user={user} active="/ngu-phap" theme="mint"><div className="stack">
    <header className="page-header"><div className="row"><Link href="/ngu-phap?tab=chu-diem" className="btn btn--icon" aria-label="Về danh sách chủ điểm"><ArrowLeft size={19} /></Link><div className="grow"><h1 className="t-h1">{t.name_vi}</h1><p className="t-small" lang="en">{code} · {t.name_en}</p></div></div>{t.ielts && <p><span className="t-note">Dùng trong IELTS</span> {t.ielts}</p>}</header>
    <div className="lesson"><aside className="lesson__side stack">
      <section className="card stack-s"><h2 className="t-h3">Luyện chủ điểm</h2>{b1 && <Link href={`/ngu-phap/lam/topic/${code}:B1`} className="btn btn--primary"><Dumbbell size={17} />Luyện 10 câu B1</Link>}{b2 && (open ? <Link href={`/ngu-phap/lam/topic/${code}:B2`} className="btn btn--accent"><Dumbbell size={17} />Luyện 10 câu B2</Link> : <p className="msg msg--info row"><Lock size={17} style={{ flex: "none" }} />Phần B2 mở khi các phần B1 của chủ điểm này đạt trung bình từ 60%.</p>)}</section>
      <nav className="card stack-s" aria-label="Mục lục"><h2 className="t-h3">Nội dung</h2><ol className="toc">{kps.map((k) => <li key={k.code}><a href={`#${k.code}`}><span className="dot" />{k.title}</a></li>)}</ol></nav>
      <section className="card stack-s"><h2 className="t-h3">Bài học liên quan</h2><div className="row wrap">{lessons.map((l) => <Link key={l.id} href={`/ngu-phap/bai/${l.id}`} className="chip" title={l.name_vi}>{l.id}</Link>)}</div></section></aside>
      <div className="stack">{kps.map((k) => { const s = m.get(k.code); return <Theory key={k.code} kp={k} badge={<LevelChip level={s?.level ?? "new"} score={s?.score} />}><div><Link href={`/ngu-phap/lam/kp/${k.code}`} className="btn btn--outline btn--sm">Kiểm tra nhanh 3 câu</Link></div></Theory>; })}</div></div>
  </div></Shell>;
}
