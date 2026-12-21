import { ArrowRight, BookMarked, Layers, Sparkles } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { VocabHead } from "@/components/vocab/Head";
import { SetTile } from "@/components/vocab/SetTile";
import { getUser } from "@/lib/auth";
import { FORMS, LEVELS } from "@/lib/vocab/core";
import { myLists, overview, setCards } from "@/lib/vocab/server";
export const metadata = { title: "Từ vựng" };
export default async function Page({ searchParams }: { searchParams: Promise<{ on?: string }> }) {
  if ((await searchParams).on === "1") redirect("/tu-vung/on");
  const u = await getUser(); if (!u) redirect("/tu-vung/bo");
  const [o, sets, lists] = await Promise.all([overview(u.id), setCards(u.id), myLists(u.id)]);
  const going = sets.filter((s) => s.learned > 0 && s.learned < s.words).sort((a, b) => Number(b.last) - Number(a.last)).slice(0, 4), fresh = sets.filter((s) => !s.learned && (s.grp === "ielts" || s.grp === "academic")).slice(0, 4 - Math.min(4, going.length)), show = [...going, ...fresh];
  const levels = [["Mới", o.levels[0], 0], ["Đang học", o.levels[1], 1], ["Đang ôn", o.levels[2] + o.levels[3] + o.levels[4], 3], [LEVELS[5], o.levels[5], 5]] as const, soon = o.next.filter((x) => x.ago > 0).slice(0, 5);
  return <Shell user={u} active="/tu-vung" theme="lavender"><div className="stack">
    <VocabHead active="/tu-vung" title="Từ vựng" />
    <div className="cols">
      <div className="stack">
        <section className="card card--grid stack today">{o.todo > 0 ? <><div className="stack-s" style={{ gap: 4 }}><span className="t-note">Hôm nay</span><h2 className="t-display">{o.todo} từ cần ôn</h2><p>{[o.due > 0 && `${o.due} từ đến hạn`, o.fresh > 0 && `${o.fresh} từ mới trong kho`].filter(Boolean).join(" và ")}, khoảng {Math.max(1, Math.round(o.todo / 4))} phút.</p></div>
            <div className="row wrap"><Link href="/tu-vung/on" className="btn btn--primary">Bắt đầu ôn<ArrowRight size={18} /></Link></div><div className="filters" aria-label="Chọn dạng ôn"><span className="t-small">Hoặc chỉ luyện</span>{FORMS.map((f) => <Link key={f.id} href={`/tu-vung/on?dang=${f.id}`} className="btn btn--soft btn--sm" title={f.desc}>{f.name}</Link>)}</div></>
          : <><div className="stack-s" style={{ gap: 4 }}><span className="t-note">Hôm nay</span><h2 className="t-display">{o.total ? "Đã ôn hết từ đến hạn" : "Học bộ từ đầu tiên"}</h2><p>{o.total ? soon.length ? `Lượt ôn kế tiếp ${soon[0].ago === 1 ? "vào ngày mai" : `sau ${soon[0].ago} ngày`} có ${soon[0].n} từ.` : "Học thêm bộ từ mới hoặc luyện lại từ hay sai." : "Mỗi lượt 8 từ: xem thẻ, chọn nghĩa rồi tự gõ lại. Từ đã học được hẹn ôn đúng lúc sắp quên."}</p></div><div className="row wrap"><Link href="/tu-vung/bo" className="btn btn--primary">Chọn bộ từ<ArrowRight size={18} /></Link>{o.total > 0 && <Link href="/tu-vung/on?pham-vi=weak" className="btn btn--soft">Luyện từ hay sai</Link>}</div></>}</section>
        {show.length > 0 && <section className="card stack-s"><div className="row between"><h2 className="t-h2">{going.length ? "Học tiếp" : "Gợi ý cho bạn"}</h2><Link href="/tu-vung/bo" className="btn btn--link">Tất cả bộ từ</Link></div><div className="sets sets--2">{show.map((s) => <SetTile key={s.id} s={s} />)}</div></section>}
      </div>
      <div className="stack">
        <section className="card stack-s"><div className="row between"><h2 className="t-h3">Kho của bạn: {o.total} từ</h2><Link href="/tu-vung/kho" className="btn btn--link">Mở kho</Link></div><ul className="levels">{levels.map(([l, n, b]) => <li key={l}><span className={`chip lv lv--${b}`}>{l}</span><b className="num">{n}</b></li>)}</ul>
          <p className="t-small">Hôm nay: {o.learned} từ học mới, {o.reviewed} từ đã ôn.</p>{soon.length > 0 && <p className="t-small">Sắp tới: {soon.map((x) => `${x.ago === 1 ? "mai" : `${x.ago} ngày nữa`} ${x.n} từ`).join(", ")}.</p>}</section>
        <section className="card stack-s"><div className="row between"><h2 className="t-h3">Danh sách của tôi</h2><Link href="/tu-vung/them" className="btn btn--link">Thêm từ</Link></div>{lists.length ? <ul className="stack-s">{lists.slice(0, 5).map((l) => <li key={l.id}><Link href={`/tu-vung/kho?ds=${l.id}`} className="exo"><BookMarked size={18} /><span className="grow">{l.name}</span>{l.due > 0 && <span className="count" title="từ đến hạn">{l.due}</span>}<span className="t-small num">{l.n} từ</span></Link></li>)}</ul> : <p>Gom từ theo bài đọc, đề viết hay chủ đề của riêng bạn.</p>}</section>
        <div className="two"><Link href="/tu-vung/them" className="feature card--dots theme-mint"><Sparkles size={22} /><b className="t-title">Tạo bằng AI</b><span className="feature__desc">Từ chủ đề, đoạn văn hoặc ảnh</span></Link><Link href="/tu-vung/the" className="feature card--dots theme-peach"><Layers size={22} /><b className="t-title">Flashcard</b><span className="feature__desc">Lật nhanh mọi thẻ trong kho</span></Link></div>
      </div>
    </div></div></Shell>;
}
