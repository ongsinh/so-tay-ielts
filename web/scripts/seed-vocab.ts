// Nạp kho từ hệ thống và bộ từ. Chạy lại an toàn: giữ tiến độ người học, không ghi đè từ và bộ đã sửa ở trang quản trị.
import { readdirSync, readFileSync } from "node:fs";
import { closeDb, one, q, tx } from "../src/lib/db";
import { wordIpa } from "../src/lib/ipa";
import { gapOf, spoken } from "../src/lib/vocab/core";

type W = { word: string; pos: string; uk: string; us: string; cefr: string; meaning: string; example: string; exampleVi: string; col: string[]; syn: string[]; fam: string[] };
type S = { slug: string; name: string; en: string; grp: string; cefr: string; vocab: string | null; words: string[] };
const words = new Map<string, W>(), sets: S[] = [], errs: string[] = [], dir = new URL("../db/content/vocab/", import.meta.url);
const us = (w: string) => { const p = spoken(w).split(/[\s-]+/).map(wordIpa); return p.every(Boolean) ? p.join(" ") : ""; }, list = (s = "") => s.split(";").map((x) => x.trim()).filter(Boolean);
for (const f of readdirSync(dir).filter((x) => x.endsWith(".txt")).sort()) for (const [i, l] of readFileSync(new URL(f, dir), "utf8").split(/\r?\n/).entries()) {
  if (!l.trim() || /^#(?!#)/.test(l)) continue;
  if (l.startsWith("## ")) { const [slug, name, en, grp, cefr] = l.slice(3).split("|"); sets.push({ slug, name, en, grp, cefr, vocab: null, words: [] }); continue; }
  const [word, pos, uk, cefr, meaning, example, exampleVi, col, syn, fam] = l.split("|"), at = `${f}:${i + 1} ${word}`;
  if (!exampleVi || !/^(A2|B1|B2|C1|C2)$/.test(cefr)) errs.push(`${at}: thiếu cột`);
  if (!gapOf(word, example ?? "")) errs.push(`${at}: câu ví dụ không chứa từ`);
  if (words.has(word)) errs.push(`${at}: trùng từ`);
  words.set(word, { word, pos, uk, us: us(word), cefr, meaning, example, exampleVi, col: list(col), syn: list(syn), fam: list(fam) }); sets.at(-1)!.words.push(word);
}
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
const curated = words.size, plain = (s = "") => s.replace(/\*/g, "");
// Từ của các bài từ vựng B1, B2 trong module Ngữ pháp (cũng tự soạn)
const lessons = await q("select vocab,track,name_vi,name_en from g_lessons where kind='V' and vocab is not null order by track,unit");
for (const l of lessons) {
  const s: S = { slug: `bai-${l.vocab.toLowerCase()}`, name: l.name_vi, en: l.name_en, grp: l.track.toLowerCase(), cefr: l.track, vocab: l.vocab, words: [] };
  for (const e of await q("select term,pos,kind,ipa,meaning,examples from g_entries where vocab=$1 and kind in ('T','C','P') and meaning<>'' order by case kind when 'P' then 1 else 0 end,idx", [l.vocab])) {
    const old = words.get(e.term);
    if (!old) words.set(e.term, { word: e.term, pos: e.kind === "P" ? "phr" : e.pos, uk: "", us: e.ipa, cefr: l.track, meaning: e.meaning, example: plain(e.examples[0]), exampleVi: "", col: [], syn: [], fam: [] });
    else if (!old.uk && !old.meaning.split("; ").includes(e.meaning)) old.meaning = `${old.meaning}; ${e.meaning}`.slice(0, 300);
    if (!s.words.includes(e.term)) s.words.push(e.term);
  }
  sets.push(s);
}
await tx(async (c) => {
  await q(`insert into v_words(word,pos,ipa_uk,ipa_us,cefr,meaning,example,example_vi,collocations,synonyms,family)
    select word,pos,uk,us,cefr,meaning,example,"exampleVi",array(select jsonb_array_elements_text(col)),array(select jsonb_array_elements_text(syn)),array(select jsonb_array_elements_text(fam))
    from jsonb_to_recordset($1::jsonb) x(word text,pos text,uk text,us text,cefr text,meaning text,example text,"exampleVi" text,col jsonb,syn jsonb,fam jsonb)
    on conflict(word) do update set pos=excluded.pos,ipa_uk=excluded.ipa_uk,ipa_us=excluded.ipa_us,cefr=excluded.cefr,meaning=excluded.meaning,example=excluded.example,example_vi=excluded.example_vi,collocations=excluded.collocations,synonyms=excluded.synonyms,family=excluded.family,updated_at=now() where not v_words.edited`, [JSON.stringify([...words.values()])], c);
  for (const [pos, s] of sets.entries()) {
    const r = await one("insert into v_sets(slug,name,name_en,grp,cefr,vocab,pos) values($1,$2,$3,$4,$5,$6,$7) on conflict(slug) do update set name=$2,name_en=$3,grp=$4,cefr=$5,vocab=$6,pos=$7 where not v_sets.edited returning id", [s.slug, s.name, s.en, s.grp, s.cefr, s.vocab, pos], c);
    if (!r) continue; // bộ đã sửa ở trang quản trị
    await q("delete from v_set_words where set_id=$1 and word_id not in (select id from v_words where word=any($2))", [r.id, s.words], c);
    await q("insert into v_set_words(set_id,word_id,pos) select $1,v.id,x.o from unnest($2::text[]) with ordinality x(w,o) join v_words v on v.word=x.w on conflict(set_id,word_id) do update set pos=excluded.pos", [r.id, s.words], c);
  }
});
console.log({ curated, words: words.size, sets: sets.length, db: await one("select (select count(*) from v_words) words,(select count(*) from v_sets) sets,(select count(*) from v_words where ipa_uk='' and ipa_us='') no_ipa") });
await closeDb();
