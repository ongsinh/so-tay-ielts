import { NextResponse, type NextRequest } from "next/server";
import { isCron } from "@/lib/cron";
import { remind } from "@/lib/vocab/push";
export const maxDuration = 60;
/** Mỗi giờ 6–22 (giờ Việt Nam) có một lịch chạy riêng trong vercel.json. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ hour: string }> }) {
  if (!isCron(req)) return NextResponse.json({ error: "Không có quyền." }, { status: 401 });
  const h = Number((await ctx.params).hour);
  return Number.isInteger(h) && h >= 6 && h <= 22 ? NextResponse.json(await remind(h)) : NextResponse.json({ error: "Giờ không hợp lệ." }, { status: 400 });
}
