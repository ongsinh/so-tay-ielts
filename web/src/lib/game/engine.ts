// Luật chơi của 6 game, viết thuần để chạy được cả ở máy chủ (học viên) lẫn trình duyệt (khách chơi thử).
// Máy chủ giữ "plan" có đáp án; trình duyệt của học viên chỉ nhận "view" đã bỏ đáp án (NFR-02, NFR-09).

export const GAME_SECONDS = 1200;
export type Book = "B1" | "B2" | "C";
export type GameNo = 1 | 2 | 3 | 5 | 6 | 8;
export const GAME_NOS: GameNo[] = [1, 2, 3, 5, 6, 8];
export type Word = { id: string; en: string; vi: string; sentence: string; answer: string; distractors: string[]; q19: string; q19_answer: string[]; image: string | null; audio: string };
export type Gram = { id: string; stem: string; answer: string; distractors: string[]; explain_vi: string };
/** Câu ghép của G5 (mục 10.1). */
export type OrderItem = { id: string; sentence: string; pieces: string[]; accepted_orders: number[][]; audio: string };
/** Từ thừa một chữ cái của G8 (mục 10.1). */
export type ExtraItem = { id: string; shown: string; answer: string; extra: string; position: number; vi: string; image: string | null; audio: string };
export type SetData = { id: string; book: Book; words: Word[]; grammar: Gram[]; g5?: OrderItem[]; g8?: ExtraItem[] };
export type Reason = "completed" | "time_up" | "three_wrong" | "no_path" | "quit";
export type Cell = [number, number];

type Mcq = { k: "mcq"; id: string; kind: "vocab" | "grammar"; prompt: string; options: string[]; ans: number; explain: string; word?: string; vi?: string; audio?: string };
type Spell = { k: "q19"; id: string; pattern: string; hint: string; ans: string[]; word: string; vi: string; audio: string };
type Typed = { k: "q07"; id: string; mask: string; hint: string; ans: string; word: string; vi: string; audio: string };
export type Q = Mcq | Spell | Typed;
/** G5: các mảnh đã trộn; "orders" là các thứ tự đúng tính theo vị trí mảnh đã trộn (G5-08). */
export type OrderQ = { id: string; pieces: string[]; orders: number[][]; sentence: string; audio: string };
/** G8: "at" là vị trí chữ thừa (tính từ 0). */
export type DropQ = { id: string; shown: string; answer: string; extra: string; at: number; vi: string; img: string | null; audio: string };
export type Tile = { t: number; side: "en" | "vi"; text: string; img?: string | null };
export type PairWord = { id: string; en: string; vi: string; audio: string; img: string | null };
export type Plan =
  | { g: 1; qs: Mcq[] }
  | { g: 2; tiles: Tile[]; pair: number[]; words: PairWord[] }
  | { g: 3; map: string[]; qs: Q[] }
  | { g: 5; qs: OrderQ[] }
  | { g: 6; belt: string[]; beltWord: number[]; hold: number[]; words: PairWord[]; speed: number; slow: boolean }
  | { g: 8; qs: DropQ[]; hintBtn: boolean };
export type Log = { id: string; given: string; ok: boolean };
export type State = { score: number; correct: number; streak: number; idx: number; log: Log[]; cleared: number[]; cells: Record<string, "ok" | "stone">; pos: Cell; open: { cell: Cell; from: Cell } | null; honey: boolean; end: Reason | null; bad?: number | null };

