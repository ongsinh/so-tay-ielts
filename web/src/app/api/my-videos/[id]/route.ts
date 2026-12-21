import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { one } from "@/lib/db";
const id = (s: string) => z.coerce.number().int().positive().parse(s);
export const DELETE = api(async ({ user, params }) => {
  if (!(await one("delete from videos where id=$1 and owner_id=$2 and kind='user' returning id", [id(params.id), user.id]))) throw new ApiError(404, "Không tìm thấy bài học này.");
}, { name: "del-video" });
/** Đề xuất video của tôi vào thư viện chung (chờ quản trị duyệt). */
export const POST = api(async ({ user, params }) => {
  if (!(await one("update videos set review='pending' where id=$1 and owner_id=$2 and kind='user' and review in ('none','rejected') returning id", [id(params.id), user.id]))) throw new ApiError(409, "Video này đã được đề xuất.");
}, { name: "propose" });
