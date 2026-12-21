import "server-only";
import type { PoolClient } from "pg";
import { one, q, tx } from "../db";
import { planImport } from "./import";
import { buildExercise, type ExData } from "./parse";

export type QStatus = "draft" | "in_review" | "published" | "archived";
export const STATUS_NAME: Record<QStatus, string> = { draft: "Nháp", in_review: "Chờ duyệt", published: "Đã xuất bản", archived: "Lưu trữ" };
export const LICENSE_NAME: Record<string, string> = { original: "Tự soạn", licensed: "Có giấy phép", internal_only: "Chỉ nội bộ" };
/** Các bước được phép: nháp → chờ duyệt → xuất bản → lưu trữ. Câu chưa qua chờ duyệt không xuất bản được. */
const FROM: Record<QStatus, QStatus[]> = { in_review: ["draft"], published: ["in_review"], archived: ["draft", "in_review", "published"], draft: ["in_review", "archived"] };
export const steps = (s: QStatus) => (Object.keys(FROM) as QStatus[]).filter((to) => FROM[to].includes(s));

export type Filter = { lesson: string; topic: string; type: string; status: string; license: string; q: string; page: number };
export const PER_PAGE = 50;
export async function listQuestions(f: Filter) {
  const rows = await q<{ id: number; type: string; kps: string[]; src: string; status: QStatus; license_status: string; auto_hidden: boolean; edited: boolean; version: number; lesson: string; ex: number; idx: number; n: number; reports: number }>(
    `select q.id,q.type,q.kps,q.src,q.status,q.license_status,q.auto_hidden,q.edited,q.version,e.lesson,e.idx ex,q.idx,count(*) over()::int n,(select count(*)::int from g_reports r where r.question_id=q.id and r.status='open') reports
     from g_questions q join g_exercises e on e.id=q.exercise_id join g_lessons l on l.id=e.lesson
     where ($1='' or e.lesson=$1) and ($2='' or exists(select 1 from unnest(q.kps) k where k=$2 or k like $2||'.%')) and ($3='' or q.type=$3) and ($4='' or q.status=$4) and ($5='' or q.license_status=$5) and ($6='' or strpos(lower(q.src),lower($6))>0)
     order by l.track,l.unit,e.idx,q.idx,q.id limit ${PER_PAGE} offset $7`, [f.lesson, f.topic, f.type, f.status, f.license, f.q, (f.page - 1) * PER_PAGE]);
  return { rows, total: rows[0]?.n ?? 0 };
}
export async function counts() {
  return (await one<Record<"draft" | "in_review" | "published" | "archived" | "hidden" | "reports", number>>(`select count(*) filter(where status='draft')::int draft,count(*) filter(where status='in_review')::int in_review,count(*) filter(where status='published')::int published,
    count(*) filter(where status='archived')::int archived,count(*) filter(where auto_hidden)::int hidden,(select count(*)::int from g_reports where status='open') reports from g_questions`))!;
}
export async function move(ids: number[], to: QStatus) {
  const r = await q("update g_questions set status=$2,updated_at=now() where id=any($1) and status=any($3) returning id", [ids, to, FROM[to]]);
  return r.length;
}
export async function known(c?: PoolClient) {
  const [l, k] = [await q<{ id: string; vocab: string | null }>("select id,vocab from g_lessons", [], c), await q<{ code: string }>("select code from g_kps", [], c)];
  return { lessons: new Set(l.map((x) => x.id)), kps: new Set([...k.map((x) => x.code), ...l.flatMap((x) => (x.vocab ? [x.vocab] : []))]) };
}
export async function getQuestion(id: number) {
  const x = await one<{ id: number; exercise_id: number; type: string; src: string; status: QStatus; license_status: string; source_ref: string; auto_hidden: boolean; version: number; difficulty: number; lesson: string; instruction: string; data: ExData; name_vi: string; kps: string[] }>(
    "select q.id,q.exercise_id,q.type,q.src,q.status,q.license_status,q.source_ref,q.auto_hidden,q.version,q.difficulty,q.kps,e.lesson,e.instruction,e.data,l.name_vi from g_questions q join g_exercises e on e.id=q.exercise_id join g_lessons l on l.id=e.lesson where q.id=$1", [id]);
  if (!x) return null;
  const [all, versions, reports] = await Promise.all([
    q<{ id: number; src: string }>("select id,src from g_questions where exercise_id=$1 order by idx,id", [x.exercise_id]),
    q<{ version: number; src: string; replaced_at: Date }>("select version,src,replaced_at from g_question_versions where question_id=$1 order by version desc limit 20", [id]),
    q<{ id: number; reason: string; note: string; created_at: Date }>("select id,reason,note,created_at from g_reports where question_id=$1 and status='open' order by id", [id]),
  ]);
  return { ...x, all, versions, reports };
}
/** Lưu một câu. Cả bài luyện được dựng lại vì hộp từ, cột nối và đoạn văn dùng chung; bản cũ vào lịch sử phiên bản (BR-11). */
export async function saveQuestion(id: number, v: { src: string; box: string[] | null; passage: string | null; license: string; source: string; difficulty: number }) {
  return tx(async (c) => {
    const x = await one("select q.*,e.data ed,e.instruction from g_questions q join g_exercises e on e.id=q.exercise_id where q.id=$1 for update", [id], c);
    if (!x) return "Không tìm thấy câu hỏi này.";
    const all = await q("select id,src,data,answers from g_questions where exercise_id=$1 order by idx,id for update", [x.exercise_id], c), data: ExData = { ...x.ed };
    if (v.box && data.box) data.box = v.box; if (v.box && data.set) data.set = v.box; if (v.passage && data.passage) data.passage = v.passage;
    const ex = buildExercise({ type: x.type, data, src: all.map((a) => (a.id === id ? v.src : a.src)) }), i = all.findIndex((a) => a.id === id), me = ex.questions[i], ok = await known(c);
    const bad = me.kps.filter((k) => !ok.kps.has(k)); if (bad.length) return `Không có điểm kiến thức ${bad.join(", ")}.`;
    const shared = JSON.stringify(data) !== JSON.stringify(x.ed), changed = x.src !== v.src || shared;
    if (changed) await q("insert into g_question_versions(question_id,version,src,explanation) values($1,$2,$3,$4) on conflict do nothing", [id, x.version, x.src, x.explanation], c);
    await q("update g_questions set src=$2,kps=$3,data=$4,answers=$5,explanation=$6,license_status=$7,source_ref=$8,difficulty=$9,version=version+$10,edited=true,updated_at=now() where id=$1",
      [id, v.src, me.kps, JSON.stringify(me.data), JSON.stringify(me.answers), me.explanation, v.license, v.source || "ORIGINAL", v.difficulty, changed ? 1 : 0], c);
    if (shared) await q("update g_exercises set data=$2 where id=$1", [x.exercise_id, JSON.stringify(data)], c);
    if (shared || x.type === "Q14" || x.type === "Q15") for (const [k, a] of all.entries()) if (a.id !== id) await q("update g_questions set data=$2,answers=$3,edited=true,updated_at=now() where id=$1", [a.id, JSON.stringify(ex.questions[k].data), JSON.stringify(ex.questions[k].answers)], c);
    return null;
  });
}