export type QView = { k: "mcq"; kind: "vocab" | "grammar"; prompt: string; options: string[] } | { k: "q19"; pattern: string; hint: string } | { k: "q07"; mask: string; hint: string };
export type View = {
  g: GameNo; score: number; correct: number; streak: number; idx: number; total: number; end: Reason | null; answered: number;
  q: QView | null; tiles: Tile[]; cleared: number[]; map: string[]; cells: Record<string, "ok" | "stone">; pos: Cell; open: { cell: Cell; q: QView } | null;
  /** G5: các mảnh của câu đang làm. */ pieces: string[] | null;
  /** G6: biển còn trên băng chuyền, biển khỉ đang cầm, tốc độ (giây đi hết màn hình), có chậm lại khi rê chuột không. */
  belt: { t: number; text: string }[]; hold: { vi: string; img: string | null } | null; speed: number; slow: boolean;
  /** G8: từ đang làm và gợi ý nghĩa (B1 hiện sẵn, B2 và C1 & C2 bấm nút mới hiện, ND-20). */ word: string | null; hint: string | null; hintBtn: boolean;
};
export type Input =
  | { type: "answer"; i: number; choice: number }
  | { type: "pair"; a: number; b: number }
  | { type: "open"; cell: Cell; from: Cell }
  | { type: "reply"; given: number | string | string[] }
  | { type: "honey"; from: Cell }
  | { type: "order"; i: number; order: number[] }
  | { type: "hang"; t: number }
  | { type: "drop"; i: number; at: number };
export type Res = { ok?: boolean; ans?: number; answer?: string; explain?: string; audio?: string; en?: string; vi?: string; q?: QView; blocked?: boolean; extra?: string; at?: number; img?: string | null; dup?: boolean };
export type ReviewItem = { prompt: string; given: string; answer: string; explain: string };

