// Nạp module Ngữ pháp & Từ vựng. Chạy lại an toàn: giữ tiến độ của người học, không ghi đè câu quản trị viên đã sửa.
import { closeDb, one, q, tx } from "../src/lib/db";
import { sentenceIpa } from "../src/lib/ipa";
import { weight } from "../src/lib/grammar/grade";
import { hash } from "../src/lib/grammar/parse";
import { loadContent, type Lesson } from "./grammar-content";

const c = loadContent(), J = JSON.stringify;
await tx(async (db) => {
  await q("insert into g_topics(code,name_vi,name_en,ielts,pos) select code,vi,en,ielts,pos from jsonb_to_recordset($1::jsonb) x(code text,vi text,en text,ielts text,pos int) on conflict(code) do update set name_vi=excluded.name_vi,name_en=excluded.name_en,ielts=excluded.ielts,pos=excluded.pos",
    [J(c.topics.map((t, pos) => ({ ...t, kps: undefined, pos })))], db);
  await q("insert into g_kps(code,topic,title,levels,body,pos) select code,topic,title,array(select jsonb_array_elements_text(levels)),body,pos from jsonb_to_recordset($1::jsonb) x(code text,topic text,title text,levels jsonb,body jsonb,pos int) on conflict(code) do update set title=excluded.title,levels=excluded.levels,body=excluded.body,pos=excluded.pos",
    [J(c.topics.flatMap((t) => t.kps).map((k, pos) => ({ ...k, pos })))], db);
  await q("insert into g_lessons(id,track,unit,kind,name_vi,name_en,goal,vocab,kps) select id,track,unit,kind,vi,en,goal,vocab,array(select jsonb_array_elements_text(kps)) from jsonb_to_recordset($1::jsonb) x(id text,track text,unit int,kind text,vi text,en text,goal text,vocab text,kps jsonb) on conflict(id) do update set name_vi=excluded.name_vi,name_en=excluded.name_en,goal=excluded.goal,vocab=excluded.vocab,kps=excluded.kps",
    [J(c.lessons.map((l) => ({ ...l, exercises: undefined })))], db);
  const ex = c.lessons.flatMap((l) => l.exercises.map((e, idx) => ({ lesson: l.id, idx, type: e.type, instruction: e.instruction ?? "", data: e.data })));
  await q("insert into g_exercises(lesson,idx,type,instruction,data) select * from jsonb_to_recordset($1::jsonb) x(lesson text,idx int,type text,instruction text,data jsonb) on conflict(lesson,idx) do update set type=excluded.type,instruction=excluded.instruction,data=case when exists(select 1 from g_questions z where z.exercise_id=g_exercises.id and z.edited) then g_exercises.data else excluded.data end", [J(ex)], db);
  const qs = c.lessons.flatMap((l) => l.exercises.flatMap((e, i) => e.questions.map((x, idx) => ({ key: `${l.id}/${i}/${idx}`, lesson: l.id, ex: i, idx, type: x.type, level: l.track, difficulty: Math.min(3, 1 + Math.floor((i * 3) / l.exercises.length)), kps: x.kps, data: x.data, answers: x.answers, exp: x.explanation, src: x.src }))));
  for (let i = 0; i < qs.length; i += 600)
    await q(`insert into g_questions(ext_key,exercise_id,idx,type,level,difficulty,kps,data,answers,explanation,src)
      select x.key,e.id,x.idx,x.type,x.level,x.difficulty,array(select jsonb_array_elements_text(x.kps)),x.data,x.answers,x.exp,x.src
      from jsonb_to_recordset($1::jsonb) x(key text,lesson text,ex int,idx int,type text,level text,difficulty int,kps jsonb,data jsonb,answers jsonb,exp text,src text) join g_exercises e on e.lesson=x.lesson and e.idx=x.ex
      on conflict(ext_key) do update set exercise_id=excluded.exercise_id,idx=excluded.idx,type=excluded.type,difficulty=excluded.difficulty,kps=excluded.kps,data=excluded.data,answers=excluded.answers,explanation=excluded.explanation,src=excluded.src,
        version=g_questions.version+(case when g_questions.src<>excluded.src then 1 else 0 end),updated_at=now() where not g_questions.edited`, [J(qs.slice(i, i + 600))], db);
  // câu của lần nạp trước nay không còn trong nội dung thì lưu trữ (không xoá lịch sử); câu nhập từ trang quản trị có khoá IMP/ nên không bị ảnh hưởng
  const old = await q("update g_questions set status='archived' where ext_key not like 'IMP/%' and not edited and status<>'archived' and not (ext_key=any($1)) returning id", [qs.map((x) => x.key)], db);
  const es = c.vocab.flatMap((t) => { const n: Record<string, number> = {}; return t.entries.map((e) => ({ vocab: t.code, kind: e.kind, idx: (n[e.kind] = (n[e.kind] ?? -1) + 1), term: e.term, pos: e.pos, ipa: "TPC".includes(e.kind) ? sentenceIpa(e.term.replace(/\(.*?\)/g, "").trim()) : "", meaning: e.meaning, examples: e.examples, family: e.family, grp: e.group })); });
  await q("insert into g_entries(vocab,kind,idx,term,pos,ipa,meaning,examples,family,grp) select * from jsonb_to_recordset($1::jsonb) x(vocab text,kind text,idx int,term text,pos text,ipa text,meaning text,examples jsonb,family jsonb,grp int) on conflict(vocab,kind,idx) do update set term=excluded.term,pos=excluded.pos,ipa=excluded.ipa,meaning=excluded.meaning,examples=excluded.examples,family=excluded.family,grp=excluded.grp", [J(es)], db);

  // ---- Bài tổng hợp: chọn câu cố định từ các unit được bao phủ (BR-05) ----
  const bank = await q<{ id: number; type: string; lesson: string; exercise_id: number; key: string; n: number | null }>("select q.id,q.type,e.lesson,q.exercise_id,q.ext_key key,(q.data->>'n')::int n from g_questions q join g_exercises e on e.id=q.exercise_id where q.status='published' and q.ext_key not like 'IMP/%'", [], db);
  const TITLE: Record<string, string> = { Q01: "Chọn một trong hai", Q06: "Chọn từ trong tập cho sẵn", Q14: "Nối", Q02: "Chọn đáp án đúng", Q08: "Viết lại câu với từ cho sẵn", Q09: "Biến đổi từ", Q10: "Tìm từ thừa", Q04: "Điền dạng đúng", Q07: "Điền một từ vào chỗ trống", Q05: "Điền từ trong hộp" };
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const build = (id: string, kind: string, track: "B1" | "B2", units: number[], target: number, order: string[], plan: Record<string, number>) => {
    const pool = bank.filter((x) => units.some((u) => x.lesson === `${track}-U${u}`));
    const pick = (t: string, n: number, used: Set<number>) => {
      // chia đều giữa các unit rồi xáo trộn cố định theo mã bài
      const by = units.map((u) => pool.filter((x) => x.type === t && !x.n && x.lesson === `${track}-U${u}` && !used.has(x.id)).sort((a, b) => hash(id + a.key) - hash(id + b.key)));
      const out: number[] = []; for (let i = 0; out.length < n && by.some((l) => l[i]); i++) for (const l of by) if (l[i] && out.length < n) out.push(l[i].id);
      out.forEach((x) => used.add(x)); return out;
    };
    const used = new Set<number>();
    const passages = [...new Set(pool.filter((x) => x.n).map((x) => x.exercise_id))].sort((a, b) => hash(`${id}${a}`) - hash(`${id}${b}`));
    const parts: { type: string; title: string; items: number[]; passage?: number }[] = order.flatMap((t) => {
      if (t !== "Q07" || !passages.length) return [{ type: t, title: TITLE[t], items: pick(t, plan[t], used) }];
      const items = pool.filter((x) => x.exercise_id === passages[0]).sort((a, b) => a.n! - b.n!).map((x) => x.id); // đoạn văn luôn lấy trọn
      return [{ type: "Q07", title: "Đọc đoạn văn và điền một từ", items, passage: passages[0] }, { type: "Q07", title: TITLE.Q07, items: pick("Q07", Math.max(0, plan.Q07 - items.length), used) }];
    });
    const pts = () => parts.reduce((s, p) => s + p.items.length * weight(p.type), 0);
    for (const t of ["Q02", "Q09", "Q07", "Q04", "Q01", "Q06", "Q14"]) while (pts() < target) { const more = pick(t, 1, used); if (!more.length) break; (parts.find((p) => p.type === t && !p.passage) ?? (parts.push({ type: t, title: TITLE[t], items: [] }), parts.at(-1)!)).items.push(...more); }
    while (pts() > target) parts[0].items.pop();
    return { id, kind, track, units, total: pts(), parts: parts.filter((p) => p.items.length), minutes: kind === "PROGRESS" ? 60 : kind === "REVIEW" ? 35 : 30 };
  };
  const A: (ReturnType<typeof build> & { pos: number })[] = [];
  const add = (...a: Parameters<typeof build>) => A.push({ ...build(...a), pos: a[3].at(-1)! });
  const R = { Q02: 14, Q07: 8, Q08: 6, Q09: 10, Q10: 6 }, RO = ["Q02", "Q07", "Q08", "Q09", "Q10"];
  for (let i = 1; i <= 14; i++) { add(`B1-R${i}`, "REVIEW", "B1", range(i * 3 - 2, i * 3), 50, RO, R); add(`B2-R${i}`, "REVIEW", "B2", range(i * 2 - 1, i * 2), 50, RO, R); }
  for (let i = 1; i <= 7; i++) { add(`B1-RT${i}`, "REVISION", "B1", range(i * 6 - 5, i * 6), 40, RO, { Q02: 10, Q07: 8, Q08: 5, Q09: 8, Q10: 4 }); add(`B2-RT${i}`, "REVISION", "B2", range(i * 4 - 3, i * 4), 40, RO, { Q02: 10, Q07: 8, Q08: 5, Q09: 8, Q10: 4 }); }
  const P = { Q02: 30, Q04: 10, Q07: 12, Q08: 10, Q09: 18, Q10: 10 }, PO = ["Q02", "Q04", "Q07", "Q08", "Q09", "Q10"];
  add("B1-PT1", "PROGRESS", "B1", range(1, 21), 100, PO, P); add("B1-PT2", "PROGRESS", "B1", range(22, 42), 100, PO, P); add("B2-PT1", "PROGRESS", "B2", range(1, 14), 100, PO, P); add("B2-PT2", "PROGRESS", "B2", range(15, 28), 100, PO, P);
  await q("insert into g_assessments(id,kind,track,pos,units,minutes,parts,total) select id,kind,track,pos,array(select jsonb_array_elements_text(units)::int),minutes,parts,total from jsonb_to_recordset($1::jsonb) x(id text,kind text,track text,pos int,units jsonb,minutes int,parts jsonb,total int) on conflict(id) do update set pos=excluded.pos,units=excluded.units,minutes=excluded.minutes,parts=excluded.parts,total=excluded.total", [J(A)], db);
  console.log("bài tổng hợp:", A.length, "| lệch thang điểm:", A.filter((a) => a.total !== (a.kind === "PROGRESS" ? 100 : a.kind === "REVIEW" ? 50 : 40)).map((a) => `${a.id}=${a.total}`).join(" ") || "không", "| lưu trữ:", old.length);
});
console.log(await one("select (select count(*) from g_topics) chu_diem,(select count(*) from g_kps) kp,(select count(*) from g_lessons) bai,(select count(*) from g_exercises) bai_luyen,(select count(*) from g_questions where status='published') cau_hoi,(select count(*) from g_entries) muc_tu"));
await closeDb();
