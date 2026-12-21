import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { IRREGULAR, UK_US } from "@/lib/grammar/reference";
export const metadata = { title: "Tra cứu ngữ pháp" };
const TABS = [["bqt", "Động từ bất quy tắc"], ["P", "Cụm động từ"], ["W", "Từ đi với giới từ"], ["G", "Cụm cố định"], ["F", "Biến đổi từ"], ["uk", "Anh – Mỹ"]] as const;
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await getUser(), s = await searchParams, tab = TABS.find((t) => t[0] === s.bang)?.[0] ?? "bqt", term = (s.q ?? "").trim().slice(0, 60), topic = /^V[12]-\d\d$/.test(s.chude ?? "") ? s.chude! : "", k = fold(term), hit = (...a: string[]) => !k || a.some((x) => fold(x).includes(k));
  const db = ["P", "W", "G", "F"].includes(tab), [rows, topics] = db ? await Promise.all([q<{ id: number; vocab: string; term: string; meaning: string; examples: string[]; family: string[] }>("select id,vocab,term,meaning,examples,family from g_entries where kind=$1 and ($2='' or vocab=$2) order by term,vocab", [tab, topic]), q<{ vocab: string; name_vi: string }>("select vocab,name_vi from g_lessons where kind='V' order by vocab")]) : [[], []];
  const list = rows.filter((r) => hit(r.term, r.meaning, ...r.family)), verbs = IRREGULAR.filter((r) => hit(...r)), uk = UK_US.filter((r) => hit(...r)), n = db ? list.length : tab === "bqt" ? verbs.length : uk.length;
  return <Shell user={user} active="/ngu-phap" theme="mint"><div className="stack">
    <header className="page-header"><div className="row"><Link href="/ngu-phap" className="btn btn--icon" aria-label="Quay lại"><ArrowLeft size={19} /></Link><h1 className="t-display grow">Tra cứu</h1></div></header>
    <nav className="seg seg--scroll" aria-label="Bảng tra cứu">{TABS.map(([id, name]) => <Link key={id} href={`/ngu-phap/tra-cuu?bang=${id}`} className="seg__item" role="tab" aria-selected={tab === id}>{name}</Link>)}</nav>
    <form className="filters" role="search"><input type="hidden" name="bang" value={tab} /><div className="field search"><Search className="field__icon" /><input className="input" name="q" defaultValue={term} placeholder="Tìm tiếng Anh hoặc tiếng Việt" aria-label="Từ cần tìm" /></div>{db && <select name="chude" defaultValue={topic} aria-label="Chủ đề" className="input select" style={{ width: "auto", maxWidth: 260 }}><option value="">Mọi chủ đề</option>{topics.map((t) => <option key={t.vocab} value={t.vocab}>{t.vocab} · {t.name_vi}</option>)}</select>}<button className="btn btn--primary btn--sm">Tìm</button><span className="t-small num">{n} mục</span></form>
    <section className="card">{!n ? <div className="empty"><p className="t-h3">Không tìm thấy mục nào</p><p>Thử từ ngắn hơn hoặc đổi bảng tra cứu.</p></div> : <div className="scroll"><table className="tb tb--form">
      {tab === "bqt" && <><thead><tr><th>Nguyên mẫu</th><th>Quá khứ (V2)</th><th>Phân từ (V3)</th><th>Nghĩa</th></tr></thead><tbody>{verbs.map((r) => <tr key={r[0]}><td lang="en"><b>{r[0]}</b></td><td lang="en">{r[1]}</td><td lang="en">{r[2]}</td><td>{r[3]}</td></tr>)}</tbody></>}
      {tab === "uk" && <><thead><tr><th>Anh</th><th>Mỹ</th><th>Nghĩa</th><th>Loại</th></tr></thead><tbody>{uk.map((r) => <tr key={r[0]}><td lang="en"><b>{r[0]}</b></td><td lang="en"><b>{r[1]}</b></td><td>{r[2]}</td><td className="t-small">{r[3]}</td></tr>)}</tbody></>}
      {db && <><thead><tr><th>{tab === "F" ? "Từ gốc" : "Cụm từ"}</th><th>{tab === "F" ? "Các dạng" : "Nghĩa"}</th><th>Ví dụ</th><th>Chủ đề</th></tr></thead><tbody>{list.map((r) => <tr key={r.id}><td lang="en"><b>{r.term}</b></td><td>{tab === "F" ? r.family.join(", ") : r.meaning}</td><td lang="en" className="t-small">{r.examples[0]?.replace(/\*/g, "")}</td><td className="t-small">{r.vocab}</td></tr>)}</tbody></>}
    </table></div>}</section></div></Shell>;
}
