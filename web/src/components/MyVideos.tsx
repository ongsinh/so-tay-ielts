"use client";
import { Circle, CircleCheck, Link2, LoaderCircle, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, callStream, HttpError } from "@/lib/client";
import type { VideoCard as V } from "@/lib/videos";
import { parseYoutubeId } from "@/lib/youtube";
import { Dialog, useApp } from "./ClientRoot";
import { readDuration } from "./useYouTube";
import { VideoCard } from "./VideoCards";

const STEPS = [["check", "Kiểm tra video"], ["listen", "Nghe, chia câu và dịch"], ["quiz", "Xếp trình độ, soạn câu hỏi"], ["save", "Lưu bài học"]] as const;
type Work = { id: string | null; at: number; done: number; total: number; paste: boolean };

export function AddVideo({ left, auto, asLibrary }: { left: number; auto: boolean; asLibrary?: boolean }) {
  const r = useRouter(), { toast } = useApp(), [work, setWork] = useState<Work | null>(null), [err, setErr] = useState(""), [paste, setPaste] = useState(!auto);
  const busy = work !== null;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim() || undefined;
    const url = v("url") ?? "", transcript = v("transcript"), id = parseYoutubeId(url);
    setErr("");
    if (!id) return setErr("Link không đúng. Hãy dán link một video YouTube, ví dụ https://www.youtube.com/watch?v=…");
    setWork({ id, at: 0, done: 0, total: 0, paste: Boolean(transcript) });
    try {
      const duration = transcript || !auto ? undefined : (await readDuration(id)) || undefined;
      const x = await callStream<{ slug: string; existed: boolean }>("/api/my-videos", { url, transcript, transcriptVi: v("transcriptVi"), duration, asLibrary }, (s) => {
        const at = STEPS.findIndex(([k]) => k === s.step);
        if (at >= 0) setWork((w) => w && { ...w, at, done: s.done ?? 0, total: s.total ?? 0 });
      });
      toast(x.existed ? "Video này đã có sẵn, mở luôn cho bạn." : "Bài học đã sẵn sàng!");
      r.push(asLibrary ? "/quan-tri" : `/video/${x.slug}?mode=dictation`); r.refresh();
    } catch (x) { setErr(x instanceof TypeError ? "Mất kết nối. Kiểm tra mạng rồi thử lại." : (x as Error).message); if (x instanceof HttpError && x.data.needTranscript) setPaste(true); }
    setWork(null);
  }
  return (
    <form className="form" onSubmit={submit}>
      <label htmlFor="yt-url"><span className="row between">Link YouTube{!asLibrary && <span className="chip num">Còn {left}/3 lượt hôm nay</span>}</span></label>
      <div className="row wrap"><div className="field grow" style={{ minWidth: 220 }}><Link2 className="field__icon" /><input id="yt-url" className="input" name="url" required readOnly={busy} inputMode="url" placeholder="https://www.youtube.com/watch?v=…" style={{ height: 44 }} /></div><button className="btn btn--primary" disabled={busy || (!asLibrary && left <= 0)}>{busy ? "Đang tạo…" : "Thêm"}</button></div>
      <p className="t-small">Video công khai, có người nói tiếng Anh, dài tối đa 30 phút. Ca nhạc hoặc chỗ ồn ào dễ bị chép sai. {!paste && <button type="button" className="btn btn--link" disabled={busy} onClick={() => setPaste(true)}>Tự dán phụ đề</button>}</p>
      <div aria-live="polite">{err && <p className="msg msg--err">{err}</p>}</div>
      {work && <div className="making">
        {work.id && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`https://i.ytimg.com/vi/${work.id}/mqdefault.jpg`} alt="" />}
        <ol>{STEPS.map(([k, label], i) => {
          const on = i === work.at, part = on && work.total > 1;
          return <li key={k} data-state={i < work.at ? "done" : on ? "on" : "wait"} aria-current={on ? "step" : undefined}>
            {i < work.at ? <CircleCheck /> : on ? <LoaderCircle className="spin" /> : <Circle />}<span className="grow">{k === "listen" && work.paste ? "Đọc phụ đề, chia câu và dịch" : label}{part && <span className="num"> ({work.done}/{work.total} đoạn)</span>}
              {part && <span className="progress progress--accent"><span className="progress__bar" style={{ display: "block", width: `${Math.max(4, (work.done / work.total) * 100)}%` }} /></span>}</span></li>;
        })}</ol>
        <p className="t-small">Video dài có thể mất vài phút. Rời trang cũng không sao, bài học vẫn được tạo tiếp và sẽ nằm trong Thư viện của bạn.</p>
      </div>}
      {auto && paste && !busy && <p className="t-small">Bỏ trống ô dưới nếu muốn web tự nghe và chia câu.</p>}
      <div className="form" hidden={!paste || busy}><label>Phụ đề tiếng Anh có mốc giờ<span className="t-small">Trên YouTube: mở phần mô tả video → “Hiện bản chép lời” → chọn hết, sao chép rồi dán vào đây. Cũng nhận nội dung file .srt hoặc .vtt.</span><textarea className="input" name="transcript" placeholder={"0:01\nHello everyone\n0:04\nToday we are going to…"} /></label>
        <label>Phụ đề tiếng Việt (không bắt buộc)<textarea className="input" name="transcriptVi" style={{ minHeight: 70 }} /></label></div>
    </form>
  );
}
export function MyVideoCard({ v }: { v: V }) {
  const r = useRouter(), { toast } = useApp(), [ask, setAsk] = useState(false);
  const act = async (method: string, ok: string) => { try { await call(`/api/my-videos/${v.id}`, method === "POST" ? {} : undefined, method); toast(ok); setAsk(false); r.refresh(); } catch (e) { toast((e as Error).message, true); } };
  return (
    <div className="vwrap"><VideoCard v={v} />
      <div className="row between"><span className="row" style={{ gap: 6 }}><span className="chip chip--tag">Của tôi</span><span className={`chip ${v.days_left! <= 5 ? "chip--warning" : ""}`}>Còn {v.days_left} ngày</span></span>
        <span className="row" style={{ gap: 4 }}>{v.review === "none" || v.review === "rejected" ? <button className="btn btn--icon" title="Đề xuất vào thư viện chung" aria-label="Đề xuất vào thư viện chung" onClick={() => act("POST", "Đã gửi đề xuất, chờ quản trị duyệt.")}><Send size={17} /></button> : <span className="t-small">Chờ duyệt</span>}<button className="btn btn--icon" title="Xoá bài học" aria-label="Xoá bài học" onClick={() => setAsk(true)}><Trash2 size={17} /></button></span></div>
      <Dialog open={ask} onClose={() => setAsk(false)} title="Xoá bài học này?"><p>“{v.title_en}” và tiến độ học của bạn với video này sẽ bị xoá, không khôi phục được.</p><div className="dialog__foot"><button className="btn btn--soft" onClick={() => setAsk(false)}>Giữ lại</button><button className="btn btn--primary" onClick={() => act("DELETE", "Đã xoá bài học.")}>Xoá bài học</button></div></Dialog>
    </div>
  );
}