export class GameError extends Error {}
type Rand = () => number;
export function shuffle<T>(a: readonly T[], rand: Rand = Math.random): T[] {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
/** BR-10: bỏ khoảng trắng thừa, không phân biệt hoa thường, coi hai kiểu dấu nháy là một. */
export const norm = (s: string) => s.normalize("NFC").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

const mcqWord = (w: Word, rand: Rand): Mcq => { const options = shuffle([w.answer, ...w.distractors], rand); return { k: "mcq", id: w.id, kind: "vocab", prompt: w.sentence, options, ans: options.indexOf(w.answer), explain: `${w.en}: ${w.vi}`, word: w.en, vi: w.vi, audio: w.audio }; };
const mcqGram = (g: Gram, rand: Rand): Mcq => { const options = shuffle([g.answer, ...g.distractors], rand); return { k: "mcq", id: g.id, kind: "grammar", prompt: g.stem, options, ans: options.indexOf(g.answer), explain: g.explain_vi }; };
/** ND-14: gợi ý chữ cái đầu và số chữ cái, giữ khoảng trắng và gạch nối của cụm từ. */
export const maskOf = (w: string) => w.replace(/\p{L}/gu, (ch, i: number) => (i === 0 ? ch : "_"));
const pairWord = (w: Word): PairWord => ({ id: w.id, en: w.en, vi: w.vi, audio: w.audio, img: w.image });

/** G5-09: trộn mảnh sao cho thứ tự ban đầu không trùng thứ tự đúng nào. */
export function orderQ(it: OrderItem, rand: Rand = Math.random): OrderQ {
  const n = it.pieces.length, ids = [...Array(n).keys()];
  let perm = shuffle(ids, rand);
  for (let k = 0; k < 60 && it.accepted_orders.some((o) => same(o, perm)); k++) perm = shuffle(ids, rand);
  if (it.accepted_orders.some((o) => same(o, perm))) perm = [...ids.slice(1), 0]; // phòng khi rand không đổi
  return { id: it.id, pieces: perm.map((i) => it.pieces[i]), orders: it.accepted_orders.map((o) => o.map((orig) => perm.indexOf(orig))), sentence: it.sentence, audio: it.audio };
}
const dropQ = (it: ExtraItem): DropQ => {
  const at = it.shown[it.position - 1] === it.extra ? it.position - 1 : it.shown.indexOf(it.extra);
  return { id: it.id, shown: it.shown, answer: it.answer, extra: it.extra, at, vi: it.vi, img: it.image, audio: it.audio };
};
export const SPEED: Record<Book, number> = { B1: 14, B2: 12, C: 10 }; // ND-19

export function build(g: GameNo, set: SetData, maps: string[][], rand: Rand = Math.random): Plan {
  const words = shuffle(set.words, rand), gram = shuffle(set.grammar, rand);
  if (g === 1) return { g, qs: shuffle([...words.slice(0, 5).map((w) => mcqWord(w, rand)), ...gram.slice(0, 5).map((x) => mcqGram(x, rand))], rand) };
  if (g === 2) {
    const ws = words.slice(0, 10), slots = shuffle([...ws.map((w, i) => ({ side: "en" as const, text: w.en, i })), ...ws.map((w, i) => ({ side: "vi" as const, text: w.vi, img: w.image, i }))], rand);
    return { g, tiles: slots.map(({ i: _i, ...s }, t) => ({ t, ...s })), pair: slots.map((s) => s.i), words: ws.map(pairWord) };
  }
  if (g === 5) return { g, qs: shuffle(set.g5 ?? [], rand).slice(0, 10).map((it) => orderQ(it, rand)) }; // ND-21
  if (g === 6) {
    // ND-22: 10 trong 12 mục từ; G6-11: thứ tự trên băng chuyền khác thứ tự khỉ giơ biển
    const ws = words.slice(0, 10), ids = [...ws.keys()], beltWord = shuffle(ids, rand);
    let hold = shuffle(ids, rand);
    for (let k = 0; k < 20 && same(hold, beltWord); k++) hold = shuffle(ids, rand);
    if (same(hold, beltWord)) hold = [...hold.slice(1), hold[0]];
    return { g, belt: beltWord.map((i) => ws[i].en), beltWord, hold, words: ws.map(pairWord), speed: SPEED[set.book], slow: set.book !== "C" };
  }
  if (g === 8) return { g, qs: shuffle(set.g8 ?? [], rand).slice(0, 10).map(dropQ), hintBtn: set.book !== "B1" }; // ND-23, ND-20
  // ND-13: 3 điền chữ cái, 2 gõ từ, 2 trắc nghiệm từ vựng, 3 trắc nghiệm ngữ pháp; mỗi từ chỉ hỏi một lần
  const qs: Q[] = [
    ...words.slice(0, 3).map((w): Spell => ({ k: "q19", id: w.id, pattern: w.q19, hint: w.vi, ans: w.q19_answer, word: w.en, vi: w.vi, audio: w.audio })),
    ...words.slice(3, 5).map((w): Typed => ({ k: "q07", id: w.id, mask: maskOf(w.en), hint: w.vi, ans: w.en, word: w.en, vi: w.vi, audio: w.audio })),
    ...words.slice(5, 7).map((w) => mcqWord(w, rand)), ...gram.slice(0, 3).map((x) => mcqGram(x, rand)),
  ];
  return { g, map: maps[Math.floor(rand() * maps.length)], qs: shuffle(qs, rand) };
}

export const find = (map: string[], ch: string): Cell => { const r = map.findIndex((row) => row.includes(ch)); return [r, map[r].indexOf(ch)]; };
export function init(p: Plan): State {
  return { score: 0, correct: 0, streak: 0, idx: 0, log: [], cleared: [], cells: {}, pos: p.g === 3 ? find(p.map, "S") : [0, 0], open: null, honey: false, end: null, bad: null };
}
const key = (c: Cell) => `${c[0]},${c[1]}`;
const inside = (map: string[], c: Cell) => c[0] >= 0 && c[1] >= 0 && c[0] < map.length && c[1] < map[0].length;
const near = (a: Cell, b: Cell) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
/** Ô đi được: cỏ, xuất phát, lọ mật, ô "?" đã đúng; tuỳ chọn tính cả ô "?" chưa trả lời. */
export function walkable(map: string[], s: Pick<State, "cells">, c: Cell, unknown = false) {
  if (!inside(map, c)) return false;
  const ch = map[c[0]][c[1]], mark = s.cells[key(c)];
  if (ch === "#" || mark === "stone") return false;
  return ch !== "?" || mark === "ok" || unknown;
}
/** Tìm đường (BFS) giữa hai ô. */
export function path(map: string[], s: Pick<State, "cells">, from: Cell, to: Cell, unknown: boolean) {
  const seen = new Set([key(from)]), queue: Cell[] = [from];
  while (queue.length) {
    const c = queue.shift()!;
    if (c[0] === to[0] && c[1] === to[1]) return true;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n: Cell = [c[0] + dr, c[1] + dc];
      if (!seen.has(key(n)) && walkable(map, s, n, unknown)) { seen.add(key(n)); queue.push(n); }
    }
  }
  return false;
}

