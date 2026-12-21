"use client";
import { Volume2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { call, speak } from "@/lib/client";
import { gapOf, LEVELS, spoken } from "@/lib/vocab/core";

export type Face = { word: string; pos: string; meaning: string; ipa?: string; ipa_uk?: string; ipa_us?: string; example?: string; context?: string; example_vi?: string; collocations?: string[]; synonyms?: string[]; family?: string[]; cefr?: string | null };
export const say = (w: string) => speak(spoken(w));
export function Say({ word, big }: { word: string; big?: boolean }) { return <button type="button" className={big ? "rec" : "btn btn--icon"} aria-label={`Nghe ${word}`} onClick={() => say(word)}><Volume2 size={big ? 30 : 18} /></button>; }
export function LevelChip({ box, due, days }: { box: number; due?: boolean; days?: number }) {
  return <span className={`chip lv lv--${box}`}>{LEVELS[box]}{box > 0 && box < 5 ? ` ${box}/5` : ""}{due ? " · cần ôn" : box > 0 && days ? ` · ${days} ngày nữa` : ""}</span>;
}
/** Phiên âm Anh-Anh và Anh-Mỹ, bấm để nghe đúng giọng. */
export function Ipa({ w }: { w: Face }) {
  const us = w.ipa_us || w.ipa;
  return <span className="ipa">{w.ipa_uk && <button type="button" onClick={() => speak(spoken(w.word), "uk")} aria-label={`Nghe ${w.word} giọng Anh-Anh`}><b>UK</b>/{w.ipa_uk}/<Volume2 size={14} /></button>}{us && <button type="button" onClick={() => speak(spoken(w.word), "us")} aria-label={`Nghe ${w.word} giọng Anh-Mỹ`}><b>US</b>/{us}/<Volume2 size={14} /></button>}</span>;
}
export function Example({ word, text }: { word: string; text: string }) { const g = gapOf(word, text); return <span lang="en">{g ? <>{g.before}<b className="mark">{g.hit}</b>{g.after}</> : text}</span>; }
/** Ví dụ, cụm từ, đồng nghĩa, họ từ của một từ. */
export function WordBody({ w }: { w: Face }) {
  const ex = w.example ?? w.context ?? "", row = (label: string, list?: string[]) => list?.length ? <div><dt>{label}</dt><dd>{list.map((x) => <span key={x} className="tagword" lang="en">{x}</span>)}</dd></div> : null;
  return <div className="stack-s wbody">{ex && <p className="uses__en"><Example word={w.word} text={ex} />{w.example_vi && <span className="t-small wbody__vi">{w.example_vi}</span>}</p>}
    <dl>{row("Hay đi cùng", w.collocations)}{row("Đồng nghĩa", w.synonyms)}{row("Họ từ", w.family)}</dl></div>;
}
/** Ghi thời gian học mỗi 30 giây khi đang thao tác. */
export function useStudyTime() {
  const at = useRef(0);
  useEffect(() => {
    at.current = Date.now(); const touch = () => { at.current = Date.now(); };
    const t = setInterval(() => { if (document.visibilityState === "visible" && Date.now() - at.current < 60_000) call("/api/progress/time", { seconds: 30 }).catch(() => {}); }, 30_000);
    window.addEventListener("keydown", touch); window.addEventListener("pointerdown", touch);
    return () => { clearInterval(t); window.removeEventListener("keydown", touch); window.removeEventListener("pointerdown", touch); };
  }, []);
}
export const mmss = (s: number) => (s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút ${s % 60 ? `${s % 60} giây` : ""}`.trim());
export function Finish({ title, tiles, children }: { title: string; tiles: [string | number, string][]; children: React.ReactNode }) {
  return <section className="card card--dots flash" aria-live="polite"><p className="flash__w">{title}</p><div className="tiles finish">{tiles.map(([n, l]) => <div key={l} className="tile"><b className="num">{n}</b><span className="t-small">{l}</span></div>)}</div><div className="row wrap" style={{ justifyContent: "center" }}>{children}</div></section>;
}
export const Empty = ({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) => <div className="empty"><p className="t-h3">{title}</p><p>{text}</p>{href && <Link href={href} className="btn btn--primary">{cta}</Link>}</div>;
