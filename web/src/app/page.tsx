import { ArrowRight, Check, Clock, Flame, Sparkles } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Shell } from "@/components/Shell";
import { StartButton, Thumb, VideoCard } from "@/components/VideoCards";
import { getUser, type User } from "@/lib/auth";
import { home } from "@/lib/grammar/server";
import { Deck } from "@/components/vocab/Review";
import { deck, overview } from "@/lib/vocab/server";
import { stats } from "@/lib/learn";
import { MODES, type Mode } from "@/lib/text";
import { continueVideo, recentVideos } from "@/lib/videos";

export default async function Page() { const u = await getUser(); return u ? <Dashboard user={u} /> : <Landing />; }

async function Dashboard({ user }: { user: User }) {
  const [s, c, recent, g, v, cards] = await Promise.all([stats(user.id), continueVideo(user), recentVideos(user), home(user), overview(user.id), deck(user.id, null, 10)]);
  const D = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], now = new Date(Date.now() + 7 * 3600e3).getUTCDay();
  return <Shell user={user} active="/" theme="ivory"><div className="stack">
    <header className="page-header card--dots"><div className="row wrap"><h1 className="t-display grow">Chào {user.name}!</h1><span className="t-note">{s.today.active ? "Hôm nay bạn đã học rồi, giỏi lắm" : "Học một câu thôi cũng giữ được chuỗi ngày"}</span></div></header>
    <div className="cols">
      <div className="stack">
        {c && <section className="card card--grid theme-pink"><div className="resume resume--home"><Thumb v={c.video} /><div className="stack-s" style={{ gap: 6 }}><span className="t-note">{c.mode ? "Nghe tiếp nhé" : "Bắt đầu từ đây"}</span><h2 className="t-h3">{c.video.title_en}</h2><p className="t-small">{c.video.title_vi}</p><div className="row"><StartButton v={c.video} mode={(c.mode as Mode) ?? "dictation"} label={c.mode ? `Học tiếp (${c.video.percent}%)` : "Bắt đầu"} /></div></div></div></section>}
        {(g.next || g.due > 0) && <section className="card card--grid theme-mint row wrap"><div className="grow stack-s" style={{ gap: 6 }}><span className="t-note">Ngữ pháp và từ vựng</span>{g.next && <h2 className="t-h3">{g.next.id} · {g.next.name_vi}</h2>}<p className="t-small">{[g.next && `${g.next.done}/${g.next.exercises} bài luyện đã làm`, g.due > 0 && `${g.due} thẻ từ đến hạn`, g.mistakes > 0 && `${g.mistakes} câu sai cần sửa`].filter(Boolean).join(" · ")}</p></div>{g.due > 0 && <Link href="/ngu-phap/on-the" className="btn btn--soft">Ôn thẻ</Link>}{g.next && <Link href={`/ngu-phap/bai/${g.next.id}`} className="btn btn--primary">{g.next.status === "learning" ? "Học tiếp" : "Bắt đầu"}<ArrowRight size={18} /></Link>}</section>}
        {recent.length > 0 && <section className="card theme-pink"><h2 className="t-h2" style={{ marginBottom: 10 }}>Xem gần đây.</h2><div className="vrow" style={{ gridAutoColumns: "minmax(210px,32%)" }}>{recent.map((v) => <VideoCard key={v.id} v={v} />)}</div></section>}
      </div>
      <div className="stack">
        <section className="card theme-peach stack" style={{ gap: 14 }}><div className="row"><Flame size={30} color="var(--c-streak)" /><b className="t-h1 num">{s.streak} ngày</b><span className="t-small">liên tiếp</span></div>
          <div className="week">{s.week.map((d) => <span key={d.ago} className={`day ${d.active ? "on" : ""} ${d.ago === 0 ? "now" : ""}`}><i>{d.active && <Check size={17} aria-label="Đã học" />}</i>{D[(now - d.ago + 7) % 7]}</span>)}</div></section>
        <div className="tiles"><div className="tile"><Sparkles size={18} /><b className="num">{s.today.xp}</b><span className="t-small">XP hôm nay</span></div><div className="tile"><Clock size={18} /><b className="num">{Math.round(s.today.seconds / 60)}</b><span className="t-small">phút hôm nay</span></div></div>
        <section className="card card--tinted theme-lavender stack-s"><h2 className="t-h3">{v.todo > 0 ? `${v.todo} từ cần ôn` : v.total ? "Hôm nay không còn từ cần ôn" : "Từ vựng IELTS theo chủ đề"}</h2><p className="t-small">{v.total ? `Kho của bạn có ${v.total} từ, ${v.levels[5]} từ đã thuộc.` : "Học 8 từ mỗi lượt, web hẹn ngày ôn lại giúp bạn."}</p><Link href={v.todo > 0 ? "/tu-vung/on" : "/tu-vung/bo"} className="btn btn--accent" style={{ justifySelf: "start" }}>{v.todo > 0 ? "Ôn ngay" : "Chọn bộ từ"}</Link></section>
        {cards.length > 0 && <section className="theme-lavender" aria-label="Thẻ từ nhanh"><Deck cards={cards} small /></section>}
      </div>
    </div>
  </div></Shell>;
}

