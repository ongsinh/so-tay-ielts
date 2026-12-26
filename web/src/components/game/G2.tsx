"use client";
import { useEffect, useRef, useState } from "react";
import type { Final } from "@/lib/game/server";
import type { GameProps } from "./Play";
import { play } from "./sound";

/** Game 2: Chọn cặp tương ứng. */
export function G2({ v, send, done }: GameProps) {
  const [sel, setSel] = useState<number | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState<number[]>([]), [gone, setGone] = useState<number[]>(v.cleared), [say, setSay] = useState("Click hai ô có cùng nghĩa nhé!");
  const fin = useRef<Final | null>(null);
  useEffect(() => { if (!busy) setGone(v.cleared); }, [v.cleared, busy]);

  async function click(t: number) {
    if (busy || gone.includes(t)) return;
    if (sel === null) { setSel(t); play("g2-select", 0.6); return; }
    if (sel === t) { setSel(null); return; } // G2-06: bỏ chọn
    if (v.tiles[sel].side === v.tiles[t].side) { setSel(t); play("g2-select", 0.6); return; } // G2-07: chuyển lựa chọn
    const a = sel; setBusy(true);
    const s = await send({ type: "pair", a, b: t });
    setSel(null);
    if (!s) { setBusy(false); return; }
    if (s.final) fin.current = s.final;
    if (s.res.ok === undefined) { setBusy(false); return; }
    if (s.res.ok) {
      play("g2-match"); play(s.res.audio); setSay(`${s.res.en}: ${s.res.vi}`);
      setTimeout(() => { play("g2-clear", 0.6); setGone(s.view.cleared); setBusy(false); if (fin.current) setTimeout(() => done(fin.current!), 600); }, 350);
    } else {
      play("g2-mismatch"); setBad([a, t]); setSay(s.view.streak >= 3 ? "Sai 3 lần liên tiếp rồi!" : "Chưa đúng, thử lại nhé!");
      setTimeout(() => { setBad([]); setBusy(false); if (fin.current) done(fin.current); }, 600);
    }
  }
  const matched = v.cleared.length / 2;
  return <div className="g2">
    <aside className="g2__side">
      <div className="g2__sign" aria-live="polite"><span>Đã ghép: <b className="num">{matched}/{v.total}</b></span><span className={v.streak ? "g2__streak is-on" : "g2__streak"}>Sai liên tiếp: <b className="num">{v.streak}/3</b></span></div>
      <p className="gm-bubble" aria-live="polite">{say}</p>
      <img className="g2__girl" src="/game/img/characters/girl.webp" alt="" />
    </aside>
    <div className="g2__grid" role="group" aria-label="Bảng 20 ô">{v.tiles.map((x) => {
      const off = gone.includes(x.t);
      if (off) return <span key={x.t} className="g2__tile g2__tile--gone" aria-hidden />;
      return <button key={x.t} className={`g2__tile g2__tile--${x.side} ${sel === x.t ? "is-sel" : ""} ${bad.includes(x.t) ? "is-bad" : ""} ${x.img ? "has-img" : ""}`} aria-pressed={sel === x.t} onClick={() => click(x.t)} lang={x.side === "en" ? "en" : "vi"}>
        {x.img && <img src={x.img} alt="" />}<span>{x.text}</span>
      </button>;
    })}</div>
  </div>;
}
