import "server-only";
import type { PoolClient } from "pg";
import { ApiError } from "./api";
import type { User } from "./auth";
import { one, q, tx, VN_DAY } from "./db";
import { checkWords, scoreSpeech, SPEAK_PASS, tokens, type Mode } from "./text";

/** Điều kiện xem được video: video chung chưa ẩn, hoặc video của chính mình còn hạn (admin xem được hết). */
export const CAN_SEE = (u: string, admin = "false") =>
  `((v.kind='library' and not v.hidden) or (v.kind='user' and v.owner_id=${u} and v.expires_at>now()) or ${admin}::boolean)`;

export async function addDay(c: PoolClient, uid: string, xp: number, seconds: number, active: boolean) {
  await q(`insert into study_days(user_id,day,seconds,xp,active) values($1,${VN_DAY},$2,$3,$4)
    on conflict(user_id,day) do update set seconds=least(86400,study_days.seconds+$2),xp=study_days.xp+$3,active=study_days.active or $4`, [uid, seconds, xp, active], c);
}
/** Mỗi mục chỉ được thưởng XP một lần (BR-19). */
export async function award(c: PoolClient, uid: string, key: string, xp: number) {
  if (xp <= 0) return 0;
  const r = await one("insert into xp_ledger(user_id,item_key,xp) values($1,$2,$3) on conflict do nothing returning xp", [uid, key, xp], c);
  return r ? xp : 0;
}
async function saveProgress(c: PoolClient, uid: string, videoId: number, mode: Mode, done: number, total: number, lastIdx: number) {
  const pct = total ? Math.min(100, Math.floor((done / total) * 100)) : 0;
  const before = await one("select completed_at from video_progress where user_id=$1 and video_id=$2 and mode=$3 for update", [uid, videoId, mode], c);
  await q(`insert into video_progress(user_id,video_id,mode,done,percent,last_idx,completed_at) values($1,$2,$3,$4,$5,$6,case when $5=100 then now() end)
    on conflict(user_id,video_id,mode) do update set done=greatest(video_progress.done,$4),percent=greatest(video_progress.percent,$5),last_idx=$6,
    completed_at=coalesce(video_progress.completed_at,excluded.completed_at),updated_at=now()`, [uid, videoId, mode, done, pct, lastIdx], c);
  const completed = pct === 100 && !before?.completed_at;
  let xp = 0;
  if (completed) {
    xp = await award(c, uid, `complete:${mode}:${videoId}`, mode === "chill" ? 10 : 20);
    await q("insert into feed_events(user_id,feature,item_key) values($1,$2,$3) on conflict do nothing", [uid, mode, `${mode}:${videoId}`], c);
  }
  return { percent: pct, completed, xp };
}

