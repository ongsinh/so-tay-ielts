import { api } from "@/lib/api";
import { exportCsv } from "@/lib/vocab/server";
export const GET = api(async ({ req, user }) => {
  const l = Number(req.nextUrl.searchParams.get("ds")), csv = await exportCsv(user.id, Number.isSafeInteger(l) && l > 0 ? l : null);
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="tu-vung-ielts.csv"', "cache-control": "private, no-store" } });
}, { name: "vocab-export", perMinute: 10 });
