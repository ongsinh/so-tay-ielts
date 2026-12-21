// Nạp thư viện chung + từ điển. Chạy lại an toàn: video đã có thì cập nhật, không mất tiến độ học.
import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { channels, topics, videos, viTranslations } from "../db/content/videos.mjs";
import quiz1 from "../db/content/quiz-1.mjs";
import quiz2 from "../db/content/quiz-2.mjs";
import { closeDb, one, q, tx } from "../src/lib/db";
import { properNouns, sentenceIpa } from "../src/lib/ipa";

const file = (p: string) => new URL(`../db/content/${p}`, import.meta.url);
const segs = JSON.parse(readFileSync(file("segments.json"), "utf8")) as Record<string, [number, number, string, string][]>;
const quiz = { ...quiz1, ...quiz2 } as unknown as Record<string, [string, string, string, string, number, string][]>;
const vi = viTranslations as Record<string, string>;
const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

for (const c of channels) await q("insert into channels(slug,name,url,color) values($1,$2,$3,$4) on conflict(slug) do update set name=$2,url=$3,color=$4", [c.slug, c.name, c.url, c.color]);
let pos = 0;
for (const [grp, list] of topics as [string, string[]][]) for (const t of list) {
  const [slug, name] = t.split("|");
  await q("insert into topics(slug,name,grp,pos) values($1,$2,$3,$4) on conflict(slug) do update set name=$2,grp=$3,pos=$4", [slug, name, grp, pos++]);
}
for (const v of videos) {
  const list = segs[v.yt];
  if (!list) { console.warn("bỏ qua (chưa có phụ đề):", v.yt, v.en); continue; }
  const tr = vi[v.yt]?.split("\n");
  if (tr && tr.length !== list.length) throw new Error(`Bản dịch ${v.yt} lệch số câu`);
  await tx(async (c) => {
    const row = await one(
      `insert into videos(slug,youtube_id,title_en,title_vi,channel_id,channel_name,duration_sec,cefr,kind,featured)
       select $1,$2,$3,$4,c.id,c.name,$6,$7,'library',$8 from channels c where c.slug=$5
       on conflict(slug) do update set title_en=$3,title_vi=$4,channel_id=excluded.channel_id,channel_name=excluded.channel_name,duration_sec=$6,cefr=$7,featured=$8 returning id`,
      [slugify(v.en), v.yt, v.en, v.vi, v.channel, v.duration, v.cefr, v.featured], c);
    await q("delete from video_topics where video_id=$1", [row.id], c);
    await q("insert into video_topics select $1,id from topics where slug=any($2)", [row.id, v.topics], c);
    await q(
      `insert into segments(video_id,idx,start_ms,end_ms,en,vi,ipa,proper_nouns)
       select $1,x.idx,x.s,x.e,x.en,x.vi,x.ipa,array(select jsonb_array_elements_text(x.pn))
       from jsonb_to_recordset($2::jsonb) x(idx int,s int,e int,en text,vi text,ipa text,pn jsonb)
       on conflict(video_id,idx) do update set start_ms=excluded.start_ms,end_ms=excluded.end_ms,en=excluded.en,vi=excluded.vi,ipa=excluded.ipa,proper_nouns=excluded.proper_nouns`,
      [row.id, JSON.stringify(list.map(([s, e, en, t], idx) => ({ idx, s, e, en, vi: tr?.[idx] ?? t, ipa: sentenceIpa(en), pn: properNouns(en) })))], c);
    await q("delete from segments where video_id=$1 and idx>=$2", [row.id, list.length], c);
    await q("delete from quiz_questions where video_id=$1", [row.id], c);
    for (const [i, [question, right, w1, w2, seg, exp]] of (quiz[v.yt] ?? []).entries()) {
      const correct = (i * 2 + v.yt.charCodeAt(3)) % 3, options = [w1, w2];
      options.splice(correct, 0, right);
      await q("insert into quiz_questions(video_id,idx,question,options,correct,explanation,segment_id) select $1,$2,$3,$4,$5,$6,id from segments where video_id=$1 and idx=$7",
        [row.id, i, question, JSON.stringify(options), correct, exp, seg], c);
    }
  });
}
console.log("video:", (await one("select count(*) n, (select count(*) from segments) s, (select count(*) from quiz_questions) z from videos where kind='library'")));

// Từ điển Anh–Việt (nguồn: Wiktionary tiếng Việt qua kaikki.org, CC BY-SA)
const gz = file("dictionary.jsonl.gz");
if (existsSync(gz) && !(await one("select 1 from dictionary limit 1"))) {
  const rank = ["động từ", "danh từ", "tính từ", "phó từ"];
  const rows = gunzipSync(readFileSync(gz)).toString("utf8").trim().split("\n").map((l) => JSON.parse(l))
    .map((r) => ({ w: r.w, p: r.p, i: r.i, s: r.s, r: rank.indexOf(r.p) < 0 ? 9 : rank.indexOf(r.p) }));
  for (let i = 0; i < rows.length; i += 3000)
    await q("insert into dictionary(word,pos,ipa,senses,pos_rank) select w,p,i,s,r from jsonb_to_recordset($1::jsonb) x(w text,p text,i text,s jsonb,r int) on conflict do nothing", [JSON.stringify(rows.slice(i, i + 3000))]);
  console.log("từ điển:", rows.length);
}
await closeDb();
