import "server-only";
import { randomBytes } from "node:crypto";
import { aiEnabled, aiLesson, aiSegments } from "./ai";
import { ApiError } from "./api";
import type { User } from "./auth";
import { one, q, tx, VN_DAY } from "./db";
import { GeminiError, geminiEnabled, transcribe } from "./gemini";
import { properNouns, sentenceIpa } from "./ipa";
import { buildSegments, clozeQuiz, estimateCefr, parseTranscript, type Seg } from "./segment";
import { DAILY_LIMIT, KEEP_DAYS, MAX_MINUTES } from "./videos";
import { parseYoutubeId, videoInfo } from "./youtube";

// Lượt gọi AI nghe video không hoàn lại khi lỗi, để không ai bấm lại vô hạn làm cạn hạn mức của cả web.
const AI_TRIES = 8, AI_TRIES_ALL = () => Number(process.env.AI_DAILY_VIDEOS) || 60;
export type Step = { step: "check" | "listen" | "quiz" | "save"; done?: number; total?: number };
const AI_MSG = {
  busy: "Dịch vụ AI đang quá tải hoặc hết hạn mức. Bạn thử lại sau ít phút, lượt hôm nay không bị trừ.",
  key: "Chức năng tự bóc tách đang gặp lỗi cấu hình. Bạn có thể tự dán phụ đề ở bên dưới.",
  video: "AI không mở được video này. Video phải ở chế độ công khai. Bạn có thể tự dán phụ đề ở bên dưới.",
  failed: "AI chưa chép được lời video này. Bạn thử lại, hoặc tự dán phụ đề ở bên dưới.",
};
const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "video";

