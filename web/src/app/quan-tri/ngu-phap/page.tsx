import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ImportForm, QuestionTable } from "@/components/grammar/Admin";
import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { counts, coverage, LICENSE_NAME, listQuestions, openReports, PER_PAGE, STATUS_NAME } from "@/lib/grammar/admin";
import { FORMAT, TYPE_NAME } from "@/lib/grammar/parse";
import { roadmap, topicList } from "@/lib/grammar/server";
import { resolveReports } from "./actions";
export const metadata = { title: "Quản trị ngữ pháp" };
const TABS = [["cau-hoi", "Câu hỏi"], ["nhap", "Nhập hàng loạt"], ["do-phu", "Độ phủ"], ["bao-loi", "Báo lỗi"]] as const;
const REASON: Record<string, string> = { answer: "Đáp án sai", typo: "Lỗi chính tả", unclear: "Câu khó hiểu", other: "Lý do khác" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireAdmin(), s = await searchParams, tab = TABS.find((t) => t[0] === s.tab)?.[0] ?? "cau-hoi", c = await counts();
  const tiles: [number, string][] = [[c.published, "đã xuất bản"], [c.in_review, "chờ duyệt"], [c.draft, "nháp"], [c.hidden, "tạm ẩn do báo lỗi"]];
  return <Shell user={user} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row"><Link href="/quan-tri" className="btn btn--icon" aria-label="Về trang quản trị"><ArrowLeft size={19} /></Link><h1 className="t-display grow">Nội dung ngữ pháp</h1></div></header>
    <section className="tiles">{tiles.map(([n, l]) => <div key={l} className="tile"><b className="num">{n.toLocaleString("vi-VN")}</b><span className="t-small">{l}</span></div>)}</section>
    <nav className="seg seg--scroll" aria-label="Mục quản trị">{TABS.map(([k, n]) => <Link key={k} href={`/quan-tri/ngu-phap?tab=${k}`} className="seg__item" role="tab" aria-selected={tab === k}>{n}{k === "bao-loi" && c.reports > 0 && <span className="count">{c.reports}</span>}</Link>)}</nav>
    {tab === "cau-hoi" ? <Questions s={s} /> : tab === "nhap" ? <Import /> : tab === "do-phu" ? <Coverage /> : <Reports />}
  </div></Shell>;
}
async function Questions({ s }: { s: Record<string, string | undefined> }) {
  const f = { lesson: s.bai ?? "", topic: s.kt ?? "", type: s.dang ?? "", status: s["trang-thai"] ?? "", license: s["ban-quyen"] ?? "", q: (s.q ?? "").trim().slice(0, 100), page: Math.max(1, Math.min(1000, Math.trunc(Number(s.trang)) || 1)) };
  const [{ rows, total }, topics, r] = await Promise.all([listQuestions(f), topicList(), roadmap(null)]), pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (p: number) => `/quan-tri/ngu-phap?${new URLSearchParams(Object.entries({ bai: f.lesson, kt: f.topic, dang: f.type, "trang-thai": f.status, "ban-quyen": f.license, q: f.q, trang: String(p) }).filter(([, v]) => v))}`;
  const Pick = ({ name, label, value, children }: { name: string; label: string; value: string; children: React.ReactNode }) => <select key={value} name={name} aria-label={label} defaultValue={value} className="input select" style={{ width: "auto", maxWidth: 230 }}><option value="">{label}</option>{children}</select>;
  return <section className="card stack-s"><form className="filters" role="search">
    <Pick name="bai" label="Mọi bài học" value={f.lesson}>{r.lessons.map((l) => <option key={l.id} value={l.id}>{l.id} · {l.name_vi}</option>)}</Pick><Pick name="kt" label="Mọi chủ điểm" value={f.topic}>{topics.map((t) => <option key={t.code} value={t.code}>{t.code} · {t.name_vi}</option>)}{f.topic.includes(".") && <option value={f.topic}>{f.topic}</option>}</Pick><Pick name="dang" label="Mọi dạng câu" value={f.type}>{Object.entries(TYPE_NAME).map(([k, v]) => <option key={k} value={k}>{k} · {v[0]}</option>)}</Pick>
    <Pick name="trang-thai" label="Mọi trạng thái" value={f.status}>{Object.entries(STATUS_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Pick><Pick name="ban-quyen" label="Mọi bản quyền" value={f.license}>{Object.entries(LICENSE_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Pick>
    <input className="input" name="q" defaultValue={f.q} placeholder="Tìm trong nội dung câu" aria-label="Tìm trong nội dung câu" style={{ width: 220 }} /><button className="btn btn--primary btn--sm">Lọc</button></form>
    {rows.length ? <QuestionTable key={href(f.page)} rows={rows.map((x) => ({ id: x.id, type: x.type, src: x.src.slice(x.src.indexOf("|") + 1).trim(), status: x.status, statusName: STATUS_NAME[x.status], license: x.license_status === "original" ? null : LICENSE_NAME[x.license_status], lesson: x.lesson, label: `bài ${x.ex + 1}, câu ${x.idx + 1}`, version: x.version, hidden: x.auto_hidden, reports: x.reports }))} /> : <div className="empty"><p className="t-h3">Không có câu hỏi nào khớp bộ lọc</p></div>}
    {total > 0 && <div className="row between"><span className="t-small num">{total.toLocaleString("vi-VN")} câu · trang {f.page}/{pages}</span><span className="row">{f.page > 1 && <Link className="btn btn--soft btn--sm" href={href(f.page - 1)}>Trang trước</Link>}{f.page < pages && <Link className="btn btn--soft btn--sm" href={href(f.page + 1)}>Trang sau</Link>}</span></div>}</section>;
}
const Import = () => <div className="cols"><section className="card stack-s"><h2 className="t-h2">Nhập từ CSV hoặc JSON</h2><ImportForm /></section>
  <section className="card stack-s"><h2 className="t-h3">Cách soạn tệp</h2><ul className="bul t-small stack-s"><li><b>lesson</b>: mã bài, ví dụ B1-U4. <b>type</b>: mã dạng câu. <b>content</b>: nội dung câu theo mẫu bên dưới.</li><li><b>box</b>: các từ trong hộp, chỉ dùng cho Q05 và Q06.</li><li><b>instruction</b>, <b>license</b>, <b>source</b>: không bắt buộc. Câu không tự soạn phải ghi license và source.</li><li>Các dòng liền nhau cùng bài, cùng dạng được gom thành một bài luyện.</li><li>Câu nhập vào ở trạng thái nháp, cần gửi duyệt rồi mới xuất bản.</li></ul>
    <div className="scroll"><table className="tb tb--form"><thead><tr><th>Dạng</th><th>Mẫu cột content</th></tr></thead><tbody>{Object.entries(FORMAT).map(([k, v]) => <tr key={k}><td title={TYPE_NAME[k][0]}><b>{k}</b></td><td className="t-small"><code>{v}</code></td></tr>)}</tbody></table></div></section></div>;
async function Coverage() {
  const { lessons, kps } = await coverage(), n = new Map(kps.map((k) => [k.code, k.n])), low = kps.filter((k) => k.n < 5);
  return <section className="card stack-s"><h2 className="t-h2">Độ phủ câu hỏi</h2>{low.length ? <p className="msg msg--err">{low.length} điểm kiến thức có dưới 5 câu: {low.map((k) => `${k.code} (${k.n})`).join(", ")}.</p> : <p className="msg msg--ok">Cả {kps.length} điểm kiến thức đều có từ 5 câu đã xuất bản.</p>}
    <div className="scroll"><table className="tb matrix"><thead><tr><th>Bài</th><th>Tên bài</th><th>Bài luyện</th><th>Câu xuất bản</th><th>Chưa xuất bản</th><th>Điểm kiến thức (số câu)</th><th>Dạng câu</th></tr></thead><tbody>{lessons.map((l) => <tr key={l.id}><td><Link href={`/quan-tri/ngu-phap?bai=${l.id}`}><b>{l.id}</b></Link></td><td>{l.name_vi}</td><td className="num">{l.exercises}</td><td className={`num ${l.live < 20 ? "low" : ""}`}>{l.live}</td><td className="num">{l.waiting || ""}</td><td style={{ whiteSpace: "normal", minWidth: 260 }}>{l.kind === "V" ? `${l.vocab}: ${l.entries} mục từ` : l.kps.map((k, i) => <span key={k} className={(n.get(k) ?? 0) < 5 ? "low" : ""}>{i > 0 && ", "}<Link href={`/quan-tri/ngu-phap?kt=${k}`}>{k}</Link> ({n.get(k) ?? 0})</span>)}</td><td style={{ whiteSpace: "normal", minWidth: 180 }} className="t-small">{l.types.join(", ")}</td></tr>)}</tbody></table></div></section>;
}
async function Reports() {
  const list = await openReports();
  return <section className="card">{list.length ? <ul className="list">{list.map((x) => <li key={x.id} style={{ alignItems: "flex-start" }}><div className="grow stack-s"><p lang="en"><b>{x.src.slice(x.src.indexOf("|") + 1).trim()}</b></p><p className="t-small">{x.lesson} · {TYPE_NAME[x.type][0]}{x.auto_hidden && " · đang tạm ẩn"}</p><ul className="bul t-small">{x.reports.map((r, i) => <li key={i}>{REASON[r.reason] ?? r.reason}{r.note && `: ${r.note}`}</li>)}</ul></div><Link className="btn btn--outline btn--sm" href={`/quan-tri/ngu-phap/${x.id}`}>Sửa câu</Link><form action={resolveReports}><input type="hidden" name="id" value={x.id} /><button className="btn btn--accent btn--sm">Đã xử lý</button></form></li>)}</ul> : <div className="empty"><p className="t-h3">Không có báo lỗi nào đang chờ</p><p>Câu bị từ 3 người báo lỗi sẽ tạm ẩn cho tới khi bạn xử lý.</p></div>}</section>;
}