export const scoreOf = (p: Plan, s: State) => (p.g === 3 && s.honey ? 100 : Math.min(p.g === 3 ? 90 : 100, s.correct * 10));
export const totalOf = (p: Plan) => (p.g === 2 || p.g === 6 ? p.words.length : p.qs.length);
function qView(q: Q): QView {
  if (q.k === "mcq") return { k: "mcq", kind: q.kind, prompt: q.prompt, options: q.options };
  return q.k === "q19" ? { k: "q19", pattern: q.pattern, hint: q.hint } : { k: "q07", mask: q.mask, hint: q.hint };
}
export function view(p: Plan, s: State): View {
  const g3 = p.g === 3 ? p : null, open = g3 && s.open ? { cell: s.open.cell, q: qView(g3.qs[s.idx]) } : null;
  const g5 = p.g === 5 ? p.qs[s.idx] : undefined, g8 = p.g === 8 ? p.qs[s.idx] : undefined, g6 = p.g === 6 ? p : null;
  const held = g6 && s.idx < g6.hold.length ? g6.words[g6.hold[s.idx]] : null;
  return {
    g: p.g, score: s.score, correct: s.correct, streak: s.streak, idx: s.idx, total: totalOf(p), end: s.end, answered: s.log.length,
    q: p.g === 1 && s.idx < p.qs.length ? qView(p.qs[s.idx]) : null, tiles: p.g === 2 ? p.tiles : [], cleared: s.cleared,
    map: g3 ? g3.map : [], cells: s.cells, pos: s.pos, open,
    pieces: g5 && !s.end ? g5.pieces : null,
    belt: g6 ? g6.belt.map((text, t) => ({ t, text })).filter((b) => !s.cleared.includes(b.t)) : [], hold: held && !s.end ? { vi: held.vi, img: held.img } : null, speed: g6?.speed ?? 0, slow: g6?.slow ?? false,
    word: g8 && !s.end ? g8.shown : null, hint: g8 && !s.end ? g8.vi : null, hintBtn: p.g === 8 ? p.hintBtn : false,
  };
}
const answerText = (q: Q) => (q.k === "mcq" ? q.options[q.ans] : q.k === "q19" ? q.ans.join(", ") : q.ans);
const fullWord = (q: Q) => (q.k === "mcq" ? q.options[q.ans] : q.word);
function grade(q: Q, given: number | string | string[]) {
  if (q.k === "mcq") return { ok: given === q.ans, text: typeof given === "number" && q.options[given] !== undefined ? q.options[given] : "" };
  if (q.k === "q19") { const g = Array.isArray(given) ? given.map(String) : []; return { ok: g.length === q.ans.length && g.every((x, i) => norm(x) === norm(q.ans[i])), text: g.join(", ") }; }
  const g = typeof given === "string" ? given.slice(0, 80) : ""; return { ok: norm(g) === norm(q.ans), text: g.trim() };
}
const fail = (m: string): never => { throw new GameError(m); };

