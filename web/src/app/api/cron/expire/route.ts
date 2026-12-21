import { NextResponse, type NextRequest } from "next/server";
import { isCron } from "@/lib/cron";
import { q } from "@/lib/db";
/** UC-17: tự xoá video người dùng hết hạn (Vercel Cron gọi mỗi ngày). */
export async function GET(req: NextRequest) {
  if (!isCron(req)) return NextResponse.json({ error: "Không có quyền." }, { status: 401 });
  const del = await q("delete from videos where kind='user' and expires_at<=now() returning id");
  // Từ vựng: từ đã xoá quá 1 ngày, nhật ký ôn quá 90 ngày, bộ đếm AI quá 40 ngày (BR-03, NFR-04)
  await q("delete from saved_words where deleted_at<now()-interval '1 day'");
  await q("delete from v_reviews where created_at<now()-interval '90 days'");
  await q("delete from v_ai_requests where created_at<now()-interval '40 days'");
  await q("delete from daily_quota where day<current_date-40");
  await q("delete from sessions where expires_at<now()");
  await q("delete from rate_limits where bucket < (extract(epoch from now())/86400)::bigint - 2 and key like '%:86400' or key not like '%:86400'");
  return NextResponse.json({ deleted: del.length });
}
