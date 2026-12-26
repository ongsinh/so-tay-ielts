"use client";
import { ArrowLeft, Check, Clock3, HelpCircle, RotateCcw, Star, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameNo, Input, SetData, View } from "@/lib/game/engine";
import { resultTitle } from "@/lib/game/engine";
import { AVATARS, fmtClock, gameByNo, REASON } from "@/lib/game/meta";
import type { Final, Payload } from "@/lib/game/server";
import { type Driver, local, remote, type Step } from "./driver";
import { G1 } from "./G1";
import { G2 } from "./G2";
import { G3 } from "./G3";
import { G5 } from "./G5";
import { G6 } from "./G6";
import { G8 } from "./G8";
import { isMuted, play, preloadGame, setMuted } from "./sound";

export type GameProps = { v: View; send: (i: Input) => Promise<Step | null>; done: (f: Final) => void; name: string; label?: (s: string) => void };
type Props = { user: { name: string } | null; set: { id: string; topic_en: string; topic_vi: string }; game: GameNo; resume: Payload | null; sample?: SetData; maps?: string[][] };

const INTRO: Record<GameNo, string> = { 1: "voice:coach-intro", 2: "voice:girl-intro", 3: "voice:whale-intro", 5: "voice:g5-intro", 6: "voice:g6-intro", 8: "voice:g8-intro" };
const counted = (g: GameNo) => g === 1 || g === 5 || g === 8; // game có nhãn "Câu n/10"

