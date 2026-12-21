import { z } from "zod";
import { api } from "@/lib/api";
import { submitQuiz } from "@/lib/learn";
const S = z.object({ videoId: z.number().int().positive(), answers: z.array(z.number().int().min(0).max(2)).min(1).max(20) });
export const POST = api(({ user, body }) => { const b = S.parse(body); return submitQuiz(user, b.videoId, b.answers); }, { name: "quiz", perMinute: 20 });
