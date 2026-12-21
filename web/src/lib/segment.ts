import { tokens } from "./text";

export type Cue = { start: number; end: number; text: string }; // ms
export type Seg = { start: number; end: number; en: string; vi: string };

const NOISE = /^(translator|reviewer|transcriber|transcript|biên dịch|hiệu đính|subtitles)\b.*:/i;
export function cleanCue(t: string): string {
  return t.replace(/<[^>]+>/g, "").replace(/[\n\u00a0\u200b]+/g, " ").replace(/\([^)]*\)|\[[^\]]*\]|♪[^♪]*♪?/g, " ")
    .replace(/^\s*(?:>>|[-–])+\s*/, "").replace(/\s+/g, " ").trim();
}
export function cleanCues(cues: Cue[]): Cue[] {
  const out = cues.filter((c) => !NOISE.test(c.text)).map((c) => ({ ...c, text: cleanCue(c.text) }))
    .filter((c) => /[\p{L}\p{N}]/u.test(c.text)).sort((a, b) => a.start - b.start);
  for (let i = 0; i < out.length - 1; i++) if (out[i].end > out[i + 1].start) out[i].end = out[i + 1].start;
  return out.filter((c) => c.end > c.start);
}

const STAMP = String.raw`(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?`;
const ms = (h?: string, m?: string, s?: string, f?: string) => ((+(h ?? 0) * 60 + +(m ?? 0)) * 60 + +(s ?? 0)) * 1000 + +(f ?? "0").padEnd(3, "0");
/** Đọc phụ đề người dùng dán: SRT, VTT, hoặc bản chép lời sao chép từ YouTube ("0:12 câu nói"). */
export function parseTranscript(raw: string): Cue[] {
  const lines = raw.replace(/\r/g, "").replace(/^\uFEFF/, "").split("\n");
  const range = new RegExp(`${STAMP}\\s*-->\\s*${STAMP}`), lead = new RegExp(`^\\s*\\[?${STAMP}\\]?\\s*(.*)$`);
  const cues: Cue[] = [];
  if (lines.some((l) => range.test(l))) {
    let cur: Cue | null = null;
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(range);
      if (m) { cur = { start: ms(m[1], m[2], m[3], m[4]), end: ms(m[5], m[6], m[7], m[8]), text: "" }; cues.push(cur); }
      else if (!lines[i].trim()) cur = null;
      else if (cur && !(/^\d+$/.test(lines[i].trim()) && range.test(lines[i + 1] ?? ""))) cur.text += " " + lines[i];
    }
  } else {
    for (const l of lines) {
      const m = l.match(lead);
      // YouTube thêm nhãn đọc màn hình kiểu "12 seconds" ngay sau mốc giờ
      if (m) cues.push({ start: ms(m[1], m[2], m[3], m[4]), end: 0, text: m[5].replace(/^(\d+ (hours?|minutes?|seconds?),? ?)+/i, "") });
      else if (cues.length && l.trim()) cues[cues.length - 1].text += " " + l.trim();
    }
    cues.forEach((c, i) => { c.end = cues[i + 1]?.start ?? c.start + Math.max(2000, c.text.length * 70); });
  }
  return cleanCues(cues);
}

export type RawSeg = { start: number | null; end: number | null; en: string; vi: string };
export type Chunk = { from: number; to: number; until: number }; // giây; câu bắt đầu từ `until` trở đi thuộc đoạn sau
const CHUNK = 180, OVERLAP = 20;
/** Chia video thành đoạn 3 phút, mỗi đoạn nghe lố thêm 20 giây để không cắt ngang câu. */
export function planChunks(seconds: number): Chunk[] {
  const n = Math.max(1, Math.ceil((seconds - 60) / CHUNK)); // phần dư dưới 1 phút gộp vào đoạn cuối
  return Array.from({ length: n }, (_, i) => i === n - 1 ? { from: i * CHUNK, to: seconds, until: seconds } : { from: i * CHUNK, to: Math.min(seconds, (i + 1) * CHUNK + OVERLAP), until: (i + 1) * CHUNK });
}
export function stampMs(t: string): number | null {
  const m = t.trim().match(new RegExp(`^${STAMP}$`));
  return m ? ms(m[1], m[2], m[3], m[4]) : null;
}
/** Ghép kết quả nghe của các đoạn: đưa mốc giờ về đầu video, bỏ câu trùng ở chỗ nối, chặn mốc giờ sai. */
export function mergeChunks(plan: Chunk[], parts: RawSeg[][], seconds: number): Seg[] {
  const out: Seg[] = [];
  plan.forEach((c, k) => {
    const rows = parts[k].filter((s): s is Seg => s.start !== null && s.end !== null && s.end > s.start).map((s) => ({ ...s, en: cleanCue(s.en), vi: cleanCue(s.vi) })).filter((s) => tokens(s.en).length).sort((a, b) => a.start - b.start);
    if (!rows.length) return;
    // mô hình có thể tính giờ từ đầu đoạn hoặc từ đầu video
    const shift = rows[rows.length >> 1].start < c.from * 1000 ? c.from * 1000 : 0, edge = out[out.length - 1]?.end ?? 0;
    for (const s of rows) {
      const start = s.start + shift, end = Math.min(s.end + shift, seconds * 1000);
      if (end <= start || start < c.from * 1000 - 2000 || (c.until < seconds && start >= c.until * 1000) || (start + end) / 2 < edge) continue;
      out.push({ start, end, en: s.en, vi: s.vi });
    }
  });
  out.sort((a, b) => a.start - b.start);
  // mô hình hay báo đầu câu trễ 0,1–0,6 giây: lùi đầu câu và nới đuôi 0,3 giây, không lấn sang câu bên cạnh
  for (let i = 0; i < out.length; i++) out[i].start = Math.max(0, Math.min(out[i].start, Math.max(out[i].start - 300, out[i - 1]?.end ?? 0)));
  return out.map((s, i) => ({ ...s, end: Math.min(s.end + 300, out[i + 1]?.start ?? seconds * 1000) })).filter((s) => s.end - s.start >= 300);
}

