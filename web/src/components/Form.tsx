"use client";
import { useActionState, useId } from "react";
import type { FormState } from "@/app/actions";

type Field = { name: string; label: string; type?: string; autoComplete?: string; hint?: string; defaultValue?: string; minLength?: number; required?: boolean };
export function ActionForm({ action, fields, submit, hidden = {}, children, danger }: {
  action: (s: FormState, f: FormData) => Promise<FormState>; fields: Field[]; submit: string; hidden?: Record<string, string>; children?: React.ReactNode; danger?: boolean;
}) {
  const [s, act, busy] = useActionState(action, {} as FormState), id = useId();
  return (
    <form action={act} className="form">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <label key={f.name} htmlFor={id + f.name}>{f.label}
          <input id={id + f.name} className="input" name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} required={f.required ?? true} minLength={f.minLength}
            defaultValue={f.name === "email" ? s.email : f.name === "name" ? s.name ?? f.defaultValue : f.defaultValue} key={f.name + (s.email ?? "")} />
          {f.hint && <span className="t-small">{f.hint}</span>}
        </label>
      ))}
      {children}
      <div aria-live="polite">{s.error && <p className="msg msg--err">{s.error}</p>}{s.ok && <p className="msg msg--ok">{s.ok}</p>}</div>
      <button className={`btn ${danger ? "btn--soft danger" : "btn--primary"}`} disabled={busy}>{busy ? "Đang xử lý…" : submit}</button>
    </form>
  );
}
