import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { checkSentence, createSet } from "@/lib/vocab/ai";
import { pushOff, pushOn, pushTest } from "@/lib/vocab/push";
import { editWord, grade, learn, listEdit, previewImport, removeWords, restoreWords, saveMany, savePrefs, setConsent } from "@/lib/vocab/server";

export const maxDuration = 180;
const id = z.number().int().positive(), ids = z.array(id).max(5000), sec = z.number().min(0).max(3600).transform((n) => Math.round(n)).default(0), name = z.string().trim().min(1).max(80);
const words = z.array(z.object({
  word: z.string().trim().min(1).max(60).regex(/^[a-z][a-z'’\-() ./]*$/i), pos: z.string().max(40).default(""), ipa: z.string().max(80).default(""), meaning: z.string().trim().max(400).default(""), example: z.string().trim().max(400).default(""),
  extra: z.object({ example_vi: z.string().max(400), level: z.string().max(4), collocations: z.array(z.string().max(80)).max(6), synonyms: z.array(z.string().max(60)).max(6) }).partial().optional(),
})).min(1).max(500);
const S = {
  learn: z.object({ set: id, word: id, answer: z.string().max(80).optional(), known: z.boolean().default(false), seconds: sec }),
  grade: z.object({ id, form: z.enum(["flash", "choice", "type", "listen", "gap"]), ok: z.boolean().optional(), answer: z.string().max(500).optional(), seconds: sec }),
  save: z.object({ words, list: id.nullish(), newList: name.optional(), source: z.enum(["manual", "file", "ai"]), request: id.nullish() }),
  list: z.object({ op: z.enum(["create", "rename", "delete", "add", "out"]), id: id.optional(), name: name.optional(), words: ids.default([]) }).refine((b) => (b.op === "create" || b.id) && (!["create", "rename"].includes(b.op) || b.name)),
  edit: z.object({ id, meaning: z.string().trim().max(400), context: z.string().trim().max(400) }),
  create: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("topic"), text: z.string().trim().min(2).max(120), count: z.number().int().min(5).max(20), level: z.enum(["B1", "B2", "C1"]) }),
    z.object({ kind: z.literal("text"), text: z.string().trim().min(40).max(6000), count: z.number().int().min(5).max(20), level: z.enum(["B1", "B2", "C1"]) }),
    z.object({ kind: z.literal("image"), image: z.string().max(3_500_000).regex(/^\/9j\/[A-Za-z0-9+/=]+$/), count: z.number().int().min(5).max(20), level: z.enum(["B1", "B2", "C1"]) }),
  ]),
};
export const POST = api(async ({ user, params, body }) => {
  switch (params.action) {
    case "hoc": return learn(user, S.learn.parse(body));
    case "cham": return grade(user, S.grade.parse(body));
    case "luu": { const { words, ...t } = S.save.parse(body); return saveMany(user, words, t); }
    case "doc-tep": return previewImport(user, z.object({ text: z.string().min(1).max(200_000) }).parse(body).text);
    case "danh-sach": return listEdit(user, S.list.parse(body));
    case "xoa": return removeWords(user, z.object({ ids }).parse(body).ids);
    case "hoan-tac": return restoreWords(user, z.object({ ids }).parse(body).ids);
    case "sua": { const b = S.edit.parse(body); return editWord(user, b.id, b.meaning, b.context); }
    case "tao-ai": return createSet(user, S.create.parse(body));
    case "cham-cau": { const b = z.object({ id, text: z.string().trim().min(5).max(400) }).parse(body); return checkSentence(user, b.id, b.text); }
    case "dong-y": return setConsent(user, z.object({ ok: z.boolean() }).parse(body).ok);
    case "cai-dat": return savePrefs(user, z.object({ new_per_day: z.number().int().min(0).max(50), review_per_day: z.number().int().min(10).max(300), batch: z.number().int().min(4).max(15), voice: z.enum(["uk", "us"]) }).parse(body));
    case "nhac": return pushOn(user, z.object({ endpoint: z.string().max(1000), p256dh: z.string().max(200), auth: z.string().max(100), hour: z.number().int().min(6).max(22) }).parse(body));
    case "tat-nhac": { await pushOff(user, z.object({ endpoint: z.string().max(1000) }).parse(body).endpoint); return; }
    case "thu-nhac": return pushTest(user, z.object({ endpoint: z.string().max(1000) }).parse(body).endpoint);
    default: throw new ApiError(404, "Không có thao tác này.");
  }
}, { name: "vocab", perMinute: 150 });
