import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { getUser, rateLimit, type User } from "./auth";

export class ApiError extends Error {
  constructor(public status: number, message: string, public extra: Record<string, unknown> = {}) { super(message); }
}
/** Đổi lỗi thành nội dung trả về cho người dùng; lỗi lạ chỉ ghi log. */
export function errorBody(name: string, e: unknown): { status: number; body: Record<string, unknown> } {
  if (e instanceof ApiError) return { status: e.status, body: { error: e.message, ...e.extra } };
  if (e instanceof ZodError) return { status: 400, body: { error: "Dữ liệu gửi lên không hợp lệ." } };
  console.error(name, e);
  return { status: 500, body: { error: "Máy chủ gặp lỗi. Thử lại sau ít phút." } };
}
type Ctx = { params: Promise<Record<string, string>> };
export function api(fn: (a: { req: NextRequest; user: User; params: Record<string, string>; body: unknown }) => Promise<unknown>, opt: { perMinute?: number; name: string }) {
  return async (req: NextRequest, ctx: Ctx) => {
    try {
      if (req.method !== "GET") {
        const origin = req.headers.get("origin");
        if (origin && new URL(origin).host !== req.headers.get("host")) throw new ApiError(403, "Nguồn yêu cầu không hợp lệ.");
      }
      const user = await getUser();
      if (!user) throw new ApiError(401, "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.");
      if (!(await rateLimit(`${opt.name}:${user.id}`, opt.perMinute ?? 90, 60))) throw new ApiError(429, "Bạn thao tác quá nhanh, chờ một phút rồi thử lại.");
      const body = req.method === "GET" || req.method === "DELETE" ? null : await req.json().catch(() => { throw new ApiError(400, "Dữ liệu gửi lên không đúng định dạng."); });
      const out = await fn({ req, user, params: await ctx.params, body });
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
    } catch (e) {
      const x = errorBody(opt.name, e);
      return NextResponse.json(x.body, { status: x.status });
    }
  };
}
