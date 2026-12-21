"use client";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions";
export function AdminForm({ action, children, label = "Lưu" }: { action: (s: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; label?: string }) {
  const [s, act, busy] = useActionState(action, {} as FormState);
  // onSubmit thay cho action= để giữ nguyên giá trị đang nhập sau khi lưu
  return <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => act(f)); }}>{children}<div className="row"><button className="btn btn--primary btn--sm" disabled={busy}>{busy ? "Đang lưu…" : label}</button><span role="status" className={s.error ? "danger" : "t-small"}>{s.error ?? s.ok}</span></div></form>;
}
