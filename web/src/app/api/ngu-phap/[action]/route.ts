import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { q } from "@/lib/db";
import { cardSession, check, finish, hint, markTheory, report, reviewCard, saveDraft, selfMark, start } from "@/lib/grammar/server";
import { saveEntry } from "@/lib/vocab/server";

const id = z.uuid(), qid = z.number().int().positive(), resp = z.union([z.number().int().min(-1).max(400), z.string().max(600), z.array(z.string().max(200)).max(8), z.null()]);
const drafts = z.record(z.string().regex(/^\d+$/), resp).refine((x) => Object.keys(x).length <= 200);
export const POST = api(async ({ user, params, body }) => {
  switch (params.action) {
    case "start": { const b = z.object({ kind: z.enum(["exercise", "kp", "topic", "skip", "mistakes", "placement", "test"]), ref: z.string().min(1).max(40), restart: z.boolean().default(false) }).parse(body); return start(user, b.kind, b.ref, b.restart); }
    case "check": return check(user, z.object({ attempt: id, question: qid, response: resp }).parse(body));
    case "hint": { const b = z.object({ attempt: id, question: qid }).parse(body); return hint(user, b.attempt, b.question); }
    case "self": { const b = z.object({ attempt: id, question: qid, ok: z.boolean() }).parse(body); return selfMark(user, b.attempt, b.question, b.ok); }
    case "draft": { const b = z.object({ attempt: id, answers: drafts }).parse(body); return saveDraft(user, b.attempt, b.answers); }
    case "finish": { const b = z.object({ attempt: id, answers: drafts.optional() }).parse(body); return finish(user, b.attempt, b.answers); }
    case "theory": { const b = z.object({ lesson: z.string().max(10), kp: z.string().max(10) }).parse(body); return markTheory(user, b.lesson, b.kp); }
    case "cards": return { cards: await cardSession(user, z.object({ vocab: z.string().max(10).nullable() }).parse(body).vocab) };
    case "card": { const b = z.object({ id: qid, ok: z.boolean() }).parse(body); return reviewCard(user, b.id, b.ok); }
    case "report": { const b = z.object({ question: qid, reason: z.enum(["answer", "typo", "unclear", "other"]), note: z.string().trim().max(500).default("") }).parse(body); return report(user, b.question, b.reason, b.note); }
    case "track": { const b = z.object({ track: z.enum(["B1", "B2"]) }).parse(body); await q("insert into g_prefs(user_id,track) values($1,$2) on conflict(user_id) do update set track=$2", [user.id, b.track]); return { track: b.track }; }
    case "save": { const b = z.object({ entry: qid, remove: z.boolean().default(false) }).parse(body); return saveEntry(user, b.entry, b.remove); }
    default: throw new ApiError(404, "Không có thao tác này.");
  }
}, { name: "grammar", perMinute: 150 });
