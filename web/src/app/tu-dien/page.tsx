import Link from "next/link";
import { DictSearch, WordActions } from "@/components/DictSearch";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { lookup } from "@/lib/dictionary";
import { wordInfo } from "@/lib/vocab/server";
import { Ipa, WordBody } from "@/components/vocab/ui";
export const metadata = { title: "Từ điển Anh – Việt" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const raw = (await searchParams).q, w = (typeof raw === "string" ? raw : "").trim().slice(0, 60);
  const user = await requireUser(w ? `/tu-dien?q=${encodeURIComponent(w)}` : "/tu-dien");
  const r = w ? await lookup(w) : null, [had, info] = r ? await Promise.all([one("select 1 from saved_words where user_id=$1 and word=$2 and deleted_at is null", [user.id, r.base]), wordInfo(r.base)]) : [];
  return <Shell user={user} active="/tu-dien" theme="teal"><div className="stack">
    <header className="page-header"><div className="row wrap"><h1 className="t-display">Từ điển Anh – Việt</h1><DictSearch key={w} word={w} /></div></header>
    <section className="card stack">
      {!r && <div className="empty"><p className="t-h3">Tra nghĩa, phiên âm và ví dụ</p><p>Gõ một từ tiếng Anh, kể cả dạng đã chia như “went” hay “children”.</p></div>}
      {r && !r.entries.length && !info && <div className="empty"><p className="t-h3">Chưa có “{r.word}” trong từ điển</p><p>Kiểm tra lại chính tả, hoặc thử dạng gốc của từ.</p></div>}
      {r && (r.entries.length > 0 || info) && <><div className="row wrap between"><div><h2 className="flash__w">{r.word}</h2>{info ? <Ipa w={info} /> : r.ipa && <p className="t-muted">/{r.ipa}/</p>}{r.base !== r.word && <p className="t-small">Lưu vào kho dưới dạng gốc “{r.base}”</p>}</div><WordActions key={r.word} word={r.base} saved={Boolean(had)} /></div>
        {info && <div className="rich"><p><span className="chip chip--tag">{info.pos}</span> <b className="flip__m">{info.meaning}</b>{info.cefr && <span className="t-small"> · {info.cefr}</span>}</p><WordBody w={info} /></div>}
        {r.entries.map((e, i) => <div key={i} className="stack-s"><p><span className="chip chip--tag">{e.pos}</span>{e.word !== r.word && <> của <Link href={`/tu-dien?q=${encodeURIComponent(e.word)}`}><b>{e.word}</b></Link></>}</p><ol className="stack-s" style={{ listStyle: "decimal", paddingLeft: 22 }}>{e.senses.map((s, k) => <li key={k}><b>{s.g}</b>{s.x && <p className="t-small"><i lang="en">{s.x}</i>{s.t && <>: {s.t}</>}</p>}</li>)}</ol></div>)}</>}
      <p className="t-small">Dữ liệu từ điển: Wiktionary tiếng Việt, giấy phép CC BY-SA.</p>
    </section></div></Shell>;
}
