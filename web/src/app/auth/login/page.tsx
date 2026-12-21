import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions";
import { ActionForm } from "@/components/Form";
import { Logo } from "@/components/Logo";
import { signupOpen } from "@/lib/accounts";
import { getUser, safePath } from "@/lib/auth";
export const metadata = { title: "Đăng nhập" };
export default async function Page({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const to = safePath((await searchParams).redirect);
  if (await getUser()) redirect(to);
  return (
    <main className="auth theme-pink"><div className="card stack">
      <Link href="/" className="row" style={{ textDecoration: "none" }}><Logo /><b className="t-h3">Sổ Tay IELTS</b></Link>
      <h1 className="t-display">Đăng nhập</h1>
      <ActionForm action={login} submit="Đăng nhập" hidden={{ redirect: to }} fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }, { name: "password", label: "Mật khẩu", type: "password", autoComplete: "current-password" }]} />
      {(await signupOpen()) && <p className="t-small">Chưa có tài khoản? <Link href={`/auth/register?redirect=${encodeURIComponent(to)}`}><b>Tạo tài khoản miễn phí</b></Link></p>}
    </div></main>
  );
}