function Landing() {
  return <main className="land stack theme-pink">
    <nav className="row"><Link href="/" className="row grow" style={{ textDecoration: "none" }}><Logo /><b className="t-h3">Sổ Tay IELTS</b></Link><Link href="/ngu-phap" className="btn btn--link">Ngữ pháp</Link><Link href="/tu-vung/bo" className="btn btn--link">Từ vựng</Link><Link href="/auth/login" className="btn btn--soft btn--sm">Đăng nhập</Link></nav>
    <section className="hero card--grid"><div className="stack"><h1>Một video thật, bốn cách luyện nghe nói</h1><p>Chép chính tả từng câu, nói đuổi theo người bản ngữ, làm trắc nghiệm và đọc phụ đề Anh – Việt ngay trên video TED, TED-Ed, NASA.</p><div className="row wrap"><Link href="/auth/register" className="btn btn--primary btn--pill">Tạo tài khoản miễn phí</Link><Link href="/video" className="btn btn--link">Xem thư viện video</Link></div></div>
      <div className="demo"><span className="chip chip--tag" style={{ justifySelf: "start" }}>Câu 23 / 51</span><div className="blanks"><span className="blank ok">Have</span><span className="blank ok">you</span><span className="blank bad">never</span><span className="blank">wanted</span><span className="blank" /></div><p className="blur work__en" aria-hidden>Xxxx xxx xxxx xxxxxx xx xxxxx x xxxxx?</p><p className="work__vi">Bạn đã bao giờ muốn viết một cuốn tiểu thuyết chưa?</p><p className="t-note">Sai từ nào, sửa đúng từ đó</p></div></section>
    <section className="four">{MODES.map((m, i) => <div key={m.id} className={`feature card--dots theme-${["sky", "peach", "mint", "lavender"][i]}`} style={{ cursor: "default" }}><h2 className="t-h3">{m.name}</h2><p className="feature__desc">{["Nghe một câu, gõ lại từng từ. Bản dịch có sẵn làm gợi ý, câu tiếng Anh được che.", "Nghe mẫu rồi nói lại. Từng từ được đối chiếu để bạn biết cần sửa chỗ nào.", "Năm câu hỏi mỗi video, giải thích tiếng Việt và nút tua về đúng đoạn chứa đáp án.", "Từ đang đọc được gạch chân. Chạm vào từ để xem nghĩa và lưu vào kho ôn tập."][i]}</p></div>)}</section>
    <p className="t-small">Video phát qua YouTube và thuộc về chủ kênh. Từ điển dùng dữ liệu Wiktionary tiếng Việt (CC BY-SA).</p>
  </main>;
}
