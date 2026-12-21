import { z } from "zod";
import { api } from "@/lib/api";
import { addStudyTime } from "@/lib/learn";
export const POST = api(({ user, body }) => addStudyTime(user, z.object({ seconds: z.number().int().min(1).max(60) }).parse(body).seconds), { name: "time", perMinute: 10 });
