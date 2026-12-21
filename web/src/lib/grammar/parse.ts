// Đọc nội dung soạn bằng văn bản thuần: lý thuyết, câu hỏi, từ vựng. Một dòng sai sẽ báo lỗi kèm nội dung dòng.
import { countWords, KIND, words, type Answers, type QData } from "./grade";

export type KpBody = { table: [string, string, string][]; uses: { text: string; items?: string; en?: string; vi?: string; b2?: boolean }[]; signals: string; watch: { wrong: string; right: string; note: string }[] };
export type Kp = { code: string; topic: string; title: string; levels: string[]; body: KpBody };
export type Topic = { code: string; vi: string; en: string; ielts: string; kps: Kp[] };
export type ExData = { box?: string[]; set?: string[]; title?: string; passage?: string };
export type Q = { src: string; type: string; kps: string[]; data: QData; answers: Answers; explanation: string };
export type Ex = { type: string; instruction?: string; data: ExData; questions: Q[] };
export type Unit = { id: string; goal: string; exercises: Ex[] };
export type VEntry = { kind: "T" | "P" | "G" | "W" | "F" | "C"; term: string; pos: string; meaning: string; examples: string[]; family: string[]; group: number };

export const TYPE_NAME: Record<string, [string, string]> = {
  Q01: ["Chọn một trong hai", "Circle the correct word or phrase."], Q02: ["Chọn đáp án đúng", "Choose the correct answer."], Q03: ["Chọn câu đồng nghĩa", "Choose the sentence which means the same."],
  Q04: ["Điền dạng đúng của từ trong ngoặc", "Complete using the correct form of the words in brackets."], Q05: ["Điền từ trong hộp", "Complete using the words in the box."], Q06: ["Chọn từ trong tập cho sẵn", "Complete using the words given."],
  Q07: ["Điền một từ vào mỗi chỗ trống", "Write one word in each gap."], Q08: ["Viết lại câu với từ cho sẵn", "Complete the second sentence using the word given."], Q09: ["Biến đổi từ", "Use the word given in capitals to form a word that fits."],
  Q10: ["Tìm từ thừa", "Find the extra word, or mark the sentence correct."], Q11: ["Tìm và sửa lỗi", "Find the mistake and correct it."], Q12: ["Thay bằng cụm động từ", "Write a phrasal verb to replace the words in bold."],
  Q13: ["Ô chữ", "Complete the crossword words."], Q14: ["Nối", "Match to make sentences."], Q15: ["Ghép theo nghĩa", "Match the words and meanings."], Q16: ["Viết câu theo gợi ý", "Use the prompts to write sentences."],
  Q17: ["Trả lời tự do", "Answer using your own ideas."], Q18: ["Đúng hay sai", "Write Yes or No."],
};
export const KIND_TYPES = Object.keys(TYPE_NAME);
/** Mẫu một dòng câu hỏi, hiện ở trang quản trị. */
export const FORMAT: Record<string, string> = {
  Q01: "mã KP | câu có [từ a/*từ đúng] | giải thích", Q02: "mã KP | câu có ___ | a / *b đúng / c | giải thích", Q03: "mã KP | câu gốc | câu a / *câu đúng | giải thích", Q04: "mã KP | câu có ___ (verb) | đáp án ; đáp án khác | giải thích",
  Q05: "mã KP | câu có ___ | từ trong hộp | giải thích", Q06: "mã KP | câu có ___ | từ trong tập | giải thích", Q07: "mã KP | câu có ___ | đáp án ; đáp án khác | giải thích", Q08: "mã KP | câu gốc | TỪ KHOÁ | câu hai có ___ | đáp án ; đáp án khác | giải thích",
  Q09: "mã KP | câu có ___ | TỪ GỐC | đáp án | giải thích", Q10: "mã KP | câu | từ thừa (hoặc - nếu câu đúng) | giải thích", Q11: "mã KP | câu có {đoạn sai} | đoạn sửa ; cách sửa khác | giải thích", Q12: "mã KP | câu có **từ cần thay** | cụm động từ | giải thích",
  Q13: "mã KP | nghĩa | từ | giải thích", Q14: "mã KP | vế trái | vế phải | giải thích", Q15: "mã KP | từ | nghĩa | giải thích", Q16: "mã KP | gợi ý | câu mẫu ; câu khác | giải thích", Q17: "mã KP | câu hỏi mở | câu trả lời mẫu | giải thích", Q18: "mã KP | câu hỏi | yes hoặc no | giải thích",
};
const cut = (s: string, sep: string) => s.split(sep).map((x) => x.trim());
const lines = (t: string) => t.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).filter((l) => l.trim());
export class LineError extends Error { constructor(msg: string, public line: string) { super(`${msg}: ${line.slice(0, 120)}`); } }

