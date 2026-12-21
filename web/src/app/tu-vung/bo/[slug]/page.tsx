import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { SetWords } from "@/components/vocab/SetWords";
import { getUser } from "@/lib/auth";
import { BANDS } from "@/lib/text";
import { prefs, setDetail, setTheme } from "@/lib/vocab/server";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const s = await setDetail((await params).slug, null); return { title: s ? `Từ vựng ${s.name}` : "Bộ từ" }; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const u = await getUser(), s = await setDetail((await params).slug, u); if (!s) notFound();
  const n = s.words.filter((w) => w.box).length, left = s.words.length - n, pct = Math.round((n / s.words.length) * 100) || 0, batch = u ? (await prefs(u.id)).batch : 8, go = `/tu-vung/hoc/${s.slug}`;
  return <Shell user={u} active="/tu-vung" theme={setTheme(s.grp)}><div className="stack">
    <header className="page-header"><div className="row wrap"><Link href="/tu-vung/bo" className="btn btn--icon" aria-label="Về danh sách bộ từ"><ArrowLeft size={20} /></Link><h1 className="t-display grow">{s.name}</h1>
      {!u ? <Link href={`/auth/login?redirect=${encodeURIComponent(go)}`} className="btn btn--primary">Đăng nhập để học</Link> : <>{n > 0 && <Link href={`/tu-vung/on?bo=${s.slug}&pham-vi=all`} className="btn btn--soft">Luyện từ đã học</Link>}{left > 0 && <Link href={go} className="btn btn--primary">{n ? "Học tiếp" : "Bắt đầu học"} {Math.min(left, batch)} từ<ArrowRight size={18} /></Link>}</>}</div>
      <p className="t-small"><span lang="en">{s.name_en}</span> · {s.words.length} từ{s.cefr && ` · ${s.cefr}, band ${BANDS[s.cefr]}`}{s.lesson && <> · Thuộc <Link href={`/ngu-phap/bai/${s.lesson}`}><b>bài {s.lesson}</b></Link></>}{!s.published && " · Đang ẩn với học viên"}</p>{s.note && <p>{s.note}</p>}
      {u && <div className="row"><b className="num">{n}/{s.words.length} từ đã học</b><div className="progress progress--accent grow" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ bộ từ"><div className="progress__bar" style={{ width: `${pct}%` }} /></div></div>}</header>
    <SetWords words={s.words} guest={!u} />
  </div></Shell>;
}
