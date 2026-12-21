"use client";
import { Check, FileUp, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { moveQuestions, runImport, saveGrammar, type ImportResult } from "@/app/quan-tri/ngu-phap/actions";
import { AdminForm } from "@/components/AdminForms";
import { useApp } from "@/components/ClientRoot";
import { grade, solution, type Grade, type Response } from "@/lib/grammar/grade";
import { buildExercise, TYPE_NAME, type ExData } from "@/lib/grammar/parse";
import { isEmpty, QuestionBody } from "./QuestionBody";

const CHIP: Record<string, string> = { draft: "", in_review: "chip--warning", published: "chip--success", archived: "" };
const BTN: Record<string, string> = { in_review: "Gửi duyệt", published: "Xuất bản", archived: "Lưu trữ", draft: "Về nháp" };
export function MoveButtons({ ids, to, after }: { ids: number[]; to: string[]; after?: () => void }) {
  const { toast } = useApp(), router = useRouter(), [busy, go] = useTransition();
  return <>{to.map((t) => <button key={t} type="button" className={`btn btn--sm ${t === "published" ? "btn--accent" : "btn--soft"}`} disabled={busy || !ids.length} onClick={() => go(async () => { const r = await moveQuestions(ids, t); toast(r.text, r.err); if (!r.err) after?.(); router.refresh(); })}>{BTN[t]}</button>)}</>;
}
export type Row = { id: number; type: string; src: string; status: string; statusName: string; license: string | null; lesson: string; label: string; version: number; hidden: boolean; reports: number };
export function QuestionTable({ rows }: { rows: Row[] }) {
  const [sel, setSel] = useState<number[]>([]), all = rows.length > 0 && sel.length === rows.length;
  return <div className="stack-s"><div className="row wrap"><span className="t-small num">Đã chọn {sel.length}</span><MoveButtons ids={sel} to={["in_review", "published", "archived", "draft"]} after={() => setSel([])} /></div>
    <div className="scroll"><table className="tb"><thead><tr><th><input type="checkbox" checked={all} onChange={() => setSel(all ? [] : rows.map((r) => r.id))} aria-label="Chọn tất cả" /></th><th>Bài</th><th>Dạng</th><th>Nội dung</th><th>Trạng thái</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}>
      <td><input type="checkbox" checked={sel.includes(r.id)} onChange={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} aria-label={`Chọn câu ${r.id}`} /></td><td className="num">{r.lesson}<br /><span className="t-small">{r.label}</span></td><td title={TYPE_NAME[r.type][0]}>{r.type}</td>
      <td style={{ minWidth: 320 }}><Link href={`/quan-tri/ngu-phap/${r.id}`}><b lang="en">{r.src}</b></Link></td><td><span className={`chip ${CHIP[r.status]}`}>{r.statusName}</span>{r.hidden && <span className="chip chip--danger">Tạm ẩn</span>}{r.license && <span className="chip">{r.license}</span>}{r.reports > 0 && <span className="chip chip--danger">{r.reports} báo lỗi</span>}{r.version > 1 && <span className="t-small"> bản {r.version}</span>}</td></tr>)}</tbody></table></div></div>;
}

