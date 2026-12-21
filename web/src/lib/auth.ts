import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one, q } from "./db";

const kdf = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = "sti_session", DAYS = 30;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type User = { id: string; email: string; name: string; role: "student" | "admin"; feed_public: boolean; has_password: boolean; created_at: Date; voice: "uk" | "us" };

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await kdf(pw, salt, 64)).toString("hex")}`;
}
export async function verifyPassword(pw: string, stored: string | null | undefined) {
  // luôn chạy scrypt để thời gian phản hồi không lộ việc email có tồn tại hay không
  const [salt, hash] = (stored ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const h = await kdf(pw, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(h, Buffer.from(hash, "hex")) && Boolean(stored);
}
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await q("delete from sessions where user_id=$1 and expires_at<now()", [userId]);
  await q("update users set last_login_at=now() where id=$1", [userId]);
  await q("insert into sessions(token_hash,user_id,expires_at) values($1,$2,now()+make_interval(days=>$3))", [sha(token), userId, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
}
export async function destroySession() {
  const jar = await cookies(), t = jar.get(COOKIE)?.value;
  if (t) await q("delete from sessions where token_hash=$1", [sha(t)]);
  jar.delete(COOKIE);
}
export async function destroyOtherSessions(userId: string) {
  const t = (await cookies()).get(COOKIE)?.value ?? "";
  await q("delete from sessions where user_id=$1 and token_hash<>$2", [userId, sha(t)]);
}
export const getUser = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return (await one<User>(
    `select u.id,u.email,u.name,u.role,u.feed_public,u.password_hash is not null has_password,u.created_at,u.voice
     from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at>now() and u.locked_at is null`, [sha(t)])) ?? null;
});
export async function requireUser(path: string): Promise<User> {
  const u = await getUser();
  if (!u) redirect(`/auth/login?redirect=${encodeURIComponent(path)}`);
  return u;
}
export async function requireAdmin(): Promise<User> {
  const u = await requireUser("/quan-tri");
  if (u.role !== "admin") redirect("/video");
  return u;
}
/** Chỉ cho chuyển hướng nội bộ. */
export const safePath = (p: unknown) => (typeof p === "string" && /^\/(?![/\\])[^\\\r\n]*$/.test(p) ? p : "/video");

export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}
/** Đếm lượt theo cửa sổ thời gian; trả false khi vượt mức. */
export async function rateLimit(key: string, max: number, windowSec: number) {
  const r = await one<{ hits: number }>(
    "insert into rate_limits(key,bucket,hits) values($1,$2,1) on conflict(key,bucket) do update set hits=rate_limits.hits+1 returning hits",
    [`${key}:${windowSec}`, Math.floor(Date.now() / 1000 / windowSec)]);
  return r!.hits <= max;
}