/** Nhập hàng loạt: chỉ ghi khi mọi dòng đều hợp lệ. Câu mới vào trạng thái nháp, thành bài luyện riêng ở cuối bài học. */
export async function importQuestions(text: string, write: boolean) {
  const plan = planImport(text, await known());
  if (!write || plan.errors.length) return { ...plan, written: 0 };
  const written = await tx(async (c) => {
    let n = 0; const stamp = Date.now().toString(36);
    for (const [g, p] of plan.groups.entries()) {
      await one("select 1 from g_lessons where id=$1 for update", [p.lesson], c);
      // số thứ tự từ 100 dành cho câu nhập tay để không trùng với nội dung gốc khi nạp lại
      const e = await one("insert into g_exercises(lesson,idx,type,instruction,data) select $1,greatest(99,max(idx))+1,$2,$3,$4 from g_exercises where lesson=$1 returning id", [p.lesson, p.ex.type, p.ex.instruction ?? "", JSON.stringify(p.ex.data)], c);
      const rows = p.ex.questions.map((x, i) => ({ key: `IMP/${stamp}/${g}/${i}`, idx: i, kps: x.kps, data: x.data, answers: x.answers, exp: x.explanation, src: x.src }));
      await q(`insert into g_questions(ext_key,exercise_id,idx,type,level,difficulty,kps,data,answers,explanation,src,source_ref,license_status,status)
        select x.key,$2,x.idx,$3,$4,2,array(select jsonb_array_elements_text(x.kps)),x.data,x.answers,x.exp,x.src,$5,$6,'draft' from jsonb_to_recordset($1::jsonb) x(key text,idx int,kps jsonb,data jsonb,answers jsonb,exp text,src text)`,
        [JSON.stringify(rows), e.id, p.ex.type, p.lesson.slice(0, 2), p.source || "ORIGINAL", p.license], c);
      n += rows.length;
    }
    return n;
  });
  return { ...plan, written };
}
/** Độ phủ: số bài luyện, số câu đã xuất bản và số câu của từng điểm kiến thức theo bài học (CMS-02). */
export async function coverage() {
  const LIVE = "q.status='published' and not q.auto_hidden and q.license_status<>'internal_only'";
  const [lessons, kps] = await Promise.all([
    q<{ id: string; name_vi: string; kind: string; kps: string[]; vocab: string | null; exercises: number; types: string[]; live: number; waiting: number; entries: number }>(`select l.id,l.name_vi,l.kind,l.kps,l.vocab,count(distinct e.id) filter(where ${LIVE})::int exercises,coalesce(array_agg(distinct q.type) filter(where ${LIVE}),'{}') types,
      count(q.id) filter(where ${LIVE})::int live,count(q.id) filter(where q.status in ('draft','in_review'))::int waiting,(select count(*)::int from g_entries x where x.vocab=l.vocab) entries
      from g_lessons l left join g_exercises e on e.lesson=l.id left join g_questions q on q.exercise_id=e.id group by l.id order by l.track,l.unit`),
    q<{ code: string; title: string; n: number }>(`select k.code,k.title,count(q.id)::int n from g_kps k left join g_questions q on k.code=any(q.kps) and ${LIVE} group by k.code,k.title,k.pos order by k.pos`),
  ]);
  return { lessons, kps };
}
export const openReports = () => q<{ id: number; src: string; type: string; auto_hidden: boolean; lesson: string; reports: { reason: string; note: string; at: string }[] }>(`select q.id,q.src,q.type,q.auto_hidden,e.lesson,json_agg(json_build_object('reason',r.reason,'note',r.note,'at',r.created_at) order by r.id) reports
  from g_reports r join g_questions q on q.id=r.question_id join g_exercises e on e.id=q.exercise_id where r.status='open' group by q.id,e.lesson order by count(*) desc,q.id limit 200`);
export const closeReports = (question: number) => tx(async (c) => { await q("update g_reports set status='resolved' where question_id=$1 and status='open'", [question], c); await q("update g_questions set auto_hidden=false where id=$1", [question], c); });