/** Sửa một câu: nội dung là một dòng, phần xem trước dựng lại ngay khi gõ và chấm thử được như học viên. */
export function QuestionEditor({ q }: { q: { id: number; type: string; src: string; data: ExData; all: { id: number; src: string }[]; license: string; source: string; difficulty: number; format: string } }) {
  const [src, setSrc] = useState(q.src), [box, setBox] = useState((q.data.box ?? q.data.set ?? []).join(", ")), [passage, setPassage] = useState(q.data.passage ?? ""), [license, setLicense] = useState(q.license);
  const [value, setValue] = useState<Response>(null), [res, setRes] = useState<Grade | null>(null), hasBox = Boolean(q.data.box || q.data.set);
  const built = useMemo(() => {
    const words = box.split(",").map((x) => x.trim()).filter(Boolean), data: ExData = { ...q.data, ...(q.data.box && { box: words }), ...(q.data.set && { set: words }), ...(q.data.passage && { passage }) };
    try { return { data, x: buildExercise({ type: q.type, data, src: q.all.map((a) => (a.id === q.id ? src.replace(/\s*\n\s*/g, " ").trim() : a.src)) }).questions[q.all.findIndex((a) => a.id === q.id)] }; } catch (e) { return { error: (e as Error).message }; }
  }, [src, box, passage, q]);
  const reset = () => { setValue(null); setRes(null); };
  return <div className="cols"><section className="card stack-s"><h2 className="t-h3">Nội dung</h2><AdminForm action={saveGrammar} label="Lưu câu hỏi"><input type="hidden" name="id" value={q.id} />
    <label>Câu hỏi<textarea className="input" name="src" rows={6} value={src} onChange={(e) => { setSrc(e.target.value); reset(); }} spellCheck={false} required /></label><p className="t-small">Các phần cách nhau bằng “ | ”. Dạng {q.type}: <code>{q.format}</code></p>
    {hasBox && <label>Hộp từ dùng chung cho cả bài luyện<input className="input" name="box" value={box} onChange={(e) => { setBox(e.target.value); reset(); }} /></label>}
    {q.data.passage && <label>Đoạn văn dùng chung<textarea className="input" name="passage" rows={8} value={passage} onChange={(e) => setPassage(e.target.value)} /></label>}
    <div className="row wrap"><label>Độ khó<select className="input select" name="difficulty" defaultValue={q.difficulty}><option value="1">1 · Dễ</option><option value="2">2 · Vừa</option><option value="3">3 · Khó</option></select></label>
      <label>Bản quyền<select className="input select" name="license" value={license} onChange={(e) => setLicense(e.target.value)}><option value="original">Tự soạn</option><option value="licensed">Có giấy phép</option><option value="internal_only">Chỉ nội bộ</option></select></label>{license !== "original" && <label className="grow">Nguồn<input className="input" name="source" defaultValue={q.source === "ORIGINAL" ? "" : q.source} required /></label>}</div></AdminForm></section>
    <section className="card stack theme-mint"><h2 className="t-h3">Xem trước như học viên</h2>{built.x ? <><QuestionBody type={q.type} data={built.x.data} block={built.data} value={value} onChange={(v) => { setValue(v); setRes(null); }} done={Boolean(res)} ok={res?.status === "ok"} solution={res ? solution(q.type, built.x.data, built.x.answers) : undefined} name={String(q.id)} />
      <div className="row">{res ? <button type="button" className="btn btn--soft btn--sm" onClick={reset}>Làm lại</button> : <button type="button" className="btn btn--primary btn--sm" disabled={isEmpty(value)} onClick={() => setRes(grade(q.type, built.x.data, built.x.answers, value))}>Chấm thử</button>}{res && <span className={`chip ${res.status === "ok" ? "chip--success" : res.status === "bad" ? "chip--danger" : "chip--warning"}`}>{res.status === "ok" ? <><Check />Đúng</> : res.status === "bad" ? <><X />Sai</> : `${res.points * 100}% điểm`}</span>}</div>
      <p className="t-small"><b>Đáp án được chấp nhận:</b> <span lang="en">{solution(q.type, built.x.data, built.x.answers).join(" hoặc ")}</span></p><p className="t-small"><b>Giải thích:</b> {built.x.explanation}</p><p className="row wrap">{built.x.kps.map((k) => <span key={k} className="chip chip--tag">{k}</span>)}</p></> : <p className="msg msg--err" role="alert">{built.error}</p>}</section></div>;
}

const SAMPLE = `lesson,type,content,box,instruction
B1-U1,Q01,"G01.1 | She usually [*walks/is walking] to work. | Thói quen dùng hiện tại đơn (G01.1).",,
B1-U1,Q02,"G01.2 | Be quiet! The baby ___ . | sleeps / *is sleeping / slept | Hành động đang diễn ra lúc nói dùng hiện tại tiếp diễn (G01.2).",,`;
export function ImportForm() {
  const { toast } = useApp(), [text, setText] = useState(""), [r, setR] = useState<ImportResult | null>(null), [busy, go] = useTransition();
  const run = (write: boolean) => go(async () => { try { const x = await runImport(text, write); setR(x); if (x.written) { toast(`Đã nhập ${x.written} câu ở trạng thái nháp.`); setText(""); } } catch { toast("Không nhập được. Tệp có thể quá lớn, hãy chia nhỏ rồi thử lại.", true); } });
  const ok = r && !r.errors.length && !r.written && r.total > 0;
  return <div className="form"><div className="row wrap"><label className="btn btn--soft btn--sm" style={{ display: "inline-flex" }}><FileUp size={17} />Chọn tệp CSV hoặc JSON<input type="file" accept=".csv,.json,.txt" className="sr" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { setText(await f.text()); setR(null); } }} /></label><button type="button" className="btn btn--soft btn--sm" onClick={() => { setText(SAMPLE); setR(null); }}>Dùng mẫu</button></div>
    <label>Dữ liệu<textarea className="input" rows={12} value={text} onChange={(e) => { setText(e.target.value); setR(null); }} spellCheck={false} placeholder="lesson,type,content,box,instruction,license,source" /></label>
    <div className="row"><button type="button" className="btn btn--outline btn--sm" disabled={busy || !text.trim()} onClick={() => run(false)}>{busy ? "Đang xử lý…" : "Kiểm tra dữ liệu"}</button><button type="button" className="btn btn--primary btn--sm" disabled={busy || !ok} onClick={() => run(true)}>Nhập vào bản nháp</button></div>
    <div role="status">{r && (r.written ? <p className="msg msg--ok">Đã nhập {r.written} câu. <Link href="/quan-tri/ngu-phap?trang-thai=draft"><b>Xem các câu nháp</b></Link></p> : r.errors.length ? <div className="msg msg--err stack-s"><b>{r.errors.length} dòng có lỗi. Sửa hết lỗi rồi mới nhập được.</b><ul className="bul">{r.errors.map((e, i) => <li key={i}>{e.row > 0 && `Dòng ${e.row}: `}{e.message}</li>)}</ul></div> : <p className="msg msg--ok">{r.total} câu hợp lệ, tạo {r.groups.length} bài luyện: {r.groups.map((g) => `${g.lesson} ${g.type} (${g.n} câu)`).join(", ")}.</p>)}</div></div>;
}
