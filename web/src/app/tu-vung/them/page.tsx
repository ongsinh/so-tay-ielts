import Link from "next/link";
import { Shell } from "@/components/Shell";
import { AiWords, ImportWords } from "@/components/vocab/Add";
import { VocabHead } from "@/components/vocab/Head";
import { requireUser } from "@/lib/auth";
import { aiLeft } from "@/lib/vocab/ai";
import { myLists, prefs } from "@/lib/vocab/server";
export const metadata = { title: "Thêm từ" };
export default async function Page({ searchParams }: { searchParams: Promise<{ cach?: string }> }) {
  const file = (await searchParams).cach === "nhap", u = await requireUser(`/tu-vung/them${file ? "?cach=nhap" : ""}`), [lists, p, left] = await Promise.all([myLists(u.id), prefs(u.id), aiLeft(u.id, "create")]);
  return <Shell user={u} active="/tu-vung" theme="lavender"><div className="stack"><VocabHead active="/tu-vung/them" title="Thêm từ" /><div className="filters"><Link href="/tu-vung/them" className={`btn btn--sm ${file ? "btn--soft" : "btn--accent"}`}>Tạo bằng AI</Link><Link href="/tu-vung/them?cach=nhap" className={`btn btn--sm ${file ? "btn--accent" : "btn--soft"}`}>Gõ hoặc nhập tệp</Link></div>
    {file ? <ImportWords lists={lists} /> : <AiWords lists={lists} consent={p.ai} left={left} />}</div></Shell>;
}
