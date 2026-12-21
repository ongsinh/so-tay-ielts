import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MoveButtons, QuestionEditor } from "@/components/grammar/Admin";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { getQuestion, STATUS_NAME, steps } from "@/lib/grammar/admin";
import { FORMAT, TYPE_NAME } from "@/lib/grammar/parse";
import { resolveReports } from "../actions";
export const metadata = { title: "Sửa câu hỏi" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin(), x = await getQuestion(Math.trunc(Number((await params).id)) || 0); if (!x) notFound();
  const i = x.all.findIndex((a) => a.id === x.id), prev = x.all[i - 1], next = x.all[i + 1];
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row wrap"><Link href={`/quan-tri/ngu-phap?bai=${x.lesson}`} className="btn btn--icon" aria-label="Về danh sách câu hỏi"><ArrowLeft size={19} /></Link><div className="grow"><h1 className="t-h1">Sửa câu hỏi</h1><p className="t-small">{x.lesson} · {x.name_vi} · {x.instruction || TYPE_NAME[x.type][0]} · câu {i + 1}/{x.all.length} · bản {x.version}</p></div><span className={`chip ${x.status === "published" ? "chip--success" : x.status === "in_review" ? "chip--warning" : ""}`}>{STATUS_NAME[x.status]}</span>{x.auto_hidden && <span className="chip chip--danger">Tạm ẩn</span>}<MoveButtons ids={[x.id]} to={steps(x.status)} /></div></header>
    {x.reports.length > 0 && <section className="msg msg--err row wrap"><div className="grow"><b>{x.reports.length} báo lỗi đang chờ</b><ul className="bul">{x.reports.map((r) => <li key={r.id}>{{ answer: "Đáp án sai", typo: "Lỗi chính tả", unclear: "Câu khó hiểu" }[r.reason] ?? "Lý do khác"}{r.note && `: ${r.note}`}</li>)}</ul></div><form action={resolveReports}><input type="hidden" name="id" value={x.id} /><button className="btn btn--accent btn--sm">Đã xử lý</button></form></section>}
    <QuestionEditor key={`${x.id}`} q={{ id: x.id, type: x.type, src: x.src, data: x.data, all: x.all, license: x.license_status, source: x.source_ref, difficulty: x.difficulty, format: x.data.passage ? "mã KP | đáp án ; đáp án khác | giải thích" : FORMAT[x.type] }} />
    {x.versions.length > 0 && <details className="card"><summary className="t-h3">Các bản trước ({x.versions.length})</summary><ul className="list">{x.versions.map((v) => <li key={v.version}><div><p className="t-small">Bản {v.version}, thay ngày {v.replaced_at.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p><p lang="en">{v.src}</p></div></li>)}</ul></details>}
    <div className="row between">{prev ? <Link href={`/quan-tri/ngu-phap/${prev.id}`} className="btn btn--soft btn--sm"><ArrowLeft size={17} />Câu trước</Link> : <span />}{next && <Link href={`/quan-tri/ngu-phap/${next.id}`} className="btn btn--soft btn--sm">Câu sau<ArrowRight size={17} /></Link>}</div>
  </div></Shell>;
}
