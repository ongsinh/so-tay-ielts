import { z } from "zod";
import { api } from "@/lib/api";
import { recordChill } from "@/lib/learn";
const S = z.object({ videoId: z.number().int().positive(), ids: z.array(z.number().int().positive()).min(1).max(200), lastIdx: z.number().int().min(0) });
export const POST = api(({ user, body }) => { const b = S.parse(body); return recordChill(user, b.videoId, b.ids, b.lastIdx); }, { name: "chill" });
