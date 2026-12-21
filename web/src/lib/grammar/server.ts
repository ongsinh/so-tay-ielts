import "server-only";
import type { PoolClient } from "pg";
import { addLesson, fromCard } from "../vocab/server";
import { ApiError } from "../api";
import type { User } from "../auth";
import { one, q, tx, VN_DAY } from "../db";
import { addDay, award } from "../learn";
import { grade, KIND, solution, weight, type Answers, type Grade, type QData, type Response } from "./grade";
import { gapped, hash, marked, plain, TYPE_NAME, type ExData, type KpBody } from "./parse";
import { level, masteryOf, type Level } from "./progress";

/** Câu học viên được thấy: đã xuất bản, không bị tạm ẩn do báo lỗi, không phải câu nội bộ (BR-04, BR-10). */
const LIVE = "q.status='published' and not q.auto_hidden and q.license_status<>'internal_only'";
const GRADED = "e.type<>'Q17'";
export const PASS = 60, MASTER = 80;

export type LessonRow = { id: string; track: "B1" | "B2"; unit: number; kind: "G" | "V"; name_vi: string; name_en: string; vocab: string | null; total: number; exercises: number; done: number; percent: number; last: number; status: "locked" | "open" | "learning" | "done" | "master"; skipped: boolean };
export type TestRow = { id: string; kind: "REVIEW" | "PROGRESS" | "REVISION"; track: "B1" | "B2"; pos: number; units: number[]; total: number; minutes: number; open: boolean; best: number | null; last: number | null };

/** Toàn bộ bài học, bài kiểm tra kèm trạng thái mở khoá (LT-01, LT-03, LT-04). Khách xem được danh mục. */
export async function roadmap(u: User | null): Promise<{ lessons: LessonRow[]; tests: TestRow[] }> {
  const uid = u?.id ?? null;
  const [ls, ts] = await Promise.all([
    q(`select l.id,l.track,l.unit,l.kind,l.name_vi,l.name_en,l.vocab,l.kps,x.total,x.exercises,x.done,x.pts,x.last,s.theory,s.skipped_score,s.completed_at
      from g_lessons l left join g_lesson_state s on s.lesson=l.id and s.user_id=$1
      left join lateral (select coalesce(sum(n.c),0)::int total,count(*)::int exercises,count(d.best)::int done,coalesce(sum(d.best*n.c),0)::real pts,coalesce(sum(d.last*n.c),0)::real last
        from g_exercises e join lateral (select count(*)::int c from g_questions q where q.exercise_id=e.id and ${LIVE}) n on n.c>0
        left join g_exercise_done d on d.exercise_id=e.id and d.user_id=$1 where e.lesson=l.id and ${GRADED}) x on true
      order by l.track,l.unit`, [uid]),
    q(`select a.*,m.best,m.last from g_assessments a left join lateral (select max(score/total*100)::int best,(array_agg((score/total*100)::int order by submitted_at desc))[1] last
      from g_attempts t where t.user_id=$1 and t.kind='test' and t.ref=a.id and t.submitted_at is not null) m on true order by a.track,a.pos,a.kind desc,a.id`, [uid]),
  ]);
  const lessons: LessonRow[] = []; let prevOk = true, track = "";
  for (const l of ls) {
    if (l.track !== track) { track = l.track; prevOk = true; }
    const own = l.total ? Math.round((l.pts / l.total) * 100) : 0, skipped = l.skipped_score !== null, percent = Math.max(own, skipped ? Math.round(l.skipped_score) : 0);
    const complete = skipped || Boolean(l.completed_at);
    const started = l.done > 0 || (l.theory?.length ?? 0) > 0, open = prevOk || started || skipped || u?.role === "admin";
    lessons.push({ id: l.id, track: l.track, unit: l.unit, kind: l.kind, name_vi: l.name_vi, name_en: l.name_en, vocab: l.vocab, total: l.total, exercises: l.exercises, done: l.done, percent, last: l.total ? Math.round((l.last / l.total) * 100) : 0, skipped,
      status: complete ? (percent >= MASTER ? "master" : "done") : !open ? "locked" : started ? "learning" : "open" });
    prevOk = percent >= PASS;
  }
  const done = new Set(lessons.filter((l) => l.status === "done" || l.status === "master").map((l) => l.id));
  return { lessons, tests: ts.map((t) => ({ id: t.id, kind: t.kind, track: t.track, pos: t.pos, units: t.units, total: t.total, minutes: t.minutes, best: t.best, last: t.last, open: u?.role === "admin" || (Boolean(u) && t.units.every((n: number) => done.has(`${t.track}-U${n}`))) })) };
}
export const testName = (t: { id: string; kind: string }) => `${{ REVIEW: "Review", PROGRESS: "Progress Test", REVISION: "Revision Test" }[t.kind]} ${t.id.match(/\d+$/)![0]}`;

/** Mức nắm vững từng điểm kiến thức từ 20 lần trả lời gần nhất. */
export async function mastery(uid: string): Promise<Map<string, { score: number; n: number; level: Level }>> {
  const rows = await q<{ kp: string; pts: number[] }>("select kp,array_agg(points order by id desc) pts from (select kp,points,id,row_number() over(partition by kp order by id desc) r from g_answers where user_id=$1) x where r<=20 group by kp", [uid]);
  return new Map(rows.map((r) => { const s = masteryOf(r.pts); return [r.kp, { score: s, n: r.pts.length, level: level(s, r.pts.length) }]; }));
}
export type KpRow = { code: string; topic: string; title: string; levels: string[]; body: KpBody };
export const kpList = (codes?: string[]) => q<KpRow>(`select code,topic,title,levels,body from g_kps ${codes ? "where code=any($1)" : ""} order by pos`, codes ? [codes] : []);
export const topicList = () => q<{ code: string; name_vi: string; name_en: string; ielts: string }>("select code,name_vi,name_en,ielts from g_topics order by pos");
export const prefs = async (uid: string) => (await one<{ track: "B1" | "B2"; mastered: string[]; placement_at: Date | null }>("select track,mastered,placement_at from g_prefs where user_id=$1", [uid])) ?? { track: "B1" as const, mastered: [] as string[], placement_at: null };

