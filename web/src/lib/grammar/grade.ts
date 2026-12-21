// Chấm câu hỏi ngữ pháp (CH-01…CH-08). Dùng chung cho máy chủ, trang quản trị và kiểm thử.
export type QType = `Q${string}`;
export type Kind = "choice" | "pick" | "gaps" | "transform" | "extra" | "fix" | "write" | "free";
export const KIND: Record<string, Kind> = {
  Q01: "choice", Q02: "choice", Q03: "choice", Q04: "gaps", Q05: "pick", Q06: "pick", Q07: "gaps", Q08: "transform", Q09: "gaps",
  Q10: "extra", Q11: "fix", Q12: "gaps", Q13: "gaps", Q14: "choice", Q15: "choice", Q16: "write", Q17: "free", Q18: "choice",
};
/** Phần được gửi xuống trình duyệt; đáp án nằm riêng ở `Answers`. */
export type QData = {
  stem: string; options?: string[]; hint?: string; keyword?: string; second?: string; limit?: [number, number];
  n?: number; len?: number; first?: string; gaps?: number;
};
/** choice: [[số thứ tự]] · extra: [[vị trí từ thừa]…] hoặc [["-"]] · còn lại: danh sách bộ đáp án, mỗi bộ gồm đáp án cho từng chỗ trống. */
export type Answers = string[][];
export type Response = number | string | string[] | null;
export type Grade = { points: 0 | 0.5 | 1; status: "ok" | "half" | "bad" | "review" | "free"; note?: string };

