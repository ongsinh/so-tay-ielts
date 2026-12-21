"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
let apiReady: Promise<any> | null = null;
function loadApi(): Promise<any> {
  return (apiReady ??= new Promise((res, rej) => {
    const w = window as any;
    if (w.YT?.Player) return res(w.YT);
    w.onYouTubeIframeAPIReady = () => res(w.YT);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { apiReady = null; rej(new Error("api")); };
    document.head.append(s);
  }));
}
export type Range = { start: number; end: number }; // giây
/** Trình phát YouTube nhúng (youtube-nocookie) với khả năng phát đúng một câu rồi dừng hoặc lặp. */
export function useYouTube(box: React.RefObject<HTMLDivElement | null>, videoId: string) {
  const p = useRef<any>(null), range = useRef<Range | null>(null), loop = useRef(false), rate = useRef(1);
  const [ready, setReady] = useState(false), [playing, setPlaying] = useState(false), [time, setTime] = useState(0), [duration, setDuration] = useState(0), [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let dead = false, timer: ReturnType<typeof setInterval> | undefined;
    const el = document.createElement("div");
    box.current?.append(el);
    loadApi().then((YT) => {
      if (dead) return;
      p.current = new YT.Player(el, {
        videoId, host: "https://www.youtube-nocookie.com",
        playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, cc_load_policy: 0, iv_load_policy: 3, fs: 0, hl: "vi", origin: location.origin },
        events: {
          onReady: () => { if (dead) return; setReady(true); setDuration(p.current.getDuration()); p.current.setPlaybackRate(rate.current); },
          onStateChange: (e: any) => { if (dead) return; setPlaying(e.data === 1 || e.data === 3); if (e.data === 1) { setDuration(p.current.getDuration()); try { p.current.unloadModule("captions"); } catch { /* không bắt buộc */ } } },
          onError: (e: any) => !dead && setError([101, 150].includes(e.data) ? "Chủ kênh không cho phép phát video này ngoài YouTube." : "Không phát được video này trên YouTube."),
        },
      });
      timer = setInterval(() => {
        const t = p.current?.getCurrentTime?.();
        if (typeof t !== "number") return;
        const r = range.current;
        if (r && p.current.getPlayerState() === 1 && t >= r.end - 0.04) {
          if (loop.current) p.current.seekTo(r.start, true);
          else { p.current.pauseVideo(); range.current = null; }
        }
        setTime((x) => (Math.abs(x - t) > 0.04 ? t : x));
      }, 80);
    }).catch(() => !dead && setError("Không tải được trình phát YouTube. Kiểm tra kết nối mạng."));
    return () => { dead = true; clearInterval(timer); try { p.current?.destroy(); } catch { /* đã huỷ */ } p.current = null; el.remove(); };
  }, [box, videoId]);
  const playRange = useCallback((r: Range) => { if (!p.current?.seekTo) return; range.current = r; p.current.seekTo(r.start, true); p.current.playVideo(); setTime(r.start); }, []);
  const play = useCallback(() => p.current?.playVideo?.(), []);
  const pause = useCallback(() => p.current?.pauseVideo?.(), []);
  const seek = useCallback((t: number) => { range.current = null; p.current?.seekTo?.(t, true); setTime(t); }, []);
  const free = useCallback(() => { range.current = null; }, []);
  const setRate = useCallback((r: number) => { rate.current = r; p.current?.setPlaybackRate?.(r); }, []);
  const setLoop = useCallback((on: boolean, r?: Range) => { loop.current = on; if (on && r) range.current = r; }, []);
  return { ready, playing, time, duration, error, playRange, play, pause, seek, free, setRate, setLoop };
}
/** Hỏi trình phát YouTube thời lượng video (giây). Ném lỗi nếu chủ kênh chặn nhúng; trả 0 nếu không đọc được. */
export async function readDuration(videoId: string): Promise<number> {
  const YT = await Promise.race([loadApi(), new Promise<null>((r) => setTimeout(() => r(null), 10_000))]).catch(() => null);
  if (!YT) return 0;
  const box = document.createElement("div"), el = document.createElement("div");
  box.style.cssText = "position:fixed;left:-9999px;top:0;width:320px;height:180px";
  box.ariaHidden = "true";
  box.append(el); document.body.append(box);
  let p: any, timer: ReturnType<typeof setInterval> | undefined;
  try {
    return await new Promise<number>((res, rej) => {
      const t0 = Date.now();
      p = new YT.Player(el, {
        videoId, host: "https://www.youtube-nocookie.com", playerVars: { controls: 0, playsinline: 1, origin: location.origin },
        events: { onError: (e: any) => rej(new Error([101, 150].includes(e.data) ? "Không phát được video này ngoài YouTube: chủ kênh không cho phép, hoặc video riêng tư, đã xoá. Hãy chọn video khác." : "Không mở được video này: video riêng tư, đã xoá hoặc link sai.")) },
      });
      timer = setInterval(() => { const d = p.getDuration?.(); if (d > 0) res(d); else if (Date.now() - t0 > 12_000) res(0); }, 200);
    });
  } finally { clearInterval(timer); try { p?.destroy(); } catch { /* đã huỷ */ } box.remove(); }
}
