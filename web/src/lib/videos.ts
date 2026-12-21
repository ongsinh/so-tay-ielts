import "server-only";
import type { User } from "./auth";
import { one, q } from "./db";
import { CAN_SEE } from "./learn";

export type VideoCard = {
  id: number; slug: string; youtube_id: string; title_en: string; title_vi: string; channel: string; duration: number; cefr: string; kind: "library" | "user";
  segs: number; percent: number; days_left: number | null; review: string; topics: string[];
};
// % ngoài thư viện = chế độ người học tiến xa nhất (Quiz tính là đã làm chứ không lấy điểm)
const CARD = `v.id,v.slug,v.youtube_id,v.title_en,v.title_vi,v.channel_name channel,v.duration_sec duration,v.cefr,v.kind,v.review,
  (select count(*) from segments s where s.video_id=v.id) segs,
  coalesce((select max(p.percent) from video_progress p where p.video_id=v.id and p.user_id=$1 and p.mode<>'quiz'),0) percent,
  case when v.expires_at is not null then greatest(0,ceil(extract(epoch from v.expires_at-now())/86400))::int end days_left,
  array(select t.name from video_topics vt join topics t on t.id=vt.topic_id where vt.video_id=v.id order by t.pos) topics`;
const LIB = "v.kind='library' and not v.hidden";

export type Filter = { q?: string; level?: string; topics?: string[]; channel?: string; sort?: string; page?: number };
export const PAGE = 24;
export async function searchVideos(u: User, f: Filter) {
  const p: unknown[] = [u.id], w = [LIB];
  const add = (v: unknown) => `$${p.push(v)}`;
  if (f.q) { const k = add(`%${f.q.replace(/[\\%_]/g, "\\$&")}%`); w.push(`(v.title_en ilike ${k} or v.title_vi ilike ${k} or v.channel_name ilike ${k})`); }
  if (f.level && /^[ABC]$/.test(f.level)) w.push(`left(v.cefr,1)=${add(f.level)}`);
  if (f.topics?.length) w.push(`exists(select 1 from video_topics vt join topics t on t.id=vt.topic_id where vt.video_id=v.id and t.slug=any(${add(f.topics)}))`);
  if (f.channel) w.push(`exists(select 1 from channels c where c.id=v.channel_id and c.slug=${add(f.channel)})`);
  const order = { ngan: "v.duration_sec", de: "v.cefr,v.duration_sec", kho: "v.cefr desc,v.duration_sec" }[f.sort ?? ""] ?? "v.created_at desc,v.id desc";
  const page = Math.max(1, f.page ?? 1);
  const rows = await q<VideoCard & { full: number }>(`select ${CARD},count(*) over() "full" from videos v where ${w.join(" and ")} order by ${order} limit ${PAGE} offset ${(page - 1) * PAGE}`, p);
  return { rows, total: rows[0]?.full ?? 0, page };
}
export async function libraryHome(u: User) {
  const [explore, featured, fresh, channels, cont, total, mine] = await Promise.all([
    q<VideoCard>(`select ${CARD} from videos v where ${LIB} order by md5(v.id::text||current_date::text) limit 10`, [u.id]),
    q<VideoCard>(`select ${CARD} from videos v where ${LIB} and v.featured order by v.cefr,v.id limit 8`, [u.id]),
    q<VideoCard>(`select ${CARD} from videos v where ${LIB} order by v.created_at desc,v.id desc limit 8`, [u.id]),
    q(`select c.slug,c.name,c.color,count(*) n,round(avg(v.duration_sec))::int avg,mode() within group(order by v.cefr) level,min(v.youtube_id) thumb
       from channels c join videos v on v.channel_id=c.id where ${LIB} group by c.id order by n desc`),
    continueVideo(u),
    one(`select count(*) n from videos v where ${LIB}`),
    one("select count(*) n from videos where owner_id=$1 and kind='user' and expires_at>now()", [u.id]),
  ]);
  return { explore, featured, fresh, channels: channels as { slug: string; name: string; color: string; n: number; avg: number; level: string; thumb: string }[], cont, total: total.n as number, mine: mine.n as number };
}
/** Video đang học dở gần nhất; nếu chưa có thì gợi ý một video dễ chưa học. */
export async function continueVideo(u: User): Promise<{ video: VideoCard; mode: string | null } | null> {
  const a = await one<VideoCard & { mode: string }>(`select ${CARD},vp.mode from video_progress vp join videos v on v.id=vp.video_id
    where vp.user_id=$1 and vp.mode<>'quiz' and vp.percent<100 and ${CAN_SEE("$1")} order by vp.updated_at desc limit 1`, [u.id]);
  if (a) return { video: a, mode: a.mode };
  const b = await one<VideoCard>(`select ${CARD} from videos v where ${LIB} and not exists(select 1 from video_progress p where p.video_id=v.id and p.user_id=$1) order by v.featured desc,v.cefr,v.id limit 1`, [u.id]);
  return b ? { video: b, mode: null } : null;
}
export const listTopics = () => q<{ slug: string; name: string; grp: string; n: number }>(
  `select t.slug,t.name,t.grp,count(v.id) n from topics t left join video_topics vt on vt.topic_id=t.id left join videos v on v.id=vt.video_id and ${LIB} group by t.id order by t.pos`);
