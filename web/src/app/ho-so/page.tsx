import Link from "next/link";
import { changePassword, deleteAccount, logout, saveProfile } from "@/app/actions";
import { ActionForm } from "@/components/Form";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { stats } from "@/lib/learn";
export const metadata = { title: "Hồ sơ" };
export default async function Page() {
  const u = await requireUser("/ho-so"), s = await stats(u.id), h = s.seconds / 3600;
  const tiles: [string | number, string][] = [[s.streak, "ngày liên tiếp"], [s.xp, "tổng XP"], [h < 1 ? `${Math.round(s.seconds / 60)} phút` : `${h.toFixed(1).replace(".", ",")} giờ`, "thời gian học"], [s.dictation, "câu đã chép"], [s.shadowing, "câu đã nói"], [s.quizzes, "lượt Quiz"], [s.words, "từ đã lưu"]];
  return <Shell user={u} active="/ho-so" theme="sky"><div className="stack">
    <header className="page-header"><div className="row wrap"><h1 className="t-display grow">{u.name}</h1><span className="t-small">{u.email}</span><Link href="/bang-tin" className="btn btn--outline btn--sm show-m">Bảng tin</Link>{u.role === "admin" && <Link href="/quan-tri" className="btn btn--outline btn--sm show-m">Quản trị</Link>}<form action={logout}><button className="btn btn--outline btn--sm">Đăng xuất</button></form></div></header>
    <section className="tiles" aria-label="Thống kê">{tiles.map(([n, l]) => <div key={l} className="tile"><b className="num">{n}</b><span className="t-small">{l}</span></div>)}</section>
    <div className="cols">
      <section className="card stack"><h2 className="t-h2">Thông tin cá nhân.</h2><ActionForm action={saveProfile} submit="Lưu thay đổi" fields={[{ name: "name", label: "Tên hiển thị", defaultValue: u.name, autoComplete: "name" }]}><label className="check"><input type="checkbox" name="feed" defaultChecked={u.feed_public} key={String(u.feed_public)} /><span>Hiện hoạt động của tôi trên Bảng tin<br /><span className="t-small">Chỉ hiện tên tính năng và thời điểm, không hiện tên bài</span></span></label></ActionForm></section>
      <div className="stack"><section className="card stack"><h2 className="t-h2">Đổi mật khẩu.</h2><ActionForm action={changePassword} submit="Đổi mật khẩu" fields={[{ name: "current", label: "Mật khẩu hiện tại", type: "password", autoComplete: "current-password" }, { name: "next", label: "Mật khẩu mới", type: "password", autoComplete: "new-password", minLength: 8, hint: "Ít nhất 8 ký tự" }]} /></section>
        <details className="card"><summary style={{ cursor: "pointer", fontWeight: 800 }}>Xoá tài khoản</summary><div className="stack" style={{ marginTop: 14 }}><p>Toàn bộ tiến độ, kho từ và video bạn đã thêm sẽ bị xoá ngay, không khôi phục được.</p><ActionForm danger action={deleteAccount} submit="Xoá vĩnh viễn tài khoản" fields={[{ name: "password", label: "Nhập mật khẩu để xác nhận", type: "password", autoComplete: "current-password" }]} /></div></details></div>
    </div></div></Shell>;
}
