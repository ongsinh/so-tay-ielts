import "server-only";
import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
export function isCron(req: NextRequest) {
  const want = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`), got = Buffer.from(req.headers.get("authorization") ?? "");
  return Boolean(process.env.CRON_SECRET) && want.length === got.length && timingSafeEqual(want, got);
}
