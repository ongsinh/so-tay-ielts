import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { AccountList, NewAccount, SignupSwitch } from "@/components/Accounts";
import { Shell } from "@/components/Shell";
import { accountCounts, listAccounts, signupOpen } from "@/lib/accounts";
import { requireAdmin } from "@/lib/auth";
export const metadata = { title: "Quản lý tài khoản" };
const when = (d: Date | null) => (d ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(d) : null);
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin(), s = await searchParams, g = (k: string) => (typeof s[k] === "string" ? (s[k] as string) : "");
  const f = { q: g("q").trim().slice(0, 100), role: ["student", "admin"].includes(g("vaitro")) ? g("vaitro") : "", state: ["khoa", "mo"].includes(g("trangthai")) ? g("trangthai") : "", page: Math.floor(Number(g("trang"))) || 1 };
  const [open, n, r] = await Promise.all([signupOpen(), accountCounts(), listAccounts(f)]);
  const url = (page: number) => `/quan-tri/tai-khoan?${new URLSearchParams(Object.entries({ q: f.q, vaitro: f.role, trangthai: f.state, trang: String(page) }).filter(([, v]) => v))}`;
  const tiles: [number, string][] = [[n.all, "tài khoản"], [n.fresh, "mới trong 7 ngày"], [n.active, "có học trong 7 ngày"], [n.admins, "quản trị viên"], [n.locked, "đang khoá"]];
  return <Shell user={me} active="/quan-tri" theme="kraft"><div className="stack">
    <header className="page-header"><div className="row wrap"><Link href="/quan-tri" className="btn btn--icon" aria-label="Về trang quản trị"><ArrowLeft size={19} /></Link><h1 className="t-display grow">Quản lý tài khoản</h1><NewAccount /></div></header>
    <section className="tiles" aria-label="Thống kê tài khoản">{tiles.map(([v, l]) => <div key={l} className="tile"><b className="num">{v}</b><span className="t-small">{l}</span></div>)}</section>
    <SignupSwitch open={open} />
    <section className="card stack-s"><form className="filters" role="search"><div className="field search"><Search className="field__icon" /><input className="input" name="q" defaultValue={f.q} placeholder="Tìm theo tên hoặc email" aria-label="Tìm tài khoản" /></div>
      <select name="vaitro" defaultValue={f.role} aria-label="Vai trò" className="input select" style={{ width: "auto" }}><option value="">Mọi vai trò</option><option value="student">Học viên</option><option value="admin">Quản trị viên</option></select>
      <select name="trangthai" defaultValue={f.state} aria-label="Trạng thái" className="input select" style={{ width: "auto" }}><option value="">Mọi trạng thái</option><option value="mo">Đang hoạt động</option><option value="khoa">Đang khoá</option></select>
      <button className="btn btn--primary btn--sm">Lọc</button><span className="t-small num">{r.total} tài khoản</span></form>
      {r.rows.length ? <AccountList rows={r.rows.map((u) => ({ id: u.id, me: u.id === me.id, email: u.email, name: u.name, role: u.role, locked: u.locked, created: when(u.created_at)!, login: when(u.login_at), day: u.day && u.day.split("-").reverse().join("/"), minutes: Math.round(u.seconds / 60), xp: u.xp, devices: u.devices }))} /> : <div className="empty"><p className="t-h3">Không có tài khoản nào khớp</p><Link href="/quan-tri/tai-khoan" className="btn btn--soft">Bỏ bộ lọc</Link></div>}
      {r.pages > 1 && <nav className="row between" aria-label="Phân trang">{r.page > 1 ? <Link className="btn btn--soft btn--sm" href={url(r.page - 1)}>Trang trước</Link> : <span />}<span className="t-small num">Trang {r.page}/{r.pages}</span>{r.page < r.pages ? <Link className="btn btn--soft btn--sm" href={url(r.page + 1)}>Trang sau</Link> : <span />}</nav>}
    </section></div></Shell>;
}