/** Áp một thao tác lên lượt chơi. Trả về trạng thái mới (đã chép) và phản hồi cho người chơi. */
export function act(p: Plan, s0: State, x: Input): { s: State; res: Res } {
  if (s0.end) fail("Lượt chơi đã kết thúc.");
  const s: State = structuredClone(s0), res: Res = {};
  if (p.g === 1) {
    if (x.type !== "answer") fail("Thao tác không hợp lệ.");
    const a = x as Extract<Input, { type: "answer" }>;
    if (a.i !== s.idx) fail("Câu này đã được trả lời."); // BR-08, BR-09, G1-05
    const q = p.qs[s.idx], r = grade(q, a.choice);
    s.log.push({ id: q.id, given: r.text, ok: r.ok }); s.idx++;
    if (r.ok) s.correct++;
    Object.assign(res, { ok: r.ok, ans: q.ans, answer: answerText(q), explain: q.explain, audio: q.audio });
    if (s.idx >= p.qs.length) s.end = "completed";
  } else if (p.g === 2) {
    if (x.type !== "pair") fail("Thao tác không hợp lệ.");
    const { a, b } = x as Extract<Input, { type: "pair" }>, ta = p.tiles[a], tb = p.tiles[b];
    if (!ta || !tb || ta.side === tb.side || s.cleared.includes(a) || s.cleared.includes(b)) fail("Hai ô này không ghép được.");
    const en = ta.side === "en" ? a : b, vi = en === a ? b : a, w = p.words[p.pair[en]], ok = p.pair[a] === p.pair[b];
    s.log.push({ id: w.id, given: p.tiles[vi].text, ok });
    if (ok) { s.cleared.push(a, b); s.correct++; s.streak = 0; Object.assign(res, { ok, en: w.en, vi: w.vi, audio: w.audio }); }
    else { s.streak++; res.ok = false; }
    if (s.streak >= 3) s.end = "three_wrong";
    else if (s.cleared.length === p.tiles.length) s.end = "completed";
  } else if (p.g === 5) {
    if (x.type !== "order") fail("Thao tác không hợp lệ.");
    const { i, order } = x as Extract<Input, { type: "order" }>;
    if (i !== s.idx || s.idx >= p.qs.length) fail("Câu này đã được trả lời."); // BR-08, BR-09
    const q = p.qs[s.idx], n = q.pieces.length;
    if (order.length !== n || new Set(order).size !== n || order.some((k) => !Number.isInteger(k) || k < 0 || k >= n)) fail("Hãy xếp đủ các mảnh trước khi Submit."); // G5-04
    const ok = q.orders.some((o) => same(o, order)); // G5-05, G5-08
    s.log.push({ id: q.id, given: order.map((k) => q.pieces[k]).join(" "), ok }); s.idx++;
    if (ok) s.correct++;
    Object.assign(res, { ok, answer: q.sentence, audio: q.audio });
    if (s.idx >= p.qs.length) s.end = "completed";
  } else if (p.g === 6) {
    if (x.type !== "hang") fail("Thao tác không hợp lệ.");
    const { t } = x as Extract<Input, { type: "hang" }>;
    if (!Number.isInteger(t) || t < 0 || t >= p.belt.length || s.cleared.includes(t)) fail("Tấm biển này không còn trên băng chuyền.");
    const target = p.words[p.hold[s.idx]], chosen = p.words[p.beltWord[t]], ok = p.beltWord[t] === p.hold[s.idx];
    if (!ok && s.bad === t) return { s: s0, res: { ok: false, dup: true, en: chosen.en, vi: chosen.vi } }; // AC-27: bấm lại đúng biển vừa sai không tính thêm
    s.log.push({ id: target.id, given: chosen.en, ok });
    if (ok) { s.cleared.push(t); s.idx++; s.correct++; s.streak = 0; s.bad = null; Object.assign(res, { ok, en: target.en, vi: target.vi, audio: target.audio }); } // G6-04, G6-07
    else { s.streak++; s.bad = t; Object.assign(res, { ok, en: chosen.en, vi: chosen.vi }); } // G6-05: được chọn lại
    if (s.streak >= 3) s.end = "three_wrong"; // G6-06
    else if (s.idx >= p.hold.length) s.end = "completed";
  } else if (p.g === 8) {
    if (x.type !== "drop") fail("Thao tác không hợp lệ.");
    const { i, at } = x as Extract<Input, { type: "drop" }>;
    if (i !== s.idx || s.idx >= p.qs.length) fail("Câu này đã được trả lời.");
    const q = p.qs[s.idx], letters = [...q.shown];
    if (!Number.isInteger(at) || at < 0 || at >= letters.length) fail("Hãy chọn một chữ cái trước khi Submit."); // G8-05
    const ok = letters.filter((_, k) => k !== at).join("") === q.answer; // G8-07: chấm theo từ còn lại
    s.log.push({ id: q.id, given: letters[at], ok }); s.idx++;
    if (ok) s.correct++;
    Object.assign(res, { ok, answer: q.answer, extra: q.extra, at: q.at, vi: q.vi, audio: q.audio, img: q.img });
    if (s.idx >= p.qs.length) s.end = "completed";
  } else {
    const map = p.map;
    if (x.type === "open") {
      const { cell, from } = x;
      if (s.open) { if (key(s.open.cell) !== key(cell)) fail("Hãy trả lời câu hỏi đang mở trước."); res.q = qView(p.qs[s.idx]); return { s, res }; } // G3-08
      if (!inside(map, cell) || map[cell[0]][cell[1]] !== "?" || s.cells[key(cell)]) fail("Ô này không có câu hỏi.");
      if (!near(cell, from) || !walkable(map, s, from) || !path(map, s, find(map, "S"), from, false)) fail("Gấu chưa tới được ô này.");
      if (s.idx >= p.qs.length) fail("Đã hết câu hỏi.");
      s.open = { cell, from }; s.pos = from; res.q = qView(p.qs[s.idx]);
    } else if (x.type === "reply") {
      if (!s.open) fail("Chưa mở câu hỏi nào.");
      const q = p.qs[s.idx], r = grade(q, x.given), { cell, from } = s.open!;
      s.log.push({ id: q.id, given: r.text, ok: r.ok }); s.idx++; s.open = null;
      if (r.ok) { s.cells[key(cell)] = "ok"; s.pos = cell; s.correct++; }
      else { s.cells[key(cell)] = "stone"; s.pos = from; }
      Object.assign(res, { ok: r.ok, answer: answerText(q), explain: q.k === "mcq" ? q.explain : `${q.word}: ${q.vi}`, audio: q.audio, en: fullWord(q) });
      if (!r.ok && !path(map, s, s.pos, find(map, "H"), true)) { s.end = "no_path"; res.blocked = true; } // G3-12
    } else if (x.type === "honey") {
      if (s.open) fail("Hãy trả lời câu hỏi đang mở trước.");
      const from = x.from, h = find(map, "H");
      if (!near(from, h) || !walkable(map, s, from) || !path(map, s, find(map, "S"), from, false)) fail("Gấu chưa tới được lọ mật.");
      s.honey = true; s.pos = h; s.end = "completed";
    } else fail("Thao tác không hợp lệ.");
  }
  s.score = scoreOf(p, s);
  return { s, res };
}

