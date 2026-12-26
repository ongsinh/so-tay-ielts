import "server-only";
import type { PoolClient } from "pg";
import { ApiError } from "../api";
import type { User } from "../auth";
import { one, q, tx, VN_DAY } from "../db";
import { bases } from "../dictionary";
import { addDay, award, CAN_SEE } from "../learn";
import { accepts, gapOf, parseRows, pickForm, schedule, toCsv, type Form } from "./core";

export const MAX_WORDS = 5000, MAX_LISTS = 100;
export type Info = { word: string; pos: string; ipa_uk: string; ipa_us: string; meaning: string; example: string; example_vi: string; collocations: string[]; synonyms: string[]; family: string[]; cefr: string | null };
const INFO = "v.word,v.pos,v.ipa_uk,v.ipa_us,v.meaning,v.example,v.example_vi,v.collocations,v.synonyms,v.family,v.cefr";
const LIVE = "w.deleted_at is null", TODAY = `(created_at at time zone 'Asia/Ho_Chi_Minh')::date=${VN_DAY}`;

// ---------- Cài đặt ----------
export type Prefs = { new_per_day: number; review_per_day: number; batch: number; ai: boolean };
export async function prefs(uid: string): Promise<Prefs> {
  return (await one<Prefs>("select new_per_day,review_per_day,batch,(ai_ok_at is not null and ai_off_at is null) ai from v_prefs where user_id=$1", [uid])) ?? { new_per_day: 10, review_per_day: 60, batch: 8, ai: false };
}
export async function savePrefs(u: User, p: { new_per_day: number; review_per_day: number; batch: number; voice: "uk" | "us" }) {
  await q("insert into v_prefs(user_id,new_per_day,review_per_day,batch) values($1,$2,$3,$4) on conflict(user_id) do update set new_per_day=$2,review_per_day=$3,batch=$4", [u.id, p.new_per_day, p.review_per_day, p.batch]);
  await q("update users set voice=$2 where id=$1", [u.id, p.voice]);
}
/** BR-06: đồng ý gắn với tài khoản, rút lại được. */
export async function setConsent(u: User, ok: boolean) {
  if (ok) await q("insert into v_prefs(user_id,ai_ok_at) values($1,now()) on conflict(user_id) do update set ai_ok_at=now(),ai_off_at=null", [u.id]);
  else await q("update v_prefs set ai_off_at=now() where user_id=$1", [u.id]);
  return { ai: ok };
}

// ---------- Tổng quan ----------
export type Overview = { total: number; levels: number[]; due: number; fresh: number; todo: number; reviewed: number; learned: number; next: { ago: number; n: number }[]; prefs: Prefs };
export async function overview(uid: string): Promise<Overview> {
  const [c, t, p, next] = await Promise.all([
    q<{ box: number; n: number; due: number }>("select box,count(*) n,count(*) filter (where box>0 and due_at<=now()) due from saved_words where user_id=$1 and deleted_at is null group by box", [uid]),
    one(`select count(distinct word_id) filter (where kind='review') reviewed,count(distinct word_id) filter (where kind='new') fresh,count(distinct word_id) filter (where kind in ('new','learn')) learned from v_reviews where user_id=$1 and ${TODAY}`, [uid]),
    prefs(uid),
    q<{ ago: number; n: number }>(`select (due_at at time zone 'Asia/Ho_Chi_Minh')::date-${VN_DAY} ago,count(*) n from saved_words where user_id=$1 and deleted_at is null and box>0 and due_at>now() and (due_at at time zone 'Asia/Ho_Chi_Minh')::date-${VN_DAY}<=7 group by 1 order by 1`, [uid]),
  ]);
  const levels = Array.from({ length: 6 }, (_, b) => c.find((x) => x.box === b)?.n ?? 0), all = c.reduce((s, x) => s + x.due, 0);
  const due = Math.min(all, Math.max(0, p.review_per_day - t.reviewed)), fresh = Math.min(levels[0], Math.max(0, p.new_per_day - t.fresh));
  return { total: levels.reduce((a, b) => a + b, 0), levels, due, fresh, todo: due + fresh, reviewed: t.reviewed, learned: t.learned, next, prefs: p };
}