/** Phần B2 của chủ điểm mở khi phần B1 đạt ≥ 60% hoặc đã nắm khi xếp lớp (LT-02). */
export function topicB2Open(code: string, kps: { code: string; topic: string; levels: string[] }[], m: Map<string, { score: number; n: number }>, mastered: string[]) {
  const b1 = kps.filter((k) => k.topic === code && k.levels.includes("B1"));
  if (!b1.length || mastered.includes(code)) return true;
  return b1.reduce((s, k) => s + (m.get(k.code)?.score ?? 0), 0) / b1.length >= PASS;
}

export async function home(u: User) {
  const [r, m, kps, card, mis, pf] = await Promise.all([roadmap(u), mastery(u.id), kpList(), one("select count(*) filter (where due_at<=now()) due,count(*) total from g_cards where user_id=$1", [u.id]), one("select count(*) n from g_mistakes where user_id=$1 and resolved_at is null", [u.id]), prefs(u.id)]);
  const weak = kps.filter((k) => (m.get(k.code)?.n ?? 0) >= 2 && m.get(k.code)!.score < MASTER).sort((a, b) => m.get(a.code)!.score - m.get(b.code)!.score).slice(0, 3).map((k) => ({ code: k.code, topic: k.topic, title: k.title, ...m.get(k.code)! }));
  const mine = r.lessons.filter((l) => l.track === pf.track);
  const next = mine.find((l) => l.status === "learning") ?? mine.find((l) => l.status === "open") ?? r.lessons.find((l) => l.status === "learning" || l.status === "open") ?? null;
  return { ...r, mastery: m, kps, weak, due: card.due as number, cards: card.total as number, mistakes: mis.n as number, prefs: pf, next };
}

// ---------- Lượt làm bài ----------
export type Item = { id: number; type: string; kps: string[]; data: QData; ex: number; part?: string };
export type Block = { id: number; type: string; title: string; en: string; data: ExData };
export type Saved = { r: Response; p?: number; s?: Grade["status"]; hint?: boolean };
export type Session = { id: string; kind: AttemptKind; ref: string; exam: boolean; items: Item[]; blocks: Record<string, Block>; answers: Record<string, Saved & { solution?: string[]; explanation?: string }>; minutes?: number; started: string; title: string; back: string };
export type AttemptKind = "exercise" | "kp" | "topic" | "skip" | "mistakes" | "placement" | "test";
type Frozen = { id: number; v: number; part?: string };
const EXAM: AttemptKind[] = ["skip", "placement", "test"];
// Xếp lớp: 15 chủ điểm cốt lõi, mỗi chủ điểm một câu B1 và một câu B2
export const PLACEMENT = ["G01", "G02", "G03", "G04", "G06", "G09", "G10", "G12", "G14", "G16", "G18", "G19", "G20", "G22", "G24"];
const AUTO = "q.type in ('Q01','Q02','Q03','Q04','Q06','Q08','Q09','Q10','Q11','Q14') and not (q.data ? 'n')";

