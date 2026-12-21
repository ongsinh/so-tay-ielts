import "server-only";
import { one, q, tx } from "../db";
import { wordIpa } from "../ipa";
import { gapOf, spoken } from "./core";

// UC-14: quản lý kho từ hệ thống. Bộ và từ sửa ở đây được đánh dấu edited để lần nạp nội dung sau không ghi đè.
export type AdminSet = { id: number; slug: string; name: string; name_en: string; grp: string; cefr: string | null; note: string; pos: number; published: boolean; words: number; learners: number };
const SETS = `select s.id,s.slug,s.name,s.name_en,s.grp,s.cefr,s.note,s.pos,s.published,(select count(*)::int from v_set_words x where x.set_id=s.id) words,
  (select count(distinct w.user_id)::int from v_set_words x join saved_words w on w.word_id=x.word_id and w.box>0 and w.deleted_at is null where x.set_id=s.id) learners from v_sets s`;
export const adminSets = () => q<AdminSet>(`${SETS} order by s.pos,s.id`);
export const adminSet = (id: number) => one(`${SETS} where s.id=$1`, [id]) as Promise<AdminSet | undefined>;
export const adminWords = (set: number) => q<{ id: number; line: string }>(`select v.id,concat_ws(' | ',v.word,v.pos,v.ipa_uk,coalesce(v.cefr,'B2'),v.meaning,v.example,v.example_vi,array_to_string(v.collocations,'; '),array_to_string(v.synonyms,'; '),array_to_string(v.family,'; ')) line
  from v_set_words x join v_words v on v.id=x.word_id where x.set_id=$1 order by x.pos,v.word`, [set]);
export const vocabStats = () => one(`select (select count(*)::int from v_sets) sets,(select count(*)::int from v_words) words,(select count(distinct user_id)::int from saved_words where deleted_at is null) users,
  (select coalesce(sum(used),0)::int from daily_quota where feature like 'vocab-%' and day=(now() at time zone 'Asia/Ho_Chi_Minh')::date) ai,(select count(*)::int from v_push) push`);
export const toggleSet = (id: number) => q("update v_sets set published=not published,edited=true where id=$1", [id]);
export async function saveSet(id: number | null, s: { name: string; name_en: string; grp: string; cefr: string; note: string }) {
  if (id) { await q("update v_sets set name=$2,name_en=$3,grp=$4,cefr=$5,note=$6,edited=true where id=$1", [id, s.name, s.name_en, s.grp, s.cefr, s.note]); return id; }
  const base = s.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "bo-tu", used = await one("select 1 from v_sets where slug=$1", [base]);
  return (await one("insert into v_sets(slug,name,name_en,grp,cefr,note,published,edited,pos) values($1,$2,$3,$4,$5,$6,false,true,(select coalesce(max(pos),0)+1 from v_sets)) returning id", [used ? `${base}-${Date.now().toString(36)}` : base, s.name, s.name_en, s.grp, s.cefr, s.note])).id as number;
}
const list = (s = "") => s.split(";").map((x) => x.trim().slice(0, 80)).filter(Boolean).slice(0, 8);
/** Mỗi dòng một từ. Dòng chỉ có từ thì dùng lại từ đã có trong kho hệ thống. Có lỗi thì không ghi gì. */
export async function putWords(set: number, text: string): Promise<{ n: number } | { error: string }> {
  const rows = text.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split(/[|\t]/).map((c) => c.trim())), errs: string[] = [];
  if (!rows.length) return { error: "Chưa có dòng nào." }; if (rows.length > 200) return { error: "Mỗi lần tối đa 200 dòng." };
  const words = rows.map((r) => r[0].toLowerCase().replace(/’/g, "'")), known = new Set((await q("select word from v_words where word=any($1)", [words])).map((x) => x.word));
  rows.forEach((r, i) => {
    const at = `Dòng ${i + 1} (${words[i].slice(0, 30) || "trống"})`;
    if (!/^[a-z][a-z'\-() ./]{0,59}$/.test(words[i])) errs.push(`${at}: từ không hợp lệ`);
    else if (r.length === 1) { if (!known.has(words[i])) errs.push(`${at}: chưa có trong kho, cần ghi đủ nghĩa`); }
    else if (!r[4]) errs.push(`${at}: thiếu nghĩa ở cột 5`);
    else if (!/^(A2|B1|B2|C1|C2)$/.test(r[3])) errs.push(`${at}: cột 4 phải là A2, B1, B2, C1 hoặc C2`);
    else if (r[5] && !gapOf(words[i], r[5])) errs.push(`${at}: câu ví dụ không chứa từ`);
  });
  if (errs.length) return { error: errs.slice(0, 5).join(". ") + (errs.length > 5 ? `. Và ${errs.length - 5} dòng khác.` : ".") };
  await tx(async (c) => {
    for (const [i, r] of rows.entries()) {
      if (r.length === 1) continue;
      const p = spoken(words[i]).split(/[\s-]+/).map(wordIpa), us = p.every(Boolean) ? p.join(" ") : "";
      await q(`insert into v_words(word,pos,ipa_uk,ipa_us,cefr,meaning,example,example_vi,collocations,synonyms,family,edited) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)
        on conflict(word) do update set pos=$2,ipa_uk=$3,ipa_us=coalesce(nullif($4,''),v_words.ipa_us),cefr=$5,meaning=$6,example=$7,example_vi=$8,collocations=$9,synonyms=$10,family=$11,edited=true,updated_at=now()`,
      [words[i], r[1].slice(0, 20), (r[2] ?? "").replace(/\//g, "").slice(0, 80), us, r[3], r[4].slice(0, 300), (r[5] ?? "").slice(0, 400), (r[6] ?? "").slice(0, 400), list(r[7]), list(r[8]), list(r[9])], c);
    }
    await q("insert into v_set_words(set_id,word_id,pos) select $1,v.id,(select coalesce(max(pos),0) from v_set_words where set_id=$1)+x.o from unnest($2::text[]) with ordinality x(w,o) join v_words v on v.word=x.w on conflict do nothing", [set, [...new Set(words)]], c);
    await q("update v_sets set edited=true where id=$1", [set], c);
  });
  return { n: rows.length };
}
/** Chỉ bỏ từ khỏi bộ; từ vẫn ở kho hệ thống và kho của người học. */
export const dropWord = (set: number, word: number) => tx(async (c) => { await q("delete from v_set_words where set_id=$1 and word_id=$2", [set, word], c); await q("update v_sets set edited=true where id=$1", [set], c); });