// ---------- Kho từ hệ thống và bộ từ (UC-01) ----------
export type SetCard = { id: number; slug: string; name: string; name_en: string; grp: string; cefr: string | null; words: number; learned: number; peek: string[]; last: Date | null };
export const GROUPS: [string, string, string, string][] = [
  ["ielts", "Chủ đề thi IELTS", "mint", "Từ hay gặp ở Speaking và Writing Task 2, có cụm từ và từ đồng nghĩa."], ["academic", "Từ học thuật", "sky", "Từ dùng nhiều trong Reading và Writing, không gắn với chủ đề riêng."],
  ["b2", "Theo bài học B2", "pink", "Từ của các bài từ vựng B2 trong module Ngữ pháp."], ["b1", "Theo bài học B1", "peach", "Từ của các bài từ vựng B1 trong module Ngữ pháp."], ["other", "Bộ từ khác", "yellow", "Bộ từ do quản trị viên biên soạn thêm."]];
export const setTheme = (g: string) => GROUPS.find((x) => x[0] === g)?.[2] ?? "lavender";
export const setCards = (uid: string | null) => q<SetCard>(`select s.id,s.slug,s.name,s.name_en,s.grp,s.cefr,x.words,x.learned,x.peek,x.last from v_sets s
  join lateral (select count(*)::int words,count(w.id)::int learned,(array_agg(v.word order by sw.pos,v.id))[1:4] peek,max(w.learned_at) last from v_set_words sw join v_words v on v.id=sw.word_id
    left join saved_words w on w.user_id=$1 and w.word=v.word and w.box>0 and ${LIVE} where sw.set_id=s.id) x on x.words>0
  where s.published order by s.pos,s.id`, [uid]);
export type SetWord = Info & { id: number; saved: number | null; box: number | null };
export async function setDetail(slug: string, u: User | null) {
  const s = await one<{ id: number; slug: string; name: string; name_en: string; grp: string; cefr: string | null; note: string; published: boolean; lesson: string | null }>(
    "select s.id,s.slug,s.name,s.name_en,s.grp,s.cefr,s.note,s.published,l.id lesson from v_sets s left join g_lessons l on l.vocab=s.vocab where s.slug=$1", [slug]);
  if (!s || (!s.published && u?.role !== "admin")) return null;
  const words = await q<SetWord>(`select v.id,${INFO},w.id saved,w.box from v_set_words sw join v_words v on v.id=sw.word_id left join saved_words w on w.user_id=$2 and w.word=v.word and ${LIVE} where sw.set_id=$1 order by sw.pos,v.id`, [s.id, u?.id ?? null]);
  return { ...s, words };
}
const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
type M = { meaning: string; pos: string };
/** Ba nghĩa gây nhiễu, ưu tiên cùng loại từ. */
function optionsFor(w: M, pool: M[]) {
  const other = shuffle(pool.filter((x) => x.meaning && x.meaning !== w.meaning)), same = other.filter((x) => x.pos === w.pos);
  return shuffle([w.meaning, ...[...new Set([...same, ...other].map((x) => x.meaning))].slice(0, 3)]);
}
const pool = () => q<M>("select meaning,pos from v_words order by random() limit 150");

