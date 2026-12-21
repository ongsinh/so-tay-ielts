import { ArrowRight, Check, Sparkles, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgainButton } from "@/components/grammar/Runner";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { getReport, type ReviewItem } from "@/lib/grammar/server";
export const metadata = { title: "Kết quả bài làm" };

const Row = ({ r, no }: { r: ReviewItem; no: number }) => <li className="result"><span className={`result__i result__i--${r.status}`}>{r.status === "ok" ? <Check size={17} aria-label="Đúng" /> : r.status === "bad" ? <X size={17} aria-label="Sai" /> : <TriangleAlert size={17} aria-label="Đúng một phần hoặc không tính điểm" />}</span>
  <div className="stack-s grow" style={{ gap: 4 }}><p lang="en"><span className="t-small num">{no}. </span>{r.question}</p>{r.status !== "ok" && <p className="t-small">Bạn trả lời: <span lang="en">{r.given || "bỏ trống"}</span></p>}<p>Đáp án: <b lang="en">{r.solution.join(" hoặc ")}</b></p><p className="t-small">{r.explanation} {r.kps.filter((k) => k[0] === "G").map((k) => <Link key={k} href={`/ngu-phap/chu-diem/${k.split(".")[0]}#${k}`}><b>{k}</b></Link>)}</p></div></li>;
const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const Bar = ({ name, score, total }: { name: string; score: number; total: number }) => <li className="stack-s" style={{ gap: 4 }}><span className="row between"><b>{name}</b><span className="t-small num">{fmt(score)}/{total}</span></span><span className="progress progress--accent"><span className="progress__bar" style={{ display: "block", width: `${total ? (score / total) * 100 : 0}%` }} /></span></li>;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, user = await requireUser(`/ngu-phap/ket-qua/${id}`), r = await getReport(user, id);
  if (!r) notFound();
  const wrong = r.items.map((x, i) => ({ x, no: i + 1 })).filter((z) => z.x.status !== "ok"), right = r.items.map((x, i) => ({ x, no: i + 1 })).filter((z) => z.x.status === "ok");
  const head = r.kind === "placement" ? `Nên bắt đầu từ lộ trình ${r.track}` : r.kind === "skip" ? (r.passed ? "Đã vượt qua bài này" : "Chưa đạt 80%") : r.percent >= 80 ? "Làm rất tốt!" : r.percent >= 60 ? "Khá ổn, ôn thêm một chút nhé" : "Nên xem lại lý thuyết rồi làm lại";
  return <Shell user={user} active="/ngu-phap" theme="mint"><div className="stack">
    <section className="card card--grid row wrap" style={{ padding: 26, gap: 24 }}><div className="score" aria-label={`Đạt ${r.percent}%`}><b className="num">{r.percent}%</b><span className="num">{fmt(r.score)}/{r.total}</span></div>
      <div className="grow stack-s"><p className="t-small">{r.title}</p><h1 className="t-h1">{head}</h1>{r.xp > 0 && <p className="row"><Sparkles size={18} /><b>+{r.xp} XP</b></p>}
        <div className="row wrap">{r.next && <Link href={r.next.href} className="btn btn--primary">{r.next.label}<ArrowRight size={18} /></Link>}{r.kind === "placement" && <Link href={`/ngu-phap?tab=${r.track!.toLowerCase()}`} className="btn btn--primary">Vào lộ trình {r.track}<ArrowRight size={18} /></Link>}<AgainButton href={`/ngu-phap/lam/${r.kind}/${encodeURIComponent(r.ref)}`} /><Link href={r.back} className="btn btn--soft">Quay lại</Link></div></div></section>
    <div className="cols"><div className="stack">
      {wrong.length > 0 && <section className="card stack-s"><h2 className="t-h2">Câu cần xem lại ({wrong.length})</h2><ul className="list">{wrong.map((z) => <Row key={z.x.id} r={z.x} no={z.no} />)}</ul></section>}
      {right.length > 0 && <details className="card" open={!wrong.length}><summary className="t-h3">Câu đúng ({right.length})</summary><ul className="list">{right.map((z) => <Row key={z.x.id} r={z.x} no={z.no} />)}</ul></details>}
    </div><div className="stack">
      {r.weak.length > 0 && <section className="card stack-s"><h2 className="t-h3">Phần nên ôn lại</h2><ul className="stack-s">{r.weak.map((k) => <li key={k.code}><Link className="weak row" href={`/ngu-phap/chu-diem/${k.topic}#${k.code}`}><span className="chip chip--tag">{k.code}</span>{k.title}</Link></li>)}</ul></section>}
      {r.mastered && <section className="card stack-s"><h2 className="t-h3">Chủ điểm đã nắm ({r.mastered.length}/15)</h2>{r.mastered.length ? <div className="row wrap">{r.mastered.map((t) => <span key={t} className="chip chip--success"><Check />{t}</span>)}</div> : <p className="t-small">Chưa có chủ điểm nào đúng cả hai câu.</p>}</section>}
      {r.parts.length > 0 && <section className="card stack-s"><h2 className="t-h3">Điểm theo phần</h2><ul className="stack-s">{r.parts.map((p) => <Bar key={p.name} {...p} />)}</ul></section>}
      {r.topics.length > 1 && <section className="card stack-s"><h2 className="t-h3">Điểm theo chủ điểm</h2><ul className="stack-s">{r.topics.map((p) => <Bar key={p.code} name={p.name} score={p.score} total={p.total} />)}</ul></section>}
    </div></div></div></Shell>;
}
