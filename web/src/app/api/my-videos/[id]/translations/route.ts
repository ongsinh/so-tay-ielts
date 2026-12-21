import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { one, q } from "@/lib/db";
const S = z.object({ items: z.array(z.object({ id: z.number().int().positive(), vi: z.string().trim().min(1).max(600) })).min(1).max(100) });
/** Lưu bản dịch do trình duyệt của chủ video tạo ra; chỉ điền câu còn trống. */
export const POST = api(async ({ user, params, body }) => {
  const id = z.coerce.number().int().positive().parse(params.id), b = S.parse(body);
  if (!(await one("select 1 from videos where id=$1 and owner_id=$2 and kind='user'", [id, user.id]))) throw new ApiError(404, "Không tìm thấy video.");
  await q("update segments s set vi=x.vi from jsonb_to_recordset($2::jsonb) x(id int,vi text) where s.id=x.id and s.video_id=$1 and s.vi=''", [id, JSON.stringify(b.items)]);
}, { name: "tr-video" });
