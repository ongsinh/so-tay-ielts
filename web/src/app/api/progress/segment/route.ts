import { z } from "zod";
import { api } from "@/lib/api";
import { recordSegment } from "@/lib/learn";
const S = z.object({
  segmentId: z.number().int().positive(), mode: z.enum(["dictation", "shadowing"]), input: z.array(z.string().max(300)).max(120),
  hints: z.number().int().min(0).max(999).default(0), wrong: z.number().int().min(0).max(999).default(0), self: z.boolean().default(false),
});
export const POST = api(({ user, body }) => recordSegment(user, S.parse(body)), { name: "segment", perMinute: 120 });
