"use client";
import { Mic, Play, SkipForward, Square, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { save } from "@/lib/client";
import { scoreSpeech, SPEAK_PASS, tokens } from "@/lib/text";
import type { Segment } from "@/lib/videos";
import { useApp } from "./ClientRoot";
import type { SaveResult } from "./Dictation";

const MAX = 30;
type Phase = "idle" | "rec" | "wait" | "done";
/* eslint-disable @typescript-eslint/no-explicit-any */
export function Shadowing({ seg, total, already, showVi, showIpa, onDone, onNext, isLast, replay, pauseVideo, onWord }: {
  seg: Segment; total: number; already: boolean; showVi: boolean; showIpa: boolean; onDone: (idx: number, r: SaveResult | null) => void; onNext: () => void; isLast: boolean; replay: () => void; pauseVideo: () => void; onWord: (w: string) => void;
}) {
  const { toast } = useApp(), words = useMemo(() => tokens(seg.en), [seg.en]);
  const [phase, setPhase] = useState<Phase>("idle"), [sec, setSec] = useState(0), [url, setUrl] = useState(""), [res, setRes] = useState<{ hits: boolean[]; score: number; heard: string } | null>(null), [self, setSelf] = useState(false), [err, setErr] = useState("");
  const live = useRef<{ rec?: MediaRecorder; stream?: MediaStream; sr?: any; text: string; timer?: ReturnType<typeof setInterval>; finished: boolean }>({ text: "", finished: true });
  const audio = useRef<HTMLAudioElement>(null), alive = useRef(true);

  const cleanup = useCallback(() => { const l = live.current; clearInterval(l.timer); if (l.rec?.state === "recording") l.rec.stop(); try { l.sr?.abort(); } catch { /* đã dừng */ } l.stream?.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => { alive.current = true; return () => { alive.current = false; live.current.finished = true; cleanup(); }; }, [cleanup]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const send = useCallback(async (input: string[], asSelf: boolean) => {
    try { const r = await save<SaveResult>("/api/progress/segment", { segmentId: seg.id, mode: "shadowing", input, self: asSelf }); if (!r || r.passed) onDone(seg.idx, r); }
    catch (e) { toast((e as Error).message, true); }
  }, [seg.id, seg.idx, onDone, toast]);
  const finish = useCallback(() => {
    const l = live.current;
    if (l.finished || !alive.current) return;
    l.finished = true;
    const heard = l.text.trim();
    setPhase("done");
    if (!heard) { setSelf(true); setRes(null); return; }
    const s = scoreSpeech(seg.en, heard);
    setRes({ ...s, heard }); setSelf(false);
    void send(heard.split(/\s+/).slice(0, 120), false);
  }, [seg.en, send]);
  const stop = useCallback(() => {
    const l = live.current;
    clearInterval(l.timer); setPhase("wait");
    if (l.rec?.state === "recording") l.rec.stop();
    l.stream?.getTracks().forEach((t) => t.stop());
    if (l.sr) { try { l.sr.stop(); } catch { /* đã dừng */ } setTimeout(finish, 2500); } else finish();
  }, [finish]);
  async function start() {
    setErr(""); setRes(null); setSelf(false); pauseVideo(); audio.current?.pause();
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { setErr("Chưa dùng được micro. Bấm biểu tượng ổ khoá cạnh thanh địa chỉ, cho phép Micro rồi thử lại."); return; }
    if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return; }
    const l: typeof live.current = (live.current = { text: "", finished: false, stream });
    if ("MediaRecorder" in window) {
      const chunks: Blob[] = [], rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => alive.current && chunks.length && setUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
      rec.start(); l.rec = rec;
    }
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (SR) {
      const sr = new SR();
      sr.lang = "en-US"; sr.continuous = true; sr.interimResults = true;
      sr.onresult = (e: any) => { l.text = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join(" "); };
      sr.onend = () => { if (!l.finished && l.rec?.state !== "recording") finish(); };
      sr.onerror = () => {};
      try { sr.start(); l.sr = sr; } catch { /* trình duyệt không hỗ trợ */ }
    }
    setPhase("rec"); setSec(0);
    const t0 = Date.now();
    l.timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); setSec(s); if (s >= MAX) stop(); }, 200);
  }
  const toggle = () => (phase === "rec" ? stop() : phase !== "wait" && void start());
  const ref = useRef(toggle); ref.current = toggle;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Enter" && !e.repeat && !(e.target as HTMLElement).closest("button,a,input,textarea,dialog")) { e.preventDefault(); ref.current(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const passed = res ? res.score >= SPEAK_PASS : false;
  return (
    <section className="card work">
      <div className="row wrap between"><span className="chip chip--tag">Câu {seg.idx + 1} / {total}</span>{already && <span className="chip chip--success">✓ Đã nói</span>}</div>
      <div><p className="work__en">{words.map((w, i) => <span key={i}><button type="button" className={`w ${res ? (res.hits[i] ? "hit" : "miss") : ""}`} onClick={() => onWord(w.text)}>{w.text}</button>{seg.en.slice(w.end, words[i + 1]?.start ?? seg.en.length)}</span>)}</p>
        {showIpa && <p className="t-muted">/{seg.ipa}/</p>}{showVi && seg.vi && <p className="work__vi">{seg.vi}</p>}</div>
      <div className="row wrap" style={{ gap: 14 }}>
        <button type="button" className={`rec ${phase === "rec" ? "on" : ""}`} onClick={toggle} disabled={phase === "wait"} aria-label={phase === "rec" ? "Dừng ghi âm" : "Bắt đầu ghi âm"}>{phase === "rec" ? <Square size={26} fill="currentColor" /> : <Mic size={30} />}</button>
        <div className="grow" aria-live="polite"><b>{phase === "rec" ? `Đang ghi âm… ${sec}/${MAX} giây` : phase === "wait" ? "Đang chấm…" : phase === "done" ? "Bấm để ghi âm lại" : "Bắt đầu ghi âm"}</b><p className="t-small">{phase === "rec" ? "Nói xong bấm nút đỏ hoặc nhấn Enter." : `Nhấn Enter hoặc bấm nút micro, tối đa ${MAX} giây.`}</p></div>
        <button type="button" className="btn btn--outline" onClick={replay} disabled={phase === "rec"}><Volume2 size={18} />Nghe mẫu</button>
        <button type="button" className="btn btn--outline" disabled={!url || phase === "rec"} onClick={() => { pauseVideo(); void audio.current?.play(); }}><Play size={18} />Nghe lại</button>
      </div>
      <audio ref={audio} src={url || undefined} hidden />
      {err && <p className="msg msg--err" role="alert">{err}</p>}
      {res && <div className={`msg ${passed ? "msg--ok" : "msg--err"}`} role="status"><b>{res.score}% khớp câu mẫu.</b> {passed ? "Đạt!" : `Cần ${SPEAK_PASS}% để qua câu. Nghe mẫu rồi nói lại những từ gạch chân đỏ.`}<br /><span style={{ fontWeight: 600 }}>Máy nghe được: “{res.heard}”</span></div>}
      {phase === "done" && self && <div className="msg msg--info"><p>Trình duyệt không nhận dạng được giọng nói ở lần này. Hãy bấm Nghe lại để tự so với câu mẫu, hoặc ghi âm lại (Chrome và Edge chấm tự động tốt nhất).</p><button type="button" className="btn btn--sm btn--accent" style={{ marginTop: 8 }} onClick={() => { setSelf(false); void send([], true); }}>Tôi đã nói đúng</button></div>}
      <div className="row between wrap"><p className="t-small">Bản ghi âm chỉ nằm trên máy bạn. Phần nhận dạng giọng nói do trình duyệt xử lý (Chrome gửi âm thanh tới Google).</p>{!isLast && <button type="button" className={`btn ${passed ? "btn--primary" : "btn--soft"}`} onClick={onNext}><SkipForward size={18} />Câu tiếp theo</button>}</div>
    </section>
  );
}