export function parseTheory(text: string): Topic[] {
  const out: Topic[] = [];
  for (const l of lines(text)) {
    if (l.startsWith("#")) continue;
    const r = l.slice(1).trim(), t = out.at(-1), kp = t?.kps.at(-1);
    if (l[0] === "=") { const [code, vi, en, ielts = ""] = cut(r, "|"); out.push({ code, vi, en, ielts, kps: [] }); }
    else if (l[0] === "@" && t) { const [code, title, lv] = cut(r, "|"); t.kps.push({ code, topic: t.code, title, levels: cut(lv, ","), body: { table: [], uses: [], signals: "", watch: [] } }); }
    else if (!kp) throw new LineError("Dòng nằm ngoài điểm kiến thức", l);
    else if (l[0] === ":") { const [a, b = "", c = ""] = cut(r, "|"); kp.body.table.push([a, b, c]); }
    else if (l[0] === "-" || l[0] === "+") {
      const p = cut(r, "::"), ex = p.length > 1 ? p.pop()! : "", at = ex.lastIndexOf(" = ");
      kp.body.uses.push({ text: p[0], items: p[1], en: at < 0 ? ex : ex.slice(0, at), vi: at < 0 ? "" : ex.slice(at + 3), b2: l[0] === "+" || undefined });
    } else if (l[0] === "~") kp.body.signals = r;
    else if (l[0] === "!") { const [w, rest = ""] = cut(r, "=>"), [right, note = ""] = cut(rest, " ; "); kp.body.watch.push({ wrong: w, right, note }); }
    else throw new LineError("Không hiểu dòng lý thuyết", l);
  }
  return out;
}

