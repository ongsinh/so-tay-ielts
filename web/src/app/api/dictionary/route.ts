import { api, ApiError } from "@/lib/api";
import { one } from "@/lib/db";
import { lookup, suggest } from "@/lib/dictionary";
import { wordInfo } from "@/lib/vocab/server";
export const GET = api(async ({ req, user }) => {
  const p = req.nextUrl.searchParams, w = p.get("q")?.trim() ?? "", s = p.get("goiy")?.trim();
  if (s) return { words: (await suggest(s)).map((x) => x.word) };
  if (!w) throw new ApiError(400, "Thiếu từ cần tra.");
  const r = await lookup(w);
  const [had, info] = await Promise.all([one("select 1 from saved_words where user_id=$1 and word=$2 and deleted_at is null", [user.id, r.base]), wordInfo(r.base)]);
  return { ...r, saved: Boolean(had), info: info ?? null };
}, { name: "dict", perMinute: 120 });
