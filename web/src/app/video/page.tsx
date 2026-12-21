import { Clapperboard, FilePlus2, Languages, Layers, X } from "lucide-react";
import Link from "next/link";
import { FilterButton, SearchBox } from "@/components/Library";
import { geminiEnabled } from "@/lib/gemini";
import { libUrl, type Params } from "@/lib/liburl";
import { AddVideo, MyVideoCard } from "@/components/MyVideos";
import { Shell } from "@/components/Shell";
import { ModeCard, StartButton, Thumb, VideoCard } from "@/components/VideoCards";
import { requireUser, type User } from "@/lib/auth";
import { fmtTime, MODES, type Mode } from "@/lib/text";
import { libraryHome, listTopics, myVideos, PAGE, quotaLeft, recentVideos, searchVideos, type VideoCard as V } from "@/lib/videos";

export const metadata = { title: "Video luyện tập" };
type SP = Params & { view?: string; tab?: string; page?: string };
const THEMES = { dictation: "sky", shadowing: "peach", quiz: "mint", chill: "lavender" } as const;

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const raw = await searchParams, sp = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as SP;
  const user = await requireUser(sp.tab === "cua-toi" ? "/video?tab=cua-toi" : "/video");
  const tab = sp.tab === "cua-toi" ? "mine" : sp.view === "kho" || sp.q || sp.level || sp.topic || sp.channel ? "all" : "home";
  return <Shell user={user} active="/video" theme="pink"><div className="stack">{tab === "mine" ? <Mine user={user} /> : tab === "all" ? <All user={user} sp={sp} /> : <HomeTab user={user} />}</div></Shell>;
}
async function Header({ params, mine }: { params: Params; mine?: number }) {
  const topics = await listTopics();
  return <header className="page-header"><div className="row wrap"><h1 className="t-display grow">Video luyện tập</h1><SearchBox params={params} /><FilterButton topics={topics} params={params} /><Link href="/video?tab=cua-toi" className="btn btn--outline btn--sm"><FilePlus2 size={17} />Video của tôi{mine !== undefined && <span className="count">{mine}</span>}</Link></div></header>;
}
const Row = ({ title, list, all }: { title: string; list: V[]; all?: number }) => list.length > 0 && <section className="card"><div className="row between" style={{ marginBottom: 10 }}><h2 className="t-h2">{title}</h2>{all !== undefined && <Link href="/video?view=kho" className="btn btn--link">Xem tất cả ({all})</Link>}</div><div className="vrow">{list.map((v) => <VideoCard key={v.id} v={v} />)}</div></section>;

