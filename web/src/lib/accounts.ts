import "server-only";
import { randomInt } from "node:crypto";
import type { PoolClient } from "pg";
import { one, q } from "./db";

/** Mặc định mở; chỉ đóng khi quản trị tắt. */
export const signupOpen = async () => (await one<{ value: boolean }>("select value from app_settings where key='signup_open'"))?.value !== false;
export const setSignup = (open: boolean) => q("insert into app_settings(key,value) values('signup_open',$1) on conflict(key) do update set value=$1,updated_at=now()", [JSON.stringify(open)]);

/** Mật khẩu tạm: bỏ các ký tự dễ nhầm như 0/O, 1/l/I. */
const ABC = "abcdefghjkmnpqrstuvwxyz23456789";
export const tempPassword = () => Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => ABC[randomInt(ABC.length)]).join("")).join("-");

export const PAGE = 30;
export type Filter = { q: string; role: string; state: string; page: number };
export type Account = { id: string; email: string; name: string; role: "student" | "admin"; locked: boolean; created_at: Date; login_at: Date | null; day: string | null; seconds: number; xp: number; devices: number };
export async function listAccounts(f: Filter) {
  const where = "($1='' or strpos(lower(u.name),lower($1))>0 or strpos(u.email,lower($1))>0) and ($2='' or u.role=$2) and ($3='' or (u.locked_at is not null)=($3='khoa'))", args = [f.q, f.role, f.state];
  const total = (await one<{ n: number }>(`select count(*) n from users u where ${where}`, args))!.n, pages = Math.max(1, Math.ceil(total / PAGE)), page = Math.min(Math.max(1, f.page), pages);
  const rows = await q<Account>(`select u.id,u.email,u.name,u.role,u.locked_at is not null locked,u.created_at,
      coalesce(u.last_login_at,(select max(expires_at)-interval '30 days' from sessions s where s.user_id=u.id)) login_at,
      d.day,coalesce(d.seconds,0)::int seconds,coalesce(d.xp,0)::int xp,(select count(*) from sessions s where s.user_id=u.id and s.expires_at>now()) devices
    from users u left join lateral (select max(day) filter (where active or seconds>0 or xp>0) as day,sum(seconds) seconds,sum(xp) xp from study_days where user_id=u.id) d on true
    where ${where} order by u.created_at desc,u.id limit ${PAGE} offset ${(page - 1) * PAGE}`, args);
  return { rows, total, page, pages };
}
export const accountCounts = async () => (await one<{ all: number; admins: number; locked: number; fresh: number; active: number }>(
  `select count(*) as all,count(*) filter (where role='admin') admins,count(*) filter (where locked_at is not null) locked,count(*) filter (where created_at>now()-interval '7 days') fresh,
   (select count(distinct user_id) from study_days where day>(now() at time zone 'Asia/Ho_Chi_Minh')::date-7 and (active or seconds>0 or xp>0)) active from users`))!;
/** Khoá các dòng quản trị để hai thao tác cùng lúc không thể làm web mất hết quản trị. */
export async function otherAdmins(id: string, c: PoolClient) {
  return (await q<{ id: string; ok: boolean }>("select id,locked_at is null ok from users where role='admin' order by id for update", [], c)).filter((x) => x.id !== id && x.ok).length;
}
