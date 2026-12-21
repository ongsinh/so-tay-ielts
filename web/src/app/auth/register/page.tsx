import Link from "next/link";
import { redirect } from "next/navigation";
import { register } from "@/app/actions";
import { ActionForm } from "@/components/Form";
import { Logo } from "@/components/Logo";
import { signupOpen } from "@/lib/accounts";
import { getUser, safePath } from "@/lib/auth";
export const metadata = { title: "Tạo tài khoản" };
export default async function Page({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const to = safePath((await searchParams).redirect);
  if (await getUser()) redirect(to);
  return (
    <main className="auth theme-pink"><div className="card stack">
      <Link href="/" className="row" style={{ textDecoration: "none" }}><Logo /><b className="t-h3">Sổ Tay IELTS</b></Link>
      <h1 className="t-display">Tạo tài khoản</h1>
      {!(await signupOpen()) ? <p className="msg msg--info">Web đang tắt đăng ký mới. Hãy liên hệ quản trị viên để được tạo tài khoản.</p> : <ActionForm action={register} submit="Tạo tài khoản" hidden={{ redirect: to }} fields={[{ name: "name", label: "Tên của bạn", autoComplete: "name" }, { name: "email", label: "Email", type: "email", autoComplete: "email" }, { name: "password", label: "Mật khẩu", type: "password", autoComplete: "new-password", minLength: 8, hint: "Ít nhất 8 ký tự" }]} />}
      <p className="t-small">Đã có tài khoản? <Link href={`/auth/login?redirect=${encodeURIComponent(to)}`}><b>Đăng nhập</b></Link></p>
    </div></main>
  );
}
