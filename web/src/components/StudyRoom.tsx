"use client";
import { ArrowLeft, Captions, CaptionsOff, Check, CircleHelp, Languages, Maximize, Pause, Play, Repeat, Settings, SkipBack, SkipForward, Volume2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { call, save } from "@/lib/client";
import { fmtTime, MODES, tokens, type Mode } from "@/lib/text";
import type { Lesson } from "@/lib/videos";
import { MODE_ICON } from "@/lib/icons";
import { Dialog, useApp } from "./ClientRoot";
import { Dictation, type SaveResult } from "./Dictation";
import { Quiz } from "./Quiz";
import { Shadowing } from "./Shadowing";
import { useYouTube } from "./useYouTube";
import { Thumb } from "./VideoCards";
import { WordPopup } from "./WordPopup";

type Prefs = { rate: number; auto: boolean; fs: number; vi: boolean; ipa: boolean };
const DEFAULTS: Prefs = { rate: 1, auto: true, fs: 1, vi: true, ipa: false };
const GUIDE: Record<Mode, string[]> = {
  dictation: ["Video phát một câu rồi dừng. Gõ từng từ bạn nghe được, dấu cách để sang ô tiếp theo.", "Nhấn Enter để kiểm tra. Từ sai tô đỏ, sửa tới khi đúng hết mới qua câu.", "Bí quá thì nghe lại, giảm tốc 0,8x hoặc bấm “Hiện từ này”."],
  shadowing: ["Bấm Nghe mẫu để nghe câu gốc.", "Nhấn Enter hoặc nút micro rồi nói lại, tối đa 30 giây.", "Khớp từ 70% trở lên là đạt. Từ gạch chân đỏ là từ cần nói lại."],
  quiz: ["Xem video, chọn đáp án cho đủ 5 câu rồi bấm Nộp bài.", "Đọc giải thích và bấm Xem đoạn để nghe lại chỗ có đáp án."],
  chill: ["Video phát liên tục, từ đang đọc được gạch chân.", "Chạm vào từ bất kỳ để tra nghĩa và lưu vào kho từ."],
};

export function StudyRoom({ lesson, initialMode }: { lesson: NonNullable<Lesson>; initialMode: Mode }) {
  const { video, segments: base, quiz } = lesson, { toast } = useApp();
  const [segs, setSegs] = useState(base), [mode, setMode] = useState<Mode>(initialMode), [prefs, setPrefs] = useState<Prefs>(DEFAULTS), [loop, setLoopOn] = useState(false);
  const firstTodo = useCallback((m: Mode) => { const d = new Set(lesson.done.filter((x) => x.mode === m).map((x) => x.idx)); const i = base.findIndex((s) => !d.has(s.idx)); return i < 0 ? 0 : i; }, [lesson.done, base]);
  const [idx, setIdx] = useState(() => firstTodo(initialMode)), [round, setRound] = useState(0);
  const [done, setDone] = useState<Record<string, Set<number>>>(() => Object.fromEntries(MODES.map((m) => [m.id, new Set(lesson.done.filter((d) => d.mode === m.id).map((d) => d.idx))])));
  const [tab, setTab] = useState<"subs" | "more">("subs"), [more, setMore] = useState<"all" | "topic" | "channel">("all"), [caps, setCaps] = useState(true), [word, setWord] = useState<{ w: string; seg?: number } | null>(null), [dlg, setDlg] = useState<"set" | "help" | null>(null), [peek, setPeek] = useState(false);
  const box = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), active = useRef(Date.now());
  const yt = useYouTube(box, video.youtube_id);
  const step = mode === "dictation" || mode === "shadowing"; // học từng câu
  const cur = segs[idx];
  const rangeOf = useCallback((i: number) => ({ start: Math.max(0, base[i].start_ms / 1000 - 0.08), end: base[i].end_ms / 1000 }), [base]);

  // ----- cài đặt lưu trên thiết bị
  useEffect(() => { try { setPrefs({ ...DEFAULTS, ...JSON.parse(localStorage.getItem("sti_prefs") ?? "{}") }); } catch { /* dùng mặc định */ } }, []);
  const pref = (p: Partial<Prefs>) => setPrefs((x) => { const n = { ...x, ...p }; localStorage.setItem("sti_prefs", JSON.stringify(n)); return n; });
  const { setRate, setLoop, playRange, pause, play, seek, free } = yt;
  useEffect(() => setRate(prefs.rate), [prefs.rate, setRate, yt.ready]);
  useEffect(() => setLoop(loop, loop ? rangeOf(idx) : undefined), [loop, idx, setLoop, rangeOf]);

  // ----- thời gian học: mỗi 30 giây nếu đang phát hoặc vừa thao tác
  const playingRef = useRef(false); playingRef.current = yt.playing;
  useEffect(() => {
    const touch = () => { active.current = Date.now(); };
    const t = setInterval(() => { if (document.visibilityState === "visible" && (playingRef.current || Date.now() - active.current < 60000)) call("/api/progress/time", { seconds: 30 }).catch(() => {}); }, 30000);
    window.addEventListener("keydown", touch); window.addEventListener("pointerdown", touch);
    return () => { clearInterval(t); window.removeEventListener("keydown", touch); window.removeEventListener("pointerdown", touch); };
  }, []);

  // ----- Subtitles/Quiz: câu hiện tại chạy theo video
  const timeIdx = useMemo(() => { const ms = yt.time * 1000 + 60; let i = -1; for (let k = 0; k < segs.length && segs[k].start_ms <= ms; k++) i = k; return i; }, [yt.time, segs]);
  const buf = useRef<Set<number>>(new Set()), prev = useRef(-1);
  const flushChill = useCallback(async () => {
    const ids = [...buf.current]; if (!ids.length) return; buf.current = new Set();
    try { const r = await save<SaveResult>("/api/progress/chill", { videoId: video.id, ids: ids.map((i) => base[i].id), lastIdx: Math.max(...ids) }); if (r?.completed) toast(`Hoàn thành Subtitles! +${r.xp} XP`); }
    catch (e) { toast((e as Error).message, true); }
  }, [base, video.id, toast]);
  useEffect(() => {
    if (step || !yt.playing || timeIdx < 0) return;
    const passed = timeIdx === prev.current + 1 ? prev.current : timeIdx === segs.length - 1 && yt.time * 1000 >= segs[timeIdx].end_ms - 300 ? timeIdx : -1;
    prev.current = timeIdx;
    if (!loop) setIdx(timeIdx);
    if (mode === "chill" && passed >= 0 && !done.chill.has(passed)) {
      buf.current.add(passed);
      setDone((d) => ({ ...d, chill: new Set(d.chill).add(passed) }));
      if (buf.current.size >= 5 || passed === segs.length - 1) void flushChill();
    }
  }, [timeIdx, yt.playing, yt.time, step, segs, mode, done.chill, flushChill, loop]);
  useEffect(() => { if (!yt.playing) void flushChill(); }, [yt.playing, flushChill]);
  useEffect(() => { const h = () => document.visibilityState === "hidden" && void flushChill(); document.addEventListener("visibilitychange", h); return () => { document.removeEventListener("visibilitychange", h); void flushChill(); }; }, [flushChill]);

  // ----- điều khiển
  const go = useCallback((i: number, playNow = true) => { const k = Math.max(0, Math.min(base.length - 1, i)); setIdx(k); setRound((r) => r + 1); if (playNow) playRange(rangeOf(k)); }, [base.length, playRange, rangeOf]);
  const jump = (i: number) => { if (step) go(i); else { setIdx(i); prev.current = i - 1 < 0 ? -1 : i; free(); seek(rangeOf(i).start); play(); } };
  const replay = useCallback(() => playRange(rangeOf(idx)), [playRange, rangeOf, idx]);
  const next = useCallback(() => go(idx + 1), [go, idx]);
  const toggle = () => { if (yt.playing) return pause(); if (step) return replay(); if (!loop) free(); play(); };
  function switchMode(m: Mode, at?: number) {
    if (m === mode) return;
    pause(); void flushChill(); setMode(m); setWord(null); setLoopOn(false); setPeek(false); setTab("subs");
    const i = at ?? firstTodo(m); setIdx(i); setRound((r) => r + 1); prev.current = i - 1;
    if (m === "chill" || m === "quiz") seek(m === "quiz" ? 0 : rangeOf(i).start);
    window.history.replaceState(null, "", `/video/${video.slug}?mode=${m}`);
  }
  useEffect(() => { if (yt.ready && initialMode === "chill" && idx > 0) seek(rangeOf(idx).start); /* vào học tiếp chỗ dở */ // eslint-disable-next-line
  }, [yt.ready]);
  const onDone = useCallback((i: number, r: SaveResult | null) => {
    setDone((d) => ({ ...d, [mode]: new Set(d[mode]).add(i) }));
    if (r?.completed) toast(`Hoàn thành ${MODES.find((m) => m.id === mode)!.name}! +${r.xp} XP`); else if (r?.xp) toast(`+${r.xp} XP`);
  }, [mode, toast]);
  const openWord = useCallback((w: string, seg?: number) => { pause(); setWord({ w, seg }); }, [pause]);
  const closeWord = useCallback(() => setWord(null), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,button,a,dialog")) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); } else if (e.key === "ArrowRight") jump(idx + 1 < base.length ? idx + 1 : idx); else if (e.key === "ArrowLeft") jump(Math.max(0, idx - 1));
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  useEffect(() => { const l = list.current, el = l?.querySelector<HTMLElement>('[aria-current="true"]'); if (l && el) l.scrollTo({ top: el.offsetTop - l.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" }); }, [idx, tab, mode]);

  // ----- dịch bằng trình duyệt cho video của tôi chưa có bản dịch
  const missing = lesson.mine && segs.some((s) => !s.vi), [tr, setTr] = useState("");
  async function translate() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const T = (window as any).Translator;
    if (!T) return toast("Trình duyệt này chưa hỗ trợ dịch tại chỗ. Hãy dùng Chrome bản mới trên máy tính.", true);
    try {
      setTr("Đang chuẩn bị bộ dịch…");
      const t = await T.create({ sourceLanguage: "en", targetLanguage: "vi" }), todo = segs.filter((s) => !s.vi);
      for (let i = 0; i < todo.length; i += 20) {
        const items: { id: number; vi: string }[] = [];
        for (const s of todo.slice(i, i + 20)) { const vi = String(await t.translate(s.en)).trim().slice(0, 600); if (vi) items.push({ id: s.id, vi }); }
        if (items.length) await call(`/api/my-videos/${video.id}/translations`, { items });
        const m = new Map(items.map((x) => [x.id, x.vi]));
        setSegs((a) => a.map((s) => (m.has(s.id) ? { ...s, vi: m.get(s.id)! } : s)));
        setTr(`Đã dịch ${Math.min(todo.length, i + 20)}/${todo.length} câu…`);
      }
      setTr("");
    } catch { setTr(""); toast("Không dịch được bằng trình duyệt. Thử lại sau.", true); }
  }

  const n = done[mode].size, pct = Math.floor((n / segs.length) * 100), verb = mode === "dictation" ? "câu đã chép" : mode === "shadowing" ? "câu đã nói" : "câu đã nghe";
  const ms = yt.time * 1000, words = tokens(cur.en), span = Math.max(1, cur.end_ms - cur.start_ms), len = cur.en.length;
  const nowAt = ms >= cur.start_ms && ms <= cur.end_ms ? ((ms - cur.start_ms) / span) * len : ms > cur.end_ms ? len + 1 : -1;
  const nowW = words.findIndex((w, i) => nowAt >= (i ? words[i].start : 0) && nowAt < (words[i + 1]?.start ?? len + 0.5));
  const hidden = (i: number) => mode === "dictation" && !done.dictation.has(i) && !peek;
  const rel = lesson.related.filter((r) => more === "all" || (more === "topic" ? r.same_topic : r.same_channel));
  const dur = yt.duration || video.duration;

  return (
    <div className="room theme-pink" ref={room} style={{ "--fs": prefs.fs } as React.CSSProperties}>
      <header className="page-header room__top">
        <Link href="/video" className="btn btn--icon" aria-label="Quay về Video"><ArrowLeft size={20} /></Link>
        <div className="room__title"><h1 className="t-h3 clip">{video.title_en}</h1><p className="t-small clip">{video.title_vi ? `${video.title_vi} · ` : ""}{video.channel}</p></div>
        <div className="seg" role="tablist" aria-label="Chế độ học">{MODES.map((m) => { const I = MODE_ICON[m.id]; return <button key={m.id} role="tab" aria-selected={mode === m.id} className="seg__item" onClick={() => switchMode(m.id)}><I size={17} />{m.name}</button>; })}</div>
        <div className="row" style={{ gap: 6 }}><button className="btn btn--icon" aria-label="Hướng dẫn nhanh" onClick={() => setDlg("help")}><CircleHelp size={20} /></button><button className="btn btn--icon" aria-label="Cài đặt bài học" onClick={() => setDlg("set")}><Settings size={20} /></button>
          <button className="btn btn--icon" aria-label="Toàn màn hình" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : room.current?.requestFullscreen?.())}><Maximize size={19} /></button></div>
      </header>

      <div className="stack" style={{ gap: 16 }}>
        <section className="player" aria-label="Trình phát video">
          <div className="player__video" ref={box}>
            <button type="button" className="player__play-overlay shield" style={{ width: "100%", height: "100%", borderRadius: 0 }} onClick={toggle} aria-label={yt.playing ? "Tạm dừng" : "Phát video"} tabIndex={-1} />
           {mode !== "chill" && <span className="tag tag--r">Phụ đề đang ẩn</span>}
          </div>
          {yt.error && <p className="msg msg--err" role="alert">{yt.error} <Link href="/video?view=kho"><b>Chọn video khác</b></Link></p>}
          {mode === "chill" && caps && <div className="player__stage">
            <p className="player__en">{words.map((w, i) => <span key={i} className={nowAt >= 0 && i > nowW && nowW >= 0 ? "is-future" : ""}><button type="button" className={`w ${i === nowW ? "is-now" : ""}`} onClick={() => openWord(w.text, cur.id)}>{cur.en.slice(i ? w.start : 0, w.end)}</button>{cur.en.slice(w.end, words[i + 1]?.start ?? len)}</span>)}</p>
            {prefs.ipa && <p className="player__ipa">/{cur.ipa}/</p>}{prefs.vi && cur.vi && <p className="player__vi">{cur.vi}</p>}
          </div>}
          <div className="player__controls">
            <button className="ctrl" aria-label="Câu trước" disabled={idx === 0} onClick={() => jump(idx - 1)}><SkipBack size={19} /></button>
            <button className="ctrl" aria-label="Nghe lại câu này" onClick={replay}><Volume2 size={19} /></button>
            <button className="ctrl ctrl--play" aria-label={yt.playing ? "Tạm dừng" : "Phát"} disabled={!yt.ready} onClick={toggle}>{yt.playing ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}</button>
            <button className={`ctrl ${loop ? "ctrl--on" : ""}`} aria-label="Lặp lại câu này liên tục" aria-pressed={loop} onClick={() => { setLoopOn(!loop); if (!loop) { setLoop(true, rangeOf(idx)); replay(); } }}><Repeat size={19} /></button>
            <button className="ctrl" aria-label="Câu tiếp theo" disabled={idx === segs.length - 1} onClick={() => jump(idx + 1)}><SkipForward size={19} /></button>
            <div className="seek"><div className="seek__track"><div className="seek__fill" style={{ width: `${dur ? (yt.time / dur) * 100 : 0}%` }} /></div><span className="seek__thumb" style={{ left: `${dur ? Math.min(100, (yt.time / dur) * 100) : 0}%` }} />
              <input type="range" min={0} max={Math.ceil(dur)} step={1} value={Math.round(yt.time)} aria-label="Vị trí video" aria-valuetext={fmtTime(yt.time)} onChange={(e) => { const t = +e.target.value; seek(t); let i = 0; segs.forEach((s, k) => { if (s.start_ms / 1000 <= t) i = k; }); prev.current = i; if (i !== idx) { setIdx(i); setRound((r) => r + 1); } }} /></div>
            <span className="t-small num">{fmtTime(yt.time)} / {fmtTime(dur)}</span>
            <div className="speed" role="group" aria-label="Tốc độ phát">{[0.8, 1, 1.2].map((r) => <button key={r} aria-pressed={prefs.rate === r} onClick={() => pref({ rate: r })}>{String(r).replace(".", ",")}x</button>)}</div>
            {mode === "chill" && <button className={`ctrl ${caps ? "ctrl--on" : ""}`} aria-label={caps ? "Ẩn phụ đề" : "Hiện phụ đề"} aria-pressed={caps} onClick={() => setCaps(!caps)}>{caps ? <Captions size={19} /> : <CaptionsOff size={19} />}</button>}
          </div>
        </section>
        {missing && <div className="card row wrap"><Languages size={22} /><p className="grow">{tr || "Video này chưa có bản dịch tiếng Việt. Bạn có thể dịch ngay trên trình duyệt, miễn phí."}</p>{!tr && <button className="btn btn--outline" onClick={translate}>Dịch sang tiếng Việt</button>}</div>}
        {mode !== "quiz" && <div className="row" aria-label="Tiến độ"><b className="num">{n}/{segs.length} {verb}</b><div className="progress progress--accent grow" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ bài học"><div className="progress__bar" style={{ width: `${pct}%` }} /></div><b className="num">{pct}%</b></div>}
        {mode === "dictation" && <Dictation key={`${cur.id}-${round}`} seg={cur} total={segs.length} already={done.dictation.has(idx)} auto={prefs.auto} showIpa={prefs.ipa} onDone={onDone} onNext={next} isLast={idx === segs.length - 1} replay={replay} />}
        {mode === "shadowing" && <Shadowing key={`${cur.id}-${round}`} seg={cur} total={segs.length} already={done.shadowing.has(idx)} showVi={prefs.vi} showIpa={prefs.ipa} onDone={onDone} onNext={next} isLast={idx === segs.length - 1} replay={replay} pauseVideo={pause} onWord={(w) => openWord(w, cur.id)} />}
        {mode === "quiz" && <Quiz videoId={video.id} quiz={quiz} onSeg={(i) => { setIdx(i); playRange(rangeOf(i)); box.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }} onDictation={() => switchMode("dictation")} />}
      </div>

      <aside className="side" aria-label="Phụ đề và video đề xuất">
        <div className="row between wrap" style={{ marginBottom: 4, gap: 6 }}>
          <div className="folder-tabs" role="tablist"><button role="tab" className="folder-tab" aria-selected={tab === "subs"} onClick={() => setTab("subs")}>Phụ đề</button><button role="tab" className="folder-tab" aria-selected={tab === "more"} onClick={() => setTab("more")}>Đề xuất</button></div>
          {tab === "subs" && <div className="row" style={{ gap: 6 }}><button className="toggle" aria-pressed={prefs.vi} onClick={() => pref({ vi: !prefs.vi })}><span className="toggle__track" />Bản dịch</button><button className="toggle" aria-pressed={prefs.ipa} onClick={() => pref({ ipa: !prefs.ipa })}><span className="toggle__track" />IPA</button></div>}
        </div>
        {tab === "subs" ? <div className="transcript" ref={list}>
          {mode === "dictation" && <div className="row between" style={{ padding: "0 8px 8px" }}><span className="t-small">Câu chưa chép được che để không lộ đáp án.</span><button className="btn btn--link" onClick={() => setPeek(!peek)}>{peek ? "Che lại" : "Hiện hết"}</button></div>}
          {segs.map((s, i) => { const h = hidden(i), w = h ? tokens(s.en).length : 0; return (
            <button type="button" key={s.id} className="cue" aria-current={i === idx} onClick={() => jump(i)}>
              <time>{fmtTime(s.start_ms / 1000)}</time>{done[mode].has(i) && <Check className="cue__ok" size={17} aria-label="Đã xong" />}
              {h ? (i === idx ? <div className="cue__en">Câu đang chép: {w} từ, {Math.max(1, Math.round((s.end_ms - s.start_ms) / 1000))} giây</div> : <div className="cue__en"><span className="blur" aria-hidden>{s.en.replace(/[\p{L}\p{N}]/gu, "x")}</span><span className="sr">Câu {i + 1}, chưa chép, {w} từ</span></div>)
                : <><div className="cue__en">{s.en}</div>{prefs.ipa && <p className="cue__ipa">/{s.ipa}/</p>}</>}
              {prefs.vi && s.vi && !(h && i !== idx) && <p className="cue__vi">{s.vi}</p>}
            </button>); })}
        </div> : <div className="panel stack-s">
          <div className="filters">{([["all", "Tất cả"], ["topic", "Cùng chủ đề"], ["channel", "Cùng kênh"]] as const).map(([k, l]) => <button key={k} className={`btn btn--sm ${more === k ? "btn--accent" : "btn--soft"}`} aria-pressed={more === k} onClick={() => setMore(k)}>{l}</button>)}</div>
          {rel.length ? rel.map((r) => <Link key={r.id} href={`/video/${r.slug}?mode=${mode}`} className="mini"><Thumb v={r} /><span className="stack-s" style={{ gap: 3 }}><span className="vcard__t">{r.title_en}</span><span className="t-small clip">{r.channel}</span></span></Link>) : <p className="empty">Chưa có video phù hợp.</p>}
        </div>}
      </aside>

      {word && <WordPopup word={word.w} segmentId={word.seg} sentence={segs.find((s) => s.id === word.seg)?.en} onClose={closeWord} />}
      <Dialog open={dlg === "set"} onClose={() => setDlg(null)} title="Cài đặt bài học">
        <div className="stack">
          <div className="lab">Tốc độ phát<div className="speed">{[0.8, 1, 1.2].map((r) => <button key={r} aria-pressed={prefs.rate === r} onClick={() => pref({ rate: r })}>{String(r).replace(".", ",")}x</button>)}</div></div>
          <label className="lab check"><input type="checkbox" checked={prefs.auto} onChange={(e) => pref({ auto: e.target.checked })} /><span>Tự sang câu<br /><span className="t-small">Chuyển sang câu tiếp theo 3 giây sau khi làm đúng</span></span></label>
          <div className="lab">Cỡ chữ<div className="row"><button className="btn btn--outline" aria-label="Giảm cỡ chữ" disabled={prefs.fs <= 0.8} onClick={() => pref({ fs: Math.round((prefs.fs - 0.1) * 10) / 10 })}>−A</button><b className="num">{Math.round(prefs.fs * 100)}%</b><button className="btn btn--outline" aria-label="Tăng cỡ chữ" disabled={prefs.fs >= 1.5} onClick={() => pref({ fs: Math.round((prefs.fs + 0.1) * 10) / 10 })}>+A</button></div></div>
        </div>
      </Dialog>
      <Dialog open={dlg === "help"} onClose={() => setDlg(null)} title={`Hướng dẫn nhanh: ${MODES.find((m) => m.id === mode)!.name}`}>
        <ol className="stack-s" style={{ listStyle: "decimal", paddingLeft: 20 }}>{GUIDE[mode].map((g) => <li key={g}>{g}</li>)}</ol>
        <p className="t-small" style={{ marginTop: 14 }}>Phím tắt: Space phát/dừng, ← → đổi câu{mode === "dictation" ? ", Ctrl + Space nghe lại khi đang gõ" : ""}.</p>
      </Dialog>
    </div>
  );
}