// ---------- Học bộ từ (UC-02) ----------
export type LearnWord = SetWord & { options: string[] };
export async function learnBatch(u: User, slug: string) {
  const s = await setDetail(slug, u);
  if (!s) return null;
  const todo = s.words.filter((w) => !w.box), p = await prefs(u.id), others = [...s.words, ...await pool()];
  return { set: { id: s.id, slug: s.slug, name: s.name, grp: s.grp, total: s.words.length, learned: s.words.length - todo.length }, words: todo.slice(0, p.batch).map((w): LearnWord => ({ ...w, options: optionsFor(w, others) })) };
}
/** Gõ đúng từ (máy chủ chấm lại) hoặc "đã biết": từ vào kho và được hẹn ôn. Xong cả bộ thì thưởng một lần. */
export async function learn(u: User, b: { set: number; word: number; answer?: string; known: boolean; seconds: number }) {
  return tx(async (c) => {
    const v = await one<Info & { id: number }>(`select v.id,${INFO} from v_set_words sw join v_words v on v.id=sw.word_id join v_sets s on s.id=sw.set_id where sw.set_id=$1 and v.id=$2 and (s.published or $3)`, [b.set, b.word, u.role === "admin"], c);
    if (!v) throw new ApiError(404, "Không tìm thấy từ này trong bộ.");
    if (!b.known && !accepts(v.word, b.answer ?? "")) throw new ApiError(400, "Từ gõ chưa đúng.");
    const r = await put(c, u.id, [{ word: v.word, ipa: v.ipa_us, pos: v.pos, meaning: v.meaning, example: v.example }], "set"), id = r.ids[0];
    const fresh = await one("update saved_words set box=$2,interval_days=$3::int,rights=rights+$4,learned_at=now(),last_at=now(),due_at=now()+make_interval(days=>$3::int) where id=$1 and box=0 returning id", [id, b.known ? 4 : 1, b.known ? 8 : 1, b.known ? 0 : 1], c);
    let xp = 0, completed = false;
    if (fresh) {
      await q("insert into v_reviews(user_id,word_id,kind,form,ok,seconds) values($1,$2,'learn',$3,true,$4)", [u.id, id, b.known ? "known" : "type", b.seconds], c);
      if (!b.known) xp += await award(c, u.id, `v:box:${v.word}:1`, 2);
      const left = (await one(`select count(*) n from v_set_words sw join v_words v on v.id=sw.word_id where sw.set_id=$1 and not exists(select 1 from saved_words w where w.user_id=$2 and w.word=v.word and w.box>0 and ${LIVE})`, [b.set, u.id], c)).n;
      if (!left) { const x = await award(c, u.id, `v:set:${b.set}`, 20); completed = x > 0; xp += x; if (x) await q("insert into feed_events(user_id,feature,item_key) values($1,'vocab',$2) on conflict do nothing", [u.id, `vocab:${b.set}`], c); }
    }
    await addDay(c, u.id, xp, 0, true);
    return { xp, completed };
  });
}

