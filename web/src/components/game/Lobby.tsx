"use client";
import { BookOpenCheck, HelpCircle, Play, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Dialog } from "@/components/ClientRoot";
import type { Book } from "@/lib/game/engine";
import { BOOKS, fmtClock, GAMES, SAMPLE_SET, SET_MAX } from "@/lib/game/meta";
import type { Best, SetInfo } from "@/lib/game/server";

type Props = { sets: SetInfo[]; best: Best[]; active: { set_id: string; game: number }[]; guest: boolean; start: string | null };
const KEY = "gm-last";

/** Sảnh game: chọn sách, chặng rồi game (ND-01), nhớ lựa chọn gần nhất. */
export function Lobby({ sets, best, active, guest, start }: Props) {
  const [sel, setSel] = useState<string>(start ?? (guest ? SAMPLE_SET : sets[0]?.id ?? "")), [help, setHelp] = useState(0), hg = GAMES.find((g) => g.g === help);
  useEffect(() => { if (!start) { const s = localStorage.getItem(KEY); if (s && sets.some((x) => x.id === s)) setSel(s); } }, [start, sets]);
  useEffect(() => { if (sel) { localStorage.setItem(KEY, sel); history.replaceState(null, "", `/game?chang=${sel}`); } }, [sel]);
  const cur = sets.find((s) => s.id === sel) ?? sets[0], book: Book = cur?.book ?? "B1";
  const score = useMemo(() => { const m = new Map<string, number>(); for (const b of best) m.set(b.set_id, (m.get(b.set_id) ?? 0) + b.score); return m; }, [best]);
  const list = sets.filter((s) => s.book === book);
  const pick = (b: Book) => { const first = sets.find((s) => s.book === b); if (first) setSel(first.id); };
  if (!cur) return <p>Chưa có chặng nào được mở.</p>;
  return <div className="lobby">
    <div className="lobby__books" role="tablist" aria-label="Chọn sách">{BOOKS.map((b) => {
      const n = sets.filter((s) => s.book === b.id).length;
      return <button key={b.id} role="tab" aria-selected={b.id === book} className={`lobby__book theme-${b.theme}`} onClick={() => pick(b.id)}><b>{b.name}</b><span>{n} chặng · {b.level}</span></button>;
    })}</div>
    <div className={`lobby__body theme-${BOOKS.find((b) => b.id === book)!.theme}`}>
      <nav className="lobby__list card" aria-label="Danh sách chặng"><ol>{list.map((s) => {
        const pts = score.get(s.id) ?? 0, lock = guest && s.id !== SAMPLE_SET;
        return <li key={s.id}><button className="lobby__set" aria-current={s.id === cur.id ? "true" : undefined} onClick={() => setSel(s.id)}>
          <span className="lobby__no num">{s.no}</span><span className="grow"><b>{s.topic_en}</b><span className="t-small">Unit {s.units}{lock ? " · cần đăng nhập" : ""}</span></span>{!guest && <span className={`lobby__pts num ${pts ? "" : "is-zero"}`}>{pts}/{SET_MAX}</span>}
        </button></li>;
      })}</ol></nav>
      <section className="lobby__main card stack">
        <div className="stack-s" style={{ gap: 4 }}>
          <span className="t-note">{BOOKS.find((b) => b.id === book)!.name} · Chặng {cur.no} · Unit {cur.units}</span>
          <h2 className="t-display">{cur.topic_vi}</h2>
          <p className="t-small" lang="en">{cur.topic_en}</p>
          <p><b>Từ vựng:</b> <span lang="en">{cur.words.join(", ")}</span>.</p>
          <p><b>Ngữ pháp:</b> {cur.grammar_vi}.</p>
        </div>
        <div className="lobby__games">{GAMES.map((g) => {
          const b = best.find((x) => x.set_id === cur.id && x.game === g.g), going = active.some((a) => a.set_id === cur.id && a.game === g.g), lock = guest && cur.id !== SAMPLE_SET;
          const href = lock ? `/auth/login?redirect=${encodeURIComponent(`/game/${cur.id}/${g.slug}`)}` : `/game/${cur.id}/${g.slug}`;
          return <div key={g.g} className={`lobby__game theme-${g.theme}`}>
            <Link href={href} className="lobby__art" style={{ backgroundImage: `url(${g.bg})` }} aria-label={`Chơi ${g.name}`}><img src={g.art} alt="" width={96} height={96} /></Link>
            <div className="stack-s lobby__ginfo"><b className="t-title">{g.name}</b><span className="t-small">{g.desc}</span>
              <span className="lobby__best">{guest ? (lock ? "Đăng nhập để chơi" : "Chơi thử, không lưu điểm") : going ? <b>Đang chơi dở</b> : b ? <><Trophy size={16} />Kỷ lục {b.score} điểm · {fmtClock(b.seconds)}</> : "Chưa chơi"}</span></div>
            <div className="row wrap lobby__acts">
              <Link href={href} className="btn btn--primary btn--sm"><Play size={16} />{going ? "Chơi tiếp" : "Chơi"}</Link>
              {!guest && <Link href={`/game/${cur.id}/xep-hang?g=${g.g}`} className="btn btn--soft btn--sm"><Trophy size={16} />Xếp hạng tuần</Link>}
              <button className="btn btn--icon btn--sm" title="Xem lại hướng dẫn" aria-label={`Hướng dẫn ${g.name}`} onClick={() => setHelp(g.g)}><HelpCircle size={18} /></button>
            </div>
          </div>;
        })}</div>
        <Dialog open={!!hg} onClose={() => setHelp(0)} title={hg ? `Cách chơi: ${hg.name}` : ""}>{hg && <ul className="gm-guide__rules">{hg.rules.map((r) => <li key={r}>{r}</li>)}<li>Mỗi lượt có 20 phút, tối đa 100 điểm.</li></ul>}</Dialog>
        {!guest && <Link href="/game/loi-sai" className="btn btn--link"><BookOpenCheck size={18} />Sổ lỗi sai của game</Link>}
      </section>
    </div>
  </div>;
}
