"use client";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Cell, QView, Res } from "@/lib/game/engine";
import type { Final } from "@/lib/game/server";
import type { GameProps } from "./Play";
import { play } from "./sound";

const DIRS: Record<string, Cell> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
const LINES = { start: "Dùng phím mũi tên để đưa Gấu đi nhé!", ask: "Trả lời đúng để mở đường nhé!", ok: "Giỏi lắm! Đi tiếp nào.", bad: "Ô này hoá đá rồi, tìm đường khác nhé!", win: "Gấu đã lấy được mật!", blocked: "Mọi đường đã bị chặn." };

/** Game 3: Giúp Gấu lấy mật. */
export function G3({ v, send, done }: GameProps) {
  const [pos, setPos] = useState<Cell>(v.pos), [cells, setCells] = useState(v.cells), [open, setOpen] = useState<{ cell: Cell; q: QView } | null>(v.open), [res, setRes] = useState<Res | null>(null);
  const [say, setSay] = useState(v.open ? LINES.ask : LINES.start), [bump, setBump] = useState(0), [busy, setBusy] = useState(false);
  const fin = useRef<Final | null>(null), map = v.map;
  const at = (c: Cell) => map[c[0]]?.[c[1]];

  const move = useCallback(async (d: Cell) => {
    if (open || busy || fin.current) return;
    const n: Cell = [pos[0] + d[0], pos[1] + d[1]], ch = at(n), mark = cells[`${n[0]},${n[1]}`];
    if (!ch || ch === "#" || mark === "stone") { play("g3-blocked", 0.6); setBump((b) => b + 1); return; }
    if (ch === "?" && mark !== "ok") {
      setBusy(true); play("g3-question");
      const s = await send({ type: "open", cell: n, from: pos }); setBusy(false);
      if (s?.res.q) { setOpen({ cell: n, q: s.res.q }); setRes(null); setSay(LINES.ask); play("popup", 0.5); }
      else if (s?.final) fin.current = s.final;
      return;
    }
    if (ch === "H") {
      setBusy(true); const s = await send({ type: "honey", from: pos }); setBusy(false);
      if (!s) return;
      setPos(n); play("g3-honey"); setSay(LINES.win);
      if (s.final) { fin.current = s.final; setTimeout(() => done(s.final!), 900); }
      return;
    }
    setPos(n); play("g3-step", 0.5);
  }, [open, busy, pos, cells, send, done]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e: KeyboardEvent) => { const d = DIRS[e.key]; if (d && !open) { e.preventDefault(); move(d); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [move, open]);

  async function reply(given: number | string | string[]) {
    if (!open || busy || res) return;
    setBusy(true); const s = await send({ type: "reply", given }); setBusy(false);
    if (!s) return;
    if (s.final) fin.current = s.final;
    if (s.res.ok === undefined) return;
    setRes(s.res); setCells(s.view.cells); setTimeout(() => play(s.res.audio), 600);
    if (s.res.ok) { play("correct"); setSay(LINES.ok); setTimeout(() => play("voice:whale-correct", 0.9), 300); setTimeout(() => close(s.view.pos), 1100); }
    else { play("wrong"); setTimeout(() => play("g3-stone"), 250); setSay(s.res.blocked ? LINES.blocked : LINES.bad); setTimeout(() => play("voice:whale-wrong", 0.9), 400); }
  }
  function close(p?: Cell) {
    setOpen(null); setRes(null); if (p) setPos(p);
    if (fin.current) done(fin.current);
  }

  const S = map.findIndex((r) => r.includes("S"));
  const correct = Object.values(cells).filter((x) => x === "ok").length;
  return <div className="g3">
    <div className="g3__sign"><span>Đưa Gấu tới lọ mật ong!</span></div>
    <div className={`g3__board ${bump ? "is-bump" : ""}`} key={bump} role="grid" aria-label={`Bản đồ 8x8. Gấu ở hàng ${pos[0] + 1}, cột ${pos[1] + 1}.`}>
      {map.map((row, r) => [...row].map((ch, c) => {
        const mark = cells[`${r},${c}`], here = pos[0] === r && pos[1] === c;
        const tile = ch === "#" || mark === "stone" ? "stone" : ch === "?" ? (mark === "ok" ? "opened" : "question") : ch === "H" ? "goal" : "grass";
        const label = tile === "stone" ? "đá" : tile === "question" ? "ô câu hỏi" : tile === "opened" ? "ô đã mở" : ch === "H" ? "lọ mật" : ch === "S" && r === S ? "xuất phát" : "cỏ";
        return <div key={`${r}-${c}`} role="gridcell" aria-label={here ? `Gấu, ${label}` : label} className={`g3__cell g3__cell--${tile}`} style={{ backgroundImage: `url(/game/img/tiles/tile-${tile}.svg)` }}>
          {ch === "H" && <img src="/game/img/objects/honey-pot.webp" alt="" />}
          {tile === "opened" && <Check className="g3__tick" size={18} />}
          {here && <img className="g3__bear" src="/game/img/characters/bear.webp" alt="" />}
        </div>;
      }))}
    </div>
    <div className="g3__pad" aria-label="Nút điều khiển">
      <button className="gm-btn g3__up" aria-label="Lên" onClick={() => move([-1, 0])}><ArrowUp /></button>
      <button className="gm-btn g3__left" aria-label="Trái" onClick={() => move([0, -1])}><ArrowLeft /></button>
      <button className="gm-btn g3__down" aria-label="Xuống" onClick={() => move([1, 0])}><ArrowDown /></button>
      <button className="gm-btn g3__right" aria-label="Phải" onClick={() => move([0, 1])}><ArrowRight /></button>
    </div>
    <div className="g3__whale"><p className="gm-bubble" aria-live="polite">{say}</p><img src="/game/img/characters/whale.webp" alt="" /></div>
    <span className="sr" aria-live="polite">Đúng {correct} câu</span>
    {open && <Ask q={open.q} res={res} busy={busy} onReply={reply} onClose={() => close()} />}
  </div>;
}

/** Hộp câu hỏi: không đóng được để né câu (G3-08); phím mũi tên không điều khiển Gấu khi hộp mở (G3-10). */
function Ask({ q, res, busy, onReply, onClose }: { q: QView; res: Res | null; busy: boolean; onReply: (g: number | string | string[]) => void; onClose: () => void }) {
  const blanks = q.k === "q19" ? [...q.pattern].filter((c) => c === "_").length : 0;
  const [letters, setLetters] = useState<string[]>(Array(blanks).fill("")), [text, setText] = useState(""), refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { (refs.current[0] ?? document.querySelector<HTMLElement>(".g3-ask input, .g3-ask .g3-ask__opt"))?.focus(); }, []);
  useEffect(() => {
    if (q.k !== "mcq" || res) return;
    const k = (e: KeyboardEvent) => { const i = "abcd".indexOf(e.key.toLowerCase()), j = "1234".indexOf(e.key); if (i >= 0 || j >= 0) { e.preventDefault(); onReply(i >= 0 ? i : j); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [q, res, onReply]);
  const title = q.k === "mcq" ? (q.kind === "grammar" ? "Chọn đáp án đúng" : "Chọn từ đúng") : q.k === "q19" ? "Điền chữ cái còn thiếu" : "Gõ từ tiếng Anh";
  let slot = -1;
  const setAt = (i: number, ch: string) => { const c = ch.slice(-1); setLetters((l) => l.map((x, j) => (j === i ? c : x))); if (c) { play("g3-type", 0.4); refs.current[i + 1]?.focus(); } };
  return <div className="gm__veil gm__veil--soft"><div className="gm-card g3-ask" role="dialog" aria-modal="true" aria-labelledby="g3-ask-t">
    <h2 id="g3-ask-t" className="t-h2">{title}</h2>
    {q.k !== "mcq" && <p className="g3-ask__hint">Gợi ý: <b>{q.hint}</b>{q.k === "q07" && <> · bắt đầu bằng chữ <b>{q.mask[0]}</b>, {[...q.mask].filter((c) => /[\p{L}_]/u.test(c)).length} chữ cái</>}</p>}
    {q.k === "mcq" && <><p className="g3-ask__q" lang="en">{q.prompt}</p><div className="g3-ask__opts">{q.options.map((o, i) => <button key={i} className={`g1__opt g3-ask__opt ${res ? (o === res.answer ? "is-answer" : "") : ""}`} disabled={busy || !!res} onClick={() => onReply(i)}><span className="g1__letter">{"ABCD"[i]}</span>{o}</button>)}</div></>}
    {q.k === "q19" && <form className="g3-ask__word" lang="en" onSubmit={(e) => { e.preventDefault(); if (letters.every(Boolean)) onReply(letters); }}>
      <div className="g3-ask__letters">{[...q.pattern].map((ch, i) => {
        if (ch === " ") return <span key={i} className="g3-ask__space" />;
        if (ch !== "_") return <span key={i} className="g3-ask__fixed">{ch}</span>;
        const k = ++slot;
        return <input key={i} ref={(el) => { refs.current[k] = el; }} className="g3-ask__box" value={letters[k]} maxLength={2} disabled={!!res} aria-label={`Chữ cái thứ ${k + 1}`} autoCapitalize="none" autoComplete="off" spellCheck={false}
          onChange={(e) => setAt(k, e.target.value.replace(/[^a-z'-]/gi, ""))}
          onKeyDown={(e) => { if ((e.key === "Backspace" || e.key === "Delete") && !letters[k] && k > 0) refs.current[k - 1]?.focus(); }} />;
      })}</div>
      {!res && <button className="btn btn--primary" disabled={busy || !letters.every(Boolean)}>Trả lời</button>}
    </form>}
    {q.k === "q07" && <form className="g3-ask__word" lang="en" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onReply(text); }}>
      <p className="g3-ask__mask" aria-hidden>{q.mask}</p>
      <input className="input g3-ask__type" value={text} onChange={(e) => { setText(e.target.value); play("g3-type", 0.3); }} maxLength={40} disabled={!!res} aria-label="Gõ từ tiếng Anh" autoCapitalize="none" autoComplete="off" spellCheck={false} />
      {!res && <button className="btn btn--primary" disabled={busy || !text.trim()}>Trả lời</button>}
    </form>}
    {res && <div className={`gm-feedback gm-feedback--in ${res.ok ? "gm-feedback--ok" : ""}`} role="status">
      <p>{res.ok ? <><Check size={18} /> <b>Chính xác! +10 điểm</b></> : <><X size={18} /> <b>Đáp án: {res.answer}.</b> {res.explain}</>}</p>
      {!res.ok && <button className="btn btn--primary" onClick={onClose} autoFocus>Tiếp tục</button>}
    </div>}
  </div></div>;
}
