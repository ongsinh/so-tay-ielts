"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { one, q, tx } from "@/lib/db";
import { properNouns, sentenceIpa } from "@/lib/ipa";

const id = (f: FormData) => z.coerce.number().int().positive().parse(f.get("id"));
export async function toggleVideo(f: FormData) {
  await requireAdmin();
  const col = z.enum(["featured", "hidden"]).parse(f.get("col"));
  await q(`update videos set ${col}=not ${col} where id=$1 and kind='library'`, [id(f)]);
  revalidatePath("/quan-tri");
}
/** Duyệt: chuyển video người dùng sang thư viện chung, không còn hạn xoá (BR-18). */
export async function reviewVideo(f: FormData) {
  await requireAdmin();
  const ok = f.get("ok") === "1";
  await tx(async (c) => {
    const v = await one("select * from videos where id=$1 and kind='user' and review='pending' for update", [id(f)], c);
    if (!v) return;
    const dup = await one("select 1 from videos where kind='library' and youtube_id=$1", [v.youtube_id], c);
    if (!ok || dup) { await q("update videos set review='rejected' where id=$1", [v.id], c); return; }
    const slug = v.channel_name.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "kenh-khac";
    const ch = await one("insert into channels(slug,name) values($1,$2) on conflict(slug) do update set slug=excluded.slug returning id", [slug, v.channel_name], c);
    await q("update videos set kind='library',review='approved',owner_id=null,expires_at=null,channel_id=$2,created_at=now() where id=$1", [v.id, ch.id], c);
  });
  revalidatePath("/quan-tri");
}
export async function saveVideo(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const p = z.object({ en: z.string().trim().min(1).max(200), vi: z.string().trim().max(200), cefr: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]) }).safeParse(Object.fromEntries(f));
  if (!p.success) return { error: "Tiêu đề tiếng Anh không được để trống." };
  const v = id(f), topics = f.getAll("topic").map(String);
  await tx(async (c) => {
    await q("update videos set title_en=$2,title_vi=$3,cefr=$4 where id=$1", [v, p.data.en, p.data.vi, p.data.cefr], c);
    await q("delete from video_topics where video_id=$1", [v], c);
    await q("insert into video_topics select $1,id from topics where slug=any($2)", [v, topics], c);
  });
  return { ok: "Đã lưu thông tin video." };
}
export async function saveSegment(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const en = String(f.get("en") ?? "").trim().slice(0, 600), vi = String(f.get("vi") ?? "").trim().slice(0, 600);
  if (!en) return { error: "Câu tiếng Anh không được để trống." };
  await q("update segments set en=$2,vi=$3,ipa=$4,proper_nouns=$5 where id=$1", [id(f), en, vi, sentenceIpa(en), properNouns(en)]);
  return { ok: "Đã lưu câu." };
}
export async function saveQuestion(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const video = id(f), idx = z.coerce.number().int().min(0).max(4).parse(f.get("idx"));
  const g = (k: string) => String(f.get(k) ?? "").trim().slice(0, 500), opts = [g("a"), g("b"), g("c")], correct = f.get("correct");
  if (!g("question") || opts.some((o) => !o)) return { error: "Cần đủ câu hỏi và 3 phương án." };
  if (correct !== "0" && correct !== "1" && correct !== "2") return { error: "Hãy chọn đáp án đúng." };
  const seg = await one("select id from segments where video_id=$1 and idx=$2", [video, (Number(f.get("seg")) || 1) - 1]);
  if (!seg) return { error: "Số câu dẫn chứng không có trong video." };
  await q("insert into quiz_questions(video_id,idx,question,options,correct,explanation,segment_id) values($1,$2,$3,$4,$5,$6,$7) on conflict(video_id,idx) do update set question=$3,options=$4,correct=$5,explanation=$6,segment_id=$7",
    [video, idx, g("question"), JSON.stringify(opts), Number(correct), g("explanation"), seg.id]);
  return { ok: "Đã lưu câu hỏi." };
}
