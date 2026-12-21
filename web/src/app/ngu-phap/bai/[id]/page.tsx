import { ArrowLeft, ArrowRight, Check, Layers, Lock, Zap } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TheoryDone, VocabTabs } from "@/components/grammar/Study";
import { LevelChip, STATUS, Theory } from "@/components/grammar/Theory";
import { Shell } from "@/components/Shell";
import { getUser, requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { lesson, mastery } from "@/lib/grammar/server";
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P) { return { title: `Bài ${(await params).id}` }; }
/** Khách được xem thử bài đầu của mỗi lộ trình. */
const SAMPLE = ["B1-U1", "B2-U1"];

export default async function Page({ params }: P) {
  const { id } = await params, user = SAMPLE.includes(id) ? await getUser() : await requireUser(`/ngu-phap/bai/${id}`);
  const l = await lesson(user, id); if (!l) notFound();
  const [m, saved] = await Promise.all([user ? mastery(user.id) : null, user && l.kind === "V" ? q<{ word: string }>("select word from saved_words where user_id=$1 and deleted_at is null and word=any($2)", [user.id, l.entries.map((e) => e.term)]) : []]);
  const locked = l.status === "locked", [name, cls] = STATUS[l.status], left = l.kps.filter((k) => !l.theory.includes(k.code)).length;
  return <Shell user={user} active="/ngu-phap" theme={l.kind === "G" ? "mint" : "lavender"}><div className="stack">
    <header className="page-header"><div className="row wrap"><Link href={`/ngu-phap?tab=${l.kind === "V" ? "tu-vung" : l.track.toLowerCase()}`} className="btn btn--icon" aria-label="Về danh sách bài"><ArrowLeft size={19} /></Link><div className="grow"><h1 className="t-h1">{l.name_vi}</h1><p className="t-small" lang="en">{l.id} · {l.name_en}</p></div><span className="chip chip--level">{l.track}</span>{user && <span className={`chip ${cls}`}>{name}{l.percent > 0 && ` ${l.percent}%`}</span>}</div>{l.goal && <p>{l.goal}</p>}</header>
    {locked ? <section className="card empty"><Lock size={30} /><p className="t-h3">Bài này chưa mở</p><p>Đạt từ 60% ở {l.prev?.id} để mở, hoặc làm bài học vượt 10 câu và đạt từ 80%.</p><div className="row wrap">{l.prev && <Link href={`/ngu-phap/bai/${l.prev.id}`} className="btn btn--soft">Sang {l.prev.id}</Link>}<Link href={`/ngu-phap/lam/skip/${l.id}`} className="btn btn--primary"><Zap size={17} />Học vượt</Link></div></section>
      : <div className="lesson">
        <aside className="lesson__side stack">
          {l.kps.length > 0 && <nav className="card stack-s" aria-label="Mục lục lý thuyết"><h2 className="t-h3">Lý thuyết</h2><ol className="toc">{l.kps.map((k) => <li key={k.code}><a href={`#${k.code}`}>{l.theory.includes(k.code) ? <Check size={16} aria-label="Đã học" /> : <span className="dot" />}{k.title}</a></li>)}</ol></nav>}
          <section className="card stack-s" id="luyen-tap"><h2 className="t-h3">Luyện tập</h2>{user ? <ul className="stack-s">{l.list.map((e) => <li key={e.id}><Link href={`/ngu-phap/lam/exercise/${e.id}`} className="exo"><b className="exo__l">{e.label}</b><span className="grow">{e.title}<span className="t-small unit__en">{e.draft > 0 ? `Đang làm ${e.draft}/${e.n} câu` : `${e.n} câu`}</span></span>{e.best !== null && <span className={`chip ${e.best >= 80 ? "chip--success" : "chip--warning"}`} title={`Lần gần nhất ${e.last}%`}>{e.best}%</span>}</Link></li>)}</ul> : <><p className="t-small">{l.list.length} bài luyện, {l.total} câu. Đăng nhập để làm bài và được chấm ngay.</p><Link href={`/auth/login?redirect=/ngu-phap/bai/${l.id}`} className="btn btn--primary">Đăng nhập để luyện</Link></>}
            {user && l.kind === "G" && left > 0 && l.done >= l.exercises && <p className="msg msg--info">Còn {left} phần lý thuyết chưa đánh dấu đã học.</p>}</section>
          {l.kind === "V" && user && <Link href={`/ngu-phap/on-the?chu-de=${l.vocab}`} className="btn btn--accent"><Layers size={18} />Học thẻ chủ đề này</Link>}
        </aside>
        <div className="stack">
          {l.kind === "V" ? <VocabTabs entries={l.entries} saved={saved.map((s) => s.word)} guest={!user} /> : l.kps.map((k, i) => { const s = m?.get(k.code); return <Theory key={k.code} kp={k} only={l.track === "B1" ? "B1" : undefined} badge={s && <LevelChip level={s.level} score={s.score} />}>{user && <div className="row wrap"><Link href={`/ngu-phap/lam/kp/${k.code}`} className="btn btn--outline btn--sm">Kiểm tra nhanh 3 câu</Link><TheoryDone lesson={l.id} kp={k.code} done={l.theory.includes(k.code)} nextId={l.kps[i + 1]?.code ?? "luyen-tap"} /></div>}</Theory>; })}
          <div className="row between wrap">{l.prev ? <Link href={`/ngu-phap/bai/${l.prev.id}`} className="btn btn--soft"><ArrowLeft size={17} />{l.prev.id}</Link> : <span />}{l.list[0] && user && <Link href={`/ngu-phap/lam/exercise/${(l.list.find((e) => e.best === null) ?? l.list[0]).id}`} className="btn btn--primary">Bắt đầu luyện tập<ArrowRight size={18} /></Link>}{l.next ? <Link href={`/ngu-phap/bai/${l.next.id}`} className="btn btn--soft">{l.next.id}<ArrowRight size={17} /></Link> : <span />}</div>
        </div></div>}
  </div></Shell>;
}