/** Kết thúc lượt vì lý do bên ngoài (hết giờ, thoát). BR-05: câu đang mở hoặc chưa Submit thì không tính. */
export function stop(p: Plan, s0: State, reason: Reason): State {
  const s: State = structuredClone(s0);
  if (!s.end) { s.end = reason; s.open = null; }
  s.score = scoreOf(p, s);
  return s;
}

function qById(p: Plan) { return new Map(p.g === 1 || p.g === 3 ? p.qs.map((q) => [q.id, q] as const) : []); }
function pairReview(words: PairWord[], s: State, left: PairWord[], g: 2 | 6): ReviewItem[] {
  const wrong = s.log.filter((l) => !l.ok).map((l) => { const w = words.find((x) => x.id === l.id)!; return g === 2 ? { prompt: w.en, given: l.given, answer: w.vi, explain: "" } : { prompt: `Biển khỉ cầm: ${w.vi}`, given: l.given, answer: w.en, explain: "" }; });
  return [...wrong, ...left.map((w) => (g === 2 ? { prompt: w.en, given: "", answer: w.vi, explain: "Chưa ghép" } : { prompt: `Biển khỉ cầm: ${w.vi}`, given: "", answer: w.en, explain: "Chưa treo" }))];
}
/** Câu sai để "Xem lại câu sai"; G2 và G6 thêm các cặp chưa ghép hoặc chưa treo để học lại (mục 7.3). */
export function review(p: Plan, s: State): ReviewItem[] {
  if (p.g === 2) { const done = new Set(s.cleared.map((t) => p.pair[t])); return pairReview(p.words, s, p.words.filter((_, i) => !done.has(i)), 2); }
  if (p.g === 6) { const done = new Set(s.cleared.map((t) => p.beltWord[t])); return pairReview(p.words, s, p.hold.filter((i) => !done.has(i)).map((i) => p.words[i]), 6); }
  if (p.g === 5) { const m = new Map(p.qs.map((q) => [q.id, q])); return s.log.filter((l) => !l.ok).map((l) => { const q = m.get(l.id)!; return { prompt: `Xếp câu: ${q.pieces.join(" / ")}`, given: l.given, answer: q.sentence, explain: "" }; }); }
  if (p.g === 8) { const m = new Map(p.qs.map((q) => [q.id, q])); return s.log.filter((l) => !l.ok).map((l) => { const q = m.get(l.id)!; return { prompt: `Chữ cái nào thừa: ${q.shown}`, given: `bỏ chữ "${l.given}"`, answer: `${q.answer} (bỏ chữ "${q.extra}")`, explain: `${q.answer}: ${q.vi}` }; }); }
  const m = qById(p);
  return s.log.filter((l) => !l.ok).map((l) => {
    const q = m.get(l.id)!;
    const prompt = q.k === "mcq" ? q.prompt : q.k === "q19" ? `Điền chữ cái còn thiếu: ${q.pattern} (${q.hint})` : `Gõ từ: ${q.mask} (${q.hint})`;
    return { prompt, given: l.given || "(bỏ trống)", answer: answerText(q), explain: q.k === "mcq" ? q.explain : `${q.word}: ${q.vi}` };
  });
}
/** BR-15: từ sai đưa vào kho từ cá nhân. */
export function wrongWords(p: Plan, s: State): { word: string; meaning: string; example: string }[] {
  const out = new Map<string, { word: string; meaning: string; example: string }>();
  if (p.g === 2 || p.g === 6) for (const l of s.log) { if (l.ok) continue; const w = p.words.find((x) => x.id === l.id)!; out.set(w.en, { word: w.en, meaning: w.vi, example: "" }); }
  else if (p.g === 8) for (const l of s.log) { if (l.ok) continue; const q = p.qs.find((x) => x.id === l.id)!; out.set(q.answer, { word: q.answer, meaning: q.vi, example: "" }); }
  else if (p.g === 1 || p.g === 3) { const m = qById(p); for (const l of s.log) { const q = m.get(l.id)!; if (l.ok || (q.k === "mcq" && q.kind === "grammar")) continue; const w = q.k === "mcq" ? q.word! : q.word; out.set(w, { word: w, meaning: q.vi ?? "", example: q.k === "mcq" ? q.prompt.replace(/_{2,}/, q.options[q.ans]) : "" }); } }
  return [...out.values()];
}
/** Mã trong Sổ lỗi sai: câu ghép G5 có tiền tố "o:" để không trùng mã mục từ của G1, G3. */
export const orderKey = (id: string) => `o:${id}`;
/** BR-16: câu sai ở G1, G3 và G5 vào Sổ lỗi sai. */
export function mistakes(p: Plan, s: State): { id: string; kind: string; given: string }[] {
  if (p.g === 5) return s.log.filter((l) => !l.ok).map((l) => ({ id: orderKey(l.id), kind: "order", given: l.given }));
  if (p.g !== 1 && p.g !== 3) return [];
  const m = qById(p);
  return s.log.filter((l) => !l.ok).map((l) => { const q = m.get(l.id)!; return { id: l.id, kind: q.k === "mcq" ? q.kind : q.k, given: l.given }; });
}
/** Câu làm đúng ở lượt này thì gỡ khỏi Sổ lỗi sai. */
export function solved(p: Plan, s: State): string[] {
  const ok = s.log.filter((l) => l.ok).map((l) => l.id);
  return p.g === 5 ? ok.map(orderKey) : p.g === 1 || p.g === 3 ? ok : [];
}
/** Mục 4.4: tiêu đề và âm thanh theo mức điểm. */
export const resultTitle = (score: number) => (score >= 100 ? "Congratulations!" : score >= 80 ? "Great job!" : score >= 50 ? "Good try!" : "Try again!");
/** BR-14: lần đầu xong một bộ được 10 XP cộng 1 XP mỗi câu đúng; các lần sau được 20%. */
export const xpOf = (correct: number, first: boolean) => (first ? 10 + correct : Math.round((10 + correct) * 0.2));
