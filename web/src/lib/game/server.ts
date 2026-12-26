import "server-only";
import type { PoolClient } from "pg";
import { ApiError } from "../api";
import type { User } from "../auth";
import { one, q, tx } from "../db";
import { addDay, award } from "../learn";
import { addGameWords } from "../vocab/server";
import { act, build, GAME_SECONDS, GameError, init, maskOf, mistakes, orderKey, review, solved, stop, totalOf, view, wrongWords, xpOf, type Book, type GameNo, type Gram, type Input, type OrderItem, type Plan, type Reason, type ReviewItem, type SetData, type State, type View, type Word } from "./engine";

export type SetInfo = { id: string; book: Book; no: number; units: string; topic_en: string; topic_vi: string; grammar_vi: string; status: string; words: string[] };
export type Best = { set_id: string; game: number; score: number; seconds: number };
export type Final = { score: number; seconds: number; reason: Reason; record: boolean; best: number; xp: number; saved: number; correct: number; total: number; review: ReviewItem[] };
export type Payload = { id: string; game: number; set: string; deadline: string; now: string; view: View; final: Final | null };
type Row = { id: string; user_id: string; game: GameNo; set_id: string; plan: Plan; state: State & { final?: Final }; status: string; reason: Reason | null; started_at: Date; deadline: Date; expired: boolean; now: Date };
const COLS = "id,user_id,game,set_id,plan,state,status,reason,started_at,deadline,deadline<=now() expired,now() now";

export const setInfo = (id: string) => one<SetInfo>("select id,book,no,units,topic_en,topic_vi,grammar_vi,status,array(select w->>'en' from jsonb_array_elements(words) w) words from gm_sets where id=$1", [id]);
export async function lobby(uid: string | null) {
  const [sets, best, active] = await Promise.all([
    q<SetInfo>("select id,book,no,units,topic_en,topic_vi,grammar_vi,status,array(select w->>'en' from jsonb_array_elements(words) w) words from gm_sets where status='published' order by book,no"),
    uid ? q<Best>("select set_id,game,score,seconds from gm_best where user_id=$1", [uid]) : Promise.resolve([]),
    uid ? q<{ set_id: string; game: number }>("select set_id,game from gm_sessions where user_id=$1 and status='active' and deadline>now()", [uid]) : Promise.resolve([]),
  ]);
  return { sets, best, active };
}
/** Bộ mẫu cho khách chơi thử ngay trên trình duyệt (không lưu, BR-13). */
export async function sampleSet(id: string): Promise<SetData | null> {
  const s = await one<SetData>("select id,book,words,grammar,g5,g8 from gm_sets where id=$1 and status='published'", [id]);
  return s ?? null;
}
const payload = (r: Row, st: State & { final?: Final }): Payload => ({ id: r.id, game: r.game, set: r.set_id, deadline: r.deadline.toISOString(), now: r.now.toISOString(), view: view(r.plan, st), final: st.final ?? null });

/** Ghi kết thúc lượt: điểm, thời gian, kỷ lục, XP, từ sai vào kho, câu sai vào sổ. */
async function close(c: PoolClient, r: Row, reason: Reason, base: State = r.state): Promise<State & { final: Final }> {
  const st = stop(r.plan, base, reason), why = st.end!, score = st.score;
  const { seconds } = (await one("update gm_sessions set status='done',reason=$2,score=$3,correct=$4,ended_at=now(),seconds=least($5,ceil(extract(epoch from now()-started_at)))::int where id=$1 returning seconds", [r.id, why, score, st.correct, GAME_SECONDS], c))!;
  let record = false, best = score, xp = 0;
  if (why !== "quit") {
    const prev = await one<{ score: number; seconds: number }>("select score,seconds from gm_best where user_id=$1 and set_id=$2 and game=$3 for update", [r.user_id, r.set_id, r.game], c);
    record = !prev || score > prev.score || (score === prev.score && seconds < prev.seconds);
    best = prev && !record ? prev.score : score;
    await q(`insert into gm_best(user_id,set_id,game,score,seconds,last_score) values($1,$2,$3,$4,$5,$4) on conflict(user_id,set_id,game) do update set
      score=case when $6 then $4 else gm_best.score end,seconds=case when $6 then $5 else gm_best.seconds end,last_score=$4,plays=gm_best.plays+1,updated_at=now()`, [r.user_id, r.set_id, r.game, score, seconds, record], c);
    const key = `game:${r.set_id}:${r.game}`, first = !(await one("select 1 from xp_ledger where user_id=$1 and item_key=$2", [r.user_id, key], c));
    xp = await award(c, r.user_id, first ? key : `game:lan:${r.id}`, xpOf(st.correct, first));
    if (first) await q("insert into feed_events(user_id,feature,item_key) values($1,'game',$2) on conflict do nothing", [r.user_id, key], c);
  }
  const words = wrongWords(r.plan, st);
  await q("savepoint gw", [], c);
  let saved = 0;
  try { saved = await addGameWords(c, r.user_id, words); await q("release savepoint gw", [], c); } catch (e) { console.error("game words", e); await q("rollback to savepoint gw", [], c); }
  const mis = mistakes(r.plan, st), okIds = solved(r.plan, st);
  if (mis.length) await q(`insert into gm_mistakes(user_id,item_id,set_id,kind,given) select $1,id,$2,kind,given from jsonb_to_recordset($3::jsonb) x(id text,kind text,given text)
    on conflict(user_id,item_id) do update set kind=excluded.kind,given=excluded.given,times=gm_mistakes.times+1,last_at=now(),resolved_at=null`, [r.user_id, r.set_id, JSON.stringify(mis)], c);
  if (okIds.length) await q("update gm_mistakes set resolved_at=now() where user_id=$1 and item_id=any($2) and resolved_at is null", [r.user_id, okIds], c);
  await addDay(c, r.user_id, xp, seconds, true);
  const total = totalOf(r.plan);
  const final: Final = { score, seconds, reason: why, record, best, xp, saved, correct: st.correct, total, review: review(r.plan, st) };
  const out = { ...st, final };
  await q("update gm_sessions set state=$2,xp=$3 where id=$1", [r.id, JSON.stringify(out), xp], c);
  return out;
}

