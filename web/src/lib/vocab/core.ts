// Quy tắc thuần của module Từ vựng, dùng chung cho trình duyệt, máy chủ và kiểm thử.
import { tokens } from "../text";

/** Lịch ôn 5 mức (Leitner): số ngày chờ sau khi nhớ đúng ở từng mức. */
export const STEPS = [1, 2, 4, 8, 16], TOP = STEPS.length, MAX_DAYS = 64;
export const LEVELS = ["Mới", "Đang học", "Đang ôn", "Đang ôn", "Đang ôn", "Đã thuộc"];
export type Sched = { box: number; days: number };
/** Tính lịch kế tiếp. Trả null khi ôn sớm và nhớ đúng: giữ nguyên lịch cũ để không "cày" lên mức. */
export function schedule(c: { box: number; interval_days: number; due: boolean }, ok: boolean): Sched | null {
  if (!ok) return { box: 1, days: 1 };
  if (c.box > 0 && !c.due) return null;
  if (c.box >= TOP) return { box: TOP, days: Math.min(MAX_DAYS, Math.max(STEPS[TOP - 1], c.interval_days) * 2) };
  return { box: c.box + 1, days: STEPS[c.box] };
}
export type Form = "flash" | "choice" | "type" | "listen" | "gap";
export const FORMS: { id: Form; name: string; desc: string }[] = [
  { id: "flash", name: "Thẻ lật", desc: "Nhớ nghĩa rồi lật kiểm tra" }, { id: "choice", name: "Chọn nghĩa", desc: "Chọn 1 trong 4 nghĩa" }, { id: "type", name: "Gõ từ", desc: "Nhìn nghĩa, gõ lại từ" },
  { id: "listen", name: "Nghe chép", desc: "Nghe phát âm, gõ lại từ" }, { id: "gap", name: "Điền câu", desc: "Điền từ vào câu ví dụ" },
];
const key = (s: string) => tokens(s).map((t) => t.norm).join(" ");
/** Chấm từ gõ tay: bỏ qua hoa/thường, dấu câu; phần trong ngoặc như "drop in (on)" có cũng được, không có cũng được. */
export function accepts(word: string, typed: string, also = "") {
  const a = key(typed);
  return Boolean(a) && [word, word.replace(/\(.*?\)/g, " "), also].filter(Boolean).some((w) => key(w) === a);
}
export const spoken = (w: string) => w.replace(/\(.*?\)/g, "").replace(/\bsb\b/g, "somebody").replace(/\bsth\b/g, "something").trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Tách câu ví dụ quanh từ cần học (kể cả dạng đã chia đơn giản) để làm bài điền từ. */
export function gapOf(word: string, sentence: string): { before: string; hit: string; after: string } | null {
  const w = spoken(word), parts = w.split(/\s+/);
  if (!w || !sentence) return null;
  const [first, ...more] = parts, long = !more.length && first.length > 3, stem = long ? first.replace(/(e|y)$/i, "") : first;
  const verb = `${esc(stem)}(?:${esc(stem.slice(-1))}(?=ed|ing))?${long ? "(?:e|y|s|es|ed|d|ing|ies|ied)?" : "(?:s|es|d|ed|ing)?"}`;
  const re = new RegExp(`(?<![\\p{L}'’-])${verb}${more.map((x) => `\\s+${esc(x)}`).join("")}${more.length ? "(?:s|es|d|ed|ing)?" : ""}(?![\\p{L}'’-])`, "iu");
  const m = sentence.match(re);
  return m ? { before: sentence.slice(0, m.index), hit: m[0], after: sentence.slice(m.index! + m[0].length) } : null;
}
/** Dạng bài khi chọn "Trộn": từ càng thuộc thì bài càng khó; thiếu dữ liệu thì lùi về thẻ lật. */
export function pickForm(want: Form | "mix", c: { box: number; meaning: string; gap: boolean }): Form {
  const f: Form = want === "mix" ? (["flash", "choice", "type", "gap", "listen", "type"] as Form[])[Math.min(5, c.box)] : want;
  if (f === "gap" && !c.gap) return c.meaning ? "type" : "listen";
  return (f === "choice" || f === "type") && !c.meaning ? (f === "type" ? "listen" : "flash") : f;
}

export const MAX_IMPORT = 500;
export type Row = { word: string; meaning: string; example: string };
function cells(line: string, d: string) {
  const out: string[] = []; let cur = "", on = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (on) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else on = false; } else cur += c; }
    else if (c === '"' && !cur.trim()) { on = true; cur = ""; } else if (c === d) { out.push(cur.trim()); cur = ""; } else cur += c;
  }
  return [...out, cur.trim()];
}
const HEAD = /^(word|words|từ|từ vựng|tu|english|tiếng anh|term)$/i;
/** Đọc danh sách dán hoặc tệp CSV/TXT: mỗi dòng một từ, cột 2 là nghĩa, cột 3 là ví dụ. Hiểu dấu phẩy, chấm phẩy, tab, | và " - ". */
export function parseRows(text: string): { rows: Row[]; bad: { line: number; text: string }[]; cut: boolean } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n?|\n/), use = lines.filter((l) => l.trim());
  const d = ["\t", "|", ";", ","].find((x) => use.filter((l) => l.includes(x)).length > use.length / 2) ?? "";
  const rows: Row[] = [], bad: { line: number; text: string }[] = []; let cut = false;
  lines.forEach((l, i) => {
    if (!l.trim()) return;
    const own = d || ["\t", "|", ";", ","].find((x) => l.includes(x)) || "";
    const c = own ? cells(l, own) : (/^(.+?)\s+[-–—:]\s+(.+)$/.exec(l)?.slice(1) ?? [l.trim()]);
    const word = (c[0] ?? "").replace(/^\d+[.)]\s*/, "").replace(/\s+/g, " ").trim();
    if (!rows.length && !bad.length && HEAD.test(word)) return;
    if (!/^[a-z][a-z'’\-() ./]*$/i.test(word) || word.length > 60) { bad.push({ line: i + 1, text: l.trim().slice(0, 80) }); return; }
    if (rows.length >= MAX_IMPORT) { cut = true; return; }
    rows.push({ word, meaning: (c[1] ?? "").slice(0, 400), example: (c[2] ?? "").slice(0, 400) });
  });
  return { rows, bad, cut };
}
/** Ghi CSV mở được bằng Excel; chặn ô bắt đầu bằng ký tự công thức. */
export const toCsv = (rows: string[][]) => "\uFEFF" + rows.map((r) => r.map((c) => `"${(/^[=+\-@\t]/.test(c) ? "'" + c : c).replace(/"/g, '""')}"`).join(",")).join("\r\n") + "\r\n";