// ---------- Lưu từ vào kho (UC-04, 05, 06, 07) ----------
export type Item = { word: string; pos?: string; ipa?: string; meaning?: string; example?: string; extra?: Record<string, unknown>; videoId?: number | null; segmentId?: number | null };
const room = async (uid: string, c?: PoolClient) => MAX_WORDS - (await one("select count(*) n from saved_words where user_id=$1 and deleted_at is null", [uid], c)).n;
/** BR-19: từ đã có thì giữ nguyên lịch; từ vừa xoá được khôi phục cùng lịch cũ. Trả id theo thứ tự đầu vào. */
async function put(c: PoolClient, uid: string, items: Item[], source: string): Promise<{ ids: number[]; added: number }> {
  const uniq = [...new Map(items.map((x) => [x.word, x])).values()];
  await one("select 1 from users where id=$1 for update", [uid], c);
  const had = new Set((await q("select word from saved_words where user_id=$1 and word=any($2) and deleted_at is null", [uid, uniq.map((x) => x.word)], c)).map((x) => x.word)), added = uniq.filter((x) => !had.has(x.word)).length;
  if (added && added > (await room(uid, c))) throw new ApiError(400, "Kho từ đã đầy (5.000 từ). Hãy xoá bớt từ cũ.");
  const rows = await q<{ id: number; word: string }>(`insert into saved_words(user_id,word,ipa,pos,meaning,context,extra,video_id,segment_id,source,word_id)
    select $1,x.word,coalesce(nullif(x.ipa,''),v.ipa_us,''),coalesce(nullif(x.pos,''),v.pos,''),coalesce(nullif(x.meaning,''),v.meaning,''),coalesce(nullif(x.example,''),v.example,''),coalesce(x.extra,'{}'::jsonb),x."videoId",x."segmentId",$3,v.id
    from jsonb_to_recordset($2::jsonb) x(word text,ipa text,pos text,meaning text,example text,extra jsonb,"videoId" int,"segmentId" int) left join v_words v on v.word=x.word
    on conflict(user_id,word) do update set deleted_at=null,context=case when saved_words.context='' then excluded.context else saved_words.context end,meaning=case when saved_words.meaning='' then excluded.meaning else saved_words.meaning end returning id,word`, [uid, JSON.stringify(uniq), source], c);
  const m = new Map(rows.map((r) => [r.word, r.id]));
  return { ids: items.map((x) => m.get(x.word)!), added };
}
const clean = (w: string) => w.replace(/’/g, "'").replace(/\s+/g, " ").trim().slice(0, 60).toLowerCase();
export async function saveOne(u: User, raw: string, segmentId?: number | null, meaning = "") {
  const w = clean(raw), b = (await bases([w])).get(w)!;
  const seg = segmentId ? await one(`select s.id,s.video_id,s.en from segments s join videos v on v.id=s.video_id where s.id=$1 and ${CAN_SEE("$2", "$3")}`, [segmentId, u.id, u.role === "admin"]) : null;
  await tx((c) => put(c, u.id, [{ word: b.word, ipa: b.ipa, pos: b.pos, meaning: meaning || b.meaning, example: seg?.en, videoId: seg?.video_id, segmentId: seg?.id }], seg ? "video" : "dictionary"));
  return { saved: true, word: b.word };
}
export async function unsave(u: User, word: string) {
  const w = await one("update saved_words set deleted_at=now() where user_id=$1 and word=$2 and deleted_at is null returning id", [u.id, word]);
  return { saved: false, id: (w?.id ?? null) as number | null };
}
const own = async (u: User, id: number, c?: PoolClient) => { if (!(await one("select 1 from v_lists where id=$1 and user_id=$2", [id, u.id], c))) throw new ApiError(404, "Không tìm thấy danh sách này."); };
const newList = async (c: PoolClient, u: User, name: string, source = "manual") => {
  if ((await one("select count(*) n from v_lists where user_id=$1", [u.id], c)).n >= MAX_LISTS) throw new ApiError(400, "Bạn đã có 100 danh sách. Hãy xoá bớt danh sách cũ.");
  return (await one("insert into v_lists(user_id,name,source) values($1,$2,$3) returning id", [u.id, name, source], c)).id as number;
};
export type Target = { list?: number | null; newList?: string; source: "manual" | "file" | "ai"; request?: number | null };
/** Lưu nhiều từ một lần (tự gõ, nhập tệp, AI) vào kho và vào một danh sách. */
export async function saveMany(u: User, items: Item[], t: Target) {
  const b = await bases(items.map((x) => clean(x.word)));
  return tx(async (c) => {
    if (t.list) await own(u, t.list, c);
    const r = await put(c, u.id, items.map((x) => { const d = b.get(clean(x.word))!; return { word: d.word, pos: x.pos || d.pos, ipa: x.ipa || d.ipa, meaning: x.meaning || d.meaning, example: x.example, extra: x.extra }; }), t.source);
    const list = t.newList ? await newList(c, u, t.newList, t.source) : t.list ?? null, ids = [...new Set(r.ids)];
    if (list) await q("insert into v_list_words(list_id,word_id) select $1,unnest($2::bigint[]) on conflict do nothing", [list, ids], c);
    if (t.request) await q("update v_ai_requests set saved=$3 where id=$1 and user_id=$2", [t.request, u.id, ids.length], c);
    return { list, added: r.added, kept: ids.length - r.added };
  });
}
export type ImportRow = { typed: string; word: string; pos: string; ipa: string; meaning: string; example: string; state: "ok" | "have" | "dup" | "unknown" };
/** UC-05: đọc danh sách, khớp từng dòng với từ điển (dạng gốc) và với kho hiện có. */
export async function previewImport(u: User, text: string) {
  const p = parseRows(text), b = await bases(p.rows.map((r) => clean(r.word))), seen = new Set<string>();
  const have = new Set((await q("select word from saved_words where user_id=$1 and deleted_at is null and word=any($2)", [u.id, [...b.values()].map((x) => x.word)])).map((x) => x.word));
  const rows = p.rows.map((r): ImportRow => {
    const d = b.get(clean(r.word))!, dup = seen.has(d.word); seen.add(d.word);
    return { typed: r.word, word: d.word, pos: d.pos, ipa: d.ipa, meaning: r.meaning || d.meaning, example: r.example, state: dup ? "dup" : have.has(d.word) ? "have" : d.found || r.meaning ? "ok" : "unknown" };
  });
  return { rows, bad: p.bad.slice(0, 20), badCount: p.bad.length, cut: p.cut };
}