export const recentVideos = (u: User) => q<VideoCard>(`select ${CARD} from recently_watched r join videos v on v.id=r.video_id where r.user_id=$1 and ${CAN_SEE("$1")} order by r.opened_at desc limit 8`, [u.id]);
export const myVideos = (u: User) => q<VideoCard>(`select ${CARD} from videos v where v.owner_id=$1 and v.kind='user' and v.expires_at>now() order by v.created_at desc`, [u.id]);
export async function quotaLeft(u: User) {
  const r = await one(`select used from daily_quota where user_id=$1 and feature='add-video' and day=(now() at time zone 'Asia/Ho_Chi_Minh')::date`, [u.id]);
  return Math.max(0, DAILY_LIMIT - (r?.used ?? 0));
}
export const DAILY_LIMIT = 3, MAX_MINUTES = 30, KEEP_DAYS = 30;

export type Segment = { id: number; idx: number; start_ms: number; end_ms: number; en: string; vi: string; ipa: string; proper_nouns: string[] };
export type Lesson = Awaited<ReturnType<typeof getLesson>>;
export async function getLesson(u: User, slug: string) {
  const v = await one<VideoCard & { owner_id: string | null }>(`select ${CARD},v.owner_id from videos v where v.slug=$2 and ${CAN_SEE("$1", "$3")}`, [u.id, slug, u.role === "admin"]);
  if (!v) return null;
  const [segments, quiz, done, progress, related] = await Promise.all([
    q<Segment>("select id,idx,start_ms,end_ms,en,vi,ipa,proper_nouns from segments where video_id=$1 order by idx", [v.id]),
    q<{ question: string; options: string[] }>("select question,options from quiz_questions where video_id=$1 order by idx", [v.id]), // không gửi đáp án đúng xuống trình duyệt
    q<{ mode: string; idx: number; score: number }>("select d.mode,s.idx,d.score from segment_done d join segments s on s.id=d.segment_id where d.user_id=$1 and s.video_id=$2", [u.id, v.id]),
    q<{ mode: string; last_idx: number }>("select mode,last_idx from video_progress where user_id=$1 and video_id=$2", [u.id, v.id]),
    q<VideoCard & { same_topic: boolean; same_channel: boolean }>(`select * from (select ${CARD},
        exists(select 1 from video_topics a join video_topics b on a.topic_id=b.topic_id where a.video_id=v.id and b.video_id=$2) same_topic,
        (v.channel_id is not null and v.channel_id=(select channel_id from videos where id=$2)) same_channel
      from videos v where ${LIB} and v.id<>$2) x order by same_topic desc,same_channel desc,abs(ascii(cefr)-ascii($3)),id limit 20`, [u.id, v.id, v.cefr]),
  ]);
  await q("insert into recently_watched(user_id,video_id) values($1,$2) on conflict(user_id,video_id) do update set opened_at=now()", [u.id, v.id]);
  return { video: v, segments, quiz, done, progress, related, mine: v.owner_id === u.id };
}