async function lessonOf(u: User, id: string) {
  const l = (await roadmap(u)).lessons.find((x) => x.id === id);
  if (!l) throw new ApiError(404, "Không tìm thấy bài học này.");
  return l;
}
async function choose(u: User, kind: AttemptKind, ref: string): Promise<Frozen[]> {
  const pick = (sql: string, p: unknown[]) => q<{ id: number; v: number }>(sql, p);
  if (kind === "exercise") {
    const e = await one("select lesson from g_exercises where id=$1", [Number(ref) || 0]);
    if (!e) throw new ApiError(404, "Không tìm thấy bài luyện này.");
    if ((await lessonOf(u, e.lesson)).status === "locked") throw new ApiError(403, "Bài học này chưa mở. Hoàn thành bài trước hoặc làm bài học vượt.");
    return pick(`select q.id,q.version v from g_questions q where q.exercise_id=$1 and ${LIVE} order by q.idx`, [Number(ref)]);
  }
  if (kind === "kp") return pick(`select q.id,q.version v from g_questions q where $1=any(q.kps) and ${LIVE} and ${AUTO} order by q.level,q.difficulty,random() limit 3`, [ref]);
  if (kind === "topic") {
    const [code, lv] = ref.split(":");
    if (lv !== "B1" && lv !== "B2") throw new ApiError(400, "Cấp độ không hợp lệ.");
    if (lv === "B2" && u.role !== "admin") { const [k, m, p] = await Promise.all([kpList(), mastery(u.id), prefs(u.id)]); if (!topicB2Open(code, k, m, p.mastered)) throw new ApiError(403, "Phần B2 mở khi phần B1 của chủ điểm này đạt từ 60%."); }
    // ưu tiên câu chưa làm hoặc lâu chưa làm
    return pick(`select q.id,q.version v from g_questions q left join lateral (select max(id) m from g_answers a where a.user_id=$3 and a.question_id=q.id) a on true
      where q.level=$2 and exists(select 1 from unnest(q.kps) k where k like $1||'.%') and ${LIVE} and ${AUTO} order by a.m nulls first,random() limit 10`, [code, lv, u.id]);
  }
  if (kind === "skip") {
    const l = await lessonOf(u, ref);
    return pick(`select id,v from (select q.id,q.version v,row_number() over(partition by e.id order by random()) r from g_questions q join g_exercises e on e.id=q.exercise_id where e.lesson=$1 and ${LIVE} and ${AUTO}) x order by r,random() limit 10`, [l.id]);
  }
  if (kind === "mistakes") {
    const topic = ref === "all" ? "%" : `${ref}%`;
    const old = await pick(`select q.id,q.version v from g_mistakes m join g_questions q on q.id=m.question_id where m.user_id=$1 and m.resolved_at is null and ${LIVE} and exists(select 1 from unnest(q.kps) k where k like $2) order by m.last_at limit 7`, [u.id, topic]);
    if (!old.length) throw new ApiError(400, "Không có câu sai nào để luyện lại trong nhóm này.");
    const fresh = await pick(`select q.id,q.version v from g_questions q where ${LIVE} and ${AUTO} and q.kps && (select array_agg(distinct k) from g_questions z,unnest(z.kps) k where z.id=any($1)) and q.id<>all($1) order by exists(select 1 from g_answers a where a.user_id=$2 and a.question_id=q.id),random() limit $3`, [old.map((x) => x.id), u.id, 10 - old.length]);
    return [...old, ...fresh];
  }
  if (kind === "placement") {
    const rows = await q<{ id: number; v: number; t: string; level: string }>(`select distinct on (t,level) id,v,t,level from (select q.id,q.version v,split_part(k,'.',1) t,q.level,q.type in ('Q01','Q02','Q04') quick from g_questions q,unnest(q.kps) k where ${LIVE} and q.type in ('Q01','Q02','Q04','Q06','Q10') and not (q.data ? 'n')) x where t=any($1) order by t,level,quick desc,random()`, [PLACEMENT]);
    return rows.sort((a, b) => a.level.localeCompare(b.level) || a.t.localeCompare(b.t)).map((x) => ({ id: x.id, v: x.v, part: x.t }));
  }
  const t = (await roadmap(u)).tests.find((x) => x.id === ref);
  if (!t) throw new ApiError(404, "Không tìm thấy bài kiểm tra này.");
  if (!t.open) throw new ApiError(403, "Bài này mở khi bạn hoàn thành tất cả bài học mà nó bao phủ.");
  const a = await one("select parts from g_assessments where id=$1", [ref]);
  const ids = (a.parts as { title: string; items: number[] }[]).flatMap((p, i) => p.items.map((id) => ({ id, part: `${"ABCDEFGH"[i]}. ${p.title}` })));
  const ver = new Map((await q(`select q.id,q.version v from g_questions q where q.id=any($1) and ${LIVE}`, [ids.map((x) => x.id)])).map((x) => [x.id, x.v]));
  return ids.filter((x) => ver.has(x.id)).map((x) => ({ ...x, v: ver.get(x.id) }));
}
/** Bắt đầu hoặc làm tiếp lượt đang dở (NFR-04). */
export async function start(u: User, kind: AttemptKind, ref: string, restart = false): Promise<Session> {
  const exam = EXAM.includes(kind);
  let a = await one("select * from g_attempts where user_id=$1 and kind=$2 and ref=$3 and submitted_at is null", [u.id, kind, ref]);
  // lượt kiểm tra nhanh, luyện theo chủ điểm bỏ dở quá một ngày thì chọn câu mới
  if (a && (restart || (kind !== "exercise" && kind !== "test" && Date.now() - a.updated_at.getTime() > 864e5))) { await q("delete from g_attempts where id=$1", [a.id]); a = undefined; }
  if (!a) {
    const items = await choose(u, kind, ref);
    if (!items.length) throw new ApiError(404, "Phần này chưa có câu hỏi.");
    a = (await one("insert into g_attempts(user_id,kind,ref,exam,items) values($1,$2,$3,$4,$5) on conflict do nothing returning *", [u.id, kind, ref, exam, JSON.stringify(items)]))
      ?? (await one("select * from g_attempts where user_id=$1 and kind=$2 and ref=$3 and submitted_at is null", [u.id, kind, ref]));
  }
  return present(a);
}
type Full = { id: number; type: string; kps: string[]; data: QData; answers: Answers; explanation: string; exercise_id: number; version: number; level: string };
const load = (ids: number[], c?: PoolClient) => q<Full>("select id,type,kps,data,answers,explanation,exercise_id,version,level from g_questions where id=any($1)", [ids], c);
async function present(a: { id: string; kind: AttemptKind; ref: string; exam: boolean; items: Frozen[]; answers: Record<string, Saved>; started_at: Date }): Promise<Session> {
  const full = new Map((await load(a.items.map((x) => x.id))).map((x) => [x.id, x])), items: Item[] = [];
  for (const it of a.items) { const x = full.get(it.id); if (x) items.push({ id: x.id, type: x.type, kps: x.kps, data: x.data, ex: x.exercise_id, part: it.part }); }
  const ex = await q("select e.id,e.type,e.instruction,e.data,e.lesson,l.name_vi from g_exercises e join g_lessons l on l.id=e.lesson where e.id=any($1)", [[...new Set(items.map((x) => x.ex))]]);
  const blocks = Object.fromEntries(ex.map((e) => [e.id, { id: e.id, type: e.type, title: e.instruction || TYPE_NAME[e.type][0], en: TYPE_NAME[e.type][1], data: e.data }]));
  const answers: Session["answers"] = {};
  for (const [id, s] of Object.entries(a.answers)) { const x = full.get(Number(id)); answers[id] = a.exam || s.s === undefined || !x ? s : { ...s, solution: solution(x.type, x.data, x.answers), explanation: x.explanation }; }
  const t = a.kind === "test" ? await one("select id,kind,minutes from g_assessments where id=$1", [a.ref]) : null;
  const kp = a.kind === "kp" ? await one("select title,topic from g_kps where code=$1", [a.ref]) : null, tp = a.kind === "topic" ? await one("select name_vi from g_topics where code=$1", [a.ref.split(":")[0]]) : null;
  const [title, back] = a.kind === "exercise" ? [`${ex[0]?.lesson} · ${ex[0]?.name_vi}`, `/ngu-phap/bai/${ex[0]?.lesson}`] : a.kind === "skip" ? [`Học vượt ${a.ref}`, `/ngu-phap/bai/${a.ref}`]
    : a.kind === "test" ? [`${testName(t!)} · ${a.ref.slice(0, 2)}`, `/ngu-phap?tab=${a.ref.slice(0, 2).toLowerCase()}`] : a.kind === "kp" ? [`Kiểm tra nhanh: ${kp?.title}`, `/ngu-phap/chu-diem/${kp?.topic}`]
    : a.kind === "topic" ? [`Luyện ${tp?.name_vi} (${a.ref.split(":")[1]})`, `/ngu-phap/chu-diem/${a.ref.split(":")[0]}`] : a.kind === "mistakes" ? ["Luyện lại câu sai", "/ngu-phap/loi-sai"] : ["Kiểm tra xếp lớp", "/ngu-phap"];
  return { id: a.id, kind: a.kind, ref: a.ref, exam: a.exam, items, blocks, answers, minutes: t?.minutes, started: a.started_at.toISOString(), title, back };
}
async function mine(u: User, id: string, c: PoolClient) {
  const a = await one("select * from g_attempts where id=$1 and user_id=$2 for update", [id, u.id], c);
  if (!a) throw new ApiError(404, "Không tìm thấy lượt làm bài này.");
  if (a.submitted_at) throw new ApiError(409, "Lượt làm bài này đã kết thúc.");
  return a as { id: string; kind: AttemptKind; ref: string; exam: boolean; items: Frozen[]; answers: Record<string, Saved>; started_at: Date };
}
const asText = (x: Full, r: Response) => (r === null ? "" : KIND[x.type] === "choice" ? x.data.options?.[Number(r)] ?? "" : KIND[x.type] === "extra" ? (Number(r) < 0 ? "Câu đúng" : x.data.stem.split(/\s+/)[Number(r)] ?? "") : Array.isArray(r) ? r.join(" … ") : String(r)).slice(0, 400);
/** Ghi lịch sử trả lời theo từng điểm kiến thức và cập nhật sổ lỗi sai (CH-10). */
async function record(u: User, rows: { x: Full; r: Response; p: number }[], c: PoolClient) {
  if (!rows.length) return;
  await q("insert into g_answers(user_id,question_id,version,kp,type,points) select $1,id,v,kp,type,p from jsonb_to_recordset($2::jsonb) x(id int,v int,kp text,type text,p real)", [u.id, JSON.stringify(rows.flatMap(({ x, p }) => x.kps.map((kp) => ({ id: x.id, v: x.version, kp, type: x.type, p }))))], c);
  const wrong = rows.filter((x) => x.p < 1), right = rows.filter((x) => x.p === 1);
  if (wrong.length) await q("insert into g_mistakes(user_id,question_id,given) select $1,id,g from jsonb_to_recordset($2::jsonb) x(id int,g text) on conflict(user_id,question_id) do update set given=excluded.given,times=g_mistakes.times+1,last_at=now(),resolved_at=null", [u.id, JSON.stringify(wrong.map(({ x, r }) => ({ id: x.id, g: asText(x, r) })))], c);
  if (right.length) await q("update g_mistakes set resolved_at=now() where user_id=$1 and question_id=any($2) and resolved_at is null", [u.id, right.map((x) => x.x.id)], c);
}
/** Chấm một câu ở chế độ luyện tập. */
export async function check(u: User, a: { attempt: string; question: number; response: Response }) {
  return tx(async (c) => {
    const t = await mine(u, a.attempt, c), old = t.answers[a.question];
    if (t.exam) throw new ApiError(400, "Bài kiểm tra chỉ chấm sau khi nộp.");
    if (!t.items.some((x) => x.id === a.question)) throw new ApiError(404, "Câu này không thuộc lượt làm bài.");
    const [x] = await load([a.question], c), sol = solution(x.type, x.data, x.answers);
    if (old?.s !== undefined) return { points: old.p, status: old.s, solution: sol, explanation: x.explanation, kps: x.kps };
    const g = grade(x.type, x.data, x.answers, a.response), p = old?.hint ? g.points / 2 : g.points;
    t.answers[a.question] = { r: a.response, p, s: g.status, hint: old?.hint };
    await q("update g_attempts set answers=$2,updated_at=now() where id=$1", [t.id, JSON.stringify(t.answers)], c);
    if (g.status !== "review" && g.status !== "free") await record(u, [{ x, r: a.response, p: g.points }], c);
    return { points: p, status: g.status, note: g.note, solution: sol, explanation: x.explanation, kps: x.kps };
  });
}
/** Gợi ý: trả về quy tắc của điểm kiến thức, câu này chỉ còn tính nửa điểm. */
export async function hint(u: User, attempt: string, question: number) {
  return tx(async (c) => {
    const t = await mine(u, attempt, c);
    if (t.exam) throw new ApiError(400, "Bài kiểm tra không có gợi ý.");
    if (!t.items.some((x) => x.id === question)) throw new ApiError(404, "Câu này không thuộc lượt làm bài.");
    const [x] = await load([question], c);
    if (!t.answers[question]?.s) { t.answers[question] = { r: null, hint: true }; await q("update g_attempts set answers=$2,updated_at=now() where id=$1", [t.id, JSON.stringify(t.answers)], c); }
    const k = (await q<KpRow>("select title,body from g_kps where code=any($1) order by pos", [x.kps], c))[0];
    if (k) return { title: k.title, lines: [...k.body.table.slice(0, 3).map((r) => `${r[0]}: ${r[1]}`), ...k.body.uses.slice(0, 3).map((r) => [r.text, r.items].filter(Boolean).join(": "))] };
    const s = x.type === "Q14" ? x.data.options?.[Number(x.answers[0][0])] ?? "" : solution(x.type, x.data, x.answers)[0];
    return { title: "Gợi ý", lines: [`Đáp án bắt đầu bằng "${s.slice(0, 2)}" và có ${s.length} ký tự.`] };
  });
}
/** Q16 lệch đáp án mẫu: học viên tự đánh dấu (CH-07). */
export async function selfMark(u: User, attempt: string, question: number, ok: boolean) {
  return tx(async (c) => {
    const t = await mine(u, attempt, c), s = t.answers[question];
    if (s?.s !== "review") throw new ApiError(400, "Câu này không cần tự đánh dấu.");
    const [x] = await load([question], c), p = ok ? (s.hint ? 0.5 : 1) : 0;
    t.answers[question] = { ...s, p, s: ok ? "ok" : "bad" };
    await q("update g_attempts set answers=$2,updated_at=now() where id=$1", [t.id, JSON.stringify(t.answers)], c);
    await record(u, [{ x, r: s.r, p: ok ? 1 : 0 }], c);
    return { points: p, status: ok ? "ok" : "bad", explanation: x.explanation, solution: solution(x.type, x.data, x.answers), kps: x.kps };
  });
}
/** Lưu nháp bài kiểm tra; không trả về bất cứ thông tin nào về đáp án (BR-06). */
export async function saveDraft(u: User, attempt: string, answers: Record<string, Response>) {
  return tx(async (c) => {
    const t = await mine(u, attempt, c), ids = new Set(t.items.map((x) => String(x.id)));
    for (const [k, r] of Object.entries(answers)) if (ids.has(k)) t.answers[k] = { r };
    await q("update g_attempts set answers=$2,updated_at=now() where id=$1", [t.id, JSON.stringify(t.answers)], c);
    return { saved: true };
  });
}
export type ReviewItem = { id: number; type: string; kps: string[]; question: string; given: string; solution: string[]; explanation: string; points: number; status: Grade["status"]; part?: string };
export type Report = {
  kind: AttemptKind; ref: string; score: number; total: number; percent: number; xp: number; items: ReviewItem[];
  parts: { name: string; score: number; total: number }[]; topics: { code: string; name: string; score: number; total: number }[];
  weak: { code: string; title: string; topic: string }[]; passed?: boolean; track?: "B1" | "B2"; mastered?: string[]; next?: { href: string; label: string } | null; title: string; back: string;
};
/** Kết thúc lượt làm bài: chấm (nếu là bài kiểm tra), cập nhật tiến độ, XP và lập báo cáo. */
export async function finish(u: User, attempt: string, answers?: Record<string, Response>): Promise<{ id: string }> {
  const meta = await tx(async (c) => {
    const t = await mine(u, attempt, c), full = new Map((await load(t.items.map((x) => x.id), c)).map((x) => [x.id, x]));
    const its = t.items.flatMap((i) => { const x = full.get(i.id); return x ? [{ ...i, x }] : []; });
    if (t.exam) {
      if (answers) for (const i of its) if (answers[i.id] !== undefined) t.answers[i.id] = { r: answers[i.id] };
      const rows: { x: Full; r: Response; p: number }[] = [];
      for (const { x } of its) { const r = t.answers[x.id]?.r ?? null, g = grade(x.type, x.data, x.answers, r); t.answers[x.id] = { r, p: g.points, s: g.status }; rows.push({ x, r, p: g.points }); }
      await record(u, rows, c);
    } else {
      const left = its.filter(({ x }) => t.answers[x.id]?.s === undefined).length;
      if (left) throw new ApiError(400, `Còn ${left} câu chưa trả lời.`);
    }
    // câu tự do và câu đang chờ tự đánh dấu không tính vào thang điểm
    const counted = its.filter(({ x }) => !["free", "review"].includes(t.answers[x.id]!.s!)), w = (x: Full) => (t.exam ? weight(x.type) : 1);
    const total = counted.reduce((s, { x }) => s + w(x), 0), score = counted.reduce((s, { x }) => s + w(x) * (t.answers[x.id].p ?? 0), 0), pct = total ? (score / total) * 100 : 100;
    let xp = 0; const today = (await one(`select ${VN_DAY}::text d`, [], c)).d as string, extra: Record<string, unknown> = {};
    const gain = async (key: string, n: number) => { xp += await award(c, u.id, key, Math.round(n)); };
    const feed = (f: string, key: string) => q("insert into feed_events(user_id,feature,item_key) values($1,$2,$3) on conflict do nothing", [u.id, f, key], c);
    if (t.kind === "exercise") {
      const e = await one("select lesson from g_exercises where id=$1", [Number(t.ref)], c), before = await one("select runs from g_exercise_done where user_id=$1 and exercise_id=$2", [u.id, Number(t.ref)], c);
      await q("insert into g_exercise_done(user_id,exercise_id,best,last) values($1,$2,$3,$3) on conflict(user_id,exercise_id) do update set best=greatest(g_exercise_done.best,$3),last=$3,runs=g_exercise_done.runs+1,updated_at=now()", [u.id, Number(t.ref), total ? score / total : 1], c);
      // lần đầu 1 XP mỗi câu đúng, làm lại cộng 20%, mỗi ngày một lần (LT-05)
      const right = Math.floor(score); await gain(before ? `g:redo:${t.ref}:${today}` : `g:ex:${t.ref}`, before ? Math.ceil(right * 0.2) : right);
      if (await completeLesson(u.id, e.lesson, c)) { await gain(`g:lesson:${e.lesson}`, 20); await feed("grammar", `g:lesson:${e.lesson}`); extra.lessonDone = true; }
      extra.lesson = e.lesson;
    } else if (t.kind === "skip") {
      extra.passed = pct >= MASTER;
      if (extra.passed) { await q("insert into g_lesson_state(user_id,lesson,skipped_score,completed_at) values($1,$2,$3,now()) on conflict(user_id,lesson) do update set skipped_score=greatest(coalesce(g_lesson_state.skipped_score,0),$3),completed_at=coalesce(g_lesson_state.completed_at,now())", [u.id, t.ref, pct], c); await gain(`g:skip:${t.ref}`, 10); }
    } else if (t.kind === "mistakes") { if (pct >= 80) await gain(`g:mistakes:${today}`, 10); }
    else if (t.kind === "placement") {
      const ok = new Map<string, number[]>(); for (const i of its) ok.set(i.part!, [...(ok.get(i.part!) ?? []), t.answers[i.x.id].p ?? 0]);
      const mastered = [...ok].filter(([, p]) => p.reduce((a, b) => a + b, 0) / p.length >= 0.8).map(([k]) => k), b1 = its.filter((i) => i.x.level === "B1"), b1pct = b1.reduce((s, i) => s + (t.answers[i.x.id].p ?? 0), 0) / Math.max(1, b1.length);
      extra.mastered = mastered; extra.track = b1pct >= 0.8 ? "B2" : "B1";
      await q("insert into g_prefs(user_id,track,mastered,placement_at) values($1,$2,$3,now()) on conflict(user_id) do update set track=$2,mastered=$3,placement_at=now()", [u.id, extra.track, mastered], c);
    } else if (t.kind === "test") { await gain(`g:test:${t.ref}`, (t.ref.includes("PT") ? 50 : 30) + score); await feed("grammar-test", `g:test:${t.ref}`); }
    await addDay(c, u.id, xp, Math.min(3600, Math.round((Date.now() - t.started_at.getTime()) / 1000)), true);
    const parts = new Map<string, { score: number; total: number }>(), topics = new Map<string, { score: number; total: number }>();
    const bump = (m: typeof parts, k: string, p: number, n: number) => { const v = m.get(k) ?? { score: 0, total: 0 }; m.set(k, { score: v.score + p, total: v.total + n }); };
    for (const { x, part } of counted) { const n = w(x), p = n * (t.answers[x.id].p ?? 0); if (part && t.kind === "test") bump(parts, part, p, n); for (const k of new Set(x.kps.map((k) => k.split(".")[0]))) bump(topics, k, p, n); }
    const ex = new Map((await q("select id,data from g_exercises where id=any($1)", [[...new Set(its.map(({ x }) => x.exercise_id))]], c)).map((e) => [e.id, e.data as ExData]));
    // đóng băng câu hỏi và đáp án vào báo cáo: sửa câu về sau không đổi điểm cũ (BR-11)
    const items: ReviewItem[] = its.map(({ x, part }) => { const s = t.answers[x.id]; return { id: x.id, type: x.type, kps: x.kps, part, question: questionText(x, ex.get(x.exercise_id)), given: asText(x, s.r), solution: solution(x.type, x.data, x.answers), explanation: x.explanation, points: s.p ?? 0, status: s.s! }; });
    const report = { ...extra, xp, items, parts: [...parts].map(([name, v]) => ({ name, ...v })), topics: [...topics].map(([code, v]) => ({ code, ...v })) };
    await q("update g_attempts set answers=$2,score=$3,total=$4,report=$5,submitted_at=now(),updated_at=now() where id=$1", [t.id, JSON.stringify(t.answers), score, total, JSON.stringify(report)], c);
    return { id: t.id };
  });
  return meta;
}
function questionText(x: Full, ex?: ExData) {
  if (x.data.n) { const s = (ex?.passage ?? "").replace(/\s+/g, " ").split(/(?<=[.!?:])\s+(?=[A-Z(])/).find((p) => p.includes(`(${x.data.n})`)) ?? ""; return s.replace(`(${x.data.n})`, "___").replace(/\((\d+)\)/g, "…"); }
  if (x.type === "Q08") return `${x.data.stem} (${x.data.keyword}) → ${x.data.second}`;
  if (x.type === "Q09") return `${x.data.stem} (${x.data.hint})`;
  return x.data.stem;
}
/** Đánh dấu hoàn thành khi đã xem hết lý thuyết và làm xong mọi bài có chấm điểm (LT-04). Trả về true ở lần đầu. */
async function completeLesson(uid: string, lesson: string, c: PoolClient) {
  const l = await one(`select l.kind,l.vocab,l.kps,s.theory,s.completed_at,(select count(*) from g_exercises e where e.lesson=l.id and ${GRADED} and exists(select 1 from g_questions q where q.exercise_id=e.id and ${LIVE})
    and not exists(select 1 from g_exercise_done d where d.exercise_id=e.id and d.user_id=$1)) left_n from g_lessons l left join g_lesson_state s on s.lesson=l.id and s.user_id=$1 where l.id=$2`, [uid, lesson], c);
  if (l.completed_at || l.left_n > 0 || (l.kind === "G" && !l.kps.every((k: string) => l.theory?.includes(k)))) return false;
  await q("insert into g_lesson_state(user_id,lesson,completed_at) values($1,$2,now()) on conflict(user_id,lesson) do update set completed_at=now()", [uid, lesson], c);
  if (l.vocab) await addLesson(c, uid, l.vocab);
  return true;
}
export async function markTheory(u: User, lesson: string, kp: string) {
  return tx(async (c) => {
    if (!(await one("select 1 from g_lessons where id=$1 and $2=any(kps)", [lesson, kp], c))) throw new ApiError(404, "Không tìm thấy phần lý thuyết này.");
    await q("insert into g_lesson_state(user_id,lesson,theory) values($1,$2,array[$3]) on conflict(user_id,lesson) do update set theory=(select array_agg(distinct x) from unnest(g_lesson_state.theory||$3::text) x)", [u.id, lesson, kp], c);
    let xp = 0; if (await completeLesson(u.id, lesson, c)) xp = await award(c, u.id, `g:lesson:${lesson}`, 20);
    await addDay(c, u.id, xp, 0, true);
    return { done: true, xp };
  });
}
export async function getReport(u: User, id: string): Promise<Report | null> {
  const a = /^[0-9a-f-]{36}$/.test(id) ? await one("select * from g_attempts where id=$1 and user_id=$2 and submitted_at is not null", [id, u.id]) : null;
  if (!a) return null;
  const [topics, kps, r, s] = await Promise.all([topicList(), kpList(), roadmap(u), present(a)]), rep = a.report;
  const vname = (code: string) => topics.find((t) => t.code === code)?.name_vi ?? r.lessons.find((l) => l.vocab === code)?.name_vi ?? code;
  const bad = new Map<string, number>(); for (const i of rep.items as ReviewItem[]) if (i.points < 1 && !["free", "review"].includes(i.status)) for (const k of i.kps) bad.set(k, (bad.get(k) ?? 0) + 1);
  const weak = [...bad].sort((x, y) => y[1] - x[1]).flatMap(([c]) => { const k = kps.find((z) => z.code === c); return k ? [{ code: c, title: k.title, topic: k.topic }] : []; }).slice(0, 3);
  let next: Report["next"] = null;
  if (a.kind === "exercise") {
    const n = await one(`select e.id from g_exercises e where e.lesson=$1 and e.idx>(select idx from g_exercises where id=$2) and exists(select 1 from g_questions q where q.exercise_id=e.id and ${LIVE}) order by e.idx limit 1`, [rep.lesson, Number(a.ref)]);
    const i = r.lessons.findIndex((l) => l.id === rep.lesson), nl = r.lessons[i + 1];
    next = n ? { href: `/ngu-phap/lam/exercise/${n.id}`, label: "Bài tiếp theo" } : nl && nl.status !== "locked" ? { href: `/ngu-phap/bai/${nl.id}`, label: `Sang ${nl.id}` } : null;
  } else if (a.kind === "skip" && rep.passed) { const nl = r.lessons[r.lessons.findIndex((l) => l.id === a.ref) + 1]; next = nl ? { href: `/ngu-phap/bai/${nl.id}`, label: `Sang ${nl.id}` } : null; }
  return { kind: a.kind, ref: a.ref, score: a.score, total: a.total, percent: a.total ? Math.round((a.score / a.total) * 100) : 100, xp: rep.xp, items: rep.items, parts: rep.parts, topics: rep.topics.map((t: { code: string }) => ({ ...t, name: vname(t.code) })), weak, passed: rep.passed, track: rep.track, mastered: rep.mastered?.map(vname), next, title: s.title, back: s.back };
}

// ---------- Trang bài học ----------
export async function lesson(u: User | null, id: string) {
  const l = await one("select * from g_lessons where id=$1", [id]);
  if (!l) return null;
  const [r, kps, ex, st, entries] = await Promise.all([
    roadmap(u), kpList(l.kps),
    q(`select e.id,e.type,e.instruction,n.c n,d.best,d.last,d.runs,(select count(*)::int from g_attempts a,jsonb_object_keys(a.answers) where a.user_id=$2 and a.kind='exercise' and a.ref=e.id::text and a.submitted_at is null) draft
      from g_exercises e join lateral (select count(*)::int c from g_questions q where q.exercise_id=e.id and ${LIVE}) n on n.c>0 left join g_exercise_done d on d.exercise_id=e.id and d.user_id=$2 where e.lesson=$1 order by e.idx`, [id, u?.id ?? null]),
    u ? one("select theory from g_lesson_state where user_id=$1 and lesson=$2", [u.id, id]) : null,
    l.vocab ? vocabEntries(l.vocab) : Promise.resolve([]),
  ]);
  const i = r.lessons.findIndex((x) => x.id === id), row = r.lessons[i], near = (x?: LessonRow) => (x && x.track === l.track ? x : null);
  return { ...row, goal: l.goal as string, kps, entries, theory: (st?.theory ?? []) as string[], prev: near(r.lessons[i - 1]), next: near(r.lessons[i + 1]),
    list: ex.map((e, k) => ({ id: e.id as number, label: "ABCDEFGHIJKLMNOP"[k], type: e.type as string, title: (e.instruction || TYPE_NAME[e.type][0]) as string, n: e.n as number, best: e.best === null ? null : Math.round(e.best * 100), last: e.last === null ? null : Math.round(e.last * 100), draft: e.draft as number })) };
}
export type Entry = { id: number; kind: "T" | "P" | "G" | "W" | "F" | "C"; term: string; pos: string; ipa: string; meaning: string; examples: string[]; family: string[]; grp: number };
export const vocabEntries = (code: string) => q<Entry>("select id,kind,term,pos,ipa,meaning,examples,family,grp from g_entries where vocab=$1 order by case kind when 'T' then 0 when 'C' then 1 when 'P' then 2 when 'G' then 3 when 'W' then 4 else 5 end,idx", [code]);

// ---------- Ôn thẻ từ (Leitner 1, 2, 4, 8, 16 ngày) ----------
export type Card = { id: number; form: "flip" | "meaning" | "listen" | "word" | "particle" | "type"; term: string; pos: string; ipa: string; meaning: string; example: string; prompt: string; options?: string[]; answer: string; base?: string; fresh: boolean };
const MAX_DUE = 30, MAX_NEW = 10, SMALL = ["up", "down", "on", "off", "out", "in", "away", "back", "over", "after"], PREPS = ["of", "to", "with", "for", "in", "on", "at", "about", "from", "by"];
const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
export async function cardSession(u: User, vocab: string | null): Promise<Card[]> {
  const cols = "e.id,e.vocab,e.kind,e.term,e.pos,e.ipa,e.meaning,e.examples,e.family,e.grp", f = "($2::text is null or e.vocab=$2)";
  const due = await q(`select ${cols} from g_cards c join g_entries e on e.id=c.entry_id where c.user_id=$1 and c.due_at<=now() and ${f} order by c.due_at limit ${MAX_DUE}`, [u.id, vocab]);
  const used = (await one(`select count(*) n from g_cards where user_id=$1 and (first_at at time zone 'Asia/Ho_Chi_Minh')::date=${VN_DAY}`, [u.id])).n as number;
  const fresh = vocab && used < MAX_NEW ? await q(`select ${cols} from g_entries e where e.vocab=$2 and jsonb_array_length(e.examples)>0 and not exists(select 1 from g_cards c where c.user_id=$1 and c.entry_id=e.id) order by case e.kind when 'T' then 0 when 'C' then 0 when 'P' then 1 else 2 end,e.idx limit ${MAX_NEW - used}`, [u.id, vocab]) : [];
  const pool = await q<Entry & { vocab: string }>("select id,vocab,kind,term,meaning,grp from g_entries where vocab=any($1)", [[...new Set([...due, ...fresh].map((e) => e.vocab))]]);
  return [...due.map((e) => card(e, false)), ...fresh.map((e) => card(e, true))];
  function card(e: Entry & { vocab: string }, isNew: boolean): Card {
    const ex = e.examples[0] ?? "", m = marked(ex), base = { id: e.id, term: e.term, pos: e.pos, ipa: e.ipa, meaning: e.kind === "F" ? e.family.join(", ") : e.meaning, example: plain(ex), fresh: isNew };
    const opt = (right: string, wrong: string[]) => shuffle([right, ...shuffle([...new Set(wrong)].filter((x) => x !== right)).slice(0, 3)]);
    if (isNew) return { ...base, form: "flip", prompt: e.term, answer: "" };
    if (e.kind === "F" && m.length) return { ...base, form: "type", prompt: gapped(ex), base: e.term.toUpperCase(), answer: m[0] };
    if (e.kind === "P" && m.length) { const p = m.join(" ").split(" ").slice(1).find((w) => SMALL.includes(w)); if (p) return { ...base, form: "particle", prompt: plain(ex).replace(new RegExp(`\\b${p}\\b(?!.*\\b${p}\\b)`), "___"), options: opt(p, SMALL.slice(0, 6)), answer: p }; }
    if ((e.kind === "W" || e.kind === "G") && m.length === 1 && PREPS.includes(m[0].toLowerCase())) { const a = m[0].toLowerCase(); return { ...base, form: "particle", prompt: gapped(ex), options: opt(a, PREPS.filter((x) => hash(e.term + x) % 2 || x === "of")), answer: a }; }
    if (e.kind === "C" && m.length === 1 && m[0].toLowerCase() === e.term) return { ...base, form: "word", prompt: gapped(ex), options: shuffle(pool.filter((x) => x.kind === "C" && x.vocab === e.vocab && x.grp === e.grp).map((x) => x.term)), answer: e.term };
    const same = pool.filter((x) => x.vocab === e.vocab && x.kind === e.kind && x.grp === (e.kind === "C" ? x.grp : e.grp));
    const form = e.kind === "T" && Math.random() < 0.35 ? "listen" : Math.random() < 0.5 ? "word" : "meaning";
    return form === "meaning" ? { ...base, form, prompt: e.term, options: opt(e.meaning, same.map((x) => x.meaning)), answer: e.meaning } : { ...base, form, prompt: form === "listen" ? "" : e.meaning, options: opt(e.term, same.map((x) => x.term)), answer: e.term };
  }
}
export async function reviewCard(u: User, id: number, ok: boolean) {
  return tx(async (c) => {
    if (!(await one("select 1 from g_entries where id=$1", [id], c))) throw new ApiError(404, "Không tìm thấy mục từ này.");
    const old = await one("select box from g_cards where user_id=$1 and entry_id=$2 for update", [u.id, id], c), box = ok ? Math.min(5, (old?.box ?? 0) + 1) : 1;
    await q("insert into g_cards(user_id,entry_id,box,due_at,reviews) values($1,$2,$3,now()+make_interval(days=>$4),1) on conflict(user_id,entry_id) do update set box=$3,due_at=excluded.due_at,reviews=g_cards.reviews+1,last_at=now()", [u.id, id, box, 2 ** (box - 1)], c);
    await fromCard(c, u.id, id, box, 2 ** (box - 1));
    const n = (await one(`select count(*) n from g_cards where user_id=$1 and (last_at at time zone 'Asia/Ho_Chi_Minh')::date=${VN_DAY}`, [u.id], c)).n, day = (await one(`select ${VN_DAY}::text d`, [], c)).d;
    const xp = n >= 10 ? await award(c, u.id, `g:cards:${day}`, 10) : 0;
    await addDay(c, u.id, xp, 0, true);
    return { box, days: 2 ** (box - 1), xp };
  });
}

// ---------- Sổ lỗi sai, báo lỗi ----------
export async function mistakes(uid: string, f: { topic: string; type: string; days: number; done: boolean }) {
  const rows = await q<{ id: number; type: string; kps: string[]; data: QData; answers: Answers; explanation: string; given: string; times: number; last_at: Date; passage: string | null }>(
    `select q.id,q.type,q.kps,q.data,q.answers,q.explanation,m.given,m.times,m.last_at,e.data->>'passage' passage from g_mistakes m join g_questions q on q.id=m.question_id join g_exercises e on e.id=q.exercise_id
     where m.user_id=$1 and (m.resolved_at is not null)=$5 and ($2='' or exists(select 1 from unnest(q.kps) k where k like $2||'%')) and ($3='' or q.type=$3) and m.last_at>now()-make_interval(days=>$4) order by m.last_at desc limit 100`, [uid, f.topic, f.type, f.days, f.done]);
  return rows.map((x) => ({ id: x.id, type: x.type, kps: x.kps, given: x.given, times: x.times, last: x.last_at, explanation: x.explanation, solution: solution(x.type, x.data, x.answers), question: questionText(x as unknown as Full, { passage: x.passage ?? undefined }) }));
}
export async function report(u: User, question: number, reason: string, note: string) {
  return tx(async (c) => {
    if (!(await one("select 1 from g_questions where id=$1 for update", [question], c))) throw new ApiError(404, "Không tìm thấy câu hỏi này.");
    await q("insert into g_reports(question_id,user_id,reason,note) values($1,$2,$3,$4) on conflict do nothing", [question, u.id, reason, note], c);
    await q("update g_questions set auto_hidden=true where id=$1 and (select count(*) from g_reports where question_id=$1 and status='open')>=3", [question], c);
    return { sent: true };
  });
}
