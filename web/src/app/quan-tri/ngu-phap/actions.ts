"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { closeReports, importQuestions, move, saveQuestion } from "@/lib/grammar/admin";
import { LICENSES, type ImportError } from "@/lib/grammar/import";
import { LineError } from "@/lib/grammar/parse";

const id = (v: unknown) => z.coerce.number().int().positive().parse(v), TO = z.enum(["draft", "in_review", "published", "archived"]);
const done = () => revalidatePath("/quan-tri/ngu-phap", "layout");
const DID = { draft: "chuyển về nháp", in_review: "gửi duyệt", published: "xuất bản", archived: "lưu trữ" };

export async function moveQuestions(ids: number[], to: string): Promise<{ text: string; err: boolean }> {
  await requireAdmin();
  const list = z.array(z.number().int().positive()).min(1).max(200).parse(ids), t = TO.parse(to), n = await move(list, t); done();
  if (!n) return { err: true, text: t === "published" ? "Câu cần ở trạng thái chờ duyệt thì mới xuất bản được." : "Không có câu nào đổi được sang trạng thái này." };
  return { err: false, text: `Đã ${DID[t]} ${n} câu.${n < list.length ? ` ${list.length - n} câu còn lại không ở trạng thái phù hợp.` : ""}` };
}
export async function saveGrammar(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const g = (k: string, n = 2000) => String(f.get(k) ?? "").trim().slice(0, n), license = z.enum(LICENSES as [string, ...string[]]).parse(f.get("license"));
  if (license !== "original" && (!g("source") || g("source") === "ORIGINAL")) return { error: "Câu không tự soạn cần ghi nguồn." };
  try {
    const err = await saveQuestion(id(f.get("id")), { src: g("src").replace(/\s*\n\s*/g, " "), box: f.has("box") ? g("box").split(",").map((x) => x.trim()).filter(Boolean) : null, passage: f.has("passage") ? g("passage", 6000).replace(/\r/g, "") : null, license, source: license === "original" ? "ORIGINAL" : g("source", 120), difficulty: z.coerce.number().int().min(1).max(3).parse(f.get("difficulty")) });
    if (err) return { error: err };
  } catch (e) { if (e instanceof LineError) return { error: e.message }; throw e; }
  done(); return { ok: "Đã lưu câu hỏi." };
}
export async function resolveReports(f: FormData) { await requireAdmin(); await closeReports(id(f.get("id"))); done(); }

export type ImportResult = { total: number; errors: ImportError[]; written: number; groups: { lesson: string; type: string; n: number }[] };
export async function runImport(text: string, write: boolean): Promise<ImportResult> {
  await requireAdmin();
  const r = await importQuestions(z.string().max(900_000).parse(text), write === true);
  if (r.written) done();
  return { total: r.total, written: r.written, errors: r.errors.sort((a, b) => a.row - b.row).slice(0, 100), groups: r.groups.map((g) => ({ lesson: g.lesson, type: g.ex.type, n: g.rows.length })) };
}