async function HomeTab({ user }: { user: User }) {
  const d = await libraryHome(user), c = d.cont;
  return <>
    <Header params={{}} mine={d.mine} />
    {c && <section className="card card--grid resume"><Thumb v={c.video} /><div className="stack-s" style={{ gap: 6 }}><span className="t-note">{c.mode ? "Nghe tiếp nhé" : "Gợi ý bắt đầu"}</span><h2 className="t-h1">{c.video.title_en}</h2><p>{c.video.title_vi}</p><p className="t-small">{c.video.channel} · {c.video.segs} câu</p>{c.mode && <div className="row"><div className="progress progress--accent grow"><div className="progress__bar" style={{ width: `${c.video.percent}%` }} /></div><b className="num">{c.video.percent}%</b></div>}</div><StartButton v={c.video} mode={(c.mode as Mode) ?? "dictation"} label={c.mode ? "Học tiếp" : "Bắt đầu"} /></section>}
    <section className="four" aria-label="Bốn cách học">{MODES.map((m) => <ModeCard key={m.id} v={c?.video ?? d.explore[0] ?? null} id={m.id} name={m.name} desc={m.desc} theme={THEMES[m.id]} />)}</section>
    <Row title="Khám phá." list={d.explore} all={d.total} /><Row title="Video nổi bật." list={d.featured} /><Row title="Bài học mới." list={d.fresh} />
    <section className="card"><h2 className="t-h2" style={{ marginBottom: 10 }}>Theo kênh.</h2><div className="vgrid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }}>{d.channels.map((k) => <Link key={k.slug} href={libUrl({ channel: k.slug })} className={`channel theme-${k.color}`}><span className="channel__a" aria-hidden>{k.name[0]}</span><span className="grow"><b className="clip" style={{ display: "block" }}>{k.name}</b><span className="t-small">{k.n} video · TB {fmtTime(k.avg)} · chủ yếu {k.level}</span></span></Link>)}</div></section>
  </>;
}
async function All({ user, sp }: { user: User; sp: SP }) {
  const p: Params = { q: sp.q?.slice(0, 100), level: sp.level, topic: sp.topic, channel: sp.channel, sort: sp.sort };
  const slugs = p.topic?.split(",").slice(0, 40) ?? [];
  const [r, topics] = await Promise.all([searchVideos(user, { ...p, topics: slugs, page: Number(sp.page) || 1 }), listTopics()]);
  const pages = Math.ceil(r.total / PAGE), tags: [string, Params][] = [];
  if (p.q) tags.push([`“${p.q}”`, { ...p, q: "" }]);
  if (p.level) tags.push([({ A: "A1–A2", B: "B1–B2", C: "C1–C2" } as Record<string, string>)[p.level] ?? p.level, { ...p, level: "" }]);
  slugs.forEach((s) => tags.push([topics.find((t) => t.slug === s)?.name ?? s, { ...p, topic: slugs.filter((x) => x !== s).join(",") }]));
  if (p.channel) tags.push([`Kênh: ${r.rows[0]?.channel ?? p.channel}`, { ...p, channel: "" }]);
  return <>
    <Header params={p} />
    <section className="card stack" style={{ gap: 14 }}>
      <div className="row between wrap"><h2 className="t-h2">Kho video <span className="t-muted num">({r.total})</span></h2><nav className="filters filters--scroll" aria-label="Sắp xếp">{[["", "Mới nhất"], ["de", "Dễ trước"], ["kho", "Khó trước"], ["ngan", "Ngắn trước"]].map(([k, l]) => <Link key={k} href={libUrl({ ...p, sort: k })} className={`btn btn--sm ${(p.sort ?? "") === k ? "btn--accent" : "btn--soft"}`} aria-current={(p.sort ?? "") === k ? "true" : undefined}>{l}</Link>)}</nav></div>
      {tags.length > 0 && <div className="filters">{tags.map(([l, to]) => <Link key={l} href={libUrl(to)} className="chip chip--tag" style={{ height: 32 }}>{l}<X aria-label="Bỏ lọc" /></Link>)}<Link href="/video?view=kho" className="btn btn--link">Xoá hết bộ lọc</Link></div>}
      {r.rows.length ? <div className="vgrid">{r.rows.map((v) => <VideoCard key={v.id} v={v} />)}</div> : <div className="empty"><p className="t-h3">Chưa có video khớp bộ lọc</p><p>Thử bỏ bớt chủ đề, hoặc thêm chính video YouTube bạn thích.</p><Link href="/video?tab=cua-toi" className="btn btn--primary">Thêm video của tôi</Link></div>}
      {pages > 1 && <nav className="filters" aria-label="Phân trang">{Array.from({ length: pages }, (_, i) => <Link key={i} className={`btn btn--sm ${r.page === i + 1 ? "btn--accent" : "btn--soft"}`} aria-current={r.page === i + 1 ? "page" : undefined} href={libUrl({ ...p, page: i + 1 })}>{i + 1}</Link>)}</nav>}
    </section>
  </>;
}
async function Mine({ user }: { user: User }) {
  const [left, recent, mine] = await Promise.all([quotaLeft(user), recentVideos(user), myVideos(user)]);
  return <>
    <header className="page-header"><div className="row wrap"><h1 className="t-display grow">Video của tôi</h1><Link href="/video" className="btn btn--outline btn--sm"><Clapperboard size={17} />Thư viện chung</Link></div></header>
    <section className="card cols"><div className="stack-s"><h2 className="t-h2">Thêm video YouTube.</h2><AddVideo auto={geminiEnabled()} left={left} /></div>
      <ol className="stack-s">{[[FilePlus2, "Dán link", "Video YouTube công khai, có người nói tiếng Anh"], [Languages, "Tự chia câu và dịch", "Nghe, tách từng câu, gắn phiên âm và bản dịch"], [Layers, "Luyện 4 chế độ", "Chép chính tả, nói đuổi, trắc nghiệm, song ngữ"]].map(([I, t, d], i) => { const Icon = I as typeof Layers; return <li key={i} className="channel"><span className="channel__a"><Icon size={20} /></span><span><b>{t as string}</b><br /><span className="t-small">{d as string}</span></span></li>; })}</ol></section>
    <section className="card"><h2 className="t-h2" style={{ marginBottom: 10 }}>Thư viện của bạn.</h2>{mine.length ? <div className="vgrid">{mine.map((v) => <MyVideoCard key={v.id} v={v} />)}</div> : <div className="empty"><p className="t-h3">Bạn chưa thêm video nào</p><p>Video bạn thêm được giữ 30 ngày kể từ ngày thêm, rồi tự xoá.</p></div>}</section>
    <Row title="Xem gần đây." list={recent} />
  </>;
}
