"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { otherAdmins, setSignup, tempPassword } from "@/lib/accounts";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { one, q, tx } from "@/lib/db";

export type Result = { error?: string; ok?: string; secret?: string; email?: string };
const PATH = "/quan-tri/tai-khoan";
export async function toggleSignup(open: boolean): Promise<Result> {
  await requireAdmin();
  await setSignup(z.boolean().parse(open));
  revalidatePath(PATH);
  return { ok: open ? "Đã mở đăng ký mới." : "Đã tắt đăng ký mới." };
}
export async function createAccount(input: { name: string; email: string; role: string }): Promise<Result> {
  await requireAdmin();
  const p = z.object({ name: z.string().trim().min(1, "Hãy nhập tên.").max(60), email: z.string().trim().toLowerCase().pipe(z.email("Email không đúng định dạng.").max(200)), role: z.enum(["student", "admin"]) }).safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const secret = tempPassword(), u = await one("insert into users(email,name,role,password_hash) values($1,$2,$3,$4) on conflict(email) do nothing returning id", [p.data.email, p.data.name, p.data.role, await hashPassword(secret)]);
  if (!u) return { error: "Email này đã có tài khoản." };
  revalidatePath(PATH);
  return { ok: "Đã tạo tài khoản.", secret, email: p.data.email };
}
const Do = z.object({ id: z.uuid(), act: z.enum(["lock", "unlock", "admin", "student", "password", "signout", "delete"]), confirm: z.string().max(200).default("") });
export async function manageAccount(input: z.input<typeof Do>): Promise<Result> {
  const me = await requireAdmin(), p = Do.safeParse(input);
  if (!p.success) return { error: "Yêu cầu không hợp lệ." };
  const { id, act, confirm } = p.data;
  if (id === me.id) return { error: "Không thể thao tác trên chính tài khoản đang dùng. Hãy đổi mật khẩu ở trang Hồ sơ." };
  const secret = act === "password" ? tempPassword() : undefined, hash = secret && (await hashPassword(secret));
  const r = await tx(async (c): Promise<Result> => {
    const left = await otherAdmins(id, c), u = await one<{ email: string; name: string; role: string }>("select email,name,role from users where id=$1 for update", [id], c);
    if (!u) return { error: "Tài khoản này không còn tồn tại." };
    if (u.role === "admin" && ["lock", "student", "delete"].includes(act) && !left) return { error: "Web cần còn ít nhất một quản trị viên." };
    if (act === "delete") {
      if (confirm.trim().toLowerCase() !== u.email) return { error: "Email nhập lại chưa khớp, tài khoản chưa bị xoá." };
      await q("delete from users where id=$1", [id], c);
      return { ok: `Đã xoá tài khoản ${u.name}.` };
    }
    if (act === "lock") await q("update users set locked_at=coalesce(locked_at,now()) where id=$1", [id], c);
    if (act === "unlock") await q("update users set locked_at=null where id=$1", [id], c);
    if (act === "admin" || act === "student") await q("update users set role=$2 where id=$1", [id, act], c);
    if (act === "password") await q("update users set password_hash=$2 where id=$1", [id, hash], c);
    if (act === "lock" || act === "password" || act === "signout") await q("delete from sessions where user_id=$1", [id], c);
    return { ok: { lock: `Đã khoá ${u.name}.`, unlock: `Đã mở khoá ${u.name}.`, admin: `${u.name} giờ là quản trị viên.`, student: `${u.name} giờ là học viên.`, password: "Đã đặt lại mật khẩu.", signout: `Đã đăng xuất ${u.name} khỏi mọi thiết bị.` }[act], secret, email: secret && u.email };
  });
  revalidatePath(PATH);
  return r;
}
