"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
const TABS = [["/tu-vung", "Hôm nay"], ["/tu-vung/bo", "Bộ từ"], ["/tu-vung/kho", "Kho từ của tôi"], ["/tu-vung/the", "Flashcard"], ["/tu-vung/them", "Thêm từ"], ["/tu-vung/cai-dat", "Cài đặt"]] as const;
export function VocabHead({ active, title, note, guest, children }: { active: string; title: string; note?: React.ReactNode; guest?: boolean; children?: React.ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  // Màn hình hẹp: cuộn ngang thanh mục tới mục đang mở
  useEffect(() => { const n = nav.current, a = n?.querySelector<HTMLElement>("[aria-current]"); if (n && a) n.scrollLeft = a.offsetLeft - n.offsetLeft - (n.clientWidth - a.clientWidth) / 2; }, [active]);
  return <header className="page-header"><div className="row wrap"><h1 className="t-display grow">{title}</h1>{children}</div>{note && <p className="t-small">{note}</p>}
    {!guest && <nav ref={nav} className="seg seg--scroll" aria-label="Các mục từ vựng">{TABS.map(([h, l]) => <Link key={h} href={h} className="seg__item" aria-selected={h === active} aria-current={h === active ? "page" : undefined}>{l}</Link>)}</nav>}</header>;
}