async function lockRow(c: PoolClient, u: User, id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new ApiError(404, "Không tìm thấy lượt chơi.");
  const r = await one<Row>(`select ${COLS} from gm_sessions where id=$1 and user_id=$2 for update`, [id, u.id], c);
  if (!r) throw new ApiError(404, "Không tìm thấy lượt chơi.");
  return r;
}
/** Bắt đầu lượt mới, hoặc trả lại lượt đang chơi dở của đúng chặng và game này (BR-04). */
export async function start(u: User, setId: string, g: GameNo, fresh: boolean): Promise<Payload> {
  return tx(async (c) => {
    await one("select 1 from users where id=$1 for update", [u.id], c);
    const set = await one<SetData>("select id,book,words,grammar,g5,g8 from gm_sets where id=$1 and status='published'", [setId], c);
    if (!set) throw new ApiError(404, "Chặng này chưa mở.");
    if ((g === 5 && (set.g5?.length ?? 0) < 10) || (g === 8 && (set.g8?.length ?? 0) < 10)) throw new ApiError(503, "Chặng này chưa đủ câu cho game này."); // UC-09, UC-11 tiền điều kiện
    const cur = await one<Row>(`select ${COLS} from gm_sessions where user_id=$1 and game=$2 and status='active' for update`, [u.id, g], c);
    if (cur) {
      if (!fresh && !cur.expired && cur.set_id === setId) return payload(cur, cur.state);
      await close(c, cur, cur.expired ? "time_up" : "quit");
    }
    let mapId: string | null = null, maps: string[][] = [];
    if (g === 3) {
      const m = await one<{ id: string; rows: string[] }>("select id,rows from gm_maps where status='published' order by random() limit 1", [], c);
      if (!m) throw new ApiError(503, "Chưa có bản đồ nào được xuất bản.");
      mapId = m.id; maps = [m.rows];
    }
    const plan = build(g, set, maps), st = init(plan);
    const r = await one<Row>(`insert into gm_sessions(user_id,game,set_id,map_id,plan,state,deadline) values($1,$2,$3,$4,$5,$6,now()+make_interval(secs=>$7::int)) returning ${COLS}`, [u.id, g, setId, mapId, JSON.stringify(plan), JSON.stringify(st), GAME_SECONDS], c);
    return payload(r!, st);
  });
}
export async function current(u: User, setId: string, g: number): Promise<Payload | null> {
  const r = await one<{ id: string }>("select id from gm_sessions where user_id=$1 and game=$2 and set_id=$3 and status='active'", [u.id, g, setId]);
  if (!r) return null;
  const p = await state(u, r.id);
  return p; // vừa hết giờ thì hiện luôn màn kết quả
}
export async function state(u: User, id: string): Promise<Payload> {
  return tx(async (c) => {
    const r = await lockRow(c, u, id);
    if (r.status === "active" && r.expired) return payload(r, await close(c, r, "time_up"));
    return payload(r, r.state);
  });
}
/** Một thao tác trong lượt: chấm ở máy chủ, mỗi câu chỉ tính một lần nhờ khoá dòng (BR-09). */
export async function play(u: User, id: string, input: Input) {
  return tx(async (c) => {
    const r = await lockRow(c, u, id);
    if (r.status !== "active") return { res: {}, ...payload(r, r.state) };
    if (r.expired) return { res: {}, ...payload(r, await close(c, r, "time_up")) };
    let out: ReturnType<typeof act>;
    try { out = act(r.plan, r.state, input); } catch (e) { if (e instanceof GameError) throw new ApiError(400, e.message); throw e; }
    if (out.s.end) return { res: out.res, ...payload(r, await close(c, r, out.s.end, out.s)) };
    await q("update gm_sessions set state=$2,score=$3,correct=$4 where id=$1", [r.id, JSON.stringify(out.s), out.s.score, out.s.correct], c);
    return { res: out.res, ...payload(r, out.s) };
  });
}
export async function quit(u: User, id: string) {
  return tx(async (c) => {
    const r = await lockRow(c, u, id);
    if (r.status !== "active") return payload(r, r.state);
    return payload(r, await close(c, r, r.expired ? "time_up" : "quit"));
  });
}