const clean = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”"]/g, "").replace(/[–—]/g, "–")
  .replace(/[.,!?;:…]+(?=\s|$)/g, " ").replace(/(^|\s)'+(?!(?:re|ve|ll|d|m|s)(?:\s|$))/g, "$1").replace(/\s+/g, " ").trim()
  .replace(/\b([a-z]{3,})is(e|ed|es|ing)\b/g, "$1iz$2");
/** Mọi cách viết đầy đủ của một câu có dạng rút gọn: 's = is/has, 'd = had/would (CH-02). */
export function variants(raw: string): Set<string> {
  let out = [""];
  for (const w of clean(raw).split(" ")) {
    const opts = /^let's$/.test(w) ? ["let us"] : /^(can't|cannot)$/.test(w) ? ["can not"] : w === "won't" ? ["will not"] : w === "shan't" ? ["shall not"]
      : /n't$/.test(w) ? [`${w.slice(0, -3)} not`] : /'re$/.test(w) ? [`${w.slice(0, -3)} are`] : /'ll$/.test(w) ? [`${w.slice(0, -3)} will`] : /'ve$/.test(w) ? [`${w.slice(0, -3)} have`]
      : /'m$/.test(w) ? [`${w.slice(0, -2)} am`] : /'d$/.test(w) ? [`${w.slice(0, -2)} had`, `${w.slice(0, -2)} would`] : w === "'s" ? ["is", "has"] : /.'s$/.test(w) ? [w, `${w.slice(0, -2)} is`, `${w.slice(0, -2)} has`] : [w];
    out = out.flatMap((p) => opts.map((o) => `${p} ${o.trim()}`.trim())).slice(0, 64);
  }
  return new Set(out);
}
export const same = (a: string, b: string) => { const x = variants(a); for (const v of variants(b)) if (x.has(v)) return true; return false; };
/** Đếm từ theo quy ước Cambridge: dạng rút gọn tính hai từ, cannot tính một. */
export const countWords = (s: string) => clean(s).split(" ").filter(Boolean).reduce((n, w) => n + (/(n't|'(re|ll|ve|m|d))$/.test(w) && w !== "can't" ? 2 : /^(it|he|she|that|there|who|what|where|let)'s$/.test(w) ? 2 : w === "can't" ? 2 : 1), 0);
export const words = (s: string) => s.split(/\s+/).filter(Boolean);
export const fillStem = (stem: string, gaps: string[]) => { let i = 0; return stem.replace(/___/g, () => gaps[i++] ?? "___"); };

/** Cảnh báo trước khi chấm câu viết lại (không trừ lượt). */
export function transformWarning(d: QData, r: string): string | null {
  const n = countWords(r), [min, max] = d.limit ?? [2, 5];
  if (d.keyword && ![...variants(r)].some((v) => [...variants(d.keyword!)].some((k) => ` ${v} `.includes(` ${k} `)))) return `Câu trả lời phải có từ ${d.keyword}, giữ nguyên dạng.`;
  if (n < min || n > max) return `Cần viết từ ${min} đến ${max} từ, bạn đang có ${n} từ (dạng rút gọn tính là hai từ).`;
  return null;
}
export function grade(type: string, d: QData, answers: Answers, r: Response): Grade {
  const ok: Grade = { points: 1, status: "ok" }, bad = (note?: string): Grade => ({ points: 0, status: "bad", note });
  const kind = KIND[type];
  if (kind === "free") return { points: 0, status: "free" };
  if (r === null || r === undefined || r === "" || (Array.isArray(r) && r.every((x) => !x.trim()))) return bad();
  if (kind === "choice") return answers.some((a) => Number(a[0]) === Number(r)) ? ok : bad();
  if (kind === "extra") {
    if (answers[0][0] === "-") return Number(r) === -1 ? ok : bad("Câu này không có từ thừa.");
    return answers.some((a) => Number(a[0]) === Number(r)) ? ok : bad(Number(r) === -1 ? "Câu này có một từ thừa." : undefined);
  }
  const got = Array.isArray(r) ? r : [String(r)];
  if (kind === "pick" || kind === "gaps") {
    if (answers.some((a) => a.length === got.length && a.every((x, i) => same(x, got[i])))) return ok;
    if (answers[0].length > 1) { // nhiều chỗ trống: mỗi nửa đúng được nửa điểm
      const best = Math.max(...answers.map((a) => a.filter((x, i) => same(x, got[i] ?? "")).length / a.length));
      if (best >= 0.5) return { points: 0.5, status: "half", note: "Bạn đúng một phần." };
    }
    return bad();
  }
  if (kind === "transform") {
    if (answers.some((a) => same(a[0], got[0]))) return ok;
    const w = transformWarning(d, got[0]);
    if (w) return bad(w);
    for (const a of answers) for (const x of variants(a[0])) for (const y of variants(got[0])) {
      const A = x.split(" "), B = y.split(" "), k = Math.ceil(A.length / 2);
      if (A.length > 2 && (A.slice(0, k).join(" ") === B.slice(0, k).join(" ") || A.slice(-k).join(" ") === B.slice(-k).join(" "))) return { points: 0.5, status: "half", note: "Một nửa câu trả lời đã đúng." };
    }
    return bad();
  }
  // Q11: so cả câu sau khi sửa; Q16: lệch đáp án mẫu thì để học viên tự đối chiếu
  if (answers.some((a) => same(a[0], got[0]))) return ok;
  return kind === "write" ? { points: 0, status: "review" } : bad();
}
/** Đáp án đúng ở dạng đọc được, hiện sau khi chấm. */
export function solution(type: string, d: QData, answers: Answers): string[] {
  const k = KIND[type];
  if (k === "choice") return answers.map((a) => d.options?.[Number(a[0])] ?? "");
  if (k === "extra") return answers[0][0] === "-" ? ["Câu đúng, không có từ thừa"] : [...new Set(answers.map((a) => words(d.stem)[Number(a[0])].replace(/[.,!?]$/, "")))];
  return answers.map((a) => a.join(" … "));
}
/** Điểm của câu trong bài kiểm tra: viết lại câu 2 điểm, còn lại 1 điểm (CH-09). */
export const weight = (type: string) => (type === "Q08" ? 2 : 1);
