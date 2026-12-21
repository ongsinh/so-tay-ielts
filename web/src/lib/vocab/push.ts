import "server-only";
import * as webpush from "web-push";
import { ApiError } from "../api";
import type { User } from "../auth";
import { q, VN_DAY } from "../db";
import { overview } from "./server";

export const pushKey = () => process.env.VAPID_PUBLIC_KEY ?? "";
const ready = () => {
  if (!pushKey() || !process.env.VAPID_PRIVATE_KEY) return false;
  webpush.setVapidDetails("https://so-tay-ielts.vercel.app", pushKey(), process.env.VAPID_PRIVATE_KEY);
  return true;
};
/** Chỉ nhận địa chỉ của dịch vụ thông báo thật, để máy chủ không bị lợi dụng gọi tới địa chỉ lạ. */
export function pushHost(endpoint: string) {
  try { const u = new URL(endpoint); return u.protocol === "https:" && !u.port && /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com|wns2-[a-z0-9]+\.notify\.windows\.com)$/.test(u.hostname); } catch { return false; }
}
export async function pushOn(u: User, s: { endpoint: string; p256dh: string; auth: string; hour: number }) {
  if (!ready()) throw new ApiError(503, "Máy chủ chưa bật thông báo.");
  if (!pushHost(s.endpoint)) throw new ApiError(400, "Trình duyệt này chưa được hỗ trợ nhận thông báo.");
  await q("insert into v_push(endpoint,user_id,p256dh,auth,hour) values($1,$2,$3,$4,$5) on conflict(endpoint) do update set user_id=$2,p256dh=$3,auth=$4,hour=$5", [s.endpoint, u.id, s.p256dh, s.auth, s.hour]);
  await q("delete from v_push where user_id=$1 and endpoint not in (select endpoint from v_push where user_id=$1 order by created_at desc limit 10)", [u.id]);
  return { hour: s.hour };
}
export const pushOff = (u: User, endpoint: string) => q("delete from v_push where user_id=$1 and endpoint=$2", [u.id, endpoint]);
type Sub = { endpoint: string; user_id: string; p256dh: string; auth: string };
async function send(s: Sub, body: { title: string; body: string; url: string }) {
  try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(body), { TTL: 4 * 3600, timeout: 8000 }); return true; }
  catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await q("delete from v_push where endpoint=$1", [s.endpoint]); else console.error("push", code, (e as Error).message.slice(0, 120)); return false; }
}
export async function pushTest(u: User, endpoint: string) {
  const [s] = await q<Sub>("select * from v_push where user_id=$1 and endpoint=$2", [u.id, endpoint]);
  if (!s || !ready() || !(await send(s, { title: "Sổ Tay IELTS", body: "Thông báo nhắc học đã hoạt động trên thiết bị này.", url: "/tu-vung" }))) throw new ApiError(502, "Chưa gửi được thông báo thử. Hãy tắt rồi bật lại nhắc học.");
}
/** BR-15: nhắc theo giờ đã chọn, bỏ qua người đã học trong ngày; mỗi thiết bị tối đa một lần mỗi ngày. */
export async function remind(hour: number) {
  if (!ready()) return { sent: 0, off: true };
  const subs = await q<Sub>(`update v_push p set sent_on=${VN_DAY} from users u where u.id=p.user_id and u.locked_at is null and p.hour=$1 and p.sent_on is distinct from ${VN_DAY}
    and not exists(select 1 from study_days d where d.user_id=p.user_id and d.day=${VN_DAY} and d.active) returning p.*`, [hour]);
  let sent = 0;
  for (let i = 0; i < subs.length; i += 20) sent += (await Promise.all(subs.slice(i, i + 20).map(async (s) => {
    const o = await overview(s.user_id);
    return send(s, o.todo ? { title: `Có ${o.todo} từ đang chờ ôn`, body: "Ôn vài phút để không quên và giữ chuỗi ngày học.", url: "/tu-vung/on" } : { title: "Hôm nay bạn chưa học", body: "Học một bộ từ ngắn để giữ chuỗi ngày nhé.", url: "/tu-vung/bo" });
  }))).filter(Boolean).length;
  return { sent, total: subs.length };
}