const sentences = (t: string) => t.split(/(?<=[.!?]["”’]?)\s+(?=["“‘]?[\p{Lu}\p{N}])/u).filter(Boolean);
function split(g: Seg): Seg[] {
  const a = sentences(g.en), b = g.vi ? sentences(g.vi) : null;
  if (a.length < 2 || (b && b.length !== a.length) || a.some((x) => tokens(x).length < 3)) return [g];
  const total = a.reduce((n, x) => n + x.length, 0);
  let p = g.start;
  return a.map((x, k) => {
    const e = k === a.length - 1 ? g.end : Math.round(p + ((g.end - g.start) * x.length) / total);
    const s = { start: p, end: e, en: x, vi: b?.[k] ?? "" };
    p = e;
    return s;
  });
}
/** Ghép các dòng phụ đề thành câu luyện (khoảng 4–15 từ), giữ nguyên mốc thời gian. */
export function buildSegments(en: Cue[], vi: Cue[] = []): Seg[] {
  const atoms: Seg[] = [];
  if (vi.length) {
    let i = 0, j = 0;
    while (i < en.length) {
      const i0 = i++, j0 = j;
      for (;;) {
        const t = en[i]?.start ?? Infinity;
        while (j < vi.length && (vi[j].start + vi[j].end) / 2 < t) j++;
        const vb = vi[j]?.start ?? Infinity;
        if (i >= en.length || (Math.abs(vb - t) < 900 && j > j0)) break;
        i++;
      }
      atoms.push({ start: en[i0].start, end: en[i - 1].end, en: en.slice(i0, i).map((c) => c.text).join(" "), vi: vi.slice(j0, j).map((c) => c.text).join(" ") });
    }
  } else atoms.push(...en.map((c) => ({ start: c.start, end: c.end, en: c.text, vi: "" })));
  const parts = atoms.flatMap(split);
  const out: Seg[] = [];
  let cur: Seg | null = null;
  parts.forEach((a, i) => {
    cur = cur ? { start: cur.start, end: a.end, en: `${cur.en} ${a.en}`, vi: `${cur.vi} ${a.vi}`.trim() } : { ...a };
    const n = tokens(cur.en).length, gap = (parts[i + 1]?.start ?? Infinity) - a.end;
    if ((/[.!?…]["”’')]*$/.test(cur.en) && n >= 4) || n >= 11 || (n >= 7 && /[,;:—-]$/.test(cur.en)) || (n >= 4 && gap > 800)) { out.push(cur); cur = null; }
  });
  if (cur) out.push(cur);
  return out.flatMap(split);
}

export function estimateCefr(segs: Seg[]): "A2" | "B1" | "B2" | "C1" {
  const w = segs.flatMap((s) => tokens(s.en)), mins = segs.reduce((n, s) => n + s.end - s.start, 0) / 60000;
  if (!w.length || !mins) return "B1";
  const long = w.filter((t) => t.text.length >= 8).length / w.length, rate = w.length / mins;
  const score = long * 100 + (rate - 110) / 8; // tỷ lệ từ dài + tốc độ nói
  return score < 8 ? "A2" : score < 17 ? "B1" : score < 27 ? "B2" : "C1";
}

export type QuizItem = { question: string; options: string[]; correct: number; explanation: string; seg: number };
/** Quiz dự phòng khi không có AI: nghe và chọn từ còn thiếu. */
export function clozeQuiz(segs: Seg[]): QuizItem[] {
  const ok = (t: string) => /^[a-z]{5,}$/.test(t);
  const pool = [...new Set(segs.flatMap((s) => tokens(s.en).map((t) => t.text).filter(ok)))];
  const cand = segs.map((s, seg) => ({ seg, ts: tokens(s.en) })).filter((c) => c.ts.length >= 5 && c.ts.some((t) => ok(t.text)));
  if (pool.length < 12 || cand.length < 5) return [];
  return Array.from({ length: 5 }, (_, k) => {
    const c = cand[Math.floor(((k + 0.5) * cand.length) / 5)], en = segs[c.seg].en;
    const t = c.ts.filter((x) => ok(x.text)).sort((a, b) => b.text.length - a.text.length)[0];
    const here = new Set(c.ts.map((x) => x.norm));
    const near = pool.filter((p) => !here.has(p)).sort((a, b) => Math.abs(a.length - t.text.length) - Math.abs(b.length - t.text.length) || a.localeCompare(b));
    const options = [near[k * 2 % near.length], near[(k * 2 + 1) % near.length]], correct = (c.seg + k) % 3;
    options.splice(correct, 0, t.text);
    return { question: `Which word completes what the speaker says? “${en.slice(0, t.start)}_____${en.slice(t.end)}”`, options, correct, explanation: `Câu gốc: “${en}”`, seg: c.seg };
  });
}
