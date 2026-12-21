// Đọc tệp CSV hoặc JSON nhập câu hỏi hàng loạt (CMS-01). Không đụng tới cơ sở dữ liệu để kiểm thử được.
import { buildExercise, KIND_TYPES, parseQuestion, type Ex, type ExData } from "./parse";

export type ImportRow = { row: number; lesson: string; type: string; content: string; box: string; instruction: string; license: string; source: string };
export type ImportGroup = { lesson: string; license: string; source: string; rows: number[]; ex: Ex };
export type ImportError = { row: number; message: string };
const COLS = ["lesson", "type", "content", "box", "instruction", "license", "source"] as const;
export const LICENSES = ["original", "licensed", "internal_only"];

export function parseCsv(text: string): string[][] {
  const out: string[][] = []; let row: string[] = [], cell = "", quoted = false;
  const first = text.slice(0, text.indexOf("\n") + 1 || undefined), sep = !first.includes(",") && first.includes(";") ? ";" : first.includes("\t") && !first.includes(",") ? "\t" : ",";
  const push = () => { row.push(cell); cell = ""; }, end = () => { push(); if (row.some((c) => c.trim())) out.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"' && !cell.trim()) { cell = ""; quoted = true; }
    else if (c === sep) push(); else if (c === "\n") end(); else if (c !== "\r") cell += c;
  }
  end(); return out;
}
export function readRows(text: string): { rows: ImportRow[]; errors: ImportError[] } {
  const src = text.replace(/^\uFEFF/, "").trim(); if (!src) return { rows: [], errors: [{ row: 0, message: "Chưa có dữ liệu để nhập." }] };
  let raw: Record<string, unknown>[], offset = 1;
  if (src[0] === "[") {
    try { raw = JSON.parse(src); } catch { return { rows: [], errors: [{ row: 0, message: "JSON không đúng cú pháp." }] }; }
  } else {
    const [head, ...body] = parseCsv(src), keys = head.map((h) => h.trim().toLowerCase());
    const miss = ["lesson", "type", "content"].filter((k) => !keys.includes(k));
    if (miss.length) return { rows: [], errors: [{ row: 1, message: `Thiếu cột ${miss.join(", ")} ở dòng tiêu đề.` }] };
    raw = body.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ""]))); offset = 2;
  }
  const s = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v === null || v === undefined ? "" : String(v)).trim();
  return { errors: [], rows: raw.map((r, i) => { const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>; return { row: i + offset, ...Object.fromEntries(COLS.map((k) => [k, s(o[k])])) } as ImportRow; }) };
}
/** Gom các dòng liền nhau cùng bài, cùng dạng, cùng hộp từ thành một bài luyện; báo lỗi theo từng dòng. */
export function planImport(text: string, known: { lessons: Set<string>; kps: Set<string> }): { groups: ImportGroup[]; errors: ImportError[]; total: number } {
  const { rows, errors } = readRows(text), groups: { key: string; rows: ImportRow[]; data: ExData }[] = [];
  if (rows.length > 2000) return { groups: [], errors: [{ row: 0, message: "Mỗi lần nhập tối đa 2.000 câu." }], total: rows.length };
  for (const r of rows) {
    const fail = (message: string) => errors.push({ row: r.row, message });
    r.license ||= "original"; r.type = r.type.toUpperCase();
    if (!known.lessons.has(r.lesson)) { fail(`Không có bài học “${r.lesson}”.`); continue; }
    if (!KIND_TYPES.includes(r.type)) { fail(`Không có dạng câu “${r.type}”.`); continue; }
    if (!LICENSES.includes(r.license)) { fail("Cột license chỉ nhận original, licensed hoặc internal_only."); continue; }
    if (r.license !== "original" && !r.source) { fail("Câu không tự soạn cần ghi cột source."); continue; }
    if ((r.type === "Q05" || r.type === "Q06") && !r.box) { fail(`Dạng ${r.type} cần cột box (các từ cách nhau bằng dấu phẩy).`); continue; }
    const words = r.box.split(",").map((x) => x.trim()).filter(Boolean), data: ExData = r.type === "Q05" ? { box: words } : r.type === "Q06" ? { set: words } : {};
    try { const bad = parseQuestion(r.type, r.content, { data }).kps.filter((k) => !known.kps.has(k)); if (bad.length) { fail(`Không có điểm kiến thức ${bad.join(", ")}.`); continue; } }
    catch (e) { fail((e as Error).message); continue; }
    const key = [r.lesson, r.type, r.box, r.instruction, r.license, r.source].join("\u0001"), last = groups.at(-1);
    if (last?.key === key) last.rows.push(r); else groups.push({ key, rows: [r], data });
  }
  if (!rows.length && !errors.length) errors.push({ row: 0, message: "Tệp không có dòng dữ liệu nào." });
  return { total: rows.length, errors, groups: groups.map((g) => { const f = g.rows[0]; return { lesson: f.lesson, license: f.license, source: f.source, rows: g.rows.map((r) => r.row), ex: buildExercise({ type: f.type, instruction: f.instruction || undefined, data: g.data, src: g.rows.map((r) => r.content) }) }; }) };
}