export function Play({ user, set, game, resume, sample, maps }: Props) {
  const meta = gameByNo(game), router = useRouter(), lobby = `/game?chang=${set.id}`;
  const driver = useMemo<Driver>(() => (sample ? local(sample, game, maps ?? []) : remote(set.id, game, resume)), [sample, game, maps, set.id, resume]);
  const [phase, setPhase] = useState<"guide" | "play" | "result" | "review">(resume ? "play" : "guide");
  const [v, setV] = useState<View | null>(resume?.view ?? null), [final, setFinal] = useState<Final | null>(null), [err, setErr] = useState("");
  const [deadline, setDeadline] = useState(resume ? Date.parse(resume.deadline) - (Date.parse(resume.now) - Date.now()) : 0), [left, setLeft] = useState(1200);
  const [label, setLabel] = useState(""), [muted, setMute] = useState(false), [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), [round, setRound] = useState(0);
  const warned = useRef(false), ending = useRef(false);
  useEffect(() => { setMute(isMuted()); preloadGame(game); }, [game]);

  const take = useCallback((p: Payload) => { setV(p.view); setDeadline(Date.parse(p.deadline) - (Date.parse(p.now) - Date.now())); }, []);
  const finish = useCallback((f: Final) => {
    if (ending.current) return; ending.current = true;
    setFinal(f); setPhase("result");
    if (sample) localStorage.setItem(`gm-guest-${game}`, "1");
    play(f.score >= 100 ? "win" : f.score >= 80 ? "win" : f.score >= 50 ? "finish" : "lose");
    if (f.score >= 100) setTimeout(() => play("applause", 0.8), 500);
    if (f.reason === "time_up") play("time-up");
  }, [sample, game]);
  useEffect(() => { if (resume?.final) finish(resume.final); }, [resume, finish]);

  async function begin(fresh: boolean) {
    play("click"); setErr(""); setBusy(true);
    try {
      const p = await driver.start(fresh);
      ending.current = false; warned.current = false; take(p); setFinal(null); setRound((r) => r + 1); setPhase("play");
      if (p.final) finish(p.final);
      else play(INTRO[game], 0.9);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  const send = useCallback(async (i: Input) => {
    try {
      const s = await driver.act(i); take(s);
      if (s.final && s.res.ok === undefined && !s.res.q) finish(s.final); // hết giờ ở máy chủ
      return s;
    } catch (e) { setErr((e as Error).message); return null; }
  }, [driver, take, finish]);

  // Đồng hồ: máy chủ giữ hạn chót, trình duyệt chỉ hiển thị (BR-02); chuyển tab không dừng (BR-03)
  useEffect(() => {
    if (phase !== "play" || !deadline) return;
    const tick = () => {
      const s = (deadline - Date.now()) / 1000; setLeft(s);
      if (s <= 60 && !warned.current) { warned.current = true; play("time-warning"); }
      if (s <= 0 && !ending.current) driver.state().then((p) => { take(p); if (p.final) finish(p.final); }).catch(() => {});
    };
    tick(); const t = setInterval(tick, 250); return () => clearInterval(t);
  }, [phase, deadline, driver, take, finish]);

  async function leave() {
    setAsk(false); setBusy(true);
    try { await driver.quit(); } catch { /* vẫn rời đi */ }
    router.push(lobby);
  }
  const step = !v ? "" : label || `Câu ${Math.min(v.idx + 1, v.total)}/${v.total}`, left6 = v ? v.total - v.correct : 0;
  const short = !v ? "" : counted(game) ? step.replace("Câu ", "") : game === 2 ? `${v.total - v.cleared.length / 2} cặp` : game === 6 ? `${left6} biển` : `${v.correct}/${v.answered}`;
  const progress = !v ? "" : counted(game) ? step : game === 2 ? `Còn ${v.total - v.cleared.length / 2} cặp` : game === 6 ? `Còn ${left6} biển` : `Đúng ${v.correct}/${v.answered} câu`;
  const wrong = game === 8 && v && phase !== "guide" ? v.answered - v.correct : null; // mục 4.3: số câu sai chỉ có ở G8
  const guest = Boolean(sample), [played, setPlayed] = useState(false);
  useEffect(() => { if (guest) setPlayed(localStorage.getItem(`gm-guest-${game}`) === "1"); }, [guest, game, phase]);

  return (
    <div className={`gm theme-${meta.theme} gm--g${game}`} style={{ backgroundImage: `url(${meta.bg})` }}>
      <TopBar name={user?.name ?? "Khách"} progress={phase === "guide" ? meta.name : progress} short={phase === "guide" ? `G${game}` : short} score={v?.score ?? 0} wrong={wrong} left={phase === "play" ? left : final ? 1200 - final.seconds : 1200} muted={muted}
        onMute={() => { setMuted(!muted); setMute(!muted); }} onClose={() => (phase === "play" ? setAsk(true) : router.push(lobby))} />
      {phase === "play" && v && <div className="gm__stage" key={round}>
        {game === 1 && <G1 v={v} send={send} done={finish} name={user?.name ?? ""} label={setLabel} />}
        {game === 2 && <G2 v={v} send={send} done={finish} name={user?.name ?? ""} />}
        {game === 3 && <G3 v={v} send={send} done={finish} name={user?.name ?? ""} />}
        {game === 5 && <G5 v={v} send={send} done={finish} name={user?.name ?? ""} label={setLabel} />}
        {game === 6 && <G6 v={v} send={send} done={finish} name={user?.name ?? ""} />}
        {game === 8 && <G8 v={v} send={send} done={finish} name={user?.name ?? ""} label={setLabel} />}
      </div>}
      {err && <div className="gm__err" role="alert"><span>{err}</span><button className="btn btn--sm btn--soft" onClick={() => setErr("")}>Đóng</button></div>}
      {phase === "guide" && <div className="gm__veil"><div className="gm-card gm-guide" role="dialog" aria-modal="true" aria-labelledby="gm-guide-title">
        <img src={meta.art} alt="" width={84} height={84} />
        <h1 id="gm-guide-title" className="t-display">{meta.name}</h1>
        <p className="t-small">{set.id} · {set.topic_en} ({set.topic_vi})</p>
        <ul className="gm-guide__rules">{meta.rules.map((r) => <li key={r}><Check size={18} />{r}</li>)}</ul>
        <p className="gm-guide__time"><Clock3 size={18} />Mỗi lượt có 20 phút, tối đa 100 điểm. Chuyển tab không làm dừng đồng hồ.</p>
        {guest && <p className="gm-note">Bạn đang chơi thử với tư cách khách: kết quả không được lưu. <Link href={`/auth/login?redirect=${encodeURIComponent(`/game/${set.id}/${meta.slug}`)}`}>Đăng nhập</Link> để lưu điểm và vào bảng xếp hạng.</p>}
        {played ? <p className="gm-note">Bạn đã chơi thử game này. <Link href={`/auth/register?redirect=${encodeURIComponent(lobby)}`}>Tạo tài khoản</Link> để chơi tiếp mọi chặng.</p> : null}
        <div className="row wrap gm-guide__acts"><Link href={lobby} className="btn btn--soft"><ArrowLeft size={18} />Quay lại</Link><button className="btn btn--primary" disabled={busy || played} onClick={() => begin(false)}>Bắt đầu chơi</button></div>
      </div></div>}
      {phase === "result" && final && <Result g={game} f={final} guest={guest} onAgain={() => begin(true)} onReview={() => setPhase("review")} lobby={lobby} busy={busy} />}
      {phase === "review" && final && <div className="gm__veil"><div className="gm-card gm-review" role="dialog" aria-modal="true" aria-label="Xem lại câu sai">
        <div className="row between"><h2 className="t-h2">{game === 2 ? "Cặp ghép sai và cặp chưa ghép" : game === 6 ? "Biển treo sai và biển chưa treo" : "Câu trả lời sai"}</h2><button className="btn btn--icon" aria-label="Đóng" onClick={() => setPhase("result")}><X size={20} /></button></div>
        {final.review.length ? <ol className="gm-review__list">{final.review.map((r, i) => <li key={i}>
          <p className="gm-review__q">{r.prompt}</p>
          {game === 2 ? <p>{r.given ? <>Bạn ghép với <s>{r.given}</s>. </> : null}Nghĩa đúng: <b>{r.answer}</b></p>
            : game === 5 || game === 6 || game === 8 ? <p lang="en">{r.given ? <>Bạn {game === 5 ? "xếp" : "chọn"}: <s>{r.given}</s> · </> : null}Đáp án: <b>{r.answer}</b></p>
            : <p>Bạn chọn: <s>{r.given}</s> · Đáp án: <b>{r.answer}</b></p>}
          {r.explain && game !== 2 && <p className="t-small">{r.explain}</p>}
        </li>)}</ol> : <p>Không có câu sai nào. Tuyệt vời!</p>}
        {!guest && final.saved > 0 && <p className="t-small">{final.saved} từ đã vào kho từ của bạn để ôn lại. <Link href="/tu-vung/kho">Mở kho từ</Link></p>}
        <div className="row wrap"><button className="btn btn--soft" onClick={() => setPhase("result")}><ArrowLeft size={18} />Quay lại kết quả</button><button className="btn btn--primary" onClick={() => begin(true)}><RotateCcw size={18} />Chơi lại</button></div>
      </div></div>}
      {ask && <div className="gm__veil"><div className="gm-card gm-ask" role="alertdialog" aria-modal="true" aria-labelledby="gm-ask-t">
        <h2 id="gm-ask-t" className="t-h2">Thoát lượt chơi?</h2><p>Điểm hiện có được giữ lại, lượt này ghi là "Bỏ dở" và không vào bảng xếp hạng.</p>
        <div className="row wrap"><button className="btn btn--soft" onClick={() => setAsk(false)} autoFocus>Chơi tiếp</button><button className="btn btn--danger" disabled={busy} onClick={leave}>Thoát</button></div>
      </div></div>}
    </div>
  );
}

function TopBar({ name, progress, short, score, wrong, left, muted, onMute, onClose }: { name: string; progress: string; short: string; score: number; wrong: number | null; left: number; muted: boolean; onMute: () => void; onClose: () => void }) {
  const [av, setAv] = useState(""), [pick, setPick] = useState(false);
  useEffect(() => { const saved = localStorage.getItem("gm-avatar"); setAv(saved && AVATARS.includes(saved) ? saved : AVATARS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATARS.length]); }, [name]);
  const low = left <= 60;
  return <header className="gm-top">
    <div className="gm-top__who">
      <button className="gm-top__av" onClick={() => setPick(!pick)} aria-label="Đổi ảnh đại diện" aria-expanded={pick}>{av && <img src={`/game/img/avatars/${av}.webp`} alt="" width={40} height={40} />}</button>
      <b className="gm-top__name">{name}</b>
      {pick && <div className="gm-top__pick" role="listbox" aria-label="Chọn ảnh đại diện">{AVATARS.map((a) => <button key={a} role="option" aria-selected={a === av} onClick={() => { localStorage.setItem("gm-avatar", a); setAv(a); setPick(false); }}><img src={`/game/img/avatars/${a}.webp`} alt={a} width={40} height={40} /></button>)}</div>}
    </div>
    <span className="gm-pill" title={progress}><span className="gm-long">{progress}</span><span className="gm-short" aria-hidden>{short}</span></span>
    {wrong !== null && <span className="gm-pill gm-pill--wrong" aria-label={`Số câu sai ${wrong}`}><span className="gm-long" aria-hidden>Sai: </span><X size={15} className="gm-short" aria-hidden />{wrong}</span>}
    <span className="gm-pill" aria-label={`Điểm ${score}`}><Star size={18} className="gm-star" />{score}</span>
    <span className={`gm-pill num ${low ? "gm-pill--low" : ""}`} role="timer" aria-label={`Còn ${fmtClock(left)}`}><Clock3 size={18} />{fmtClock(left)}</span>
    <button className="gm-btn" onClick={onMute} aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"} aria-pressed={!muted}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
    <button className="gm-btn" onClick={onClose} aria-label="Thoát"><X size={20} /></button>
  </header>;
}

function Result({ g, f, guest, onAgain, onReview, lobby, busy }: { g: GameNo; f: Final; guest: boolean; onAgain: () => void; onReview: () => void; lobby: string; busy: boolean }) {
  const [shown, setShown] = useState(0), title = resultTitle(f.score), win = f.score >= 80;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !f.score) { setShown(f.score); return; }
    play("score-count", 0.6); let n = 0; const t = setInterval(() => { n += 10; setShown(Math.min(n, f.score)); if (n >= f.score) clearInterval(t); }, 80); return () => clearInterval(t);
  }, [f.score]);
  useEffect(() => {
    if (g === 8 && f.score >= 50) setTimeout(() => play("g8-hatch", 0.8), 300); // vịt con nở ở màn kết quả
    if (g === 6 && f.reason === "three_wrong") { setTimeout(() => play("voice:g6-lose", 0.9), 700); return; }
    if (win) play(g === 2 ? "voice:girl-win" : g === 3 && f.score === 100 ? "voice:whale-win" : g === 5 ? "voice:g5-win" : g === 6 ? "voice:g6-win" : g === 8 ? "voice:g8-win" : undefined);
    else if (f.score < 50) setTimeout(() => play("voice:try-again", 0.9), 700);
  }, [g, win, f.score, f.reason]);
  const mood = win ? "happy" : f.score >= 50 ? "idle" : "sad"; // mục 4.4: vui, bình thường, buồn
  const art = g === 5 ? [`characters/student-${mood}.svg`, win ? "ui/trophy.webp" : "ui/clap.webp"] : g === 6 ? [`characters/monkey-${mood}.svg`, win ? "objects/banana.webp" : "ui/clap.webp"] : g === 8 ? (f.score >= 50 ? ["characters/chick-hatching.webp", `characters/duckling-${mood}.svg`] : ["objects/egg-cracked.svg", "characters/duckling-sad.svg"]) : g === 3 ? (f.score === 100 ? ["characters/bear.webp", "objects/honey-pot.webp"] : ["characters/bear.webp", "ui/sad.webp"]) : g === 2 ? (f.reason === "completed" ? ["characters/girl.webp", "ui/trophy.webp"] : ["characters/girl.webp", "ui/sad.webp"]) : win ? ["objects/football.webp", "ui/trophy.webp"] : ["objects/football.webp", "ui/clap.webp"];
  const what = g === 2 ? `Ghép đúng ${f.correct}/${f.total} cặp.` : g === 6 ? `Treo đúng ${f.correct}/${f.total} biển.` : g === 8 ? `Bỏ đúng chữ thừa ở ${f.correct}/${f.total} từ.` : `Trả lời đúng ${f.correct}/${g === 3 ? f.correct + f.review.length : f.total} câu.`;
  return <div className="gm__veil"><div className={`gm-card gm-result ${g === 2 || g >= 5 ? "gm-result--big" : ""}`} role="dialog" aria-modal="true" aria-labelledby="gm-res-t">
    <div className="gm-result__art" aria-hidden>{art.map((a) => <img key={a} src={`/game/img/${a}`} alt="" />)}{win && <img className="gm-result__confetti" src="/game/img/ui/confetti.webp" alt="" />}</div>
    <h2 id="gm-res-t" className="gm-result__title">{title}</h2>
    <p>{f.reason !== "completed" && <><b>{REASON[f.reason]}.</b> </>}{what}{f.record && !guest && <b className="gm-record"> Kỷ lục mới của bạn!</b>}</p>
    <div className="gm-result__tiles"><div className="gm-tile gm-tile--score"><span>Tổng điểm</span><b className="num">{shown}</b></div><div className="gm-tile gm-tile--time"><span>Thời gian</span><b className="num">{fmtClock(f.seconds)}</b></div></div>
    {!guest && <p className="t-small">{f.xp > 0 ? `+${f.xp} XP. ` : ""}Kỷ lục của bạn ở game này: {f.best} điểm.{f.saved > 0 ? ` ${f.saved} từ sai đã vào kho từ để ôn.` : ""}</p>}
    {guest && <p className="gm-note">Kết quả chơi thử không được lưu. <Link href={`/auth/register?redirect=${encodeURIComponent(lobby)}`}>Tạo tài khoản</Link> để lưu điểm, giữ kỷ lục và chơi mọi chặng.</p>}
    <div className="row wrap gm-result__acts">
      {!guest && <button className="btn btn--primary" disabled={busy} onClick={onAgain} autoFocus><RotateCcw size={18} />Chơi lại</button>}
      {f.review.length > 0 && <button className="btn btn--soft" onClick={onReview}><HelpCircle size={18} />Xem lại câu sai</button>}
      <Link className="btn btn--link" href={lobby}>Về sảnh game</Link>
    </div>
  </div></div>;
}