// ---------- Kho từ và danh sách của tôi (UC-04, 08) ----------
export type StoreWord = { id: number; word: string; ipa: string; ipa_uk: string; pos: string; meaning: string; context: string; example_vi: string; source: string; box: number; due: boolean; days: number; rights: number; wrongs: number; slug: string | null; title: string | null; lists: number[]; cefr: string | null; collocations: string[]; synonyms: string[]; family: string[] };
const extra = (k: string) => `coalesce(nullif(v.${k},'{}'),array(select jsonb_array_elements_text(coalesce(w.extra->'${k}','[]'::jsonb)))) ${k}`;
export const storeWords = (uid: string) => q<StoreWord>(`select w.id,w.word,w.ipa,coalesce(v.ipa_uk,'') ipa_uk,w.pos,w.meaning,w.context,w.source,w.box,w.box>0 and w.due_at<=now() due,greatest(1,ceil(extract(epoch from w.due_at-now())/86400))::int days,w.rights,w.wrongs,
    d.slug,d.title_en title,array(select list_id::int from v_list_words l where l.word_id=w.id) lists,${extra("collocations")},${extra("synonyms")},${extra("family")},coalesce(v.cefr,w.extra->>'level') cefr,coalesce(case when v.example=w.context then nullif(v.example_vi,'') end,w.extra->>'example_vi','') example_vi
  from saved_words w left join v_words v on v.word=w.word left join videos d on d.id=w.video_id and ((d.kind='library' and not d.hidden) or d.owner_id=$1) where w.user_id=$1 and ${LIVE} order by w.created_at desc,w.id desc`, [uid]);
export type MyList = { id: number; name: string; source: string; n: number; known: number; due: number };
export const myLists = (uid: string) => q<MyList>(`select l.id,l.name,l.source,count(w.id)::int n,count(w.id) filter (where w.box=5)::int known,count(w.id) filter (where w.box>0 and w.due_at<=now())::int due
  from v_lists l left join v_list_words x on x.list_id=l.id left join saved_words w on w.id=x.word_id and ${LIVE} where l.user_id=$1 group by l.id order by l.created_at desc`, [uid]);
export async function listEdit(u: User, b: { op: "create" | "rename" | "delete" | "add" | "out"; id?: number; name?: string; words: number[] }) {
  return tx(async (c) => {
    const id = b.op === "create" ? await newList(c, u, b.name!) : b.id!;
    await own(u, id, c);
    if (b.op === "rename") await q("update v_lists set name=$2 where id=$1", [id, b.name], c);
    if (b.op === "delete") await q("delete from v_lists where id=$1", [id], c); // từ vẫn ở trong kho
    if (b.op === "out") await q("delete from v_list_words where list_id=$1 and word_id=any($2)", [id, b.words], c);
    if ((b.op === "add" || b.op === "create") && b.words.length) await q("insert into v_list_words(list_id,word_id) select $1,id from saved_words where user_id=$2 and id=any($3) and deleted_at is null on conflict do nothing", [id, u.id, b.words], c);
    return { id };
  });
}
/** BR-10: xoá mềm để Hoàn tác được; cron dọn hẳn sau 1 ngày. */
export const removeWords = async (u: User, ids: number[]) => ({ ids: (await q<{ id: number }>("update saved_words set deleted_at=now() where user_id=$1 and id=any($2) and deleted_at is null returning id", [u.id, ids])).map((x) => x.id) });
export const restoreWords = async (u: User, ids: number[]) => ({ n: (await q("update saved_words set deleted_at=null where user_id=$1 and id=any($2) and deleted_at is not null returning id", [u.id, ids])).length });
export const editWord = async (u: User, id: number, meaning: string, context: string) => { if (!(await one("update saved_words set meaning=$3,context=$4 where id=$1 and user_id=$2 and deleted_at is null returning id", [id, u.id, meaning, context]))) throw new ApiError(404, "Không tìm thấy từ này."); };
export async function exportCsv(uid: string, list: number | null) {
  const rows = (await storeWords(uid)).filter((w) => !list || w.lists.includes(list));
  return toCsv([["Từ", "Nghĩa", "Ví dụ", "Loại từ", "Phiên âm", "Cụm từ", "Đồng nghĩa", "Mức thuộc (0-5)", "Lượt đúng", "Lượt sai"], ...rows.map((w) => [w.word, w.meaning, w.context, w.pos, w.ipa_uk || w.ipa, w.collocations.join("; "), w.synonyms.join("; "), String(w.box), String(w.rights), String(w.wrongs)])]);
}