/** Một dòng câu hỏi → câu hỏi có cấu trúc. `rights` là cột phải của bài nối, `n` là số thứ tự chỗ trống trong đoạn văn. */
export function parseQuestion(type: string, src: string, ctx: { rights?: string[]; n?: number; data?: ExData } = {}): Q {
  const f = cut(src, " | "), err = (m: string) => new LineError(m, src), kind = KIND[type];
  if (!kind) throw err("Dạng câu hỏi không có trong danh mục");
  const need = (n: number) => { if (f.length !== n) throw err(`Dạng ${type} cần ${n} phần, dòng này có ${f.length}`); if (f.some((x) => !x)) throw err("Có phần bị bỏ trống"); };
  const kps = cut(f[0], ","), done = (data: QData, answers: Answers, explanation: string): Q => ({ src, type, kps, data, answers, explanation });
  const tuples = (s: string, gaps: number): Answers => cut(s, " ; ").map((a) => { const t = cut(a, " & "); if (t.length !== gaps) throw err(`Có ${gaps} chỗ trống nhưng đáp án có ${t.length} phần`); return t; });
  const count = (s: string) => (s.match(/___/g) ?? []).length;
  const starred = (opts: string[]) => { const a = opts.flatMap((o, i) => (o.startsWith("*") ? [[String(i)]] : [])); if (!a.length) throw err("Chưa đánh dấu * ở đáp án đúng"); return { options: opts.map((o) => o.replace(/^\*/, "")), a }; };
  if (type === "Q01") {
    need(3);
    const m = f[1].match(/\[(.+?)\]/); if (!m) throw err("Thiếu phần [a/*b]");
    const { options, a } = starred(cut(m[1], "/"));
    return done({ stem: f[1].replace(m[0], "___"), options, gaps: 1 }, a, f[2]);
  }
  if (type === "Q02" || type === "Q03" || type === "Q18") {
    if (type === "Q18") { need(4); const yes = /^yes$/i.test(f[2]); return done({ stem: f[1], options: ["Yes", "No"] }, [[yes ? "0" : "1"]], f[3]); }
    need(4); const { options, a } = starred(cut(f[2], " / "));
    if (options.length < 2 || new Set(options).size !== options.length) throw err("Phương án trùng hoặc thiếu");
    return done({ stem: f[1], options, gaps: count(f[1]) || undefined }, a, f[3]);
  }
  if (type === "Q14" || type === "Q15") {
    need(4); const options = ctx.rights ?? [f[2]], i = options.indexOf(f[2]); if (i < 0) throw err("Không thấy vế phải trong bảng nối");
    return done({ stem: f[1], options }, [[String(i)]], f[3]);
  }
  if (kind === "pick") {
    need(4); const list = type === "Q05" ? ctx.data?.box : ctx.data?.set, answers = cut(f[2], " ; ").map((x) => [x]);
    if (!count(f[1])) throw err("Thiếu chỗ trống ___");
    if (list && answers.some((a) => !list.some((x) => x.toLowerCase() === a[0].toLowerCase()))) throw err("Đáp án không có trong hộp từ");
    return done({ stem: f[1], options: list }, answers, f[3]);
  }
  if (type === "Q07" && ctx.n) { need(3); return done({ stem: "", n: ctx.n, gaps: 1 }, tuples(f[1], 1), f[2]); }
  if (type === "Q04" || type === "Q07" || type === "Q12") {
    need(4); const g = count(f[1]) || 1, hint = type === "Q04" ? f[1].match(/___[^_]*?\(([^)]*)\)/)?.[1] : undefined;
    return done({ stem: f[1], gaps: g, hint }, tuples(f[2], g), f[3]);
  }
  if (type === "Q09") { need(5); if (count(f[1]) !== 1) throw err("Cần đúng một chỗ trống"); return done({ stem: f[1], hint: f[2].toUpperCase(), gaps: 1 }, tuples(f[3], 1), f[4]); }
  if (type === "Q13") { need(4); return done({ stem: f[1], len: f[2].length, first: f[2][0], gaps: 1 }, tuples(f[2], 1), f[3]); }
  if (type === "Q08") {
    need(6); if (count(f[3]) !== 1) throw err("Câu thứ hai cần đúng một chỗ trống");
    const answers = tuples(f[4], 1), key = f[2].toUpperCase();
    const n = answers.map((a) => countWords(a[0]));
    return done({ stem: f[1], keyword: key, second: f[3], gaps: 1, limit: [Math.min(2, ...n), Math.max(5, ...n)] }, answers, f[5]);
  }
  if (type === "Q10") {
    need(4); const ws = words(f[1]), [w, pick] = f[2].split("#");
    if (w === "-") return done({ stem: f[1] }, [["-"]], f[3]);
    const at = ws.flatMap((x, i) => (x.replace(/[.,!?]/g, "").toLowerCase() === w.toLowerCase() ? [i] : []));
    if (!at.length) throw err("Từ thừa không có trong câu");
    if (at.length > 1 && !pick) throw err("Từ thừa xuất hiện nhiều lần, hãy ghi rõ vị trí bằng #");
    return done({ stem: f[1] }, (pick === "*" ? at : [at[Number(pick ?? 1) - 1]]).map((i) => [String(i)]), f[3]);
  }
  if (type === "Q11") {
    need(4); const m = f[1].match(/\{(.+?)\}/); if (!m) throw err("Chưa đánh dấu đoạn sai bằng {…}");
    return done({ stem: f[1].replace(/[{}]/g, "") }, cut(f[2], " ; ").map((x) => [f[1].replace(m[0], x)]), f[3]);
  }
  need(4); // Q16, Q17
  return done({ stem: f[1] }, cut(f[2], " ; ").map((x) => [x]), f[3]);
}

export type Raw = { type: string; instruction?: string; data: ExData; src: string[] };
export function buildExercise(r: Raw): Ex {
  const rights = r.type === "Q14" || r.type === "Q15" ? [...new Set(r.src.map((s) => cut(s, " | ")[2]))].sort((a, b) => hash(a) - hash(b)) : undefined;
  const questions = r.src.map((s, i) => parseQuestion(r.type, s, { rights, data: r.data, n: r.data.passage ? i + 1 : undefined }));
  if (r.data.passage) { const n = (r.data.passage.match(/\(\d+\)/g) ?? []).length; if (n !== questions.length) throw new LineError(`Đoạn văn có ${n} chỗ trống nhưng có ${questions.length} đáp án`, r.data.passage); }
  return { type: r.type, instruction: r.instruction, data: r.data, questions };
}
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

