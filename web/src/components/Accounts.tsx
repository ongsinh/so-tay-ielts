"use client";
import { Copy, KeyRound, Lock, LockOpen, LogOut, Settings2, ShieldCheck, ShieldOff, Trash2, UserPlus } from "lucide-react";
import { useState, useTransition } from "react";
import { createAccount, manageAccount, toggleSignup, type Result } from "@/app/quan-tri/tai-khoan/actions";
import { Dialog, useApp } from "./ClientRoot";

export type Row = { id: string; me: boolean; email: string; name: string; role: "student" | "admin"; locked: boolean; created: string; login: string | null; day: string | null; minutes: number; xp: number; devices: number };
type Act = Parameters<typeof manageAccount>[0]["act"];
/** Chạy một thao tác máy chủ; lỗi mạng hay lỗi lạ đều báo thành câu dễ hiểu. */
function useRun() {
  const [busy, start] = useTransition(), { toast } = useApp();
  const run = (fn: () => Promise<Result>, done?: (r: Result) => void) => start(async () => {
    let r: Result; try { r = await fn(); } catch { r = { error: "Chưa thực hiện được. Kiểm tra mạng rồi thử lại." }; }
    toast(r.error ?? r.ok ?? "Đã xong.", Boolean(r.error)); if (!r.error) done?.(r);
  });
  return { busy, run, toast };
}
export function SignupSwitch({ open }: { open: boolean }) {
  const { busy, run } = useRun();
  return <section className="card row wrap"><p className="grow"><b>{open ? "Đang mở đăng ký mới." : "Đã tắt đăng ký mới."}</b> {open ? "Ai có link web cũng tự tạo được tài khoản." : "Chỉ bạn tạo được tài khoản mới. Người đã có tài khoản vẫn đăng nhập bình thường."}</p>
    <button type="button" className={`btn ${open ? "btn--outline" : "btn--primary"}`} disabled={busy} onClick={() => run(() => toggleSignup(!open))}>{open ? <Lock size={17} /> : <LockOpen size={17} />}{open ? "Tắt đăng ký" : "Mở đăng ký"}</button></section>;
}
function Secret({ email, secret, onClose }: { email: string; secret: string; onClose: () => void }) {
  const { toast } = useApp();
  return <div className="stack-s"><p>Gửi thông tin này cho người dùng qua kênh riêng. Mật khẩu chỉ hiện một lần, đóng lại là không xem được nữa.</p><dl className="secret"><dt>Email</dt><dd>{email}</dd><dt>Mật khẩu tạm</dt><dd><code>{secret}</code></dd></dl><p className="t-small">Nhắc họ đổi mật khẩu ở trang Hồ sơ sau khi đăng nhập.</p>
    <div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={async () => { try { await navigator.clipboard.writeText(`${location.origin}/auth/login\nEmail: ${email}\nMật khẩu: ${secret}`); toast("Đã sao chép."); } catch { toast("Trình duyệt không cho sao chép. Hãy bôi đen và chép tay.", true); } }}><Copy size={17} />Sao chép</button><button type="button" className="btn btn--primary" onClick={onClose}>Đã lưu, đóng</button></div></div>;
}
export function NewAccount() {
  const [open, setOpen] = useState(false), [got, setGot] = useState<Result | null>(null), { busy, run } = useRun(), close = () => { setOpen(false); setGot(null); };
  return <><button type="button" className="btn btn--primary btn--sm" onClick={() => setOpen(true)}><UserPlus size={17} />Tạo tài khoản</button>
    <Dialog open={open} onClose={close} title={got ? "Đã tạo tài khoản" : "Tạo tài khoản"}>{got?.secret ? <Secret email={got.email!} secret={got.secret} onClose={close} /> : <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? ""); run(() => createAccount({ name: v("name"), email: v("email"), role: v("role") }), setGot); }}>
      <label>Tên<input className="input" name="name" required maxLength={60} autoComplete="off" /></label><label>Email<input className="input" name="email" type="email" required maxLength={200} autoComplete="off" /></label><label>Vai trò<select className="input select" name="role"><option value="student">Học viên</option><option value="admin">Quản trị viên</option></select></label>
      <p className="t-small">Web sẽ tạo một mật khẩu tạm để bạn gửi cho họ.</p><div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={close}>Huỷ</button><button className="btn btn--primary" disabled={busy}>{busy ? "Đang tạo…" : "Tạo tài khoản"}</button></div></form>}</Dialog></>;
}
export function AccountList({ rows }: { rows: Row[] }) {
  const [id, setId] = useState<string | null>(null), [got, setGot] = useState<Result | null>(null), [ask, setAsk] = useState<Act | null>(null), [typed, setTyped] = useState(""), { busy, run } = useRun();
  const u = rows.find((r) => r.id === id), close = () => { setId(null); setGot(null); setAsk(null); setTyped(""); };
  const go = (act: Act) => u && run(() => manageAccount({ id: u.id, act, confirm: typed }), (r) => { setAsk(null); setTyped(""); if (r.secret) setGot(r); else if (act === "delete") close(); });
  const ASK: Partial<Record<Act, [string, string]>> = u ? {
    lock: [`Khoá ${u.name}? Người này bị đăng xuất ngay và không đăng nhập được cho tới khi bạn mở khoá. Tiến độ học vẫn giữ.`, "Khoá tài khoản"], password: [`Đặt mật khẩu mới cho ${u.name}? Mật khẩu cũ mất hiệu lực và mọi thiết bị bị đăng xuất.`, "Đặt lại mật khẩu"],
    admin: [`Cho ${u.name} làm quản trị viên? Người này sẽ sửa được nội dung và quản lý mọi tài khoản, kể cả của bạn.`, "Cấp quyền quản trị"], student: [`Chuyển ${u.name} về học viên?`, "Chuyển về học viên"], delete: [`Xoá hẳn ${u.name}? Toàn bộ tiến độ, kho từ và video đã thêm sẽ mất, không khôi phục được.`, "Xoá tài khoản"] } : {};
  return <><ul className="list">{rows.map((r) => <li key={r.id} className="acc"><span className="channel__a" aria-hidden>{r.name.trim()[0]?.toUpperCase() ?? "?"}</span><div className="grow"><p className="row wrap" style={{ gap: 6 }}><b>{r.name}</b>{r.me && <span className="chip">Bạn</span>}{r.role === "admin" && <span className="chip chip--tag">Quản trị viên</span>}{r.locked && <span className="chip chip--warning">Đang khoá</span>}</p><p className="t-small acc__mail">{r.email}</p></div>
    <dl className="acc__info"><div><dt>Tạo lúc</dt><dd>{r.created}</dd></div><div><dt>Đăng nhập</dt><dd>{r.login ?? "Chưa ghi nhận"}</dd></div><div><dt>Học gần nhất</dt><dd>{r.day ?? "Chưa học"}</dd></div><div><dt>Đã học</dt><dd className="num">{r.minutes} phút, {r.xp} XP</dd></div></dl>
    {r.me ? <a href="/ho-so" className="btn btn--soft btn--sm">Hồ sơ</a> : <button type="button" className="btn btn--outline btn--sm" aria-label={`Quản lý ${r.name}`} onClick={() => setId(r.id)}><Settings2 size={17} />Quản lý</button>}</li>)}</ul>
    <Dialog open={Boolean(u)} onClose={close} title={got ? "Mật khẩu mới" : u?.name ?? ""}>{u && (got?.secret ? <Secret email={got.email!} secret={got.secret} onClose={close} /> : ask ? <div className="stack-s"><p>{ASK[ask]![0]}</p>{ask === "delete" && <label className="lab">Nhập lại email <b>{u.email}</b> để xác nhận<input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>}
      <div className="dialog__foot"><button type="button" className="btn btn--soft" onClick={() => { setAsk(null); setTyped(""); }}>Quay lại</button><button type="button" className={`btn ${ask === "delete" || ask === "lock" ? "btn--danger" : "btn--primary"}`} disabled={busy || (ask === "delete" && typed.trim().toLowerCase() !== u.email)} onClick={() => go(ask)}>{busy ? "Đang xử lý…" : ASK[ask]![1]}</button></div></div>
      : <div className="stack-s"><p className="t-small acc__mail">{u.email}</p><p className="t-small">{u.devices ? `Đang đăng nhập trên ${u.devices} thiết bị.` : "Không đăng nhập trên thiết bị nào."}</p>
        <button type="button" className="btn btn--soft" onClick={() => setAsk("password")}><KeyRound size={17} />Đặt lại mật khẩu</button>
        <button type="button" className="btn btn--soft" disabled={busy || !u.devices} onClick={() => go("signout")}><LogOut size={17} />Đăng xuất mọi thiết bị</button>
        <button type="button" className="btn btn--soft" onClick={() => setAsk(u.role === "admin" ? "student" : "admin")}>{u.role === "admin" ? <ShieldOff size={17} /> : <ShieldCheck size={17} />}{u.role === "admin" ? "Chuyển về học viên" : "Cấp quyền quản trị"}</button>
        {u.locked ? <button type="button" className="btn btn--soft" disabled={busy} onClick={() => go("unlock")}><LockOpen size={17} />Mở khoá tài khoản</button> : <button type="button" className="btn btn--soft" onClick={() => setAsk("lock")}><Lock size={17} />Khoá tài khoản</button>}
        <button type="button" className="btn btn--soft danger" onClick={() => setAsk("delete")}><Trash2 size={17} />Xoá tài khoản</button></div>)}</Dialog></>;
}
