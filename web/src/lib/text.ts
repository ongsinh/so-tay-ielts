// Hàm xử lý câu chữ dùng chung cho trình duyệt và máy chủ.
export type Tok = { text: string; norm: string; start: number; end: number };
const WORD = /[\p{L}\p{N}]+(?:[’'.,][\p{L}\p{N}]+)*/gu;
const NUM: Record<string, string> = Object.fromEntries(
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty"
    .split(" ").map((w, i) => [w, String(i)]),
);
export const norm = (w: string) => {
  const s = w.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return NUM[s] ?? s;
};
export function tokens(text: string): Tok[] {
  return [...text.matchAll(WORD)].map((m) => ({ text: m[0], norm: norm(m[0]), start: m.index, end: m.index + m[0].length }));
}
/** Dictation: so từng ô với từ tương ứng (không phân biệt hoa/thường, bỏ dấu câu). */
export function checkWords(target: string, typed: string[]): boolean[] {
  return tokens(target).map((t, i) => norm(typed[i] ?? "") === t.norm);
}
/** Shadowing: căn chỉnh câu nhận dạng với câu mẫu (LCS), trả về từ nào nói đúng và điểm %. */
export function scoreSpeech(target: string, heard: string): { hits: boolean[]; score: number } {
  const a = tokens(target).map((t) => t.norm), b = tokens(heard).map((t) => t.norm);
  const m = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) m[i][j] = a[i] === b[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const hits = a.map(() => false);
  for (let i = 0, j = 0; i < a.length && j < b.length; )
    if (a[i] === b[j]) { hits[i] = true; i++; j++; } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++;
  return { hits, score: a.length ? Math.round((hits.filter(Boolean).length / a.length) * 100) : 0 };
}
export const SPEAK_PASS = 70;
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const BANDS: Record<string, string> = { A1: "2.0–2.5", A2: "3.0–3.5", B1: "4.0–5.0", B2: "5.5–6.5", C1: "7.0–8.0", C2: "8.5–9.0" };
export type Mode = "dictation" | "shadowing" | "quiz" | "chill";
export const MODES: { id: Mode; name: string; desc: string }[] = [
  { id: "dictation", name: "Dictation", desc: "Nghe và chép lại" },
  { id: "shadowing", name: "Shadowing", desc: "Nghe và nói lại" },
  { id: "quiz", name: "Quiz", desc: "Nghe và làm trắc nghiệm" },
  { id: "chill", name: "Subtitles", desc: "Xem phụ đề song ngữ" },
];
export const isMode = (m: unknown): m is Mode => MODES.some((x) => x.id === m);