export function parseItems(text: string): Unit[] {
  const out: { id: string; goal: string; raw: Raw[] }[] = [];
  for (const l of lines(text)) {
    if (l.startsWith("## ")) { const [id, goal] = cut(l.slice(3), " | "); out.push({ id, goal, raw: [] }); continue; }
    const u = out.at(-1); if (!u) throw new LineError("Câu hỏi nằm ngoài bài học", l);
    if (l.startsWith("# ")) {
      const [type, ...opts] = cut(l.slice(2), " | "), data: ExData = {};
      for (const o of opts) { const [k, v] = [o.slice(0, o.indexOf(":")).trim(), o.slice(o.indexOf(":") + 1).trim()]; if (k === "box" || k === "set") data[k] = cut(v, ","); else if (k === "title") data.title = v; }
      u.raw.push({ type, data, src: [] }); continue;
    }
    const e = u.raw.at(-1); if (!e) throw new LineError("Thiếu dòng khai báo dạng bài", l);
    if (l.startsWith(">")) e.data.passage = [e.data.passage, l.slice(1).trim()].filter(Boolean).join("\n"); else e.src.push(l);
  }
  return out.map((u) => ({ id: u.id, goal: u.goal, exercises: u.raw.map(buildExercise) }));
}

export function parseVocab(text: string): { code: string; entries: VEntry[] }[] {
  const out: { code: string; entries: VEntry[] }[] = []; let kind: VEntry["kind"] = "T", group = 0;
  for (const l of lines(text)) {
    if (l.startsWith("## ")) { out.push({ code: l.slice(3).trim(), entries: [] }); group = 0; continue; }
    if (l.startsWith("# ")) { kind = l[2] as VEntry["kind"]; continue; }
    const t = out.at(-1)!, f = l.split("|").map((x) => x.trim()), ex = (s: string) => s.split("//").map((x) => x.trim());
    const add = (e: Partial<VEntry> & { term: string }) => t.entries.push({ kind, pos: "", meaning: "", examples: [], family: [], group: 0, ...e });
    if (kind === "C") {
      group++;
      const [ws, exs] = f, all = ex(exs), defs = cut(ws, " / ").map((x) => { const i = x.indexOf(":"); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
      for (const [term, meaning] of defs) add({ term, meaning, group, examples: all.filter((s) => marked(s).join(" ").toLowerCase() === term.toLowerCase() || (defs.length > 0 && marked(s).join(" ").toLowerCase().startsWith(term.toLowerCase().slice(0, 4)) && !defs.some((d) => d[0] !== term && marked(s).join(" ").toLowerCase() === d[0].toLowerCase()))) });
    } else if (kind === "T") { if (f.length !== 4) throw new LineError("Từ chủ đề cần 4 phần", l); add({ term: f[0], pos: f[1], meaning: f[2], examples: ex(f[3]) }); }
    else if (kind === "F") { if (f.length !== 3) throw new LineError("Biến đổi từ cần 3 phần", l); add({ term: f[0], family: cut(f[1], ","), examples: ex(f[2]) }); }
    else { if (f.length !== 3) throw new LineError("Cụm từ cần 3 phần", l); add({ term: f[0], meaning: f[1], examples: ex(f[2]) }); }
    const last = t.entries.at(-1)!; if (kind !== "C" && last.examples.some((s) => !marked(s).length)) throw new LineError("Ví dụ chưa đánh dấu *từ*", l);
  }
  return out;
}
export const marked = (s: string) => [...s.matchAll(/\*([^*]+)\*/g)].map((m) => m[1]);
export const plain = (s: string) => s.replace(/\*/g, "");
export const gapped = (s: string) => s.replace(/\*[^*]+\*/g, "___");
const low = (s: string) => (/^(I|Internet)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1));

const PREP = ["of", "to", "with", "for", "in", "on", "at", "about", "from"];
// Giới từ dễ cùng đúng trong một câu thì không đưa vào phương án nhiễu.
const NEAR: Record<string, string[]> = { with: ["by", "at", "in", "to", "about", "for"], about: ["of", "on", "for", "at", "with"], at: ["by", "in", "about", "with", "on", "to"], by: ["at", "with", "about", "from"], of: ["about", "from", "with", "for"], to: ["with", "for", "at", "from"], for: ["about", "to", "with", "of"], on: ["about", "in", "at"], from: ["of", "by", "to", "with"], in: ["with", "on", "at", "of"], as: ["with", "of"], against: ["with", "for", "about", "on"], into: ["to", "in"], between: ["of", "from", "with", "in"], like: ["about", "for"] };
/** Sinh bài luyện cho một chủ đề từ vựng từ danh sách mục từ (mục 7.2). */
export function vocabExercises(code: string, entries: VEntry[]): Ex[] {
  const of = (k: VEntry["kind"]) => entries.filter((e) => e.kind === k), mix = <T,>(a: T[], key: (x: T) => string) => [...a].sort((x, y) => hash(code + key(x)) - hash(code + key(y)));
  const raw: Raw[] = [], add = (type: string, instruction: string, src: string[], data: ExData = {}) => { if (src.length) raw.push({ type, instruction, data, src }); };
  const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
  const box = (es: VEntry[], what: string) => { const rows = es.map((e) => ({ e, s: e.examples[0], a: low(marked(e.examples[0]).join(" ")) })); add("Q05", what, rows.map(({ e, s, a }) => `${code} | ${gapped(s)} | ${a} | ${e.term}: ${e.meaning}.`), { box: rows.map((r) => r.a).sort((x, y) => hash(x) - hash(y)) }); };
  const T = mix(of("T"), (e) => e.term), P = mix(of("P"), (e) => e.term), C = of("C");
  for (const c of chunk(T.slice(0, 10), 5)) add("Q14", "Nối từ với nghĩa", c.map((e) => `${code} | ${e.term} | ${e.meaning} | ${e.term}: ${e.meaning}. Ví dụ: ${plain(e.examples[0])}`));
  for (const c of chunk(T.slice(10), 10)) box(c, "Điền từ trong hộp vào câu");
  if (C.length) {
    const groups = [...new Set(C.map((e) => e.group))].map((g) => C.filter((e) => e.group === g));
    const rows = groups.flatMap((g) => g.flatMap((e) => e.examples.map((s) => { const a = marked(s), o = g.map((x) => (x === e ? `*${low(a.join(" "))}` : x.term)); return `${code} | ${gapped(s)} | ${mix(o, (x) => x.replace("*", "")).join(" / ")} | ${g.map((x) => `${x.term}: ${x.meaning}`).join("; ")}.`; })));
    for (const c of chunk(mix(rows, (x) => x), 11)) add("Q02", "Chọn đúng từ trong nhóm dễ nhầm", c);
  }
  for (const c of chunk(P, P.length > 10 ? 7 : 8)) box(c, "Điền cụm động từ trong hộp vào câu");
  add("Q07", code.startsWith("V1") ? "Điền giới từ để hoàn thành cụm cố định" : "Điền một từ để hoàn thành cụm từ", of("G").map((e) => { const a = marked(e.examples[0])[0]; return `${code} | ${gapped(e.examples[0])} (${e.meaning}${code.startsWith("V2") ? `, bắt đầu bằng "${a[0].toLowerCase()}"` : ""}) | ${low(a)} | ${e.term}: ${e.meaning}.`; }));
  add("Q02", "Chọn giới từ đúng", of("W").map((e) => { const a = low(marked(e.examples[0])[0]), wrong = mix(PREP.filter((p) => p !== a && !(NEAR[a] ?? []).includes(p)), (p) => e.term + p).slice(0, 3); return `${code} | ${gapped(e.examples[0])} | ${mix([`*${a}`, ...wrong], (x) => e.term + x.replace("*", "")).join(" / ")} | ${e.term}: ${e.meaning}.`; }));
  add("Q09", "Biến đổi từ in hoa cho phù hợp với câu", of("F").flatMap((e) => e.examples.map((s) => `${code} | ${gapped(s)} | ${e.term.toUpperCase()} | ${marked(s)[0]} | Các từ cùng gốc ${e.term}: ${e.family.join(", ")}.`)));
  const cross = mix([...T, ...(C.length ? C.filter((e, i, a) => a.findIndex((x) => x.term === e.term) === i) : [])].filter((e) => /^[a-z]{4,12}$/.test(e.term)), (e) => `x${e.term}`).slice(0, 8);
  add("Q13", "Ô chữ: viết từ tiếng Anh theo nghĩa", cross.map((e) => `${code} | ${e.meaning} | ${e.term} | ${e.term}: ${e.meaning}.`));
  return raw.map(buildExercise);
}