export async function recordSegment(u: User, a: { segmentId: number; mode: "dictation" | "shadowing"; input: string[]; hints: number; wrong: number; self: boolean }) {
  return tx(async (c) => {
    const s = await one(`select s.id,s.idx,s.en,s.video_id,(select count(*) from segments x where x.video_id=s.video_id) total
      from segments s join videos v on v.id=s.video_id where s.id=$1 and ${CAN_SEE("$2", "$3")}`, [a.segmentId, u.id, u.role === "admin"], c);
    if (!s) throw new ApiError(404, "Không tìm thấy câu này.");
    const n = tokens(s.en).length;
    let score: number, passed: boolean;
    if (a.mode === "dictation") {
      const hit = checkWords(s.en, a.input).filter(Boolean).length;
      score = n ? Math.round((hit / n) * 100) : 0;
      passed = hit === n;
    } else if (a.self) { score = SPEAK_PASS; passed = true; }
    else { score = scoreSpeech(s.en, a.input.join(" ")).score; passed = score >= SPEAK_PASS; }
    await q("insert into segment_attempts(user_id,segment_id,mode,input,score,passed,wrong,hints) values($1,$2,$3,$4,$5,$6,$7,$8)", [u.id, s.id, a.mode, a.input.join(" ").slice(0, 600), score, passed, a.wrong, a.hints], c);
    if (!passed) { await addDay(c, u.id, 0, 0, true); return { score, passed, xp: 0, done: null, percent: null, completed: false }; }
    await q("insert into segment_done(user_id,segment_id,mode,score) values($1,$2,$3,$4) on conflict(user_id,segment_id,mode) do update set score=greatest(segment_done.score,$4)", [u.id, s.id, a.mode, score], c);
    const done = (await one("select count(*) n from segment_done d join segments s on s.id=d.segment_id where d.user_id=$1 and d.mode=$2 and s.video_id=$3", [u.id, a.mode, s.video_id], c)).n;
    const base = a.mode === "dictation" ? (a.hints >= n ? 1 : a.hints > 0 || a.wrong > 2 ? 2 : 3) : a.self ? 1 : score >= 90 ? 3 : 2;
    const got = await award(c, u.id, `${a.mode}:${s.id}`, base);
    const p = await saveProgress(c, u.id, s.video_id, a.mode, done, s.total, s.idx);
    await addDay(c, u.id, got + p.xp, 0, true);
    return { score, passed, xp: got + p.xp, done, percent: p.percent, completed: p.completed };
  });
}
export async function recordChill(u: User, videoId: number, ids: number[], lastIdx: number) {
  return tx(async (c) => {
    const v = await one(`select v.id,(select count(*) from segments x where x.video_id=v.id) total from videos v where v.id=$1 and ${CAN_SEE("$2", "$3")}`, [videoId, u.id, u.role === "admin"], c);
    if (!v) throw new ApiError(404, "Không tìm thấy video.");
    await q("insert into segment_done(user_id,segment_id,mode) select $1,id,'chill' from segments where video_id=$2 and id=any($3) on conflict do nothing", [u.id, videoId, ids], c);
    const done = (await one("select count(*) n from segment_done d join segments s on s.id=d.segment_id where d.user_id=$1 and d.mode='chill' and s.video_id=$2", [u.id, videoId], c)).n;
    const p = await saveProgress(c, u.id, videoId, "chill", done, v.total, lastIdx);
    await addDay(c, u.id, p.xp, 0, true);
    return { done, percent: p.percent, completed: p.completed, xp: p.xp };
  });
}
export async function submitQuiz(u: User, videoId: number, answers: number[]) {
  return tx(async (c) => {
    const qs = await q(`select z.id,z.idx,z.correct,z.explanation,s.idx seg from quiz_questions z join videos v on v.id=z.video_id left join segments s on s.id=z.segment_id
      where z.video_id=$1 and ${CAN_SEE("$2", "$3")} order by z.idx`, [videoId, u.id, u.role === "admin"], c);
    if (!qs.length) throw new ApiError(404, "Video này chưa có câu hỏi.");
    if (answers.length !== qs.length) throw new ApiError(400, "Hãy chọn đáp án cho tất cả câu hỏi trước khi nộp.");
    const correct = qs.filter((x, i) => x.correct === answers[i]).length;
    let xp = 0;
    for (const [i, x] of qs.entries()) if (x.correct === answers[i]) xp += await award(c, u.id, `quiz:${videoId}:${x.idx}`, 5);
    await q("insert into quiz_attempts(user_id,video_id,answers,correct,total) values($1,$2,$3,$4,$5)", [u.id, videoId, JSON.stringify(answers), correct, qs.length], c);
    // % của Quiz là kết quả tốt nhất; nộp bài lần đầu là hoàn thành
    const first = await one(`insert into video_progress(user_id,video_id,mode,done,percent,completed_at) values($1,$2,'quiz',$3,$4,now())
      on conflict(user_id,video_id,mode) do update set done=greatest(video_progress.done,$3),percent=greatest(video_progress.percent,$4),updated_at=now() returning (xmax=0) ins`, [u.id, videoId, correct, Math.round((correct / qs.length) * 100)], c);
    if (first.ins) await q("insert into feed_events(user_id,feature,item_key) values($1,'quiz',$2) on conflict do nothing", [u.id, `quiz:${videoId}`], c);
    await addDay(c, u.id, xp, 0, true);
    return { correct, total: qs.length, percent: Math.round((correct / qs.length) * 100), xp, results: qs.map((x, i) => ({ correct: x.correct, chosen: answers[i], explanation: x.explanation, seg: x.seg })) };
  });
}
export async function addStudyTime(u: User, seconds: number) {
  await tx((c) => addDay(c, u.id, 0, seconds, false));
}

export async function stats(uid: string) {
  const days = await q<{ day: string; seconds: number; xp: number; active: boolean; ago: number }>(
    `select day,seconds,xp,active,${VN_DAY}-day ago from study_days where user_id=$1 order by day desc limit 400`, [uid]);
  const active = new Set(days.filter((d) => d.active).map((d) => d.ago));
  let streak = 0;
  for (let i = active.has(0) ? 0 : 1; active.has(i); i++) streak++;
  const t = await one(`select (select coalesce(sum(xp),0)::int from xp_ledger where user_id=$1) xp,
    (select count(*) from segment_done where user_id=$1 and mode='dictation') dictation,(select count(*) from segment_done where user_id=$1 and mode='shadowing') shadowing,
    (select count(*) from quiz_attempts where user_id=$1) quizzes,(select count(*) from saved_words where user_id=$1 and deleted_at is null) words,
    (select count(*) from saved_words where user_id=$1 and deleted_at is null and box>0 and due_at<=now()) due,(select coalesce(sum(seconds),0)::int from study_days where user_id=$1) seconds`, [uid]);
  return { ...t, streak, today: days.find((d) => d.ago === 0) ?? { seconds: 0, xp: 0, active: false }, week: Array.from({ length: 7 }, (_, i) => ({ ago: 6 - i, active: active.has(6 - i) })) } as {
    xp: number; dictation: number; shadowing: number; quizzes: number; words: number; due: number; seconds: number; streak: number;
    today: { seconds: number; xp: number; active: boolean }; week: { ago: number; active: boolean }[];
  };
}
