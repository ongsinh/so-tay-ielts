import Link from "next/link";
import { Shell } from "@/components/Shell";
import { VocabHead } from "@/components/vocab/Head";
import { Deck } from "@/components/vocab/Review";
import { Empty } from "@/components/vocab/ui";
import { requireUser } from "@/lib/auth";
import { deck, myLists } from "@/lib/vocab/server";
export const metadata = { title: "Flashcard" };
export default async function Page({ searchParams }: { searchParams: Promise<{ ds?: string }> }) {
  const u = await requireUser("/tu-vung/the"), id = Number((await searchParams).ds) || null, [cards, lists] = await Promise.all([deck(u.id, id, 200), myLists(u.id)]);
  return <Shell user={u} active="/tu-vung" theme="lavender"><div className="stack"><VocabHead active="/tu-vung/the" title="Flashcard" note="Lật thẻ rồi chọn Chưa thuộc hoặc Đã thuộc. Từ chưa tới hạn mà bạn chọn Đã thuộc thì lịch ôn giữ nguyên." />
    {lists.length > 0 && <div className="filters filters--scroll"><Link href="/tu-vung/the" className={`btn btn--sm ${id ? "btn--soft" : "btn--accent"}`}>Mọi danh sách</Link>{lists.filter((l) => l.n).map((l) => <Link key={l.id} href={`/tu-vung/the?ds=${l.id}`} className={`btn btn--sm ${id === l.id ? "btn--accent" : "btn--soft"}`}>{l.name}</Link>)}</div>}
    {cards.length ? <Deck key={id ?? 0} cards={cards} /> : <section className="card"><Empty title="Chưa có thẻ nào" text="Học một bộ từ hoặc thêm từ của bạn để có thẻ." href="/tu-vung/bo" cta="Chọn bộ từ" /></section>}</div></Shell>;
}