/** Thêm video YouTube: kiểm tra → AI nghe, chia câu, dịch (hoặc đọc phụ đề đã dán) → lưu. Chỉ trừ lượt khi thành công. */
export async function addVideo(u: User, a: { url: string; transcript?: string; transcriptVi?: string; duration?: number; asLibrary?: boolean }, onStep: (s: Step) => void = () => {}) {
  const library = Boolean(a.asLibrary && u.role === "admin");
  const reject = async (status: number, msg: string, extra: Record<string, unknown> = {}): Promise<never> => {
    await q("insert into video_requests(user_id,url,status,error) values($1,$2,'error',$3)", [u.id, a.url.slice(0, 300), msg]);
    throw new ApiError(status, msg, extra);
  };
  onStep({ step: "check" });
  const id = parseYoutubeId(a.url);
  if (!id) return reject(400, "Link không đúng. Hãy dán link một video YouTube, ví dụ https://www.youtube.com/watch?v=…");
  const dup = await one(library ? "select slug from videos where youtube_id=$1 and kind='library'" : "select slug from videos where youtube_id=$1 and (kind='library' and not hidden or kind='user' and owner_id=$2 and expires_at>now()) order by kind limit 1", library ? [id] : [id, u.id]);
  if (dup) return { slug: dup.slug as string, existed: true };
  if (!library) {
    // giữ chỗ 1 lượt một cách nguyên tử, hoàn lại nếu thất bại
    const r = await one(`insert into daily_quota(user_id,feature,day,used) values($1,'add-video',${VN_DAY},1) on conflict(user_id,feature,day) do update set used=daily_quota.used+1 where daily_quota.used<$2 returning used`, [u.id, DAILY_LIMIT]);
    if (!r) return reject(429, `Bạn đã dùng hết ${DAILY_LIMIT} lượt hôm nay. Lượt mới mở lúc 00:00.`);
  }
  try {
    const info = await videoInfo(id);
    if (!info) return await reject(400, "Không mở được video này: video riêng tư, đã xoá hoặc không cho phép nhúng.");
    let segs: Seg[], duration: number;
    if (a.transcript?.trim()) {
      const en = parseTranscript(a.transcript);
      if (en.length < 3) return await reject(400, "Không đọc được mốc thời gian trong phụ đề đã dán. Cần dạng SRT, VTT hoặc “0:12 câu nói”.", { needTranscript: true });
      const vi = a.transcriptVi?.trim() ? parseTranscript(a.transcriptVi) : [];
      duration = Math.ceil(en[en.length - 1].end / 1000);
      if (duration > MAX_MINUTES * 60) return await reject(400, `Video dài hơn ${MAX_MINUTES} phút. Hãy chọn video ngắn hơn.`);
      onStep({ step: "listen" });
      segs = !vi.length && aiEnabled() ? await aiSegments(en, (c) => buildSegments(c)) : buildSegments(en, vi);
    } else {
      if (!geminiEnabled()) return await reject(422, "Chức năng tự bóc tách chưa được bật. Bạn hãy dán phụ đề vào ô bên dưới.", { needTranscript: true });
      if (!a.duration) return await reject(422, "Không đọc được thời lượng video (video trực tiếp hoặc mạng chặn YouTube). Bạn thử lại, hoặc tự dán phụ đề ở bên dưới.", { needTranscript: true });
      duration = Math.ceil(a.duration);
      if (duration > MAX_MINUTES * 60) return await reject(400, `Video dài hơn ${MAX_MINUTES} phút. Hãy chọn video ngắn hơn.`);
      const all = await one(`select coalesce(sum(used),0)::int n from daily_quota where feature='ai-listen' and day=${VN_DAY}`);
      if (all.n >= AI_TRIES_ALL()) return await reject(429, "Hôm nay web đã dùng hết hạn mức tự bóc tách. Bạn quay lại vào ngày mai, hoặc tự dán phụ đề ở bên dưới.", { needTranscript: true });
      if (!(await one(`insert into daily_quota(user_id,feature,day,used) values($1,'ai-listen',${VN_DAY},1) on conflict(user_id,feature,day) do update set used=daily_quota.used+1 where daily_quota.used<$2 returning used`, [u.id, library ? 1000 : AI_TRIES])))
        return await reject(429, "Bạn đã thử tự bóc tách quá nhiều lần hôm nay. Hãy tự dán phụ đề ở bên dưới.", { needTranscript: true });
      try { segs = await transcribe(id, duration, (done, total) => onStep({ step: "listen", done, total })); }
      catch (e) {
        if (!(e instanceof GeminiError)) throw e;
        console.error("transcribe", id, e.kind, e.message);
        return await reject(e.kind === "busy" ? 503 : 422, AI_MSG[e.kind], { needTranscript: e.kind !== "busy" });
      }
      if (segs.length < 3) return await reject(422, "Không nghe thấy đủ lời nói tiếng Anh trong video này. Hãy chọn video có người nói rõ.");
    }
    segs = segs.slice(0, 900);
    if (segs.length < 3) return await reject(400, "Phụ đề quá ngắn để tạo bài học.");
    onStep({ step: "quiz" });
    const slugs = (await q<{ slug: string }>("select slug from topics")).map((t) => t.slug);
    const lesson = aiEnabled() ? await aiLesson(info.title, segs, slugs) : null;
    const quiz = lesson?.quiz.length ? lesson.quiz : clozeQuiz(segs);
    const slug = `${slugify(info.title)}-${randomBytes(3).toString("hex")}`;
    onStep({ step: "save" });
    await tx(async (c) => {
      let channelId: number | null = null;
      if (library) channelId = (await one("insert into channels(slug,name) values($1,$2) on conflict(slug) do update set name=excluded.name returning id", [slugify(info.channel), info.channel], c)).id;
      else await q("delete from videos where owner_id=$1 and youtube_id=$2 and expires_at<=now()", [u.id, id], c);
      const v = await one(`insert into videos(slug,youtube_id,title_en,title_vi,channel_id,channel_name,duration_sec,cefr,kind,owner_id,expires_at)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,case when $9='user' then now()+make_interval(days=>$11) end) returning id`,
        [slug, id, info.title, lesson?.titleVi ?? "", channelId, info.channel, duration, lesson?.cefr ?? estimateCefr(segs), library ? "library" : "user", library ? null : u.id, KEEP_DAYS], c);
      await q(`insert into segments(video_id,idx,start_ms,end_ms,en,vi,ipa,proper_nouns) select $1,x.idx,x.s,x.e,x.en,x.vi,x.ipa,array(select jsonb_array_elements_text(x.pn))
        from jsonb_to_recordset($2::jsonb) x(idx int,s int,e int,en text,vi text,ipa text,pn jsonb)`,
        [v.id, JSON.stringify(segs.map((s, idx) => ({ idx, s: s.start, e: s.end, en: s.en, vi: s.vi, ipa: sentenceIpa(s.en), pn: properNouns(s.en) })))], c);
      for (const [i, z] of quiz.entries())
        await q("insert into quiz_questions(video_id,idx,question,options,correct,explanation,segment_id) select $1,$2,$3,$4,$5,$6,id from segments where video_id=$1 and idx=$7", [v.id, i, z.question, JSON.stringify(z.options), z.correct, z.explanation, z.seg], c);
      if (lesson?.topics.length) await q("insert into video_topics select $1,id from topics where slug=any($2)", [v.id, lesson.topics], c);
      await q("insert into video_requests(user_id,url,status,video_id) values($1,$2,'done',$3)", [u.id, a.url.slice(0, 300), v.id], c);
    });
    return { slug, existed: false };
  } catch (e) {
    if (!library) await q(`update daily_quota set used=greatest(0,used-1) where user_id=$1 and feature='add-video' and day=${VN_DAY}`, [u.id]);
    throw e;
  }
}
