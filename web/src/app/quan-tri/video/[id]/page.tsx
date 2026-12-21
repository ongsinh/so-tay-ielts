import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/AdminForms";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { fmtTime } from "@/lib/text";
import { listTopics } from "@/lib/videos";
import { saveQuestion, saveSegment, saveVideo } from "../../actions";
export const metadata = { title: "Sửa video" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin(), id = Number((await params).id);
  const v = Number.isSafeInteger(id) && id < 2 ** 31 ? await one("select *,array(select t.slug from video_topics x join topics t on t.id=x.topic_id where x.video_id=videos.id) topics from videos where id=$1", [id]) : null;
  if (!v) notFound();
  const [topics, segs, quiz] = await Promise.all([listTopics(), q("select id,idx,start_ms,en,vi from segments where video_id=$1 order by idx", [id]), q("select z.*,s.idx seg from quiz_questions z left join segments s on s.id=z.segment_id where z.video_id=$1", [id])]);
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row wrap"><h1 className="t-h1 grow">{v.title_en}</h1><Link className="btn btn--outline btn--sm" href={`/video/${v.slug}`}>Xem bài học</Link><Link className="btn btn--soft btn--sm" href="/quan-tri">Về quản trị</Link></div></header>
    <section className="card"><AdminForm action={saveVideo} label="Lưu thông tin"><input type="hidden" name="id" value={id} /><label>Tiêu đề tiếng Anh<input className="input" name="en" defaultValue={v.title_en} /></label><label>Tiêu đề tiếng Việt<input className="input" name="vi" defaultValue={v.title_vi} /></label><label>CEFR<select className="input select" name="cefr" defaultValue={v.cefr}>{["A1", "A2", "B1", "B2", "C1", "C2"].map((c) => <option key={c}>{c}</option>)}</select></label>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend className="lab">Chủ đề</legend><div className="filters" style={{ marginTop: 8 }}>{topics.map((t) => <label key={t.slug} className="pick" style={{ display: "inline-flex" }}><input type="checkbox" name="topic" value={t.slug} defaultChecked={v.topics.includes(t.slug)} /><span>{t.name}</span></label>)}</div></fieldset></AdminForm></section>
    <section className="card stack"><h2 className="t-h2">Câu hỏi Quiz.</h2>{[0, 1, 2, 3, 4].map((i) => { const z = quiz.find((x) => x.idx === i); return <details key={i}><summary style={{ cursor: "pointer", fontWeight: 800 }}>{i + 1}. {z?.question ?? "Chưa có câu hỏi"}</summary><div style={{ padding: "12px 0" }}><AdminForm action={saveQuestion}><input type="hidden" name="id" value={id} /><input type="hidden" name="idx" value={i} /><label>Câu hỏi<input className="input" name="question" defaultValue={z?.question} /></label>{["a", "b", "c"].map((k, j) => <div key={k} className="row"><input type="radio" name="correct" value={j} defaultChecked={z?.correct === j} aria-label={`Phương án ${k.toUpperCase()} là đáp án đúng`} /><input className="input" name={k} defaultValue={z?.options[j]} aria-label={`Phương án ${k.toUpperCase()}`} placeholder={`Phương án ${k.toUpperCase()}`} /></div>)}<label>Giải thích tiếng Việt<textarea className="input" style={{ minHeight: 60 }} name="explanation" defaultValue={z?.explanation} /></label><label>Câu dẫn chứng số<input className="input" name="seg" type="number" min={1} max={segs.length} defaultValue={(z?.seg ?? 0) + 1} /></label></AdminForm></div></details>; })}</section>
    <section className="card stack"><h2 className="t-h2">Phụ đề ({segs.length} câu).</h2>{segs.map((s) => <details key={s.id}><summary style={{ cursor: "pointer" }}><b className="num">{s.idx + 1}.</b> <span className="t-small num">{fmtTime(s.start_ms / 1000)}</span> {s.en}</summary><div style={{ padding: "12px 0" }}><AdminForm action={saveSegment}><input type="hidden" name="id" value={s.id} /><label>Tiếng Anh<input className="input" name="en" defaultValue={s.en} /></label><label>Tiếng Việt<input className="input" name="vi" defaultValue={s.vi} /></label></AdminForm></div></details>)}</section>
  </div></Shell>;
}
