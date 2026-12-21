import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/AdminForms";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { adminSet, adminWords } from "@/lib/vocab/admin";
import { dropWordForm, putWordsForm, saveSetForm, toggleSetForm } from "../actions";
import { SetFields } from "../SetFields";
export const metadata = { title: "Sửa bộ từ" };
const COLS = "từ | loại từ | phiên âm UK | trình độ | nghĩa | câu ví dụ | dịch ví dụ | cụm từ; cụm từ | đồng nghĩa; … | họ từ; …";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tu?: string }> }) {
  const user = await requireAdmin(), id = Math.trunc(Number((await params).id)) || 0, s = await adminSet(id), sp = await searchParams; if (!s) notFound();
  const words = await adminWords(id), edit = words.find((w) => w.id === Number(sp.tu));
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row wrap"><Link href="/quan-tri/tu-vung" className="btn btn--icon" aria-label="Về danh sách bộ từ"><ArrowLeft size={19} /></Link><h1 className="t-h1 grow">{s.name}</h1><span className={`chip ${s.published ? "chip--success" : "chip--warning"}`}>{s.published ? "Đang hiện" : "Đang ẩn"}</span><form action={toggleSetForm}><input type="hidden" name="id" value={s.id} /><button className="btn btn--soft btn--sm">{s.published ? "Ẩn bộ này" : "Hiện bộ này"}</button></form><Link href={`/tu-vung/bo/${s.slug}`} className="btn btn--outline btn--sm">Xem như học viên</Link></div></header>
    <div className="cols"><section className="card stack-s"><h2 className="t-h2">{edit ? "Sửa từ" : "Thêm hoặc sửa từ"}</h2><AdminForm key={edit?.id ?? 0} action={putWordsForm} label="Ghi các từ"><input type="hidden" name="id" value={s.id} /><label>Mỗi dòng một từ<textarea className="input" name="rows" rows={6} required defaultValue={edit?.line} placeholder={COLS} /></label></AdminForm><p className="t-small">Thứ tự cột: {COLS}. Từ đã có trong kho thì chỉ cần ghi mình từ đó. Ghi lại một từ có sẵn sẽ thay nội dung của từ ở mọi bộ.</p></section>
      <section className="card stack-s"><h2 className="t-h3">Thông tin bộ từ</h2><AdminForm action={saveSetForm}><SetFields s={s} /></AdminForm></section></div>
    <section className="card stack-s"><h2 className="t-h2">{words.length} từ trong bộ</h2>{words.length ? <ul className="list">{words.map((w) => { const c = w.line.split(" | "); return <li key={w.id}><p className="grow"><b lang="en">{c[0]}</b> · {c.slice(1, 6).filter(Boolean).join(" · ")}</p><Link className="btn btn--soft btn--sm" href={`/quan-tri/tu-vung/${s.id}?tu=${w.id}`}>Sửa</Link><form action={dropWordForm}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="word" value={w.id} /><button className="btn btn--icon" aria-label={`Bỏ ${c[0]} khỏi bộ`} title="Bỏ khỏi bộ"><Trash2 size={17} /></button></form></li>; })}</ul> : <p>Chưa có từ nào. Dán danh sách từ vào khung ở trên.</p>}</section>
  </div></Shell>;
}