// ---------- Ôn tập (UC-03, UC-09) ----------
export type Card = StoreWord & { form: Form; options: string[] };
export type Scope = "due" | "all" | "weak";
export async function session(u: User, a: { form: Form | "mix"; list: number | null; set: string | null; scope: Scope }): Promise<Card[]> {
  const inSet = a.set ? new Set((await q("select v.word from v_words v join v_set_words x on x.word_id=v.id join v_sets s on s.id=x.set_id where s.slug=$1", [a.set])).map((x) => x.word)) : null;
  const [o, words, others] = await Promise.all([overview(u.id), storeWords(u.id), pool()]), all = words.filter((w) => (!a.list || w.lists.includes(a.list)) && (!inSet || inSet.has(w.word)));
  const pick = a.scope === "all" ? shuffle(all).slice(0, 20) : a.scope === "weak" ? all.filter((w) => w.wrongs > 0 && w.box < 5).sort((x, y) => x.box - y.box || y.wrongs - x.wrongs).slice(0, 20)
    : [...all.filter((w) => w.due).sort((x, y) => x.box - y.box).slice(0, Math.min(30, o.due)), ...all.filter((w) => w.box === 0).slice(0, Math.min(15, o.fresh))];
  const mine = [...others, ...all.slice(0, 80)];
  return pick.map((w) => { const form = pickForm(a.form, { box: w.box, meaning: w.meaning, gap: Boolean(gapOf(w.word, w.context)) }); return { ...w, form, options: form === "choice" ? optionsFor(w, mine) : [] }; });
}
type Row = { id: number; word: string; meaning: string; context: string; box: number; interval_days: number; due: boolean };
export async function grade(u: User, b: { id: number; form: Form; ok?: boolean; answer?: string; seconds: number }) {
  return tx(async (c) => {
    const w = await one<Row>(`select id,word,meaning,context,box,interval_days,due_at<=now() due from saved_words w where id=$1 and user_id=$2 and ${LIVE} for update`, [b.id, u.id], c);
    if (!w) throw new ApiError(404, "Không tìm thấy từ này.");
    // Máy chủ tự chấm từ câu trả lời; chỉ thẻ lật là do người học tự đánh giá.
    const ok = b.form === "flash" ? Boolean(b.ok) : b.form === "choice" ? b.answer === w.meaning : accepts(w.word, b.answer ?? "", b.form === "gap" ? gapOf(w.word, w.context)?.hit : "");
    const n = schedule(w, ok), kind = w.box === 0 ? "new" : w.due ? "review" : "extra";
    await q("insert into v_reviews(user_id,word_id,kind,form,ok,seconds) values($1,$2,$3,$4,$5,$6)", [u.id, w.id, kind, b.form, ok, b.seconds], c);
    await q("update saved_words set rights=rights+$2,wrongs=wrongs+$3,reps=reps+1,last_at=now(),learned_at=coalesce(learned_at,now()) where id=$1", [w.id, ok ? 1 : 0, ok ? 0 : 1], c);
    if (n) {
      await q("update saved_words set box=$2,interval_days=$3::int,due_at=now()+make_interval(days=>$3::int) where id=$1", [w.id, n.box, n.days], c);
      // Thẻ của module Ngữ pháp cho cùng từ đi theo một lịch
      await q("update g_cards g set box=$3,due_at=now()+make_interval(days=>$4::int),last_at=now() from g_entries e where g.user_id=$1 and e.id=g.entry_id and e.kind in ('T','P','C') and e.term=$2", [u.id, w.word, n.box, n.days], c);
    }
    // BR-14: mỗi mức của mỗi từ chỉ thưởng một lần; ôn đủ 10 từ trong ngày thưởng thêm một lần
    let xp = ok && n ? await award(c, u.id, `v:box:${w.word}:${n.box}`, n.box === 1 ? 2 : 1) : 0;
    const d = await one(`select count(distinct word_id) n,${VN_DAY}::text d from v_reviews where user_id=$1 and kind in ('review','new') and ${TODAY}`, [u.id], c);
    if (d.n >= 10) xp += await award(c, u.id, `v:day:${d.d}`, 10);
    await addDay(c, u.id, xp, 0, true);
    return { ok, box: n?.box ?? w.box, days: n?.days ?? null, xp };
  });
}

