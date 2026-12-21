import { z } from "zod";
import { api } from "@/lib/api";
import { saveOne, unsave } from "@/lib/vocab/server";
const S = z.object({ word: z.string().trim().min(1).max(60), segmentId: z.number().int().positive().nullish(), meaning: z.string().trim().max(400).default(""), remove: z.boolean().default(false) });
/** Nút ★ ở Video, Từ điển và câu đang học: lưu từ hoặc cụm từ về kho chung. */
export const POST = api(async ({ user, body }) => {
  const b = S.parse(body);
  return b.remove ? unsave(user, b.word) : saveOne(user, b.word, b.segmentId, b.meaning);
}, { name: "words" });
