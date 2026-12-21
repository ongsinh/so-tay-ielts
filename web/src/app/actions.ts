"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signupOpen } from "@/lib/accounts";
import { clientIp, createSession, destroyOtherSessions, destroySession, getUser, hashPassword, rateLimit, requireUser, safePath, verifyPassword } from "@/lib/auth";
import { one, q } from "@/lib/db";

export type FormState = { error?: string; ok?: string; email?: string; name?: string };
const email = z.string().trim().toLowerCase().pipe(z.email("Email không đúng định dạng.").max(200));
const password = z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự.").max(200);
const name = z.string().trim().min(1, "Hãy nhập tên của bạn.").max(60);
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const mail = str(f, "email").trim().toLowerCase().slice(0, 200);
  const [a, b] = await Promise.all([rateLimit(`login-ip:${await clientIp()}`, 30, 900), rateLimit(`login:${mail}`, 10, 900)]);
  if (!a || !b) return { error: "Đăng nhập sai quá nhiều lần. Thử lại sau 15 phút.", email: mail };
  const u = await one("select id,password_hash,locked_at from users where email=$1", [mail]);
  if (!(await verifyPassword(str(f, "password"), u?.password_hash))) return { error: "Email hoặc mật khẩu không đúng.", email: mail };
  if (u.locked_at) return { error: "Tài khoản này đang bị khoá. Hãy liên hệ quản trị viên.", email: mail };
  await createSession(u.id);
  redirect(safePath(f.get("redirect")));
}
export async function register(_: FormState, f: FormData): Promise<FormState> {
  const p = z.object({ email, password, name }).safeParse({ email: str(f, "email"), password: str(f, "password"), name: str(f, "name") });
  const keep = { email: str(f, "email"), name: str(f, "name") };
  if (!p.success) return { error: p.error.issues[0].message, ...keep };
  if (!(await signupOpen())) return { error: "Web đang tắt đăng ký mới. Hãy liên hệ quản trị viên để được tạo tài khoản.", ...keep };
  if (!(await rateLimit(`register:${await clientIp()}`, 10, 3600))) return { error: "Có quá nhiều lượt đăng ký từ mạng này. Thử lại sau một giờ.", ...keep };
  const u = await one("insert into users(email,name,password_hash) values($1,$2,$3) on conflict(email) do nothing returning id", [p.data.email, p.data.name, await hashPassword(p.data.password)]);
  if (!u) return { error: "Email này đã có tài khoản. Hãy đăng nhập.", ...keep };
  await createSession(u.id);
  redirect(safePath(f.get("redirect")));
}
export async function logout() { await destroySession(); redirect("/"); }

export async function saveProfile(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser("/ho-so"), n = name.safeParse(str(f, "name"));
  if (!n.success) return { error: n.error.issues[0].message };
  await q("update users set name=$2,feed_public=$3 where id=$1", [u.id, n.data, f.get("feed") === "on"]);
  revalidatePath("/", "layout");
  return { ok: "Đã lưu thay đổi." };
}
export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser("/ho-so"), p = password.safeParse(str(f, "next"));
  if (!p.success) return { error: p.error.issues[0].message };
  if (!(await rateLimit(`pw:${u.id}`, 10, 900))) return { error: "Thử quá nhiều lần. Chờ 15 phút." };
  const r = await one("select password_hash from users where id=$1", [u.id]);
  if (!(await verifyPassword(str(f, "current"), r.password_hash))) return { error: "Mật khẩu hiện tại không đúng." };
  await q("update users set password_hash=$2 where id=$1", [u.id, await hashPassword(p.data)]);
  await destroyOtherSessions(u.id);
  return { ok: "Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất." };
}
/** Xoá tài khoản: mọi dữ liệu, gồm video đã thêm, bị xoá ngay (BR-17). */
export async function deleteAccount(_: FormState, f: FormData): Promise<FormState> {
  const u = await getUser();
  if (!u) redirect("/");
  if (!(await rateLimit(`pw:${u.id}`, 10, 900))) return { error: "Thử quá nhiều lần. Chờ 15 phút." };
  const r = await one("select password_hash from users where id=$1", [u.id]);
  if (!(await verifyPassword(str(f, "password"), r.password_hash))) return { error: "Mật khẩu không đúng, tài khoản chưa bị xoá." };
  await q("delete from users where id=$1", [u.id]);
  await destroySession();
  redirect("/");
}
