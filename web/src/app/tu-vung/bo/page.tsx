import { Search } from "lucide-react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { VocabHead } from "@/components/vocab/Head";
import { SetTile } from "@/components/vocab/SetTile";
import { Empty } from "@/components/vocab/ui";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { GROUPS, setCards } from "@/lib/vocab/server";
export const metadata = { title: "Bộ từ vựng IELTS" };
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; nhom?: string }> }) {
  const sp = await searchParams, f = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "", g = GROUPS.some((x) => x[0] === sp.nhom) ? sp.nhom! : "", u = await getUser(), sets = await setCards(u?.id ?? null);
  const hit = f ? new Set((await q<{ set_id: number }>("select distinct set_id from v_set_words x join v_words v on v.id=x.word_id where v.word like $1", [`${f.toLowerCase().replace(/[\\%_]/g, "\\$&")}%`])).map((x) => x.set_id)) : null;
  const list = sets.filter((s) => (!g || s.grp === g) && (!f || fold(`${s.name} ${s.name_en}`).includes(fold(f)) || hit!.has(s.id))), url = (n: string) => `/tu-vung/bo${n || f ? "?" : ""}${new URLSearchParams({ ...(n ? { nhom: n } : {}), ...(f ? { q: f } : {}) })}`;
  return <Shell user={u} active="/tu-vung" theme="lavender"><div className="stack">
    <VocabHead active="/tu-vung/bo" title="Bộ từ" guest={!u} note={u ? undefined : <>Xem từ thoải mái. <Link href="/auth/login?redirect=/tu-vung/bo"><b>Đăng nhập</b></Link> để học, lưu từ và được nhắc ôn.</>}><form className="row search" role="search">{g && <input type="hidden" name="nhom" value={g} />}<div className="field grow"><Search className="field__icon" /><input className="input" name="q" defaultValue={f} placeholder="Tìm chủ đề hoặc từ…" aria-label="Tìm bộ từ" /></div></form></VocabHead>
    <div className="filters filters--scroll"><Link href={url("")} className={`btn btn--sm ${g ? "btn--soft" : "btn--accent"}`}>Tất cả</Link>{GROUPS.filter((x) => sets.some((s) => s.grp === x[0])).map(([k, l]) => <Link key={k} href={url(k)} className={`btn btn--sm ${g === k ? "btn--accent" : "btn--soft"}`}>{l}</Link>)}</div>
    {GROUPS.map(([k, l, , note]) => { const s = list.filter((x) => x.grp === k); return s.length ? <section key={k} className="stack-s"><div><h2 className="t-h2">{l}</h2><p className="t-small">{note}</p></div><div className="sets">{s.map((x) => <SetTile key={x.id} s={x} />)}</div></section> : null; })}
    {!list.length && <section className="card"><Empty title={`Không có bộ từ nào khớp “${f}”`} text="Thử từ khác, hoặc nhờ AI tạo bộ từ theo chủ đề bạn cần." href="/tu-vung/them" cta="Tạo bộ từ bằng AI" /></section>}
  </div></Shell>;
}
