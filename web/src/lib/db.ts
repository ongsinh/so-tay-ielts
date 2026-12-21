import { attachDatabasePool } from "@vercel/functions";
import { Pool, types, type PoolClient } from "pg";

types.setTypeParser(20, Number); // bigint / count(*)
types.setTypeParser(1082, (v) => v); // date giữ dạng YYYY-MM-DD

const g = globalThis as unknown as { __pool?: Pool };
function pool(): Pool {
  if (!g.__pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Thiếu biến môi trường DATABASE_URL");
    const u = new URL(url);
    u.searchParams.set("sslmode", "verify-full");
    u.searchParams.delete("channel_binding");
    g.__pool = new Pool({ connectionString: u.toString(), max: 5, idleTimeoutMillis: 5000 });
    g.__pool.on("error", (e) => console.error("pg pool", e.message));
    attachDatabasePool(g.__pool);
  }
  return g.__pool;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;
export async function q<T = Row>(sql: string, params: unknown[] = [], c?: PoolClient): Promise<T[]> {
  return (await (c ?? pool()).query(sql, params)).rows as T[];
}
export async function one<T = Row>(sql: string, params: unknown[] = [], c?: PoolClient): Promise<T | undefined> {
  return (await q<T>(sql, params, c))[0];
}
export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("begin");
    const r = await fn(c);
    await c.query("commit");
    return r;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
export const closeDb = () => g.__pool?.end();
/** Ngày hiện tại theo giờ Việt Nam – mốc tính chuỗi ngày và hạn mức (00:00). */
export const VN_DAY = "(now() at time zone 'Asia/Ho_Chi_Minh')::date";