export type BoardRow = { rank: number; name: string; score: number; seconds: number; me: boolean };
/** BR-12, BR-13, ND-05: bảng tuần theo chặng và game, mỗi người lấy lượt tốt nhất, không tính lượt bỏ dở. */
export const board = (setId: string, g: number, uid: string) => q<BoardRow>(`with b as (
    select distinct on (s.user_id) s.user_id,s.score,s.seconds from gm_sessions s
    where s.set_id=$1 and s.game=$2 and s.status='done' and s.reason<>'quit' and s.ended_at>=(date_trunc('week',now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh')
    order by s.user_id,s.score desc,s.seconds asc)
  select (rank() over (order by b.score desc,b.seconds asc))::int rank,case when u.feed_public or u.id=$3 then u.name else 'Học viên ẩn danh' end name,b.score,b.seconds,u.id=$3 me
  from b join users u on u.id=b.user_id where u.locked_at is null order by rank,name limit 50`, [setId, g, uid]);

export type Mistake = { item_id: string; set_id: string; topic: string; kind: string; prompt: string; given: string; answer: string; explain: string; times: number; last_at: Date };
/** Sổ lỗi sai của game (BR-16). */
export async function mistakeList(uid: string): Promise<Mistake[]> {
  const rows = await q<{ item_id: string; set_id: string; topic: string; kind: string; given: string; times: number; last_at: Date; words: Word[]; grammar: Gram[]; g5: OrderItem[] }>(
    "select m.item_id,m.set_id,s.topic_en topic,m.kind,m.given,m.times,m.last_at,s.words,s.grammar,s.g5 from gm_mistakes m join gm_sets s on s.id=m.set_id where m.user_id=$1 and m.resolved_at is null order by m.last_at desc limit 200", [uid]);
  return rows.map(({ words, grammar, g5, ...m }) => {
    if (m.kind === "order") { const o = g5.find((x) => orderKey(x.id) === m.item_id); return { ...m, prompt: o ? `Xếp câu: ${o.pieces.join(" / ")}` : m.item_id, answer: o?.sentence ?? "", explain: "" }; }
    const g = grammar.find((x) => x.id === m.item_id), w = words.find((x) => x.id === m.item_id);
    if (g) return { ...m, prompt: g.stem, answer: g.answer, explain: g.explain_vi };
    if (!w) return { ...m, prompt: m.item_id, answer: "", explain: "" };
    const prompt = m.kind === "q19" ? `Điền chữ cái còn thiếu: ${w.q19}` : m.kind === "q07" ? `Gõ từ: ${maskOf(w.en)}` : w.sentence;
    return { ...m, prompt, answer: m.kind === "q19" ? w.q19_answer.join(", ") : m.kind === "q07" ? w.en : w.answer, explain: `${w.en}: ${w.vi}` };
  });
}
export const dropMistake = (uid: string, item: string) => q("update gm_mistakes set resolved_at=now() where user_id=$1 and item_id=$2", [uid, item]);

// ---------- Quản trị (UC-08 bản rút gọn: ẩn hoặc hiện chặng và bản đồ) ----------
export const adminSets = () => q<SetInfo & { plays: number; players: number; n5: number; n8: number }>(`select s.id,s.book,s.no,s.units,s.topic_en,s.topic_vi,s.grammar_vi,s.status,array[]::text[] words,jsonb_array_length(s.g5) n5,jsonb_array_length(s.g8) n8,
  (select count(*) from gm_sessions x where x.set_id=s.id)::int plays,(select count(distinct user_id) from gm_sessions x where x.set_id=s.id)::int players from gm_sets s order by s.book,s.no`);
export const adminMaps = () => q<{ id: string; rows: string[]; status: string }>("select id,rows,status from gm_maps order by id");
export async function toggle(kind: "set" | "map", id: string) {
  const t = kind === "set" ? "gm_sets" : "gm_maps";
  const r = await one(`update ${t} set status=case when status='published' then 'archived' else 'published' end where id=$1 returning status`, [id]);
  if (!r) throw new ApiError(404, "Không tìm thấy.");
  if (kind === "map" && !(await one("select 1 from gm_maps where status='published'"))) { await q("update gm_maps set status='published' where id=$1", [id]); throw new ApiError(400, "Cần giữ ít nhất một bản đồ đang dùng."); }
  return r.status as string;
}