// ---------- Cầu nối với module khác ----------
/** BR-01, UC-11: xong bài từ vựng (V1-xx, V2-xx) thì từ của bài tự vào kho và hẹn ôn từ ngày mai. */
export async function addLesson(c: PoolClient, uid: string, vocab: string) {
  const items = await q<Item>("select distinct on (term) term word,pos,ipa,meaning,replace(coalesce(examples->>0,''),'*','') example from g_entries where vocab=$1 and kind in ('T','P','C') and meaning<>'' order by term,idx", [vocab], c);
  const r = await put(c, uid, items.slice(0, Math.max(0, await room(uid, c))), "lesson");
  await q("update saved_words set box=1,interval_days=1,learned_at=now(),due_at=now()+interval '1 day' where user_id=$1 and id=any($2) and box=0", [uid, r.ids], c);
}
/** Game BR-15: từ sai vào kho (nếu chưa có) với nguồn "game" và về hộp 1, hẹn ôn ngay. Kho đầy thì chỉ thêm phần còn chỗ. */
export async function addGameWords(c: PoolClient, uid: string, items: Item[]) {
  if (!items.length) return 0;
  const have = new Set((await q("select word from saved_words where user_id=$1 and word=any($2) and deleted_at is null", [uid, items.map((x) => x.word)], c)).map((x) => x.word));
  const fresh = items.filter((x) => !have.has(x.word)), keep = [...items.filter((x) => have.has(x.word)), ...fresh.slice(0, Math.max(0, await room(uid, c)))];
  if (!keep.length) return 0;
  const r = await put(c, uid, keep, "game");
  await q("update saved_words set box=1,interval_days=0,due_at=now(),learned_at=coalesce(learned_at,now()) where user_id=$1 and id=any($2)", [uid, r.ids], c);
  return r.ids.length;
}
/** Ôn thẻ ở module Ngữ pháp cũng cập nhật kho từ chung. */
export async function fromCard(c: PoolClient, uid: string, entry: number, box: number, days: number) {
  const e = await one("select kind,term,pos,ipa,meaning,replace(coalesce(examples->>0,''),'*','') example from g_entries where id=$1", [entry], c);
  if (!["T", "P", "C"].includes(e.kind) || (await room(uid, c)) < 1) return;
  const r = await put(c, uid, [{ word: e.term, pos: e.pos, ipa: e.ipa, meaning: e.meaning, example: e.example }], "lesson");
  await q("update saved_words set box=$2,interval_days=$3::int,learned_at=coalesce(learned_at,now()),last_at=now(),due_at=now()+make_interval(days=>$3::int) where id=$1", [r.ids[0], box, days], c);
}
export async function saveEntry(u: User, entry: number, remove: boolean) {
  const e = await one("select term,pos,ipa,meaning,family,examples from g_entries where id=$1", [entry]);
  if (!e) throw new ApiError(404, "Không tìm thấy mục từ này.");
  if (remove) return unsave(u, e.term);
  await tx((c) => put(c, u.id, [{ word: e.term, pos: e.pos, ipa: e.ipa, meaning: e.meaning || e.family.join(", "), example: (e.examples[0] ?? "").replace(/\*/g, "") }], "lesson"));
  return { saved: true };
}
export const wordInfo = (w: string) => one<Info>(`select ${INFO} from v_words v where word=$1`, [w]);
/** Thẻ lật cho mọi từ trong kho (UC-09): từ đến hạn trước, rồi từ mới, rồi phần còn lại. */
export async function deck(uid: string, list: number | null, max: number): Promise<Card[]> {
  const w = (await storeWords(uid)).filter((x) => !list || x.lists.includes(list)), rank = (x: StoreWord) => (x.due ? 0 : x.box === 0 ? 1 : 2);
  return shuffle(w).sort((a, b) => rank(a) - rank(b)).slice(0, max).map((x) => ({ ...x, form: "flash", options: [] }));
}
