"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { dropWord, putWords, saveSet, toggleSet } from "@/lib/vocab/admin";

const id = z.coerce.number().int().positive(), done = () => revalidatePath("/quan-tri/tu-vung", "layout");
const S = z.object({ name: z.string().trim().min(2).max(80), name_en: z.string().trim().max(80), grp: z.enum(["ielts", "academic", "b1", "b2", "other"]), cefr: z.enum(["A2", "B1", "B2", "C1", "C2"]), note: z.string().trim().max(400) });
export async function saveSetForm(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const p = S.safeParse(Object.fromEntries(f)); if (!p.success) return { error: "Tên bộ từ cần từ 2 đến 80 ký tự." };
  const old = f.get("id") ? id.parse(f.get("id")) : null, now = await saveSet(old, p.data); done();
  if (!old) redirect(`/quan-tri/tu-vung/${now}`);
  return { ok: "Đã lưu bộ từ." };
}
export async function putWordsForm(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const r = await putWords(id.parse(f.get("id")), z.string().max(150_000).parse(f.get("rows"))); if ("error" in r) return { error: r.error };
  done(); return { ok: `Đã ghi ${r.n} từ.` };
}
export async function toggleSetForm(f: FormData) { await requireAdmin(); await toggleSet(id.parse(f.get("id"))); done(); }
export async function dropWordForm(f: FormData) { await requireAdmin(); await dropWord(id.parse(f.get("id")), id.parse(f.get("word"))); done(); }
